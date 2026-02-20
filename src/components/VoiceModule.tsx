import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { cn } from '../lib/utils';

interface VoiceModuleProps {
  onTranscript: (transcript: string) => void;
  className?: string;
}

export const VoiceModule: React.FC<VoiceModuleProps> = ({ onTranscript, className }) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        onTranscript(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [onTranscript]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  if (!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={toggleListening}
      className={cn(
        "p-2.5 rounded-xl transition-all",
        isListening ? "bg-red-500/20 text-red-500 animate-pulse" : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800",
        className
      )}
      title={isListening ? "Stop listening" : "Voice command"}
    >
      {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
    </button>
  );
};
