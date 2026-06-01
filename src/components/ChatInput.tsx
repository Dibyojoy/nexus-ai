/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowUp, CornerDownLeft } from "lucide-react";
import { useState, useRef, useEffect } from "react";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim() && !disabled) {
      onSend(input.trim());
      setInput("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  return (
    <div className="relative border-t border-white/5 bg-black/20 backdrop-blur-xl p-4 pb-8 md:pb-4">
      <form 
        onSubmit={handleSubmit}
        className="max-w-3xl mx-auto relative group"
        id="chat-form"
      >
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Query Nexbot..."
          className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-4 pr-14 focus:outline-none focus:ring-2 focus:ring-white/5 focus:border-white/30 transition-all resize-none text-white placeholder:text-stone-500 font-sans leading-relaxed"
          rows={1}
          disabled={disabled}
          id="chat-textarea"
        />
        
        <div className="absolute right-2 bottom-2.5 flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1.5 px-2 py-1 rounded bg-white/5 text-[10px] font-mono text-stone-500">
            <CornerDownLeft size={10} />
            <span>Enter</span>
          </div>
          
          <button
            type="submit"
            disabled={!input.trim() || disabled}
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all shadow-sm ${
              input.trim() && !disabled
                ? "bg-white text-black hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(255,255,255,0.2)]"
                : "bg-white/10 text-stone-600"
            }`}
            id="send-button"
          >
            <ArrowUp size={20} />
          </button>
        </div>
      </form>
      <div className="max-w-3xl mx-auto mt-2 text-[10px] text-center font-mono text-stone-600 uppercase tracking-[0.2em]">
        Nexbot Core v3.1 / Precision Guided Expert Assistant
      </div>
    </div>
  );
}
