import { motion, AnimatePresence } from 'motion/react';
import { Radio, Database, RefreshCw, Layers } from 'lucide-react';
import { ActivityLog } from '../types';
import { formatRelativeTime } from '../utils';

interface LogsPanelProps {
  logs: ActivityLog[];
  onClearLogs?: () => void;
  isLoading: boolean;
}

export default function LogsPanel({ logs, onClearLogs, isLoading }: LogsPanelProps) {
  return (
    <div className="glass border border-white/10 rounded-2xl p-5 shadow-2xl flex flex-col h-full max-h-[580px] relative">
      <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Radio size={16} className="text-emerald-400 animate-pulse shrink-0" />
            <span className="absolute top-0 right-0 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          </div>
          <h2 className="font-display font-bold text-slate-200 text-sm tracking-tight">
            Database Ledger Feed
          </h2>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 flex items-center gap-1 uppercase tracking-wider">
            <Database size={9} /> Sync Safe
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-1 space-y-3 custom-scrollbar">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-10 text-slate-400 gap-2">
            <RefreshCw size={20} className="animate-spin text-indigo-400" />
            <span className="text-xs font-mono">Syncing log events...</span>
          </div>
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center border border-dashed border-white/10 rounded-xl bg-white/2">
            <Layers size={24} className="text-slate-400 mb-2" />
            <p className="text-xs font-medium text-slate-300">No events logged yet</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Toggle availability to record transitions.</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {logs.map((log) => {
              const isAvailableToggle = log.field === 'available';
              const isJoined = log.oldValue === 'none';
              
              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: 10, y: -5 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="p-3 bg-white/2 rounded-xl border border-white/5 text-xs text-slate-300 space-y-1 hover:bg-white/5 hover:border-white/10 transition duration-150"
                  id={`log-item-${log.id}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-100 truncate block max-w-[120px]">
                      {log.memberName}
                    </span>
                    <span className="text-[10px] font-mono text-slate-450 font-medium shrink-0">
                      {formatRelativeTime(log.timestamp)}
                    </span>
                  </div>

                  {isJoined ? (
                    <p className="text-slate-400 text-[11px] font-medium leading-relaxed">
                      Joined the active company directory network.
                    </p>
                  ) : isAvailableToggle ? (
                    <div className="flex items-center gap-1 text-[11px]">
                      <span className="text-slate-400">Switched to</span>
                      <span className={`px-1.5 py-0.5 rounded-md font-bold text-[9px] uppercase tracking-wide border ${
                        log.newValue === 'true' 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                          : 'bg-white/5 text-slate-400 border-white/10'
                      }`}>
                        {log.newValue === 'true' ? 'Available' : 'Away'}
                      </span>
                    </div>
                  ) : (
                    <div className="text-[11px] leading-relaxed text-slate-300">
                      <span className="text-slate-400 font-mono">Focus text updated:</span>
                      <p className="italic font-medium text-indigo-300 truncate mt-0.5">
                        "{log.newValue}"
                      </p>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-450 font-mono">
        <span>Channel: Server JSON LocalDB</span>
        <span>Polling rate: Active API</span>
      </div>
    </div>
  );
}
