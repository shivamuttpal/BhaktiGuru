import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { glowTexture, flameTexture, mistTexture, rangoliTexture, leafTexture, shadowTexture, petalTexture } from './textures';

/* World layout (metres, y up, visitor walks towards -z)
   gate z=0 · courtyard centre z=-7 · temple centre z=-26 · sky kundli z=-50 */
export const TEMPLE_Z = -26;
export const COURT = { x: 0, z: -7, r: 6.6 };
export const SHRINE_ANGLES = [-80, -48, -16, 16, 48, 80].map((d) => THREE.MathUtils.degToRad(d));
export const KUNDLI_POS = new THREE.Vector3(0, 46, -62);

export const shrinePosition = (i, y = 0) => new THREE.Vector3(
  COURT.x + Math.sin(SHRINE_ANGLES[i]) * COURT.r, y, COURT.z - Math.cos(SHRINE_ANGLES[i]) * COURT.r,
);

const stone = (color = '#E6C597') => new THREE.MeshStandardMaterial({ color, roughness: 0.86, metalness: 0, flatShading: true });
const goldMetal = () => new THREE.MeshStandardMaterial({ color: '#E2A93B', roughness: 0.32, metalness: 0.9, emissive: '#4a2800', emissiveIntensity: 0.25 });

function at(geo, x, y, z, ry = 0) {
  const g = geo.clone();
  if (ry) g.rotateY(ry);
  g.translate(x, y, z);
  return g;
}

/* ── Sky ─────────────────────────────────────────────────────────────── */

