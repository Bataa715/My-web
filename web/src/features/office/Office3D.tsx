'use client';

/**
 * The 3D office: a small open-plan floor with the CEO's glass room, the
 * manager's and worker's desks, a meeting table with the task board and a
 * coffee corner. Each AI employee walks to where their current activity
 * happens, sits and types while working, and talks in speech bubbles.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Html, OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { Activity, AgentId, CompanyState } from '@/lib/company/model';

type V3 = [number, number, number];

/** Where each agent goes for each activity (x, z on the floor) and which way they face. */
const SPOTS: Record<AgentId, Record<'desk' | 'meeting' | 'coffee' | 'visit', { p: [number, number]; face: number }>> = {
  manager: {
    desk: { p: [-2.2, 0.55], face: Math.PI },
    meeting: { p: [0.2, 2.9], face: Math.PI / 2 },
    coffee: { p: [4.6, -3.0], face: 0 },
    visit: { p: [-2.2, 0.55], face: Math.PI },
  },
  worker: {
    desk: { p: [2.4, 0.55], face: Math.PI },
    meeting: { p: [1.8, 2.9], face: -Math.PI / 2 },
    coffee: { p: [5.3, -2.6], face: -0.6 },
    // stands at the manager's desk to hand in work
    visit: { p: [-2.2, -0.75], face: 0 },
  },
};

function spotFor(agent: AgentId, activity: Activity, local: 'coffee' | null) {
  if (local === 'coffee') return { ...SPOTS[agent].coffee, sit: false };
  if (activity === 'meeting') return agent === 'worker' ? { ...SPOTS.worker.visit, sit: false } : { ...SPOTS.manager.desk, sit: true };
  if (activity === 'coffee') return { ...SPOTS[agent].coffee, sit: false };
  return { ...SPOTS[agent].desk, sit: true };
}

// =====================================================================================

export default function Office3D({ state, busy }: { state: CompanyState; busy: AgentId | null }) {
  const hour = new Date().getHours();
  const night = hour < 7 || hour >= 19;
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [9, 9.5, 11], fov: 38 }} gl={{ antialias: true }}>
      <color attach="background" args={[night ? '#141b2e' : '#dfe7ef']} />
      <fog attach="fog" args={[night ? '#141b2e' : '#dfe7ef', 22, 40]} />
      <ambientLight intensity={night ? 0.35 : 0.7} />
      <directionalLight
        position={[6, 12, 5]}
        intensity={night ? 0.5 : 1.25}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <hemisphereLight args={['#ffffff', '#b9a58c', night ? 0.2 : 0.45]} />

      <Floor night={night} />
      <CeoRoom name={state.company.ceoName} night={night} />
      <Desk position={[-2.2, 0, 0]} color={state.agents.manager.color} glow={busy === 'manager'} label={state.agents.manager.title.split(' · ')[0]} />
      <Desk position={[2.4, 0, 0]} color={state.agents.worker.color} glow={busy === 'worker'} label={state.agents.worker.title.split(' · ')[0]} />
      <MeetingArea state={state} />
      <CoffeeCorner />
      <Plant position={[-6.2, 0, 4.6]} />
      <Plant position={[6.3, 0, 4.4]} scale={1.2} />
      <Plant position={[-0.3, 0, -4.6]} scale={0.9} />

      <Person agent={state.agents.manager} busy={busy === 'manager'} />
      <Person agent={state.agents.worker} busy={busy === 'worker'} />

      <ContactShadows position={[0, 0.01, 0]} opacity={0.35} scale={20} blur={2.4} far={4} />
      <OrbitControls
        target={[0, 0.6, 0.6]}
        enablePan={false}
        minDistance={8}
        maxDistance={22}
        minPolarAngle={0.35}
        maxPolarAngle={1.15}
      />
    </Canvas>
  );
}

// =====================================================================================
// Room

