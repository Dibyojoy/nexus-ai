import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || '' 
});

const dualDirective = `\n\n=========================================\nCRITICAL OUTPUT STRUCTURE DIRECTIVE:\nFor ANY response, answer, code, or explanation you generate, you MUST organize your response into exactly three sections using these exact headers so they can be separated visually in the user interface:\n\n### ℹ️ GENERAL INFORMATION\n[Provide your detailed explanations, background concepts, theories, step-by-step logic, or discussion here...]\n\n### 💻 CODE IMPLEMENTATION\n[Place any and all code blocks, functions, scripts, configuration settings, or command lines here. If no code is requested or necessary for this solution, write 'No code is needed for this query.']\n\n### 🎯 IMPORTANT SUMMARY\n[Provide a highly condensed summary of the absolute most critical takeaways, warnings, direct advice, or actions here...]\n\nDo not combine these headers. Always output all three headers in this exact format to keep the UI beautiful.`;

async function test(index: number) {
  try {
    console.log(`\n\n--- Test ${index} ---`);
    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3.1-pro-preview",
      contents: [{role: "user", parts: [{text: `Test prompt number ${index}. Tell me a fun fact.`}]}],
      config: {
        systemInstruction: "You are a helpful AI." + dualDirective,
        temperature: 0.7,
      },
    });

    let fullText = "";
    for await (const chunk of responseStream) {
      if (chunk.text) {
        process.stdout.write(chunk.text);
        fullText += chunk.text;
      }
    }
    
    // Check if the response follows the directive
    if (fullText.includes("### ℹ️ GENERAL INFORMATION") && fullText.includes("### 🎯 IMPORTANT SUMMARY")) {
        console.log("\n[SUCCESS] Response satisfies criteria.");
    } else {
        console.log("\n[FAILURE] Response did not follow formatting directive.");
    }

  } catch (error) {
    console.error(`\n[ERROR] on test ${index}:`, error);
  }
}

async function runTests() {
  for (let i = 1; i <= 5; i++) {
    await test(i);
    await new Promise(r => setTimeout(r, 1000));
  }
}

runTests();
