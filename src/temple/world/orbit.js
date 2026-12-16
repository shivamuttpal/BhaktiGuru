import { altar, landing, landingFov, ORBIT_END, portraitWeight } from './framing.js';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
const smooth = (a, b, p) => T.MathUtils.smoothstep(p, a, b);
const mix = T.MathUtils.lerp;

// UV rectangles in the sandstone atlas, measured from the lower left.
const panel = [.002, .502, .496, .496];
const arches = [.502, .502, .496, .496];
const petals = [.002, .425, .495, .07];
const vine = [.002, .319, .495, .094];
const block = [.502, .002, .496, .495];
const column = [.015, .51, .079, .473];

function tile(geometry, [u, v, w, h]) {
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u + uv.getX(i) * w, v + uv.getY(i) * h);
  return geometry;
}

function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const model = new T.Mesh(geometry, material);
  model.position.set(x, y, z);
  parent.add(model);
  return model;
}

// Batch the static architecture once. Only the two leaves and the flag move.
function architecture(scene, atlas, gate, shrine) {
  const stone = [], gold = [], base = [];
  const add = (geometry, uv, x, y, z, rotation = 0) => {
    if (uv) tile(geometry, uv);
    geometry.rotateY(rotation).translate(x, y, z);
    (uv ? (y < 0 ? base : stone) : gold).push(geometry);
  };
  const box = (uv, w, h, d, x, y, z, ry) => add(new T.BoxGeometry(w, h, d), uv, x, y, z, ry);
  const ring = (uv, r, base, h, x, y, z, sides = 20) =>
    add(new T.CylinderGeometry(r, base, h, sides), uv, x, y, z);
  const bead = (x, y, z, r, h) => add(new T.SphereGeometry(r, 10, 7).scale(1, h / r, 1), null, x, y, z);

  // Curved shikhara ribs, stepped cornices, fluted amalakas and brass finials.
  function tower(x, y, z, s) {
    const height = 11.4 * s;
    const radius = t => s * (4.15 - 3.15 * Math.pow(t, 1.58));
    for (let i = 0; i < 12; i++) {
      const r = radius(i / 12), next = radius((i + 1) / 12);
      const bottom = y + i * height / 12;
      const row = [.502, .50 + (i % 5) * .099, .495, .099];
      for (let k = 0; k < 4; k++) {
        add(new T.CylinderGeometry(next, r, height / 12, 8), row, x, bottom + height / 24, z, k * Math.PI / 16);
      }
      ring(i % 3 ? vine : petals, r * 1.022, r * 1.035, s * .16, x, bottom, z);
    }
    const top = y + height;
    ring(petals, 1.42*s, s, .42*s, x, top, z);
    for (let i = 0; i < 24; i++) {
      const a = TAU * i / 24;
      bead(x + s * 1.17 * Math.sin(a), top + .42*s, z + s * 1.17 * Math.cos(a), .28*s, .4*s);
    }
    ring(null, .65*s, 1.22*s, .48*s, x, top + .82*s, z);
    bead(x, top + 1.32*s, z, .56*s, .54*s);
    ring(null, .035*s, .36*s, 1.1*s, x, top + 2.14*s, z);
  }

  // Stepped high terrace and the front stair, descending into the cloud layer.
  box(block, 21, 4, 18, 0, -2.1, 0);
  for (let i = 0; i < 5; i++) {
    box(i % 2 ? vine : block, 21.3 + i * .36, .44, 18.4 + i * .36, 0, -.28 - i*.44, 0);
  }
  box(block, 21.7, .12, 18.9, 0, -.06, 0);
  for (let i = 0; i < 19; i++) {
    box(block, 6, 6, .54, 0, -3 - i*.26, 9.72 + i*.54);
    box(petals, 6.06, .085, .59, 0, -.04 - i*.26, 9.73 + i*.54);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      box(vine, 1.78, .48, .4, side*10.2, .24, i*1.78 - 8, Math.PI/2);
      box(column, .4, .94, .4, side*10.2, .47, i*1.78 - 8);
      bead(side*10.2, 1.02, i*1.78 - 8, .16, .21);
    }
    for (const z of [8.74, -8.74]) {
      box(vine, 7, .45, .43, side*6.63, .225, z);
      for (let j = 0; j <= 4; j++) {
        const x = side * (3.16 + j*1.75);
        box(column, .44, .95, .44, x, .475, z);
        bead(x, 1.03, z, .18, .23);
      }
    }
    for (const z of [-6.35, 5.1]) {
      const x = side * 8.04;
      box(vine, 2.94, .75, 2.94, x, .375, z);
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        box(column, .51, 3.18, .51, x+a*1.08, 2.26, z+b*1.08);
      }
      box(petals, 3.32, .44, 3.32, x, 4.01, z);
      tower(x, 4.28, z, .325);
    }
    // Main hall side elevations.
    for (let i = 0; i < 3; i++) {
      const z = -4.72 + 4.7 * i;
      box(panel, 4.72, 5.57, .54, side*4.71, 2.81, z, side*Math.PI/2);
      box(column, .72, 5.74, .79, side*4.88, 2.85, z - 2.07);
    }
    box(panel, 5.02, 5.6, .36, side*2.5, 2.8, -6.98, Math.PI);
  }
  for (let i = 0; i < 5; i++) {
    const w = 10.2 + i*.28;
    const z = 7.03 + i*.16;
    for (const side of [-1, 1]) {
      for (let j = -2; j <= 2; j++) {
        box(i%2 ? vine : petals, w/5, .27, .44, w*j/5, 5.73 + i*.265, side*z);
        box(i%2 ? vine : petals, (z*2-.44)/5, .27, .48, side*(w/2-.24), 5.73+i*.265, j*(z*2-.44)/5, Math.PI/2);
      }
    }
  }
  box(block, 10.4, .3, 14.35, 0, 6.72, 0);
  box(arches, 9.46, 1.32, 9.46, 0, 7.49, -1.75);
  tower(0, 8.15, -1.75, 1);
  for (let j = 0; j < 8; j++) {
    const a = j*TAU/8;
    box(arches, 3.3, 1.38, 3.3, Math.sin(a)*4.05, 6.93, Math.cos(a)*4.05 - 1.75);
    tower(Math.sin(a)*4.05, 7.01, Math.cos(a)*4.05 - 1.75, j%2 ? .385 : .54);
  }
  tower(0, 6.98, 5.15, .42);
  ring(null, .043, .068, 3.7, 0, 23.15, -1.75);
  bead(0, 25.04, -1.75, .12, .18);

  // The portrait at the far end is set back behind two ranks of real columns.
  const portrait = new T.MeshBasicMaterial({ map: shrine });
  mesh(scene, new T.PlaneGeometry(altar.size, altar.size), portrait, 0, altar.y, altar.z);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const x = side*3.41, z = 5.75 - j*2.55;
      box(column, .65, 6.6, .65, x, 3.3, z);
      box(vine, .99, .64, .99, x, .32, z);
      box(petals, 1.03, .6, 1.03, x, 5.24, z);
    }
  }
  // Fade the lower terraces into a bank of mist in world space, including
  // the stair edges, so the cloud surface never cuts through a solid face.
  const carved = mesh(scene, mergeGeometries(stone), new T.MeshLambertMaterial({ map: atlas }));
  const foundation = mesh(scene, mergeGeometries(base), new T.MeshLambertMaterial({
    map: atlas, transparent: true, depthWrite: true,
  }));
  foundation.castShadow = foundation.receiveShadow = true;
  foundation.material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 point;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n point = position;');
    shader.fragmentShader = 'varying vec3 point;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
      float h = point.y + .28*sin(.77*point.x + .6*point.z) + .22*cos(point.z*1.4);
      diffuseColor.a *= smoothstep(-3.5,-.55,h);
      if (diffuseColor.a < .002) discard;
      #include <opaque_fragment>
    `);
  };
  carved.castShadow = carved.receiveShadow = true;
  mesh(scene, mergeGeometries(gold), new T.MeshPhongMaterial({color: '#eaa448', specular: '#ffe8ad', shininess: 22}));

  // The gate's four stone surrounds and hinged leaves use contiguous UVs.
  const face = new T.MeshBasicMaterial({ map: gate, side: T.DoubleSide });
  const width = 10, height = width * 941 / 1672;
  function piece(parent, l, b, r, t, hinge = .5) {
    const geom = tile(new T.PlaneGeometry((r-l)*width, (t-b)*height), [l,b,r-l,t-b]);
    mesh(parent, geom, face, ((l+r)/2-hinge)*width, (t+b)*height/2, 0);
  }
  const entry = new T.Group();
  entry.position.z = 7.22;
  scene.add(entry);
  piece(entry, 0, 0, .3, 1);
  piece(entry, .7, 0, 1, 1);
  piece(entry, .3, 0, .7, .076);
  piece(entry, .3, .91, .7, 1);
  return [-1,1].map(side => {
    const pivot = new T.Group();
    pivot.position.x = side * 2;
    entry.add(pivot);
    piece(pivot, side < 0 ? .30 : .5, .076, side < 0 ? .5 : .7, .91, side < 0 ? .30 : .7);
    return pivot;
  });
}

function mountains(scene, panorama) {

  // Cylindrical panorama, with a fixed sun in world space. The sky follows
  // camera position but not orientation so there is no seam after one turn.
  return mesh(scene, new T.SphereGeometry(350, 64, 32), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    uniforms: { panorama: {value: panorama} },
    vertexShader: `
      varying vec3 direction;
      void main(){
        direction = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 direction;
      uniform sampler2D panorama;
      void main(){
        vec3 dir = normalize(direction);
        float u = atan(dir.x, -dir.z) / 6.2831853;
        float v = asin(dir.y) * 1.13 + .61;
        float x = fract(.59 + u*4.) * .85;
        float y = clamp(v,0.,1.);
        vec3 c = mix(textureLod(panorama,vec2(x+.85,y),0.).rgb,
                     textureLod(panorama,vec2(x,y),0.).rgb, smoothstep(0.,.15,x));
        c = mix(vec3(.37,.183,.165),c,smoothstep(-.26,.13,v));
        float r = distance(dir, normalize(vec3(-.426,.014,-1.)));
        c += vec3(1.,.55,.125) * (.29*exp(-r*4.)+1.7*exp(-r*18.)+3.*(1.-smoothstep(.014,.017,r)));
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  }));
}

