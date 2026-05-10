import { useMemo, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { deleteCandidate, getCandidates } from '../api/candidates';
import type { CandidateQuery } from '../api/types';
import { InlineEmpty, InlineError, PageHeader, Pager } from '../ui/components';

export function CandidatesListPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const limit = 20;

  const query = useMemo<CandidateQuery>(() => ({ page, limit, search: search.trim() || undefined }), [page, limit, search]);
  const q = useQuery({ queryKey: ['candidates', query], queryFn: () => getCandidates(query), placeholderData: keepPreviousData });

  const del = useMutation({
    mutationFn: (id: string) => deleteCandidate(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['candidates'] });
    },
  });

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Candidates"
        subtitle="Create, search, and manage candidates. Soft-deleted candidates never appear here."
        actions={
          <Link className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-extrabold hover:bg-accent/15" to="/candidates/new">
            New candidate
          </Link>
        }
      />

      <div className="overflow-hidden rounded-[18px] border border-white/10 bg-gradient-to-b from-white/5 to-white/0 shadow-card">
        <div className="border-b border-white/10 px-4 py-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted">Search</span>
              <input
                className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Name, email, location, phone…"
              />
            </label>
          </div>
        </div>

        {q.isLoading ? <div className="px-4 py-4 text-sm text-muted">Loading…</div> : null}
        {q.isError ? <InlineError message={(q.error as Error).message} /> : null}
        {q.data && q.data.data.length === 0 ? (
          <InlineEmpty
            title="No candidates"
            message={search.trim() ? 'No candidates match your search.' : 'Create your first candidate to get started.'}
            action={
              <Link className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-extrabold hover:bg-accent/15" to="/candidates/new">
                New candidate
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
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {q.data.data.map((c) => (
                    <tr key={c.id} className="border-t border-white/10">
                      <td className="px-4 py-3 font-extrabold">
                        <Link className="underline decoration-accent/40 underline-offset-4 hover:decoration-accent" to={`/candidates/${c.id}`}>
                          {c.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-mono text-sm text-muted">{c.email}</td>
                      <td className="px-4 py-3">{c.location ?? '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <Link className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold hover:bg-white/10" to={`/candidates/${c.id}/edit`}>
                            Edit
                          </Link>
                          <button
                            className="rounded-xl border border-danger/40 bg-danger/10 px-3 py-2 text-sm font-semibold hover:bg-danger/15 disabled:opacity-50"
                            type="button"
                            disabled={del.isPending}
                            onClick={() => {
                              if (!window.confirm(`Delete candidate "${c.name}"? (Soft delete)`)) return;
                              del.mutate(c.id);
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
