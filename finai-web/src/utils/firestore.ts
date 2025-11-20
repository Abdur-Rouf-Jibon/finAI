import { Timestamp } from 'firebase/firestore';

export const withFirestoreRetry = async <T>(operation: () => Promise<T>, attempts = 2) => {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt === attempts) break;
      await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Firestore operation failed');
};

export const collectionPathForUser = (uid: string, collectionName: string) =>
  `users/${uid}/${collectionName}`;

export const normalizeTimestamp = (value: unknown) => {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (value && typeof value === 'object' && 'seconds' in (value as Record<string, unknown>)) {
    try {
      return Timestamp.fromMillis(
        ((value as { seconds: number; nanoseconds: number }).seconds * 1000 +
          (value as { seconds: number; nanoseconds: number }).nanoseconds / 1e6) as number,
      )
        .toDate()
        .toISOString();
    } catch {
      return new Date().toISOString();
    }
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
};
