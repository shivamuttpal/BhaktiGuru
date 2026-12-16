import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight, RotateCw } from 'lucide-react';
import { Mark } from '../../landing/components/Logo';
import { GATES } from '../content';
import { scrollToId } from '../ui';
import { ORBIT_END } from '../world/framing';
import Orbit from './Orbit';
import '../gates.css';

const CAMERA_END = .895;
const INTRO_END = .05;
const ARRIVAL = GATES.reflections.length + 1;

// Use the rendered camera position so the same reflection follows each part
// of the circle when scrolling, reversing or playing the film fallback.
function stageAt(progress) {
  if (progress < INTRO_END) return 0;
  if (progress >= ORBIT_END) return ARRIVAL;
  const fraction = (progress - INTRO_END) / (ORBIT_END - INTRO_END);
  return 1 + Math.floor(fraction * GATES.reflections.length);
}

function Reflection({ item }) {
  return (
    <>
      <div className="tg-ascent__lotus tg-ascent__name">
        <span lang="hi">{item.hindi}</span><span aria-hidden="true">·</span>{item.name}
      </div>
      <h3>{item.title}</h3>
      <p>{item.body}</p>
    </>
  );
}

export default function Gates() {
  const track = useRef(null);
  const playback = useRef(null);
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end start'] });
  const flight = useTransform(scrollYProgress, value => reduced ? 0 : value);
  const target = useTransform(flight, [0, CAMERA_END], [0, 1]);
  const camera = useSpring(target, { stiffness: 425, damping: 41, restDelta: .0001, restSpeed: .001 });
  const sceneOpacity = useTransform(flight, [.9, .931], [1, 0]);
  const copy = useTransform(camera, [.8, .87], [1, 0]);
  const visibility = useTransform(copy, value => value ? 'visible' : 'hidden');
  const pointerEvents = useTransform(flight, value => value < .95 ? 'auto' : 'none');
  const currentStage = useTransform(camera, stageAt);
  useMotionValueEvent(currentStage, 'change', setStage);

  useEffect(() => {
    const stop = () => playback.current?.stop();
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    events.forEach(event => window.addEventListener(event, stop, { passive: true }));
    return () => {
      stop();
      events.forEach(event => window.removeEventListener(event, stop));
    };
  }, []);

  const enter = () => scrollToId('courtyard');
  const play = () => {
    if (stage === ARRIVAL) return enter();
    if (reduced) return setStage(stage + 1);
    playback.current?.stop();
    const start = flight.get();
    const top = track.current.getBoundingClientRect().top + window.scrollY;
    const height = track.current.offsetHeight;
    const turn = ORBIT_END * CAMERA_END;
    // Allow nearly five seconds to read each reflection, then approach the doors.
    const circleSeconds = 21 * Math.max(0, 1 - start / turn);
    const duration = circleSeconds + 8;
    playback.current = animate(start, [start, turn, 1], {
      duration, ease: 'linear', times: [0, circleSeconds / duration, 1],
      onUpdate: value => window.scrollTo({ top: top + value * height, behavior: 'instant' }),
      onComplete: enter,
    });
  };

  const reflection = GATES.reflections[stage - 1];
  const arriving = stage === ARRIVAL;
  return (
    <section ref={track} id="gates" data-chapter="gates" className="tg-ascent" aria-label="Parikrama">
      <div className="tg-ascent__pin">
        <motion.div className="tg-ascent__stage" style={{ pointerEvents }}>
          <motion.div className="tg-ascent__landscape" style={{ opacity: sceneOpacity }} aria-hidden="true">
            <img src="/assets/temple/flight.webp" alt="" />
            {!reduced && <Orbit progress={camera} />}
          </motion.div>
          <motion.div className="tg-ascent__copy" style={{ opacity: copy, visibility }}>
            <div aria-live="polite" aria-atomic="true">
              <div className="tg-ascent__words" key={stage}>
                {reflection ? <Reflection item={reflection} /> : <>
                  <div className="tg-ascent__lotus"><Mark /></div>
                  {arriving ? <>
                    <h2>{GATES.arrival} <em>{GATES.mandir}</em></h2>
                    <p>{GATES.prayer}</p>
                  </> : <h2>{GATES.title} <em>{GATES.emphasis}</em></h2>}
                </>}
              </div>
            </div>
            {(stage === 0 || reduced) && <button type="button" className="tg-ascent__action" onClick={play}>
              {arriving ? <>{GATES.enter} <ArrowDown size={17} aria-hidden="true" /></> : reflection
                ? <>{GATES.next} <ArrowRight size={17} aria-hidden="true" /></>
                : <>{GATES.invite} <RotateCw size={17} aria-hidden="true" /></>}
            </button>}
            {stage > 0 && !(arriving && reduced) &&
              <button type="button" className="tg-ascent__skip" onClick={enter}>
                {arriving ? GATES.enter : GATES.skip} <ArrowDown size={15} aria-hidden="true" />
              </button>}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