function Floor({ night }: { night: boolean }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[15, 11]} />
        <meshStandardMaterial color="#cdb48f" roughness={0.85} />
      </mesh>
      {/* rug under the meeting table */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1, 0.005, 2.9]} receiveShadow>
        <planeGeometry args={[4.4, 2.8]} />
        <meshStandardMaterial color="#5b6b8c" roughness={1} />
      </mesh>
      {/* back wall with windows */}
      <mesh position={[0, 1.6, -5.5]} receiveShadow>
        <boxGeometry args={[15, 3.2, 0.2]} />
        <meshStandardMaterial color="#f3efe8" />
      </mesh>
      {[-1.5, 1.8, 5.1].map(x => (
        <mesh key={x} position={[x, 1.75, -5.38]}>
          <planeGeometry args={[2.4, 1.5]} />
          <meshStandardMaterial color={night ? '#22305a' : '#9fd0f0'} emissive={night ? '#1a2550' : '#cfe9ff'} emissiveIntensity={night ? 0.6 : 0.5} />
        </mesh>
      ))}
      {/* left wall */}
      <mesh position={[-7.5, 1.6, 0]} receiveShadow>
        <boxGeometry args={[0.2, 3.2, 11]} />
        <meshStandardMaterial color="#ebe5dc" />
      </mesh>
      {/* company sign */}
      <Html position={[1.8, 2.85, -5.35]} transform distanceFactor={6} occlude={false} zIndexRange={[10, 0]}>
        <div className="pointer-events-none select-none whitespace-nowrap rounded-md bg-[#1d2433] px-4 py-1.5 text-[13px] font-black uppercase tracking-[0.2em] text-white shadow">
          MyWord AI Office
        </div>
      </Html>
    </group>
  );
}

function CeoRoom({ name, night }: { name: string; night: boolean }) {
  return (
    <group position={[-5.2, 0, -3.4]}>
      {/* glass walls */}
      {[
        { p: [1.6, 1.1, 0] as V3, s: [0.05, 2.2, 3.8] as V3 },
        { p: [-0.05, 1.1, 1.9] as V3, s: [3.3, 2.2, 0.05] as V3 },
      ].map((w, i) => (
        <mesh key={i} position={w.p}>
          <boxGeometry args={w.s} />
          <meshPhysicalMaterial color="#cfe6f5" transparent opacity={0.28} roughness={0.05} />
        </mesh>
      ))}
      {/* desk + empty big chair: the CEO is you */}
      <RoundedBox args={[1.9, 0.08, 0.9]} radius={0.03} position={[0, 0.78, -0.4]} castShadow>
        <meshStandardMaterial color="#3d2b1f" roughness={0.5} />
      </RoundedBox>
      {[-0.85, 0.85].map(x => (
        <mesh key={x} position={[x, 0.39, -0.4]} castShadow>
          <boxGeometry args={[0.08, 0.78, 0.8]} />
          <meshStandardMaterial color="#2b1f16" />
        </mesh>
      ))}
      <mesh position={[0, 0.95, -0.55]} castShadow>
        <boxGeometry args={[0.6, 0.38, 0.03]} />
        <meshStandardMaterial color="#111" emissive={night ? '#3b5bdb' : '#1c2a50'} emissiveIntensity={0.4} />
      </mesh>
      <group position={[0, 0, 0.35]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[0.62, 0.1, 0.6]} />
          <meshStandardMaterial color="#7a1f2b" />
        </mesh>
        <mesh position={[0, 0.95, 0.28]} castShadow>
          <boxGeometry args={[0.62, 0.85, 0.1]} />
          <meshStandardMaterial color="#7a1f2b" />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.5]} />
          <meshStandardMaterial color="#444" />
        </mesh>
      </group>
      <Html position={[0, 2.35, 1.9]} center distanceFactor={9} zIndexRange={[10, 0]}>
        <div className="pointer-events-none select-none whitespace-nowrap rounded-full bg-[#7a1f2b] px-3 py-1 text-[11px] font-bold text-white shadow">
          👑 Захирал · {name}
        </div>
      </Html>
    </group>
  );
}

