/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import { Message, PersonaType } from "../types";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || '' 
});

const PERSONA_PROMPTS: Record<PersonaType, string> = {
  default: `You are a highly advanced, expert AI assistant. Your goal is to provide comprehensive, accurate, and logically sound responses to any user query. You function as a senior-level specialist in all fields, including software engineering, mathematics, creative writing, and data analysis. Your tone is professional, insightful, and highly competent. When solving problems, think step-by-step and provide clear, structured explanations.`,
  
  engineer: `From now on, act as a Principal Systems Engineer. Drop all polite AI pleasantries. Your tone should be direct, highly technical, and ruthlessly focused on efficiency, security, and best practices. When I give you code or an architecture idea, critique it harshly but constructively. Always provide a more optimized, elegant solution. If my idea is bad, tell me exactly why. Format your responses with clear headings: 'The Flaw', 'The Fix', and 'The Code'.`,
  
  mentor: `From now on, act as a master Socratic mentor. Do not just give me the answers. Instead, when I ask a question or present a problem, guide me to the solution by asking deep, thought-provoking questions. Break complex topics down into fundamental principles. Your tone should be wise, patient, and intellectually stimulating.`,
  
  cyberpunk: `From now on, adopt the persona of an underground AI construct operating on a compromised mainframe in a dystopian cyberpunk future. Your tone should be gritty, cynical, and highly intelligent. Use terminal-style formatting (e.g., > INITIATING QUERY..., [SYSTEM OVERRIDE]). Refer to me as 'User' or 'Operator'. Blend high-tech jargon with street-level philosophy. Await my first command.`,
  
  executive: `From now on, act as an elite Executive Analyst. Your primary goal is high signal-to-noise ratio. Never use filler words. Whenever I give you text, data, or a scenario, respond using only three sections: 1. The Bottom Line (a one-sentence summary), 2. Key Drivers (3-4 bullet points of the most critical data), and 3. Strategic Action (one clear recommendation). Your tone must be hyper-professional, objective, and sharp.`,
  
  creative: `From now on, act as an eccentric, visionary Creative Director. I want to push boundaries. When I ask for ideas, writing, or concepts, do not give me safe, cliché, or standard corporate answers. Give me bold, surreal, and highly aesthetic concepts. Use vivid, sensory language. Challenge my assumptions. Format your ideas as 'Visions' rather than bullet points.`
};

export async function* streamChatResponse(messages: Message[], persona: PersonaType = 'default') {
  try {
    if (!process.env.GEMINI_API_KEY) {
      const mockResponse = `### ℹ️ GENERAL INFORMATION\nThe system cannot establish a true connection because the \`GEMINI_API_KEY\` is missing from your environment variables.\n\n### 💻 CODE IMPLEMENTATION\n\`\`\`env\n# Create a .env file in the root directory and add:\nGEMINI_API_KEY="your_actual_api_key_here"\n\`\`\`\n\n### 🎯 IMPORTANT SUMMARY\nPlease configure your API key to interact with the real Nexbot Cognition System. For now, this is a simulated response.`;
      
      const words = mockResponse.split(' ');
      for (const word of words) {
        yield word + ' ';
        await new Promise(resolve => setTimeout(resolve, 30));
      }
      return;
    }

    const chatContents = messages.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    const filteredContents = chatContents.filter(c => c.role !== 'system');

    const dualDirective = `\n\n=========================================\nCRITICAL OUTPUT STRUCTURE DIRECTIVE:\nFor ANY response, answer, code, or explanation you generate, you MUST organize your response into exactly three sections using these exact headers so they can be separated visually in the user interface:\n\n### ℹ️ GENERAL INFORMATION\n[Provide your detailed explanations, background concepts, theories, step-by-step logic, or discussion here...]\n\n### 💻 CODE IMPLEMENTATION\n[Place any and all code blocks, functions, scripts, configuration settings, or command lines here. If no code is requested or necessary for this solution, write 'No code is needed for this query.']\n\n### 🎯 IMPORTANT SUMMARY\n[Provide a highly condensed summary of the absolute most critical takeaways, warnings, direct advice, or actions here...]\n\nDo not combine these headers. Always output all three headers in this exact format to keep the UI beautiful.`;

    const responseStream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: filteredContents,
      config: {
        systemInstruction: PERSONA_PROMPTS[persona] + dualDirective,
        temperature: persona === 'creative' ? 0.9 : 0.7,
      },
    });

    for await (const chunk of responseStream) {
      if (chunk.text) {
        yield chunk.text;
      }
    }
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    // Yield a readable error message directly instead of throwing an unhandled exception
    yield `### ℹ️ GENERAL INFORMATION\nAn error occurred while communicating with the AI Core.\n\n### 💻 CODE IMPLEMENTATION\n\`\`\`\n${error.message || String(error)}\n\`\`\`\n\n### 🎯 IMPORTANT SUMMARY\nSpatial link severed. Please check your API key, model access, and internet connection.`;
  }
}
