/**
 * Parse an offset from simple timezone strings like "PST (UTC -8)" or "KST (UTC +9)"
 */
export function getLocalTimeByTimezone(timezoneStr: string): string {
  try {
    const match = timezoneStr.match(/UTC\s*([+-]\d+)/i);
    if (!match) {
      return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    const offsetHours = parseInt(match[1], 10);
    const utcDate = new Date();
    const utcMillis = utcDate.getTime() + (utcDate.getTimezoneOffset() * 60000);
    const targetDate = new Date(utcMillis + (3600000 * offsetHours));
    return targetDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch (e) {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}

/**
 * Format timestamp into relative readable duration
 */
export function formatRelativeTime(isoString: string): string {
  try {
    const now = new Date();
    const past = new Date(isoString);
    const diffMs = now.getTime() - past.getTime();
    
    if (diffMs < 0) return "Just now";
    
    const diffSecs = Math.floor(diffMs / 1000);
    if (diffSecs < 60) return "Just now";
    
    const diffMins = Math.floor(diffSecs / 60);
    if (diffMins < 60) return `${diffMins}m ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "Yesterday";
    return `${diffDays}d ago`;
  } catch (e) {
    return "Recently";
  }
}

/**
 * Get color scheme based on user name initial to keep the UI beautiful
 */
export function getAvatarColors(name: string): { bg: string, text: string, ring: string } {
  const schemes = [
    { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", text: "text-emerald-700", ring: "ring-emerald-500/20" },
    { bg: "bg-blue-50 text-blue-700 border-blue-200", text: "text-blue-700", ring: "ring-blue-500/20" },
    { bg: "bg-indigo-50 text-indigo-700 border-indigo-200", text: "text-indigo-700", ring: "ring-indigo-500/20" },
    { bg: "bg-amber-50 text-amber-700 border-amber-200", text: "text-amber-700", ring: "ring-amber-500/20" },
    { bg: "bg-rose-50 text-rose-700 border-rose-200", text: "text-rose-700", ring: "ring-rose-500/20" },
    { bg: "bg-violet-50 text-violet-700 border-violet-200", text: "text-violet-700", ring: "ring-violet-500/20" },
    { bg: "bg-cyan-50 text-cyan-700 border-cyan-200", text: "text-cyan-700", ring: "ring-cyan-500/20" },
  ];
  
  // Deterministic selector based on uppercase letter ASCII
  const charCodeSum = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return schemes[charCodeSum % schemes.length];
}

/**
 * Capitalizes a string safely
 */
export function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
