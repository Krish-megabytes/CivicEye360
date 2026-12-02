import { Trophy } from 'lucide-react';
import { Badge, EmptyState, ErrorState, PageHeader, Panel } from '../../components/ui/base';
import { useNgoBoard, useNgoLeaderboard } from '../../hooks/ngo';
import { pluralize } from '../../utils/format';

const MEDALS = [
  'bg-[#f7e4b6] text-[#7a5a10]',
  'bg-[#e7e7e2] text-[#5a5a52]',
  'bg-[#f0ddcb] text-[#7a5230]',
];

export function NgoLeaderboardPage() {
  const ranks = useNgoLeaderboard();
  const board = useNgoBoard();
  const stats = board.data?.stats;
  const entries = ranks.data ?? [];
  const current = entries.find((entry) => entry.ngoId === stats?.ngoId);
  const myRank = current ? entries.indexOf(current) + 1 : null;
  const topPoints = entries[0]?.points ?? 0;
  const isTopThree = myRank !== null && myRank <= 3;

  return (
    <>
      <PageHeader
        title="Leaderboard"
        description="Rankings are visible to every NGO. Only work approved by an administrator earns points."
      />
      {ranks.isError ? (
        <ErrorState message="The leaderboard could not be loaded." onRetry={() => void ranks.refetch()} />
      ) : null}

      <section aria-label="Your position" className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="relative overflow-hidden rounded-[16px] border border-accent/25 bg-gradient-to-br from-[#fffaf0] via-white to-white px-4 py-3.5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-ink-muted">Your points</p>
            <Trophy aria-hidden="true" className="size-4 text-accent" />
          </div>
          <p className="mt-1.5 text-[1.8rem] font-bold leading-none tabular-nums tracking-[-0.03em] text-ink">
            {(stats?.points ?? 0).toLocaleString()}
          </p>
          <p className="mt-1 text-[10.5px] text-ink-faint">Lifetime approved points</p>
        </div>
        <div className="rounded-[16px] border border-line bg-surface px-4 py-3.5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-ink-muted">Your rank</p>
            <span className="grid size-7 place-items-center rounded-[9px] bg-good-soft text-good">
              <Trophy aria-hidden="true" className="size-3.5" />
            </span>
          </div>
          <p className="mt-1.5 text-[1.8rem] font-bold leading-none tabular-nums tracking-[-0.03em] text-ink">
            {myRank ? `#${myRank}` : '—'}
          </p>
          <p className="mt-1 text-[10.5px] text-ink-faint">
            {entries.length ? `of ${entries.length} ranked NGOs` : 'No ranked NGOs yet'}
          </p>
        </div>
        <div className="rounded-[16px] border border-line bg-surface px-4 py-3.5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-ink-muted">Approved tasks</p>
            <span className="grid size-7 place-items-center rounded-[9px] bg-civic-tint text-civic">
              <Trophy aria-hidden="true" className="size-3.5" />
            </span>
          </div>
          <p className="mt-1.5 text-[1.8rem] font-bold leading-none tabular-nums tracking-[-0.03em] text-ink">
            {stats?.completedTasks ?? 0}
          </p>
          <p className="mt-1 text-[10.5px] text-ink-faint">
            {pluralize(stats?.pendingReview ?? 0, 'submission')} awaiting review
          </p>
        </div>
      </section>

      {entries.length >= 3 ? (
        <section aria-label="Top three NGOs" className="mb-4 grid gap-3 lg:grid-cols-[1.05fr_1fr]">
          <div className="relative overflow-hidden rounded-[18px] border border-accent/30 bg-gradient-to-br from-[#fff6e0] via-white to-white p-5 shadow-[0_1px_2px_rgba(15,30,53,0.04),0_22px_44px_-36px_rgba(120,80,10,0.45)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-8 size-32 rounded-full bg-[#f7e4b6]/40 blur-2xl"
            />
            <div className="relative flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-accent">
                <Trophy aria-hidden="true" className="size-3" />
                Leading NGO
              </span>
              {entries[0].ngoId === stats?.ngoId ? <Badge tone="civic">You</Badge> : null}
            </div>
            <p className="relative mt-3 truncate text-lg font-bold text-ink">{entries[0].name}</p>
            <p className="relative mt-0.5 text-[11px] text-ink-muted">
              {pluralize(entries[0].completedTasks, 'task')} approved
            </p>
            <p className="relative mt-3 flex items-baseline gap-1.5">
              <span className="text-[2.3rem] font-bold leading-none tabular-nums tracking-[-0.03em] text-ink">
                {entries[0].points.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-ink-muted">points</span>
            </p>
            <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-white/80">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-accent to-[#d99b2b]" />
            </div>
          </div>

          <div className="grid gap-3">
            {entries.slice(1, 3).map((entry, index) => (
              <div key={entry.ngoId} className="panel flex items-center gap-3 px-4 py-3">
                <span className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold ${MEDALS[index + 1]}`}>
                  {index + 2}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-ink">{entry.name}</p>
                    {entry.ngoId === stats?.ngoId ? <Badge tone="civic">You</Badge> : null}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-paper-deep">
                      <div
                        className="h-full rounded-full bg-civic/70"
                        style={{ width: `${topPoints ? Math.round((entry.points / topPoints) * 100) : 0}%` }}
                      />
                    </div>
                    <span className="shrink-0 text-[10px] tabular-nums text-ink-faint">
                      {entry.completedTasks} {entry.completedTasks === 1 ? 'task' : 'tasks'}
                    </span>
                  </div>
                </div>
                <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
                  {entry.points.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {current && !isTopThree ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-civic/20 bg-civic-tint px-4 py-3">
          <p className="text-xs font-semibold text-ink">
            You are ranked <span className="tabular-nums">#{myRank}</span> of {entries.length} NGOs
            with <span className="tabular-nums">{current.points.toLocaleString()}</span> points.
          </p>
          <span className="text-[10.5px] text-ink-muted">
            {pluralize(current.completedTasks, 'approved task')} counted
          </span>
        </div>
      ) : null}

      <Panel className="p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-ink">Full ranking</h2>
          <span className="text-[11px] text-ink-muted">{pluralize(entries.length, 'NGO')} ranked</span>
        </div>
        {entries.length ? (
          <>
            <div className="mt-3 grid grid-cols-[38px_1fr_auto] gap-3 border-b border-line pb-2 text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-faint">
              <span>Rank</span>
              <span>Organisation</span>
              <span className="text-right">Impact</span>
            </div>
            <ol className="divide-y divide-line">
              {entries.map((entry, index) => {
                const isCurrent = entry.ngoId === stats?.ngoId;
                return (
                  <li
                    key={entry.ngoId}
                    className={`grid grid-cols-[38px_1fr_auto] items-center gap-3 py-3 ${
                      isCurrent ? '-mx-2 rounded-[10px] bg-civic-tint px-2' : ''
                    }`}
                  >
                    <span
                      className={`grid size-6 place-items-center rounded-full text-[10.5px] font-bold tabular-nums ${
                        index < 3 ? MEDALS[index] : 'bg-paper text-ink-faint'
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-[13px] font-medium text-ink">{entry.name}</span>
                        {isCurrent ? <Badge tone="civic">You</Badge> : null}
                      </span>
                      <span className="mt-1 flex items-center gap-2">
                        <span className="h-1 w-full max-w-[180px] overflow-hidden rounded-full bg-paper-deep">
                          <span
                            className="block h-full rounded-full bg-civic/60"
                            style={{ width: `${topPoints ? Math.round((entry.points / topPoints) * 100) : 0}%` }}
                          />
                        </span>
                        <span className="shrink-0 text-[10px] text-ink-faint">
                          {entry.completedTasks} {entry.completedTasks === 1 ? 'task' : 'tasks'}
                        </span>
                      </span>
                    </span>
                    <span className="w-24 text-right">
                      <span className="block text-sm font-bold tabular-nums text-ink">
                        {entry.points.toLocaleString()}
                      </span>
                      <span className="block text-[9.5px] font-semibold uppercase tracking-wide text-ink-faint">
                        points
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </>
        ) : (
          <div className="mt-2">
            <EmptyState
              icon={<Trophy aria-hidden="true" className="size-4" />}
              title="No approved work yet"
              description="The first verified completion takes the top spot. Claim a task, upload evidence and wait for admin approval."
            />
          </div>
        )}
      </Panel>
      <p className="mt-3 text-[11px] text-ink-faint">
        Points scale with report priority: Low 25 · Medium 50 · High 75 · Urgent 100. An administrator can adjust the award at review.
      </p>
    </>
  );
}
