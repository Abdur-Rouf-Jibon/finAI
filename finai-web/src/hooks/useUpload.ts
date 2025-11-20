import { useCallback, useState } from 'react';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '@/services/firebase';
import { useAuth } from './useAuth';
import { useToast } from '@/components/ui/ToastProvider';
import { ocrClient } from '@/services/ocrClient';

const MAX_FILE_SIZE_MB = 10;

type UploadStatus = 'idle' | 'uploading' | 'processing' | 'success' | 'error';

export const useUpload = () => {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [status, setStatus] = useState<UploadStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [jobId, setJobId] = useState<string | null>(null);

  const uploadReceipt = useCallback(
    async (file: File) => {
      if (!user) {
        pushToast({
          type: 'error',
          title: 'Authentication required',
          description: 'Please sign in to upload receipts.',
        });
        return;
      }

      if (file.size / (1024 * 1024) > MAX_FILE_SIZE_MB) {
        pushToast({
          type: 'error',
          title: 'File too large',
          description: `Max file size is ${MAX_FILE_SIZE_MB}MB.`,
        });
        return;
      }

      setStatus('uploading');
      setProgress(0);

      const storagePath = `receipts/${user.uid}/${Date.now()}-${file.name}`;
      const storageRef = ref(storage, storagePath);
      const uploadTask = uploadBytesResumable(storageRef, file, {
        cacheControl: 'public,max-age=3600',
        contentType: file.type,
      });

      await new Promise<void>((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const percent = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setProgress(Math.round(percent));
          },
          (error) => {
            setStatus('error');
            pushToast({ type: 'error', title: 'Upload failed', description: error.message });
            reject(error);
          },
          () => resolve(),
        );
      });

      setStatus('processing');
      const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
      const result = await ocrClient.extractFromReceipt({ fileUrl: downloadUrl });
      setJobId(result.jobId);

      pushToast({
        type: 'info',
        title: 'Receipt queued',
        description: 'We are extracting transactions. Check pending list shortly.',
      });
      setStatus('success');
      setProgress(100);
    },
    [pushToast, user],
  );

  const reset = useCallback(() => {
    setStatus('idle');
    setProgress(0);
    setJobId(null);
  }, []);

  return {
    uploadReceipt,
    status,
    progress,
    jobId,
    reset,
  };
};
