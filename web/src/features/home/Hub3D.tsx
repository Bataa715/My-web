'use client';

/**
 * The home page's 3D hub: a glowing core with the tools orbiting on three
 * rings. Hover a planet to ease its ring to a stop; click to open the tool.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { TOOL_GROUPS, TOOLS, type ToolEntry, type ToolGroup } from '@/lib/tools';

const RINGS: Record<ToolGroup, { radius: number; tilt: [number, number, number]; speed: number }> = {
  learn: { radius: 2.3, tilt: [0.55, 0.15, 0.25], speed: 0.16 },
  make: { radius: 3.35, tilt: [0.7, -0.2, -0.3], speed: -0.11 },
};

function useBrand() {
  const [c, setC] = useState('#c41212');
  useEffect(() => {
    const read = () => {
      const v = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim();
      if (v) setC(v);
    };
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
    return () => obs.disconnect();
  }, []);
  return c;
}

export default function Hub3D({ dark }: { dark: boolean }) {
  const brand = useBrand();
  const [reduce, setReduce] = useState(false);
  useEffect(() => setReduce(window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);

  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 1.6, 10.5], fov: 42 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={dark ? 0.38 : 0.6} />
      <pointLight position={[0, 0, 0]} intensity={dark ? 30 : 18} color={'#fff4e6'} distance={14} decay={1.4} />
      <directionalLight position={[5, 8, 6]} intensity={dark ? 0.35 : 0.8} />
      <Scene brand={brand} dark={dark} reduce={reduce} />
    </Canvas>
  );
}

function Scene({ brand, dark, reduce }: { brand: string; dark: boolean; reduce: boolean }) {
  const root = useRef<THREE.Group>(null);
  const { size } = useThree();
  const scale = size.width < 380 ? 0.62 : size.width < 700 ? 0.9 : 1.05;

  // gentle parallax towards the pointer
  useFrame(({ pointer, camera }, dt) => {
    if (reduce) return;
    camera.position.x += (pointer.x * 1.2 - camera.position.x) * Math.min(1, dt * 2);
    camera.position.y += (1.6 + pointer.y * 0.8 - camera.position.y) * Math.min(1, dt * 2);
    camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={root} scale={scale}>
      <Core brand={brand} reduce={reduce} />
      {TOOL_GROUPS.map(g => (
        <Ring key={g.id} group={g.id} tools={TOOLS.filter(t => t.group === g.id)} dark={dark} reduce={reduce} />
      ))}
      <Sparkles count={70} scale={[12, 7, 8]} size={2.2} speed={reduce ? 0 : 0.25} opacity={dark ? 0.7 : 0.45} color={dark ? '#ffffff' : brand} />
    </group>
  );
}

function Core({ brand, reduce }: { brand: string; reduce: boolean }) {
  const sun = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Sprite>(null);
  const tex = useMemo(() => planetTexture(brand, 'sun', 7), [brand]);
  const glow = useMemo(() => glowTexture(brand), [brand]);
  useFrame(({ clock }, dt) => {
    if (reduce) return;
    if (sun.current) sun.current.rotation.y += dt * 0.05;
    if (halo.current) halo.current.scale.setScalar(4.2 + Math.sin(clock.elapsedTime * 0.9) * 0.15);
  });
  return (
    <group>
      <sprite ref={halo} scale={4.2}>
        <spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.9} />
      </sprite>
      <mesh ref={sun}>
        <sphereGeometry args={[0.85, 64, 64]} />
        <meshBasicMaterial map={tex} />
      </mesh>
      <Atmosphere radius={0.85} color={brand} strength={1.4} />
    </group>
  );
}

/* ---------- procedural planet look (no image assets) ---------- */

