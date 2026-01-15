import { Worker } from 'worker_threads';
import path from 'path';

// À implémenter comme utilitaire
export function secureParse(fileBuffer) {
  return new Promise((resolve, reject) => {
    const workerPath = path.resolve('src/workers/xlsx-worker.js');
    
    const worker = new Worker(workerPath, {
      workerData: fileBuffer,
      resourceLimits: {
        maxOldGenerationSizeMb: 256
      }
    });

    worker.on('message', resolve);
    worker.on('error', reject);
  });
}
