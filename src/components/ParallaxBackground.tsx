/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect } from "react";

export default function ParallaxBackground() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth springs for high-quality fluid movement
  const springConfig = { damping: 30, stiffness: 100 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Perspective Tilt: Tilts the whole galaxy "window" based on mouse
  const rotateX = useTransform(smoothY, [-500, 500], [5, -5]);
  const rotateY = useTransform(smoothX, [-500, 500], [-5, 5]);

  // Layer movement ranges (increased for dramatic effect)
  const farStarsX = useTransform(smoothX, [-1000, 1000], [30, -30]);
  const farStarsY = useTransform(smoothY, [-1000, 1000], [30, -30]);

  const planetsX = useTransform(smoothX, [-1000, 1000], [80, -80]);
  const planetsY = useTransform(smoothY, [-1000, 1000], [80, -80]);

  const foregroundX = useTransform(smoothX, [-1000, 1000], [150, -150]);
  const foregroundY = useTransform(smoothY, [-1000, 1000], [150, -150]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Offset from center
      mouseX.set(e.clientX - window.innerWidth / 2);
      mouseY.set(e.clientY - window.innerHeight / 2);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-[-10] bg-[#020205] perspective-container">
      <motion.div 
        style={{ 
          rotateX, 
          rotateY, 
          transformStyle: "preserve-3d" 
        }}
        className="absolute inset-0 w-full h-full preserve-3d"
      >
        {/* Background Nebula */}
        <div className="absolute inset-[-15%] galaxy-bg opacity-80" style={{ transform: "translateZ(-300px)" }} />

        {/* Far Static Stars Overlay */}
        <div className="absolute inset-0 stars-layer-2 opacity-30" style={{ transform: "translateZ(-250px)" }} />

        {/* Moving Mid-Stars (Parallax Layer 1) */}
        <motion.div 
          style={{ x: farStarsX, y: farStarsY }}
          className="absolute inset-[-20%] stars-layer-1 opacity-50" 
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 5, repeat: Infinity }}
        />

        {/* Planets Layer (Mid Foreground) */}
        <motion.div 
          style={{ x: planetsX, y: planetsY }}
          className="absolute inset-0 preserve-3d"
        >
          {/* 3D Sun */}
          <div 
            className="absolute top-[10%] right-[10%] w-48 h-48 rounded-full bg-gradient-to-br from-orange-400 to-red-600 shadow-[0_0_150px_rgba(249,115,22,0.6),inset_-20px_-20px_60px_rgba(0,0,0,0.4)] blur-[1px]"
            style={{ transform: "translateZ(150px)" }}
          >
             <div className="absolute inset-0 rounded-full animate-pulse opacity-40 bg-yellow-300 blur-xl" />
          </div>
          
          {/* Earth-like Planet */}
          <div 
            className="absolute bottom-[20%] left-[15%] w-24 h-24 rounded-full bg-blue-600 shadow-[inset_-15px_-15px_30px_rgba(0,0,0,0.9),0_0_40px_rgba(37,99,235,0.4)]"
            style={{ transform: "translateZ(200px)" }}
          >
             <div className="absolute top-4 left-4 w-10 h-6 bg-green-500/30 blur-[4px] rounded-full rotate-45" />
          </div>
          
          {/* Saturn-like Planet with 3D rings */}
          <div className="absolute top-[35%] left-[8%] preserve-3d" style={{ transform: "translateZ(120px)" }}>
             <div className="w-16 h-16 rounded-full bg-amber-100 shadow-[inset_-8px_-8px_15px_rgba(0,0,0,0.6)] relative z-10">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-6 border-[8px] border-amber-200/20 rounded-[100%] rotate-[-20deg] shadow-[0_0_20px_rgba(253,246,182,0.1)]" />
             </div>
          </div>
        </motion.div>

        {/* Interactive Foreground Layer (Closest to view) */}
        <motion.div 
          style={{ x: foregroundX, y: foregroundY }}
          className="absolute inset-0 preserve-3d"
        >
          {/* Detailed Moon */}
          <div 
            className="absolute top-[60%] right-[20%] w-12 h-12 rounded-full bg-stone-200 shadow-[inset_-8px_-8px_16px_rgba(0,0,0,0.8),0_0_25px_rgba(255,255,255,0.1)]"
            style={{ transform: "translateZ(400px)" }}
          >
             <div className="absolute top-3 left-3 w-2 h-2 rounded-full bg-black/10" />
             <div className="absolute bottom-4 right-4 w-1.5 h-1.5 rounded-full bg-black/10" />
          </div>

          {/* Floating Knowledge Stars (The "Knowledge Base" Foundation) */}
          <div 
            className="absolute bottom-[5%] left-0 right-0 h-24 flex justify-center items-end px-20"
            style={{ transform: "translateZ(500px)" }}
          >
             <div className="flex gap-6 items-end">
                {[...Array(24)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ 
                      y: [0, -20, 0],
                      opacity: [0.3, 1, 0.3],
                      scale: [1, 1.3, 1]
                    }}
                    transition={{ 
                      duration: 3 + Math.random() * 4, 
                      repeat: Infinity,
                      delay: Math.random() * 5
                    }}
                    className={`w-2 h-2 rounded-full shadow-[0_0_15px_white] ${
                      i % 4 === 0 ? "bg-white" : 
                      i % 4 === 1 ? "bg-blue-400 shadow-[0_0_15px_#60a5fa]" :
                      i % 4 === 2 ? "bg-purple-500 shadow-[0_0_15px_#a855f7]" : 
                      "bg-cyan-400 shadow-[0_0_15px_#22d3ee]"
                    }`}
                  />
                ))}
             </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
