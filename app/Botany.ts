import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export type Model = {
  root: T.Group;
  frame: (time: number, amount: number) => void;
};
export function seeded(n: number) {
  return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296;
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
export function terminal(): Model {
  const root = new T.Group(),
    shell = new T.Group(),
    pcb = new T.Group(),
    base = new T.Group();
  root.add(shell, pcb, base);
  // Anodized aluminium, solder mask, gold, ceramic and rubber each have
  // distinct reflectance. The fine brushing is fixed to the enclosure.
  function finish(color: number) {
    const alloy = [0x828b89, 0xa2adaa, 0x505854].includes(color);
    const gold = color === 0xd1a75e || color === 0xcea966 || color === 0xf0c475;
    const mask = color === 0x043629;
    const tone = new Map([
      [0x828b89, 0x515b62],
      [0xa2adaa, 0xbac4c9],
      [0x505854, 0x14191c],
      [0x387e75, 0x11413e],
      [0x043629, 0x042c24],
      [0x202925, 0x10171d],
      [0x454c50, 0xb67d34],
    ]);
    const material = new T.MeshStandardMaterial({
      color: tone.get(color) ?? color,
      metalness: alloy ? 0.91 : gold ? 0.89 : mask ? 0.18 : 0.045,
      roughness: alloy ? 0.29 : gold ? 0.21 : mask ? 0.32 : 0.68,
    });
    if (alloy) {
      material.onBeforeCompile = (shader) => {
        shader.vertexShader =
          "varying vec3 part;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\npart=position;",
          );
        shader.fragmentShader =
          "varying vec3 part;\n" +
          shader.fragmentShader.replace(
            "#include <roughnessmap_fragment>",
            `
        #include <roughnessmap_fragment>
        float g=fract(sin(dot(floor(part.xz*vec2(127.,1320.)+part.yy*1107.),vec2(13.57,91.33)))*41652.567);
        float striation=sin(471.*(part.y+part.z)+part.x*2.);
        roughnessFactor=clamp(.34+.064*(g-.5)+.014*striation,.19,.54);
        diffuseColor.rgb*=.94+.088*g+.027*striation;`,
          );
      };
    }
    return material;
  }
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
      finish(color),
      x,
      y,
      z,
    );
  box(base, 2.5, 0.33, 1.85, 0x828b89, 0, 0, 0, 0.1);
  box(base, 2.33, 0.08, 1.72, 0x172c24, 0, 0.15);
  // The four walls meet the lid when the terminal is closed.
  for (const side of [-1, 1]) {
    box(base, 2.45, 0.54, 0.075, 0x828b89, 0, 0.366, 0.887 * side);
    box(base, 0.09, 0.54, 1.75, 0x828b89, 1.2 * side, 0.366);
  }
  box(shell, 2.5, 0.27, 1.85, 0xa2adaa, 0, 0, 0, 0.062);
  box(shell, 2.455, 0.038, 1.795, 0x454c50, 0, -0.127, 0, 0.01);
  // Light-absorbing gasket and cooling fins.
  box(shell, 2.42, 0.028, 1.76, 0x161b1a, 0, -0.151, 0, 0.012);
  for (const side of [-1, 1]) {
    for (let j = -5; j <= 5; j++) {
      box(
        base,
        0.049,
        0.38,
        0.076,
        0x828b89,
        side * 1.245,
        0.369,
        j * 0.135,
        0.02,
      );
    }
  }
  // Machined vents and an inset indicator window on the demonstration unit.
  box(shell, 1.22, 0.016, 0.51, 0x202925, -0.28, 0.136, 0, 0.008);
  for (let i = -5; i <= 5; i++) {
    box(shell, 0.026, 0.008, 0.55, 0x505854, 0.69 + 0.052 * i, 0.137, 0, 0.004);
    box(shell, 0.95, 0.008, 0.009, 0x606e78, -0.28, 0.148, i * 0.032, 0.003);
  }
  for (const x of [-1, 1])
    for (const z of [-0.65, 0.65]) {
      piece(
        shell,
        new T.CylinderGeometry(0.052, 0.052, 0.018, 12),
        new T.MeshStandardMaterial({
          color: 0x717e83,
          metalness: 0.94,
          roughness: 0.216,
        }),
        x,
        0.137,
        z,
      );
      box(shell, 0.07, 0.006, 0.012, 0x17302c, x, 0.148, z);
    }
  box(shell, 0.53, 0.011, 0.085, 0x141825, 0, 0.136, 0.67, 0.005);
  for (let i = 0; i < 3; i++) {
    piece(
      shell,
      new T.SphereGeometry(0.019, 12, 9),
      new T.MeshBasicMaterial({ color: [0x4cde90, 0xe9b05a, 0x425153][i] }),
      -0.12 + 0.12 * i,
      0.14,
      0.67,
    );
  }
  box(pcb, 2.25, 0.063, 1.58, 0x043629);
  for (const side of [1, -1])
    for (let i = 0; i < 13; i++) {
      const z = -0.34 + 0.055 * i;
      box(pcb, 0.41, 0.003, 0.009, 0xd1a75e, 0.598 * side, 0.035, z);
      box(
        pcb,
        0.008,
        0.003,
        0.32,
        0xcea966,
        (0.46 + 0.037 * i) * side,
        0.035,
        -0.51,
      );
    }
  const rand = seeded(41);
  for (let i = 0; i < 85; i++) {
    const x = (rand() - 0.5) * 1.98,
      z = (rand() - 0.5) * 1.39;
    box(pcb, 0.013, 0.008, rand() * 0.45, 0xe0b467, x, 0.035, z * 0.78);
    if (Math.abs(x) > 0.46 || Math.abs(z) > 0.4)
      box(pcb, 0.104, 0.074, 0.065, i % 3 ? 0x283b39 : 0xc7c3a8, x, 0.075, z);
  }
  box(pcb, 0.76, 0.025, 0.74, 0x0d1716, 0, 0.045, 0);
  box(pcb, 0.38, 0.008, 0.022, 0x8a9698, 0, 0.207, -0.12);
  for (let j = 0; j < 4; j++)
    box(
      pcb,
      0.21 + j * 0.044,
      0.007,
      0.009,
      0x778486,
      -0.06,
      0.207,
      -0.063 + j * 0.028,
    );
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
    box(pcb, 0.23, 0.26, 0.32, 0x387e75, x, 0.15, 0.7);
    box(pcb, 0.12, 0.11, 0.04, 0x233a43, x, 0.16, 0.853);
    piece(
      pcb,
      new T.CylinderGeometry(0.055, 0.055, 0.02, 12),
      new T.MeshStandardMaterial({
        color: 0xc6ccca,
        metalness: 0.82,
        roughness: 0.26,
      }),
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
    const x = -0.56 + i * 0.7;
    piece(
      base,
      new T.TorusGeometry(0.086, 0.018, 10, 28),
      new T.MeshStandardMaterial({ color: 0xb4c2be, metalness: 0.8 }),
      x,
      0,
      1.102,
    );

    for (let j = 0; j < 4; j++) {
      const thread = piece(
        base,
        new T.CylinderGeometry(0.118, 0.118, 0.024, 24),
        new T.MeshStandardMaterial({ color: 0x3f4343, metalness: 0.6 }),
        x,
        0,
        0.949 + 0.04 * j,
      );
      thread.rotation.x = Math.PI / 2;
      piece(
        base,
        new T.SphereGeometry(0.012, 8, 8),
        new T.MeshStandardMaterial({ color: 0xe2b566 }),
        x + 0.04 * Math.sin(j * 1.571),
        0.04 * Math.cos(j * 1.571),
        1.11,
      );
    }
  }
  for (const x of [-1, 1])
    for (const z of [-0.65, 0.65])
      piece(
        base,
        new T.CylinderGeometry(0.06, 0.06, 0.29, 16),
        new T.MeshStandardMaterial({ color: 0xba8443, metalness: 0.86 }),
        x,
        0.26,
        z,
      );
  // Silk-screen legends are part of the rotating enclosure.
  const plate = document.createElement("canvas");
  plate.width = 1024;
  plate.height = 192;
  const ctx = plate.getContext("2d")!;
  ctx.fillStyle = "#e3e9e9";
  ctx.textAlign = "center";
  ctx.font = '500 34px "Microsoft YaHei",sans-serif';
  ctx.fillText("气象", 273, 134);
  ctx.fillText("土壤", 572, 134);
  ctx.textAlign = "right";
  ctx.font = 'bold 42px "Microsoft YaHei",sans-serif';
  ctx.fillText("垄上田园", 965, 82);
  ctx.font = '26px "Microsoft YaHei",sans-serif';
  ctx.fillText("田间采集终端", 965, 128);
  const lettering = new T.CanvasTexture(plate);
  lettering.colorSpace = T.SRGBColorSpace;
  lettering.anisotropy = 4;
  piece(
    base,
    new T.PlaneGeometry(2.4, 0.45),
    new T.MeshBasicMaterial({
      map: lettering,
      transparent: true,
      depthWrite: false,
      opacity: 0.86,
    }),
    0,
    0.366,
    0.928,
  );
  // Local soft occlusion on the board and inside the enclosure.
  function contact(
    parent: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
  ) {
    const shade = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 q;void main(){vec2 d=abs(q);float f=max(d.x,d.y);gl_FragColor=vec4(.002,.009,.013,.81*(1.-smoothstep(.51,1.,f)));}`,
    });
    const m = piece(parent, new T.PlaneGeometry(w, h), shade, x, y, z);
    m.rotation.x = -Math.PI / 2;
    return shade;
  }
  contact(pcb, 0, 0.042, 0, 1.16, 1.15);
  contact(pcb, -0.12, 0.041, 0.52, 1.96, 0.56);
  contact(base, 0, 0.196, 0, 2.27, 1.64);
  root.traverse((obj) => {
    if (obj instanceof T.Mesh && !obj.material.transparent) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return {
    root,
    frame: (_, amount) => {
      shell.position.y = 0.38 + amount * 1.16;
      base.position.y = -0.4 - amount * 1.18;
    },
  };
}
