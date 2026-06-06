import { useState, useEffect } from 'react';
import { ShieldCheck, Clock, Users } from 'lucide-react';

export default function Header() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="glass border-b border-white/10 py-6 px-6 md:px-8 mt-4 mx-4 md:mx-8 rounded-3xl sticky top-4 z-40 shadow-2xl">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="bg-indigo-600 rounded-lg p-1.5 text-white shadow-md">
              <Users size={18} className="animate-pulse" />
            </div>
            <span className="text-xs uppercase font-mono tracking-wider text-indigo-300 font-semibold">
              Internal Directory
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
            Team Availability Tracker
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-0.5">
            Monitor real-time workflow statuses, departmental capacity, and availability toggles.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-md">
            <Clock size={16} className="text-indigo-400 animate-pulse" />
            <div className="flex flex-col">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                HQ UTC Time
              </span>
              <span className="text-sm font-mono font-medium text-slate-200">
                {time.toUTCString().replace('GMT', 'UTC')}
              </span>
            </div>
          </div>
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-md">
            <ShieldCheck size={16} className="text-emerald-400" />
            <div className="flex flex-col">
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-semibold">
                Database Sync
              </span>
              <span className="text-sm font-mono font-bold text-emerald-400">
                ACTIVE
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
