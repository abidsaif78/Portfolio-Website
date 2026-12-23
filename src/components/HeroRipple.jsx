import { useEffect, useRef } from 'react';
import { WebGLRenderer, Scene, OrthographicCamera, PlaneGeometry, ShaderMaterial, Mesh, TextureLoader, Vector2 } from 'three';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
// Cover-fit the photo (same maths as object-fit: cover + object-position), then
// push pixels outward in rings around the pointer and split the colour channels slightly.
const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes, uImg, uObj, uMouse;
uniform float uTime, uAmp;
vec2 cover(vec2 px){
  float s = max(uRes.x / uImg.x, uRes.y / uImg.y);
  vec2 size = uImg * s;
  vec2 off = (uRes - size) * uObj;
  return (px - off) / size;
}
void main(){
  vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uRes;
  vec2 d = px - uMouse;
  float r = length(d);
  float ring = sin(r * 0.045 - uTime * 5.0) * exp(-r * 0.0075);
  vec2 push = normalize(d + 1e-4) * ring * uAmp * 26.0;
  vec2 ca = normalize(d + 1e-4) * uAmp * 3.5 * exp(-r * 0.006);
  float cr = texture2D(uTex, cover(px + push + ca)).r;
  float cg = texture2D(uTex, cover(px + push)).g;
  float cb = texture2D(uTex, cover(px + push - ca)).b;
  gl_FragColor = vec4(cr, cg, cb, 1.0);
}`;

// A canvas that sits over the hero photo and only draws while the pointer is disturbing it.
export default function HeroRipple({ src, posX, posY, look, hostRef, className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current, canvas = canvasRef.current;
    const ok = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px) and (prefers-reduced-motion: no-preference)').matches;
    if (!host || !canvas || !ok || !src) return;

    let renderer;
    try { renderer = new WebGLRenderer({ canvas, alpha: false, antialias: false, powerPreference: 'low-power' }); } catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    const scene = new Scene(), camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const u = { uTex: { value: null }, uRes: { value: new Vector2(1, 1) }, uImg: { value: new Vector2(1, 1) },
      uObj: { value: new Vector2(posX / 100, posY / 100) }, uMouse: { value: new Vector2(-9999, -9999) }, uTime: { value: 0 }, uAmp: { value: 0 } };
    const mesh = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u }));
    scene.add(mesh);

    let raf = 0, last = 0, target = { x: 0, y: 0 }, ready = false, dead = false;
    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      renderer.setSize(w, h, false);
      const pr = renderer.getPixelRatio();
      u.uRes.value.set(w * pr, h * pr);
    };
    const frame = (t) => {
      const dt = Math.min((t - last) / 1000, 0.05); last = t;
      u.uTime.value += dt;
      u.uAmp.value *= Math.pow(0.04, dt);            // ease the disturbance back to nothing
      const pr = renderer.getPixelRatio();
      u.uMouse.value.set(target.x * pr, target.y * pr);
      renderer.render(scene, camera);
      if (u.uAmp.value > 0.01) raf = requestAnimationFrame(frame);
      else { raf = 0; canvas.style.opacity = '0'; }
    };
    const move = (e) => {
      if (!ready) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) return;
      const v = Math.hypot(x - target.x, y - target.y);
      target = { x, y };
      u.uAmp.value = Math.min(1, u.uAmp.value + v * 0.012);
      canvas.style.opacity = '1';
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };

    new TextureLoader().load(src, (tex) => {
      if (dead) { tex.dispose(); return; }
      tex.flipY = false;
      u.uTex.value = tex; u.uImg.value.set(tex.image.width, tex.image.height);
      ready = true; resize();
    });
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    host.addEventListener('pointermove', move, { passive: true });
    return () => {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); host.removeEventListener('pointermove', move);
      u.uTex.value?.dispose(); mesh.geometry.dispose(); mesh.material.dispose(); renderer.dispose();
    };
  }, [src, posX, posY, hostRef]);

  return <canvas ref={canvasRef} className={`hero-ripple ${className}`} aria-hidden="true" style={look} />;
}
