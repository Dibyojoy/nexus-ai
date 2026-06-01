/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from "react";
import { Message, Role, PersonaType } from "./types";
import { streamChatResponse } from "./services/geminiService";
import MessageItem from "./components/MessageItem";
import ChatInput from "./components/ChatInput";
import ParallaxBackground from "./components/ParallaxBackground";
import Intro3DModel from "./components/spatial/Intro3DModel";
import { motion, AnimatePresence } from "motion/react";
import { 
  Cpu, Terminal, History, Info, Menu, X, Github, ExternalLink, 
  Shield, GraduationCap, Activity, Sparkles, RotateCcw
} from "lucide-react";

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial",
      role: "assistant",
      content: "System initialized. Hello, I am Nexbot. I've restored the 2D interface for better readability while keeping the cosmic background. How can I assist you today?",
      timestamp: Date.now(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [persona, setPersona] = useState<PersonaType>('default');
  const messageEndRef = useRef<HTMLDivElement>(null);

  const SUGGESTED_PROMPTS = [
    { text: "Help me write a high-performance database sync algorithm", label: "Algorithm Craft", icon: Terminal },
    { text: "Explain the visual aesthetic of futuristic spatial interfaces", label: "Creative UX", icon: Sparkles },
    { text: "Socratically guide me on deep learning backpropagation concepts", label: "Core AI Logic", icon: Cpu },
  ];

  const PERSONAS: { id: PersonaType; label: string; icon: any; color: string }[] = [
    { id: 'default', label: 'Nexbot Core', icon: Cpu, color: 'text-white' },
    { id: 'engineer', label: 'Systems Engineer', icon: Shield, color: 'text-blue-400' },
    { id: 'mentor', label: 'Socratic Mentor', icon: GraduationCap, color: 'text-amber-400' },
    { id: 'cyberpunk', label: 'Cyberpunk Terminal', icon: Terminal, color: 'text-emerald-400' },
    { id: 'executive', label: 'Executive Analyst', icon: Activity, color: 'text-purple-400' },
    { id: 'creative', label: 'Creative Director', icon: Sparkles, color: 'text-rose-400' },
  ];

  const scrollToBottom = () => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (content: string) => {
    const userMessage: Message = {
      id: Math.random().toString(36).substring(7),
      role: "user",
      content,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    const assistantMessageId = Math.random().toString(36).substring(7);
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: "assistant",
      content: "",
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, assistantMessage]);

    try {
      let fullContent = "";
      const generator = streamChatResponse([...messages, userMessage], persona);
      
      for await (const chunk of generator) {
        fullContent += chunk;
        setMessages((prev) => 
          prev.map((msg) => 
            msg.id === assistantMessageId 
              ? { ...msg, content: fullContent } 
              : msg
          )
        );
      }
    } catch (error) {
      setMessages((prev) => 
        prev.map((msg) => 
          msg.id === assistantMessageId 
            ? { ...msg, content: "Error: Spatial link severed. Please re-initialize." } 
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([
      {
        id: "initial",
        role: "assistant",
        content: "System initialized. Hello, I am Nexbot. I've restored the 2D interface for better readability while keeping the cosmic background. How can I assist you today?",
        timestamp: Date.now(),
      },
    ]);
  };

  const isIntro = messages.length <= 1;

  return (
    <div className="flex h-screen w-full font-sans text-stone-100 selection:bg-stone-100 selection:text-stone-900 overflow-hidden relative">
      {/* 1. Conditional Background Engine */}
      {isIntro ? <Intro3DModel /> : <ParallaxBackground />}

      {/* 2. Interactive App Shell UI */}
      <AnimatePresence mode="wait">
        {isIntro ? (
          /* =========================================================
             IMMERSIVE 3D GREETINGS MAIN SCREEN (ONLY SHOWS NAME)
             ========================================================= */
          <motion.div
            key="intro-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 z-10 flex flex-col justify-between"
          >
            {/* Minimal Greetings Header */}
            <div className="p-8 flex items-center justify-between w-full">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white shadow-lg">
                  <Cpu size={20} className="animate-pulse" />
                </div>
                <div>
                  <h1 className="font-bold tracking-[0.2em] text-sm uppercase text-white">NEXBOT</h1>
                  <p className="text-[9px] font-mono opacity-40 uppercase tracking-[0.4em] text-stone-300">SPATIAL CORE v3.1</p>
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono text-cyan-400">
                <div className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
                <span>CORE_IDLE_WAVEFORM</span>
              </div>
            </div>

            {/* Central Master Title Area (Pure Visual Focus) */}
            <div className="flex flex-col items-center justify-center px-4 max-w-4xl mx-auto text-center transform -translate-y-8">
              <motion.div
                initial={{ letterSpacing: "0.2em", opacity: 0, y: -20 }}
                animate={{ letterSpacing: "0.5em", opacity: 1, y: 0 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
              >
                <h1 className="text-5xl md:text-7xl font-sans font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white via-stone-200 to-stone-500 tracking-[0.4em] uppercase text-glow-indigo">
                  NEXBOT
                </h1>
              </motion.div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                transition={{ delay: 0.5, duration: 1 }}
                className="text-xs md:text-sm font-mono tracking-[0.3em] text-stone-300 mt-4 max-w-lg leading-relaxed uppercase"
              >
                Quantum Cognitive Core Synthesis Engine & Virtual Reality Hub
              </motion.p>

              {/* Seamless Aesthetic Prompt Capsules */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.8 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-12 w-full max-w-3xl"
              >
                {SUGGESTED_PROMPTS.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(p.text)}
                    className="flex flex-col items-start p-4 text-left rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.06] hover:border-white/20 transition-all group pointer-events-auto"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <p.icon size={14} className="text-cyan-400 group-hover:scale-110 transition-transform" />
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-stone-500 group-hover:text-blue-400">{p.label}</span>
                    </div>
                    <p className="text-xs text-stone-300 leading-snug group-hover:text-white transition-colors">
                      "{p.text.length > 55 ? p.text.substring(0, 52) + "..." : p.text}"
                    </p>
                  </button>
                ))}
              </motion.div>
            </div>

            {/* Input Dock at the Base of the Spatial Model */}
            <div className="w-full">
              <ChatInput onSend={handleSend} disabled={isLoading} />
            </div>
          </motion.div>
        ) : (
          /* =========================================================
             STANDARD 2D CHAT INTERFACE ("ONLY PROPER WRITING SHOWN")
             ========================================================= */
          <motion.div
            key="chat-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-10 flex w-full h-full"
          >
            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
              {isSidebarOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsSidebarOpen(false)}
                  className="fixed inset-0 z-40 bg-black/60 backdrop-blur-md lg:hidden"
                />
              )}
            </AnimatePresence>

            {/* Glass Sidebar (Spatial Anchor) */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-black/20 backdrop-blur-2xl border-r border-white/5 transform transition-transform duration-300 lg:relative lg:translate-x-0 ${
              isSidebarOpen ? "translate-x-0" : "-translate-x-full"
            }`}>
              <div className="flex flex-col h-full">
                <div className="p-6 border-b border-white/5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-black shadow-[0_0_30px_rgba(255,255,255,0.2)]">
                      <Cpu size={26} />
                    </div>
                    <div>
                      <h1 className="font-bold tracking-tight text-xl leading-tight uppercase font-sans text-white">Nexbot</h1>
                      <p className="text-[10px] font-mono opacity-40 uppercase tracking-[0.3em] text-stone-300">Spatial OS v3.1</p>
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
                  <section>
                    <h2 className="px-2 mb-2 text-[10px] font-mono font-bold uppercase tracking-widest text-stone-500">Expert Personas</h2>
                    <div className="space-y-1">
                      {PERSONAS.map((p) => (
                        <button 
                          key={p.id} 
                          onClick={() => setPersona(p.id)}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all group ${
                            persona === p.id 
                              ? "bg-white/10 text-white ring-1 ring-white/10" 
                              : "text-stone-400 hover:bg-white/5 hover:text-stone-200"
                          }`}
                        >
                          <p.icon size={18} className={`${persona === p.id ? p.color : "opacity-40 group-hover:opacity-100"} transition-all`} />
                          <span className="font-medium">{p.label}</span>
                          {persona === p.id && (
                            <motion.div layoutId="active-pill" className="ml-auto w-1 h-4 rounded-full bg-white opacity-50" />
                          )}
                        </button>
                      ))}
                    </div>
                  </section>

                  <section>
                    <h2 className="px-2 mb-2 text-[10px] font-mono font-bold uppercase tracking-widest text-stone-500">System Controls</h2>
                    <div className="space-y-1">
                      <button
                        onClick={handleReset}
                        className="w-full h-11 flex items-center gap-3 px-3.5 rounded-xl border border-white/5 bg-white/5 text-stone-300 hover:bg-white/10 hover:text-white transition-all text-sm font-semibold shadow-sm"
                      >
                        <RotateCcw size={16} className="text-cyan-400" />
                        <span>Reset Core Space</span>
                      </button>
                    </div>
                  </section>

                  <section>
                    <h2 className="px-2 mb-2 text-[10px] font-mono font-bold uppercase tracking-widest text-stone-500">System Status</h2>
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-3">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-stone-500 uppercase">Core Load</span>
                        <span className="text-stone-300">0.04%</span>
                      </div>
                      <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                        <motion.div 
                          animate={{ width: ["10%", "30%", "15%", "40%", "20%"] }}
                          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                          className="h-full bg-white" 
                        />
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-stone-500 uppercase">Status</span>
                        <span className="flex items-center gap-1.5 text-blue-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
                          OPERATIONAL
                        </span>
                      </div>
                    </div>
                  </section>
                </div>

                <div className="p-6 border-t border-white/5 mt-auto opacity-30 hover:opacity-100 transition-opacity">
                   <div className="flex items-center gap-6 text-stone-400">
                     <button className="hover:text-white transition-colors"><Github size={20} /></button>
                     <button className="hover:text-white transition-colors"><ExternalLink size={20} /></button>
                   </div>
                </div>
              </div>
            </aside>

            {/* Main Content Pane */}
            <main className="flex-1 flex flex-col h-full relative overflow-hidden bg-transparent">
              {/* Header */}
              <header className="h-16 flex items-center justify-between px-4 md:px-8 bg-black/20 backdrop-blur-md border-b border-white/10 sticky top-0 z-30">
                <button 
                  onClick={() => setIsSidebarOpen(true)}
                  className="lg:hidden p-2 text-stone-400 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                  id="menu-toggle"
                >
                  <Menu size={20} />
                </button>
                
                <div className="flex items-center gap-2 lg:hidden">
                  <Cpu size={18} className="text-white" />
                  <span className="font-bold text-sm uppercase tracking-tight text-white font-sans">Nexbot</span>
                </div>

                <div className="flex items-center gap-4 ml-auto">
                  <div className="h-10 w-10 flex items-center justify-center rounded-full bg-white/5 border border-white/10">
                    <div className="h-2 w-2 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                  </div>
                </div>
              </header>

              {/* Scrollable Response List (Proper 2D Writing) */}
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="max-w-4xl mx-auto py-4">
                  {/* Skip the first initial assistant greeting in the chat box list to keep responses strictly focused */}
                  {messages.slice(1).map((message) => (
                    <MessageItem key={message.id} message={message} />
                  ))}
                  {isLoading && messages[messages.length - 1].content === "" && (
                    <div className="p-8 flex items-center gap-4 opacity-40">
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      <span className="text-xs font-mono uppercase tracking-[0.2em] text-white animate-pulse">Synthesizing Response...</span>
                    </div>
                  )}
                  <div ref={messageEndRef} />
                </div>
              </div>

              {/* Chat Textarea Dock */}
              <ChatInput onSend={handleSend} disabled={isLoading} />
            </main>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


