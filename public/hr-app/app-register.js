(() => {
  if (!window.isSecureContext || !('serviceWorker' in navigator)) return;
  // The HR pages also work in embedded browsers that disallow service workers.
  navigator.serviceWorker.register('/hr-app/app-worker.js', {updateViaCache: 'none'}).catch(() => {});
})();
