import { workerData, parentPort } from 'worker_threads';
import XLSX from 'xlsx';

try {
  const workbook = XLSX.read(workerData, {
    type: 'buffer',
    cellStyles: false,
    sheetStubs: false
  });
  
  parentPort.postMessage({ success: true, data: workbook });
} catch (error) {
  parentPort.postMessage({ success: false, error: error.message });
}
