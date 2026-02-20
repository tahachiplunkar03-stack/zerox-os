import React from 'react';
import { Plus, MessageSquare, Trash2, Settings, Terminal } from 'lucide-react';
import { cn } from '../lib/utils';
import { ChatSession } from '../types';

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
}) => {
  return (
    <div className="w-72 h-screen bg-nexus-card/50 backdrop-blur-2xl border-r border-nexus-border flex flex-col">
      <div className="p-4">
        <div className="flex items-center gap-2 mb-8 px-2">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.4)]">
            <Terminal className="w-5 h-5 text-black" />
          </div>
          <span className="font-bold text-xl tracking-tight text-white">ZEROX <span className="text-emerald-500">OS</span></span>
        </div>

        <button
          onClick={onNewChat}
          className="w-full flex items-center gap-2 bg-zinc-100 text-black hover:bg-zinc-200 transition-colors px-4 py-2.5 rounded-xl font-medium text-sm mb-6"
        >
          <Plus className="w-4 h-4" />
          New Chat
        </button>

        <div className="space-y-1 overflow-y-auto max-h-[calc(100vh-250px)] custom-scrollbar">
          <div className="px-2 mb-2">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Recent Chats</span>
          </div>
          {sessions.map((session) => (
            <div
              key={session.id}
              className={cn(
                "group flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-all",
                currentSessionId === session.id
                  ? "bg-zinc-800 text-white"
                  : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200"
              )}
              onClick={() => onSelectSession(session.id)}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <MessageSquare className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm truncate">{session.title}</span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteSession(session.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto p-4 border-t border-nexus-border">
        <button className="flex items-center gap-3 w-full px-3 py-2 text-zinc-400 hover:text-zinc-200 transition-colors text-sm">
          <Settings className="w-4 h-4" />
          Settings
        </button>
        <div className="mt-4 px-3 py-3 bg-zinc-900/50 rounded-lg border border-nexus-border">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
            <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Kernel: Permanently Linked</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
            <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Discovery: Active</span>
          </div>
          <p className="text-[10px] text-zinc-500 mt-2 font-mono">Zerox Kernel v1.1.0</p>
        </div>
      </div>
    </div>
  );
};
