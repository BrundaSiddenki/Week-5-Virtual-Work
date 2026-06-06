import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Edit2, Check, X, Mail, Globe, Clock, Trash2 } from 'lucide-react';
import { TeamMember } from '../types';
import { getLocalTimeByTimezone, formatRelativeTime, getAvatarColors } from '../utils';

interface MemberCardProps {
  key?: React.Key | string | number;
  member: TeamMember;
  onToggleAvailability: (id: string, currentAvailable: boolean) => Promise<void>;
  onUpdateStatusMessage: (id: string, newMessage: string) => Promise<void>;
  onDeleteMember: (id: string) => Promise<void>;
}

export default function MemberCard({
  member,
  onToggleAvailability,
  onUpdateStatusMessage,
  onDeleteMember
}: MemberCardProps): React.JSX.Element {
  const [isEditing, setIsEditing] = useState(false);
  const [tempStatus, setTempStatus] = useState(member.statusMessage);
  const [localTime, setLocalTime] = useState('');
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Keep the local clock updating every minute
  useEffect(() => {
    setLocalTime(getLocalTimeByTimezone(member.timezone));
    const clockTimer = setInterval(() => {
      setLocalTime(getLocalTimeByTimezone(member.timezone));
    }, 30000);
    return () => clearInterval(clockTimer);
  }, [member.timezone]);

  // Sync state if backend updates
  useEffect(() => {
    setTempStatus(member.statusMessage);
  }, [member.statusMessage]);

  const handleToggleClick = async () => {
    if (isToggling) return;
    setIsToggling(true);
    try {
      await onToggleAvailability(member.id, member.available);
    } finally {
      setIsToggling(false);
    }
  };

  const handleSaveStatus = async () => {
    if (tempStatus.trim() === member.statusMessage) {
      setIsEditing(false);
      return;
    }
    try {
      await onUpdateStatusMessage(member.id, tempStatus.trim());
    } catch (err) {
      setTempStatus(member.statusMessage);
    } finally {
      setIsEditing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveStatus();
    } else if (e.key === 'Escape') {
      setTempStatus(member.statusMessage);
      setIsEditing(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to remove ${member.name} from the tracker?`)) {
      setIsDeleting(true);
      try {
        await onDeleteMember(member.id);
      } catch (err) {
        setIsDeleting(false);
      }
    }
  };

  // Extract Initials
  const initials = member.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const colors = getAvatarColors(member.name);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.25 }}
      className={`glass glass-card-hover rounded-2xl p-5 relative transition-all duration-300 ${
        member.available 
          ? 'border-emerald-500/20 shadow-lg hover:border-emerald-500/40' 
          : 'border-white/5 shadow-lg hover:border-white/15'
      } ${isDeleting ? 'opacity-40 select-none' : ''}`}
      id={`member-${member.id}`}
    >
      {/* Absolute top badge representing simple colored state pill */}
      <div className="absolute top-5 right-5 flex items-center gap-2">
        <button
          id={`toggle-btn-${member.id}`}
          onClick={handleToggleClick}
          disabled={isToggling}
          aria-label={`Toggle Availability for ${member.name}`}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-250 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
            member.available ? 'bg-emerald-500' : 'bg-white/10'
          } ${isToggling ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-250 ease-in-out ${
              member.available ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      <div className="flex gap-4">
        {/* Avatar Area with dynamic background and active pulsing rings */}
        <div className="relative shrink-0">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-display font-semibold border ${colors.bg} text-lg shadow-inner`}>
            {initials}
          </div>
          {/* Status Indicator Dot with dynamic outer wave pulse */}
          <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
            {member.available && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            )}
            <span className={`relative inline-flex rounded-full h-4 w-4 border-2 border-[#090e1f] ${
              member.available ? 'bg-emerald-500' : 'bg-slate-450'
            }`} />
          </span>
        </div>

        {/* Info Area */}
        <div className="flex-1 min-w-0 pr-10">
          <div className="flex items-center gap-2">
            <h3 className="font-display font-bold text-white truncate text-base leading-snug">
              {member.name}
            </h3>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white/5 border border-white/10 uppercase tracking-wide text-indigo-300 font-mono">
              {member.department}
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium">{member.role}</p>

          <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
            <Mail size={12} className="text-indigo-400" />
            <a href={`mailto:${member.email}`} className="hover:underline hover:text-indigo-300 truncate">{member.email}</a>
          </div>
        </div>
      </div>

      {/* Division line */}
      <div className="h-[1px] bg-white/10 my-4" />

      {/* Interactive Status Segment (MAIN SCOPE FOCUS FOR CONDITIONAL EDITING) */}
      <div className="mb-4">
        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold block mb-1">
          Current Focus Log
        </span>
        <AnimatePresence mode="wait">
          {!isEditing ? (
            <motion.div
              key="view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-start group justify-between gap-2 p-2 rounded-xl border border-dashed border-white/10 hover:border-white/20 bg-white/2 cursor-pointer min-h-[38px] transition"
              onClick={() => setIsEditing(true)}
              id={`status-view-${member.id}`}
            >
              <p className="text-xs text-slate-350 font-medium italic truncate flex-1 self-center">
                "{member.statusMessage || 'No focus set'}"
              </p>
              <span className="text-slate-400 group-hover:text-indigo-400 p-0.5 mt-0.5 transition shrink-0">
                <Edit2 size={12} />
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="edit"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="flex items-center gap-1.5 p-1 bg-[#090e1f] border border-white/20 rounded-xl"
              id={`status-edit-${member.id}`}
            >
              <input
                id={`status-input-${member.id}`}
                type="text"
                value={tempStatus}
                onChange={(e) => setTempStatus(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full text-xs text-white px-2 py-1 outline-none font-medium italic bg-transparent placeholder-slate-500"
                placeholder="Set current focus message..."
                autoFocus
              />
              <div className="flex items-center gap-1 pr-1">
                <button
                  id={`status-save-${member.id}`}
                  onClick={handleSaveStatus}
                  className="p-1 text-emerald-400 hover:bg-emerald-500/10 rounded-lg cursor-pointer transition shrink-0"
                  title="Save Focus"
                >
                  <Check size={14} />
                </button>
                <button
                  id={`status-cancel-${member.id}`}
                  onClick={() => {
                    setTempStatus(member.statusMessage);
                    setIsEditing(false);
                  }}
                  className="p-1 text-slate-400 hover:bg-white/10 rounded-lg cursor-pointer transition shrink-0"
                  title="Cancel"
                >
                  <X size={14} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Meta Footer (Timezones, Updates & Deletion Actions) */}
      <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium pt-1">
        <div className="flex flex-wrap gap-x-3 gap-y-1 items-center">
          <div className="flex items-center gap-1" title={`Live time at ${member.timezone}`}>
            <Globe size={11} className="text-indigo-400 shrink-0 animation-spin" />
            <span className="font-mono text-[10px]">{member.timezone.split(' ')[0]}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock size={11} className="text-indigo-400 shrink-0" />
            <span className="font-mono text-[10px] text-indigo-300 font-bold">{localTime || '--:--'}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] leading-none opacity-80" title={`Synchronized at: ${member.lastUpdated}`}>
            Updated {formatRelativeTime(member.lastUpdated)}
          </span>
          
          <button
            id={`delete-btn-${member.id}`}
            onClick={handleDelete}
            title="Delete from Directory"
            className="p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition active:scale-95"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
