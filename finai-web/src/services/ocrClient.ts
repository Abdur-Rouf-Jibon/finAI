const OCR_ENDPOINT = import.meta.env.VITE_OCR_ENDPOINT ?? '/api/ocr/extract';

interface OcrResponse {
  status: 'pending' | 'completed' | 'failed';
  jobId: string;
  transactions?: Record<string, unknown>[];
}

export const ocrClient = {
  async extractFromReceipt(payload: { fileUrl: string }): Promise<OcrResponse> {
    const response = await fetch(OCR_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error('OCR service failed');
    }

    return response.json();
  },
};