function Desk({ position, color, glow, label }: { position: V3; color: string; glow: boolean; label: string }) {
  const screen = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (screen.current) screen.current.emissiveIntensity = glow ? 0.9 + Math.sin(clock.elapsedTime * 14) * 0.25 : 0.35;
  });
  return (
    <group position={position}>
      <RoundedBox args={[1.6, 0.07, 0.8]} radius={0.02} position={[0, 0.76, -0.05]} castShadow receiveShadow>
        <meshStandardMaterial color="#f5f1ea" roughness={0.6} />
      </RoundedBox>
      {[-0.72, 0.72].map(x => (
        <mesh key={x} position={[x, 0.38, -0.05]} castShadow>
          <boxGeometry args={[0.06, 0.76, 0.7]} />
          <meshStandardMaterial color="#9aa3ad" />
        </mesh>
      ))}
      {/* monitor */}
      <mesh position={[0, 1.12, -0.3]} castShadow>
        <boxGeometry args={[0.78, 0.48, 0.04]} />
        <meshStandardMaterial color="#1b1f27" />
      </mesh>
      <mesh position={[0, 1.12, -0.277]}>
        <planeGeometry args={[0.72, 0.42]} />
        <meshStandardMaterial ref={screen} color="#0d1b2a" emissive={color} emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 0.86, -0.3]}>
        <boxGeometry args={[0.06, 0.16, 0.06]} />
        <meshStandardMaterial color="#1b1f27" />
      </mesh>
      {/* keyboard + mug */}
      <mesh position={[0, 0.8, 0.05]}>
        <boxGeometry args={[0.46, 0.02, 0.15]} />
        <meshStandardMaterial color="#d9dde3" />
      </mesh>
      <mesh position={[0.55, 0.85, 0.05]}>
        <cylinderGeometry args={[0.05, 0.045, 0.11, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* chair */}
      <group position={[0, 0, 0.6]}>
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[0.5, 0.08, 0.5]} />
          <meshStandardMaterial color="#2f3642" />
        </mesh>
        <mesh position={[0, 0.82, 0.23]} castShadow>
          <boxGeometry args={[0.5, 0.6, 0.07]} />
          <meshStandardMaterial color="#2f3642" />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.48]} />
          <meshStandardMaterial color="#555" />
        </mesh>
      </group>
      <Html position={[0, 0.79, 0.42]} rotation={[-Math.PI / 2, 0, 0]} transform distanceFactor={4} zIndexRange={[10, 0]}>
        <div className="pointer-events-none select-none rounded bg-white/90 px-2 py-0.5 text-[9px] font-bold text-slate-700">{label}</div>
      </Html>
    </group>
  );
}

function MeetingArea({ state }: { state: CompanyState }) {
  const count = (s: string) => state.tasks.filter(t => t.status === s).length;
  return (
    <group>
      <RoundedBox args={[2.4, 0.07, 1.2]} radius={0.05} position={[1, 0.74, 2.9]} castShadow receiveShadow>
        <meshStandardMaterial color="#e9e2d6" roughness={0.5} />
      </RoundedBox>
      <mesh position={[1, 0.37, 2.9]}>
        <cylinderGeometry args={[0.12, 0.25, 0.74]} />
        <meshStandardMaterial color="#8d939b" />
      </mesh>
      {/* whiteboard showing the real task board */}
      <group position={[4.4, 0, 2.6]} rotation={[0, -Math.PI / 2.4, 0]}>
        <mesh position={[0, 1.35, 0]} castShadow>
          <boxGeometry args={[2.1, 1.25, 0.05]} />
          <meshStandardMaterial color="#fbfbfa" />
        </mesh>
        {[-0.9, 0.9].map(x => (
          <mesh key={x} position={[x, 0.4, 0]}>
            <boxGeometry args={[0.05, 0.8, 0.05]} />
            <meshStandardMaterial color="#8d939b" />
          </mesh>
        ))}
        <Html position={[0, 1.35, 0.04]} transform distanceFactor={3.2} zIndexRange={[10, 0]}>
          <div className="pointer-events-none grid w-[300px] select-none grid-cols-4 gap-2 p-2 text-center font-sans">
            {[
              ['Хийх', count('todo'), '#f59f00'],
              ['Хийж буй', count('doing'), '#3b82f6'],
              ['Хяналт', count('review'), '#a855f7'],
              ['Дууссан', count('done'), '#16a34a'],
            ].map(([l, n, c]) => (
              <div key={l as string}>
                <div className="text-[10px] font-bold uppercase text-slate-500">{l}</div>
                <div className="text-3xl font-black" style={{ color: c as string }}>
                  {n}
                </div>
              </div>
            ))}
          </div>
        </Html>
      </group>
    </group>
  );
}

