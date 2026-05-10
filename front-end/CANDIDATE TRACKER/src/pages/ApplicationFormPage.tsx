import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createApplication, getApplication, updateApplication } from '../api/applications';
import { getCandidates } from '../api/candidates';
import type { ApplicationStatus, CreateApplicationInput, UpdateApplicationInput } from '../api/types';
import { useDebounce } from '../lib/debounce';
import { InlineEmpty, InlineError, PageHeader } from '../ui/components';

const statuses: ApplicationStatus[] = ['applied', 'screening', 'interview', 'offer', 'hired', 'rejected'];

export function ApplicationFormPage(props: { mode: 'create' | 'edit' }) {
  const qc = useQueryClient();
  const nav = useNavigate();
  const { id } = useParams();
  const applicationId = id ?? '';

  const aq = useQuery({
    queryKey: ['application', applicationId],
    queryFn: () => getApplication(applicationId),
    enabled: props.mode === 'edit' && Boolean(applicationId),
  });

  const [candidateSearch, setCandidateSearch] = useState('');
  const debouncedCandidateSearch = useDebounce(candidateSearch, 250);

  const candidatesQ = useQuery({
    queryKey: ['candidates', { page: 1, limit: 20, search: debouncedCandidateSearch.trim() || undefined }],
    queryFn: () => getCandidates({ page: 1, limit: 20, search: debouncedCandidateSearch.trim() || undefined }),
  });

  const [candidateId, setCandidateId] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [status, setStatus] = useState<ApplicationStatus>('applied');
  const [appliedAt, setAppliedAt] = useState('');
  const [salaryExpectation, setSalaryExpectation] = useState('');
  const [source, setSource] = useState('');
  const [notes, setNotes] = useState('');

  const loaded = useMemo(() => (props.mode === 'edit' ? aq.data : null), [props.mode, aq.data]);

  useEffect(() => {
    if (!loaded) return;
    setCandidateId(loaded.candidate.id);
    setJobTitle(loaded.job_title);
    setCompany(loaded.company);
    setStatus(loaded.status);
    setAppliedAt(loaded.applied_at.slice(0, 10));
    setSalaryExpectation(loaded.salary_expectation ? String(loaded.salary_expectation) : '');
    setSource(loaded.source ?? '');
    setNotes(loaded.notes ?? '');
  }, [loaded]);

  const create = useMutation({
    mutationFn: (payload: CreateApplicationInput) => createApplication(payload),
    onSuccess: async (a) => {
      await qc.invalidateQueries({ queryKey: ['applications'] });
      await qc.invalidateQueries({ queryKey: ['dashboard'] });
      nav(`/applications/${a.id}/edit`);
    },
  });

  const update = useMutation({
    mutationFn: (payload: UpdateApplicationInput) => updateApplication(applicationId, payload),
    onSuccess: async (a) => {
      await qc.invalidateQueries({ queryKey: ['applications'] });
      await qc.invalidateQueries({ queryKey: ['application', applicationId] });
      await qc.invalidateQueries({ queryKey: ['dashboard'] });
      nav(`/applications/${a.id}/edit`);
    },
  });

  const isSubmitting = create.isPending || update.isPending;
  const error = (create.error as Error | null) ?? (update.error as Error | null);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      candidate_id: candidateId,
      job_title: jobTitle.trim(),
      company: company.trim(),
      status,
      applied_at: appliedAt,
      salary_expectation: salaryExpectation.trim() ? Number(salaryExpectation) : null,
      source: source.trim() ? source.trim() : null,
      notes: notes.trim() ? notes.trim() : null,
    };

    if (props.mode === 'create') {
      create.mutate(payload);
    } else {
      update.mutate(payload);
    }
  };

  const candidateOptions = candidatesQ.data?.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={props.mode === 'create' ? 'New application' : 'Edit application'}
        subtitle="Applications belong to candidates. Search and select a candidate first."
        actions={
          props.mode === 'edit' && aq.data ? (
            <div className="flex flex-wrap items-center gap-2">
              <Link className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10" to={`/candidates/${aq.data.candidate.id}`}>
                Back to {aq.data.candidate.name}
              </Link>
              <Link className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10" to="/applications">
                List
              </Link>
            </div>
          ) : (
            <Link className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10" to="/applications">
              Cancel
            </Link>
          )
        }
      />

      {aq.isError ? <InlineError message={(aq.error as Error).message} /> : null}
      {error ? <InlineError title="Submit failed" message={error.message} /> : null}

      <form className="rounded-[18px] border border-white/10 bg-gradient-to-b from-white/5 to-white/0 p-4 shadow-card" onSubmit={onSubmit}>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <label className="flex flex-col gap-2 md:col-span-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">Candidate *</span>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              <input
                className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10"
                value={candidateSearch}
                onChange={(e) => setCandidateSearch(e.target.value)}
                placeholder="Search candidates…"
              />
              <select
                className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10"
                value={candidateId}
                onChange={(e) => setCandidateId(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select candidate…
                </option>
                {candidateOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {c.email}
                  </option>
                ))}
              </select>
            </div>
            {candidatesQ.isLoading ? <div className="text-sm text-muted">Loading candidates…</div> : null}
            {candidatesQ.data && candidateOptions.length === 0 ? (
              <InlineEmpty
                title="No candidates found"
                message="Create a candidate first, then come back to create an application."
                action={
                  <Link className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-extrabold hover:bg-accent/15" to="/candidates/new">
                    New candidate
                  </Link>
                }
              />
            ) : null}
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">Job title *</span>
            <input className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} required />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">Company *</span>
            <input className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10" value={company} onChange={(e) => setCompany(e.target.value)} required />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">Status *</span>
            <select
              className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10"
              value={status}
              onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">Applied at *</span>
            <input
              className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10"
              type="date"
              value={appliedAt}
              onChange={(e) => setAppliedAt(e.target.value)}
              required
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">Salary expectation</span>
            <input
              className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10"
              inputMode="numeric"
              value={salaryExpectation}
              onChange={(e) => setSalaryExpectation(e.target.value)}
              placeholder="e.g. 60000"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">Source</span>
            <input
              className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="LinkedIn, referral…"
            />
          </label>

          <label className="flex flex-col gap-2 md:col-span-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">Notes</span>
            <textarea
              className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={6}
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-extrabold hover:bg-accent/15 disabled:opacity-50" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : props.mode === 'create' ? 'Create application' : 'Save changes'}
          </button>
          <Link className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10" to="/applications">
            Back to list
          </Link>
        </div>
      </form>
    </div>
  );
}
