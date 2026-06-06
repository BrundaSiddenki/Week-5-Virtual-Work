import { Search, UserPlus, Filter, RefreshCw } from 'lucide-react';
import { Department, AvailabilityFilter } from '../types';

interface FilterControlsProps {
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  selectedDepartment: Department;
  setSelectedDepartment: (dept: Department) => void;
  selectedAvailability: AvailabilityFilter;
  setSelectedAvailability: (avail: AvailabilityFilter) => void;
  onAddMemberClick: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

const DEPARTMENTS: Department[] = ['All', 'Engineering', 'Design', 'Product', 'Marketing', 'Operations'];
const AVAILABILITIES: AvailabilityFilter[] = ['All', 'Available', 'Away'];

export default function FilterControls({
  searchTerm,
  setSearchTerm,
  selectedDepartment,
  setSelectedDepartment,
  selectedAvailability,
  setSelectedAvailability,
  onAddMemberClick,
  onRefresh,
  isRefreshing
}: FilterControlsProps) {
  return (
    <div className="glass border border-white/10 rounded-2xl p-5 mb-6 shadow-2xl relative">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Search Input Bar */}
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 animate-pulse">
            <Search size={18} />
          </span>
          <input
            id="member-search"
            type="text"
            placeholder="Search by name, role, email, or active status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 glass-input rounded-xl text-sm placeholder-slate-400 text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500/30 transition duration-200"
          />
        </div>

        {/* Sync & Launch Panel Buttons */}
        <div className="flex items-center gap-2 self-end lg:self-auto">
          <button
            id="refresh-btn"
            onClick={onRefresh}
            disabled={isRefreshing}
            className={`p-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 text-slate-300 transition-all ${
              isRefreshing ? 'opacity-50' : 'active:scale-95'
            } cursor-pointer`}
            title="Force Sync Database State"
          >
            <RefreshCw size={18} className={`${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
          
          <button
            id="add-member-btn"
            onClick={onAddMemberClick}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 border border-indigo-500/30 hover:bg-indigo-500 hover:border-indigo-400/50 text-white rounded-xl text-sm font-medium transition active:scale-95 cursor-pointer shadow-md"
          >
            <UserPlus size={16} />
            <span>Add Member</span>
          </button>
        </div>
      </div>

      <div className="h-[1px] bg-white/10 my-4" />

      {/* Categories & Availability Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Department Filters */}
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1">
            <Filter size={10} /> Department Hubs
          </span>
          <div className="flex flex-wrap gap-1.5">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept}
                id={`dept-tab-${dept.toLowerCase()}`}
                onClick={() => setSelectedDepartment(dept)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition border ${
                  selectedDepartment === dept
                    ? 'bg-indigo-600 border-indigo-500/50 text-white shadow-md'
                    : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10 text-slate-300'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>

        {/* Availability Status Tabs */}
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
            Availability Switch
          </span>
          <div className="flex p-0.5 bg-white/5 border border-white/10 rounded-xl w-fit">
            {AVAILABILITIES.map((avail) => (
              <button
                key={avail}
                id={`avail-tab-${avail.toLowerCase()}`}
                onClick={() => setSelectedAvailability(avail)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  selectedAvailability === avail
                    ? 'bg-indigo-600/95 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {avail}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
