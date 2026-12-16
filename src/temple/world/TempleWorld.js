import * as THREE from 'three';
import { CAMERA_KEYS, PALETTE_KEYS } from '../chapters';
import { buildSky, buildSkyKundli, buildEmbers } from './build';

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// The camera still follows the journey through the sky above the mandir.
// The shrine and doorway are independent image layers in Opening.jsx.
export default class TempleWorld {
  constructor(canvas, { mobile = false, reduced = false } = {}) {
    this.canvas = canvas;
    this.mobile = mobile;
    this.reduced = reduced;
    this.target = { journey: 0 };
    this.state = { journey: 0 };
    this.pointer = new THREE.Vector2();
    this.pointerSmooth = new THREE.Vector2();
    this.time = 0;
    this.running = false;
    this.ready = false;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog('#FFD9A6', 30, 240);
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 1200);
    this.look = new THREE.Vector3();
    this.palette = {};
    this._tmp = { pos: new THREE.Vector3(), look: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3() };
    this._loop = this._loop.bind(this);
    this.clock = new THREE.Clock();
  }

  async init() {
    this.sky = buildSky();
    this.kundli = buildSkyKundli();
    this.embers = buildEmbers(this.mobile ? 220 : 600);
    this.scene.add(this.sky.mesh, this.kundli.group, this.embers);
    this.resize();
    this.ready = true;
    this._frame(0.016, true);
    this.renderer.render(this.scene, this.camera);
  }

  setJourney(j) { this.target.journey = j; }
  setPointer(x, y) { this.pointer.set(x, y); }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.portrait = w / h < 0.85;
    this.camera.fov = this.portrait ? 58 : w / h < 1.25 ? 50 : 42;
    this.camera.updateProjectionMatrix();
    const scale = h * this.renderer.getPixelRatio() * 0.5;
    this.embers.material.uniforms.uScale.value = scale;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.clock.getDelta();
    this.raf = requestAnimationFrame(this._loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  _loop() {
    if (!this.running) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    if (this.ready) {
      this._frame(dt);
      this.renderer.render(this.scene, this.camera);
    }
    this.raf = requestAnimationFrame(this._loop);
  }

  _cameraAt(j, out, outLook) {
    const keys = CAMERA_KEYS;
    let i = 0;
    while (i < keys.length - 2 && j > keys[i + 1].at) i++;
    const a = keys[i], b = keys[i + 1];
    const t = smooth(a.at, b.at, j);
    const pick = (k) => {
      if (!this.portrait) return k;
      if (k.m) return k.m;
      const pos = this._tmp.a.fromArray(k.pos), look = this._tmp.b.fromArray(k.look);
      const d = pos.clone().sub(look).multiplyScalar(1.3);
      const p = look.clone().add(d);
      p.x *= 0.5;
      return { pos: p.toArray(), look: [look.x * 0.5, look.y, look.z] };
    };
    const ka = pick(a), kb = pick(b);
    out.fromArray(ka.pos).lerp(this._tmp.a.fromArray(kb.pos), t);
    outLook.fromArray(ka.look).lerp(this._tmp.b.fromArray(kb.look), t);
  }

  _paletteAt(j) {
    const keys = PALETTE_KEYS;
    let i = 0;
    while (i < keys.length - 2 && j > keys[i + 1].at) i++;
    const a = keys[i].p, b = keys[i + 1].p;
    const t = smooth(keys[i].at, keys[i + 1].at, j);
    const out = this.palette;
    for (const k in a) {
      if (typeof a[k] === 'string') {
        out[k] = out[k] || new THREE.Color();
        const to = this._c || (this._c = new THREE.Color());
        out[k].set(a[k]).lerp(to.set(b[k]), t);
      } else out[k] = a[k] + (b[k] - a[k]) * t;
    }
    return out;
  }

  _frame(dt, instant = false) {
    const st = this.state, tg = this.target;
    const k = instant ? 1 : 1 - Math.exp(-dt * (this.reduced ? 10 : 3.2));
    st.journey += (tg.journey - st.journey) * k;
    if (!this.reduced) this.time += dt;
    const t = this.time;
    const j = st.journey;

    // Camera
    const { pos, look } = this._tmp;
    this._cameraAt(j, pos, look);
    this.pointerSmooth.lerp(this.pointer, instant ? 1 : 1 - Math.exp(-dt * 3));
    const par = this.reduced ? 0 : (this.portrait ? 0.15 : 0.45);
    pos.x += this.pointerSmooth.x * par;
    pos.y += -this.pointerSmooth.y * par * 0.4;
    if (!this.reduced) pos.y += Math.sin(t * 0.5) * 0.04;
    this.camera.position.copy(pos);
    this.camera.lookAt(look);

    // Palette
    const p = this._paletteAt(j);
    const u = this.sky.uniforms;
    u.uTop.value.copy(p.top); u.uHorizon.value.copy(p.horizon); u.uBottom.value.copy(p.bottom);
    u.uSun.value.copy(p.sun); u.uSunAmt.value = p.sunAmt; u.uStars.value = p.stars; u.uTime.value = t;
    u.uSunDir.value.set(-0.2, p.sunY, -1).normalize();
    this.sky.mesh.position.copy(this.camera.position);
    this.scene.fog.color.copy(p.horizon);
    this.renderer.toneMappingExposure = p.exposure;
    this.embers.material.uniforms.uTime.value = t;
    this.embers.material.uniforms.uAmt.value = p.ember;

    // Sky kundli
    const night = smooth(3.9, 4.35, j) * (1 - smooth(4.85, 5.3, j));
    this.kundli.mats.forEach((m) => { m.opacity = night * 0.75; });
    this.kundli.group.lookAt(this.camera.position);
    this.kundli.group.visible = night > 0.001;
    this.kundli.planets.forEach((m) => {
      const d = m.userData;
      const a = d.phase + t * d.speed;
      m.position.set(Math.cos(a) * d.r, Math.sin(a) * d.r * 0.82 + d.tilt * 6, Math.sin(a + d.tilt) * 1.5);
      m.material.opacity = night;
      d.glow.material.opacity = night * 0.8;
    });
  }

  dispose() {
    this.disposed = true;
    this.stop();
    this.scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      mats.forEach((m) => {
        Object.values(m).forEach((v) => v && v.isTexture && v.dispose());
        if (m.uniforms) Object.values(m.uniforms).forEach((uu) => uu.value && uu.value.isTexture && uu.value.dispose());
        m.dispose();
      });
    });
    this.renderer.dispose();
  }
}
