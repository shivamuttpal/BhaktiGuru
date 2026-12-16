import React from 'react';

/** Scenery drawn in SVG: every piece is a separate layer so it can move at its own speed. */

const STONE = '#F4DEB6';
const STONE_SHADE = '#E2BC85';
const STONE_LINE = '#C8955A';
const STONE_DARK = '#B07A45';

export function Sun({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FFF4D6" />
          <stop offset=".28" stopColor="#FFE2A3" stopOpacity=".95" />
          <stop offset=".6" stopColor="#F8C774" stopOpacity=".35" />
          <stop offset="1" stopColor="#F8C774" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="200" fill="url(#sunGlow)" />
      <circle cx="200" cy="200" r="58" fill="#FFF3D2" />
    </svg>
  );
}

function cloudPath(x, y, s) {
  return `M${x} ${y} q${8 * s} ${-22 * s} ${30 * s} ${-14 * s} q${10 * s} ${-26 * s} ${40 * s} ${-14 * s} q${22 * s} ${-10 * s} ${34 * s} ${12 * s} q${22 * s} ${2 * s} ${18 * s} ${16 * s} z`;
}

export function Clouds({ className = '', tone = '#FFFFFF' }) {
  return (
    <svg className={className} viewBox="0 0 1440 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <g fill={tone}>
        <path d={cloudPath(80, 120, 2.2)} opacity=".75" />
        <path d={cloudPath(420, 70, 1.4)} opacity=".6" />
        <path d={cloudPath(980, 140, 2.6)} opacity=".7" />
        <path d={cloudPath(1260, 60, 1.3)} opacity=".55" />
        <path d={cloudPath(640, 210, 1.8)} opacity=".45" />
      </g>
    </svg>
  );
}

export function Hills({ className = '', far = '#EBCBA2', near = '#DDB287' }) {
  return (
    <svg className={className} viewBox="0 0 1440 360" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M0 210 L120 150 L230 196 L360 110 L480 180 L600 130 L760 200 L880 120 L1010 186 L1130 104 L1260 170 L1440 120 V360 H0 Z" fill={far} />
      <path d="M0 270 Q180 210 360 250 T720 240 T1080 252 T1440 236 V360 H0 Z" fill={near} />
    </svg>
  );
}

function Shikhara({ cx, base, top, w, fill = STONE, shade = STONE_SHADE, line = STONE_LINE, flag = false }) {
  const h = base - top;
  const half = w / 2;
  const tw = w * 0.2;
  const d = `M${cx - half} ${base} C${cx - half + w * 0.03} ${base - h * 0.42} ${cx - tw * 1.6} ${top + h * 0.2} ${cx - tw / 2} ${top} L${cx + tw / 2} ${top} C${cx + tw * 1.6} ${top + h * 0.2} ${cx + half - w * 0.03} ${base - h * 0.42} ${cx + half} ${base} Z`;
  const bands = [];
  for (let i = 1; i < 9; i += 1) {
    const y = base - (h * i) / 9;
    const t = i / 9;
    const hw = half * (1 - t * 0.78);
    bands.push(<path key={i} d={`M${cx - hw} ${y} Q${cx} ${y + 5} ${cx + hw} ${y}`} stroke={line} strokeWidth="1.4" fill="none" opacity=".55" />);
  }
  return (
    <g>
      <path d={d} fill={fill} />
      <path d={`M${cx} ${base} C${cx + w * 0.02} ${base - h * 0.5} ${cx + tw * 0.2} ${top + h * 0.2} ${cx + tw / 2} ${top} L${cx + tw / 2} ${top} C${cx + tw * 1.6} ${top + h * 0.2} ${cx + half - w * 0.03} ${base - h * 0.42} ${cx + half} ${base} Z`} fill={shade} opacity=".7" />
      {bands}
      <ellipse cx={cx} cy={top - 4} rx={tw * 0.95} ry={tw * 0.32} fill={shade} stroke={line} strokeWidth="1.2" />
      <path d={`M${cx - tw * 0.3} ${top - 8} q${tw * 0.3} ${-tw * 0.9} ${tw * 0.6} 0 z`} fill="#D99A2B" />
      {flag && (
        <g>
          <path d={`M${cx} ${top - 12} v-38`} stroke={STONE_DARK} strokeWidth="2" />
          <path className="flag" d={`M${cx} ${top - 50} l30 9 l-30 9 z`} fill="#E2621B" />
        </g>
      )}
    </g>
  );
}

