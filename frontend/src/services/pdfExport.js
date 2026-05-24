// pdfExport.js - Export HTML content to PDF using html2pdf.js.
import html2pdf from 'html2pdf.js';

const exportNotesToPdf = (element, filename = 'studyhub-notes.pdf') => {
  if (!element) return Promise.reject(new Error('Missing export element'));

  const options = {
    margin: 10,
    filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  return html2pdf().set(options).from(element).save();
};

export default exportNotesToPdf;
