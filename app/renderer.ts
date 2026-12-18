import * as T from "three";
import { field, terminal, seeded } from "./Botany";
export type SceneState = {
  amount: number;
  pause: boolean;
  reset: number;
  focus: number;
};
export function mount(
  canvas: HTMLCanvasElement,
  mode: number,
  season: number,
  state: SceneState,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(35, 1, 0.1, 100);
  const model = mode === 2 ? terminal() : field(mode === 1, season);
  scene.add(model.root);
  const sun = new T.DirectionalLight(0xfffbca, 2.9);
  sun.position.set(4, 7, 1);
  const rim = new T.DirectionalLight(0xc1ffa8, 3);
  rim.position.set(-5, 2, -4);
  scene.add(sun, rim, new T.HemisphereLight(0xe8fff7, 0x917557, 1.55));
  const rand = seeded(89),
    dust: number[] = [];
  for (let i = 0; i < 850; i++)
    dust.push((rand() - 0.5) * 17, (rand() - 0.5) * 8, (rand() - 0.6) * 10);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(dust, 3));
  const stars = new T.Points(
    geometry,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { clock: { value: 0 } },
      vertexShader: `uniform float clock;
 varying float op;void main(){vec3 p=position;
 p.y+=.22*sin(clock+p.x*3.); p.x+=.2*cos(clock*.5+p.y);
 op=.5+.5*sin(position.y*20.+clock*1.7);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=1.+op*5.;}`,
      fragmentShader: `varying float op;void main(){float d=distance(vec2(.5),gl_PointCoord);gl_FragColor=vec4(.79,1.,.36,pow(max(0.,1.-d*2.),2.)*op);}`,
    }),
  );
  scene.add(stars);
  const orbits = new T.Group();
  scene.add(orbits);
  for (let i = 0; i < 3; i++) {
    const points: T.Vector3[] = [];
    for (let j = 0; j <= 180; j++) {
      const a = (j * Math.PI) / 90,
        r = 2.35 + i * 0.27;
      points.push(new T.Vector3(r * Math.cos(a), 0, r * Math.sin(a)));
    }
    const path = new T.Line(
      new T.BufferGeometry().setFromPoints(points),
      new T.LineBasicMaterial({
        color: 0xcbff8b,
        transparent: true,
        opacity: [0.4, 0.17, 0.22][i],
      }),
    );
    path.rotation.z = [0.09, 0.12, -0.22][i];
    path.position.y = [-0.34, -0.34, -0.25][i];
    orbits.add(path);
    for (let k = 0; k < 3; k++) {
      const bead = new T.Mesh(
        new T.SphereGeometry(k === 1 ? 0.032 : 0.019, 10, 8),
        new T.MeshBasicMaterial({ color: 0xe1ffa9 }),
      );
      bead.position.copy(points[15 + 60 * k + i * 14]);
      path.add(bead);
    }
  }
  // Moving contours extend beneath the subject, independently of the orbit camera.
  const waves = new T.Group();
  scene.add(waves);
  const lines: number[] = [];
  for (let j = 0; j < 44; j++)
    for (let i = 0; i < 110; i++)
      for (let k = 0; k < 2; k++) {
        const x = (i + k - 55) * 0.23,
          z = (j - 22) * 0.22;
        lines.push(
          x,
          -2.38 +
            0.28 * Math.sin(x * 1.3 + z * 0.46) +
            0.36 * Math.sin(z * 0.91 - x * 0.63),
          z,
        );
      }
  const wg = new T.BufferGeometry();
  wg.setAttribute("position", new T.Float32BufferAttribute(lines, 3));
  waves.add(
    new T.LineSegments(
      wg,
      new T.LineBasicMaterial({
        color: 0x8bdf88,
        transparent: true,
        opacity: 0.103,
      }),
    ),
  );
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0,
    height = 0,
    frame = 0,
    drag = false,
    bx = 0,
    by = 0,
    mx = 0,
    my = 0,
    yaw = mode === 2 ? -0.55 : 0,
    pitch = 0,
    elapsed = 0,
    prev = 0,
    open = state.amount,
    visible = true,
    lastReset = state.reset;
  let ratio = Math.min(devicePixelRatio, innerWidth < 800 ? 1.45 : 1.65),
    slow = 0,
    baseSize = 1,
    zoom = 1,
    scroll = 0;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const compact = width < 760,
      offset = compact ? 0 : -width * 0.207;
    camera.position.set(0, mode === 1 ? 4.7 : mode === 2 ? 4.4 : 2.52, 8.8);
    camera.lookAt(0, mode === 1 ? -0.44 : 0.07, 0);
    camera.setViewOffset(
      width,
      height,
      offset,
      compact ? height * 0.01 : 0,
      width,
      height,
    );
    camera.updateProjectionMatrix();
    baseSize = compact
      ? Math.min(0.71, (width / height) * 1.06)
      : Math.min(0.97, (width / height) * 0.58);
    model.root.scale.setScalar(baseSize);
    orbits.scale.setScalar(baseSize);
  }
  const ob = new ResizeObserver(resize);
  ob.observe(canvas);
  resize();
  function start(e: PointerEvent) {
    drag = true;
    bx = e.clientX;
    by = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    const bounds = canvas.getBoundingClientRect();
    mx = (e.clientX - bounds.left) / width - 0.5;
    my = (e.clientY - bounds.top) / height - 0.5;
    if (drag) {
      yaw += (e.clientX - bx) * 0.011;
      pitch = T.MathUtils.clamp(pitch + (e.clientY - by) * 0.007, -0.64, 0.92);
      bx = e.clientX;
      by = e.clientY;
    }
  }
  const end = () => {
    drag = false;
  };
  canvas.addEventListener("pointerdown", start);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("lostpointercapture", end);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  io.observe(canvas);
  function draw(t: number) {
    frame = requestAnimationFrame(draw);
    if (!visible || document.hidden) return;
    const dt = t - prev;
    if (dt < (innerWidth < 760 ? 31 : 15)) return;
    prev = t;
    if (dt > 39 && dt < 300 && ++slow > 30 && ratio > 0.84) {
      ratio *= 0.8;
      resize();
      slow = 0;
    }
    if (lastReset !== state.reset) {
      lastReset = state.reset;
      pitch = 0;
      yaw = mode === 2 ? -0.55 : 0;
      mx = my = 0;
    }
    if (!reduce && !state.pause) elapsed += Math.min(0.05, dt / 1000);
    const s = elapsed;
    if (!reduce && !state.pause)
      scroll = Math.min(1, Math.max(0, window.scrollY / height));
    const focus = state.focus;
    if (focus >= 0) scroll = 0;
    const turn = focus < 0 ? 0 : [0, 0.46, -0.26, 0.48, -0.22, 0][focus];
    const tilt = focus < 0 ? 0 : [0, 0.32, 0.08, 0.48, 0.21, 0][focus];
    zoom +=
      ((focus < 0 ? 1 : [0.93, 1.06, 1.01, 1.14, 1.04, 0.9][focus]) - zoom) *
      (reduce ? 1 : 0.09);
    model.root.scale.setScalar(baseSize * zoom * (1 + scroll * 0.14));
    model.root.rotation.y +=
      (yaw +
        turn +
        scroll * 0.9 +
        (reduce ? 0 : mx * 0.24 + Math.sin(s * 0.43) * 0.14) -
        model.root.rotation.y) *
      (reduce ? 1 : 0.105);
    model.root.rotation.x +=
      (pitch +
        tilt +
        scroll * 0.22 +
        (reduce ? 0 : my * 0.15) -
        model.root.rotation.x) *
      (reduce ? 1 : 0.1);
    model.root.position.y = Math.sin(s * 1.07) * 0.056;
    orbits.rotation.y = s * 0.15;
    stars.material.uniforms.clock.value = s;
    waves.position.x = 0.36 * Math.sin(s * 0.58);
    open += (state.amount - open) * (reduce ? 1 : 0.1);
    model.frame(s, open);
    renderer.render(scene, camera);
  }
  draw(performance.now());
  return () => {
    cancelAnimationFrame(frame);
    ob.disconnect();
    io.disconnect();
    canvas.removeEventListener("pointerdown", start);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("lostpointercapture", end);
    scene.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Line || o instanceof T.Points) {
        o.geometry.dispose();
        o.material.dispose();
        if (o instanceof T.InstancedMesh) o.dispose();
      }
    });
    renderer.dispose();
  };
}