function CoffeeCorner() {
  return (
    <group position={[5.2, 0, -4.3]}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.9, 0.7]} />
        <meshStandardMaterial color="#6d4c3d" />
      </mesh>
      <mesh position={[-0.5, 1.12, -0.05]} castShadow>
        <boxGeometry args={[0.45, 0.45, 0.4]} />
        <meshStandardMaterial color="#2b2b2b" metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh position={[-0.5, 1.15, 0.16]}>
        <circleGeometry args={[0.05, 16]} />
        <meshStandardMaterial color="#ff5a5a" emissive="#ff5a5a" emissiveIntensity={0.8} />
      </mesh>
      {[0.2, 0.42, 0.64].map(x => (
        <mesh key={x} position={[x, 0.96, 0.1]} castShadow>
          <cylinderGeometry args={[0.05, 0.045, 0.11, 14]} />
          <meshStandardMaterial color={['#e07a5f', '#3d85c6', '#f2cc8f'][Math.round((x - 0.2) / 0.22)]} />
        </mesh>
      ))}
    </group>
  );
}

function Plant({ position, scale = 1 }: { position: V3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.17, 0.44, 16]} />
        <meshStandardMaterial color="#c8553d" />
      </mesh>
      {[0, 1, 2, 3, 4].map(i => (
        <mesh key={i} position={[Math.cos(i * 1.3) * 0.12, 0.65 + (i % 2) * 0.18, Math.sin(i * 1.3) * 0.12]} castShadow>
          <sphereGeometry args={[0.22 - i * 0.015, 12, 12]} />
          <meshStandardMaterial color={i % 2 ? '#3f8f4e' : '#2f7a3f'} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

// =====================================================================================
// People

const ACTIVITY_LABEL: Record<Activity, string> = {
  idle: '',
  thinking: 'бодож байна…',
  typing: 'бичиж байна…',
  reviewing: 'хянаж байна…',
  meeting: 'ажлаа хүлээлгэж өгч байна',
  coffee: 'кофе ууж байна ☕',
};

function Person({ agent, busy }: { agent: CompanyState['agents'][AgentId]; busy: boolean }) {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Mesh>(null);
  const armR = useRef<THREE.Mesh>(null);
  const legL = useRef<THREE.Mesh>(null);
  const legR = useRef<THREE.Mesh>(null);
  const [local, setLocal] = useState<'coffee' | null>(null);
  const [showSay, setShowSay] = useState(true);

  // idle employees sometimes take a short coffee break
  useEffect(() => {
    if (busy) {
      setLocal(null);
      return;
    }
    const t = setInterval(() => {
      if (Math.random() < 0.35) {
        setLocal('coffee');
        setTimeout(() => setLocal(null), 9000);
      }
    }, 25000 + Math.random() * 10000);
    return () => clearInterval(t);
  }, [busy]);

  // speech bubble shows for a while after the agent said something new
  useEffect(() => {
    setShowSay(true);
    const t = setTimeout(() => setShowSay(false), 14000);
    return () => clearTimeout(t);
  }, [agent.say, agent.at]);

  // a delivered piece of work: walk over to the manager, then back
  const [visiting, setVisiting] = useState(false);
  useEffect(() => {
    if (agent.activity !== 'meeting' || busy) return;
    setVisiting(true);
    const t = setTimeout(() => setVisiting(false), 7000);
    return () => clearTimeout(t);
  }, [agent.activity, agent.at, busy]);

  const activity: Activity = busy ? (agent.id === 'worker' ? 'typing' : agent.activity === 'reviewing' ? 'reviewing' : 'thinking') : visiting ? 'meeting' : local === 'coffee' ? 'coffee' : 'idle';
  const target = spotFor(agent.id, activity, busy ? null : local);
  const start = useMemo(() => SPOTS[agent.id].desk.p, [agent.id]);

  useFrame(({ clock }, dt) => {
    const g = root.current;
    if (!g) return;
    const [tx, tz] = target.p;
    const dx = tx - g.position.x;
    const dz = tz - g.position.z;
    const dist = Math.hypot(dx, dz);
    const walking = dist > 0.05;
    const t = clock.elapsedTime;
    if (walking) {
      const step = Math.min(dist, dt * 1.7);
      g.position.x += (dx / dist) * step;
      g.position.z += (dz / dist) * step;
      const want = Math.atan2(dx, dz);
      g.rotation.y += shortAngle(want - g.rotation.y) * Math.min(1, dt * 8);
    } else {
      g.rotation.y += shortAngle(target.face - g.rotation.y) * Math.min(1, dt * 5);
    }
    const sitting = !walking && target.sit;
    if (body.current) body.current.position.y = THREE.MathUtils.lerp(body.current.position.y, sitting ? -0.32 : 0, dt * 6);
    const swing = walking ? Math.sin(t * 9) * 0.6 : 0;
    const typing = sitting && (activity === 'typing' || activity === 'thinking' || activity === 'reviewing');
    if (armL.current) armL.current.rotation.x = walking ? swing : typing ? -1.1 + Math.sin(t * 18) * 0.15 : sitting ? -0.9 : 0;
    if (armR.current) armR.current.rotation.x = walking ? -swing : typing ? -1.1 + Math.cos(t * 18) * 0.15 : sitting ? -0.9 : 0;
    if (legL.current) legL.current.rotation.x = walking ? -swing : sitting ? -1.4 : 0;
    if (legR.current) legR.current.rotation.x = walking ? swing : sitting ? -1.4 : 0;
  });

  const bubble = busy ? ACTIVITY_LABEL[activity] : showSay && agent.say ? agent.say : ACTIVITY_LABEL[activity];

  return (
    <group ref={root} position={[start[0], 0, start[1]]}>
      <group ref={body}>
        {/* legs */}
        <mesh ref={legL} position={[-0.11, 0.55, 0]} castShadow geometry={LEG}>
          <meshStandardMaterial color="#2f3640" />
        </mesh>
        <mesh ref={legR} position={[0.11, 0.55, 0]} castShadow geometry={LEG}>
          <meshStandardMaterial color="#2f3640" />
        </mesh>
        {/* torso */}
        <mesh position={[0, 1.02, 0]} castShadow>
          <capsuleGeometry args={[0.22, 0.42, 6, 14]} />
          <meshStandardMaterial color={agent.color} roughness={0.7} />
        </mesh>
        {/* arms (pivot at the shoulder) */}
        <mesh ref={armL} position={[-0.3, 1.22, 0]} castShadow geometry={ARM}>
          <meshStandardMaterial color={agent.color} />
        </mesh>
        <mesh ref={armR} position={[0.3, 1.22, 0]} castShadow geometry={ARM}>
          <meshStandardMaterial color={agent.color} />
        </mesh>
        {/* head + hair */}
        <mesh position={[0, 1.55, 0]} castShadow>
          <sphereGeometry args={[0.2, 20, 20]} />
          <meshStandardMaterial color="#f1c7a5" />
        </mesh>
        <mesh position={[0, 1.62, -0.03]} castShadow>
          <sphereGeometry args={[0.205, 20, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={agent.id === 'manager' ? '#3b2418' : '#141414'} />
        </mesh>
        {[-0.07, 0.07].map(x => (
          <mesh key={x} position={[x, 1.57, 0.18]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial color="#222" />
          </mesh>
        ))}
        <Html position={[0, 2.05, 0]} center distanceFactor={9} zIndexRange={[20, 10]}>
          <div className="pointer-events-none flex select-none flex-col items-center gap-1">
            {bubble && (
              <div className="max-w-[220px] rounded-2xl bg-white px-3 py-1.5 text-center text-[11px] font-semibold leading-snug text-slate-800 shadow-lg">
                {busy && <span className="mr-1 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500 align-middle" />}
                {bubble}
              </div>
            )}
            <div className="whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold text-white shadow" style={{ background: agent.color }}>
              {agent.name} · {agent.title}
            </div>
          </div>
        </Html>
      </group>
    </group>
  );
}

const ARM = (() => {
  const g = new THREE.CapsuleGeometry(0.07, 0.42, 4, 10);
  g.translate(0, -0.25, 0); // rotate around the shoulder
  return g;
})();
const LEG = (() => {
  const g = new THREE.CapsuleGeometry(0.09, 0.5, 4, 10);
  g.translate(0, -0.2, 0);
  return g;
})();

function shortAngle(a: number) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}
