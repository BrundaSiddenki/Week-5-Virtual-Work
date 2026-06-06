export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  department: string;
  available: boolean;
  statusMessage: string;
  timezone: string;
  lastUpdated: string;
}

export interface ActivityLog {
  id: string;
  memberId: string;
  memberName: string;
  field: 'available' | 'statusMessage';
  oldValue: string;
  newValue: string;
  timestamp: string;
}

export type Department = 'All' | 'Engineering' | 'Design' | 'Product' | 'Marketing' | 'Operations';
export type AvailabilityFilter = 'All' | 'Available' | 'Away';
