import { Queue, Worker, Job } from 'bullmq'
import IORedis from 'ioredis'
import { prisma } from './prisma'
import axios from 'axios'

const redisConnection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
})

export const paperQueue = new Queue('paper-analysis', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
  },
})

export async function startWorker() {
  const worker = new Worker(
    'paper-analysis',
    async (job: Job) => {
      const { paperId } = job.data

      await prisma.paper.update({
        where: { id: paperId },
        data: { status: 'processing' },
      })

      try {
        // Call Python microservice
        const paper = await prisma.paper.findUnique({ where: { id: paperId } })
        if (!paper) throw new Error('Paper not found')

        const response = await axios.post(
          `${process.env.PYTHON_SERVICE_URL}/process`,
          {
            paper_id: paperId,
            text: paper.rawText,
            source_type: paper.sourceType,
            file_url: paper.fileUrl,
          },
          { timeout: 120000 }
        )

        await prisma.paper.update({
          where: { id: paperId },
          data: {
            status: 'completed',
            title: response.data.title,
            analysisJson: response.data,
          },
        })
      } catch (error: any) {
        await prisma.paper.update({
          where: { id: paperId },
          data: {
            status: 'failed',
            errorMessage: error.message,
          },
        })
        throw error
      }
    },
    { connection: redisConnection }
  )

  worker.on('completed', (job) => console.log(`Job ${job.id} completed`))
  worker.on('failed', (job, err) => console.error(`Job ${job?.id} failed:`, err))

  return worker
}
