export type CompanyStatus = 'ACTIVE' | 'INACTIVE';
export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'CONVERTED' | 'LOST';
export type LeadRating = 'HOT' | 'WARM' | 'COLD';
export type ActivityType = 'CALL' | 'MEETING' | 'EMAIL' | 'FOLLOW_UP';
export type Stage = 'PROSPECTING' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST';

export const LEAD_STATUSES: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'LOST'];
export const LEAD_RATINGS: LeadRating[] = ['HOT', 'WARM', 'COLD'];
export const ACTIVITY_TYPES: ActivityType[] = ['CALL', 'MEETING', 'EMAIL', 'FOLLOW_UP'];
export const STAGES: Stage[] = ['PROSPECTING', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'];

export interface Company {
  companyId?: number;
  companyName: string;
  industry?: string;
  website?: string;
  city?: string;
  phone?: string;
  status: CompanyStatus;
}

export interface Contact {
  contactId?: number;
  company: Partial<Company>;
  firstName: string;
  lastName: string;
  designation?: string;
  email: string;
  phone?: string;
}

export interface Lead {
  leadId?: number;
  leadSource: string;
  company: Partial<Company>;
  contact?: Partial<Contact> | null;
  assignedTo: string;
  createdDate?: string;
  status: LeadStatus;
  rating: LeadRating;
  notes?: string;
}

export interface Activity {
  activityId?: number;
  lead: Partial<Lead>;
  activityType: ActivityType;
  subject: string;
  dueDate: string;
  completedDate?: string | null;
  outcome?: string | null;
  notes?: string;
}

export interface Opportunity {
  opportunityId?: number;
  lead: Partial<Lead>;
  opportunityName: string;
  estimatedValue: number;
  expectedCloseDate: string;
  stage: Stage;
  probability: number;
}

export interface DashboardSummary {
  totalCompanies: number;
  totalContacts: number;
  totalLeads: number;
  totalOpportunities: number;
  leadsByStatus: Record<string, number>;
  pipelineByStage: Record<string, number>;
  openPipelineValue: number;
  weightedPipelineValue: number;
  wonValue: number;
  upcomingActivities: number;
  overdueActivities: number;
  completedActivities: number;
}
