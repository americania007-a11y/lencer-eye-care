/* 360° Frame Viewer
   Drag (mouse or finger) to turn the spectacles any way you like: left/right a full 360°,
   up/down to flip them over. Scroll or pinch to zoom. Buttons spin, flip and jump to set views.
   Swatches change the frame finish. Built with Three.js; no 3D model files needed. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const host = document.getElementById("viewer3d");
const section = document.getElementById("view360");

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch (e) { return false; }
}

if (host && section) {
  if (!hasWebGL()) section.classList.add("v360--off");
  else {
    try { start(); } catch (e) { console.warn("360 viewer disabled:", e); section.classList.add("v360--off"); }
  }
}

function start() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 11);
  const key = new THREE.DirectionalLight(0xfff0d0, 2.2);
  key.position.set(3, 4, 5);
  const back = new THREE.DirectionalLight(0xffe0a0, 1.2);
  back.position.set(-3, 2, -5);
  scene.add(key, back, new THREE.AmbientLight(0xffe6b0, 0.4));

  /* ---------- finishes ---------- */
  const FINISHES = {
    gold:   { color: 0xd9a743, metalness: 1, roughness: 0.22 },
    rose:   { color: 0xd89a86, metalness: 1, roughness: 0.25 },
    silver: { color: 0xd8dade, metalness: 1, roughness: 0.18 },
    black:  { color: 0x1b1b1d, metalness: 0.2, roughness: 0.35 },
    tort:   { color: 0x6b3a1c, metalness: 0.1, roughness: 0.3 },
  };
  const frameMat = new THREE.MeshStandardMaterial(FINISHES.gold);
  const hingeMat = new THREE.MeshStandardMaterial({ color: 0x8a6520, metalness: 1, roughness: 0.35 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xfff6e0, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.22,
    clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide, depthWrite: false,
  });
  const pad = new THREE.MeshStandardMaterial({ color: 0xf5efe0, roughness: 0.3, transparent: true, opacity: 0.75 });

  /* ---------- spectacles ---------- */
  const glasses = new THREE.Group();
  const lensW = 1.05, lensH = 0.82, gap = 0.3, cx = lensW + gap;
  const pts = [];
  for (let i = 0; i < 64; i++) {
    const t = (i / 64) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    pts.push(new THREE.Vector3(
      Math.sign(c) * Math.pow(Math.abs(c), 0.7) * lensW,
      Math.sign(s) * Math.pow(Math.abs(s), 0.8) * lensH * (s > 0 ? 1 : 0.92), 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  const rimGeo = new THREE.TubeGeometry(curve, 160, 0.08, 12, true);
  const lensGeo = new THREE.ShapeGeometry(new THREE.Shape(curve.getPoints(64).map((p) => new THREE.Vector2(p.x * 0.97, p.y * 0.97))), 24);

  for (const side of [-1, 1]) {
    const rim = new THREE.Mesh(rimGeo, frameMat); rim.position.x = side * cx;
    const lens = new THREE.Mesh(lensGeo, glass); lens.position.set(side * cx, 0, 0.01);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), pad);
    p.scale.set(0.6, 1.3, 0.6); p.position.set(side * (gap + 0.12), -0.3, -0.18);
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.22), hingeMat);
    hinge.position.set(side * (cx + lensW + 0.05), 0.42, -0.06);
    const arm = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * (cx + lensW + 0.12), 0.42, -0.1),
      new THREE.Vector3(side * (cx + lensW + 0.2), 0.42, -1.4),
      new THREE.Vector3(side * (cx + lensW + 0.22), 0.36, -2.6),
      new THREE.Vector3(side * (cx + lensW + 0.18), 0.0, -3.2),
      new THREE.Vector3(side * (cx + lensW + 0.12), -0.4, -3.35),
    ]);
    glasses.add(rim, lens, p, hinge, new THREE.Mesh(new THREE.TubeGeometry(arm, 60, 0.06, 10, false), frameMat));
  }
  const bridge = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-gap - 0.08, 0.38, 0), new THREE.Vector3(0, 0.58, 0.04), new THREE.Vector3(gap + 0.08, 0.38, 0)]);
  const brow = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-cx, lensH + 0.02, 0.02), new THREE.Vector3(0, lensH + 0.12, 0.05), new THREE.Vector3(cx, lensH + 0.02, 0.02)]);
  glasses.add(new THREE.Mesh(new THREE.TubeGeometry(bridge, 30, 0.06, 10, false), frameMat));
  glasses.add(new THREE.Mesh(new THREE.TubeGeometry(brow, 40, 0.045, 8, false), frameMat));
  glasses.position.z = 1.6; // turn around the middle of the frame, arms included

  const pivot = new THREE.Group();
  pivot.add(glasses);
  scene.add(pivot);

  // soft gold floor ring so the frame has a sense of place
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.26, 96),
    new THREE.MeshBasicMaterial({ color: 0xdcae52, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = -2.1;
  scene.add(ring);

  /* ---------- rotation state (quaternion = turns freely in every direction) ---------- */
  const q = new THREE.Quaternion();            // current orientation
  const target = new THREE.Quaternion();       // where an animation is heading
  let animating = false;
  let autoSpin = true;
  let vel = { x: 0, y: 0 };                    // drag inertia (radians per frame)
  let zoom = 11;
  const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0);

  function rotateBy(dx, dy) {
    // turn around the screen axes, so dragging always moves the frame the way the finger goes
    q.premultiply(new THREE.Quaternion().setFromAxisAngle(AY, dx));
    q.premultiply(new THREE.Quaternion().setFromAxisAngle(AX, dy));
  }
  function goTo(euler) { target.setFromEuler(euler); animating = true; vel = { x: 0, y: 0 }; }

  rotateBy(-0.6, 0.15);

  /* ---------- pointer drag + pinch ---------- */
  const el = renderer.domElement;
  el.style.touchAction = "none";
  const pointers = new Map();
  let last = null, pinch0 = 0, zoom0 = zoom;
  el.addEventListener("pointerdown", (e) => {
    el.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    last = { x: e.clientX, y: e.clientY };
    animating = false; setSpin(false);
    host.classList.add("is-drag");
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); zoom0 = zoom; }
  });
  el.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      zoom = THREE.MathUtils.clamp(zoom0 * pinch0 / (Math.hypot(a.x - b.x, a.y - b.y) || 1), 6, 18);
      return;
    }
    const k = 0.009;
    const dx = (e.clientX - last.x) * k, dy = (e.clientY - last.y) * k;
    rotateBy(dx, dy);
    vel = { x: dx, y: dy };
    last = { x: e.clientX, y: e.clientY };
    kick();
  });
  function up(e) { pointers.delete(e.pointerId); if (!pointers.size) host.classList.remove("is-drag"); last = pointers.size ? [...pointers.values()][0] : null; }
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  el.addEventListener("wheel", (e) => { e.preventDefault(); zoom = THREE.MathUtils.clamp(zoom + e.deltaY * 0.01, 6, 18); kick(); }, { passive: false });
  el.addEventListener("dblclick", () => goTo(new THREE.Euler(0.15, -0.6, 0)));

  /* ---------- buttons ---------- */
  let spinBtn = section.querySelector('[data-v="spin"]');
  function setSpin(on) { autoSpin = on; if (spinBtn) { spinBtn.setAttribute("aria-pressed", on); spinBtn.textContent = on ? "Pause spin" : "Auto spin"; } kick(); }
  section.addEventListener("click", (e) => {
    const b = e.target.closest("[data-v],[data-finish]");
    if (!b) return;
    const v = b.dataset.v;
    if (b.dataset.finish) {
      frameMat.setValues(FINISHES[b.dataset.finish]);
      section.querySelectorAll("[data-finish]").forEach((s) => s.setAttribute("aria-pressed", s === b));
      const name = section.querySelector("[data-finish-name]");
      if (name) name.textContent = b.getAttribute("aria-label");
    } else if (v === "spin") setSpin(!autoSpin);
    else if (v === "flip") { setSpin(false); rotateTarget(AX, Math.PI); }
    else if (v === "turn") { setSpin(false); rotateTarget(AY, Math.PI); }
    else if (v === "front") { setSpin(false); goTo(new THREE.Euler(0, 0, 0)); }
    else if (v === "side") { setSpin(false); goTo(new THREE.Euler(0, -Math.PI / 2, 0)); }
    else if (v === "back") { setSpin(false); goTo(new THREE.Euler(0, Math.PI, 0)); }
    else if (v === "top") { setSpin(false); goTo(new THREE.Euler(Math.PI / 2, 0, 0)); }
    else if (v === "reset") { zoom = 11; setSpin(true); goTo(new THREE.Euler(0.15, -0.6, 0)); }
    else if (v === "in") zoom = Math.max(6, zoom - 1.5);
    else if (v === "out") zoom = Math.min(18, zoom + 1.5);
    kick();
  });
  function rotateTarget(axis, ang) {
    target.copy(q).premultiply(new THREE.Quaternion().setFromAxisAngle(axis, ang));
    animating = true; vel = { x: 0, y: 0 };
  }

  /* ---------- size + loop ---------- */
  function resize() {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(host); else window.addEventListener("resize", resize);
  resize();

  let visible = true, running = false;
  if ("IntersectionObserver" in window) new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) kick(); }).observe(host);
  function frame() {
    if (!visible || document.hidden) { running = false; return; }
    if (animating) {
      q.slerp(target, 0.12);
      if (q.angleTo(target) < 0.002) { q.copy(target); animating = false; }
    } else if (!pointers.size) {
      if (Math.abs(vel.x) + Math.abs(vel.y) > 0.0004) { rotateBy(vel.x, vel.y); vel.x *= 0.94; vel.y *= 0.94; }
      else if (autoSpin) rotateBy(0.006, 0);
    }
    camera.position.z += (zoom - camera.position.z) * 0.15;
    pivot.quaternion.copy(q);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  function kick() { if (!running && visible) { running = true; requestAnimationFrame(frame); } }
  document.addEventListener("visibilitychange", kick);
  kick();
  host.classList.add("is-ready");
}
