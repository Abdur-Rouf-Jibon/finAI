import { useRef } from 'react';
import type { ChangeEvent } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/Button';
import { useUpload } from '@/hooks/useUpload';

interface UploadReceiptModalProps {
  open: boolean;
  onClose: () => void;
}

export const UploadReceiptModal = ({ open, onClose }: UploadReceiptModalProps) => {
  const { uploadReceipt, status, progress, jobId, reset } = useUpload();
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open || typeof document === 'undefined') return null;

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      await uploadReceipt(file);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur">
      <div className="glass-panel w-full max-w-lg space-y-6 p-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-secondary">Upload Receipt</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Drop a photo or PDF. We will extract transactions automatically.
            </p>
          </div>
          <button type="button" className="text-slate-500" onClick={handleClose}>
            ×
          </button>
        </div>
        <label
          htmlFor="receipt-input"
          className="flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-300 bg-white/50 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/40"
        >
          <p className="text-sm font-medium text-secondary">
            Drag & drop receipt or <span className="text-primary">browse</span>
          </p>
          <p className="text-xs text-slate-500">PNG, JPG, PDF up to 10MB</p>
          <input
            id="receipt-input"
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={handleFileChange}
          />
        </label>
        {status !== 'idle' && (
          <div>
            <div className="flex items-center justify-between text-sm text-secondary">
              <span>Status: {status}</span>
              <span>{progress}%</span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-primary transition-[width]"
                style={{ width: `${progress}%` }}
              />
            </div>
            {jobId && (
              <p className="mt-2 text-xs text-slate-500">Tracking ID: {jobId.slice(0, 8)}...</p>
            )}
          </div>
        )}
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={() => fileInputRef.current?.click()}>
            Select File
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
