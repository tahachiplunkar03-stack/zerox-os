import Groq from "groq-sdk";

// Hardcoded for permanent multi-device access as requested by user
const PERMANENT_KEY = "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";
const GROQ_API_KEY = (import.meta as any).env.VITE_GROQ_API_KEY || PERMANENT_KEY;

export const hasGroqKey = () => !!GROQ_API_KEY;

export const getGroqClient = () => {
  return new Groq({
    apiKey: GROQ_API_KEY,
    dangerouslyAllowBrowser: true,
  });
};
