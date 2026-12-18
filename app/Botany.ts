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
      new T.MeshStandardMaterial({ color, roughness: 0.36, metalness: 0.49 }),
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
  box(shell, 2.5, 0.27, 1.85, 0xa2adaa, 0, 0, 0, 0.11);
  box(shell, 2.39, 0.028, 1.75, 0x454c50, 0, -0.127, 0, 0.01);
  // Machined vents and an inset indicator window on the demonstration unit.
  box(shell, 1.22, 0.016, 0.51, 0x202925, -0.28, 0.136, 0, 0.008);
  for (let i = -5; i <= 5; i++) {
    box(shell, 0.026, 0.008, 0.55, 0x505854, 0.69 + 0.052 * i, 0.137, 0, 0.004);
    box(shell, 0.95, 0.008, 0.012, 0x334840, -0.28, 0.148, i * 0.032, 0.003);
  }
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
        new T.MeshStandardMaterial({ color: 0xedb669, metalness: 0.52 }),
        x,
        0.26,
        z,
      );
  return {
    root,
    frame: (_, amount) => {
      shell.position.y = 0.38 + amount * 1.16;
      base.position.y = -0.4 - amount * 1.18;
    },
  };
}
