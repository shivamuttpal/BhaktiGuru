import React, { createContext, useContext, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

const SceneContext = createContext(null);

export function Scene({ id, className = '', children, labelledBy, as: Tag = 'section', style, ...rest }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  return (
    <SceneContext.Provider value={scrollYProgress}>
      <Tag ref={ref} id={id} className={`scene ${className}`} aria-labelledby={labelledBy} style={style} {...rest}>
        {children}
      </Tag>
    </SceneContext.Provider>
  );
}

export function Layer({ speed = 0, className = '', children, x = 0, style, decorative = true }) {
  const progress = useContext(SceneContext);
  const reduced = useReducedMotion();
  const s = reduced ? 0 : speed;
  const y = useTransform(progress, [0, 1], [s, -s]);
  const dx = useTransform(progress, [0, 1], [reduced ? 0 : x, reduced ? 0 : -x]);
  return (
    <motion.div className={`layer ${className}`} style={{ ...style, y, x: dx }} aria-hidden={decorative}>
      {children}
    </motion.div>
  );
}

