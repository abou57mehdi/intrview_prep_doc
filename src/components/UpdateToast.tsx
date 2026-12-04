import { useRegisterSW } from 'virtual:pwa-register/react';

export default function UpdateToast() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!offlineReady && !needRefresh) return null;

  return (
    <div className="toast" role="status">
      {needRefresh ? (
        <>
          <span className="toast-text">Update available</span>
          <button type="button" className="btn3d primary toast-btn" onClick={() => updateServiceWorker(true)}>
            Reload
          </button>
          <button type="button" className="btn3d toast-btn" onClick={() => setNeedRefresh(false)}>
            Later
          </button>
        </>
      ) : (
        <>
          <span className="toast-text">Ready to work offline</span>
          <button type="button" className="btn3d toast-btn" onClick={() => setOfflineReady(false)}>
            OK
          </button>
        </>
      )}
    </div>
  );
}