export function TempleGrand({ className = '', doorGlow = false }) {
  return (
    <svg className={className} viewBox="0 0 600 520" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="doorLight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE3A1" />
          <stop offset="1" stopColor="#F2A93B" />
        </linearGradient>
      </defs>
      {/* Platform */}
      <rect x="70" y="452" width="460" height="22" fill={STONE_SHADE} />
      <rect x="100" y="432" width="400" height="22" fill={STONE} />
      <rect x="130" y="414" width="340" height="20" fill={STONE_SHADE} />
      {/* Steps */}
      <path d="M262 474 h76 l10 46 h-96 z" fill={STONE} />
      <path d="M262 486 h76 M258 498 h84 M255 510 h90" stroke={STONE_LINE} strokeWidth="1.5" />
      {/* Side mandapas */}
      <Shikhara cx={140} base={330} top={226} w={110} />
      <Shikhara cx={460} base={330} top={226} w={110} />
      <rect x="86" y="330" width="108" height="84" fill={STONE} />
      <rect x="406" y="330" width="108" height="84" fill={STONE} />
      {[96, 120, 144, 168, 416, 440, 464, 488].map((x) => (
        <rect key={x} x={x} y="342" width="8" height="72" fill={STONE_SHADE} />
      ))}
      {/* Secondary shikharas */}
      <Shikhara cx={226} base={306} top={150} w={110} />
      <Shikhara cx={374} base={306} top={150} w={110} />
      {/* Main shikhara */}
      <Shikhara cx={300} base={300} top={58} w={200} flag />
      {/* Sanctum */}
      <rect x="190" y="300" width="220" height="114" fill={STONE} />
      <rect x="190" y="300" width="220" height="12" fill={STONE_SHADE} />
      {[204, 228, 356, 380].map((x) => (
        <rect key={x} x={x} y="318" width="14" height="96" fill={STONE_SHADE} />
      ))}
      <path d="M262 414 v-56 q38 -44 76 0 v56 z" fill={STONE_LINE} />
      <path d="M270 414 v-52 q30 -34 60 0 v52 z" fill={doorGlow ? 'url(#doorLight)' : '#7A3A22'} />
      {/* Toran */}
      <path d="M256 352 q44 22 88 0" stroke="#E2621B" strokeWidth="3" fill="none" />
      {[266, 282, 300, 318, 334].map((x, i) => (
        <circle key={x} cx={x} cy={358 + (i === 2 ? 6 : i % 2 ? 3 : 0)} r="4" fill="#F2A93B" />
      ))}
    </svg>
  );
}

export function TempleRow({ className = '', fill = '#E6C79C' }) {
  // A far horizon of temple silhouettes.
  const t = (x, s) => (
    <g key={x} transform={`translate(${x} 0) scale(${s})`}>
      <path d="M0 200 C2 150 20 110 36 90 L44 90 C60 110 78 150 80 200 Z" />
      <path d="M38 90 v-18 l14 5 l-14 5" />
      <rect x="-14" y="200" width="108" height="40" />
    </g>
  );
  return (
    <svg className={className} viewBox="0 0 1440 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <g fill={fill}>
        {t(60, 0.8)}{t(260, 1.1)}{t(520, 0.7)}{t(860, 0.9)}{t(1120, 1.2)}{t(1330, 0.75)}
        <rect x="0" y="236" width="1440" height="4" />
      </g>
    </svg>
  );
}

export function Pathway({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 1440 400" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M640 0 H800 L1180 400 H260 Z" fill="#F1D9AE" />
      <path d="M640 0 H800 L1180 400 H260 Z" fill="none" stroke="#DDB27C" strokeWidth="3" />
      {[60, 130, 210, 300].map((y) => {
        const k = y / 400;
        const l = 640 - 380 * k;
        const r = 800 + 380 * k;
        return <path key={y} d={`M${l} ${y} H${r}`} stroke="#E2C08E" strokeWidth="2" />;
      })}
      {[-2, -1, 0, 1, 2].map((i) => (
        <path key={i} d={`M${720 + i * 32} 0 L${720 + i * 190} 400`} stroke="#E2C08E" strokeWidth="2" />
      ))}
    </svg>
  );
}

