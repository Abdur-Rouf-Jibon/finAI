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
