import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

/**
 * Fixed full-screen canvas that hosts the temple world. Three.js is loaded in
 * its own chunk, after first paint. Without WebGL the page shows a still
 * image of the Hall of Stars instead.
 */
const WorldCanvas = forwardRef(function WorldCanvas({ active }, ref) {
  const canvas = useRef(null);
  const world = useRef(null);
  const pending = useRef(0);
  const [status, setStatus] = useState('fallback');

  useImperativeHandle(ref, () => ({
    update(journey) {
      pending.current = journey;
      world.current?.setJourney(journey);
    },
  }), []);

  useEffect(() => {
    if (!active) return;
    setStatus('fallback');
    let disposed = false;
    let w;
    const mobile = window.matchMedia('(max-width: 820px), (pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onResize = () => w && w.resize();
    const onPointer = (e) => w && w.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    const onVisibility = () => { if (!w) return; if (document.hidden) w.stop(); else w.start(); };

    import(/* webpackChunkName: "temple-world" */ './world/TempleWorld')
      .then(async ({ default: TempleWorld }) => {
        if (disposed) return;
        try {
          w = new TempleWorld(canvas.current, { mobile, reduced });
        } catch (err) {
          console.warn('[TempleWorld] WebGL unavailable:', err);
          setStatus('fallback');
          return;
        }
        world.current = w;
        w.setJourney(pending.current);
        await w.init();
        if (disposed) return;
        w.start();
        setStatus('ready');
        window.addEventListener('resize', onResize);
        window.addEventListener('pointermove', onPointer, { passive: true });
        document.addEventListener('visibilitychange', onVisibility);
      })
      .catch((err) => {
        console.warn('[TempleWorld] failed to start:', err);
        if (!disposed) setStatus('fallback');
      });

    return () => {
      disposed = true;
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVisibility);
      if (w) w.dispose();
      world.current = null;
    };
  }, [active]);

  if (!active) return null;
  return (
    <div className={`tg-world tg-world--${status}`} aria-hidden="true">
      <canvas ref={canvas} className="tg-world__canvas" />
      <div className="tg-world__fallback" />
    </div>
  );
});

export default WorldCanvas;