export function buildSky() {
  const uniforms = {
    uTop: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uBottom: { value: new THREE.Color() },
    uSun: { value: new THREE.Color() },
    uSunDir: { value: new THREE.Vector3(-0.2, 0.16, -1).normalize() },
    uSunAmt: { value: 1 },
    uStars: { value: 0 },
    uTime: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uTop, uHorizon, uBottom, uSun, uSunDir;
      uniform float uSunAmt, uStars, uTime;
      varying vec3 vDir;
      float hash(vec3 p){ p = fract(p * 0.3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 col = mix(uHorizon, uTop, smoothstep(0.0, 0.6, h));
        col = mix(col, uBottom, smoothstep(0.0, -0.25, h));
        float s = max(dot(d, normalize(uSunDir)), 0.0);
        col += uSun * uSunAmt * (pow(s, 900.0) * 6.0 + pow(s, 60.0) * 0.6 + pow(s, 6.0) * 0.22);
        // stars
        vec3 p = d * 240.0;
        vec3 cell = floor(p);
        float r = hash(cell);
        float star = step(0.9965, r) * smoothstep(0.42, 0.0, length(fract(p) - 0.5));
        star *= 0.6 + 0.4 * sin(uTime * (1.5 + r * 3.0) + r * 40.0);
        col += vec3(1.0, 0.95, 0.85) * star * uStars * smoothstep(0.02, 0.25, h);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms };
}

/* ── Ground, courtyard floor, hills ──────────────────────────────────── */

export function buildGround() {
  const group = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.CircleGeometry(320, 64), new THREE.MeshStandardMaterial({ color: '#D9B98B', roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Paved courtyard inside the walls
  const paving = new THREE.Mesh(new THREE.PlaneGeometry(30, 41), new THREE.MeshStandardMaterial({ color: '#EBD3AC', roughness: 0.8 }));
  paving.rotation.x = -Math.PI / 2;
  paving.position.set(0, 0.01, -19.5);
  paving.receiveShadow = true;
  group.add(paving);

  // Rangoli, which glows after dark
  const tex = rangoliTexture();
  const rangoliMat = new THREE.MeshStandardMaterial({
    map: tex, emissiveMap: tex, emissive: new THREE.Color('#FFB347'), emissiveIntensity: 0,
    transparent: true, roughness: 0.6, depthWrite: false,
  });
  const rangoli = new THREE.Mesh(new THREE.CircleGeometry(5.2, 64), rangoliMat);
  rangoli.rotation.x = -Math.PI / 2;
  rangoli.position.set(COURT.x, 0.03, COURT.z);
  group.add(rangoli);

  // Distant hills, softened by fog
  const hills = [];
  const hillGeo = new THREE.ConeGeometry(1, 1, 7, 1);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.1;
    const r = 150 + Math.random() * 70;
    const h = 18 + Math.random() * 30;
    const w = 40 + Math.random() * 40;
    hills.push(at(hillGeo.clone().scale(w, h, w * 0.8), Math.sin(a) * r, h / 2 - 1, Math.cos(a) * r - 30));
  }
  const hillMesh = new THREE.Mesh(mergeGeometries(hills), new THREE.MeshStandardMaterial({ color: '#B59A8E', roughness: 1, flatShading: true }));
  group.add(hillMesh);

  return { group, rangoliMat };
}

/* ── Main temple: Nagara shikhara with mandapa ───────────────────────── */

function shikharaGeometry(scale = 1) {
  const parts = [];
  const H = 14 * scale;
  const base = 3.4 * scale;
  const tiers = 15;
  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers;
    const t1 = (i + 1) / tiers;
    const r = (t) => base * Math.pow(1 - Math.pow(t, 1.7), 0.72) + 0.5 * scale;
    const h = H / tiers;
    const y = t0 * H;
    // 16-point stellate section: two octagons, offset by 22.5°
    parts.push(at(new THREE.CylinderGeometry(r(t1), r(t0), h * 0.86, 8), 0, y + h * 0.43, 0));
    parts.push(at(new THREE.CylinderGeometry(r(t1) * 0.93, r(t0) * 0.93, h * 0.86, 8), 0, y + h * 0.43, 0, Math.PI / 8));
    // horizontal band (bhumi amalaka line)
    parts.push(at(new THREE.CylinderGeometry(r(t0) * 1.04, r(t0) * 1.06, h * 0.16, 8), 0, y + h * 0.92, 0, Math.PI / 16));
  }
  const top = H;
  // Amalaka: a ribbed ring stone
  const amalaka = new THREE.TorusGeometry(0.95 * scale, 0.42 * scale, 8, 24);
  amalaka.rotateX(Math.PI / 2);
  parts.push(at(amalaka, 0, top + 0.35 * scale, 0));
  parts.push(at(new THREE.CylinderGeometry(0.75 * scale, 0.9 * scale, 0.35 * scale, 16), 0, top + 0.82 * scale, 0));
  return { geo: mergeGeometries(parts.map((p) => p.toNonIndexed())), top: top + 1.0 * scale };
}

function kalashGeometry(s = 1) {
  const pts = [
    [0, 0], [0.32, 0], [0.42, 0.18], [0.46, 0.4], [0.36, 0.62], [0.2, 0.72], [0.24, 0.82], [0.12, 0.92], [0.05, 1.25], [0, 1.32],
  ].map(([x, y]) => new THREE.Vector2(x * s, y * s));
  return new THREE.LatheGeometry(pts, 16);
}

export function buildTemple() {
  const group = new THREE.Group();
  group.position.z = TEMPLE_Z;
  const mat = stone('#E9C899');
  const plinthMat = stone('#D5AE7D');
  const castShadow = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

  // Jagati: three stepped terraces
  const steps = [[24, 18], [21, 15.5], [18, 13]].map(([w, d], i) => at(new THREE.BoxGeometry(w, 0.6, d), 0, 0.3 + i * 0.6, 1));
  // Front stairs
  for (let i = 0; i < 6; i++) steps.push(at(new THREE.BoxGeometry(4.2, 0.3, 0.6), 0, 0.15 + i * 0.3, 10.6 - i * 0.45));
  group.add(castShadow(new THREE.Mesh(mergeGeometries(steps), plinthMat)));

  const deck = 1.8;
  // Garbhagriha (sanctum) walls with pilaster ribs
  const walls = [at(new THREE.BoxGeometry(7.4, 4.4, 7.4), 0, deck + 2.2, -1.5)];
  for (let i = -3; i <= 3; i++) {
    walls.push(at(new THREE.BoxGeometry(0.42, 4.4, 0.3), i * 1.1, deck + 2.2, 2.3));
    walls.push(at(new THREE.BoxGeometry(0.3, 4.4, 0.42), 3.85, deck + 2.2, -1.5 + i * 1.1));
    walls.push(at(new THREE.BoxGeometry(0.3, 4.4, 0.42), -3.85, deck + 2.2, -1.5 + i * 1.1));
  }
  walls.push(at(new THREE.BoxGeometry(8.4, 0.5, 8.4), 0, deck + 4.6, -1.5)); // cornice
  group.add(castShadow(new THREE.Mesh(mergeGeometries(walls), mat)));

  // Main shikhara and urushringas (subsidiary towers)
  const main = shikharaGeometry(1);
  const tower = castShadow(new THREE.Mesh(main.geo, mat));
  tower.position.set(0, deck + 4.85, -1.5);
  group.add(tower);
  const smallTowers = [];
  const small = shikharaGeometry(0.42);
  const tiny = shikharaGeometry(0.28);
  [[0, 3.6], [3.6, 0], [-3.6, 0], [0, -3.6]].forEach(([x, z]) => smallTowers.push(at(small.geo, x, deck + 4.85, -1.5 + z)));
  [[2.9, 2.9], [-2.9, 2.9], [2.9, -2.9], [-2.9, -2.9]].forEach(([x, z]) => smallTowers.push(at(tiny.geo, x, deck + 4.85, -1.5 + z)));
  group.add(castShadow(new THREE.Mesh(mergeGeometries(smallTowers), mat)));

  // Gold kalash and flag on the summit
  const summitY = deck + 4.85 + main.top;
  const gold = goldMetal();
  const kalash = new THREE.Mesh(kalashGeometry(1.1), gold);
  kalash.position.set(0, summitY - 0.1, -1.5);
  group.add(kalash);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 6), gold);
  pole.position.set(0.5, summitY + 1.4, -1.5);
  group.add(pole);
  const flagGeo = new THREE.PlaneGeometry(2.2, 1.1, 12, 4);
  flagGeo.translate(1.1, 0, 0);
  const flag = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({ color: '#F26A1B', side: THREE.DoubleSide, roughness: 0.7, emissive: '#7a2a00', emissiveIntensity: 0.2 }));
  flag.position.set(0.52, summitY + 2.4, -1.5);
  flag.userData.base = flagGeo.attributes.position.array.slice();
  group.add(flag);

  // Mandapa: pillared hall in front of the sanctum
  const hall = [];
  const pillar = new THREE.CylinderGeometry(0.26, 0.3, 3.4, 8);
  const capital = new THREE.BoxGeometry(0.75, 0.3, 0.75);
  for (let ix = -1.5; ix <= 1.5; ix++) {
    for (let iz = 0; iz < 3; iz++) {
      const x = ix * 2.1;
      const z = 3.4 + iz * 2.2;
      hall.push(at(pillar, x, deck + 1.7, z));
      hall.push(at(capital, x, deck + 3.5, z));
    }
  }
  hall.push(at(new THREE.BoxGeometry(8.4, 0.45, 7.6), 0, deck + 3.85, 5.6));
  // Samvarana: stepped pyramidal roof over the hall
  for (let i = 0; i < 6; i++) {
    const w = 7.6 - i * 1.15;
    hall.push(at(new THREE.BoxGeometry(w, 0.48, w * 0.92), 0, deck + 4.3 + i * 0.5, 5.6));
  }
  const hallMesh = castShadow(new THREE.Mesh(mergeGeometries(hall.map((g) => g.index ? g.toNonIndexed() : g)), mat));
  group.add(hallMesh);
  const hallTop = new THREE.Mesh(kalashGeometry(0.6), gold);
  hallTop.position.set(0, deck + 7.2, 5.6);
  group.add(hallTop);

  // Sanctum doorway glow (comes alive after dark)
  const doorMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFB24A'), toneMapped: false, transparent: true, opacity: 0.25 });
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), doorMat);
  door.position.set(0, deck + 1.3, 2.31);
  group.add(door);

  // Lamps lining the terrace edge
  const lampPositions = [];
  for (let i = -8; i <= 8; i++) lampPositions.push(new THREE.Vector3(i * 1.25, 1.95, 7.4));
  for (let i = -5; i <= 5; i++) {
    lampPositions.push(new THREE.Vector3(9.2, 1.95, 1 + i * 1.2));
    lampPositions.push(new THREE.Vector3(-9.2, 1.95, 1 + i * 1.2));
  }

  return { group, flag, doorMat, materials: [mat, plinthMat], lampPositions: lampPositions.map((p) => p.add(new THREE.Vector3(0, 0, TEMPLE_Z))) };
}

