import * as THREE from 'three';

/** Small canvas-generated textures, so the world needs no extra downloads. */

function canvas(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Soft round glow, used for flames, the sun halo and the gate light. */
export function glowTexture(inner = 'rgba(255,240,200,1)', outer = 'rgba(255,170,60,0)') {
  return canvas(128, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    r.addColorStop(0, inner);
    r.addColorStop(0.25, 'rgba(255,200,110,.55)');
    r.addColorStop(1, outer);
    g.fillStyle = r;
    g.fillRect(0, 0, s, s);
  });
}

/** Teardrop flame for diyas and deepastambha lamps. */
export function flameTexture() {
  return canvas(64, (g, s) => {
    const r = g.createRadialGradient(s / 2, s * 0.62, 1, s / 2, s * 0.62, s * 0.42);
    r.addColorStop(0, 'rgba(255,255,235,1)');
    r.addColorStop(0.35, 'rgba(255,205,90,.95)');
    r.addColorStop(0.7, 'rgba(255,120,30,.35)');
    r.addColorStop(1, 'rgba(255,90,0,0)');
    g.fillStyle = r;
    g.beginPath();
    g.moveTo(s / 2, s * 0.05);
    g.bezierCurveTo(s * 0.86, s * 0.45, s * 0.86, s * 0.95, s / 2, s * 0.95);
    g.bezierCurveTo(s * 0.14, s * 0.95, s * 0.14, s * 0.45, s / 2, s * 0.05);
    g.fill();
  });
}

/** Wispy mist puff. */
export function mistTexture() {
  return canvas(256, (g, s) => {
    for (let i = 0; i < 28; i++) {
      const x = s * (0.2 + Math.random() * 0.6);
      const y = s * (0.35 + Math.random() * 0.3);
      const rad = s * (0.12 + Math.random() * 0.18);
      const r = g.createRadialGradient(x, y, 0, x, y, rad);
      r.addColorStop(0, 'rgba(255,250,240,.16)');
      r.addColorStop(1, 'rgba(255,250,240,0)');
      g.fillStyle = r;
      g.fillRect(0, 0, s, s);
    }
  });
}

/** A rangoli / mandala for the courtyard floor, drawn in gold lines. */
export function rangoliTexture() {
  return canvas(1024, (g, s) => {
    const c = s / 2;
    g.translate(c, c);
    g.strokeStyle = 'rgba(217,154,43,.95)';
    g.fillStyle = 'rgba(217,154,43,.16)';
    g.lineCap = 'round';
    const ring = (r, w = 3) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); };
    ring(500, 6); ring(470, 2); ring(300, 4); ring(140, 3); ring(60, 3);
    // Outer lotus petals
    for (let i = 0; i < 24; i++) {
      g.save(); g.rotate((i / 24) * Math.PI * 2);
      g.lineWidth = 3;
      g.beginPath(); g.moveTo(0, -300);
      g.quadraticCurveTo(52, -390, 0, -462);
      g.quadraticCurveTo(-52, -390, 0, -300);
      g.fill(); g.stroke();
      g.beginPath(); g.arc(0, -485, 8, 0, Math.PI * 2); g.fill(); g.stroke();
      g.restore();
    }
    // Inner petals
    for (let i = 0; i < 12; i++) {
      g.save(); g.rotate((i / 12) * Math.PI * 2 + Math.PI / 12);
      g.lineWidth = 3;
      g.beginPath(); g.moveTo(0, -140);
      g.quadraticCurveTo(70, -220, 0, -296);
      g.quadraticCurveTo(-70, -220, 0, -140);
      g.fill(); g.stroke();
      g.restore();
    }
    // Dotted ring and eight-point star
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      g.beginPath(); g.arc(Math.cos(a) * 225, Math.sin(a) * 225, 4, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.lineWidth = 4;
    for (let k = 0; k < 2; k++) {
      g.save(); g.rotate(k * Math.PI / 4);
      g.strokeRect(-95, -95, 190, 190);
      g.restore();
    }
  });
}

/** Palm-leaf manuscript: a pale strip with rows of script-like strokes. */
export function leafTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 96;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 96);
  grd.addColorStop(0, '#E9D2A1'); grd.addColorStop(1, '#D8B77A');
  g.fillStyle = grd;
  g.beginPath(); if (g.roundRect) g.roundRect(2, 6, 508, 84, 40); else g.rect(2, 6, 508, 84); g.fill();
  g.strokeStyle = 'rgba(70,35,15,.75)';
  g.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = 26 + row * 16;
    g.beginPath(); g.moveTo(48, y - 6); g.lineTo(464, y - 6); g.stroke(); // shirorekha
    for (let x = 52; x < 460; x += 9 + Math.random() * 7) {
      g.beginPath();
      g.moveTo(x, y - 6);
      g.quadraticCurveTo(x + 3, y + 2, x + (Math.random() * 6 - 1), y + 4);
      g.stroke();
    }
  }
  g.fillStyle = 'rgba(90,40,20,.6)';
  g.beginPath(); g.arc(256, 48, 5, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Soft dark ellipse for contact shadows under figures. */
export function shadowTexture() {
  return canvas(128, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    r.addColorStop(0, 'rgba(40,20,10,.55)');
    r.addColorStop(1, 'rgba(40,20,10,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, s, s);
  });
}

/** Petal silhouette, used as an alpha map so petals are not rectangles. */
export function petalTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64);
  const r = g.createRadialGradient(32, 40, 2, 32, 34, 30);
  r.addColorStop(0, '#fff'); r.addColorStop(0.75, '#ddd'); r.addColorStop(1, '#000');
  g.fillStyle = r;
  g.beginPath();
  g.moveTo(32, 4);
  g.bezierCurveTo(58, 18, 54, 56, 32, 60);
  g.bezierCurveTo(10, 56, 6, 18, 32, 4);
  g.fill();
  return new THREE.CanvasTexture(c);
}
