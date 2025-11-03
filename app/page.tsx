"use client";

import Papa from 'papaparse';
import { useEffect, useMemo, useState } from 'react';

type Lead = {
  id: string;
  name?: string;
  phone: string;
  notes?: string;
};

type CallLog = {
  id: string;
  leadId: string;
  phone: string;
  status: string;
  startedAt?: string;
  endedAt?: string;
  transcript?: string;
  result?: string;
};

export default function Page() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const [script, setScript] = useState<string>(
    'Hi, this is Noida Hub. We have premium units available near Noida Sector 62. Are you interested in a quick 2-minute overview?'
  );
  const [fromNumber, setFromNumber] = useState<string>('');
  const [isDialing, setIsDialing] = useState<boolean>(false);
  const [logs, setLogs] = useState<CallLog[]>([]);
  const [simulate, setSimulate] = useState<boolean>(true);

  useEffect(() => {
    fetch('/api/leads').then(r => r.json()).then(setLeads).catch(() => {});
    fetch('/api/calls').then(r => r.json()).then(setLogs).catch(() => {});
    fetch('/api/health').then(r => r.json()).then((d) => setSimulate(Boolean(d.simulate))).catch(() => {});
  }, []);

  const totalLeads = leads.length;

  const uploadCsv = async (file: File) => {
    setFileName(file.name);
    const text = await file.text();
    const parsed = Papa.parse(text, { header: true });
    const rows = parsed.data as any[];
    const normalized: Lead[] = rows
      .map((r, idx) => ({
        id: crypto.randomUUID(),
        name: r.name || r.Name || r.fullName || undefined,
        phone: String(r.phone || r.Phone || r.mobile || r.Mobile || '').trim(),
        notes: r.notes || r.Notes || undefined
      }))
      .filter(r => /\d{7,}/.test(r.phone));

    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ leads: normalized })
    });
    const newLeads = await res.json();
    setLeads(newLeads);
  };

  const startBulkCalls = async () => {
    setIsDialing(true);
    try {
      const res = await fetch('/api/calls/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ script, fromNumber: fromNumber || undefined })
      });
      const data = await res.json();
      setLogs(data.logs);
    } finally {
      setIsDialing(false);
    }
  };

  const pending = useMemo(() => logs.filter(l => l.status === 'queued' || l.status === 'in-progress').length, [logs]);

  return (
    <div className="space-y-8">
      <div className="grid md:grid-cols-3 gap-6">
        <div className="card p-6">
          <div className="text-white/70 text-sm mb-2">Leads</div>
          <div className="text-3xl font-semibold">{totalLeads}</div>
          <div className="text-white/50 text-xs mt-1">Uploaded: {fileName || '?'}</div>
        </div>
        <div className="card p-6">
          <div className="text-white/70 text-sm mb-2">Active Calls</div>
          <div className="text-3xl font-semibold">{pending}</div>
          <div className="text-white/50 text-xs mt-1">Simulation: {simulate ? 'ON' : 'OFF'}</div>
        </div>
        <div className="card p-6">
          <div className="text-white/70 text-sm mb-2">Brand</div>
          <div className="text-3xl font-semibold">Noida Hub</div>
          <div className="text-white/50 text-xs mt-1">Automatic Calling Agents</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-semibold">Upload Leads (CSV)</div>
                <div className="text-white/60 text-sm">Columns: name, phone, notes</div>
              </div>
              <label className="btn btn-secondary cursor-pointer">
                <input type="file" accept=".csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadCsv(f); }} />
                Upload CSV
              </label>
            </div>
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.slice(0, 8).map(lead => (
                    <tr key={lead.id}>
                      <td className="text-white/90">{lead.name || '?'}</td>
                      <td className="text-white/90">{lead.phone}</td>
                      <td className="text-white/70">{lead.notes || '?'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card p-6 space-y-4">
            <div className="text-lg font-semibold">Call Script</div>
            <textarea className="input h-40" value={script} onChange={(e) => setScript(e.target.value)} />
            <div className="grid md:grid-cols-3 gap-3">
              <input className="input md:col-span-2" placeholder="From number (e.g. +1XXXXXXXXXX) ? optional" value={fromNumber} onChange={(e) => setFromNumber(e.target.value)} />
              <button className="btn btn-primary" onClick={startBulkCalls} disabled={isDialing || totalLeads === 0}>
                {isDialing ? 'Starting?' : 'Start Bulk Calls'}
              </button>
            </div>
            <div className="text-white/60 text-xs">If Twilio env vars are not set, calls run in simulation mode.</div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-6 space-y-2">
            <div className="text-lg font-semibold">Recent Calls</div>
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {logs.slice(0, 25).map(log => (
                <div key={log.id} className="rounded-lg bg-white/5 border border-white/10 p-3">
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-white/90">{log.phone}</div>
                    <div className="text-xs px-2 py-1 rounded bg-white/10 text-white/80">{log.status}</div>
                  </div>
                  {log.result && <div className="text-white/70 text-sm mt-1">{log.result}</div>}
                </div>
              ))}
              {logs.length === 0 && <div className="text-white/60 text-sm">No calls yet.</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