function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Equirectangular texture: banded gas giant, cratered rock or a boiling sun. */
function planetTexture(color: string, kind: 'gas' | 'rock' | 'sun', seed: number) {
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const rand = rng(seed);
  const base = new THREE.Color(color);
  const shade = (k: number) => {
    const col = base.clone();
    if (k > 0) col.lerp(new THREE.Color('#ffffff'), k);
    else col.lerp(new THREE.Color('#000000'), -k);
    return `#${col.getHexString()}`;
  };
  g.fillStyle = shade(0);
  g.fillRect(0, 0, W, H);
  if (kind === 'gas' || kind === 'sun') {
    // soft horizontal bands with wavy edges
    const bands = kind === 'sun' ? 40 : 14 + Math.floor(rand() * 10);
    for (let i = 0; i < bands; i++) {
      const y = rand() * H;
      const h = 4 + rand() * (kind === 'sun' ? 10 : 26);
      const k = (rand() - 0.5) * (kind === 'sun' ? 0.7 : 0.55);
      g.fillStyle = shade(k);
      g.globalAlpha = 0.35 + rand() * 0.4;
      g.beginPath();
      const amp = 2 + rand() * 5;
      const f = 1 + Math.floor(rand() * 4);
      const ph = rand() * 6.28;
      g.moveTo(0, y);
      for (let x = 0; x <= W; x += 8) g.lineTo(x, y + Math.sin((x / W) * 6.28 * f + ph) * amp);
      for (let x = W; x >= 0; x -= 8) g.lineTo(x, y + h + Math.sin((x / W) * 6.28 * f + ph + 1) * amp);
      g.closePath();
      g.fill();
    }
    if (kind === 'gas' && rand() > 0.4) {
      // a storm spot
      const x = rand() * W;
      const y = H * (0.3 + rand() * 0.4);
      g.globalAlpha = 0.55;
      g.fillStyle = shade(-0.35);
      g.beginPath();
      g.ellipse(x, y, 18 + rand() * 14, 7 + rand() * 5, 0, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    // mottled rock with craters
    for (let i = 0; i < 900; i++) {
      g.globalAlpha = 0.08 + rand() * 0.12;
      g.fillStyle = shade((rand() - 0.5) * 0.6);
      g.beginPath();
      g.arc(rand() * W, rand() * H, 2 + rand() * 18, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 26; i++) {
      const x = rand() * W;
      const y = rand() * H;
      const r = 2 + rand() * 8;
      g.globalAlpha = 0.35;
      g.fillStyle = shade(-0.35);
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = 0.25;
      g.strokeStyle = shade(0.35);
      g.beginPath();
      g.arc(x - 0.6, y - 0.6, r, Math.PI * 0.9, Math.PI * 1.7);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function glowTexture(color: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  const col = new THREE.Color(color);
  const rgb = `${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)}`;
  grd.addColorStop(0, `rgba(${rgb},0.9)`);
  grd.addColorStop(0.25, `rgba(${rgb},0.35)`);
  grd.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Thin glowing rim around a sphere (fresnel on the back faces). */
function Atmosphere({ radius, color, strength = 1 }: { radius: number; color: string; strength?: number }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { c: { value: new THREE.Color(color) }, s: { value: strength } },
        vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform vec3 c; uniform float s; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.0); gl_FragColor = vec4(c, f * s); }',
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [color, strength]
  );
  return (
    <mesh scale={1.22} material={mat}>
      <sphereGeometry args={[radius, 48, 48]} />
    </mesh>
  );
}

function Ring({ group, tools, dark, reduce }: { group: ToolGroup; tools: ToolEntry[]; dark: boolean; reduce: boolean }) {
  const spin = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const cfg = RINGS[group];
  const ringGeo = useMemo(() => new THREE.TorusGeometry(cfg.radius, 0.008, 8, 160), [cfg.radius]);

  const speed = useRef(cfg.speed);
  useFrame((_, dt) => {
    if (!spin.current || reduce) return;
    // ease the orbit down on hover and back up after, instead of a hard stop
    speed.current = THREE.MathUtils.lerp(speed.current, hovered ? 0 : cfg.speed, Math.min(1, dt * 3));
    spin.current.rotation.z += dt * speed.current;
  });

  return (
    <group rotation={cfg.tilt}>
      <mesh geometry={ringGeo}>
        <meshBasicMaterial color={dark ? '#ffffff' : '#1d1a16'} transparent opacity={dark ? 0.22 : 0.18} />
      </mesh>
      <group ref={spin}>
        {tools.map((t, i) => {
          const a = (i / tools.length) * Math.PI * 2 + (group === 'make' ? 0.5 : 0);
          return (
            <Planet
              key={t.id}
              tool={t}
              position={[Math.cos(a) * cfg.radius, Math.sin(a) * cfg.radius, 0]}
              tilt={cfg.tilt}
              index={i}
              spin={spin}
              hovered={hovered === t.id}
              onHover={on => setHovered(h => (on ? t.id : h === t.id ? null : h))}
            />
          );
        })}
      </group>
    </group>
  );
}

function Planet({
  tool,
  position,
  index,
  spin,
  hovered,
  onHover,
}: {
  tool: ToolEntry;
  position: [number, number, number];
  tilt: [number, number, number];
  index: number;
  spin: React.RefObject<THREE.Group | null>;
  hovered: boolean;
  onHover: (on: boolean) => void;
}) {
  const router = useRouter();
  const body = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const Icon = tool.icon;
  const seed = hash(tool.id);
  const kind: 'gas' | 'rock' = seed % 2 ? 'gas' : 'rock';
  const ringed = index % 3 === 1;
  const size = 0.46 + (seed % 5) * 0.035;
  const tex = useMemo(() => planetTexture(tool.color, kind, seed), [tool.color, kind, seed]);
  const ringTex = useMemo(() => (ringed ? planetTexture(tool.color, 'gas', seed + 3) : null), [ringed, tool.color, seed]);
  // mount the icon overlay one tick later: drei <Html> created during the very
  // first canvas render can come up empty
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 0);
    return () => clearTimeout(t);
  }, []);

  useFrame((_, dt) => {
    const b = body.current;
    if (b) {
      b.scale.setScalar(THREE.MathUtils.damp(b.scale.x, hovered ? 1.28 : 1, 6, dt));
      // keep the planet upright while its ring turns, so poles and rings stay put
      if (spin.current) b.rotation.z = -spin.current.rotation.z;
    }
    if (mesh.current) mesh.current.rotation.y += dt * (hovered ? 0.9 : 0.35);
  });

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  return (
    <group position={position}>
      <group ref={body}>
        <group rotation={[-Math.PI / 2 + 0.35, 0, 0.25]}>
          <mesh
            ref={mesh}
            onPointerOver={e => {
              e.stopPropagation();
              onHover(true);
            }}
            onPointerOut={() => onHover(false)}
            onClick={e => {
              e.stopPropagation();
              router.push(tool.href);
            }}
          >
            <sphereGeometry args={[size, 48, 48]} />
            <meshStandardMaterial map={tex} roughness={kind === 'rock' ? 0.95 : 0.6} metalness={0} emissive={tool.color} emissiveIntensity={hovered ? 0.35 : 0.08} />
          </mesh>
          {ringTex && (
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[size * 1.35, size * 2.05, 64]} />
              <meshStandardMaterial map={ringTex} side={THREE.DoubleSide} transparent opacity={0.7} roughness={1} />
            </mesh>
          )}
        </group>
        <Atmosphere radius={size} color={tool.color} strength={hovered ? 1.6 : 0.9} />
        {/* a small glass badge with the tool's icon floats above the planet */}
        {ready && (
          <Html position={[0, size + 0.32, 0]} center distanceFactor={10} zIndexRange={[20, 10]} style={{ pointerEvents: 'none' }}>
            <div
              className="grid h-7 w-7 select-none place-items-center rounded-full border border-white/25 bg-black/45 text-white shadow-lg backdrop-blur-sm transition-transform duration-300"
              style={{ transform: hovered ? 'scale(1.2)' : 'scale(1)', boxShadow: hovered ? `0 0 16px ${tool.color}` : undefined }}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden />
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