/* ── Compound wall, gate and deepastambhas ───────────────────────────── */

export function buildCompound(doorTextures) {
  const group = new THREE.Group();
  const mat = stone('#DDBA8A');
  const wall = [];
  const W = 15, back = -40, h = 2.4, t = 0.7;
  wall.push(at(new THREE.BoxGeometry(t, h, -back), -W, h / 2, back / 2));
  wall.push(at(new THREE.BoxGeometry(t, h, -back), W, h / 2, back / 2));
  wall.push(at(new THREE.BoxGeometry(W * 2, h, t), 0, h / 2, back));
  wall.push(at(new THREE.BoxGeometry(W - 3.2, h, t), -(W + 3.2) / 2, h / 2, 0));
  wall.push(at(new THREE.BoxGeometry(W - 3.2, h, t), (W + 3.2) / 2, h / 2, 0));
  // coping and corner turrets
  [[-W, 0], [W, 0], [-W, back], [W, back]].forEach(([x, z]) => {
    wall.push(at(new THREE.BoxGeometry(1.4, 3.4, 1.4), x, 1.7, z));
    wall.push(at(new THREE.SphereGeometry(0.75, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), x, 3.4, z));
  });
  group.add(Object.assign(new THREE.Mesh(mergeGeometries(wall.map((g) => g.index ? g.toNonIndexed() : g)), mat), { castShadow: true, receiveShadow: true }));

  // Gate frame (torana)
  const frame = [];
  frame.push(at(new THREE.BoxGeometry(1.2, 5.0, 1.3), -2.35, 2.5, 0));
  frame.push(at(new THREE.BoxGeometry(1.2, 5.0, 1.3), 2.35, 2.5, 0));
  frame.push(at(new THREE.BoxGeometry(6.2, 0.9, 1.5), 0, 4.55, 0));
  for (let i = 0; i < 4; i++) frame.push(at(new THREE.BoxGeometry(5.6 - i * 1.2, 0.5, 1.2 - i * 0.12), 0, 5.25 + i * 0.5, 0));
  frame.push(at(new THREE.BoxGeometry(1.5, 0.4, 1.5), -2.35, 5.15, 0));
  frame.push(at(new THREE.BoxGeometry(1.5, 0.4, 1.5), 2.35, 5.15, 0));
  group.add(Object.assign(new THREE.Mesh(mergeGeometries(frame), stone('#E7C796')), { castShadow: true, receiveShadow: true }));
  const crown = new THREE.Mesh(kalashGeometry(0.7), goldMetal());
  crown.position.set(0, 7.0, 0);
  group.add(crown);

  // Carved doors on hinges
  const wood = new THREE.MeshStandardMaterial({ color: '#4A2312', roughness: 0.7 });
  const doorW = 1.75, doorH = 4.1;
  const makeDoor = (tex, side) => {
    const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0.1 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.16), [wood, wood, wood, wood, face, face]);
    mesh.position.set(-side * doorW / 2, doorH / 2, 0);
    mesh.castShadow = true;
    const hinge = new THREE.Group();
    hinge.position.set(side * doorW, 0, 0.1);
    hinge.add(mesh);
    group.add(hinge);
    return hinge;
  };
  const left = makeDoor(doorTextures[0], -1);
  const right = makeDoor(doorTextures[1], 1);

  // Light that spills out when the doors open
  const spill = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture('rgba(255,236,190,1)', 'rgba(255,170,60,0)'), color: '#FFD27A',
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0,
  }));
  spill.scale.set(9, 8, 1);
  spill.position.set(0, 2.2, -0.4);
  group.add(spill);

  // Deepastambhas: lamp towers flanking the gate
  const lampPoints = [];
  const towers = [];
  [-4.6, 4.6].forEach((x) => {
    towers.push(at(new THREE.BoxGeometry(1.1, 0.6, 1.1), x, 0.3, 1.6));
    towers.push(at(new THREE.CylinderGeometry(0.2, 0.36, 5.2, 8), x, 3.2, 1.6));
    for (let r = 0; r < 6; r++) {
      const y = 1.4 + r * 0.72;
      const rad = 0.62 - r * 0.05;
      towers.push(at(new THREE.CylinderGeometry(rad, rad * 0.9, 0.08, 10), x, y, 1.6));
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + r * 0.3;
        lampPoints.push(new THREE.Vector3(x + Math.cos(a) * rad, y + 0.12, 1.6 + Math.sin(a) * rad));
      }
    }
    towers.push(at(new THREE.SphereGeometry(0.28, 8, 6), x, 5.9, 1.6));
  });
  group.add(Object.assign(new THREE.Mesh(mergeGeometries(towers.map((g) => g.index ? g.toNonIndexed() : g)), stone('#CFA977')), { castShadow: true }));

  return { group, doors: { left, right }, spill, lampPoints };
}

