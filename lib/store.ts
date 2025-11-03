/* Simple in-memory store (demo + serverless safe). For production, replace with DB. */

export type Lead = { id: string; name?: string; phone: string; notes?: string };
export type CallLog = {
  id: string;
  leadId: string;
  phone: string;
  status: 'queued' | 'in-progress' | 'completed' | 'failed' | 'no-answer';
  startedAt?: string;
  endedAt?: string;
  transcript?: string;
  result?: string;
  providerCallSid?: string;
};

export type Campaign = {
  id: string;
  script: string;
  fromNumber?: string;
  createdAt: string;
};

class MemoryStore {
  leads: Map<string, Lead> = new Map();
  calls: Map<string, CallLog> = new Map();
  campaigns: Map<string, Campaign> = new Map();

  addLeads(leads: Lead[]) {
    leads.forEach(l => this.leads.set(l.id, l));
    return this.listLeads();
  }

  listLeads() { return Array.from(this.leads.values()); }

  upsertCall(call: CallLog) {
    this.calls.set(call.id, call);
  }

  listCalls(limit = 200) { return Array.from(this.calls.values()).sort((a, b) => (b.startedAt || '').localeCompare(a.startedAt || '')).slice(0, limit); }

  createCampaign(script: string, fromNumber?: string) {
    const campaign: Campaign = { id: crypto.randomUUID(), script, fromNumber, createdAt: new Date().toISOString() };
    this.campaigns.set(campaign.id, campaign);
    return campaign;
  }

  getCampaign(id: string) { return this.campaigns.get(id); }
}

// Singleton instance across module reloads in dev
const globalAny = globalThis as any;
export const store: MemoryStore = globalAny.__NOIDA_STORE__ || new MemoryStore();
if (!globalAny.__NOIDA_STORE__) globalAny.__NOIDA_STORE__ = store;

export function toE164(phone: string) {
  const digits = phone.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) return digits;
  // naive: assume India (+91) if 10 digits; else return as-is
  if (/^\d{10}$/.test(digits)) return `+91${digits}`;
  return digits;
}
