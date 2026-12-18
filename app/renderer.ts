import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { terminal } from "./Botany";
import { rice } from "./Rice";
type Options = { current: { season: number; amount?: number; focus: number } };
const clamp = T.MathUtils.clamp;

function disposeMesh(root: T.Group) {
  root.traverse((obj) => {
    if (obj instanceof T.Mesh) {
      obj.geometry.dispose();
      obj.material.map?.dispose();
      obj.material.dispose();
      if (obj instanceof T.InstancedMesh) obj.dispose();
    }
  });
}
export function mount(el: HTMLCanvasElement, mode: number, options: Options) {
  const renderer = new T.WebGLRenderer({
    canvas: el,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  const device = mode === 2,
    hero = mode === 0;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(41.112, 1, 0.1, 80);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let env: T.WebGLRenderTarget | undefined;
  let model: ReturnType<typeof rice> | ReturnType<typeof terminal> = device
    ? terminal()
    : rice(el.clientWidth / el.clientHeight, hero);
  scene.add(model.root);
  if (device) {
    scene.environmentIntensity = 0.58;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    // Long studio strip lights create narrow reflections across the bevels.
    const panels = [
      [-3, 4, 2, 6, 0.73, 0xe4f4ff, 9],
      [3, 2, -3, 5, 0.55, 0xffce86, 12],
      [1, -2, 3, 4, 0.35, 0xe3eaff, 4],
    ];
    for (const [x, y, z, w, h, color, strength] of panels) {
      const lamp = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
      );
      lamp.material.color.multiplyScalar(strength);
      lamp.position.set(x, y, z);
      lamp.lookAt(0, 0, 0);
      scene.add(lamp);
    }

    const studio = new T.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    for (const obj of [...scene.children])
      if (obj instanceof T.Mesh) room.add(obj);
    env = studio.fromScene(room, 0.025);
    room.dispose();
    studio.dispose();
    scene.environment = env.texture;

    const light = new T.DirectionalLight(0xfff5dd, 2.62);
    light.position.set(-3, 6, 4);
    light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024);
    Object.assign(light.shadow.camera, {
      left: -3.45,
      right: 3.45,
      top: 3.45,
      bottom: -3.45,
      near: 0.5,
      far: 16,
    });
    light.shadow.camera.updateProjectionMatrix();
    light.shadow.bias = -0.00025;
    light.shadow.normalBias = 0.012;
    light.shadow.radius = 3;
    const rim = new T.DirectionalLight(0xe2eeff, 2.1);
    rim.position.set(3, 2, -4);
    scene.add(light, rim);
  }
  let width = el.clientWidth,
    height = el.clientHeight,
    ratio = Math.min(devicePixelRatio, width < 760 ? 1.55 : 1.65),
    quality = 0;
  let frame = 0,
    elapsed = 0,
    last = 0,
    visible = true,
    dirty = true,
    drag = false,
    bx = 0,
    by = 0,
    rx = 0,
    ry = 0,
    mouseX = 0,
    mouseY = 0,
    exposure = options.current.amount ?? 0.28,
    view = 0,
    scroll = 0;
  let lastOpts = options.current;
  function resize() {
    const w = el.clientWidth,
      h = el.clientHeight;
    if (!w || !h) return;
    if (!device && Math.abs(width / height - w / h) > 0.06) {
      scene.remove(model.root);
      disposeMesh(model.root);
      model = rice(w / h, hero);
      scene.add(model.root);
    }
    width = w;
    height = h;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(el);
  resize();
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    dirty = true;
  });
  io.observe(el);
  function move(e: PointerEvent) {
    const b = el.getBoundingClientRect();
    mouseX = (e.clientX - b.left) / width - 0.5;
    mouseY = (e.clientY - b.top) / height - 0.5;
    if (drag && device) {
      ry += (e.clientX - bx) * 0.009;
      rx = clamp(rx + (e.clientY - by) * 0.006, -0.75, 0.75);
      bx = e.clientX;
      by = e.clientY;
      dirty = true;
    }
  }
  function start(e: PointerEvent) {
    if (!device) return;
    drag = true;
    bx = e.clientX;
    by = e.clientY;
    el.setPointerCapture(e.pointerId);
  }
  const end = () => {
    drag = false;
  };
  const reset = () => {
    rx = ry = 0;
    dirty = true;
  };
  const changed = () => {
    dirty = true;
  };
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerdown", start);
  el.addEventListener("lostpointercapture", end);
  el.addEventListener("dblclick", reset);
  motion.addEventListener("change", changed);
  function draw(t: number) {
    frame = requestAnimationFrame(draw);
    if (document.hidden || !visible) return;
    const step = t - last;
    if (step < 1000 / (width < 760 ? 30 : 48) - 1) return;
    const first = last === 0;
    const state = options.current,
      reduced = motion.matches;
    if (reduced && !dirty && lastOpts === state) return;
    dirty = false;
    lastOpts = state;
    last = t;
    if (step > 50 && step < 300 && ratio > 1 && ++quality > 21) {
      ratio = Math.max(0.9, ratio * 0.8);
      resize();
      quality = 0;
    }
    if (!reduced) elapsed += Math.min(0.065, step / 1000);
    const b = el.getBoundingClientRect();
    const progress = clamp(
      (innerHeight - b.top) / (innerHeight + height),
      0,
      1,
    );
    const f = state.focus;
    const shift = reduced || f >= 0 ? 0 : progress - 0.5;
    const ease = (rate: number) =>
      first || reduced ? 1 : 1 - Math.exp(-Math.min(step, 160) * rate);
    scroll += (shift - scroll) * ease(0.006);
    const target =
      state.amount ??
      (reduced
        ? 0.46
        : Math.sin(Math.PI * clamp((progress - 0.22) * 1.65, 0, 1)) * 0.86);
    exposure +=
      (target - exposure) *
      (reduced ? 1 : 1 - Math.exp(-Math.min(step, 180) * 0.007));
    if (device) {
      camera.position.set(0, 0, 8);
      const turn = f < 0 ? 0 : [0, 0.47, -0.41, 0.55, -0.66, 0][f];
      const tilt = f < 0 ? 0 : [0, -0.18, -0.16, 0.41, 0.18, 0][f];
      model.root.rotation.order = "YXZ";
      model.root.rotation.y +=
        (ry -
          0.52 +
          turn +
          scroll * 1.63 +
          (reduced ? 0 : mouseX * 0.14 + Math.sin(elapsed * 0.54) * 0.055) -
          model.root.rotation.y) *
        ease(0.005);
      model.root.rotation.x +=
        (rx +
          0.74 +
          tilt +
          scroll * 0.19 +
          (reduced ? 0 : mouseY * 0.11) -
          model.root.rotation.x) *
        ease(0.005);
      model.root.rotation.z = -0.085;
      const scale =
        Math.min(1.49, 1.44 * camera.aspect) * (1.04 - 0.18 * exposure);
      model.root.scale.setScalar(scale);
      model.frame(elapsed, exposure);
    } else {
      const season = state.season;
      view +=
        ((hero
          ? 0
          : state.amount === undefined
            ? clamp((progress - 0.28) * 2.5, 0, 1)
            : [0, 0.15, 1, 0.69][season]) -
          view) *
        ease(0.0024);
      if ("hand" in model)
        model.hand.value.set(
          reduced ? 90 : mouseX * 6 * camera.aspect,
          -mouseY * 6,
        );
      camera.position.set(reduced ? 0 : mouseX * 0.085, 0, 8 - scroll * 0.58);
      model.root.position.y =
        (hero ? -0.12 : 0.0) +
        (state.amount === undefined ? 0 : [-0.18, -0.1, 0.0, -0.3][season]);
      model.frame(elapsed, view);
    }
    renderer.render(scene, camera);
  }
  frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    ro.disconnect();
    io.disconnect();
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerdown", start);
    el.removeEventListener("lostpointercapture", end);
    el.removeEventListener("dblclick", reset);
    motion.removeEventListener("change", changed);
    disposeMesh(model.root);
    scene.traverse((obj) => {
      if (obj instanceof T.DirectionalLight) obj.shadow.dispose();
    });
    env?.dispose();
    renderer.dispose();
  };
}