/* ── Flames (instanced as points) ───────────────────────────────────── */

export function buildFlames(positions, size = 0.35) {
  const geo = new THREE.BufferGeometry().setFromPoints(positions);
  const seeds = new Float32Array(positions.length).map(() => Math.random() * 10);
  geo.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: flameTexture() }, uTime: { value: 0 }, uLit: { value: 0 }, uSize: { value: size }, uScale: { value: 600 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      attribute float seed; uniform float uTime, uSize, uScale; varying float vF;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vF = 0.8 + 0.2 * sin(uTime * 9.0 + seed * 7.0) * sin(uTime * 5.3 + seed);
        gl_PointSize = uSize * uScale * vF / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uMap; uniform float uLit; varying float vF;
      void main(){
        vec4 c = texture2D(uMap, gl_PointCoord);
        gl_FragColor = vec4(c.rgb * 1.6, c.a * uLit * vF);
      }`,
  });
  return new THREE.Points(geo, mat);
}

/* ── Courtyard shrines ───────────────────────────────────────────────── */

export const SHRINE_COLORS = ['#F2A93B', '#E0527A', '#F27A1F', '#5C7CFA', '#8B5CF6', '#2F9E6F'];

export function buildShrines() {
  const group = new THREE.Group();
  const base = stone('#E8C899');
  const parts = [];
  const pillar = new THREE.CylinderGeometry(0.1, 0.12, 1.7, 6);
  const shrines = SHRINE_ANGLES.map((_, i) => {
    const p = shrinePosition(i);
    const facing = Math.atan2(COURT.x - p.x, COURT.z - p.z);
    parts.push(at(new THREE.CylinderGeometry(1.05, 1.15, 0.5, 8), p.x, 0.25, p.z, Math.PI / 8));
    for (let k = 0; k < 4; k++) {
      const a = facing + Math.PI / 4 + (k * Math.PI) / 2;
      parts.push(at(pillar, p.x + Math.sin(a) * 0.72, 1.35, p.z + Math.cos(a) * 0.72));
    }
    parts.push(at(new THREE.CylinderGeometry(1.05, 1.05, 0.22, 8), p.x, 2.3, p.z, Math.PI / 8));
    parts.push(at(new THREE.SphereGeometry(0.9, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), p.x, 2.4, p.z));
    parts.push(at(new THREE.ConeGeometry(0.16, 0.6, 8), p.x, 3.55, p.z));

    const color = new THREE.Color(SHRINE_COLORS[i]);
    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6, roughness: 0.4 }));
    orb.position.set(p.x, 1.2, p.z);
    group.add(orb);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.03, 8, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.0, toneMapped: false }));
    halo.rotation.x = Math.PI / 2;
    halo.position.set(p.x, 4.1, p.z);
    group.add(halo);

    const beamMat = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: color }, uAmt: { value: 0 } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 uColor; uniform float uAmt; varying vec2 vUv; void main(){ float a = (1.0 - vUv.y) * (1.0 - vUv.y) * uAmt * 0.55; gl_FragColor = vec4(uColor * 1.5, a); }',
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.9, 14, 24, 1, true), beamMat);
    beam.position.set(p.x, 3.5 + 7, p.z);
    group.add(beam);
    return { orb, halo, beam, beamMat, position: p };
  });
  const mesh = new THREE.Mesh(mergeGeometries(parts.map((g) => g.index ? g.toNonIndexed() : g)), base);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return { group, shrines };
}

/* ── Kundli in the night sky ─────────────────────────────────────────── */

export function buildSkyKundli() {
  const group = new THREE.Group();
  group.position.copy(KUNDLI_POS);
  const mat = new THREE.MeshBasicMaterial({ color: '#FFC861', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
  const S = 8;
  const w = 0.09;
  const bar = (x1, y1, x2, y2) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const g = new THREE.PlaneGeometry(len, w);
    g.rotateZ(Math.atan2(y2 - y1, x2 - x1));
    g.translate((x1 + x2) / 2, (y1 + y2) / 2, 0);
    return g;
  };
  const lines = [
    bar(-S, -S, S, -S), bar(S, -S, S, S), bar(S, S, -S, S), bar(-S, S, -S, -S),
    bar(-S, -S, S, S), bar(-S, S, S, -S),
    bar(0, S, S, 0), bar(S, 0, 0, -S), bar(0, -S, -S, 0), bar(-S, 0, 0, S),
  ];
  group.add(new THREE.Mesh(mergeGeometries(lines), mat));
  const ringMat = mat.clone();
  const ring = new THREE.Mesh(new THREE.RingGeometry(12.6, 12.72, 128), ringMat);
  group.add(ring);
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(13.6, 13.66, 128), ringMat);
  group.add(ring2);
  // Twelve rashi markers on the zodiac ring
  const ticks = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const g = new THREE.CircleGeometry(0.18, 12);
    g.translate(Math.cos(a) * 13.1, Math.sin(a) * 13.1, 0);
    ticks.push(g);
  }
  group.add(new THREE.Mesh(mergeGeometries(ticks), ringMat));

  // Navagraha: nine planets on tilted orbits
  const planetColors = ['#FFB13B', '#F1F1E6', '#E2493B', '#4FBF7A', '#F5D04C', '#F8E7F2', '#3D5BD9', '#7A6A9A', '#A0522D'];
  const planets = planetColors.map((c, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(i === 0 ? 0.75 : 0.32 + (i % 3) * 0.08, 20, 12), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, toneMapped: false, fog: false }));
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: c, blending: THREE.AdditiveBlending, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    glow.scale.setScalar(i === 0 ? 4 : 1.6);
    m.add(glow);
    m.userData = { r: 9.5 + (i % 4) * 0.9, speed: 0.08 + i * 0.013, phase: i * 0.7, tilt: (i - 4) * 0.08, glow };
    group.add(m);
    return m;
  });
  return { group, mats: [mat, ringMat], planets };
}

/* ── Atmosphere: embers, petals, mist, manuscripts ───────────────────── */

export function buildEmbers(count) {
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 50;
    pos[i * 3 + 1] = Math.random() * 30;
    pos[i * 3 + 2] = -48 + Math.random() * 62;
    seed[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uAmt: { value: 0.3 }, uColor: { value: new THREE.Color('#FFC46B') }, uScale: { value: 600 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      attribute float seed; uniform float uTime, uScale; varying float vA;
      void main(){
        vec3 p = position;
        p.y = mod(p.y + uTime * (0.25 + seed * 0.5), 30.0);
        p.x += sin(uTime * 0.6 + seed * 20.0) * 0.6;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vA = smoothstep(0.0, 3.0, p.y) * (1.0 - smoothstep(22.0, 30.0, p.y)) * (0.5 + 0.5 * sin(uTime * 3.0 + seed * 30.0));
        gl_PointSize = (0.06 + seed * 0.08) * uScale / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor; uniform float uAmt; varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(uColor * 1.4, a * vA * uAmt); }`,
  });
  return new THREE.Points(geo, mat);
}

