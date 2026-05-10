import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { getCandidate } from '../api/candidates';
import type { CandidateDetail } from '../api/types';
import { InlineEmpty, InlineError, PageHeader } from '../ui/components';
import { formatDate } from '../ui/format';

export function CandidateDetailPage() {
  const { id } = useParams();
  const candidateId = id ?? '';

  const q = useQuery<CandidateDetail, Error>({
    queryKey: ['candidate', candidateId],
    queryFn: () => getCandidate(candidateId),
    enabled: Boolean(candidateId),
  });

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={q.data ? q.data.name : 'Candidate'}
        subtitle={q.data ? q.data.email : 'Loading candidate details…'}
        actions={
          q.data ? (
            <div className="flex flex-wrap items-center gap-2">
              <Link className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10" to="/candidates">
                Back
              </Link>
              <Link className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-extrabold hover:bg-accent/15" to={`/candidates/${q.data.id}/edit`}>
                Edit
              </Link>
              <Link className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10" to="/applications/new">
                New application
              </Link>
            </div>
          ) : (
            <Link className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10" to="/candidates">
              Back
            </Link>
          )
        }
      />

      {q.isLoading ? <div className="text-sm text-muted">Loading…</div> : null}
      {q.isError ? <InlineError message={(q.error as Error).message} /> : null}

      {q.data ? (
        <>
          <div className="overflow-hidden rounded-[18px] border border-white/10 bg-gradient-to-b from-white/5 to-white/0 shadow-card">
            <div className="border-b border-white/10 px-4 py-4">
              <div>
                <div className="font-extrabold">Profile</div>
                <div className="mt-1 text-sm text-muted">Core candidate information</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="text-xs uppercase tracking-widest text-muted">Name</div>
                <div className="mt-1 font-semibold">{q.data.name}</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="text-xs uppercase tracking-widest text-muted">Email</div>
                <div className="mt-1 font-mono text-sm text-muted">{q.data.email}</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="text-xs uppercase tracking-widest text-muted">Phone</div>
                <div className="mt-1">{q.data.phone ?? '—'}</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="text-xs uppercase tracking-widest text-muted">Location</div>
                <div className="mt-1">{q.data.location ?? '—'}</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 md:col-span-2">
                <div className="text-xs uppercase tracking-widest text-muted">LinkedIn</div>
                <div className="mt-1">
                  {q.data.linkedin_url ? (
                    <a className="underline decoration-accent/40 underline-offset-4 hover:decoration-accent" href={q.data.linkedin_url} target="_blank" rel="noreferrer">
                      {q.data.linkedin_url}
                    </a>
                  ) : (
                    '—'
                  )}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 md:col-span-2">
                <div className="text-xs uppercase tracking-widest text-muted">Notes</div>
                <div className="mt-1 whitespace-pre-wrap">{q.data.notes ?? '—'}</div>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-[18px] border border-white/10 bg-gradient-to-b from-white/5 to-white/0 shadow-card">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-4">
              <div>
                <div className="font-extrabold">Applications</div>
                <div className="mt-1 text-sm text-muted">All applications for this candidate</div>
              </div>
              <Link className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-extrabold hover:bg-accent/15" to="/applications/new">
                New application
              </Link>
            </div>

            {q.data.applications.length === 0 ? (
              <InlineEmpty message="No applications yet. Create the first one from the button above." />
            ) : (
              <div className="overflow-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="text-xs uppercase tracking-widest text-muted">
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Company</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Applied</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {q.data.applications.map((a) => (
                      <tr key={a.id} className="border-t border-white/10">
                        <td className="px-4 py-3 font-extrabold">{a.job_title}</td>
                        <td className="px-4 py-3">{a.company}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex rounded-full border border-accent2/40 bg-accent2/10 px-3 py-1 text-xs">{a.status}</span>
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
