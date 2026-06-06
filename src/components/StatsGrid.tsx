import { motion } from 'motion/react';
import { Users, UserCheck, Activity, Award } from 'lucide-react';
import { TeamMember, Department, AvailabilityFilter } from '../types';

interface StatsGridProps {
  members: TeamMember[];
  selectedDepartment: Department;
  setSelectedDepartment: (dept: Department) => void;
  selectedAvailability: AvailabilityFilter;
  setSelectedAvailability: (avail: AvailabilityFilter) => void;
}

export default function StatsGrid({
  members,
  selectedDepartment,
  setSelectedDepartment,
  selectedAvailability,
  setSelectedAvailability
}: StatsGridProps) {
  const totalCount = members.length;
  const availableCount = members.filter(m => m.available).length;
  const unavailableCount = totalCount - availableCount;
  const availabilityRate = totalCount > 0 ? Math.round((availableCount / totalCount) * 100) : 0;

  // Find the department with the highest percentage of available members
  const departmentsList: Department[] = ['Engineering', 'Design', 'Product', 'Marketing', 'Operations'];
  let bestDept = 'N/A';
  let bestDeptCount = 0;
  
  departmentsList.forEach(dept => {
    const deptMembers = members.filter(m => m.department === dept);
    const activeDeptMembers = deptMembers.filter(m => m.available);
    if (deptMembers.length > 0 && activeDeptMembers.length > bestDeptCount) {
      bestDeptCount = activeDeptMembers.length;
      bestDept = dept;
    }
  });

  const cards = [
    {
      id: "stat-total",
      label: "Team Members",
      value: totalCount,
      sub: "Registered in Directory",
      icon: Users,
      color: "from-blue-500/20 to-blue-600/20 text-blue-400 border-blue-500/30",
      dotColor: "bg-blue-400",
      onClick: () => {
        setSelectedDepartment('All');
        setSelectedAvailability('All');
      },
      isActive: selectedDepartment === 'All' && selectedAvailability === 'All'
    },
    {
      id: "stat-avail",
      label: "Available Now",
      value: availableCount,
      sub: `${unavailableCount} focus / away`,
      icon: UserCheck,
      color: "from-emerald-500/20 to-emerald-600/20 text-emerald-400 border-emerald-500/30",
      dotColor: "bg-emerald-400",
      onClick: () => {
        setSelectedAvailability('Available');
      },
      isActive: selectedAvailability === 'Available'
    },
    {
      id: "stat-rate",
      label: "Availability Rate",
      value: `${availabilityRate}%`,
      sub: "Collective team capacity",
      icon: Activity,
      color: "from-indigo-500/20 to-indigo-600/20 text-indigo-400 border-indigo-500/30",
      dotColor: "bg-indigo-400",
      onClick: null,
      isActive: false
    },
    {
      id: "stat-dept",
      label: "Most Active Hub",
      value: bestDept,
      sub: bestDeptCount > 0 ? `${bestDeptCount} active workspace links` : 'No active links',
      icon: Award,
      color: "from-amber-500/20 to-amber-600/20 text-amber-400 border-amber-500/30",
      dotColor: "bg-amber-400",
      onClick: () => {
        if (bestDept !== 'N/A') {
          setSelectedDepartment(bestDept as Department);
        }
      },
      isActive: selectedDepartment === bestDept
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            onClick={card.onClick ? card.onClick : undefined}
            className={`p-5 rounded-2xl glass glass-card-hover border relative overflow-hidden transition-all duration-300 ${
              card.onClick ? 'cursor-pointer hover:scale-[1.01]' : ''
            } ${card.isActive ? 'ring-2 ring-indigo-500/40 border-indigo-400/30 bg-white/5' : 'border-white/5'}`}
            id={card.id}
          >
            {/* Background design accents */}
            <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-white/2 blur-xl pointer-events-none" />
            
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
                {card.label}
              </span>
              <div className={`p-2 rounded-xl bg-gradient-to-br border ${card.color}`}>
                <Icon size={16} />
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-display font-semibold text-white tracking-tight">
                {card.value}
              </span>
            </div>
            
            <p className="text-xs text-slate-400 mt-2 flex items-center gap-1.5">
              <span className={`inline-block w-1.5 h-1.5 rounded-full ${card.dotColor} opacity-90 animate-pulse`} />
              {card.sub}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
