/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars, PerspectiveCamera, Environment, MeshDistortMaterial, ContactShadows } from "@react-three/drei";
import { motion as motion3d } from "framer-motion-3d";
import * as THREE from "three";
import { Message } from "../../types";
import MessagePanel from "./MessagePanel";

interface SpatialUIProps {
  messages: Message[];
  isLoading: boolean;
}

export default function SpatialUI({ messages, isLoading }: SpatialUIProps) {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0, 10], fov: 45 }}>
        <PerspectiveCamera makeDefault position={[0, 1, 10]} fov={45} />
        
        {/* Environmental Lighting */}
        <ambientLight intensity={0.1} />
        <pointLight position={[5, 10, 5]} intensity={1.5} color="#60a5fa" />
        <spotLight position={[-10, 10, 10]} angle={0.2} penumbra={1} intensity={2} color="#a855f7" castShadow />
        <directionalLight position={[0, 10, 0]} intensity={0.5} />
        
        {/* The Galaxy */}
        <Stars radius={100} depth={50} count={6000} factor={4} saturation={0} fade speed={1.5} />
        
        <Scene messages={messages} isLoading={isLoading} />
        
        <ContactShadows position={[0, -4.5, 0]} opacity={0.4} scale={20} blur={2} far={4.5} />
        <Environment preset="night" />
      </Canvas>
    </div>
  );
}

function Scene({ messages, isLoading }: SpatialUIProps) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {/* The Nexbot Core - A pulsing spiritual center for the AI */}
      <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
        <mesh position={[0, 0, -8]} ref={coreRef}>
          <boxGeometry args={[4, 4, 4]} />
          <MeshDistortMaterial
            color="#ffffff"
            emissive="#3b82f6"
            emissiveIntensity={1}
            speed={2}
            distort={0.3}
          />
        </mesh>
      </Float>

      {/* Message Helix/Stack */}
      <group position={[0, 0, 0]}>
        {messages.slice(-6).map((msg, idx) => {
          const total = Math.min(messages.length, 6);
          const reverseIdx = total - 1 - idx;
          
          // Spatial Positioning
          const zPos = reverseIdx * -2;
          const yPos = reverseIdx * 1.8 - (total * 0.9);
          const opacity = Math.max(0.2, 1 - (reverseIdx * 0.2));
          const rotationY = Math.sin(idx * 0.5) * 0.1;

          return (
            <MessagePanel 
              key={msg.id} 
              message={msg} 
              position={[0, -yPos, zPos]} 
              opacity={opacity}
              rotation={[0, rotationY, 0]}
            />
          );
        })}
        
        {isLoading && (
          <Float speed={8} rotationIntensity={2} floatIntensity={1}>
             <mesh position={[0, -2, 2]}>
               <torusGeometry args={[0.5, 0.05, 16, 100]} />
               <meshStandardMaterial color="#60a5fa" emissive="#60a5fa" emissiveIntensity={4} />
             </mesh>
          </Float>
        )}
      </group>

      {/* Dust/Data Particles */}
      <Particles count={100} />
    </group>
  );
}

function Particles({ count }: { count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = new THREE.Object3D();

  const particles = useRef(
    Array.from({ length: count }, () => ({
      t: Math.random() * 100,
      factor: 20 + Math.random() * 100,
      speed: 0.01 + Math.random() / 200,
      xFactor: -50 + Math.random() * 100,
      yFactor: -50 + Math.random() * 100,
      zFactor: -50 + Math.random() * 100,
    }))
  );

  useFrame((state) => {
    particles.current.forEach((particle, i) => {
      const { t, factor, speed, xFactor, yFactor, zFactor } = particle;
      const r = t + state.clock.elapsedTime * speed;
      dummy.position.set(
        Math.cos(r) * factor + (xFactor / 10) * (Math.sin(r * 0.5) * 5),
        Math.sin(r) * factor + (yFactor / 10) * (Math.sin(r * 0.3) * 5),
        Math.cos(r) * factor + (zFactor / 10) * (Math.sin(r * 0.5) * 5)
      );
      dummy.scale.set(0.1, 0.1, 0.1);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(i, dummy.matrix);
    });
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.2, 8, 8]} />
      <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2} transparent opacity={0.5} />
    </instancedMesh>
  );
}