export function buildPetals(count) {
  const geo = new THREE.PlaneGeometry(0.1, 0.15);
  const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0.95, alphaMap: petalTexture(), depthWrite: false });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const palette = ['#F7A21B', '#F26A1B', '#FFC93C', '#E4475D', '#FFFFFF'].map((c) => new THREE.Color(c));
  const data = [];
  for (let i = 0; i < count; i++) {
    mesh.setColorAt(i, palette[i % palette.length]);
    data.push({
      x: (Math.random() - 0.5) * 22, y: Math.random() * 12, z: (Math.random() - 0.5) * 22,
      vy: 0.25 + Math.random() * 0.35, sway: Math.random() * 6, spin: 0.5 + Math.random() * 2,
    });
  }
  mesh.frustumCulled = false;
  return { mesh, data };
}

export function buildMist(count = 9) {
  const tex = mistTexture();
  const sprites = [];
  const group = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.8, color: '#FFF5E8' }));
    const sc = 16 + Math.random() * 14;
    s.scale.set(sc, sc * 0.45, 1);
    s.position.set((Math.random() - 0.5) * 50, 1 + Math.random() * 2.2, -10 - Math.random() * 40);
    s.userData = { speed: 0.15 + Math.random() * 0.25, x0: s.position.x };
    group.add(s);
    sprites.push(s);
  }
  return { group, sprites };
}

