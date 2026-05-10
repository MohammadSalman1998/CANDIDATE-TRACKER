import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createCandidate, getCandidate, updateCandidate } from '../api/candidates';
import type { CreateCandidateInput, UpdateCandidateInput } from '../api/types';
import { InlineError, PageHeader } from '../ui/components';

export function CandidateFormPage(props: { mode: 'create' | 'edit' }) {
  const qc = useQueryClient();
  const nav = useNavigate();
  const { id } = useParams();
  const candidateId = id ?? '';

  const q = useQuery({
    queryKey: ['candidate', candidateId],
    queryFn: () => getCandidate(candidateId),
    enabled: props.mode === 'edit' && Boolean(candidateId),
  });

  const initial = useMemo(() => {
    if (props.mode !== 'edit' || !q.data) return null;
    return q.data;
  }, [props.mode, q.data]);

  const [name, setName] = useState(initial?.name ?? '');
  const [email, setEmail] = useState(initial?.email ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [location, setLocation] = useState(initial?.location ?? '');
  const [linkedinUrl, setLinkedinUrl] = useState(initial?.linkedin_url ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');

  useEffect(() => {
    if (props.mode !== 'edit' || !q.data) return;
    setName(q.data.name);
    setEmail(q.data.email);
    setPhone(q.data.phone ?? '');
    setLocation(q.data.location ?? '');
    setLinkedinUrl(q.data.linkedin_url ?? '');
    setNotes(q.data.notes ?? '');
  }, [props.mode, q.data]);

  const create = useMutation({
    mutationFn: (payload: CreateCandidateInput) => createCandidate(payload),
    onSuccess: async (c) => {
      await qc.invalidateQueries({ queryKey: ['candidates'] });
      nav(`/candidates/${c.id}`);
    },
  });

  const update = useMutation({
    mutationFn: (payload: UpdateCandidateInput) => updateCandidate(candidateId, payload),
    onSuccess: async (c) => {
      await qc.invalidateQueries({ queryKey: ['candidates'] });
      await qc.invalidateQueries({ queryKey: ['candidate', candidateId] });
      nav(`/candidates/${c.id}`);
    },
  });

  const isSubmitting = create.isPending || update.isPending;
  const error = (create.error as Error | null) ?? (update.error as Error | null);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || null,
      location: location.trim() || null,
      linkedin_url: linkedinUrl.trim() || null,
      notes: notes.trim() || null,
    };

    if (props.mode === 'create') {
      create.mutate(payload);
    } else {
      update.mutate(payload);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={props.mode === 'create' ? 'New candidate' : 'Edit candidate'}
        subtitle="Clean, minimal profile fields. Email is unique."
        actions={
          <Link className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10" to={props.mode === 'edit' ? `/candidates/${candidateId}` : '/candidates'}>
            Cancel
          </Link>
        }
      />

      {q.isError ? <InlineError message={(q.error as Error).message} /> : null}
      {error ? <InlineError title="Submit failed" message={error.message} /> : null}

      <form className="rounded-[18px] border border-white/10 bg-gradient-to-b from-white/5 to-white/0 p-4 shadow-card" onSubmit={onSubmit}>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">Name *</span>
            <input
              className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">Email *</span>
            <input className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10" value={email} onChange={(e) => setEmail(e.target.value)} required type="email" />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">Phone</span>
            <input className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">Location</span>
            <input className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10" value={location} onChange={(e) => setLocation(e.target.value)} />
          </label>
          <label className="flex flex-col gap-2 md:col-span-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">LinkedIn URL</span>
            <input className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} />
          </label>
          <label className="flex flex-col gap-2 md:col-span-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">Notes</span>
            <textarea className="w-full rounded-xl border border-white/15 bg-bg0/40 px-3 py-2 text-sm outline-none focus:border-accent/50 focus:ring-4 focus:ring-accent/10" value={notes} onChange={(e) => setNotes(e.target.value)} rows={6} />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-extrabold hover:bg-accent/15 disabled:opacity-50" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : props.mode === 'create' ? 'Create candidate' : 'Save changes'}
          </button>
          {props.mode === 'edit' ? (
            <Link className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10" to={`/candidates/${candidateId}`}>
              Back to detail
            </Link>
          ) : (
            <Link className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10" to="/candidates">
              Back to list
            </Link>
          )}
        </div>
      </form>
    </div>
  );
}
