/**
 * BullMQ Worker — run this separately in production
 * node src/worker.js (or ts-node src/worker.ts)
 *
 * In development, the worker is started inline by the API route for simplicity.
 * In production, run this as a separate Node.js process.
 */

import { startWorker } from './lib/queue'

async function main() {
  console.log('Starting PaperLens BullMQ worker...')
  await startWorker()
  console.log('Worker running. Waiting for jobs...')
}

main().catch(err => {
  console.error('Worker failed:', err)
  process.exit(1)
})
