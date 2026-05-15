"""
PaperLens AI — Python FastAPI Microservice
Handles PDF extraction, text fetching, and LLM orchestration via Gemini.
"""

import os
import json
import re
import logging
from typing import Optional

import fitz  # PyMuPDF
import httpx
import google.generativeai as genai
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configure Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
genai.configure(api_key=GEMINI_API_KEY)

app = FastAPI(title="PaperLens AI — Python Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Models ──────────────────────────────────────────────────────────────────

class ProcessRequest(BaseModel):
    paper_id: str
    text: Optional[str] = None
    source_type: str  # "text" | "pdf" | "url"
    file_url: Optional[str] = None  # relative path like /uploads/file.pdf


class ProcessResponse(BaseModel):
    paper_id: str
    title: str
    difficulty: str
    problem_summary: str
    method_summary: str
    key_concepts: list
    equations: list
    mind_map: dict
    learning_cards: list


# ── Text Extraction ──────────────────────────────────────────────────────────

def extract_text_from_pdf_path(pdf_path: str) -> str:
    """Extract text from a local PDF file using PyMuPDF."""
    try:
        doc = fitz.open(pdf_path)
        text_parts = []
        for page_num, page in enumerate(doc):
            text = page.get_text("text")
            text_parts.append(f"[Page {page_num + 1}]\n{text}")
        doc.close()
        full_text = "\n\n".join(text_parts)
        # Trim to ~8000 words to stay within context limits
        words = full_text.split()
        if len(words) > 8000:
            full_text = " ".join(words[:8000]) + "\n\n[Text truncated for analysis]"
        return full_text
    except Exception as e:
        logger.error(f"PDF extraction error: {e}")
        raise HTTPException(status_code=500, detail=f"PDF extraction failed: {str(e)}")


async def fetch_arxiv_text(url: str) -> str:
    """Fetch text from an arXiv abstract page or PDF URL."""
    try:
        # Convert abstract URL to PDF URL if needed
        if "abs" in url:
            pdf_url = url.replace("/abs/", "/pdf/") + ".pdf"
        else:
            pdf_url = url

        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(pdf_url, follow_redirects=True)
            response.raise_for_status()

        # Save temporarily and extract
        import tempfile
        with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tmp:
            tmp.write(response.content)
            tmp_path = tmp.name

        text = extract_text_from_pdf_path(tmp_path)
        os.unlink(tmp_path)
        return text
    except Exception as e:
        logger.error(f"arXiv fetch error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch arXiv paper: {str(e)}")


# ── LLM Prompt & Orchestration ───────────────────────────────────────────────

ANALYSIS_PROMPT = """You are an expert science communicator and educator. Analyze the following research paper text and extract structured information.

Your task is to produce a JSON object that makes the paper accessible to beginners. Be clear, engaging, and avoid jargon.

Return ONLY valid JSON (no markdown, no code blocks, no explanation) matching this exact schema:

{{
  "title": "<Full paper title>",
  "difficulty": "<one of: Beginner | Intermediate | Advanced>",
  "problem_summary": "<2-3 sentences: What problem does this paper solve? Why does it matter?>",
  "method_summary": "<2-3 sentences: How do they solve it? What is the key insight?>",
  "key_concepts": [
    {{
      "term": "<concept name>",
      "definition": "<beginner-friendly definition in 1-2 sentences>",
      "color": "<HSL hue value as string, e.g. '245, 75%'>  "
    }}
  ],
  "equations": [
    {{
      "latex": "<LaTeX equation string without $ delimiters>",
      "human_translation": "<Plain English explanation of what this equation means and does>"
    }}
  ],
  "mind_map": {{
    "id": "root",
    "label": "<Paper title or short name>",
    "children": [
      {{
        "id": "section-1",
        "label": "<section name>",
        "children": [
          {{
            "id": "concept-1-1",
            "label": "<sub-concept>",
            "children": []
          }}
        ]
      }}
    ]
  }},
  "learning_cards": [
    {{
      "type": "<one of: Problem | Idea | Method | Result | Application>",
      "title": "<short card title>",
      "content": "<2-3 sentence explanation suitable for a smart 15-year-old>"
    }}
  ]
}}

Rules:
- key_concepts: exactly 5-7 items
- equations: 0-5 most important equations (empty array if none)
- mind_map.children: 3-5 top-level sections, each with 2-4 children
- learning_cards: exactly 5 cards, one for each type (Problem, Idea, Method, Result, Application)
- All text must be beginner-friendly but accurate

PAPER TEXT:
{paper_text}
"""


def parse_llm_response(response_text: str) -> dict:
    """Parse JSON from LLM response, handling edge cases."""
    text = response_text.strip()

    # Remove markdown code blocks if present
    if "```json" in text:
        text = re.sub(r"```json\s*", "", text)
        text = re.sub(r"```\s*$", "", text)
    elif "```" in text:
        text = re.sub(r"```\s*", "", text)

    text = text.strip()

    # Find JSON object boundaries
    start = text.find("{")
    end = text.rfind("}") + 1
    if start == -1 or end == 0:
        raise ValueError("No JSON object found in LLM response")

    json_str = text[start:end]
    return json.loads(json_str)


async def analyze_with_gemini(text: str) -> dict:
    """Call Gemini API and return parsed JSON analysis."""
    try:
        # Using the cutting-edge models available with your API key
        model_to_use = "gemini-3.1-flash-lite"
        model = genai.GenerativeModel(
            model_name=model_to_use,
            generation_config=genai.GenerationConfig(
                temperature=0.3,
                max_output_tokens=8192,
            ),
        )

        prompt = ANALYSIS_PROMPT.format(paper_text=text[:12000])

        logger.info(f"Calling Gemini API with model: {model_to_use}")
        response = model.generate_content(prompt)
        
        if not response.text:
            logger.error("Gemini returned an empty response")
            raise HTTPException(status_code=500, detail="Gemini returned an empty response")
            
        return parse_llm_response(response.text)
    except Exception as e:
        logger.error(f"Gemini API Error: {str(e)}")
        if "404" in str(e) or "not found" in str(e).lower():
            fallback_model = "gemini-2.5-flash"
            logger.info(f"Retrying with fallback: {fallback_model}...")
            model = genai.GenerativeModel(model_name=fallback_model)
            response = model.generate_content(prompt)
            return parse_llm_response(response.text)
        raise e


# ── Routes ───────────────────────────────────────────────────────────────────

@app.get("/health")
async def health():
    return {"status": "ok", "service": "PaperLens Python Microservice"}


@app.post("/process", response_model=ProcessResponse)
async def process_paper(req: ProcessRequest):
    """Main endpoint: extract text → analyze with Gemini → return structured JSON."""
    logger.info(f"Processing paper {req.paper_id} (type: {req.source_type})")

    # 1. Get text
    paper_text = ""
    if req.source_type == "text" and req.text:
        paper_text = req.text
    elif req.source_type == "pdf" and req.file_url:
        # file_url is a path like /uploads/filename.pdf
        # Resolve relative to Next.js public directory
        nextjs_public = os.getenv("NEXTJS_PUBLIC_DIR", "../frontend/public")
        pdf_path = os.path.join(nextjs_public, req.file_url.lstrip("/"))
        if not os.path.exists(pdf_path):
            raise HTTPException(status_code=404, detail=f"PDF file not found: {pdf_path}")
        paper_text = extract_text_from_pdf_path(pdf_path)
    elif req.source_type == "url" and req.file_url:
        paper_text = await fetch_arxiv_text(req.file_url)
    else:
        raise HTTPException(status_code=400, detail="No valid input provided")

    if not paper_text.strip():
        raise HTTPException(status_code=400, detail="Extracted text is empty")

    # 2. Analyze with Gemini
    analysis = await analyze_with_gemini(paper_text)

    # 3. Return structured response
    return ProcessResponse(
        paper_id=req.paper_id,
        title=analysis.get("title", "Research Paper"),
        difficulty=analysis.get("difficulty", "Intermediate"),
        problem_summary=analysis.get("problem_summary", ""),
        method_summary=analysis.get("method_summary", ""),
        key_concepts=analysis.get("key_concepts", []),
        equations=analysis.get("equations", []),
        mind_map=analysis.get("mind_map", {"id": "root", "label": "Paper", "children": []}),
        learning_cards=analysis.get("learning_cards", []),
    )


@app.on_event("startup")
async def startup_event():
    try:
        logger.info("Listing available Gemini models...")
        for m in genai.list_models():
            if 'generateContent' in m.supported_generation_methods:
                logger.info(f"Available Model: {m.name}")
    except Exception as e:
        logger.error(f"Failed to list models: {e}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