function clouds(scene, map) {
  const material = new T.SpriteMaterial({map, transparent:true, depthWrite:false, opacity:.9, color: '#ffe2d7'});
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      diffuseColor.a *= smoothstep(0.,.27, vMapUv.y) * smoothstep(0.,.2, vMapUv.x)
                      * (1. - smoothstep(.80, 1., vMapUv.x));
    `);
  };
  // Each bank has its own parallax and a deterministic path in both scroll directions.
  const groups = [];
  for (const [count, radius, width, level] of [[19, 61, 56, -15], [17, 35, 37, -10.6], [22, 24, 32, -6.8]]) {
    const bank = new T.Group();
    for (let j = 0; j < count; j++) {
      const a = (j + .24*Math.sin(j*7)) * TAU / count;
      const cloud = new T.Sprite(material);
      cloud.position.set(radius*Math.sin(a), level + 1.35*Math.cos(j*2.41), radius*Math.cos(a));
      cloud.scale.set(width * (j%2 ? 1 : -1), width*(.59+.105*Math.sin(23*j)), 1);
      bank.add(cloud);
    }
    groups.push(bank);
    scene.add(bank);
  }
  return groups;
}

function banner(scene) {
  const geo = new T.PlaneGeometry(4.4, 1.72, 36, 6);
  const flag = mesh(scene, geo, new T.MeshLambertMaterial({
    side: T.DoubleSide, color: '#ff5905', emissive: '#962501',
  }), 0, 24.03, -1.75);
  const pos = geo.attributes.position;
  const base = pos.array.slice();
  return t => {
    for(let i=0; i<pos.count; i++) {
      const u = base[i*3]/4.4 + .5;
      const wave = u*9 - t*TAU*14;
      pos.setXYZ(i, 4.4*u, base[i*3+1]*(1-u) + u*(.19*Math.sin(wave)-.3), u*.58*Math.cos(wave));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    flag.frustumCulled = false;
  };
}

export async function createOrbit(canvas) {
  const loader = new T.TextureLoader();
  const textures = await Promise.all([
    'temple/sandstone', 'landing/tour/gate', 'temple/ganesha', 'temple/himalayas', 'landing/cloud',
  ].map(path => loader.loadAsync('/assets/' + path + '.webp')));
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  for (const texture of textures) {
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = Math.min(6,renderer.capabilities.getMaxAnisotropy());
  }
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, 16/9, .08, 600);
  const sky = mountains(scene, textures[3]);
  const banks = clouds(scene, textures[4]);
  const doors = architecture(scene, ...textures);
  const wave = banner(scene);
  const veil = new T.MeshBasicMaterial({map: textures[4], transparent: true, depthWrite: false});
  veil.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      diffuseColor.a *= smoothstep(0.,.23,vMapUv.y)*smoothstep(0.,.16,vMapUv.x)*(1.-smoothstep(.81,1.,vMapUv.x));
    `);
  };
  const wisps = [-1, 1, -1, 1].map((side, index) => {
    const puff = mesh(scene,new T.PlaneGeometry(1,1),veil);
    puff.scale.set(-side * (index < 2 ? 39 : 32), index < 2 ? 26 : 20, 1);
    puff.renderOrder = 2;
    return puff;
  });
  scene.add(new T.HemisphereLight('#fff0ed', '#cd9b99', 1.53));
  const sun = new T.DirectionalLight('#fff1cf', 2.45);
  sun.position.set(-21, 19, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera, {left:-19, right:19, top:26, bottom:-12, near:.1, far:65});
  sun.shadow.normalBias = .035;
  scene.add(sun);
  const rim = new T.DirectionalLight('#ffdaa0', 1.18);
  rim.position.set(1, .42, -1);
  scene.add(rim);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  let captionLift = 0;
  return {
    resize(w,h) {
      // Leave the terrace clear of the reflection on shorter phones.
      captionLift = 4.5 * (1 - smooth(560, 840, canvas.clientHeight));
      renderer.setSize(w,h,false);
      camera.aspect = w/h;
      camera.updateProjectionMatrix();
    },
    draw(t) {
      const portrait = portraitWeight(camera.aspect);
      const u = T.MathUtils.clamp(t / ORBIT_END, 0, 1);
      // Constant angular velocity through the middle, eased at both ends.
      const edge = Math.min(u,1-u);
      const turn = (edge < .1 ? 5*edge*edge : edge-.05)/.9;
      const orbit = u < .5 ? turn : 1-turn;
      // Keep the flag below the header a little longer in portrait.
      const entry = smooth(.61 + .025*portrait, .82, t);
      const angle = TAU * orbit;
      const radius = mix(71 + portrait*30, 65 + portrait*33, smooth(0, ORBIT_END, t));
      const altitude = 12 + 9 * Math.sin(orbit*Math.PI) - 4*orbit;
      const distance = mix(radius, 15.97, entry) - (15.97 - landing.z)*smooth(.805,.995,t);
      camera.position.set(Math.sin(angle)*distance, mix(altitude, landing.y, entry), Math.cos(angle)*distance);
      const focus = 9.9 + 2*orbit - captionLift*portrait*(1 - smooth(.52, ORBIT_END, t));
      camera.lookAt(0, mix(focus, landing.y, entry), 0);
      camera.fov = mix(36 + 3*portrait, landingFov(portrait), smooth(.78,.98,t));
      camera.updateProjectionMatrix();
      sky.position.copy(camera.position);
      banks.forEach((g,i) => {
        g.rotation.y = t * (.31 + i*.22);
        // Composite the near and far banks on either side of the translucent stair.
        g.children.forEach(cloud => {
          const azimuth = angle - g.rotation.y;
          cloud.renderOrder = cloud.position.x * Math.sin(azimuth) + cloud.position.z * Math.cos(azimuth) > 12 ? 1 : -1;
        });
      });
      veil.opacity = .82*(1-smooth(.61,.755,t));
      wisps.forEach((puff,i) => {
        const across = (i%2 ? 1 : -1) * ((i<2 ? 15.5 : 1.8)+Math.sin(13*t+i)*1.4);
        puff.position.set(22*Math.sin(angle)+across*Math.cos(angle), (i<2 ? -9.2 : -6.4)+Math.sin(17*t+i)*.55,
          22*Math.cos(angle)-across*Math.sin(angle));
        puff.quaternion.copy(camera.quaternion);
      });
      wave(t);
      const open = smooth(.784,.925,t)*Math.PI*.51;
      doors[0].rotation.y = open;
      doors[1].rotation.y = -open;
      renderer.render(scene,camera);
    },
    dispose() {
      const materials = new Set();
      scene.traverse(obj => {
        if (obj.isMesh) obj.geometry.dispose();
        if (obj.material) materials.add(obj.material);
      });
      materials.forEach(m => m.dispose());
      textures.forEach(tex => tex.dispose());
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
