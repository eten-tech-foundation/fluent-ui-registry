'use client';

import * as React from 'react';

/** Made-up recording shapes for the demos, the same on the server and in the browser. */
export function sampleBars(seed: number, count: number): number[] {
  let state = seed * 7919 + 13;
  return Array.from({ length: count }, (_, i) => {
    state = (state * 16807) % 2147483647;
    const swell = Math.sqrt(Math.sin((Math.PI * (i + 0.5)) / count));
    return Math.max(0.12, (0.3 + (0.7 * state) / 2147483647) * swell);
  });
}

/** Stands in for an audio element: moves the position while playing and stops at the end. */
export function usePlayback(duration: number) {
  const [position, setPosition] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [from, setFrom] = React.useState(0);

  React.useEffect(() => {
    if (!playing) return;
    const started = performance.now();
    const timer = setInterval(() => {
      const at = from + (performance.now() - started) / 1000;
      if (at < duration) return setPosition(at);
      setPosition(0);
      setFrom(0);
      setPlaying(false);
    }, 50);
    return () => clearInterval(timer);
  }, [playing, from, duration]);

  const seek = (at: number) => {
    setPosition(at);
    setFrom(at);
  };
  const toggle = () => {
    setFrom(position);
    setPlaying(!playing);
  };

  return { position, playing, seek, toggle };
}
