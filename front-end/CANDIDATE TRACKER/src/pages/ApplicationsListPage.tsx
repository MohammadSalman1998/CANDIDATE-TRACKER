import { useMemo, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { deleteApplication, getApplications } from '../api/applications';
import type { ApplicationQuery, ApplicationStatus } from '../api/types';
import { useDebounce } from '../lib/debounce';
import { InlineEmpty, InlineError, PageHeader, Pager } from '../ui/components';
import { formatDate } from '../ui/format';

const statuses: Array<ApplicationStatus | ''> = ['', 'applied', 'screening', 'interview', 'offer', 'hired', 'rejected'];

export function ApplicationsListPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [status, setStatus] = useState<ApplicationStatus | ''>('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const limit = 20;

  const query = useMemo<ApplicationQuery>(
    () => ({
      page,
      limit,
      search: debouncedSearch.trim() || undefined,
      status: status || undefined,
      from: from || undefined,
      to: to || undefined,
    }),
    [page, limit, debouncedSearch, status, from, to],
  );

  const q = useQuery({ queryKey: ['applications', query], queryFn: () => getApplications(query), placeholderData: keepPreviousData });

  const del = useMutation({
    mutationFn: (id: string) => deleteApplication(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['applications'] });
      await qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Applications"
        subtitle="Cross-entity search runs on the server (application + candidate fields)."
        actions={
          <Link className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-extrabold hover:bg-accent/15" to="/applications/new">
            New application
          </Link>
        }
      />

      <div className="overflow-hidden rounded-[18px] border border-white/10 bg-gradient-to-b from-white/5 to-white/0 shadow-card">
        <div className="border-b border-white/10 px-4 py-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
            <label className="flex flex-col gap-2 md:col-span-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted">Search</span>
              <input
                className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Job title, company, notes, candidate name/email/location…"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted">Status</span>
              <select
                className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as ApplicationStatus | '');
                  setPage(1);
                }}
              >
                {statuses.map((s) => (
                  <option key={s || 'all'} value={s}>
                    {s ? s : 'all'}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted">From</span>
              <input
                className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10"
                type="date"
                value={from}
                onChange={(e) => {
                  setFrom(e.target.value);
                  setPage(1);
                }}
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted">To</span>
              <input
                className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10"
                type="date"
                value={to}
                onChange={(e) => {
                  setTo(e.target.value);
                  setPage(1);
                }}
              />
            </label>
          </div>
        </div>

        {q.isLoading ? <div className="px-4 py-4 text-sm text-muted">Loading…</div> : null}
        {q.isError ? <InlineError message={(q.error as Error).message} /> : null}

        {q.data && q.data.data.length === 0 ? (
          <InlineEmpty
            title="No results"
            message="No applications match your search/filters."
            action={
              <Link className="btn primary" to="/applications/new">
                New application
              </Link>
            }
          />
        ) : null}

        {q.data && q.data.data.length > 0 ? (
          <>
            <div className="overflow-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="text-xs uppercase tracking-widest text-muted">
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Company</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Candidate</th>
                    <th className="px-4 py-3">Applied</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {q.data.data.map((a) => (
                    <tr key={a.id} className="border-t border-white/10">
                      <td className="px-4 py-3 font-extrabold">{a.job_title}</td>
                      <td className="px-4 py-3">{a.company}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded-full border border-accent2/40 bg-accent2/10 px-3 py-1 text-xs">{a.status}</span>
                      </td>
                      <td className="px-4 py-3">
                        <Link className="underline decoration-accent/40 underline-offset-4 hover:decoration-accent" to={`/candidates/${a.candidate.id}`}>
                          {a.candidate.name}
                        </Link>
                        <div className="mt-1 font-mono text-xs text-muted">{a.candidate.email}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-sm text-muted">{formatDate(a.applied_at)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <Link className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold hover:bg-white/10" to={`/applications/${a.id}/edit`}>
                            Edit
                          </Link>
                          <button
                            className="rounded-xl border border-danger/40 bg-danger/10 px-3 py-2 text-sm font-semibold hover:bg-danger/15 disabled:opacity-50"
                            type="button"
                            disabled={del.isPending}
                            onClick={() => {
                              if (!window.confirm(`Delete application "${a.job_title}" @ ${a.company}?`)) return;
                              del.mutate(a.id);
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager page={q.data.page} limit={q.data.limit} total={q.data.total} onPage={setPage} />
          </>
        ) : null}
      </div>
    </div>
  );
}
