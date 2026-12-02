import { useQueryClient } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock3,
  Coins,
  MapPin,
  Trophy,
  TrendingUp,
} from 'lucide-react';
import { api } from '../../api';
import { useAuth } from '../../auth/AuthContext';
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  LinkButton,
  Panel,
  PriorityBadge,
} from '../../components/ui/base';
import { useNgoBoard, useNgoLeaderboard } from '../../hooks/ngo';
import { useCategories } from '../../hooks/queries';
import { categoryLabel, formatRelative, pluralize } from '../../utils/format';

export function NgoOverviewPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const board = useNgoBoard();
  const ranks = useNgoLeaderboard();
  const categories = useCategories();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const stats = board.data?.stats;
  const mine = board.data?.mine ?? [];
  const active = mine.filter((task) => task.status === 'claimed' || task.status === 'rejected');
  const opportunities = [...(board.data?.available ?? [])]
    .sort((a, b) => b.suggestedPoints - a.suggestedPoints)
    .slice(0, 3);

  const entries = ranks.data ?? [];
  const myIndex = entries.findIndex((entry) => entry.ngoId === stats?.ngoId);
  const ahead = myIndex > 0 ? entries[myIndex - 1] : null;
  const toNext = ahead ? Math.max(0, ahead.points - (stats?.points ?? 0) + 1) : 0;
  const progress = myIndex === 0
    ? 100
    : ahead
      ? Math.min(100, Math.round(((stats?.points ?? 0) / Math.max(ahead.points, 1)) * 100))
      : 0;
  const progressLabel = myIndex === 0 ? 'Top of the board' : ahead ? `To rank #${myIndex}` : 'Not ranked yet';
  const progressValue = myIndex === 0 ? 'Highest score' : ahead ? `${toNext} pts left` : 'Submit work to rank';

  async function claim(reportId: string) {
    setBusy(reportId);
    setError('');
    try {
      await api.ngo.claim(reportId);
      await queryClient.invalidateQueries({ queryKey: ['ngo'] });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Task could not be claimed.');
    } finally {
      setBusy('');
    }
  }

  return (
    <>
      {error ? <Alert tone="error" className="mb-4">{error}</Alert> : null}
      {stats?.needsCorrections ? (
        <Alert tone="warning" title={`${pluralize(stats.needsCorrections, 'task')} need corrections`} className="mb-4">
          Read the reviewer feedback, add new photos and resubmit.{' '}
          <Link to="/ngo/work" className="font-semibold text-civic underline">Open my work</Link>
        </Alert>
      ) : null}
      {stats?.pendingReview ? (
        <Alert tone="info" title={`${pluralize(stats.pendingReview, 'submission')} waiting for review`} className="mb-4">
          An administrator is checking your evidence. Points appear once the work is approved.{' '}
          <Link to="/ngo/work" className="font-semibold text-civic underline">View submissions</Link>
        </Alert>
      ) : null}

      <section
        aria-label="Your NGO summary"
        className="relative overflow-hidden rounded-[20px] border border-line bg-surface shadow-[0_1px_2px_rgba(15,30,53,0.04),0_24px_50px_-40px_rgba(15,30,53,0.5)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-24 h-48 bg-[radial-gradient(600px_180px_at_15%_0%,#e8f0ff_0%,rgba(232,240,255,0)_75%)]"
        />
        <div className="relative grid gap-5 p-5 md:grid-cols-[1fr_330px] md:items-center md:p-6">
          <div className="min-w-0">
            <p className="eyebrow">Your verified impact</p>
            <h1 className="display mt-2 text-[2rem] leading-[1.08] text-ink md:text-[2.35rem]">
              Welcome back, {user?.name ?? 'partner'}.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
              Your verified impact, live work and the highest-value open tasks — all measured from
              approved evidence, not activity.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <LinkButton to="/ngo/tasks">
                Find a task
                <ArrowRight aria-hidden="true" className="size-4" />
              </LinkButton>
              <LinkButton to="/ngo/work" variant="secondary">
                <Camera aria-hidden="true" className="size-4" />
                My work
              </LinkButton>
              {active.length ? (
                <span className="text-[11px] font-semibold text-ink-faint">
                  {pluralize(active.length, 'open claim')} in progress
                </span>
              ) : null}
            </div>
          </div>

          <div className="rounded-[16px] border border-civic/20 bg-gradient-to-br from-white via-civic-tint/50 to-[#e3edff] p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[9.5px] font-bold uppercase tracking-[0.15em] text-civic/80">
                  Verified impact
                </p>
                <p className="mt-1.5 flex items-baseline gap-1.5">
                  <span className="text-[2.1rem] font-bold leading-none tabular-nums tracking-[-0.03em] text-ink">
                    {(stats?.points ?? 0).toLocaleString()}
                  </span>
                  <span className="text-xs font-semibold text-ink-muted">points</span>
                </p>
              </div>
              <div className="flex flex-col items-center rounded-[12px] border border-white bg-white px-2.5 py-1.5 shadow-sm">
                <Trophy aria-hidden="true" className="size-3.5 text-accent" />
                <span className="mt-1 text-[13px] font-bold leading-none tabular-nums text-ink">
                  {stats?.rank ? `#${stats.rank}` : '—'}
                </span>
                <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wide text-ink-faint">
                  rank
                </span>
              </div>
            </div>

            <div className="mt-3.5">
              <div className="flex items-center justify-between text-[10px] font-semibold text-ink-muted">
                <span className="inline-flex items-center gap-1">
                  <TrendingUp aria-hidden="true" className="size-3" />
                  {progressLabel}
                </span>
                <span className="tabular-nums">{progressValue}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/80">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-civic to-civic-bright transition-[width] duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <dl className="mt-3.5 grid grid-cols-2 gap-2 border-t border-white/70 pt-3 text-[11px]">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 aria-hidden="true" className="size-3.5 text-good" />
                <dt className="text-ink-muted">Approved</dt>
                <dd className="ml-auto font-bold tabular-nums text-ink">{stats?.completedTasks ?? 0}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock3 aria-hidden="true" className="size-3.5 text-warn" />
                <dt className="text-ink-muted">In review</dt>
                <dd className="ml-auto font-bold tabular-nums text-ink">{stats?.pendingReview ?? 0}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section aria-label="Work pipeline" className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <PipelineCard
          label="Active claims"
          value={stats?.activeTasks ?? 0}
          hint="Tasks you own right now"
          to="/ngo/work"
          icon={<Camera aria-hidden="true" className="size-3.5" />}
          tone="civic"
        />
        <PipelineCard
          label="Awaiting review"
          value={stats?.pendingReview ?? 0}
          hint="Evidence with an administrator"
          to="/ngo/work"
          icon={<Clock3 aria-hidden="true" className="size-3.5" />}
          tone="warn"
        />
        <PipelineCard
          label="Approved tasks"
          value={stats?.completedTasks ?? 0}
          hint="Counted toward your points"
          to="/ngo/work"
          icon={<CheckCircle2 aria-hidden="true" className="size-3.5" />}
          tone="good"
        />
        <PipelineCard
          label="Needs corrections"
          value={stats?.needsCorrections ?? 0}
          hint={stats?.needsCorrections ? 'Resubmit to recover the points' : 'Nothing flagged'}
          to="/ngo/work"
          icon={<Coins aria-hidden="true" className="size-3.5" />}
          tone="accent"
        />
      </section>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Panel className="p-4 md:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold text-ink">Continue your work</h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Claimed tasks still waiting on your evidence.
                </p>
              </div>
              <Link to="/ngo/work" className="text-xs font-semibold text-civic hover:underline">
                All my work
              </Link>
            </div>

            <div className="mt-3 space-y-2.5">
              {active.slice(0, 3).map((task) => {
                const rejected = task.status === 'rejected';
                return (
                  <article
                    key={task.id}
                    className={`relative overflow-hidden rounded-[13px] border p-3.5 transition-colors ${
                      rejected
                        ? 'border-warn/30 bg-warn-soft/50'
                        : 'border-line bg-paper/60 hover:border-civic/35'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 w-[3px] ${rejected ? 'bg-warn' : 'bg-civic/60'}`}
                    />
                    <div className="flex flex-wrap items-start justify-between gap-3 pl-1.5">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[14px] font-semibold leading-snug text-ink">{task.title}</p>
                          {task.priority ? <PriorityBadge priority={task.priority} /> : null}
                        </div>
                        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-muted">
                          <span className="font-mono text-[10px] text-ink-faint">{task.reportId}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin aria-hidden="true" className="size-3" />
                            {task.address}
                          </span>
                        </p>
                        <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] text-ink-faint">
                          <span className="inline-flex items-center gap-1">
                            <Camera aria-hidden="true" className="size-3" />
                            {task.evidence.length
                              ? pluralize(task.evidence.length, 'photo')
                              : 'No evidence yet'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Claimed {formatRelative(task.createdAt)}</span>
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <Badge tone={rejected ? 'warn' : 'civic'}>
                          {rejected ? 'Changes requested' : 'Claimed'}
                        </Badge>
                        <span className="text-[10px] font-semibold tabular-nums text-ink-faint">
                          {task.suggestedPoints} pts on approval
                        </span>
                        <LinkButton to="/ngo/work" size="sm" variant={rejected ? 'primary' : 'secondary'}>
                          {rejected ? 'Fix and resubmit' : 'Continue'}
                        </LinkButton>
                      </div>
                    </div>
                  </article>
                );
              })}
              {active.length === 0 ? (
                <EmptyState
                  icon={<Camera aria-hidden="true" className="size-4" />}
                  title="No active claims"
                  description="Pick an open task to start working on a civic issue near your team."
                  action={<LinkButton to="/ngo/tasks" size="sm">Browse tasks</LinkButton>}
                />
              ) : null}
            </div>
          </Panel>

          <Panel className="p-4 md:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold text-ink">Best open tasks</h2>
                <p className="mt-0.5 text-xs text-ink-muted">High-value work you can claim right now.</p>
              </div>
              <Link to="/ngo/tasks" className="text-xs font-semibold text-civic hover:underline">
                See all {board.data?.available.length ?? 0}
              </Link>
            </div>

            <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
              {opportunities.map((task) => (
                <article
                  key={task.id}
                  className="group flex flex-col rounded-[13px] border border-line bg-surface p-3 transition-all hover:-translate-y-0.5 hover:border-civic/40 hover:shadow-[0_14px_28px_-24px_rgba(15,30,53,0.6)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <PriorityBadge priority={task.priority} />
                    <span className="text-[13px] font-bold leading-none tabular-nums text-accent">
                      {task.suggestedPoints}
                      <span className="ml-0.5 text-[9px] font-semibold uppercase text-accent/80">pts</span>
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-[13px] font-semibold leading-snug text-ink">
                    {task.title}
                  </p>
                  <p className="mt-1 text-[10.5px] font-medium text-civic">
                    {categoryLabel(categories.data, task.category)}
                  </p>
                  <p className="mt-1 flex items-start gap-1 text-[10.5px] leading-snug text-ink-faint">
                    <MapPin aria-hidden="true" className="mt-0.5 size-3 shrink-0" />
                    <span className="line-clamp-2">{task.address}</span>
                  </p>
                  <Button
                    className="mt-3 w-full"
                    size="sm"
                    loading={busy === task.id}
                    disabled={Boolean(busy)}
                    onClick={() => void claim(task.reportId)}
                  >
                    Claim task
                  </Button>
                </article>
              ))}
              {opportunities.length === 0 ? (
                <p className="rounded-[12px] border border-dashed border-line px-3 py-6 text-center text-xs text-ink-muted sm:col-span-3">
                  No open tasks right now. New reports appear here after review.
                </p>
              ) : null}
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel className="p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-ink">Top NGOs</h2>
              <span className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">Points</span>
            </div>
            <ol className="mt-1 divide-y divide-line">
              {entries.slice(0, 5).map((entry, index) => {
                const isCurrent = entry.ngoId === stats?.ngoId;
                return (
                  <li
                    key={entry.ngoId}
                    className={`flex items-center justify-between gap-2 py-2.5 ${
                      isCurrent ? '-mx-2 rounded-[10px] bg-civic-tint px-2' : ''
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className={`grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                          index === 0
                            ? 'bg-[#f7e4b6] text-[#7a5a10]'
                            : index === 1
                              ? 'bg-[#e7e7e2] text-[#5a5a52]'
                              : index === 2
                                ? 'bg-[#f0ddcb] text-[#7a5230]'
                                : 'bg-paper text-ink-faint'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span className="min-w-0 truncate text-[12.5px] font-medium text-ink">{entry.name}</span>
                      {isCurrent ? <Badge tone="civic">You</Badge> : null}
                    </span>
                    <span className="shrink-0 text-xs font-bold tabular-nums text-ink-soft">
                      {entry.points.toLocaleString()}
                    </span>
                  </li>
                );
              })}
            </ol>
            {entries.length === 0 ? (
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                No approved work yet. The first verified completion takes the top spot.
              </p>
            ) : null}
            <LinkButton to="/ngo/leaderboard" variant="secondary" size="sm" className="mt-3 w-full">
              Full ranking
            </LinkButton>
          </Panel>

          <Panel className="border-civic/15 bg-gradient-to-br from-civic-tint/70 to-white p-4">
            <p className="eyebrow">How points work</p>
            <ol className="mt-2.5 space-y-3">
              {[
                ['Claim', 'Take an open report that fits your team.'],
                ['Show the work', 'Upload photos of the finished site and a summary.'],
                ['Get verified', 'An admin checks every photo, then points are awarded.'],
              ].map(([title, detail], index) => (
                <li key={title} className="flex gap-2.5">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white font-mono text-[10px] font-bold text-civic shadow-sm">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-[11.5px] font-semibold leading-tight text-ink">{title}</p>
                    <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-muted">{detail}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-3 border-t border-line/80 pt-2 text-[10px] leading-relaxed text-ink-faint">
              Points scale with report priority: Low 25 · Medium 50 · High 75 · Urgent 100.
            </p>
          </Panel>
        </div>
      </div>
    </>
  );
}

function PipelineCard({
  label,
  value,
  hint,
  to,
  icon,
  tone,
}: {
  label: string;
  value: number;
  hint: string;
  to: string;
  icon: ReactNode;
  tone: 'civic' | 'warn' | 'good' | 'accent';
}) {
  const tones = {
    civic: 'bg-civic-tint text-civic',
    warn: 'bg-warn-soft text-warn',
    good: 'bg-good-soft text-good',
    accent: 'bg-accent-soft text-accent',
  } as const;
  return (
    <Link
      to={to}
      className="panel group block px-4 py-3.5 transition-all hover:-translate-y-0.5 hover:border-civic/40 hover:shadow-[0_16px_30px_-26px_rgba(15,30,53,0.6)]"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold leading-tight text-ink-muted">{label}</p>
        <span className={`grid size-7 place-items-center rounded-[9px] ${tones[tone]}`}>{icon}</span>
      </div>
      <p className="mt-2 text-[1.7rem] font-bold leading-none tabular-nums tracking-[-0.03em] text-ink">
        {value}
      </p>
      <p className="mt-1.5 text-[10.5px] leading-relaxed text-ink-faint">{hint}</p>
    </Link>
  );
}
