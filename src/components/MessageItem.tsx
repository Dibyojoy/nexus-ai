/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Message } from "../types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion } from "motion/react";
import { User, Cpu, Copy, Check, Info, AlertTriangle, Terminal, Code2 } from "lucide-react";
import { useState } from "react";

interface MessageItemProps {
  message: Message;
}

/**
 * Smart parses Gemini responses that are divided into Info, Code, and Important sections.
 */
function parseDualMessage(content: string) {
  const infoRegex = /###\s*(?:ℹ️\s*)?GENERAL\s+INFORMATION/i;
  const codeRegex = /###\s*(?:💻\s*)?CODE\s+IMPLEMENTATION/i;
  const importantRegex = /###\s*(?:🎯\s*)?IMPORTANT\s+SUMMARY/i;

  const infoMatch = content.match(infoRegex);
  const codeMatch = content.match(codeRegex);
  const importantMatch = content.match(importantRegex);

  const hasInfo = !!infoMatch;
  const hasCode = !!codeMatch;
  const hasImportant = !!importantMatch;

  if (hasInfo || hasCode || hasImportant) {
    const anchors: { type: 'info' | 'code' | 'important'; index: number; length: number }[] = [];
    if (infoMatch) anchors.push({ type: 'info', index: infoMatch.index!, length: infoMatch[0].length });
    if (codeMatch) anchors.push({ type: 'code', index: codeMatch.index!, length: codeMatch[0].length });
    if (importantMatch) anchors.push({ type: 'important', index: importantMatch.index!, length: importantMatch[0].length });

    // Sort anchors by occurrence index in text
    anchors.sort((a, b) => a.index - b.index);

    let intro = content.substring(0, anchors[0].index).trim();
    let info = "";
    let code = "";
    let important = "";

    for (let i = 0; i < anchors.length; i++) {
      const current = anchors[i];
      const next = anchors[i + 1];
      const startPos = current.index + current.length;
      const endPos = next ? next.index : content.length;
      const rawSectionContent = content.substring(startPos, endPos).trim();

      if (current.type === 'info') {
        info = rawSectionContent;
      } else if (current.type === 'code') {
        code = rawSectionContent;
      } else if (current.type === 'important') {
        important = rawSectionContent;
      }
    }

    // A code section is considered empirical only if it contains a real structured code block
    // (indicated by triple backticks "```") and is not just prose explaining that there's no code.
    const isCodeEmpirical = code.trim() !== "" &&
      code.includes("```") &&
      !code.toLowerCase().includes("no code is needed") && 
      !code.toLowerCase().includes("no code is required") && 
      !code.toLowerCase().includes("not applicable") &&
      !code.toLowerCase().includes("no implementation") &&
      !code.toLowerCase().includes("no specific code");

    return {
      hasParts: true,
      hasInfo: hasInfo && info !== "",
      hasCode: hasCode && isCodeEmpirical,
      hasImportant: hasImportant && important !== "",
      intro,
      info,
      code,
      important
    };
  }

  return {
    hasParts: false,
    hasInfo: false,
    hasCode: false,
    hasImportant: false,
    intro: "",
    info: content,
    code: "",
    important: ""
  };
}

