import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { cx } from './format';

export function AppShell(props: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-atmosphere text-text">
      <header className="sticky top-0 z-10 border-b border-white/10 bg-bg0/50 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <div
              className="h-9 w-9 rounded-xl border border-white/15 bg-gradient-to-br from-white/10 to-white/0 shadow-card"
              aria-hidden="true"
            />
            <div>
              <div className="text-sm font-extrabold tracking-tight">Candidate Tracker</div>
              <div className="text-xs text-muted">Dashboard • Candidates • Applications</div>
            </div>
          </div>

          <nav className="flex items-center gap-2">
            <Link to="/" className="rounded-xl border border-transparent px-3 py-2 text-sm text-muted hover:border-white/15 hover:bg-white/5 hover:text-text">
              Dashboard
            </Link>
            <Link to="/candidates" className="rounded-xl border border-transparent px-3 py-2 text-sm text-muted hover:border-white/15 hover:bg-white/5 hover:text-text">
              Candidates
            </Link>
            <Link to="/applications" className="rounded-xl border border-transparent px-3 py-2 text-sm text-muted hover:border-white/15 hover:bg-white/5 hover:text-text">
              Applications
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-5 py-6">{props.children}</main>
    </div>
  );
}

export function PageHeader(props: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">{props.title}</h1>
        {props.subtitle ? <p className="mt-1 text-sm text-muted">{props.subtitle}</p> : null}
      </div>
      {props.actions ? <div className="flex flex-wrap items-center gap-2">{props.actions}</div> : null}
    </div>
  );
}

export function Card(props: { title: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="rounded-[18px] border border-white/10 bg-gradient-to-b from-white/5 to-white/0 p-4 shadow-card">
      <div className="text-xs font-semibold uppercase tracking-widest text-muted">{props.title}</div>
      <div className="mt-2 text-2xl font-extrabold">{props.value}</div>
      {props.hint ? <div className="mt-1 text-xs text-muted">{props.hint}</div> : null}
    </div>
  );
}

export function InlineError(props: { title?: string; message: string }) {
  return (
    <div className="rounded-[18px] border border-white/10 bg-danger/10 p-4 shadow-card" role="alert">
      <div className="font-extrabold">{props.title ?? 'Error'}</div>
      <div className="mt-1 text-sm text-muted">{props.message}</div>
    </div>
  );
}

export function InlineEmpty(props: { title?: string; message: string; action?: ReactNode }) {
  return (
    <div className="rounded-[18px] border border-white/10 bg-accent/10 p-4 shadow-card">
      <div className="font-extrabold">{props.title ?? 'Nothing here yet'}</div>
      <div className="mt-1 text-sm text-muted">{props.message}</div>
      {props.action ? <div className="mt-3">{props.action}</div> : null}
    </div>
  );
}

export function Pager(props: { page: number; limit: number; total: number; onPage: (page: number) => void }) {
  const totalPages = Math.max(1, Math.ceil(props.total / props.limit));
  const canPrev = props.page > 1;
  const canNext = props.page < totalPages;

  return (
    <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-3">
      <button
        className={cx(
          'rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold hover:bg-white/10',
          !canPrev && 'opacity-50 hover:bg-white/5',
        )}
        type="button"
        disabled={!canPrev}
        onClick={() => props.onPage(props.page - 1)}
      >
        Prev
      </button>
      <div className="text-sm text-muted">
        Page <span className="font-extrabold text-text">{props.page}</span> / {totalPages} · {props.total} total
      </div>
      <button
        className={cx(
          'rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold hover:bg-white/10',
          !canNext && 'opacity-50 hover:bg-white/5',
        )}
        type="button"
        disabled={!canNext}
        onClick={() => props.onPage(props.page + 1)}
      >
        Next
      </button>
    </div>
  );
}
