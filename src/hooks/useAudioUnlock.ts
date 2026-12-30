import { useEffect } from "react";
import { unlockAudio } from "@/src/utils/sound/chimes";

/** Listens for every tap, not just the first: a phone call or a locked screen suspends audio again. */
export const useAudioUnlock = (isActive: boolean) => {
  useEffect(() => {
    if (!isActive) return;

    document.addEventListener("click", unlockAudio, true);
    document.addEventListener("keydown", unlockAudio, true);

    return () => {
      document.removeEventListener("click", unlockAudio, true);
      document.removeEventListener("keydown", unlockAudio, true);
    };
  }, [isActive]);
};
