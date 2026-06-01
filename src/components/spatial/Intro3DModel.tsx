/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";

export default function Intro3DModel() {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMouse({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="absolute inset-0 z-0 bg-[#020205] overflow-hidden">
      {/* Dynamic Cosmic Vignette / Color Overlay */}
      <div 
        className="absolute inset-0 z-[1] pointer-events-none transition-all duration-1000"
        style={{
          background: "radial-gradient(circle at 50% 50%, rgba(9, 9, 21, 0) 30%, rgba(2, 2, 5, 0.95) 90%)",
        }}
      />
      
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 0, 7.5], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={0.15} />
        
        {/* Dynamic Pulsing Cinematic Point Lights */}
        <DynamicPulsarLights />

        {/* Floating Background Stars */}
        <Stars radius={120} depth={60} count={3500} factor={6} saturation={0.8} fade speed={1.2} />

        {/* Cinematic Camera Controller */}
        <CameraController mouse={mouse} />

        {/* Main Interactive Scene */}
        <InteractiveScene mouse={mouse} />
      </Canvas>
    </div>
  );
}

/**
 * Controller for cinematic drone camera behavior with smooth mouse drag lag
 */
function CameraController({ mouse }: { mouse: { x: number; y: number } }) {
  const currentMouseX = useRef(0);
  const currentMouseY = useRef(0);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    // Smooth dampening interpolation
    currentMouseX.current += (mouse.x - currentMouseX.current) * 0.035;
    currentMouseY.current += (mouse.y - currentMouseY.current) * 0.035;

    // Cinematic continuous orbital sweep
    const speed = 0.04;
    const angleX = time * speed;
    const angleY = Math.sin(time * 0.03) * 0.15; // Slow sinusoidal altitude drift
    const radius = 7.5 + Math.cos(time * 0.08) * 0.8; // Breathing optical distance zoom

    // Calculate orbital position
    state.camera.position.x = Math.sin(angleX) * radius + currentMouseX.current * 1.5;
    state.camera.position.y = angleY + currentMouseY.current * 1.2;
    state.camera.position.z = Math.cos(angleX) * radius;
    state.camera.lookAt(0, 0, 0);
  });

  return null;
}

/**
 * Procedural point lighting to create real-time neon plasma reflections
 */
function DynamicPulsarLights() {
  const cyanLightRef = useRef<THREE.PointLight>(null);
  const magentaLightRef = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    // Smooth glowing intensity rhythms
    if (cyanLightRef.current) {
      cyanLightRef.current.intensity = 5 + Math.sin(time * 2.5) * 2;
    }
    if (magentaLightRef.current) {
      magentaLightRef.current.intensity = 6 + Math.cos(time * 3) * 2.5;
    }
  });

  return (
    <>
      <pointLight ref={cyanLightRef} position={[4, 3, 3]} color="#00f0ff" />
      <pointLight ref={magentaLightRef} position={[-4, -3, 3]} color="#ff00a0" />
      <pointLight position={[0, -2, -4]} intensity={2} color="#7a00ff" />
      <directionalLight position={[0, 5, 2]} intensity={1.5} color="#ececfe" />
    </>
  );
}

interface SceneProps {
  mouse: { x: number; y: number };
}

