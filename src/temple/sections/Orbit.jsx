import React, { useEffect, useRef, useState } from 'react';

// The encoded sequence uses the same camera as the live renderer. Keep the
// last decoded frame on screen until a new seek finishes, even on reversal.
function Film({ progress }) {
  const video = useRef(null);
  useEffect(() => {
    const el = video.current;
    const seek = () => {
      if (el.readyState < 1 || el.seeking) return;
      const time = Math.round(progress.get() * 480) / 30;
      if (Math.abs(el.currentTime - time) > 1/60) el.currentTime = time;
    };
    el.addEventListener('loadedmetadata', seek);
    el.addEventListener('seeked', seek);
    const unsubscribe = progress.on('change', seek);
    seek();
    return () => {
      unsubscribe();
      el.removeEventListener('loadedmetadata', seek);
      el.removeEventListener('seeked', seek);
    };
  }, [progress]);
  return <video ref={video} muted playsInline preload="auto" src="/assets/temple/flight.mp4" poster="/assets/temple/flight.webp" />;
}

export default function Orbit({ progress }) {
  const canvas = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let disposed = false;
    let scene;
    const useMovie = () => { if (!disposed) setFallback(true); };
    el.addEventListener('webglcontextlost', useMovie);

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!scene || !w || !h) return;
      // Preserve detail on retina displays while bounding GPU memory on phones.
      const ratio = Math.min(window.devicePixelRatio || 1, 2.5, Math.sqrt(4000000 / (w*h)));
      scene.resize(Math.round(w*ratio), Math.round(h*ratio));
      scene.draw(progress.get());
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    const unsubscribe = progress.on('change', t => scene?.draw(t));

    async function init() {
      if (!el.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' })) return useMovie();
      const { createOrbit } = await import(/* webpackChunkName: "temple-orbit" */ '../world/orbit');
      if (disposed) return;
      const world = await createOrbit(el);
      if (disposed) return world.dispose();
      scene = world;
      resize();
      el.classList.add('is-ready');
    }
    init().catch(useMovie);
    return () => {
      disposed = true;
      observer.disconnect();
      unsubscribe();
      el.removeEventListener('webglcontextlost', useMovie);
      scene?.dispose();
    };
  }, [progress, fallback]);

  return fallback ? <Film progress={progress} /> : <canvas ref={canvas} />;
}
