"use client";

import { useEffect, useMemo, useRef } from "react";
import type { RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export type Mood = "idle" | "wave" | "celebrate" | "thumbs" | "think" | "talk";
export type LookTarget = { x: number; y: number; hover: boolean };

const C = {
  shell: "#fbf8f1",
  shellShade: "#e8e2d4",
  graphite: "#2a2825",
  screen: "#171513",
  accent: "#ff6a2b",
  accentDark: "#d9501a",
  glow: "#ffc15e",
  lid: "#d8d3c8",
};

function Rounded({
  size,
  radius,
  position,
  rotation,
  color,
  basic,
  opacity,
}: {
  size: [number, number, number];
  radius: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  basic?: boolean;
  opacity?: number;
}) {
  const [w, h, d] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(w, h, d, 5, radius), [w, h, d, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} position={position} rotation={rotation}>
      {basic ? (
        <meshBasicMaterial color={color} transparent={opacity !== undefined} opacity={opacity ?? 1} />
      ) : (
        <meshStandardMaterial color={color} roughness={0.5} metalness={0.02} />
      )}
    </mesh>
  );
}

function makeShadowTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(40,32,20,0.34)");
  g.addColorStop(1, "rgba(40,32,20,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const SPARKS = 14;
const SPARK_COLORS = [C.accent, C.glow, "#7bc8a4", "#ffffff"];

function Robot({
  mood,
  look,
  reduced,
}: {
  mood: Mood;
  look: RefObject<LookTarget>;
  reduced: boolean;
}) {
  const root = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const eyeL = useRef<THREE.Mesh>(null);
  const eyeR = useRef<THREE.Mesh>(null);
  const happyEyes = useRef<THREE.Group>(null);
  const mouth = useRef<THREE.Group>(null);
  const shoulderR = useRef<THREE.Group>(null);
  const elbowR = useRef<THREE.Group>(null);
  const thumb = useRef<THREE.Group>(null);
  const shoulderL = useRef<THREE.Group>(null);
  const elbowL = useRef<THREE.Group>(null);
  const jet = useRef<THREE.Mesh>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const antenna = useRef<THREE.Mesh>(null);
  const sparks = useRef<(THREE.Mesh | null)[]>([]);

  const shadowTex = useMemo(() => makeShadowTexture(), []);
  useEffect(() => () => shadowTex.dispose(), [shadowTex]);

  const state = useRef({
    blinkAt: 2.2,
    blink: 0,
    sparkT: 99,
    p: {
      lookX: 0, lookY: 0,
      rz: 0.1, rx: 0, ez: 0.1, ex: -0.15,
      thumb: 0, happy: 0, jump: 0, spin: 0, roll: 0, think: 0, talk: 0,
    },
  });

  useEffect(() => {
    if (mood === "celebrate") state.current.sparkT = 0;
  }, [mood]);

  const sparkSeeds = useMemo(
    () =>
      Array.from({ length: SPARKS }, (_, i) => {
        const a = (i / SPARKS) * Math.PI * 2 + 0.3;
        return { a, speed: 1.3 + ((i * 37) % 10) / 9, up: 1.8 + ((i * 53) % 10) / 6, s: 0.05 + ((i * 17) % 5) * 0.012 };
      }),
    [],
  );

  useFrame((frameState, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const t = frameState.clock.elapsedTime;
    const s = state.current;
    const p = s.p;
    const d = THREE.MathUtils.damp;
    const motion = reduced ? 0 : 1;

    // Pose targets per mood
    let tz = 0.07, tx = 0, tez = 0.02, tex = -0.05, tThumb = 0, tHappy = 0, tJump = 0, tSpin = 0, tRoll = 0;
    if (mood === "wave") {
      tz = 2.3; tez = 0.7 + Math.sin(t * 9) * 0.4 * motion; tex = 0; tRoll = 0.05;
      tHappy = 0.4;
    } else if (mood === "celebrate") {
      tz = 2.7; tez = 0.4 + Math.sin(t * 14) * 0.3 * motion; tex = 0;
      tHappy = 1; tJump = Math.abs(Math.sin(t * 6)) * 0.28 * motion; tSpin = Math.sin(t * 3) * 0.3 * motion;
      tRoll = Math.sin(t * 5) * 0.08 * motion;
    } else if (mood === "thumbs") {
      tz = 0.35; tx = -1.3; tez = 0; tex = -0.3; tThumb = 1; tHappy = 1;
      tRoll = Math.sin(t * 7) * 0.03 * motion;
    }

    const tThink = mood === "think" ? 1 : 0;
    const tTalk = mood === "talk" ? 1 : 0;
    p.think = d(p.think, tThink, 7, dt);
    p.talk = d(p.talk, tTalk, 9, dt);

    p.rz = d(p.rz, tz, 6, dt);
    p.rx = d(p.rx, tx, 6, dt);
    p.ez = d(p.ez, tez, 12, dt);
    p.ex = d(p.ex, tex, 6, dt);
    p.thumb = d(p.thumb, tThumb, 8, dt);
    p.happy = d(p.happy, tHappy, 8, dt);
    p.jump = d(p.jump, tJump, 14, dt);
    p.spin = d(p.spin, tSpin, 6, dt);
    p.roll = d(p.roll, tRoll, 8, dt);

    const l = look.current ?? { x: 0, y: 0, hover: false };
    const follow = l.hover ? 1 : motion * 0.8;
    p.lookX = d(p.lookX, l.x * follow, 5, dt);
    p.lookY = d(p.lookY, l.y * follow, 5, dt);

    // Idle breathing and hover bob
    const breathe = Math.sin(t * 1.7) * motion;
    const bob = Math.sin(t * 1.1) * 0.06 * motion;
    if (root.current) {
      root.current.position.y = bob + p.jump;
      root.current.rotation.y = p.spin;
    }
    if (torso.current) torso.current.scale.set(1 + breathe * 0.008, 1 + breathe * 0.02, 1);
    if (head.current) {
      head.current.position.y = 1.12 + breathe * 0.012;
      head.current.rotation.y = p.lookX * 0.55;
      head.current.rotation.x = -p.lookY * 0.28;
      head.current.rotation.z = p.roll - p.lookX * 0.04 + p.think * 0.16;
      head.current.rotation.x += p.think * 0.08;
      head.current.position.y += Math.sin(t * 9) * 0.014 * p.talk * motion;
    }

    // Eyes: gaze, blink, happy squint
    if (eyes.current) {
      eyes.current.position.x = p.lookX * 0.09 - p.think * 0.05;
      eyes.current.position.y = p.lookY * 0.05 + p.think * 0.05;
    }
    if (!reduced && t > s.blinkAt && s.blink === 0) s.blink = 0.001;
    if (s.blink > 0) {
      s.blink += dt;
      if (s.blink > 0.16) {
        s.blink = 0;
        s.blinkAt = t + 2.4 + Math.random() * 3;
      }
    }
    const blinkScale = s.blink > 0 ? 1 - Math.sin((s.blink / 0.16) * Math.PI) * 0.92 : 1;
    const happyOn = p.happy > 0.6;
    if (eyeL.current && eyeR.current) {
      eyeL.current.visible = eyeR.current.visible = !happyOn;
      eyeL.current.scale.y = eyeR.current.scale.y = blinkScale;
    }
    if (happyEyes.current) happyEyes.current.visible = happyOn;
    if (mouth.current) {
      const m = 0.6 + p.happy * 0.55;
      const talking = p.talk * (0.15 + Math.abs(Math.sin(t * 13)) * 0.9 * motion);
      mouth.current.scale.set(m, 0.6 + p.happy * 0.7 + talking, 1);
    }

    // Arms
    if (shoulderR.current) shoulderR.current.rotation.set(p.rx, 0, p.rz + breathe * 0.02);
    if (elbowR.current) elbowR.current.rotation.set(p.ex, 0, p.ez);
    if (thumb.current) {
      const k = p.thumb;
      thumb.current.scale.setScalar(0.001 + k * 0.999);
    }
    if (shoulderL.current) shoulderL.current.rotation.set(-0.95 + breathe * 0.015, -0.3, -0.06);
    if (elbowL.current) elbowL.current.rotation.set(-0.7, 0, 0);

    // Hover jet + ground shadow
    const lift = (bob + p.jump) * 1;
    if (jet.current) {
      const m = jet.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.55 + Math.sin(t * 5) * 0.12 * motion;
      jet.current.scale.setScalar(1 - lift * 0.4);
    }
    if (shadow.current) {
      const k = 1 - lift * 0.9;
      shadow.current.scale.set(2.3 * k, 1.1 * k, 1);
      (shadow.current.material as THREE.MeshBasicMaterial).opacity = 0.9 - lift * 0.8;
    }
    if (antenna.current) {
      const thinkingPulse = p.think > 0.5 && Math.sin(t * 10) > 0;
      (antenna.current.material as THREE.MeshBasicMaterial).color.set(p.happy > 0.5 || thinkingPulse ? C.glow : C.accent);
    }

    // Celebration sparks
    s.sparkT += dt;
    sparks.current.forEach((m, i) => {
      if (!m) return;
      const seed = sparkSeeds[i];
      const k = s.sparkT;
      const alive = k < 1.6 && !reduced;
      m.visible = alive;
      if (alive) {
        m.position.set(
          Math.cos(seed.a) * seed.speed * k * 1.4,
          0.9 + seed.up * k - 2.2 * k * k,
          Math.sin(seed.a) * 0.4,
        );
        m.rotation.set(k * 4 + i, k * 3, 0);
        m.scale.setScalar(seed.s * (1 - k / 1.6) * 6);
      }
    });
  });

  return (
    <group ref={root} position={[0, 0, 0]}>
      {/* Hover jet */}
      <mesh position={[0, -0.78, 0]}>
        <cylinderGeometry args={[0.34, 0.16, 0.3, 24]} />
        <meshStandardMaterial color={C.graphite} roughness={0.6} />
      </mesh>
      <mesh ref={jet} position={[0, -1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.22, 24]} />
        <meshBasicMaterial color={C.glow} transparent opacity={0.6} />
      </mesh>

      {/* Torso */}
      <group ref={torso}>
        <Rounded size={[1.2, 1.05, 0.85]} radius={0.34} color={C.shell} />
        <Rounded size={[0.34, 0.2, 0.04]} radius={0.05} position={[0.3, 0.1, 0.43]} color={C.screen} />
        <mesh position={[0.3, 0.1, 0.46]}>
          <circleGeometry args={[0.05, 16]} />
          <meshBasicMaterial color={C.accent} />
        </mesh>
      </group>

      {/* Head */}
      <group ref={head} position={[0, 1.12, 0]}>
        <Rounded size={[1.7, 1.35, 1.25]} radius={0.42} color={C.shell} />
        <Rounded size={[1.42, 0.98, 0.1]} radius={0.3} position={[0, 0, 0.6]} color={C.screen} />

        <group ref={eyes} position={[0, 0.07, 0.68]}>
          <mesh ref={eyeL} position={[-0.34, 0, 0]}>
            <capsuleGeometry args={[0.085, 0.14, 6, 14]} />
            <meshBasicMaterial color={C.glow} />
          </mesh>
          <mesh ref={eyeR} position={[0.34, 0, 0]}>
            <capsuleGeometry args={[0.085, 0.14, 6, 14]} />
            <meshBasicMaterial color={C.glow} />
          </mesh>
          <group ref={happyEyes} visible={false}>
            {[-0.34, 0.34].map((x) => (
              <mesh key={x} position={[x, -0.03, 0]}>
                <torusGeometry args={[0.1, 0.035, 8, 20, Math.PI]} />
                <meshBasicMaterial color={C.glow} />
              </mesh>
            ))}
          </group>
          <group ref={mouth} position={[0, -0.28, 0]}>
            <mesh rotation={[0, 0, Math.PI]} position={[0, 0.06, 0]}>
              <torusGeometry args={[0.13, 0.026, 8, 20, Math.PI]} />
              <meshBasicMaterial color={C.glow} />
            </mesh>
          </group>
          {[-0.57, 0.57].map((x) => (
            <mesh key={x} position={[x, -0.17, -0.005]}>
              <circleGeometry args={[0.075, 20]} />
              <meshBasicMaterial color={C.accent} transparent opacity={0.45} />
            </mesh>
          ))}
        </group>

        {/* Headphones */}
        <mesh scale={[1, 0.82, 1]} position={[0, 0, 0]}>
          <torusGeometry args={[0.98, 0.065, 12, 56, Math.PI]} />
          <meshStandardMaterial color={C.accent} roughness={0.45} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.9, -0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh>
              <cylinderGeometry args={[0.33, 0.33, 0.3, 32]} />
              <meshStandardMaterial color={C.accent} roughness={0.45} />
            </mesh>
            <mesh position={[0, side * 0.151, 0]}>
              <cylinderGeometry args={[0.24, 0.24, 0.02, 32]} />
              <meshStandardMaterial color={C.accentDark} roughness={0.5} />
            </mesh>
            <mesh position={[0, -side * 0.145, 0]}>
              <cylinderGeometry args={[0.28, 0.28, 0.06, 32]} />
              <meshStandardMaterial color={C.graphite} roughness={0.7} />
            </mesh>
          </group>
        ))}

        {/* Antenna */}
        <mesh position={[0, 0.82, -0.3]}>
          <cylinderGeometry args={[0.018, 0.018, 0.34, 8]} />
          <meshStandardMaterial color={C.graphite} />
        </mesh>
        <mesh ref={antenna} position={[0, 1.02, -0.3]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshBasicMaterial color={C.accent} />
        </mesh>
      </group>

      {/* Laptop-holding arm (viewer's left) */}
      <group ref={shoulderL} position={[-0.7, 0.25, 0]}>
        <mesh position={[0, -0.25, 0]}>
          <capsuleGeometry args={[0.1, 0.32, 6, 14]} />
          <meshStandardMaterial color={C.graphite} roughness={0.6} />
        </mesh>
        <group ref={elbowL} position={[0, -0.5, 0]}>
          <mesh position={[0, -0.22, 0]}>
            <capsuleGeometry args={[0.09, 0.26, 6, 14]} />
            <meshStandardMaterial color={C.graphite} roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.5, 0]}>
            <sphereGeometry args={[0.13, 18, 18]} />
            <meshStandardMaterial color={C.shell} roughness={0.5} />
          </mesh>
        </group>
      </group>

      {/* Laptop: lid faces the viewer, screen faces the robot */}
      <group position={[-0.3, -0.14, 0.8]} rotation={[0, 0.12, 0]}>
        <Rounded size={[0.95, 0.06, 0.62]} radius={0.025} color={C.lid} />
        <group position={[0, 0.03, 0.3]} rotation={[-0.2, 0, 0]}>
          <Rounded size={[0.95, 0.62, 0.05]} radius={0.03} position={[0, 0.31, 0]} color={C.lid} />
          <mesh position={[0, 0.31, 0.03]}>
            <circleGeometry args={[0.065, 20]} />
            <meshBasicMaterial color={C.accent} />
          </mesh>
        </group>
      </group>

      {/* Free arm (viewer's right): waves, celebrates, thumbs-up */}
      <group ref={shoulderR} position={[0.7, 0.25, 0]}>
        <mesh position={[0, -0.25, 0]}>
          <capsuleGeometry args={[0.1, 0.32, 6, 14]} />
          <meshStandardMaterial color={C.graphite} roughness={0.6} />
        </mesh>
        <group ref={elbowR} position={[0, -0.5, 0]}>
          <mesh position={[0, -0.22, 0]}>
            <capsuleGeometry args={[0.09, 0.26, 6, 14]} />
            <meshStandardMaterial color={C.graphite} roughness={0.6} />
          </mesh>
          <group position={[0, -0.5, 0]}>
            <mesh>
              <sphereGeometry args={[0.14, 18, 18]} />
              <meshStandardMaterial color={C.shell} roughness={0.5} />
            </mesh>
            <group ref={thumb}>
              <group position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
                <mesh position={[0, 0.1, 0]}>
                  <capsuleGeometry args={[0.055, 0.12, 4, 10]} />
                  <meshStandardMaterial color={C.shell} roughness={0.5} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>

      {/* Contact shadow */}
      <mesh ref={shadow} position={[0, -1.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      {/* Celebration sparks */}
      {sparkSeeds.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            sparks.current[i] = el;
          }}
          visible={false}
        >
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color={SPARK_COLORS[i % SPARK_COLORS.length]} />
        </mesh>
      ))}
    </group>
  );
}

export default function Mascot3D({
  mood,
  look,
  reduced,
  onReady,
}: {
  mood: Mood;
  look: RefObject<LookTarget>;
  reduced: boolean;
  onReady?: () => void;
}) {
  return (
    <Canvas
      flat
      dpr={[1, 2]}
      camera={{ position: [0, 0.62, 7.3], fov: 30, near: 1, far: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      onCreated={({ camera }) => {
        camera.lookAt(0, 0.62, 0);
        onReady?.();
      }}
      aria-hidden
    >
      <hemisphereLight args={["#ffffff", "#d8cdb8", 1.5]} />
      <directionalLight position={[-3, 5, 6]} intensity={2.2} />
      <directionalLight position={[4, 2, -4]} intensity={1.2} color="#ffd9bf" />
      <Robot mood={mood} look={look} reduced={reduced} />
    </Canvas>
  );
}
