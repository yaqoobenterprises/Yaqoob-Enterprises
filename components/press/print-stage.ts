import {
  BufferAttribute,
  BoxGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Raycaster,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  VSMShadowMap,
  WebGLRenderer,
  type Material,
  type Object3D,
  type Texture,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { INK, paintMark, paintScreen, paintSheet, paintSign, type SheetJob } from "./sheet-art";

const PAGE_W = 2.1;
const PAGE_L = 2.97;
const ROWS = 26;
const SLOT = new Vector3(0.72, 0.86, 1.5);

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const ease = (value: number) => (value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2);
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

type Pose = (x: number, y: number, target: Vector3) => Vector3;

type Sheet = {
  mesh: Mesh<PlaneGeometry, MeshStandardMaterial>;
  texture: CanvasTexture;
  from: Pose;
  to: Pose;
  start: number;
  duration: number;
  done: boolean;
};

export type PrintStage = {
  print: (job: SheetJob) => Promise<void>;
  /** Folds the page on show into a paper plane and lets it go. */
  fly: () => Promise<void>;
  setNight: (night: boolean) => void;
  setActive: (active: boolean) => void;
  dispose: () => void;
};

export function createPrintStage(
  canvas: HTMLCanvasElement,
  options: { signLine: string; still: boolean; night: boolean; onSheetTap: () => void },
): PrintStage {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = VSMShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  room.dispose();
  pmrem.dispose();

  const camera = new PerspectiveCamera(27, 1, 0.1, 60);
  const root = new Group();
  scene.add(root);

  const hemisphere = new HemisphereLight("#ffffff", "#7fd3f2", 1);
  const sun = new DirectionalLight("#ffffff", 2.2);
  sun.position.set(-4.5, 9, 6.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 5;
  sun.shadow.blurSamples = 12;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 24 });
  const signGlow = new PointLight(INK.yellow, 0, 9, 1.6);
  signGlow.position.set(-0.8, 3.7, 0.7);
  const slotGlow = new PointLight("#9beaff", 0, 5, 1.8);
  slotGlow.position.set(0.7, 1.5, 3.1);
  scene.add(hemisphere, sun);
  root.add(signGlow, slotGlow);

  const textures: Texture[] = [];
  function painted(paint: (target: HTMLCanvasElement) => void) {
    const surface = document.createElement("canvas");
    paint(surface);
    const texture = new CanvasTexture(surface);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    textures.push(texture);
    return texture;
  }

  const shell = new MeshStandardMaterial({ color: "#e6ebf5", roughness: 0.42, envMapIntensity: 0.55 });
  const navy = new MeshStandardMaterial({ color: "#3a4d9b", roughness: 0.5, envMapIntensity: 0.6 });
  const dark = new MeshStandardMaterial({ color: "#060a20", roughness: 0.8, envMapIntensity: 0.2 });
  const paper = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.95, envMapIntensity: 0.5 });

  function add(geometry: ConstructorParameters<typeof Mesh>[0], material: Material, x: number, y: number, z: number, parent: Object3D = root) {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // Printer body, with a paper drawer below and a scanner lid above.
  add(new RoundedBoxGeometry(4.5, 1.5, 3.1, 5, 0.16), shell, 0, 0.8, 0);
  add(new BoxGeometry(4.18, 0.03, 3.13), navy, 0, 0.42, 0);
  add(new RoundedBoxGeometry(1.1, 0.09, 0.08, 3, 0.03), navy, 0, 0.24, 1.55);
  add(new BoxGeometry(4.3, 0.09, 2.95), dark, 0, 1.58, 0);
  const lid = add(new RoundedBoxGeometry(4.5, 0.32, 3.1, 5, 0.12), shell, 0, 1.78, 0);
  add(new RoundedBoxGeometry(2.5, 0.42, 0.1, 3, 0.05), dark, SLOT.x, SLOT.y + 0.05, 1.53);

  const mark = add(
    new PlaneGeometry(1.35, 0.84),
    new MeshBasicMaterial({ map: painted(paintMark), transparent: true }),
    -0.95, 1.945, -0.1,
  );
  mark.rotation.x = -Math.PI / 2;
  mark.castShadow = false;

  const beamMaterial = new MeshBasicMaterial({ color: "#d8f8ff", transparent: true, opacity: 0 });
  const beam = add(new BoxGeometry(0.7, 0.075, 3.0), beamMaterial, -1.7, 1.58, 0.05);
  beam.castShadow = false;

  // Rear feeder with blank paper waiting.
  const feeder = new Group();
  feeder.position.set(SLOT.x, 1.8, -1.32);
  feeder.rotation.x = -0.34;
  root.add(feeder);
  add(new RoundedBoxGeometry(2.6, 2.1, 0.1, 3, 0.05), navy, 0, 0.95, -0.08, feeder);
  for (let index = 0; index < 5; index += 1) {
    const blank = add(new BoxGeometry(PAGE_W, 2.45, 0.018), paper, (index % 2) * 0.02 - 0.01, 1.1 + index * 0.008, index * 0.022, feeder);
    blank.rotation.z = (index - 2) * 0.004;
  }

  // Output tray.
  const tray = add(new RoundedBoxGeometry(2.5, 0.07, 1.75, 3, 0.03), navy, SLOT.x, 0.5, 2.3);
  tray.rotation.x = 0.08;

  // Four ink tanks, one per process ink.
  const levels: Mesh[] = [];
  const glass = new MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.24, roughness: 0.05, envMapIntensity: 1.2 });
  add(new RoundedBoxGeometry(1.42, 0.98, 0.12, 3, 0.05), navy, -1.42, 0.96, 1.52);
  [INK.cyan, INK.magenta, INK.yellow, "#1b1e2b"].forEach((ink, index) => {
    const x = -1.92 + index * 0.333;
    const fluid = new MeshStandardMaterial({ color: ink, roughness: 0.25, envMapIntensity: 0.5 });
    const geometry = new BoxGeometry(0.235, 0.7, 0.13);
    geometry.translate(0, 0.35, 0);
    const level = add(geometry, fluid, x, 0.57, 1.61);
    level.scale.y = 0.9 - index * 0.09;
    level.castShadow = false;
    levels.push(level);
    add(new RoundedBoxGeometry(0.28, 0.8, 0.19, 2, 0.035), glass, x, 0.95, 1.615).castShadow = false;
  });

  // Control panel.
  const panel = new Group();
  panel.position.set(-1.25, 1.76, 1.68);
  panel.rotation.x = -0.72;
  root.add(panel);
  add(new RoundedBoxGeometry(1.5, 0.56, 0.12, 3, 0.05), navy, 0, 0, 0, panel);
  const screenSurface = document.createElement("canvas");
  paintScreen(screenSurface, "Ready", 0);
  const screenTexture = new CanvasTexture(screenSurface);
  screenTexture.colorSpace = SRGBColorSpace;
  textures.push(screenTexture);
  add(new PlaneGeometry(0.92, 0.36), new MeshBasicMaterial({ map: screenTexture }), -0.2, 0, 0.064, panel).castShadow = false;
  const startKey = add(
    new CylinderGeometry(0.115, 0.115, 0.06, 28),
    new MeshStandardMaterial({ color: "#1fc46a", emissive: "#1fc46a", emissiveIntensity: 0.35, roughness: 0.4 }),
    0.52, 0, 0.07, panel,
  );
  startKey.rotation.x = Math.PI / 2;

  // Hanging shop sign.
  const sign = new Group();
  sign.position.set(-0.75, 7.4, -1.9);
  root.add(sign);
  const signMaterial = new MeshStandardMaterial({ roughness: 0.6, envMapIntensity: 0.35, emissive: "#ffffff", emissiveIntensity: 0 });
  signMaterial.map = painted((surface) => paintSign(surface, options.signLine));
  signMaterial.emissiveMap = signMaterial.map;
  add(new RoundedBoxGeometry(3.7, 1.78, 0.26, 3, 0.06), navy, 0, -2.95, 0, sign);
  add(new PlaneGeometry(3.56, 1.67), signMaterial, 0, -2.95, 0.136, sign).castShadow = false;
  [-1.35, 1.35].forEach((x) => add(new CylinderGeometry(0.014, 0.014, 2.2, 6), dark, x, -1, 0, sign));

  const floorMaterial = new ShadowMaterial({ color: "#04123f", opacity: 0.26 });
  const floor = new Mesh(new PlaneGeometry(30, 30), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  // Sheets. Every vertex is moved between poses so the paper bends as it travels.
  const presentRight = new Vector3();
  const presentUp = new Vector3();
  const presentNormal = new Vector3();
  const presentCentre = new Vector3();
  let presentScale = 1;

  const feed = (progress: number): Pose => (x, y, target) => {
    const out = progress * (PAGE_L + 0.12) - (y + PAGE_L / 2);
    const drop = out > 0 ? 0.06 * out ** 2 * Math.exp(-out * 0.42) + 0.02 * out : 0;
    return target.set(SLOT.x + x, SLOT.y - drop, SLOT.z + out);
  };
  const present: Pose = (x, y, target) =>
    target
      .copy(presentCentre)
      .addScaledVector(presentRight, x * presentScale)
      .addScaledVector(presentUp, y * presentScale)
      .addScaledVector(presentNormal, (-0.1 * x * x - 0.035 * (y - 0.4) ** 2) * presentScale);
  const pile = (order: number): Pose => {
    const angle = -0.25 + (((order * 37) % 11) / 11 - 0.5) * 0.7;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const height = 0.02 + Math.min(order, 9) * 0.012;
    return (x, y, target) => target.set(-1.85 + (x * cos - y * sin) * 0.7, height, 3.05 - (x * sin + y * cos) * 0.7);
  };

  const forward = new Vector3();
  const side = new Vector3();
  const lift = new Vector3();
  const middle = new Vector3();
  const up = new Vector3(0, 1, 0);

  /** A dart: narrow at the nose, keel folded down, wings slightly raised. */
  function plane(path: CatmullRomCurve3, progress: () => number): Pose {
    return (x, y, target) => {
      const along = progress();
      path.getPointAt(along, middle);
      path.getTangentAt(along, forward);
      side.crossVectors(forward, up).normalize();
      lift.crossVectors(side, forward).applyAxisAngle(forward, Math.sin(along * Math.PI) * 0.7);
      side.crossVectors(forward, lift).normalize();
      const half = PAGE_W / 2;
      const taper = 1 - ((y + PAGE_L / 2) / PAGE_L) * 0.96;
      const out = Math.abs(x) / half;
      const wing = Math.sign(x) * Math.max(0, out - 0.25) * half * taper;
      const drop = -(0.25 - Math.min(out, 0.25)) * half * 1.5 * taper + Math.abs(wing) * 0.22;
      return target.copy(middle).addScaledVector(forward, y * 0.85).addScaledVector(side, wing).addScaledVector(lift, drop);
    };
  }

  const sheets: Sheet[] = [];
  let showing: Sheet | null = null;
  let flight: null | { sheet: Sheet; start: number; resolve: () => void } = null;
  const a = new Vector3();
  const b = new Vector3();

  function shape(sheet: Sheet, amount: number) {
    const base = sheet.mesh.userData.base as Float32Array;
    const position = sheet.mesh.geometry.attributes.position as BufferAttribute;
    for (let index = 0; index < position.count; index += 1) {
      const x = base[index * 3];
      const y = base[index * 3 + 1];
      const lag = ((y + PAGE_L / 2) / PAGE_L) * 0.28;
      const local = ease(clamp((amount * 1.28 - lag)));
      sheet.from(x, y, a);
      sheet.to(x, y, b);
      a.lerp(b, local);
      position.setXYZ(index, a.x, a.y + Math.sin(local * Math.PI) * 0.32, a.z);
    }
    position.needsUpdate = true;
    sheet.mesh.geometry.computeVertexNormals();
  }

  function newSheet(job: SheetJob): Sheet {
    const surface = document.createElement("canvas");
    paintSheet(surface, job);
    const texture = new CanvasTexture(surface);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const geometry = new PlaneGeometry(PAGE_W, PAGE_L, 8, ROWS);
    const mesh = new Mesh(
      geometry,
      new MeshStandardMaterial({ map: texture, roughness: 0.9, side: DoubleSide, envMapIntensity: 0.55, emissive: "#ffffff", emissiveMap: texture, emissiveIntensity: 0.1 }),
    );
    mesh.userData.base = Float32Array.from(geometry.attributes.position.array);
    mesh.castShadow = true;
    mesh.receiveShadow = false;
    mesh.frustumCulled = false;
    root.add(mesh);
    return { mesh, texture, from: feed(0), to: feed(0), start: 0, duration: 1, done: true };
  }

  function removeSheet(sheet: Sheet) {
    root.remove(sheet.mesh);
    sheet.mesh.geometry.dispose();
    sheet.mesh.material.dispose();
    sheet.texture.dispose();
  }

  let night = options.night ? 1 : 0;
  let nightTarget = night;
  let turn = -0.1;
  let turnTarget = turn;
  let tilt = 0;
  let tiltTarget = 0;
  let clock = 0;
  let passed = 0;
  let last = 0;
  let frame = 0;
  let active = false;
  let printed = 0;
  let disposed = false;
  let job: null | { sheet: Sheet; start: number; resolve: () => void; shown: number } = null;

  const SCAN = options.still ? 0 : 0.55;
  const FEED = options.still ? 0 : 1.5;

  function light() {
    const day = 1 - night;
    hemisphere.intensity = mix(0.6, 0.32, night);
    hemisphere.color.lerpColors(new Color("#ffffff"), new Color("#7d8cff"), night);
    hemisphere.groundColor.lerpColors(new Color("#8fdcf7"), new Color("#141d6b"), night);
    sun.intensity = mix(2.75, 0.75, night);
    sun.color.lerpColors(new Color("#fffdf6"), new Color("#93a2ff"), night);
    scene.environmentIntensity = mix(0.2, 0.24, night);
    signMaterial.emissiveIntensity = night * 0.95;
    signGlow.intensity = night * 11;
    signMaterial.color.setScalar(mix(1, 0.12, night));
    slotGlow.intensity = night * 3.4;
    floorMaterial.opacity = mix(0.24, 0.5, night);
    startKey.material = startKey.material as MeshStandardMaterial;
    (startKey.material as MeshStandardMaterial).emissiveIntensity = 0.25 + night * 0.9;
    sheets.forEach((sheet) => { sheet.mesh.material.emissiveIntensity = 0.12 + night * 0.32; });
    return day;
  }

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const narrow = camera.aspect < 1.05;
    const distance = narrow ? 18.6 : clamp(23 / camera.aspect, 16.6, 18.6);
    camera.position.set(distance * 0.24, 2.6 + distance * 0.3, distance * 0.92);
    camera.lookAt(narrow ? 0.05 : 0.2, 2.42, 0.4);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    presentRight.setFromMatrixColumn(camera.matrixWorld, 0);
    presentUp.setFromMatrixColumn(camera.matrixWorld, 1);
    presentNormal.setFromMatrixColumn(camera.matrixWorld, 2);
    presentScale = narrow ? 0.86 : 0.98;
    presentCentre.set(narrow ? 1.75 : 2.15, narrow ? 1.95 : 2.1, 3.4);
    presentRight.applyAxisAngle(presentUp, 0.2).applyAxisAngle(presentNormal, -0.07);
    presentUp.applyAxisAngle(presentNormal, -0.07);
    sheets.forEach((sheet) => { if (sheet.done) shape(sheet, 1); });
    if (!frame) draw();
  }

  function draw() {
    light();
    // Scrolling past the hero swings the printer round, as if you were walking by it.
    root.rotation.y = turn - passed * 0.75;
    root.rotation.x = tilt + passed * 0.16;
    root.position.y = -passed * 0.5;
    renderer.render(scene, camera);
  }

  function step(now: number) {
    frame = requestAnimationFrame(step);
    const delta = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    clock += delta;
    night += (nightTarget - night) * Math.min(1, delta * 4);
    turn += (turnTarget - turn) * Math.min(1, delta * 5);
    tilt += (tiltTarget - tilt) * Math.min(1, delta * 5);
    const gone = options.still ? 0 : clamp(-canvas.getBoundingClientRect().top / (canvas.clientHeight || 1));
    passed += (gone - passed) * Math.min(1, delta * 8);
    sign.rotation.z = options.still ? 0 : Math.sin(clock * 0.9) * 0.012;

    if (job) {
      const elapsed = clock - job.start;
      const scan = clamp(elapsed / Math.max(SCAN + FEED * 0.6, 0.001));
      beamMaterial.opacity = elapsed < SCAN + FEED * 0.6 ? Math.sin(scan * Math.PI) : 0;
      beam.position.x = mix(-1.75, 1.75, scan);
      const fed = clamp((elapsed - SCAN) / Math.max(FEED, 0.001));
      // Paper advances in short pulls, the way a real roller feeds it.
      const pulls = 9;
      const stepped = (Math.floor(fed * pulls) + ease(clamp((fed * pulls) % 1))) / pulls;
      job.sheet.from = feed(clamp(stepped));
      job.sheet.to = job.sheet.from;
      shape(job.sheet, 0);
      lid.position.y = 1.78 + (fed > 0 && fed < 1 ? Math.sin(clock * 70) * 0.004 : 0);
      levels.forEach((level, index) => { level.scale.y = 0.9 - index * 0.09 - Math.sin(fed * Math.PI) * 0.07; });
      const shown = fed < 1 ? Math.floor(fed * 24) / 24 : 2;
      if (shown !== job.shown) {
        job.shown = shown;
        paintScreen(screenSurface, fed < 1 ? "Printing" : "Ready", fed < 1 ? shown : 0);
        screenTexture.needsUpdate = true;
      }
      if (fed >= 1) {
        const { sheet, resolve } = job;
        showing = sheet;
        sheet.to = present;
        sheet.start = clock;
        sheet.duration = options.still ? 0.001 : 1.05;
        sheet.done = false;
        job = null;
        resolve();
      }
    }

    sheets.forEach((sheet) => {
      if (sheet.done) return;
      const amount = clamp((clock - sheet.start) / sheet.duration);
      shape(sheet, amount);
      if (amount >= 1) sheet.done = true;
    });
    if (flight) {
      if (flight.sheet.done) shape(flight.sheet, 1);
      if (clock - flight.start > 2.9) {
        removeSheet(flight.sheet);
        sheets.splice(sheets.indexOf(flight.sheet), 1);
        flight.resolve();
        flight = null;
      }
    }
    draw();
  }

  function setActive(next: boolean) {
    if (disposed || next === active) return;
    active = next;
    if (next) {
      last = 0;
      frame = requestAnimationFrame(step);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  // Dragging turns the printer; moving the mouse nudges it.
  let drag: null | { x: number; turn: number; time: number } = null;
  const ray = new Raycaster();
  const onDown = (event: PointerEvent) => {
    drag = { x: event.clientX, turn: turnTarget, time: event.timeStamp };
    canvas.setPointerCapture(event.pointerId);
  };
  const onMove = (event: PointerEvent) => {
    if (drag) {
      turnTarget = clamp(drag.turn + ((event.clientX - drag.x) / canvas.clientWidth) * 2.4, -1.1, 0.9);
      return;
    }
    if (event.pointerType !== "mouse" || options.still) return;
    const box = canvas.getBoundingClientRect();
    turnTarget = -0.1 + ((event.clientX - box.left) / box.width - 0.5) * 0.26;
    tiltTarget = ((event.clientY - box.top) / box.height - 0.5) * 0.06;
  };
  const onUp = (event: PointerEvent) => {
    const tapped = drag && Math.abs(event.clientX - drag.x) < 8 && event.timeStamp - drag.time < 450;
    drag = null;
    if (!tapped || !showing?.done || event.type !== "pointerup") return;
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2), camera);
    showing.mesh.geometry.computeBoundingSphere();
    if (ray.intersectObject(showing.mesh).length) options.onSheetTap();
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    print(next) {
      if (job || disposed) return Promise.resolve();
      if (showing) {
        showing.from = present;
        showing.to = pile(printed);
        showing.start = clock;
        showing.duration = options.still ? 0.001 : 0.95;
        showing.done = false;
        showing = null;
      }
      while (sheets.length > 7) removeSheet(sheets.shift() as Sheet);
      const sheet = newSheet(next);
      sheets.push(sheet);
      printed += 1;
      return new Promise((resolve) => {
        job = { sheet, start: clock, resolve, shown: -1 };
      });
    },
    fly() {
      if (!showing || job || flight || disposed || options.still) return Promise.resolve();
      const sheet = showing;
      showing = null;
      const at = (x: number, y: number, z: number) =>
        presentCentre.clone().addScaledVector(presentRight, x).addScaledVector(presentUp, y).addScaledVector(presentNormal, z);
      const narrow = camera.aspect < 1.05;
      const path = new CatmullRomCurve3(
        narrow
          ? [at(0, 0, 0), at(-1.1, 0.7, 0.9), at(-2.6, 1.9, 0.2), at(-2, 3.3, -1.6), at(0.6, 3.9, -3), at(5, 6, -5)]
          : [at(0, 0, 0), at(-1.6, 0.3, 1), at(-4, 1.2, 0.6), at(-4.6, 3, -1.4), at(-1, 3.7, -3), at(7, 5.6, -5)],
      );
      const start = clock;
      sheet.from = present;
      sheet.to = plane(path, () => ease(clamp((clock - start - 0.35) / 2.5)) * 0.999);
      sheet.start = clock;
      sheet.duration = 0.6;
      sheet.done = false;
      return new Promise((resolve) => { flight = { sheet, start, resolve }; });
    },
    setNight(next) {
      nightTarget = next ? 1 : 0;
      if (options.still) night = nightTarget;
    },
    setActive,
    dispose() {
      setActive(false);
      disposed = true;
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      sheets.forEach(removeSheet);
      scene.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        object.geometry.dispose();
        (Array.isArray(object.material) ? object.material : [object.material]).forEach((material: Material) => material.dispose());
      });
      textures.forEach((texture) => texture.dispose());
      environment.dispose();
      renderer.dispose();
    },
  };
}
