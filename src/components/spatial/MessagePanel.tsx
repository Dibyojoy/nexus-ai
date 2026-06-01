/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Html } from "@react-three/drei";
import { motion as motion3d } from "framer-motion-3d";
import { Message } from "../../types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface MessagePanelProps {
  message: Message;
  position: [number, number, number];
  rotation?: [number, number, number];
  opacity: number;
}

export default function MessagePanel({ message, position, rotation = [0, 0, 0], opacity }: MessagePanelProps) {
  const isAssistant = message.role === "assistant";

  return (
    <motion3d.group
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", damping: 12, stiffness: 100 }}
      position={position}
      rotation={rotation}
    >
      {/* 3D Glass Panel Geometry */}
      <mesh>
        <planeGeometry args={[6, 2]} />
        <meshPhysicalMaterial
          color={isAssistant ? "#ffffff" : "#60a5fa"}
          transparent
          opacity={0.1 * opacity}
          roughness={0.1}
          metalness={0.1}
          transmission={0.5}
          thickness={0.5}
        />
      </mesh>

      {/* HTML Content Overlay */}
      <Html
        transform
        distanceFactor={6}
        position={[0, 0, 0.05]}
        className="pointer-events-none select-none"
      >
        <div className={`w-[800px] p-8 rounded-2xl border border-white/10 backdrop-blur-sm ${
          isAssistant ? "bg-white/5" : "bg-blue-500/10"
        }`} style={{ opacity }}>
          <div className="flex items-center gap-4 mb-4">
             <div className={`h-10 w-10 rounded-full flex items-center justify-center border border-white/20 ${
               isAssistant ? "bg-white text-black" : "bg-blue-500 text-white"
             }`}>
               <span className="font-bold text-lg">{isAssistant ? "N" : "U"}</span>
             </div>
             <span className="text-sm font-mono font-bold tracking-[0.2em] text-white/50 uppercase">
               {isAssistant ? "Nexbot Core" : "User Proxy"}
             </span>
          </div>
          
          <div className="prose prose-invert prose-stone max-w-none 
            prose-p:text-xl prose-p:leading-relaxed prose-p:text-white
            prose-headings:text-white prose-strong:text-white
            prose-code:text-blue-200 prose-pre:bg-black/40">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </div>
        </div>
      </Html>
    </motion3d.group>
  );
}
