'use client';

/**
 * The hero's 3D object: a sphere of a few thousand data points that breathes
 * with 3D noise, leans towards the pointer and parts around it, with two thin
 * orbit rings. One draw call for the points (custom shader), two for the rings.
 * The canvas stops rendering while it is off screen.
 */

import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const vertex = /* glsl */ `
uniform float uTime; uniform vec3 uPointer; uniform float uPixel; uniform float uHover;
attribute float aSeed;
varying float vGlow; varying float vDepth;
${NOISE}
void main(){
  vec3 p = position;
  float n = snoise(p * 1.35 + vec3(0., 0., uTime * .18));
  p *= 1. + n * .14;
  // part around the pointer (in object space)
  vec3 d = p - uPointer;
  float fall = smoothstep(.95, 0., length(d)) * uHover;
  p += normalize(d + 1e-4) * fall * .42;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  vDepth = smoothstep(-2.6, 1.6, mv.z + 4.);
  vGlow = smoothstep(.55, 1., n) + fall * 1.4 + step(.985, aSeed);
  gl_PointSize = uPixel * (1.15 + vGlow * 1.2 + aSeed * .6) * (3.2 / -mv.z);
}`;

const fragment = /* glsl */ `
uniform vec3 uInk; uniform vec3 uAccent;
varying float vGlow; varying float vDepth;
void main(){
  vec2 c = gl_PointCoord - .5;
  float r = length(c);
  if (r > .5) discard;
  float a = smoothstep(.5, .1, r);
  vec3 col = mix(uInk, uAccent, clamp(vGlow, 0., 1.));
  gl_FragColor = vec4(col, a * mix(.28, 1., vDepth) * (.7 + clamp(vGlow, 0., 1.) * .3));
}`;

function fibonacciSphere(n: number, radius: number) {
  const pos = new Float32Array(n * 3);
  const seed = new Float32Array(n);
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = g * i;
    pos.set([Math.cos(t) * r * radius, y * radius, Math.sin(t) * r * radius], i * 3);
    seed[i] = Math.random();
  }
  return { pos, seed };
}

function Points({ count, ink, accent, pointer }: { count: number; ink: string; accent: string; pointer: RefObject<THREE.Vector2> }) {
  const ref = useRef<THREE.Points>(null);
  const group = useRef<THREE.Group>(null);
  const { gl } = useThree();
  const { pos, seed } = useMemo(() => fibonacciSphere(count, 1.45), [count]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector3(9, 9, 9) },
      uHover: { value: 0 },
      uPixel: { value: Math.min(gl.getPixelRatio(), 2) * 3.6 },
      uInk: { value: new THREE.Color(ink) },
      uAccent: { value: new THREE.Color(accent) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  useEffect(() => {
    uniforms.uInk.value.set(ink);
    uniforms.uAccent.value.set(accent);
  }, [ink, accent, uniforms]);

  const ray = useMemo(() => new THREE.Raycaster(), []);
  const sphere = useMemo(() => new THREE.Sphere(new THREE.Vector3(), 1.6), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const inv = useMemo(() => new THREE.Matrix4(), []);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;
    const g = group.current!;
    // lean toward the pointer, slow spin
    g.rotation.y += dt * 0.08;
    const pt = pointer.current;
    const cx = THREE.MathUtils.clamp(pt.x, -1, 1), cy = THREE.MathUtils.clamp(pt.y, -1, 1);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, cy * 0.25, 3, dt);
    g.position.x = THREE.MathUtils.damp(g.position.x, cx * 0.18, 3, dt);
    ray.setFromCamera(pt, state.camera);
    const on = ray.ray.intersectSphere(sphere, hit);
    uniforms.uHover.value = THREE.MathUtils.damp(uniforms.uHover.value, on ? 1 : 0, 4, dt);
    if (on && ref.current) {
      inv.copy(ref.current.matrixWorld).invert();
      uniforms.uPointer.value.lerp(hit.clone().applyMatrix4(inv), 0.25);
    }
  });

  return (
    <group ref={group}>
      <points ref={ref}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pos, 3]} />
          <bufferAttribute attach="attributes-aSeed" args={[seed, 1]} />
        </bufferGeometry>
        <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      <Ring radius={1.9} tilt={[1.2, 0.2, 0.3]} color={ink} opacity={0.16} speed={0.05} />
      <Ring radius={2.15} tilt={[1.45, -0.35, -0.2]} color={accent} opacity={0.35} speed={-0.035} dashed />
    </group>
  );
}

function Ring({ radius, tilt, color, opacity, speed, dashed }: { radius: number; tilt: [number, number, number]; color: string; opacity: number; speed: number; dashed?: boolean }) {
  const ref = useRef<THREE.LineLoop>(null);
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 200; i++) {
      const a = (i / 200) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    return g;
  }, [radius]);
  useEffect(() => {
    if (dashed) ref.current?.computeLineDistances();
  }, [dashed, geo]);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z += dt * speed;
  });
  return (
    <lineLoop ref={ref} geometry={geo} rotation={tilt}>
      {dashed ? <lineDashedMaterial color={color} transparent opacity={opacity} dashSize={0.06} gapSize={0.12} /> : <lineBasicMaterial color={color} transparent opacity={opacity} />}
    </lineLoop>
  );
}

function useCssColor(name: string, fallback: string) {
  const [c, setC] = useState(fallback);
  useEffect(() => {
    const read = () => {
      const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      if (/^#|^rgb/.test(v)) setC(v);
    };
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
    return () => obs.disconnect();
  }, [name]);
  return c;
}

export default function SignalField({ className }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const accent = useCssColor('--brand', '#5e66ff');
  const ink = useCssColor('--ink', '#ededeb');
  const [count] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 1100 ? 3200 : 5200));

  const pointer = useRef(new THREE.Vector2(9, 9));
  useEffect(() => {
    // the pointer over the whole page, in this canvas' -1…1 space (text sits on top of the canvas)
    const on = (e: PointerEvent) => {
      const r = wrap.current?.getBoundingClientRect();
      if (!r) return;
      pointer.current.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    };
    window.addEventListener('pointermove', on, { passive: true });
    return () => window.removeEventListener('pointermove', on);
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '80px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className={className}>
      <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 5.2], fov: 42 }} gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }} frameloop={visible ? 'always' : 'never'}>
        <Points count={count} ink={ink} accent={accent} pointer={pointer} />
      </Canvas>
    </div>
  );
}
