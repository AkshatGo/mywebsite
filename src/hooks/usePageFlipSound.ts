"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * A short paper rustle made with the Web Audio API (no audio file).
 * Silent unless `enabled`; the browser only allows it after a click.
 */
export function usePageFlipSound(enabled: boolean) {
  const context = useRef<AudioContext | null>(null);

  useEffect(
    () => () => {
      void context.current?.close();
      context.current = null;
    },
    [],
  );

  return useCallback(() => {
    if (!enabled) return;
    try {
      const audio = context.current ?? new AudioContext();
      context.current = audio;
      const duration = 0.22;
      const buffer = audio.createBuffer(1, Math.floor(audio.sampleRate * duration), audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) {
        const t = i / data.length;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2) * (0.4 + 0.6 * Math.sin(t * Math.PI));
      }
      const source = audio.createBufferSource();
      source.buffer = buffer;
      const filter = audio.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 2200;
      filter.Q.value = 0.7;
      const gain = audio.createGain();
      gain.gain.value = 0.18;
      source.connect(filter).connect(gain).connect(audio.destination);
      source.start();
    } catch {
      // Audio is a nicety; a browser that refuses it changes nothing.
    }
  }, [enabled]);
}
