import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { MessageItem } from './components/MessageItem';
import { ChatInput } from './components/ChatInput';
import { Message, ChatSession } from './types';
import { getGroqClient } from './services/groq';
import { Terminal, Cpu, Zap, Shield, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion'; // <-- FIXED: motion/react se framer-motion kar diya
import "./index.css";

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem('zerox_sessions');
    return saved ? JSON.parse(saved) : [];
  });
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentSession = sessions.find(s => s.id === currentSessionId);

  useEffect(() => {
    localStorage.setItem('zerox_sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentSession?.messages, isLoading]);

  const handleSendMessage = async (content: string) => {
    let sessionId = currentSessionId;
    if (!sessionId) {
      const newId = Date.now().toString();
      const newSession: ChatSession = {
        id: newId,
        title: content.slice(0, 30),
        messages: [],
        updatedAt: Date.now(),
      };
      setSessions([newSession, ...sessions]);
      setCurrentSessionId(newId);
      sessionId = newId;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: content,
      timestamp: Date.now(),
    };

    setSessions(prev => prev.map(s => s.id === sessionId ? {
      ...s, messages: [...s.messages, userMessage], updatedAt: Date.now()
    } : s));

    setIsLoading(true);

    try {
      const groq = getGroqClient();
      const assistantId = (Date.now() + 1).toString();
      const assistantMsg: Message = { id: assistantId, role: 'assistant', content: '', timestamp: Date.now() };

      setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, messages: [...s.messages, assistantMsg] } : s));

      const stream = await groq.chat.completions.create({
        messages: [
          { role: 'system', content: "You are ZEROX OS v11. Futuristic, fast, and Alpha." },
          { role: 'user', content: content }
        ],
        model: "llama-3.3-70b-versatile",
        stream: true,
      });

      let fullText = "";
      for await (const chunk of stream) {
        fullText += chunk.choices[0]?.delta?.content || "";
        setSessions(prev => prev.map(s => s.id === sessionId ? {
          ...s, messages: s.messages.map(m => m.id === assistantId ? { ...m, content: fullText } : m)
        } : s));
      }
    } catch (err) {
      console.error("AI Error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#050505] text-white overflow-hidden font-sans">
      <Sidebar 
        sessions={sessions} 
        currentSessionId={currentSessionId} 
        onSelectSession={setCurrentSessionId} 
        onNewChat={() => setCurrentSessionId(null)} 
      />
      
      <main className="flex-1 flex flex-col relative">
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-6 bg-black/20 backdrop-blur-xl z-10">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981]" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Zerox Kernel v11.0</span>
          </div>
          <div className="flex gap-4 text-zinc-600">
             <Cpu className="w-4 h-4" />
             <Zap className="w-4 h-4" />
             <Shield className="w-4 h-4" />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          <AnimatePresence mode="popLayout">
            {currentSession?.messages.map(m => (
              <MessageItem key={m.id} message={m} />
            ))}
          </AnimatePresence>
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 text-emerald-500 text-xs font-mono"
            >
              <Bot className="w-4 h-4 animate-spin" />
              SYSTEM ANALYZING...
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-6 bg-gradient-to-t from-[#050505] via-[#050505] to-transparent">
          <ChatInput onSend={handleSendMessage} disabled={isLoading} />
        </div>
      </main>
    </div>
  );
}