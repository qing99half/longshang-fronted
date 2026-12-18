import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export type Model = {
  root: T.Group;
  frame: (time: number, amount: number) => void;
};
export function seeded(n: number) {
  return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296;
}
const V = T.Vector3,
  TAU = 2 * Math.PI;
function surface(
  points: number[],
  index: number[],
  uv: number[] = [],
  colors: number[] = [],
) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  if (uv.length) g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  if (colors.length)
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
function join(idx: number[], n: number, s: number) {
  idx.push(n, n + s, n + 1, n + 1, n + s, n + s + 1);
}
function piece(
  parent: T.Object3D,
  g: T.BufferGeometry,
  m: T.Material,
  x = 0,
  y = 0,
  z = 0,
) {
  const obj = new T.Mesh(g, m);
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}
function tube(
  parent: T.Object3D,
  pts: T.Vector3[],
  radius: number,
  color: number,
) {
  return piece(
    parent,
    new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, radius, 7, false),
    new T.MeshStandardMaterial({ color, roughness: 0.46 }),
  );
}
const leafVertex = `
varying vec2 v;
varying vec3 norm;
void main(){
 v=uv;norm=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const leafFragment = `
varying vec2 v;
varying vec3 norm;
uniform float tint;
void main(){
 float x=abs(v.x*2.-1.), y=v.y;
 float light=abs(dot(normalize(norm),normalize(vec3(.6,.9,-.38))));
 float d=y-x*.19-x*x*.072;
 float vein=pow(max(0.,cos(d*79.)),18.)*(1.-x);
 float fine=pow(max(0.,cos(d*475.+sin(x*50.)*.45)),6.);
 float edge=pow(x,8.);
 float mid=exp(-x*82.)*(1.-y*.64);
 float k=clamp(.1+.72*light+.26*y-.35*x+.16*tint,.0,1.);
 vec3 c=mix(vec3(.019,.23,.10),vec3(.52,.90,.09),k);
 c+=vec3(.24,.16,.05)*sin(d*79.)*.11;
 c+=vec3(.46,.29,.16)*(vein*.7+mid+.43*edge+fine*.14);
 c+=vec3(.23,.24,.06)*smoothstep(.75,1.,k);
 c+=vec3(.15,.18,.125)*pow(1.-abs(normalize(norm).z),3.);
 gl_FragColor=vec4(c,1.);
}`;
function leaf(
  parent: T.Group,
  origin: T.Vector3,
  angle: number,
  length: number,
  width: number,
  lift: number,
  bend: number,
  tint: number,
  roll: number,
) {
  const pts: number[] = [],
    idx: number[] = [],
    uv: number[] = [];
  const sample = (t: number, a: number) => {
    const w = width * Math.pow(Math.sin(Math.PI * t), 0.85) * (0.78 + 0.28 * t);
    const side = a * w;
    const h =
      lift * t +
      bend * Math.sin(t * Math.PI) +
      w * (Math.abs(a) * 0.24 - a * a * 0.47) +
      side * (roll + 0.25 * Math.sin(5 * t)) +
      0.026 * Math.cos(t * 45) * a * a;
    return new V(
      length * t,
      h,
      side + 0.09 * Math.sin(t * Math.PI),
    ).applyAxisAngle(new V(0, 1, 0), angle);
  };
  for (let i = 0; i <= 60; i++)
    for (let j = 0; j <= 20; j++) {
      const t = i / 60,
        a = j / 10 - 1;
      pts.push(...sample(t, a).toArray());
      uv.push(j / 20, t);
      if (i < 60 && j < 20) join(idx, i * 21 + j, 21);
    }
  const m = new T.ShaderMaterial({
    vertexShader: leafVertex,
    fragmentShader: leafFragment,
    side: T.DoubleSide,
    uniforms: { tint: { value: tint } },
  });
  const obj = piece(parent, surface(pts, idx, uv), m, ...origin.toArray());
  for (const [t, a, r] of [
    [0.52, 0.36, 0.055],
    [0.69, 0.54, 0.028],
    [0.38, -0.28, 0.019],
  ]) {
    const p = sample(t, a);
    p.y += 0.014;
    const drop = piece(
      obj,
      new T.SphereGeometry(r, 12, 9),
      new T.MeshPhongMaterial({
        color: 0x9cd977,
        transparent: true,
        opacity: 0.68,
        specular: 0xffffff,
        shininess: 40,
      }),
      ...p.toArray(),
    );
    piece(
      drop,
      new T.SphereGeometry(r * 0.22, 8, 6),
      new T.MeshBasicMaterial({ color: 0xf4ffff }),
      r * 0.3,
      r * 0.73,
      r * 0.5,
    );
  }
  return obj;
}

export function field(farm = false, season = 1): Model {
  const root = new T.Group(),
    rand = seeded(49);
  const rock = new T.Group();
  root.add(rock);
  const ring = (a: number) =>
    1 +
    0.036 * Math.sin(5 * a) +
    0.027 * Math.cos(a * 11) +
    0.012 * Math.cos(33 * a);
  const pts: number[] = [],
    idx: number[] = [],
    cols: number[] = [];
  const layers = [
    [-1.94, 0.08, 0x201c16],
    [-1.75, 0.57, 0x3c3022],
    [-1.42, 0.84, 0x362417],
    [-1.15, 0.92, 0x694626],
    [-0.87, 0.97, 0x45311b],
    [-0.65, 1, 0x765026],
    [-0.56, 1.01, 0x2c4312],
    [-0.48, 1, 0x5f9119],
  ];
  for (let i = 0; i <= 42; i++) {
    const u = (i / 42) * 7,
      l = Math.min(6, Math.floor(u)),
      k = u - l;
    for (let j = 0; j <= 144; j++) {
      const a = (j * TAU) / 144,
        grain = rand();
      const r =
        1.82 * ring(a) * (layers[l][1] * (1 - k) + k * layers[l + 1][1]) +
        (grain - 0.5) * 0.095;
      const h =
        layers[l][0] * (1 - k) +
        k * layers[l + 1][0] +
        (0.05 * Math.sin(a * 4) +
          0.06 * Math.sin(a * 10 + u * 0.7) +
          0.07 * grain) *
          (1.45 - 0.16 * u);
      pts.push(r * Math.cos(a), h, r * Math.sin(a));
      const c = new T.Color(layers[l][2])
        .lerp(new T.Color(layers[l + 1][2]), k)
        .multiplyScalar(0.38 + 1.25 * grain);
      cols.push(c.r, c.g, c.b);
      if (i < 42 && j < 144) join(idx, i * 145 + j, 145);
    }
  }
  const soil = surface(pts, idx, [], cols).toNonIndexed();
  soil.computeVertexNormals();
  piece(
    rock,
    soil,
    new T.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      side: T.DoubleSide,
    }),
  );
  piece(
    rock,
    new T.CylinderGeometry(1.8, 1.75, 0.08, 80),
    new T.MeshStandardMaterial({ color: 0x425b0e }),
    0,
    -0.49,
    0,
  );
  // All the grass blades share one vertex buffer and a wind field.
  const blades: number[] = [],
    attributes: number[] = [],
    ids: number[] = [];
  for (let i = 0; i < 14500; i++) {
    const a = TAU * rand(),
      r = Math.sqrt(rand()) * 1.835 * ring(a),
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    const hue = rand(),
      w = 0.008 + 0.014 * rand(),
      h =
        0.065 +
        0.19 * rand() +
        (farm ? 0.22 * (0.5 + 0.5 * Math.cos(x * 14 + z * 2)) : 0),
      s = rand() * 0.08;
    const angle = rand() * TAU,
      dx = Math.sin(angle) * w,
      dz = Math.cos(angle) * w;
    const n = i * 5;
    blades.push(
      x - dx,
      -0.48,
      z - dz,
      x + dx,
      -0.48,
      z + dz,
      x - dx * 0.6 + s * 0.4,
      -0.48 + h * 0.55,
      z - dz * 0.6,
      x + dx * 0.6 + s * 0.4,
      -0.48 + h * 0.55,
      z + dz * 0.6,
      x + s,
      -0.48 + h,
      z,
    );
    attributes.push(hue, 0, hue, 0, hue, 0.55, hue, 0.55, hue, 1);
    ids.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n + 2, n + 3, n + 4);
  }
  const grass = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { t: { value: 0 }, season: { value: season } },
    vertexShader: `
 uniform float t;varying vec2 v;
 void main(){v=uv;vec3 p=position;
 p.x+=v.y*v.y*(.07*sin(3.*position.x+2.*t+position.z)+.038*cos(7.*position.z-t));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec2 v; uniform float season;
 void main(){vec3 tips=season>2.5?vec3(.85,.87,.76):season>1.5?vec3(1.,.71,.15):season>.5?vec3(.57,.91,.075):vec3(.82,.96,.28);
 gl_FragColor=vec4(mix(vec3(.045,.18,.026),tips, (.2+.8*v.x)*v.y),1.);}`,
  });
  piece(rock, surface(blades, ids, attributes), grass);
  const dots = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshStandardMaterial({ flatShading: true }),
    420,
  );
  for (let i = 0; i < 420; i++) {
    const a = rand() * TAU,
      top = i < 270,
      r = top ? Math.sqrt(rand()) * 1.78 : 1.9 + rand() * 0.48,
      sz = top ? 0.006 + rand() * 0.024 : rand() ** 3 * 0.075 + 0.006;
    dots.setMatrixAt(
      i,
      new T.Matrix4()
        .makeScale(sz, sz * 0.91, sz)
        .setPosition(
          Math.sin(a) * r,
          top ? -0.37 + rand() * 0.13 : -0.55 - rand() * 1.42,
          Math.cos(a) * r,
        ),
    );
    dots.setColorAt(
      i,
      new T.Color(top ? (i % 3 ? 0xffe378 : 0xfffef0) : 0x785338),
    );
  }
  rock.add(dots);
  const leaves: T.Mesh[] = [],
    turbine = new T.Group();
  if (!farm) {
    tube(
      root,
      [
        new V(0, -0.48, 0),
        new V(-0.11, 0.15, 0),
        new V(0.055, 0.82, 0.04),
        new V(0.08, 1.37, 0),
      ],
      0.045,
      0x97c73d,
    );
    const specs = [
      [0.02, 0.2, 1.56, 0.57, 0.32, 0.36, 0.5, -0.62],
      [0.27, 3.4, 1.47, 0.54, 0.5, 0.32, 0.4, 0.68],
      [0.65, -1.79, 1.09, 0.47, 0.62, 0.36, 0.5, 0.15],
      [0.83, -0.24, 1.28, 0.47, 0.76, 0.21, 0.68, -0.62],
      [1.05, 2.94, 1.11, 0.41, 0.86, 0.22, 0.9, 0.7],
      [1.3, -0.75, 0.44, 0.26, 0.92, 0.13, 0.92, -0.38],
    ];
    for (const [y, angle, len, w, lift, bend, t, roll] of specs)
      leaves.push(
        leaf(
          root,
          new V(y < 0.45 ? -0.1 : 0.06, y, 0),
          angle,
          len,
          w,
          lift,
          bend,
          t,
          roll,
        ),
      );
  } else {
    const cream = new T.MeshStandardMaterial({ color: 0xfff2c9 });
    for (const x of [-0.82, -0.26]) {
      const y = -0.1,
        z = -0.42;
      piece(root, new T.BoxGeometry(0.46, 0.62, 0.65), cream, x, y, z);
      const roof = piece(
        root,
        new T.ConeGeometry(0.545, 0.33, 4),
        new T.MeshStandardMaterial({ color: 0x34524c, flatShading: true }),
        x,
        0.35,
        z,
      );
      roof.rotation.y = Math.PI / 4;
      piece(
        root,
        new T.BoxGeometry(0.135, 0.36, 0.04),
        new T.MeshStandardMaterial({ color: 0x813b12 }),
        x,
        -0.064,
        z + 0.33,
      );
      for (const side of [-1, 1]) {
        piece(
          root,
          new T.BoxGeometry(0.09, 0.125, 0.025),
          new T.MeshStandardMaterial({ color: 0x1d443a }),
          x + side * 0.15,
          0.06,
          z + 0.33,
        );
        piece(
          root,
          new T.BoxGeometry(0.012, 0.125, 0.03),
          cream,
          x + side * 0.15,
          0.06,
          z + 0.33,
        );
      }
    }
    // A small wind pump to mark the irrigation side of the demonstration plot.
    piece(
      root,
      new T.CylinderGeometry(0.055, 0.088, 1.48, 12),
      cream,
      0.74,
      0.31,
      -0.31,
    );
    piece(root, new T.BoxGeometry(0.22, 0.18, 0.33), cream, 0.74, 1.06, -0.31);
    root.add(turbine);
    turbine.position.set(0.74, 1.06, -0.1);
    piece(
      turbine,
      new T.SphereGeometry(0.085, 12, 8),
      new T.MeshStandardMaterial({ color: 0xef8439 }),
    );
    for (let i = 0; i < 3; i++) {
      const arm = new T.Group();
      turbine.add(arm);
      arm.rotation.z = (i * TAU) / 3;
      piece(arm, new T.BoxGeometry(0.073, 0.54, 0.034), cream, 0, 0.31, 0);
      piece(
        arm,
        new T.BoxGeometry(0.073, 0.072, 0.035),
        new T.MeshStandardMaterial({ color: 0xf4852b }),
        0,
        0.61,
        0,
      );
    }
    for (const x of [-1.24, 1.24]) {
      for (let i = 0; i <= 5; i++) {
        piece(
          root,
          new T.BoxGeometry(0.049, 0.31, 0.048),
          cream,
          x,
          -0.12,
          i * 0.206,
        );
      }
      piece(
        root,
        new T.BoxGeometry(0.042, 0.048, 1.14),
        cream,
        x,
        -0.041,
        0.51,
      );
    }
    for (let i = 0; i < 16; i++) {
      const a = rand() * Math.PI + 0.45,
        x = Math.cos(a) * 1.32,
        z = -Math.sin(a) * 1.28,
        h = rand() * 0.55 + 0.36;
      piece(
        root,
        new T.CylinderGeometry(0.04, 0.065, 0.58, 7),
        new T.MeshStandardMaterial({ color: 0x856444 }),
        x,
        -0.2,
        z,
      );
      const crown = piece(
        root,
        new T.IcosahedronGeometry(0.29, 1),
        new T.MeshStandardMaterial({
          color: [0xaacf41, 0x509735, 0xec9933, 0xa4b5a9][season],
          flatShading: true,
        }),
        x,
        h * 0.52,
        z,
      );
      crown.scale.set(0.8, h * 1.8, 0.8);
    }
    const orchard = new T.InstancedMesh(
      new T.IcosahedronGeometry(1, 0),
      new T.MeshStandardMaterial({
        color: [0x87c951, 0x369d49, 0xffb516, 0xcecec1][season],
        flatShading: true,
      }),
      120,
    );
    for (let i = -7; i <= 7; i++) {
      const x = i * 0.15;
      piece(
        root,
        new T.BoxGeometry(0.13, 0.1, 1.18),
        new T.MeshStandardMaterial({
          color: season === 3 ? 0xd8e2ed : 0x845635,
        }),
        x,
        -0.23,
        0.77 + 0.16 * Math.sin(x * 3),
      );
    }
    for (let i = 0; i < 120; i++) {
      const x = ((i % 15) - 7) * 0.15,
        z = 0.29 + Math.floor(i / 15) * 0.14,
        h = [0.125, 0.29, 0.32, 0.07][season];
      orchard.setMatrixAt(
        i,
        new T.Matrix4()
          .makeScale(0.073, h * (rand() * 0.5 + 0.7), 0.082)
          .setPosition(x, -0.16, z + 0.16 * Math.sin(x * 3)),
      );
    }
    root.add(orchard);
  }
  return {
    root,
    frame: (time) => {
      turbine.rotation.z = -time * 0.82;
      grass.uniforms.t.value = time;
      leaves.forEach((o, i) => {
        o.rotation.z = 0.042 * Math.sin(time * 1.3 + i);
        o.rotation.x = 0.026 * Math.cos(time + i);
      });
    },
  };
}

export function terminal(): Model {
  const root = new T.Group(),
    shell = new T.Group(),
    pcb = new T.Group(),
    base = new T.Group();
  root.add(shell, pcb, base);
  const box = (
    parent: T.Group,
    w: number,
    h: number,
    d: number,
    color: number,
    x = 0,
    y = 0,
    z = 0,
    r = 0.025,
  ) =>
    piece(
      parent,
      new RoundedBoxGeometry(w, h, d, 2, r),
      new T.MeshStandardMaterial({ color, roughness: 0.39, metalness: 0.24 }),
      x,
      y,
      z,
    );
  box(base, 2.5, 0.33, 1.85, 0xa1b9ac, 0, 0, 0, 0.1);
  box(base, 2.33, 0.08, 1.72, 0x172c24, 0, 0.15);
  box(shell, 2.5, 0.27, 1.85, 0xe3e8d9, 0, 0, 0, 0.11);
  box(shell, 1.75, 0.022, 0.98, 0x1d493e, 0, 0.14);
  for (let i = -3; i <= 3; i++)
    box(shell, 0.08, 0.02, 0.5, 0x427564, i * 0.18, 0.154);
  for (const x of [-1, 1])
    for (const z of [-0.65, 0.65]) {
      piece(
        shell,
        new T.CylinderGeometry(0.052, 0.052, 0.018, 12),
        new T.MeshStandardMaterial({ color: 0x637979 }),
        x,
        0.137,
        z,
      );
      box(shell, 0.07, 0.006, 0.012, 0x17302c, x, 0.148, z);
    }
  for (let i = 0; i < 3; i++) {
    piece(
      shell,
      new T.SphereGeometry(0.035, 10, 7),
      new T.MeshBasicMaterial({ color: [0x9dff46, 0xfbc41f, 0x78efe2][i] }),
      -0.12 + 0.12 * i,
      0.14,
      0.67,
    );
  }
  box(pcb, 2.25, 0.063, 1.58, 0x096453);
  const rand = seeded(41);
  for (let i = 0; i < 85; i++) {
    const x = (rand() - 0.5) * 1.98,
      z = (rand() - 0.5) * 1.39;
    box(pcb, 0.013, 0.008, rand() * 0.45, 0xe0b467, x, 0.035, z * 0.78);
    if (Math.abs(x) > 0.46 || Math.abs(z) > 0.4)
      box(pcb, 0.104, 0.074, 0.065, i % 3 ? 0x283b39 : 0xc7c3a8, x, 0.075, z);
  }
  box(pcb, 0.65, 0.17, 0.63, 0x141825, 0, 0.12);
  for (let i = 0; i < 12; i++)
    for (const sign of [-1, 1]) {
      box(
        pcb,
        0.085,
        0.033,
        0.02,
        0xf0c475,
        sign * 0.352,
        0.065,
        i * 0.046 - 0.25,
      );
      box(
        pcb,
        0.02,
        0.033,
        0.085,
        0xf0c475,
        i * 0.046 - 0.25,
        0.065,
        sign * 0.35,
      );
    }
  for (let i = 0; i < 5; i++) {
    const x = i * 0.28 - 0.68;
    box(pcb, 0.23, 0.26, 0.32, 0x4f96bc, x, 0.15, 0.7);
    box(pcb, 0.12, 0.11, 0.04, 0x233a43, x, 0.16, 0.853);
    piece(
      pcb,
      new T.CylinderGeometry(0.055, 0.055, 0.02, 12),
      new T.MeshStandardMaterial({ color: 0xe0dbd5 }),
      x,
      0.28,
      0.7,
    );
  }
  for (let i = 0; i < 2; i++) {
    const jack = piece(
      base,
      new T.CylinderGeometry(0.108, 0.108, 0.19, 12),
      new T.MeshStandardMaterial({ color: 0x232f34 }),
      -0.56 + i * 0.7,
      0,
      1.01,
    );
    jack.rotation.x = Math.PI / 2;
  }
  for (const x of [-1, 1])
    for (const z of [-0.65, 0.65])
      piece(
        base,
        new T.CylinderGeometry(0.06, 0.06, 0.29, 16),
        new T.MeshStandardMaterial({ color: 0xedb669, metalness: 0.52 }),
        x,
        0.26,
        z,
      );
  return {
    root,
    frame: (_, amount) => {
      shell.position.y = 0.36 + amount * 1.18;
      base.position.y = -0.4 - amount * 1.18;
    },
  };
}
