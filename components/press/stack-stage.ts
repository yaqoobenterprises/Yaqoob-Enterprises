import {
  BoxGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";
import { paintSheet, type SheetKind } from "./sheet-art";

const MAX = 500;
const THICK = 0.0046;

export type StackStage = {
  update: (count: number, kind: SheetKind) => void;
  setActive: (active: boolean) => void;
  dispose: () => void;
};

/** A pile of paper with one real slab per sheet, up to a full ream of 500. */
export function createStackStage(canvas: HTMLCanvasElement, still: boolean, onTap: () => void): StackStage {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 0.1, 40);
  scene.add(new HemisphereLight("#ffffff", "#ffe67a", 1.9));
  const sun = new DirectionalLight("#ffffff", 2.1);
  sun.position.set(-4, 7, 3.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.002;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 18 });
  scene.add(sun);

  const slab = new BoxGeometry(2.1, THICK * 0.86, 2.97);
  const pages = new InstancedMesh(slab, new MeshLambertMaterial({ color: "#ffffff" }), MAX);
  pages.castShadow = true;
  pages.receiveShadow = true;
  pages.frustumCulled = false;
  const shade = new Color();
  const turns: { angle: number; x: number; z: number }[] = [];
  for (let index = 0; index < MAX; index += 1) {
    const wobble = Math.sin(index * 12.9898) * 43758.5453;
    const random = wobble - Math.floor(wobble);
    turns.push({ angle: (random - 0.5) * 0.05 + Math.sin(index / 60) * 0.03, x: (random - 0.5) * 0.035, z: (((random * 7) % 1) - 0.5) * 0.035 });
    const tone = index % 25 === 0 ? 0.8 : 0.93 + random * 0.07;
    pages.setColorAt(index, shade.setRGB(tone, tone, Math.min(1, tone + 0.02)));
  }
  scene.add(pages);

  const surface = document.createElement("canvas");
  const texture = new CanvasTexture(surface);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  const top = new Mesh(new PlaneGeometry(2.1, 2.97), new MeshLambertMaterial({ map: texture }));
  top.receiveShadow = true;
  scene.add(top);
  const floor = new Mesh(new PlaneGeometry(20, 20), new ShadowMaterial({ color: "#5a4300", opacity: 0.3 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const matrix = new Matrix4();
  const flat = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);
  const spin = new Quaternion();
  const up = new Vector3(0, 1, 0);
  const one = new Vector3(1, 1, 1);
  const place = new Vector3();
  let shown = 0;
  let goal = 1;
  let kind: SheetKind | null = null;
  let frame = 0;
  let last = 0;
  let turn = 0.5;
  let turnGoal = 0.5;
  let active = false;

  function layout() {
    const whole = Math.max(1, Math.ceil(shown));
    for (let index = 0; index < whole; index += 1) {
      const { angle, x, z } = turns[index];
      const settling = index === whole - 1 ? 1 - (shown - Math.floor(shown) || 1) : 0;
      place.set(x, THICK * (index + 0.5) + settling * 0.5, z);
      matrix.compose(place, spin.setFromAxisAngle(up, angle), one);
      pages.setMatrixAt(index, matrix);
    }
    pages.count = whole;
    pages.instanceMatrix.needsUpdate = true;
    const { angle, x, z } = turns[whole - 1];
    top.position.set(x, place.y + THICK * 0.6, z);
    top.quaternion.setFromAxisAngle(up, angle).multiply(flat);
  }

  function draw() {
    const height = THICK * shown;
    camera.position.set(Math.sin(turn) * 8.6, 5.7 + height * 0.35, Math.cos(turn) * 8.6);
    camera.lookAt(0, 0.05 + height * 0.42, 0);
    renderer.render(scene, camera);
  }

  function step(now: number) {
    const delta = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    const gap = goal - shown;
    if (Math.abs(gap) > 0.01) {
      const move = Math.sign(gap) * Math.max(2.4, Math.abs(gap) * 6) * delta;
      shown = Math.abs(move) >= Math.abs(gap) ? goal : shown + move;
      layout();
    }
    turn += (turnGoal - turn) * Math.min(1, delta * 6);
    draw();
    const moving = Math.abs(goal - shown) > 0.01 || Math.abs(turnGoal - turn) > 0.002;
    frame = active && moving ? requestAnimationFrame(step) : 0;
    if (!frame) last = 0;
  }
  function wake() {
    if (active && !frame) frame = requestAnimationFrame(step);
  }

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = camera.aspect < 1.25 ? 24 : 27;
    camera.updateProjectionMatrix();
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  let drag: null | { x: number; turn: number } = null;
  const onDown = (event: PointerEvent) => { drag = { x: event.clientX, turn: turnGoal }; canvas.setPointerCapture(event.pointerId); };
  const onMove = (event: PointerEvent) => {
    if (!drag) return;
    turnGoal = drag.turn - ((event.clientX - drag.x) / canvas.clientWidth) * 3;
    wake();
  };
  const onUp = (event: PointerEvent) => {
    if (drag && event.type === "pointerup" && Math.abs(event.clientX - drag.x) < 8) onTap();
    drag = null;
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  return {
    update(count, nextKind) {
      goal = Math.min(MAX, Math.max(1, count));
      if (still || !shown) { shown = goal; layout(); }
      if (nextKind !== kind) {
        kind = nextKind;
        paintSheet(surface, { kind, name: "" });
        texture.needsUpdate = true;
      }
      if (active) wake();
      else draw();
    },
    setActive(next) {
      active = next;
      if (next) wake();
      else { cancelAnimationFrame(frame); frame = 0; last = 0; }
    },
    dispose() {
      cancelAnimationFrame(frame);
      active = false;
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      scene.traverse((object) => {
        if (object instanceof Mesh) { object.geometry.dispose(); object.material.dispose(); }
      });
      texture.dispose();
      renderer.dispose();
    },
  };
}
