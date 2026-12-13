'use client';

/**
 * The home page's 3D hub: a glowing core with the tools orbiting on three
 * rings (learn / make / everyday). Hover a planet to stop its ring and see
 * its name; click to open the tool.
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
  life: { radius: 4.35, tilt: [0.85, 0.1, 0.12], speed: 0.07 },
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
      <ambientLight intensity={dark ? 0.5 : 0.85} />
      <pointLight position={[0, 0, 0]} intensity={dark ? 18 : 10} color={brand} distance={9} />
      <directionalLight position={[5, 8, 6]} intensity={dark ? 0.8 : 1.2} />
      <Scene brand={brand} dark={dark} reduce={reduce} />
    </Canvas>
  );
}

function Scene({ brand, dark, reduce }: { brand: string; dark: boolean; reduce: boolean }) {
  const root = useRef<THREE.Group>(null);
  const { size } = useThree();
  const scale = size.width < 520 ? 0.55 : size.width < 900 ? 0.78 : 1;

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
  const shell = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Mesh>(null);
  useFrame(({ clock }, dt) => {
    if (reduce) return;
    if (shell.current) {
      shell.current.rotation.y += dt * 0.25;
      shell.current.rotation.x += dt * 0.08;
    }
    if (inner.current) inner.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 1.6) * 0.04);
  });
  return (
    <group>
      <mesh ref={inner}>
        <sphereGeometry args={[0.72, 48, 48]} />
        <meshStandardMaterial color={brand} emissive={brand} emissiveIntensity={0.9} roughness={0.35} />
      </mesh>
      <mesh ref={shell}>
        <icosahedronGeometry args={[1.12, 1]} />
        <meshStandardMaterial color={brand} wireframe transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

function Ring({ group, tools, dark, reduce }: { group: ToolGroup; tools: ToolEntry[]; dark: boolean; reduce: boolean }) {
  const spin = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const cfg = RINGS[group];
  const ringGeo = useMemo(() => new THREE.TorusGeometry(cfg.radius, 0.008, 8, 160), [cfg.radius]);

  useFrame((_, dt) => {
    if (spin.current && !hovered && !reduce) spin.current.rotation.z += dt * cfg.speed;
  });

  return (
    <group rotation={cfg.tilt}>
      <mesh geometry={ringGeo}>
        <meshBasicMaterial color={dark ? '#ffffff' : '#1d1a16'} transparent opacity={dark ? 0.22 : 0.18} />
      </mesh>
      <group ref={spin}>
        {tools.map((t, i) => {
          const a = (i / tools.length) * Math.PI * 2 + (group === 'make' ? 0.5 : group === 'life' ? 1.1 : 0);
          return (
            <Planet
              key={t.id}
              tool={t}
              position={[Math.cos(a) * cfg.radius, Math.sin(a) * cfg.radius, 0]}
              tilt={cfg.tilt}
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
  hovered,
  onHover,
}: {
  tool: ToolEntry;
  position: [number, number, number];
  tilt: [number, number, number];
  hovered: boolean;
  onHover: (on: boolean) => void;
}) {
  const router = useRouter();
  const mesh = useRef<THREE.Mesh>(null);
  const Icon = tool.icon;
  // mount the icon overlay one tick later: drei <Html> created during the very
  // first canvas render can come up empty
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 0);
    return () => clearTimeout(t);
  }, []);

  useFrame((_, dt) => {
    const m = mesh.current;
    if (!m) return;
    const target = hovered ? 1.35 : 1;
    m.scale.setScalar(THREE.MathUtils.lerp(m.scale.x, target, Math.min(1, dt * 10)));
    m.rotation.y += dt * 0.6;
  });

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  return (
    <group position={position}>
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
        <sphereGeometry args={[0.42, 40, 40]} />
        <meshStandardMaterial color={tool.color} emissive={tool.color} emissiveIntensity={hovered ? 0.75 : 0.3} roughness={0.3} metalness={0.15} />
      </mesh>
      {/* the icon follows the planet; the name shows on hover */}
      {ready && (
        <Html center distanceFactor={10} zIndexRange={[20, 10]} style={{ pointerEvents: 'none' }}>
          <div className="flex select-none flex-col items-center gap-1.5">
            <Icon className="h-[18px] w-[18px] text-white drop-shadow" aria-hidden />
          </div>
        </Html>
      )}
      {hovered && (
        <Html position={[0, -0.8, 0]} center distanceFactor={9} zIndexRange={[30, 20]} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap bg-ink px-3 py-1.5 text-center text-paper shadow-lg">
            <div className="text-[13px] font-semibold">{tool.title}</div>
            <div className="text-[10px] opacity-70">{tool.description}</div>
          </div>
        </Html>
      )}
    </group>
  );
}