export function buildManuscripts(count = 14) {
  const tex = leafTexture();
  const group = new THREE.Group();
  group.position.set(0, 5.5, TEMPLE_Z + 8);
  const leaves = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.36), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, transparent: true, opacity: 0, roughness: 0.8, emissive: '#7a4a1a', emissiveIntensity: 0.35 }));
    m.userData = { r: 2.6 + Math.random() * 2.8, a: (i / count) * Math.PI * 2, y: (Math.random() - 0.5) * 3.2, speed: 0.12 + Math.random() * 0.12, tilt: Math.random() * 0.6 };
    group.add(m);
    leaves.push(m);
  }
  return { group, leaves };
}

/* ── Chhota Bhakt billboard ──────────────────────────────────────────── */

export function buildBhakt(textures) {
  const group = new THREE.Group();
  const h = 1.45;
  const mat = new THREE.MeshBasicMaterial({ map: textures.wave, transparent: true, alphaTest: 0.04, toneMapped: false });
  const img = textures.wave.image;
  const w = h * (img.width / img.height);
  const figure = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  figure.position.y = h / 2;
  group.add(figure);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.42), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);

  // A diya at his feet
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#B5562A', roughness: 0.6 }));
  bowl.position.set(0.55, 0.11, 0.25);
  group.add(bowl);
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTexture(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  flame.scale.set(0.16, 0.24, 1);
  flame.position.set(0.55, 0.24, 0.25);
  group.add(flame);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#FFB347', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.7 }));
  halo.scale.setScalar(0.9);
  halo.position.copy(flame.position);
  group.add(halo);
  return { group, figure, mat, flame, halo };
}

