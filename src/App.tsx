import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Users, SlidersHorizontal, AlertCircle, RefreshCw } from 'lucide-react';

import Header from './components/Header';
import StatsGrid from './components/StatsGrid';
import FilterControls from './components/FilterControls';
import MemberCard from './components/MemberCard';
import LogsPanel from './components/LogsPanel';
import AddMemberModal from './components/AddMemberModal';

import { TeamMember, ActivityLog, Department, AvailabilityFilter } from './types';

export default function App() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  
  // State Filters
  const [selectedDepartment, setSelectedDepartment] = useState<Department>('All');
  const [selectedAvailability, setSelectedAvailability] = useState<AvailabilityFilter>('All');
  const [searchTerm, setSearchTerm] = useState('');
  
  // UI Panels
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isLoadingMembers, setIsLoadingMembers] = useState(true);
  const [isLoadingLogs, setIsLoadingLogs] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Fetch Team Directory from persistent Database
  const fetchMembers = useCallback(async (silent = false) => {
    if (!silent) setIsLoadingMembers(true);
    try {
      const res = await fetch('/api/members');
      if (!res.ok) throw new Error('Database connection failed');
      const data = await res.json();
      setMembers(data);
    } catch (err) {
      showToast('error', 'Failed to retrieve active team directory catalog');
    } finally {
      if (!silent) setIsLoadingMembers(false);
    }
  }, []);

  // Fetch Event Ledger from Database
  const fetchLogs = useCallback(async (silent = false) => {
    if (!silent) setIsLoadingLogs(true);
    try {
      const res = await fetch('/api/logs');
      if (!res.ok) throw new Error('Database logs connection failed');
      const data = await res.json();
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setIsLoadingLogs(false);
    }
  }, []);

  // Sync all states sequentially
  const handleFullSync = async () => {
    setIsSyncing(true);
    await Promise.all([fetchMembers(true), fetchLogs(true)]);
    setIsSyncing(false);
    showToast('success', 'Database records synchronized successfully');
  };

  useEffect(() => {
    fetchMembers();
    fetchLogs();
    
    // Auto refresh logs & availability lists every 15 seconds to simulate an active team environment
    const autoRefresh = setInterval(() => {
      fetchMembers(true);
      fetchLogs(true);
    }, 15000);
    
    return () => clearInterval(autoRefresh);
  }, [fetchMembers, fetchLogs]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Toggle Member Availability (MAIN CRITICAL CRITERIA: update database value & reflect visually)
  const handleToggleAvailability = async (id: string, currentAvailable: boolean) => {
    try {
      // Optimistic client-side switch for instant tactile responsiveness
      setMembers(prev =>
        prev.map(m => (m.id === id ? { ...m, available: !currentAvailable, lastUpdated: new Date().toISOString() } : m))
      );
      
      const res = await fetch(`/api/members/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ available: !currentAvailable })
      });
      
      if (!res.ok) throw new Error('Failed to synchronize status with server');
      
      // Update with server authoritative payload
      const updatedMember = await res.json();
      setMembers(prev => prev.map(m => (m.id === id ? updatedMember : m)));
      
      // Fetch fresh event ledgers immediately
      await fetchLogs(true);
      showToast('success', `${updatedMember.name} is now ${updatedMember.available ? 'Available' : 'Away'}`);
    } catch (err) {
      // Revert in case of failure
      await fetchMembers(true);
      showToast('error', 'Status toggle update refused by database');
    }
  };

  // Inline Focus Message Update (conditional rendering edit state triggers this)
  const handleUpdateStatusMessage = async (id: string, newMessage: string) => {
    try {
      // Optimistic update
      setMembers(prev =>
        prev.map(m => (m.id === id ? { ...m, statusMessage: newMessage, lastUpdated: new Date().toISOString() } : m))
      );
      
      const res = await fetch(`/api/members/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statusMessage: newMessage })
      });
      
      if (!res.ok) throw new Error();
      
      const updatedMember = await res.json();
      setMembers(prev => prev.map(m => (m.id === id ? updatedMember : m)));
      await fetchLogs(true);
      showToast('success', `Focus details updated for ${updatedMember.name}`);
    } catch (err) {
      await fetchMembers(true);
      showToast('error', 'Failed to publish status text edit');
      throw err;
    }
  };

  // Registry addition orchestration
  const handleCreateMember = async (memberData: any) => {
    try {
      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(memberData)
      });
      
      if (!res.ok) throw new Error();
      
      const newMember = await res.json();
      setMembers(prev => [...prev, newMember]);
      await fetchLogs(true);
      showToast('success', `Registered ${newMember.name} successfully into active hubs`);
    } catch (err) {
      showToast('error', 'Database refused member addition record');
      throw err;
    }
  };

  // Delete team member record
  const handleDeleteMember = async (id: string) => {
    try {
      const res = await fetch(`/api/members/${id}`, {
        method: 'DELETE'
      });
      
      if (!res.ok) throw new Error();
      
      setMembers(prev => prev.filter(m => m.id !== id));
      await fetchLogs(true);
      showToast('success', 'Member credentials removed cleanly from server directory');
    } catch (err) {
      showToast('error', 'Unable to delete directory member');
    }
  };

  // Filter Pipeline: evaluates search term matches, categorizations & availability states
  const filteredMembers = members.filter((member) => {
    // 1. Department tag match
    if (selectedDepartment !== 'All' && member.department !== selectedDepartment) {
      return false;
    }
    
    // 2. Availability toggle match
    if (selectedAvailability === 'Available' && !member.available) {
      return false;
    }
    if (selectedAvailability === 'Away' && member.available) {
      return false;
    }
    
    // 3. Search text criteria match
    if (searchTerm.trim() !== '') {
      const query = searchTerm.toLowerCase();
      const matchName = member.name.toLowerCase().includes(query);
      const matchRole = member.role.toLowerCase().includes(query);
      const matchEmail = member.email.toLowerCase().includes(query);
      const matchStatus = member.statusMessage.toLowerCase().includes(query);
      return matchName || matchRole || matchEmail || matchStatus;
    }
    
    return true;
  });

  const clearFilters = () => {
    setSelectedDepartment('All');
    setSelectedAvailability('All');
    setSearchTerm('');
  };

  return (
    <div className="min-h-screen text-slate-100 flex flex-col antialiased relative">
      {/* Ambient gradient mesh background */}
      <div className="mesh-bg" />

      {/* Dynamic Toast Feedback Overlay Container */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            transition={{ duration: 0.2 }}
            className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl glass text-sm font-semibold flex items-center gap-2 shadow-xl border-white/10 ${
              toastMessage.type === 'success'
                ? 'text-emerald-100 bg-emerald-950/40 border border-emerald-500/20'
                : 'text-rose-100 bg-rose-950/40 border border-rose-500/20'
            }`}
          >
            <div className={`w-2 h-2 rounded-full ${toastMessage.type === 'success' ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
            {toastMessage.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Brand header widget */}
      <Header />

      {/* Primary Dashboard Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-8">
        
        {/* Dynamic calculation banner */}
        <StatsGrid
          members={members}
          selectedDepartment={selectedDepartment}
          setSelectedDepartment={setSelectedDepartment}
          selectedAvailability={selectedAvailability}
          setSelectedAvailability={setSelectedAvailability}
        />

        {/* Searching & Categorization filter strip */}
        <FilterControls
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedDepartment={selectedDepartment}
          setSelectedDepartment={setSelectedDepartment}
          selectedAvailability={selectedAvailability}
          setSelectedAvailability={setSelectedAvailability}
          onAddMemberClick={() => setIsAddOpen(true)}
          onRefresh={handleFullSync}
          isRefreshing={isSyncing}
        />

        {/* Double-span content meshes */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          
          {/* List display section (occupies 3/4 space) */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-slate-450" />
                <h2 className="font-display font-semibold text-slate-200 text-sm tracking-tight">
                  Team Directory Roster ({filteredMembers.length})
                </h2>
              </div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold bg-white/5 border border-white/10 rounded-md px-2 py-1">
                Displaying Filters
              </span>
            </div>

            {isLoadingMembers ? (
              <div className="flex flex-col items-center justify-center py-24 glass rounded-3xl gap-3">
                <RefreshCw size={32} className="animate-spin text-indigo-400" />
                <p className="text-xs font-semibold text-slate-400 font-mono text-center">
                  Loading synchronizing records...
                </p>
              </div>
            ) : filteredMembers.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center text-center justify-center py-20 px-6 glass border border-dashed border-white/15 rounded-3xl"
              >
                <div className="bg-white/5 rounded-full p-4 border border-white/10 mb-4 text-slate-400">
                  <AlertCircle size={24} />
                </div>
                <h3 className="text-slate-200 font-display font-semibold text-md">No team members match search query</h3>
                <p className="text-slate-400 text-xs max-w-sm mt-1">
                  We scanned registered channels but couldn't locate matching records. Try loosening your tag selection or resetting keywords.
                </p>
                <button
                  id="reset-filter-btn"
                  onClick={clearFilters}
                  className="mt-5 px-4 py-2 bg-indigo-600/70 border border-indigo-500/30 hover:bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:border-indigo-400 transition active:scale-95 cursor-pointer shadow-xs"
                >
                  Clear All Filters
                </button>
              </motion.div>
            ) : (
              <motion.div
                layout
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <AnimatePresence mode="popLayout">
                  {filteredMembers.map((member) => (
                    <MemberCard
                      key={member.id}
                      member={member}
                      onToggleAvailability={handleToggleAvailability}
                      onUpdateStatusMessage={handleUpdateStatusMessage}
                      onDeleteMember={handleDeleteMember}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </div>

          {/* Activity Logs Feed Sidebar (occupies 1/4 space) */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-2 justify-between">
              <span className="text-slate-400 text-xs font-semibold flex items-center gap-1">
                <Calendar size={13} /> Active Logs feed
              </span>
              <button
                id="sync-logs-btn"
                onClick={() => fetchLogs()}
                className="text-[10px] font-mono text-indigo-400 hover:text-indigo-300 hover:underline flex items-center gap-0.5"
              >
                Refresh Log Event list
              </button>
            </div>
            <LogsPanel logs={logs} isLoading={isLoadingLogs} />
          </div>

        </div>
      </main>

      {/* Registry Panel slide-over drawer modal */}
      <AddMemberModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAddMember={handleCreateMember}
      />
    </div>
  );
}