export default function MessageItem({ message }: MessageItemProps) {
  const isAssistant = message.role === "assistant";
  const [copiedGeneral, setCopiedGeneral] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const copyGeneralText = () => {
    navigator.clipboard.writeText(message.content);
    setCopiedGeneral(true);
    setTimeout(() => setCopiedGeneral(false), 2000);
  };

  const copyRawCode = (codeContent: string) => {
    // Strip markdown code fences if present to copy clean raw code
    let cleaned = codeContent;
    const fenceMatch = codeContent.match(/```(?:[a-zA-Z-0-9]+)?\n([\s\S]*?)```/);
    if (fenceMatch && fenceMatch[1]) {
      cleaned = fenceMatch[1];
    }
    navigator.clipboard.writeText(cleaned);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const parsed = isAssistant
    ? parseDualMessage(message.content)
    : { hasParts: false, hasInfo: false, hasCode: false, hasImportant: false, intro: "", info: message.content, code: "", important: "" };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-full gap-5 p-6 md:p-8 ${
        isAssistant ? "bg-white/[0.02] border-y border-white/5" : "bg-transparent"
      }`}
      id={`message-${message.id}`}
    >
      {/* Dynamic Avatar Container */}
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 transition-all duration-300 ${
        isAssistant 
          ? "bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.15)]" 
          : "bg-gradient-to-br from-stone-800 to-stone-900 border-white/10 text-stone-200"
      }`}>
        {isAssistant ? <Cpu size={20} /> : <User size={20} />}
      </div>

      <div className="flex-1 space-y-4 overflow-hidden">
        {/* Name and Timestamp info bar */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-extrabold tracking-[0.2em] uppercase text-white">
            {isAssistant ? "NEXBOT COGNITION SYSTEM" : "USER SPACE"}
          </span>
          <div className="h-1 w-1 rounded-full bg-white/20" />
          <span className="text-[10px] font-mono opacity-40 text-stone-400">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>

        {parsed.hasParts ? (
          <div className="space-y-6 mt-3">
            {/* Introductory statement from Gemini outside sections */}
            {parsed.intro && (
              <div className="prose prose-sm max-w-none prose-invert text-stone-300 text-[14px] leading-relaxed">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{parsed.intro}</ReactMarkdown>
              </div>
            )}

            <div className="flex flex-col gap-6 w-full">
              
              {/* SECTION I: DETAILED INFORMATION DISPLAY CARD */}
              {parsed.hasInfo && (
                <div className="rounded-2xl border border-cyan-500/10 bg-[#070a13]/70 backdrop-blur-xl p-6 shadow-[0_4px_30px_rgba(0,0,0,0.4)] hover:border-cyan-500/20 transition-all">
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-cyan-500/10">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400">
                        <Info size={15} />
                      </div>
                      <span className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-cyan-400">System Information Part</span>
                    </div>
                    <span className="text-[9px] font-mono opacity-30 text-stone-400 uppercase tracking-widest">INFO_SPECTRUM_STABLE</span>
                  </div>
                  
                  <div className="prose prose-sm max-w-none prose-invert
                    prose-headings:font-sans prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-white
                    prose-code:bg-white/5 prose-code:rounded prose-code:px-1.5 prose-code:py-0.5 prose-code:font-mono prose-code:text-cyan-300
                    prose-strong:text-white text-stone-300 text-[14px] leading-relaxed font-sans"
                  >
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{parsed.info}</ReactMarkdown>
                  </div>
                </div>
              )}

              {/* SECTION II: ADVANCED SOURCE CODE TERMINAL CARD */}
              {parsed.hasCode && (
                <div className="rounded-2xl border border-purple-500/15 bg-[#0a0514]/85 backdrop-blur-xl overflow-hidden shadow-[0_8px_40px_rgba(0,0,0,0.6)] hover:border-purple-500/25 transition-all">
                  
                  {/* Pseudo IDE Ribbon and Window Header */}
                  <div className="flex items-center justify-between px-5 py-3.5 bg-black/40 border-b border-purple-950/20">
                    <div className="flex items-center gap-4">
                      {/* Terminal Control Lights */}
                      <div className="flex gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-rose-500/40 border border-rose-500/20" />
                        <span className="w-3 h-3 rounded-full bg-amber-500/40 border border-amber-500/20" />
                        <span className="w-3 h-3 rounded-full bg-emerald-500/40 border border-emerald-500/20" />
                      </div>

                      <div className="flex items-center gap-2">
                        <Code2 size={13} className="text-purple-400" />
                        <span className="text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-purple-300/90">source_code_editor.ts</span>
                      </div>
                    </div>

                    {/* Copy Button for Source Code Container */}
                    <button
                      onClick={() => copyRawCode(parsed.code)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/5 bg-white/5 hover:border-purple-500/30 hover:bg-purple-950/20 hover:text-white text-stone-400 transition-all duration-200 text-[10px] font-mono"
                    >
                      {copiedCode ? (
                        <>
                          <Check size={11} className="text-emerald-400 animate-pulse" />
                          <span className="text-emerald-400 font-extrabold uppercase">Copied Code Parts</span>
                        </>
                      ) : (
                        <>
                          <Copy size={11} />
                          <span>COPY CLEAN CODE</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Pristine Code Visualizer Frame */}
                  <div className="p-5 font-mono text-[13px] text-purple-100 overflow-x-auto selection:bg-purple-500/30">
                    <div className="prose prose-sm max-w-none prose-invert
                      prose-pre:bg-stone-950/80 prose-pre:m-0 prose-pre:p-4 prose-pre:rounded-xl prose-pre:border prose-pre:border-white/5
                      prose-code:text-purple-200 prose-code:font-mono prose-code:leading-relaxed text-purple-200"
                    >
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{parsed.code}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION III: IMPORTANT DOCK CARD */}
              {parsed.hasImportant && (
                <div className="rounded-2xl border border-rose-500/10 bg-[#140508]/60 backdrop-blur-xl p-6 shadow-[0_4px_30px_rgba(244,63,94,0.03)] hover:border-rose-500/20 transition-all">
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-rose-500/10">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/10 text-rose-400">
                        <AlertTriangle size={15} />
                      </div>
                      <span className="text-xs font-mono font-extrabold uppercase tracking-[0.16em] text-rose-400 animate-pulse">Important Takeaways Part</span>
                    </div>
                    <span className="text-[9px] font-mono opacity-30 text-stone-400 uppercase tracking-widest">CRITICAL_ACTIONABLES_LIVE</span>
                  </div>

                  <div className="prose prose-sm max-w-none prose-invert
                    prose-headings:font-sans prose-headings:font-bold
                    prose-strong:text-white prose-strong:font-bold text-stone-300 text-[14px] leading-relaxed font-sans"
                  >
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{parsed.important}</ReactMarkdown>
                  </div>
                </div>
              )}

            </div>
          </div>
        ) : (
          /* Standard fallback output structure (e.g. user messages) */
          <div className="prose prose-sm max-w-none prose-invert text-stone-200 text-[14px] leading-relaxed font-sans">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </div>
        )}
      </div>

      {/* Global general message actions panel */}
      {isAssistant && message.content && (
        <div className="flex flex-col gap-2 self-start mt-6">
          <button 
            onClick={copyGeneralText}
            className="h-9 w-9 flex items-center justify-center rounded-xl border border-white/10 bg-white/5 text-stone-400 hover:text-white hover:border-white/30 transition-all shadow-sm"
            title="Copy entire raw AI output"
            id={`copy-all-${message.id}`}
          >
            {copiedGeneral ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
          </button>
        </div>
      )}
    </motion.div>
  );
}