function InteractiveScene({ mouse }: SceneProps) {
  const containerRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const latticeRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  // Mouse tracking variables
  const currentMouseX = useRef(0);
  const currentMouseY = useRef(0);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    currentMouseX.current += (mouse.x - currentMouseX.current) * 0.04;
    currentMouseY.current += (mouse.y - currentMouseY.current) * 0.04;

    if (containerRef.current) {
      // Gentle tilt response to mouse position
      containerRef.current.rotation.y = currentMouseX.current * 0.25;
      containerRef.current.rotation.x = -currentMouseY.current * 0.25;
    }

    // Outer orbital rings
    if (outerRingRef.current) {
      outerRingRef.current.rotation.x = time * 0.25;
      outerRingRef.current.rotation.y = time * 0.15;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.x = -time * 0.2;
      innerRingRef.current.rotation.z = time * 0.35;
    }

    // Core pulsing engine dynamics
    if (coreRef.current) {
      const pulse = 1.0 + Math.sin(time * 2.5) * 0.06;
      coreRef.current.scale.set(pulse, pulse, pulse);
    }
    if (innerCoreRef.current) {
      const pulseInner = 1.0 + Math.sin(time * 5.0) * 0.03;
      innerCoreRef.current.scale.set(pulseInner, pulseInner, pulseInner);
    }
    if (latticeRef.current) {
      latticeRef.current.rotation.x = time * 0.08;
      latticeRef.current.rotation.y = -time * 0.12;
    }
  });

  return (
    <group ref={containerRef}>
      
      {/* ==========================================
          THE HYPER COGNITIVE QUANTUM CORE ENGINE
          ========================================== */}
      <Float speed={2} rotationIntensity={0.3} floatIntensity={0.4}>
        {/* Core Layer 1: Hyperactive Radiant Inner Singularity */}
        <mesh ref={innerCoreRef}>
          <sphereGeometry args={[0.55, 32, 32]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* Core Layer 2: Plasma Warp Shield (Mesh Distortion) */}
        <mesh ref={coreRef}>
          <sphereGeometry args={[1.0, 64, 64]} />
          <MeshDistortMaterial
            color="#08070f"
            emissive="#4d169c"
            emissiveIntensity={3.2}
            roughness={0.08}
            metalness={0.92}
            distort={0.42}
            speed={2.8}
          />
        </mesh>

        {/* Core Layer 3: Wireframe Crystal Outer Shield */}
        <mesh ref={latticeRef}>
          <icosahedronGeometry args={[1.35, 2]} />
          <meshStandardMaterial
            color="#00f0ff"
            emissive="#0080ff"
            emissiveIntensity={2.5}
            wireframe={true}
            transparent={true}
            opacity={0.35}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </Float>

      {/* ==========================================
          COSMIC DOUBLE KEPLER ACCRETION DISKS
          ========================================== */}
      {/* 1. Neon Cyan Inward Swelling Swirl */}
      <AccretionDisk count={1400} color="#00f0ff" inverseDirection={false} baseRadius={1.7} spread={1.2} />

      {/* 2. Cyberpink Outward Swelling Swirl (Moving in Contra) */}
      <AccretionDisk count={900} color="#ff00a0" inverseDirection={true} baseRadius={2.0} spread={1.6} />

      {/* ==========================================
          MAJESTIC ENERGY RING PATHWAYS
          ========================================== */}
      <mesh ref={outerRingRef}>
        <torusGeometry args={[2.5, 0.012, 16, 120]} />
        <meshStandardMaterial 
          color="#00f0ff" 
          emissive="#00f0ff" 
          emissiveIntensity={1.8} 
          roughness={0}
          transparent
          opacity={0.45}
        />
      </mesh>

      <mesh ref={innerRingRef}>
        <torusGeometry args={[2.1, 0.01, 12, 100]} />
        <meshStandardMaterial 
          color="#ff00a0" 
          emissive="#ff00a0" 
          emissiveIntensity={2.2} 
          roughness={0}
          transparent
          opacity={0.35}
        />
      </mesh>

      {/* ==========================================
          SATELLITE QUANTUM COGNITIVE NODES
          ========================================== */}
      <Float speed={5} rotationIntensity={1.5} floatIntensity={1}>
        <mesh position={[2.7, 0.5, -0.3]}>
          <icosahedronGeometry args={[0.12, 1]} />
          <meshStandardMaterial 
            color="#00f0ff" 
            emissive="#00f0ff" 
            emissiveIntensity={3} 
            wireframe
          />
        </mesh>

        <mesh position={[-2.7, -0.5, 0.3]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial 
            color="#ff00a0" 
            emissive="#ff00a0" 
            emissiveIntensity={3} 
          />
        </mesh>
      </Float>

      {/* Background Ambient Cosmic Dust */}
      <SpaceDust count={250} />
    </group>
  );
}

/**
 * Keplerian Procedural Particle Swarm system to build highly cinematic galaxy spiral disks
 */
interface AccretionProps {
  count: number;
  color: string;
  inverseDirection: boolean;
  baseRadius: number;
  spread: number;
}

function AccretionDisk({ count, color, inverseDirection, baseRadius, spread }: AccretionProps) {
  const pointsRef = useRef<THREE.Points>(null);

  // Build the stable physics data for individual orbital particles
  const particles = useMemo(() => {
    const list = [];
    for (let i = 0; i < count; i++) {
      const radius = baseRadius + Math.random() * spread;
      const angle = Math.random() * Math.PI * 2;
      // Kepler equation simulation: speed is inversely proportional to square root of distance
      const baseSpeed = 1.3 / Math.sqrt(radius);
      const randomSpeedOffset = 0.8 + Math.random() * 0.4;
      const orbitSpeed = baseSpeed * randomSpeedOffset * (inverseDirection ? -1 : 1);
      
      list.push({
        radius,
        angle,
        speed: orbitSpeed * 0.015,
        heightOffset: (Math.random() - 0.5) * 0.12, // creates thin accretion disk volume
      });
    }
    return list;
  }, [count, baseRadius, spread, inverseDirection]);

  // Buffer coordinates
  const positions = useMemo(() => {
    return new Float32Array(count * 3);
  }, [count]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      p.angle += p.speed;

      // Soft wave fluctuation simulating space turbulence / solar winds
      const fluidWave = Math.sin(time * 0.8 + p.radius * 2.5) * 0.06;

      const x = Math.cos(p.angle) * p.radius;
      const y = p.heightOffset + fluidWave;
      const z = Math.sin(p.angle) * p.radius;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
    }

    if (pointsRef.current) {
      pointsRef.current.geometry.attributes.position.needsUpdate = true;
      // Slowly rotate the coordinate reference system to add secondary complexity
      pointsRef.current.rotation.x = Math.PI / 4.4; // Tilted disk angle
      pointsRef.current.rotation.z = time * (inverseDirection ? -0.01 : 0.01);
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={0.038}
        sizeAttenuation={true}
        transparent={true}
        opacity={0.7}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

/**
 * Spherical star cosmic cloud drifting ambiently around the Core
 */
function SpaceDust({ count }: { count: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 2.4 + Math.random() * 2.2; // Ambient shell outside

      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (pointsRef.current) {
      pointsRef.current.rotation.y = time * 0.04;
      pointsRef.current.rotation.x = Math.sin(time * 0.02) * 0.05;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#ffffff"
        size={0.04}
        sizeAttenuation={true}
        transparent={true}
        opacity={0.6}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
