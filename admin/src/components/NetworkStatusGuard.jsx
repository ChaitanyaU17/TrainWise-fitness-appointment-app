import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const NetworkStatusGuard = ({ children, backendUrl, bgClass = 'bg-[#F8F9FD]' }) => {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [isChecking, setIsChecking] = useState(false);
  const wasOfflineRef = useRef(isOffline);
  const retryTimerRef = useRef(null);

  const markOffline = useCallback(() => {
    wasOfflineRef.current = true;
    setIsOffline(true);
    setTimeout(() => toast.dismiss(), 50);
  }, []);

  const verifyAndRecover = useCallback(
    async ({ allowRetry = false } = {}) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        markOffline();
        return false;
      }

      setIsChecking(true);
      try {
        if (backendUrl) {
          await axios.get(`${backendUrl}/api/health`, {
            timeout: 5000,
            _skipOfflineGuard: true,
          });
        }
        setIsOffline(false);
        if (wasOfflineRef.current) {
          wasOfflineRef.current = false;
          toast.dismiss();
          toast.success("Back online!", {
            toastId: 'back-online-toast',
          });
        }
        return true;
      } catch (error) {
        const isBackendOffline =
          !navigator.onLine ||
          error.response?.status === 503 ||
          error.response?.data?.offline === true;

        if (isBackendOffline) {
          if (allowRetry) {
            clearTimeout(retryTimerRef.current);
            retryTimerRef.current = setTimeout(() => {
              verifyAndRecover({ allowRetry: false });
            }, 1500);
          }
          return false;
        }

        setIsOffline(false);
        if (wasOfflineRef.current) {
          wasOfflineRef.current = false;
          toast.dismiss();
          toast.success("Back online!", {
            toastId: 'back-online-toast',
          });
        }
        return true;
      } finally {
        setIsChecking(false);
      }
    },
    [backendUrl, markOffline]
  );

  useEffect(() => {
    const handleOffline = () => {
      clearTimeout(retryTimerRef.current);
      markOffline();
    };

    const handleOnline = () => {
      verifyAndRecover({ allowRetry: true });
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    const interceptorId = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error?.config?._skipOfflineGuard) {
          return Promise.reject(error);
        }

        const isRemoteBackend =
          backendUrl &&
          !backendUrl.includes('localhost') &&
          !backendUrl.includes('127.0.0.1');

        const isOfflineError =
          (typeof navigator !== 'undefined' && !navigator.onLine) ||
          error?.response?.status === 503 ||
          error?.response?.data?.offline === true ||
          (isRemoteBackend && !error?.response && error?.code === 'ERR_NETWORK');

        if (isOfflineError) {
          markOffline();
        }

        return Promise.reject(error);
      }
    );

    return () => {
      clearTimeout(retryTimerRef.current);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      axios.interceptors.response.eject(interceptorId);
    };
  }, [backendUrl, markOffline, verifyAndRecover]);

  return (
    <>
      {children}

      {isOffline && (
        <div
          className={`fixed inset-0 z-[99999] ${bgClass} flex items-center justify-center p-4`}
          role="alert"
          aria-live="assertive"
        >
          <div className="bg-white border border-gray-200 rounded-2xl shadow-lg max-w-md w-full p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-orange-50 flex items-center justify-center">
              <svg
                className="w-8 h-8 text-[#f97000]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="2" y1="2" x2="22" y2="22" />
                <path d="M8.5 16.5a5 5 0 0 1 7 0" />
                <path d="M2 8.82a15 15 0 0 1 4.17-2.65" />
                <path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76" />
                <path d="M16.85 11.25a10 10 0 0 1 2.22 1.68" />
                <path d="M5 12.86a10 10 0 0 1 5.17-2.69" />
                <line x1="12" y1="20" x2="12.01" y2="20" />
              </svg>
            </div>

            <h1 className="text-2xl font-semibold text-gray-800">
              You&apos;re Offline
            </h1>
            <p className="text-sm text-gray-500 mt-2 leading-relaxed">
              It looks like your internet connection was lost. We&apos;ll
              automatically restore your session once you&apos;re back online.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={isChecking}
                onClick={() => verifyAndRecover({ allowRetry: false })}
                className="w-full py-2.5 px-6 bg-[#f97000] text-white text-sm font-medium rounded-full hover:opacity-90 transition-all disabled:opacity-60"
              >
                {isChecking ? 'Checking connection...' : 'Try Again'}
              </button>
              <p className="text-xs text-gray-400">
                Your current page and inputs are preserved.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default NetworkStatusGuard;
