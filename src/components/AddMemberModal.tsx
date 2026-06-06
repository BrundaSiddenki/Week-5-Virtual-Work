import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, UserPlus, FileText, CheckCircle } from 'lucide-react';
import { Department } from '../types';

interface AddMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddMember: (memberData: {
    name: string;
    role: string;
    email: string;
    department: Department;
    timezone: string;
    available: boolean;
    statusMessage: string;
  }) => Promise<void>;
}

const DEPARTMENTS: Department[] = ['Engineering', 'Design', 'Product', 'Marketing', 'Operations'];

const TIMEZONES = [
  'PST (UTC -8)',
  'EST (UTC -5)',
  'GMT (UTC +0)',
  'GMT (UTC +1)',
  'IST (UTC +5.5)',
  'KST (UTC +9)'
];

export default function AddMemberModal({ isOpen, onClose, onAddMember }: AddMemberModalProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState<Department>('Engineering');
  const [timezone, setTimezone] = useState('EST (UTC -5)');
  const [statusMessage, setStatusMessage] = useState('Focused on onboarding tasks');
  const [available, setAvailable] = useState(true);
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Full Name is required';
    if (!role.trim()) newErrors.role = 'Role/Title is required';
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Valid Email is required';
    if (!statusMessage.trim()) newErrors.statusMessage = 'Status details are required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onAddMember({
        name: name.trim(),
        role: role.trim(),
        email: email.trim(),
        department,
        timezone,
        available,
        statusMessage: statusMessage.trim()
      });
      
      // Reset form variables
      setName('');
      setRole('');
      setEmail('');
      setDepartment('Engineering');
      setTimezone('EST (UTC -5)');
      setStatusMessage('Focused on onboarding tasks');
      setAvailable(true);
      setErrors({});
      onClose();
    } catch (err) {
      setErrors({ submit: 'Failed to create team member. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-40"
            id="modal-backdrop"
          />

          {/* Modal Overlay Shell */}
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="glass border border-white/10 rounded-3xl w-full max-w-lg shadow-2xl flex flex-col overflow-hidden bg-[#090e1f]/95 backdrop-blur-2xl"
              id="add-member-dialog"
            >
              {/* Header block with elegant brand */}
              <div className="bg-white/5 border-b border-white/10 px-6 py-5 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="bg-white/10 p-1.5 rounded-lg border border-white/10 text-emerald-400 animate-pulse">
                    <UserPlus size={18} />
                  </div>
                  <div>
                    <h3 className="text-md sm:text-lg font-display font-semibold">Add Team Member</h3>
                    <p className="text-[10px] text-slate-400 font-mono tracking-wider">RECRUITMENT DIRECTORY REGISTRATION</p>
                  </div>
                </div>
                <button
                  id="modal-close-btn"
                  onClick={onClose}
                  className="p-1.5 bg-white/5 border border-white/5 hover:bg-white/15 rounded-xl transition text-slate-200 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form implementation */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {errors.submit && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-xl font-semibold">
                    {errors.submit}
                  </div>
                )}

                {/* Name */}
                <div className="flex flex-col gap-1">
                  <label htmlFor="input-name" className="text-[10px] font-mono uppercase tracking-wider text-slate-450 font-bold">
                    Full Name
                  </label>
                  <input
                    id="input-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`px-3.5 py-2.5 glass-input rounded-xl text-sm placeholder-slate-400 outline-none text-slate-100 focus:ring-2 focus:ring-indigo-500/30 ${
                      errors.name ? 'border-rose-400/40 focus:ring-rose-400/20' : 'border-white/10'
                    }`}
                    placeholder="e.g. Liam Thompson"
                  />
                  {errors.name && <p className="text-[10px] text-rose-450 font-bold">{errors.name}</p>}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Email */}
                  <div className="flex flex-col gap-1">
                    <label htmlFor="input-email" className="text-[10px] font-mono uppercase tracking-wider text-slate-450 font-bold">
                      Email Address
                    </label>
                    <input
                      id="input-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`px-3.5 py-2.5 glass-input rounded-xl text-sm placeholder-slate-400 outline-none text-slate-100 focus:ring-2 focus:ring-indigo-500/30 ${
                        errors.email ? 'border-rose-400/40 focus:ring-rose-400/20' : 'border-white/10'
                      }`}
                      placeholder="liam.t@company.com"
                    />
                    {errors.email && <p className="text-[10px] text-rose-450 font-bold">{errors.email}</p>}
                  </div>

                  {/* Title */}
                  <div className="flex flex-col gap-1">
                    <label htmlFor="input-role" className="text-[10px] font-mono uppercase tracking-wider text-slate-450 font-bold">
                      Role / Position
                    </label>
                    <input
                      id="input-role"
                      type="text"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className={`px-3.5 py-2.5 glass-input rounded-xl text-sm placeholder-slate-400 outline-none text-slate-100 focus:ring-2 focus:ring-indigo-500/30 ${
                        errors.role ? 'border-rose-400/40 focus:ring-rose-400/20' : 'border-white/10'
                      }`}
                      placeholder="e.g. Senior Frontend Engineer"
                    />
                    {errors.role && <p className="text-[10px] text-rose-450 font-bold">{errors.role}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Department Hub */}
                  <div className="flex flex-col gap-1">
                    <label htmlFor="input-dept" className="text-[10px] font-mono uppercase tracking-wider text-slate-450 font-bold">
                      Department Hub
                    </label>
                    <select
                      id="input-dept"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value as Department)}
                      className="px-3.5 py-2.5 glass-input rounded-xl text-sm outline-none text-slate-100 border border-white/10 focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
                    >
                      {DEPARTMENTS.map(d => (
                        <option key={d} value={d} className="bg-[#090e1f] text-slate-100">{d}</option>
                      ))}
                    </select>
                  </div>

                  {/* World Timezone */}
                  <div className="flex flex-col gap-1">
                    <label htmlFor="input-timezone" className="text-[10px] font-mono uppercase tracking-wider text-slate-450 font-bold">
                      Working Timezone
                    </label>
                    <select
                      id="input-timezone"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="px-3.5 py-2.5 glass-input rounded-xl text-sm outline-none text-slate-100 border border-white/10 focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
                    >
                      {TIMEZONES.map(t => (
                        <option key={t} value={t} className="bg-[#090e1f] text-slate-100">{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Focus Status Text area */}
                <div className="flex flex-col gap-1">
                  <label htmlFor="input-status" className="text-[10px] font-mono uppercase tracking-wider text-slate-450 font-bold">
                    Initial Focus Status
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3 text-slate-400">
                      <FileText size={16} />
                    </span>
                    <input
                      id="input-status"
                      type="text"
                      value={statusMessage}
                      onChange={(e) => setStatusMessage(e.target.value)}
                      className={`w-full pl-10 pr-3.5 py-2.5 glass-input rounded-xl text-sm placeholder-slate-400 outline-none text-slate-100 focus:ring-2 focus:ring-indigo-500/30 ${
                        errors.statusMessage ? 'border-rose-450' : 'border-white/10'
                      }`}
                      placeholder="Reviewing feedback on UI widgets"
                    />
                  </div>
                  {errors.statusMessage && <p className="text-[10px] text-rose-500 font-bold">{errors.statusMessage}</p>}
                </div>

                {/* Available checkbox switch */}
                <div className="flex items-center justify-between p-3.5 bg-white/2 border border-white/5 rounded-xl">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-white">Available Status</span>
                    <span className="text-[10px] text-slate-450">Toggle active link online presence instantly</span>
                  </div>
                  <button
                    id="input-available-btn"
                    type="button"
                    onClick={() => setAvailable(!available)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-250 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                      available ? 'bg-emerald-500' : 'bg-white/10'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-250 ease-in-out ${
                        available ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="h-[1px] bg-white/10 my-2" />

                {/* Submit panel */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    id="submit-cancel-btn"
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-semibold text-slate-300 cursor-pointer transition"
                  >
                    Cancel
                  </button>
                  <button
                    id="submit-save-btn"
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 border border-indigo-500/30 hover:bg-indigo-50 hover:border-indigo-400/50 text-white rounded-xl text-sm font-semibold cursor-pointer shadow-md transition disabled:opacity-50"
                  >
                    {isSubmitting ? 'Registering...' : 'Register Member'}
                    <CheckCircle size={15} />
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
