/* Hero: a 3D pair of spectacles built from Three.js geometry.
   It turns slowly, follows the mouse (or touch) and rotates as the page scrolls.
   Without WebGL (or if the CDN cannot load) the page keeps the photo hero. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const host = document.getElementById("hero3d");
const hero = document.getElementById("home");

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch (e) {
    return false;
  }
}

function fallback() {
  document.documentElement.classList.add("no-webgl");
}

if (!host || !hasWebGL()) {
  fallback();
} else {
  try {
    start();
  } catch (e) {
    console.warn("3D hero disabled:", e);
    fallback();
  }
}

function start() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  const key = new THREE.DirectionalLight(0xfff0d0, 2.2);
  key.position.set(3, 4, 5);
  scene.add(key, new THREE.AmbientLight(0xffe6b0, 0.35));
  const rim = new THREE.PointLight(0xdcae52, 30, 20);
  rim.position.set(-4, -1, 3);
  scene.add(rim);

  /* ---------- materials ---------- */
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a743, metalness: 1, roughness: 0.22 });
  const darkGold = new THREE.MeshStandardMaterial({ color: 0x8a6520, metalness: 1, roughness: 0.35 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xfff6e0, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.22,
    clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide, depthWrite: false,
  });
  const pad = new THREE.MeshStandardMaterial({ color: 0xf5efe0, roughness: 0.3, transparent: true, opacity: 0.7 });

  /* ---------- geometry ---------- */
  const glasses = new THREE.Group();
  const lensW = 1.05, lensH = 0.82, gap = 0.3;  // half-width, half-height of each lens, half of bridge gap
  const cx = lensW + gap;                       // lens centre x

  // rounded lens outline as a curve, used for both the rim (tube) and the lens (shape)
  function lensCurve() {
    const pts = [];
    for (let i = 0; i < 64; i++) {
      const t = (i / 64) * Math.PI * 2;
      // superellipse: a soft rounded-rectangle "wayfarer-ish" shape, slightly wider at top
      const c = Math.cos(t), s = Math.sin(t);
      const x = Math.sign(c) * Math.pow(Math.abs(c), 0.7) * lensW;
      const y = Math.sign(s) * Math.pow(Math.abs(s), 0.8) * lensH * (s > 0 ? 1 : 0.92);
      pts.push(new THREE.Vector3(x, y, 0));
    }
    return new THREE.CatmullRomCurve3(pts, true);
  }
  const curve = lensCurve();
  const rimGeo = new THREE.TubeGeometry(curve, 160, 0.075, 12, true);
  const shape = new THREE.Shape(curve.getPoints(64).map((p) => new THREE.Vector2(p.x * 0.97, p.y * 0.97)));
  const lensGeo = new THREE.ShapeGeometry(shape, 24);

  for (const side of [-1, 1]) {
    const rimMesh = new THREE.Mesh(rimGeo, gold);
    rimMesh.position.x = side * cx;
    const lens = new THREE.Mesh(lensGeo, glass);
    lens.position.set(side * cx, 0, 0.01);
    glasses.add(rimMesh, lens);

    // nose pad
    const padMesh = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), pad);
    padMesh.scale.set(0.6, 1.3, 0.6);
    padMesh.position.set(side * (gap + 0.12), -0.3, -0.18);
    glasses.add(padMesh);

    // hinge block at the outer edge
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.22), darkGold);
    hinge.position.set(side * (cx + lensW + 0.05), 0.42, -0.06);
    glasses.add(hinge);

    // temple arm: goes back and bends down behind the ear
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * (cx + lensW + 0.12), 0.42, -0.1),
      new THREE.Vector3(side * (cx + lensW + 0.2), 0.42, -1.4),
      new THREE.Vector3(side * (cx + lensW + 0.22), 0.36, -2.6),
      new THREE.Vector3(side * (cx + lensW + 0.18), 0.0, -3.2),
      new THREE.Vector3(side * (cx + lensW + 0.12), -0.4, -3.35),
    ]);
    glasses.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 60, 0.055, 10, false), gold));
  }

  // bridge (double bar like classic metal frames)
  const bridge = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-gap - 0.08, 0.38, 0),
    new THREE.Vector3(0, 0.58, 0.04),
    new THREE.Vector3(gap + 0.08, 0.38, 0),
  ]);
  glasses.add(new THREE.Mesh(new THREE.TubeGeometry(bridge, 30, 0.055, 10, false), gold));
  const browBar = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-cx, lensH + 0.02, 0.02),
    new THREE.Vector3(0, lensH + 0.12, 0.05),
    new THREE.Vector3(cx, lensH + 0.02, 0.02),
  ]);
  glasses.add(new THREE.Mesh(new THREE.TubeGeometry(browBar, 40, 0.04, 8, false), gold));

  glasses.position.z = 0.8; // centre of mass roughly at the hinges
  const pivot = new THREE.Group();
  pivot.add(glasses);
  scene.add(pivot);

  // a few floating gold sparkles
  const sparkGeo = new THREE.BufferGeometry();
  const N = 90, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 9;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 6;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1;
  }
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ color: 0xf3d585, size: 0.035, transparent: true, opacity: 0.7, depthWrite: false }));
  scene.add(sparks);

  /* ---------- sizing ---------- */
  function resize() {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the whole frame in view on narrow screens
    const fitHalfWidth = 2.9; // half the frame width plus a margin, in scene units
    camera.position.z = Math.max(9, fitHalfWidth / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect));
    camera.updateProjectionMatrix();
    render();
  }
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(host);
  else window.addEventListener("resize", resize);

  /* ---------- interaction ---------- */
  const pointer = { x: 0, y: 0 };
  let scrollP = 0;
  function onPointer(x, y) {
    const r = hero.getBoundingClientRect();
    pointer.x = ((x - r.left) / r.width) * 2 - 1;
    pointer.y = ((y - r.top) / r.height) * 2 - 1;
  }
  window.addEventListener("pointermove", (e) => onPointer(e.clientX, e.clientY), { passive: true });
  hero.addEventListener("touchmove", (e) => { const t = e.touches[0]; if (t) onPointer(t.clientX, t.clientY); }, { passive: true });
  function onScroll() {
    const r = hero.getBoundingClientRect();
    scrollP = Math.min(1, Math.max(0, -r.top / (r.height || 1)));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  let visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((en) => {
      visible = en[0].isIntersecting;
      if (visible && !reduceMotion) loop();
    }).observe(hero);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && visible && !reduceMotion) loop(); });

  /* ---------- render loop ---------- */
  const clock = new THREE.Clock();
  let rotY = 0, rotX = 0, running = false;
  function render() { renderer.render(scene, camera); }
  function frame() {
    if (!visible || document.hidden) { running = false; return; }
    const t = clock.getElapsedTime();
    const targetY = -0.5 + pointer.x * 0.6 + Math.sin(t * 0.4) * 0.25 + scrollP * Math.PI * 1.2;
    const targetX = 0.12 + pointer.y * 0.35 + scrollP * 0.4;
    rotY += (targetY - rotY) * 0.06;
    rotX += (targetX - rotX) * 0.06;
    pivot.rotation.set(rotX, rotY, Math.sin(t * 0.6) * 0.04);
    pivot.position.y = Math.sin(t * 0.9) * 0.08 + scrollP * 1.2;
    sparks.rotation.y = t * 0.03;
    render();
    requestAnimationFrame(frame);
  }
  function loop() { if (!running) { running = true; clock.getDelta(); requestAnimationFrame(frame); } }

  resize();
  if (reduceMotion) {
    pivot.rotation.set(0.15, -0.55, 0);
    render();
  } else {
    loop();
  }
  host.classList.add("is-ready");
}
