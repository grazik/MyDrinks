import { useCallback, useRef, useState } from "react";
import { useAudioUnlock } from "@/src/hooks/useAudioUnlock";
import { useWakeLock } from "@/src/hooks/useWakeLock";
import { playChime, unlockAudio } from "@/src/utils/sound/chimes";

// A rush of orders should ring once, not once per order.
const MIN_CHIME_GAP_MS = 3000;

/** Starts off on every visit: browsers only allow sound after a tap on the page. */
export const useBarSound = () => {
  const [isOn, setIsOn] = useState(false);
  const lastChimeAtRef = useRef(0);

  useAudioUnlock(isOn);
  useWakeLock(isOn);

  const turnOn = useCallback(() => {
    unlockAudio();
    playChime("newOrder");
    setIsOn(true);
  }, []);

  const turnOff = useCallback(() => setIsOn(false), []);

  const ring = () => {
    const now = Date.now();

    if (!isOn || now - lastChimeAtRef.current < MIN_CHIME_GAP_MS) return;

    lastChimeAtRef.current = now;
    playChime("newOrder");
  };

  return { isOn, turnOn, turnOff, ring };
};
