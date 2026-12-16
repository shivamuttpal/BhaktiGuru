export const ORBIT_END = .62;

// The courtyard photo and the texture inside the mandir share this end pose.
export const altar = { size: 6.98, y: 2.765, z: -3.69 };
export const landing = { y: 2.8, z: 5.17 };

export function portraitWeight(aspect) {
  const t = Math.min(1, Math.max(0, (aspect - .45) / (1.28 - .45)));
  return 1 - t*t*(3 - 2*t);
}

export function landingFov(portrait) {
  return 36 + 9*portrait;
}

// Match the projection before moving the shrine into its final layout.
// Measure untransformed dimensions on resize, never while scrubbing.
export function alignShrine(view) {
  const stage = view.parentElement;
  const width = stage.clientWidth, height = stage.clientHeight;
  const w = view.offsetWidth, h = view.offsetHeight;
  if (!width || !height || !w || !h) return;
  const fov = landingFov(portraitWeight(width / height));
  const pixelsPerUnit = height / (2 * (landing.z - altar.z) * Math.tan(fov * Math.PI / 360));
  const scale = altar.size * pixelsPerUnit / Math.max(w, h);
  const position = getComputedStyle(view.querySelector('img')).objectPosition.split(' ');
  const crop = (Math.max(h,w) - h) * (.5 - parseFloat(position[1])/100);
  const x = width/2 - view.offsetLeft - w/2;
  const y = height/2 + (landing.y - altar.y)*pixelsPerUnit - view.offsetTop - h/2 - crop*scale;
  view.style.setProperty('--entry-x', x + 'px');
  view.style.setProperty('--entry-y', y + 'px');
  view.style.setProperty('--entry-scale', scale - 1);
}