function Marigold({ x, y, r = 14 }) {
  const petals = [];
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    petals.push(<circle key={i} cx={x + Math.cos(a) * r * 0.62} cy={y + Math.sin(a) * r * 0.62} r={r * 0.5} fill="#F08A1C" />);
  }
  return (
    <g>
      {petals}
      <circle cx={x} cy={y} r={r * 0.62} fill="#F7A933" />
      <circle cx={x} cy={y} r={r * 0.28} fill="#E06A12" />
    </g>
  );
}

function Leaf({ x, y, a, s = 1, fill = '#6F8C3A' }) {
  return <path d="M0 0 q22 -18 52 0 q-30 18 -52 0 z" fill={fill} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} />;
}

export function Foliage({ className = '', side = 'left' }) {
  const flip = side === 'right' ? 'translate(400 0) scale(-1 1)' : undefined;
  return (
    <svg className={className} viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      <g transform={flip}>
        <Leaf x={-10} y={330} a={-40} s={2.4} fill="#5E7C31" />
        <Leaf x={20} y={380} a={-10} s={2.2} />
        <Leaf x={60} y={300} a={-70} s={1.8} fill="#82A04A" />
        <Leaf x={0} y={250} a={-20} s={1.6} fill="#5E7C31" />
        <Leaf x={120} y={390} a={-30} s={1.5} fill="#82A04A" />
        <Marigold x={70} y={340} r={20} />
        <Marigold x={130} y={368} r={16} />
        <Marigold x={34} y={292} r={14} />
        <Marigold x={170} y={392} r={12} />
      </g>
    </svg>
  );
}

export function Petals({ count = 10, className = '' }) {
  const items = Array.from({ length: count }, (_, i) => i);
  return (
    <div className={`petals ${className}`} aria-hidden="true">
      {items.map((i) => (
        <span
          key={i}
          className="petal"
          style={{
            left: `${(i * 97) % 100}%`,
            animationDelay: `${(i * 1.7) % 9}s`,
            animationDuration: `${10 + ((i * 3) % 7)}s`,
            '--drift': `${((i % 5) - 2) * 40}px`,
            background: i % 3 === 0 ? '#E2621B' : i % 3 === 1 ? '#F2A93B' : '#E8857A',
          }}
        />
      ))}
    </div>
  );
}

export function Mandala({ className = '', stroke = '#D99A2B' }) {
  const rings = [];
  for (let i = 0; i < 16; i += 1) {
    rings.push(
      <ellipse key={i} cx="200" cy="120" rx="22" ry="80" transform={`rotate(${i * 22.5} 200 200)`} fill="none" stroke={stroke} strokeWidth="1.2" />,
    );
  }
  return (
    <svg className={className} viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      <g opacity=".9">
        {rings}
        <circle cx="200" cy="200" r="190" fill="none" stroke={stroke} strokeWidth="1.2" />
        <circle cx="200" cy="200" r="170" fill="none" stroke={stroke} strokeWidth=".8" strokeDasharray="2 6" />
        <circle cx="200" cy="200" r="40" fill="none" stroke={stroke} strokeWidth="1.2" />
      </g>
    </svg>
  );
}

export function Diya({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 160 160" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="diyaGlow" cx="50%" cy="40%" r="50%">
          <stop offset="0" stopColor="#FFE7A8" stopOpacity=".9" />
          <stop offset="1" stopColor="#FFE7A8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="80" cy="62" r="60" fill="url(#diyaGlow)" />
      <path className="diya-flame" d="M80 30 q14 22 0 40 q-14 -18 0 -40 z" fill="#FFC23D" />
      <path d="M80 44 q6 10 0 20 q-6 -10 0 -20 z" fill="#FFF3C4" />
      <path d="M26 88 q54 44 108 0 q-6 34 -54 36 q-48 -2 -54 -36 z" fill="#B5541E" />
      <path d="M26 88 q54 18 108 0" stroke="#E07B1A" strokeWidth="4" fill="none" />
    </svg>
  );
}

export function Om({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <text x="50" y="74" textAnchor="middle" fontSize="80" fontFamily="'Noto Sans Devanagari', serif" fill="currentColor">ॐ</text>
    </svg>
  );
}

export function Lotus({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path d="M24 10 q8 10 0 24 q-8 -14 0 -24 z" fill="#E2621B" />
      <path d="M24 34 q-12 -2 -16 -16 q10 2 16 16 z" fill="#F2A93B" />
      <path d="M24 34 q12 -2 16 -16 q-10 2 -16 16 z" fill="#F2A93B" />
      <path d="M8 36 q16 6 32 0" stroke="#D99A2B" strokeWidth="2" fill="none" />
    </svg>
  );
}
