import React from "react";

// Safe error checking function
const isChunkError = (err: unknown): boolean => {
  if (!err) return false;

  try {
    const msg = String(err);
    return /Loading chunk|ChunkLoadError|Failed to fetch dynamically imported module|Cannot convert object to primitive value/i.test(
      msg
    );
  } catch {
    // If we can't convert to string, assume it's a chunk error
    return true;
  }
};

// Safe error logging
const safeLogError = (attempt: number, err: unknown): void => {
  try {
    const errorInfo = {
      attempt,
      message: err instanceof Error ? err.message : "Unknown error",
      name: err instanceof Error ? err.name : "Error",
      stack: err instanceof Error ? err.stack : undefined,
    };
    console.warn(`Lazy loading attempt ${attempt} failed:`, errorInfo);
  } catch (logError) {
    console.warn(
      `Failed to log lazy loading error (attempt ${attempt}):`,
      logError
    );
  }
};

function lazyWithRetry<T extends React.ComponentType<Record<string, unknown>>>(
  importer: () => Promise<{ default: T }>,
  { retries = 3, delayMs = 1000 }: { retries?: number; delayMs?: number } = {}
) {
  const load = (attempt = 1): Promise<{ default: T }> => {
    return new Promise((resolve, reject) => {
      // Wrap the importer call in a try-catch to handle any synchronous errors
      try {
        importer()
          .then((module) => {
            // Validate the module has a default export
            if (!module || typeof module.default !== "function") {
              throw new Error("Invalid module: missing default export");
            }
            resolve(module);
          })
          .catch((err) => {
            safeLogError(attempt, err);

            // Handle specific error types
            if (!isChunkError(err)) {
              reject(err);
              return;
            }

            // If offline: wait for network restore
            if (!navigator.onLine) {
              const handleOnline = () => {
                window.removeEventListener("online", handleOnline);
                load(attempt).then(resolve).catch(reject);
              };
              window.addEventListener("online", handleOnline);
              return;
            }

            // Retry with exponential backoff
            if (attempt <= retries) {
              const delay = delayMs * Math.pow(2, attempt - 1);
              setTimeout(() => {
                load(attempt + 1)
                  .then(resolve)
                  .catch(reject);
              }, delay);
              return;
            }

            // Final fallback: hard reload
            if (!sessionStorage.getItem("chunk-reloaded")) {
              sessionStorage.setItem("chunk-reloaded", "1");
              window.location.reload();
              return;
            }

            reject(err);
          });
      } catch (syncError) {
        safeLogError(attempt, syncError);
        reject(syncError);
      }
    });
  };

  // Return the lazy component directly with better error handling
  return React.lazy(() => load());
}

export default lazyWithRetry;
