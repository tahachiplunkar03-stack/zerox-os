import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Command, Plus, Camera, FileText, X, Loader2, Image as ImageIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { VoiceModule } from './VoiceModule';
import { extractTextFromPDF, extractTextFromTxt, extractTextFromCSV, fileToBase64 } from '../services/fileProcessor';

interface ChatInputProps {
  onSend: (message: string, file?: { name: string; content: string; type: string; data?: string }) => void;
  disabled?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSend, disabled }) => {
  const [input, setInput] = useState('');
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [attachedFile, setAttachedFile] = useState<{ name: string; content: string; type: string; data?: string } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTranscript = (transcript: string) => {
    setInput(prev => prev + (prev ? ' ' : '') + transcript);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingFile(true);
    // Simulate discovery scan
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    try {
      let content = '';
      let data = '';
      const type = file.type;

      if (type === 'application/pdf') {
        content = await extractTextFromPDF(file);
        data = await fileToBase64(file);
      } else if (type === 'text/plain' || file.name.endsWith('.txt')) {
        content = await extractTextFromTxt(file);
      } else if (type === 'text/csv' || file.name.endsWith('.csv')) {
        content = await extractTextFromCSV(file);
      } else if (type.startsWith('image/')) {
        data = await fileToBase64(file);
        content = '[Image File]';
      } else if (file.name.match(/\.(js|ts|jsx|tsx|py|cpp|h|java|go|rs|rb|php|html|css)$/)) {
        content = await extractTextFromTxt(file);
      } else {
        alert('Unsupported file type. Please upload a PDF, TXT, CSV, Image, or Code file.');
        return;
      }
      setAttachedFile({ name: file.name, content, type, data });
    } catch (error) {
      console.error('File processing error:', error);
      alert('Failed to process file.');
    } finally {
      setIsProcessingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((input.trim() || attachedFile) && !disabled) {
      onSend(input.trim(), attachedFile || undefined);
      setInput('');
      setAttachedFile(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  return (
    <div className="p-4 border-t border-nexus-border bg-nexus-bg/80 backdrop-blur-xl">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto relative">
        {isProcessingFile && (
          <div className="absolute -top-12 left-0 right-0 flex items-center justify-center">
            <div className="bg-emerald-500/10 border border-emerald-500/30 px-4 py-2 rounded-full flex items-center gap-3 backdrop-blur-md animate-pulse shadow-[0_0_20px_rgba(16,185,129,0.2)]">
              <Loader2 className="w-4 h-4 text-emerald-500 animate-spin" />
              <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Auto-Discovery Scanning...</span>
            </div>
          </div>
        )}
        {attachedFile && (
          <div className="mb-3 flex items-center gap-3 p-2 bg-zinc-900/80 backdrop-blur-md border border-emerald-500/30 rounded-2xl animate-in fade-in slide-in-from-bottom-2 w-fit max-w-full">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              {attachedFile.type.startsWith('image/') ? (
                <img src={`data:${attachedFile.type};base64,${attachedFile.data}`} className="w-full h-full object-cover rounded-lg" alt="Preview" />
              ) : (
                <FileText className="w-5 h-5 text-emerald-500" />
              )}
            </div>
            <div className="flex flex-col min-w-0 pr-2">
              <span className="text-xs font-semibold text-zinc-200 truncate max-w-[150px]">{attachedFile.name}</span>
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider">{attachedFile.type.split('/')[1] || 'FILE'}</span>
            </div>
            <button 
              type="button"
              onClick={() => setAttachedFile(null)}
              className="p-1.5 hover:bg-zinc-800 rounded-full transition-colors text-zinc-500 hover:text-zinc-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        <div className="relative flex items-end gap-2 bg-zinc-900/50 backdrop-blur-md border border-nexus-border rounded-3xl p-2 focus-within:border-emerald-500/50 transition-all shadow-2xl">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept=".pdf,.txt,.csv,image/*"
          />
          <div className="flex items-center gap-1 pl-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessingFile || disabled}
              className="p-2.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-full transition-all"
              title="Upload file"
            >
              {isProcessingFile ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
            </button>
            <button
              type="button"
              className="p-2.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-full transition-all"
              title="Camera"
            >
              <Camera className="w-5 h-5" />
            </button>
          </div>
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Nexus anything..."
            disabled={disabled}
            className="flex-1 bg-transparent border-none focus:ring-0 text-zinc-200 placeholder-zinc-500 py-3 px-4 resize-none max-h-[200px] text-sm leading-relaxed"
          />
          <div className="flex items-center gap-2 pb-1.5 pr-2">
            <VoiceModule onTranscript={handleTranscript} />
            <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded bg-zinc-800 border border-nexus-border text-[10px] text-zinc-500 font-mono">
              <Command className="w-2.5 h-2.5" />
              <span>Enter</span>
            </div>
            <button
              type="submit"
              disabled={!input.trim() || disabled}
              className="p-2.5 bg-emerald-500 text-black rounded-xl hover:bg-emerald-400 disabled:opacity-50 disabled:hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-500/20"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-center gap-4 text-[10px] text-zinc-500 font-medium uppercase tracking-widest">
          <div className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-emerald-500" />
            <span>Advanced Reasoning</span>
          </div>
          <div className="w-1 h-1 rounded-full bg-zinc-800" />
          <span>Context Aware</span>
          <div className="w-1 h-1 rounded-full bg-zinc-800" />
          <span>Real-time Code</span>
        </div>
      </form>
    </div>
  );
};
