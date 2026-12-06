import React, { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { adminService } from '../services/adminService.js';
import { useToast } from '../hooks/useToast.js';
import { formatDate, getApiErrorMessage } from '../utils/formatters.js';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';

export function AdminPage() {
  const toast = useToast();
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [logs, setLogs] = useState([]);
  const [subjectForm, setSubjectForm] = useState({ name: '', code: '' });
  const [universityForm, setUniversityForm] = useState({ name: '', shortName: '' });

  const loadAll = async () => {
    try {
      const [aRes, uRes, rRes, lRes] = await Promise.all([
        adminService.getAnalytics(),
        adminService.listUsers(),
        adminService.listReports(),
        adminService.listAuditLogs(),
      ]);
      setAnalytics(aRes.data);
      setUsers(uRes.data.users || []);
      setReports(rRes.data.reports || []);
      setLogs(lRes.data.logs || []);
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleBlockUser = async (u) => {
    try {
      await adminService.updateUser(u._id, { isBlocked: !u.isBlocked });
      toast(u.isBlocked ? 'User unblocked' : 'User suspended', 'success');
      loadAll();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleRoleChange = async (u, role) => {
    try {
      await adminService.updateUser(u._id, { role });
      toast(`Role updated to ${role}`, 'success');
      loadAll();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleAddUniversity = async (e) => {
    e.preventDefault();
    try {
      await adminService.createUniversity(universityForm);
      setUniversityForm({ name: '', shortName: '' });
      toast('University added to taxonomy', 'success');
      loadAll();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    try {
      await adminService.createSubject(subjectForm);
      setSubjectForm({ name: '', code: '' });
      toast('Subject added to taxonomy', 'success');
      loadAll();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  const resolveReport = async (id, status) => {
    try {
      await adminService.resolveReport(id, status);
      toast(`Report marked ${status}`, 'success');
      loadAll();
    } catch (err) {
      toast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-ink">
          <ShieldCheck className="h-5 w-5 text-lavender" />
          Admin Operations Console
        </h1>
        <p className="mt-0.5 text-sm text-ink-secondary">
          Live platform metrics, user moderation, taxonomy, and immutable audit logs.
        </p>
      </div>

      {analytics && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {Object.entries(analytics.totals).map(([key, val]) => (
              <Card key={key} className="p-4">
                <p className="text-[11px] uppercase tracking-wider text-ink-muted">{key}</p>
                <p className="mt-1 font-mono text-xl font-bold text-ink">{val}</p>
              </Card>
            ))}
          </div>

          <Card className="p-5">
            <h2 className="mb-4 text-sm font-semibold text-ink">Notes & Downloads by Subject</h2>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.notesBySubject}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                  <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="notes" fill="#3B5B8C" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-7">
          <h2 className="mb-3 text-sm font-semibold text-ink">User Management</h2>
          <div className="max-h-72 space-y-2 overflow-y-auto">
            {users.map((u) => (
              <div key={u._id} className="flex items-center justify-between rounded-lg border border-border p-2.5 text-xs">
                <div>
                  <p className="font-semibold text-ink">{u.name} <Badge tone="neutral">{u.role}</Badge></p>
                  <p className="text-ink-muted">{u.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={u.role}
                    onChange={(e) => handleRoleChange(u, e.target.value)}
                    aria-label={`Change role for ${u.name}`}
                    className="h-8 rounded-lg border border-border bg-surface px-2 text-xs text-ink"
                  >
                    <option value="student">student</option>
                    <option value="mentor">mentor</option>
                    <option value="moderator">moderator</option>
                    <option value="admin">admin</option>
                  </select>
                  <Button
                    size="sm"
                    variant={u.isBlocked ? 'secondary' : 'danger'}
                    onClick={() => toggleBlockUser(u)}
                  >
                    {u.isBlocked ? 'Unblock' : 'Suspend'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4 p-5 lg:col-span-5">
          <h2 className="text-sm font-semibold text-ink">Add Subject Taxonomy</h2>
          <form onSubmit={handleAddSubject} className="flex gap-2">
            <Input
              placeholder="Subject name"
              required
              value={subjectForm.name}
              onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
            />
            <Input
              placeholder="Code"
              value={subjectForm.code}
              onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
            />
            <Button type="submit" size="sm">Add</Button>
          </form>

          <form onSubmit={handleAddUniversity} className="flex gap-2">
            <Input
              placeholder="University name"
              required
              value={universityForm.name}
              onChange={(e) => setUniversityForm({ ...universityForm, name: e.target.value })}
            />
            <Input
              placeholder="Short"
              value={universityForm.shortName}
              onChange={(e) => setUniversityForm({ ...universityForm, shortName: e.target.value })}
            />
            <Button type="submit" size="sm" variant="secondary">Add</Button>
          </form>

          <h3 className="pt-2 text-sm font-semibold text-ink">Moderation Reports</h3>
          <div className="max-h-44 space-y-2 overflow-y-auto">
            {reports.length === 0 ? (
              <p className="text-xs text-ink-muted">No reports submitted.</p>
            ) : (
              reports.map((r) => (
                <div key={r._id} className="flex items-center justify-between rounded-lg border border-border p-2.5 text-xs">
                  <div>
                    <p className="font-medium text-ink">{r.reason}</p>
                    <p className="text-ink-muted">{r.targetType} • {r.status}</p>
                  </div>
                  {r.status === 'open' && (
                    <Button size="sm" variant="secondary" onClick={() => resolveReport(r._id, 'resolved')}>
                      Resolve
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="mb-3 text-sm font-semibold text-ink">Recent Audit Logs</h2>
        <div className="max-h-56 space-y-1.5 overflow-y-auto text-xs">
          {logs.map((l) => (
            <div key={l._id} className="flex items-center justify-between border-b border-border py-1.5">
              <span className="font-mono text-ink">{l.action}</span>
              <span className="text-ink-secondary">{l.actorId?.email || 'Admin'}</span>
              <span className="text-ink-muted">{formatDate(l.createdAt)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
