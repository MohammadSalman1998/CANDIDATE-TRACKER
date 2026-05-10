import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getDashboard } from '../api/dashboard';
import type { DashboardMetrics } from '../api/types';
import { Card, InlineError, InlineEmpty, PageHeader } from '../ui/components';
import { formatDate, formatPercent } from '../ui/format';

export function DashboardPage() {
  const q = useQuery<DashboardMetrics, Error>({ queryKey: ['dashboard'], queryFn: getDashboard });

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Dashboard"
        subtitle="At-a-glance metrics and the latest activity."
        actions={
          <div className="flex items-center gap-2">
            <Link className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-extrabold hover:bg-accent/15" to="/candidates">
              View candidates
            </Link>
            <Link className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10" to="/applications">
              View applications
            </Link>
          </div>
        }
      />

      {q.isLoading ? (
        <div className="h-24 rounded-[18px] border border-white/10 bg-gradient-to-r from-white/5 via-white/10 to-white/5 [background-size:240%_100%] animate-[shimmer_1.3s_ease-in-out_infinite]" />
      ) : null}
      {q.isError ? <InlineError message={(q.error as Error).message} /> : null}
      {q.data ? (
        <>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
            <Card title="Total candidates" value={<span className="mono">{q.data.totalCandidates}</span>} />
            <Card title="Total applications" value={<span className="mono">{q.data.totalApplications}</span>} />
            <Card title="Hired this month" value={<span className="mono">{q.data.hiredThisMonth}</span>} />
            <Card title="Rejection rate" value={<span className="mono">{formatPercent(q.data.rejectionRate)}</span>} />
          </div>

          <div className="overflow-hidden rounded-[18px] border border-white/10 bg-gradient-to-b from-white/5 to-white/0 shadow-card">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-4">
              <div>
                <div className="font-extrabold">Applications by status</div>
                <div className="mt-1 text-sm text-muted">Server-aggregated distribution</div>
              </div>
            </div>
            <div className="px-3 py-2">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={Object.entries(q.data.byStatus).map(([name, count]) => ({ name, count }))}
                  margin={{ top: 10, right: 16, bottom: 6, left: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="name" tickMargin={8} />
                  <YAxis allowDecimals={false} width={40} />
                  <Tooltip cursor={{ opacity: 0.2 }} />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="overflow-hidden rounded-[18px] border border-white/10 bg-gradient-to-b from-white/5 to-white/0 shadow-card">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-4">
              <div>
                <div className="font-extrabold">Latest applications</div>
                <div className="mt-1 text-sm text-muted">Most recently created</div>
              </div>
              <Link className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold hover:bg-white/10" to="/applications">
                Open list
              </Link>
            </div>
            {q.data.latestApplications.length === 0 ? (
              <InlineEmpty message="No applications yet. Seed the database, or create one from the Applications page." />
            ) : (
              <div className="overflow-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="text-xs uppercase tracking-widest text-muted">
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Company</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Candidate</th>
                      <th className="px-4 py-3">Applied</th>
                      <th className="px-4 py-3 text-right" />
                    </tr>
                  </thead>
                  <tbody>
                    {q.data.latestApplications.map((a) => (
                      <tr key={a.id} className="border-t border-white/10">
                        <td className="px-4 py-3 font-extrabold">{a.job_title}</td>
                        <td className="px-4 py-3">{a.company}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex rounded-full border border-accent2/40 bg-accent2/10 px-3 py-1 text-xs">{a.status}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold">{a.candidate.name}</div>
                          <div className="font-mono text-xs text-muted">{a.candidate.email}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-sm text-muted">{formatDate(a.applied_at)}</td>
                        <td className="px-4 py-3 text-right">
                          <Link className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold hover:bg-white/10" to={`/applications/${a.id}/edit`}>
                            Edit
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
