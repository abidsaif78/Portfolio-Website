import { useEffect, useRef } from 'react';
import { WebGLRenderer, Scene, OrthographicCamera, PlaneGeometry, ShaderMaterial, Mesh, TextureLoader, Vector2 } from 'three';

const VERT = 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }';
// 2.5D parallax: every pixel slides by an amount set by its depth, so the head and shoulders
// move more than the background when the pointer moves. Zoom grows with the tilt to hide edges.
const FRAG = `
precision highp float;
uniform sampler2D uTex, uDepth;
uniform vec2 uRes, uImg, uObj, uTilt;
uniform float uAmp;
vec2 cover(vec2 px){
  float s = max(uRes.x / uImg.x, uRes.y / uImg.y);
  vec2 size = uImg * s;
  vec2 off = (uRes - size) * uObj;
  return (px - off) / size;
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 uv = cover(px);
  vec2 c = vec2(0.5);
  uv = c + (uv - c) / (1.0 + 0.05 * uAmp);
  // Soft depth (5 taps) so object edges don't tear, and a capped range so foreground
  // objects can't fly far enough to smear the picture.
  vec2 o = vec2(0.012, 0.012 * uRes.x / uRes.y);
  float depth = (texture2D(uDepth, uv).r * 2.0
    + texture2D(uDepth, uv + vec2(o.x, 0.0)).r + texture2D(uDepth, uv - vec2(o.x, 0.0)).r
    + texture2D(uDepth, uv + vec2(0.0, o.y)).r + texture2D(uDepth, uv - vec2(0.0, o.y)).r) / 6.0;
  depth = clamp(depth, 0.05, 0.6);
  vec2 shift = uTilt * (depth - 0.26) * 0.032;
  vec2 p = clamp(uv - shift, 0.002, 0.998);
  gl_FragColor = vec4(texture2D(uTex, p).rgb, 1.0);
}`;

// Draws only while the pointer is over the hero; otherwise the plain <img> underneath shows.
export default function HeroDepth({ src, depthSrc, posX, posY, look, hostRef, className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current, canvas = canvasRef.current;
    const ok = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px) and (prefers-reduced-motion: no-preference)').matches;
    if (!host || !canvas || !ok) return;

    let renderer;
    try { renderer = new WebGLRenderer({ canvas, alpha: false, antialias: false, powerPreference: 'low-power' }); } catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    const scene = new Scene(), camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const u = { uTex: { value: null }, uDepth: { value: null }, uRes: { value: new Vector2(1, 1) }, uImg: { value: new Vector2(1, 1) },
      uObj: { value: new Vector2(posX / 100, posY / 100) }, uTilt: { value: new Vector2() }, uAmp: { value: 0 } };
    const mesh = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u }));
    scene.add(mesh);

    const target = new Vector2(), cur = new Vector2();
    let raf = 0, inside = false, loaded = 0, dead = false;
    const resize = () => {
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      const pr = renderer.getPixelRatio();
      u.uRes.value.set(canvas.clientWidth * pr, canvas.clientHeight * pr);
    };
    const frame = () => {
      cur.lerp(target, 0.07);
      u.uTilt.value.copy(cur);
      u.uAmp.value += ((inside ? 1 : 0) - u.uAmp.value) * 0.07;
      renderer.render(scene, camera);
      if (inside || u.uAmp.value > 0.01 || cur.length() > 0.01) raf = requestAnimationFrame(frame);
      else { raf = 0; canvas.style.opacity = '0'; }
    };
    const start = () => { canvas.style.opacity = '1'; if (!raf) raf = requestAnimationFrame(frame); };
    const move = (e) => {
      if (loaded < 2) return;
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
      if (inside) { target.set((x - 0.5) * 2, (y - 0.5) * 2); start(); }
    };
    const leave = () => { inside = false; target.set(0, 0); };

    const loader = new TextureLoader();
    const got = (key) => (tex) => {
      if (dead) { tex.dispose(); return; }
      tex.flipY = false;
      u[key].value = tex;
      if (key === 'uTex') u.uImg.value.set(tex.image.width, tex.image.height);
      loaded += 1; resize();
    };
    loader.load(src, got('uTex'));
    loader.load(depthSrc, got('uDepth'));
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    host.addEventListener('pointermove', move, { passive: true });
    host.addEventListener('pointerleave', leave);
    return () => {
      dead = true; cancelAnimationFrame(raf); ro.disconnect();
      host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave);
      u.uTex.value?.dispose(); u.uDepth.value?.dispose(); mesh.geometry.dispose(); mesh.material.dispose(); renderer.dispose();
    };
  }, [src, depthSrc, posX, posY, hostRef]);

  return <canvas ref={canvasRef} className={`hero-ripple ${className}`} aria-hidden="true" style={look} />;
}
