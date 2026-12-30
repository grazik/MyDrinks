import { useEffect } from "react";

/** Keeps the screen on while active, in browsers that support it. */
export const useWakeLock = (isActive: boolean) => {
  useEffect(() => {
    if (!isActive || !("wakeLock" in navigator)) return;

    let lock: WakeLockSentinel | null = null;
    let isCancelled = false;

    const request = async () => {
      if (document.visibilityState !== "visible") return;

      try {
        const acquired = await navigator.wakeLock.request("screen");

        if (isCancelled) {
          await acquired.release();
          return;
        }

        lock = acquired;
      } catch {
        // Refused, e.g. in low power mode: the screen just locks as usual.
      }
    };

    // The browser drops the lock whenever the page is hidden.
    document.addEventListener("visibilitychange", request);
    request();

    return () => {
      isCancelled = true;
      document.removeEventListener("visibilitychange", request);
      lock?.release().catch(() => {});
    };
  }, [isActive]);
};