/* ── Sun glow sprite & trees ─────────────────────────────────────────── */

export function buildTrees() {
  const parts = [];
  const trunks = [];
  const spots = [[-11, -4], [11, -4], [-12, -14], [12, -14], [-12, -33], [12, -33], [-20, 6], [21, 5], [-26, -10], [27, -18]];
  spots.forEach(([x, z]) => {
    const s = 1 + Math.random() * 0.5;
    trunks.push(at(new THREE.CylinderGeometry(0.18 * s, 0.26 * s, 2.2 * s, 6), x, 1.1 * s, z));
    for (let k = 0; k < 4; k++) {
      const g = new THREE.IcosahedronGeometry((1.2 + Math.random() * 0.5) * s, 0);
      parts.push(at(g, x + (Math.random() - 0.5) * 1.6 * s, (2.6 + Math.random() * 1.2) * s, z + (Math.random() - 0.5) * 1.6 * s));
    }
  });
  const group = new THREE.Group();
  const leaves = new THREE.Mesh(mergeGeometries(parts.map((g) => g.index ? g.toNonIndexed() : g)), new THREE.MeshStandardMaterial({ color: '#7C8A3E', roughness: 0.9, flatShading: true }));
  const wood = new THREE.Mesh(mergeGeometries(trunks.map((g) => g.index ? g.toNonIndexed() : g)), new THREE.MeshStandardMaterial({ color: '#6B4A2E', roughness: 1 }));
  leaves.castShadow = wood.castShadow = true;
  group.add(leaves, wood);
  return group;
}
