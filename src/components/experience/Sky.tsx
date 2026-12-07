"use client";

// Tier 3 only: the roundel's sky as one shader (the site's single WebGL canvas, CLAUDE.md rule 4).
// Clouds drift and part as you scroll (store.clouds), the sun's glare leans toward the pointer.
// Raw WebGL, no library: one triangle that covers the canvas and one fragment shader.
// The CSS sky stays underneath and takes over if WebGL fails, the context is lost or the device is slow.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { isSoftwareRenderer, useExperience } from "@/lib/experience";

const vertex = /* glsl */ `
attribute vec2 aPos;
varying vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }
`;

// Palette = the --sky-1/--sky-2 tokens (light and dark), gold = --band's sun.
const fragment = /* glsl */ `
precision mediump float;
uniform float uTime, uPart, uDark;
uniform vec2 uPointer;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
  return v;
}
void main() {
  vec2 uv = vUv;
  vec3 s1 = mix(vec3(0.875, 0.902, 0.910), vec3(0.165, 0.114, 0.078), uDark);
  vec3 s2 = mix(vec3(0.722, 0.780, 0.812), vec3(0.075, 0.043, 0.027), uDark);
  vec2 sun = vec2(0.72, 0.78) + (uPointer - 0.5) * vec2(0.08, -0.08);
  float d = distance(uv, sun);
  vec3 col = mix(s2, s1, smoothstep(1.0, 0.0, d));
  col += vec3(0.894, 0.714, 0.361) * smoothstep(0.4, 0.0, d) * 0.5;
  col = mix(col, vec3(1.0, 0.95, 0.81), smoothstep(0.09, 0.03, d));

  // Clouds bank at the sides and bottom; parting pushes the bank outward.
  float side = abs(uv.x - 0.5) * 2.0;
  float bank = max(side, 1.0 - uv.y * 1.7);
  float c = fbm(uv * 3.2 + vec2(uTime * 0.025, uTime * 0.008));
  float edge = 0.45 + uPart * 0.55;
  float amount = smoothstep(edge, edge + 0.35, bank + (c - 0.5) * 0.6);
  vec3 cloud = mix(vec3(0.98, 0.96, 0.93), vec3(0.34, 0.28, 0.23), uDark) * (0.82 + 0.25 * c);
  col = mix(col, cloud, amount * 0.94);
  gl_FragColor = vec4(col, 1.0);
}
`;

const SLOW_FRAME_S = 1 / 40; // average over the first frames above this = hand back to the CSS sky
const SAMPLE_FRAMES = 90;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) throw new Error("shader");
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
    throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
  return sh;
}

// Draws the sky into `canvas` while `host` is on screen, until the returned stop() runs.
// Any failure (no WebGL, shader error, lost context, slow frames) stops it and calls onFail.
function startSky(
  canvas: HTMLCanvasElement,
  host: HTMLElement,
  onFail: () => void,
): () => void {
  const html = document.documentElement;
  const gl = canvas.getContext("webgl", {
    antialias: false,
    alpha: false,
    powerPreference: "low-power",
  });
  const info = gl?.getExtension("WEBGL_debug_renderer_info");
  if (
    !gl ||
    isSoftwareRenderer(
      String(
        gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
      ),
    )
  ) {
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    onFail();
    return () => {};
  }
  let prog: WebGLProgram;
  try {
    const p = gl.createProgram();
    if (!p) throw new Error("program");
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vertex));
    gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link");
    prog = p;
  } catch {
    onFail();
    return () => {};
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]), // one triangle covers the whole canvas
    gl.STATIC_DRAW,
  );
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  const uTime = gl.getUniformLocation(prog, "uTime");
  const uPart = gl.getUniformLocation(prog, "uPart");
  const uDark = gl.getUniformLocation(prog, "uDark");
  const uPointer = gl.getUniformLocation(prog, "uPointer");

  // A saved theme (data-theme) beats the OS, as in the CSS tokens.
  const osDark = matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => {
    const t = html.dataset.theme;
    return t ? t === "dark" : osDark.matches;
  };

  // Drawing buffer follows the element's size; device pixel ratio capped at 1.5.
  const resize = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(canvas.clientWidth * d));
    const h = Math.max(1, Math.round(canvas.clientHeight * d));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  let raf = 0;
  let last = 0;
  let time = 0;
  let part = 0;
  const ptr = [0.5, 0.5];
  let frames = 0;
  let spent = 0;
  let stopped = false;

  const draw = (t: number) => {
    raf = 0;
    const dt = last ? Math.min((t - last) / 1000, 0.1) : 0;
    last = t;
    if (dt && frames < SAMPLE_FRAMES) {
      frames++;
      spent += dt;
      if (frames === SAMPLE_FRAMES && spent / frames > SLOW_FRAME_S) {
        stop();
        onFail();
        return;
      }
    }
    const s = useExperience.getState();
    time += dt;
    part += (s.clouds - part) * 0.12; // ease toward scroll
    ptr[0] += (s.pointer.x - ptr[0]) * 0.05;
    ptr[1] += (s.pointer.y - ptr[1]) * 0.05;
    gl.uniform1f(uTime, time);
    gl.uniform1f(uPart, part);
    gl.uniform1f(uDark, isDark() ? 1 : 0);
    gl.uniform2f(uPointer, ptr[0], ptr[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    html.classList.add("sky-gl"); // the CSS sun and clouds hide only once a frame is drawn
    raf = requestAnimationFrame(draw);
  };

  // Paused while the roundel is off-screen: no frames drawn, no battery spent.
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !raf && !stopped) {
      last = 0;
      raf = requestAnimationFrame(draw);
    } else if (!e.isIntersecting && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });
  io.observe(host);

  const lost = () => {
    stop();
    onFail();
  };
  canvas.addEventListener("webglcontextlost", lost);

  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    canvas.removeEventListener("webglcontextlost", lost);
    html.classList.remove("sky-gl");
  }
  return stop;
}

export default function Sky() {
  // Client-only component (next/dynamic, ssr: false), so the DOM exists on first render.
  const [host] = useState(() =>
    document.querySelector<HTMLElement>(".roundel .sky"),
  );
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [engaged, setEngaged] = useState(false);

  // The GL context is made on the first scroll, pointer move, touch or key, never during load:
  // context creation can block the main thread (seconds on software GL). The CSS sky shows until then.
  useEffect(() => {
    const events = ["scroll", "pointermove", "touchstart", "keydown"] as const;
    const go = () => setEngaged(true);
    for (const e of events)
      addEventListener(e, go, { once: true, passive: true });
    return () => {
      for (const e of events) removeEventListener(e, go);
    };
  }, []);

  useEffect(() => {
    if (!canvas || !host) return;
    return startSky(canvas, host, () => setFailed(true));
  }, [canvas, host]);

  if (!host || failed || !engaged) return null;
  return createPortal(
    <div className="sky-canvas" aria-hidden="true">
      <canvas ref={setCanvas} />
    </div>,
    host,
  );
}
