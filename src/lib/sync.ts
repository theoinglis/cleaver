/**
 * Queue an action for background sync via the service worker.
 * Call this when a server action fails due to a network error.
 */
export function queueOfflineAction(action: {
  url: string;
  method: string;
  headers?: Record<string, string>;
  body?: string | null;
}) {
  if (
    typeof navigator !== "undefined" &&
    "serviceWorker" in navigator &&
    navigator.serviceWorker.controller
  ) {
    navigator.serviceWorker.controller.postMessage({
      type: "QUEUE_ACTION",
      action,
    });
  }
}
