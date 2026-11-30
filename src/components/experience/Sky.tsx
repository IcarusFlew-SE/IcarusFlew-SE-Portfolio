"use client";

// Tier 3 only: the roundel's sky as one shader (the site's single WebGL canvas, CLAUDE.md rule 4).
// Clouds drift and part as you scroll (store.clouds), the sun's glare leans toward the pointer.
// The CSS sky stays underneath and takes over if WebGL fails or the frame rate drops.
import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ShaderMaterial } from "three";
import { createPortal } from "react-dom";
import { useExperience } from "@/lib/experience";

const vertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 1.0); }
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

function Plane() {
  const osDark = useMemo(() => matchMedia("(prefers-color-scheme: dark)"), []);
  // A saved theme (data-theme) beats the OS, as in the CSS tokens.
  const isDark = () => {
    const t = document.documentElement.dataset.theme;
    return t ? t === "dark" : osDark.matches;
  };
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPart: { value: 0 },
      uDark: { value: 0 },
      uPointer: { value: [0.5, 0.5] },
    }),
    [],
  );
  // Uniforms are mutated through the material (a three.js object), not the memoised props.
  const mat = useRef<ShaderMaterial>(null);
  useFrame((_, dt) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    const s = useExperience.getState();
    u.uTime.value += dt;
    u.uPart.value += (s.clouds - u.uPart.value) * 0.12; // ease toward scroll
    u.uDark.value = isDark() ? 1 : 0;
    const p = u.uPointer.value;
    p[0] += (s.pointer.x - p[0]) * 0.05;
    p[1] += (s.pointer.y - p[1]) * 0.05;
  });
  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
      />
    </mesh>
  );
}

export default function Sky() {
  // Client-only component (next/dynamic, ssr: false), so the DOM exists on first render.
  const [host] = useState(() =>
    document.querySelector<HTMLElement>(".roundel .sky"),
  );
  const [visible, setVisible] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!host) return;
    // Paused while the roundel is off-screen: no frames drawn, no battery spent.
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(host);
    return () => {
      io.disconnect();
      document.documentElement.classList.remove("sky-gl");
    };
  }, [host]);

  if (!host || failed) return null;
  return createPortal(
    <div className="sky-canvas" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={visible ? "always" : "never"}
        gl={{ antialias: false, powerPreference: "low-power" }}
        onCreated={() => document.documentElement.classList.add("sky-gl")}
      >
        {/* Slow device: hand back to the CSS sky for good. */}
        <PerformanceMonitor
          onFallback={() => {
            document.documentElement.classList.remove("sky-gl");
            setFailed(true);
          }}
        >
          <Plane />
        </PerformanceMonitor>
      </Canvas>
    </div>,
    host,
  );
}
