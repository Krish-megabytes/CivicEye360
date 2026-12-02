import { ArrowUpRight, Building2, Camera, ClipboardList, Clock3, Coins, LayoutDashboard, Trophy } from 'lucide-react';
import type { ReactNode } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { LinkButton } from '../../components/ui/base';
import { useNgoBoard } from '../../hooks/ngo';

export function NgoLayout() {
  const { user } = useAuth();
  const board = useNgoBoard();
  const stats = board.data?.stats;
  const available = board.data?.available.length ?? 0;
  const activeClaims = stats?.activeTasks ?? 0;

  const nav = [
    { to: '/ngo', label: 'Overview', icon: LayoutDashboard, end: true, count: 0 },
    { to: '/ngo/tasks', label: 'Available tasks', icon: ClipboardList, end: false, count: available },
    { to: '/ngo/work', label: 'My work', icon: Camera, end: false, count: activeClaims },
    { to: '/ngo/leaderboard', label: 'Leaderboard', icon: Trophy, end: false, count: 0 },
  ];

  return (
    <div>
      <section
        aria-label="NGO workspace summary"
        className="mb-5 overflow-hidden rounded-[18px] border border-line bg-surface shadow-[0_1px_2px_rgba(15,30,53,0.04),0_20px_44px_-36px_rgba(15,30,53,0.5)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-civic-tint via-white to-white px-4 py-3.5 md:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-[13px] border border-white bg-white text-civic shadow-[0_6px_16px_-12px_rgba(37,99,235,0.9)]">
              <Building2 aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-ink-faint">
                NGO partner workspace
              </p>
              <p className="truncate text-[15px] font-bold leading-tight text-ink">
                {user?.name ?? 'Partner organisation'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <MetricChip
              icon={<Coins aria-hidden="true" className="size-3.5" />}
              label="Points"
              value={(stats?.points ?? 0).toLocaleString()}
              tone="accent"
            />
            <MetricChip
              icon={<Trophy aria-hidden="true" className="size-3.5" />}
              label="Rank"
              value={stats?.rank ? `#${stats.rank}` : '—'}
              tone="good"
            />
            <MetricChip
              icon={<Clock3 aria-hidden="true" className="size-3.5" />}
              label="In review"
              value={String(stats?.pendingReview ?? 0)}
              tone="civic"
            />
            <LinkButton to="/ngo/tasks" size="sm" className="ml-0.5">
              Find a task
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </LinkButton>
          </div>
        </div>

        <nav
          aria-label="NGO workspace"
          className="flex gap-1 overflow-x-auto border-t border-line bg-white/70 px-2 py-1.5 scrollbar-thin md:hidden"
        >
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `group inline-flex shrink-0 items-center gap-2 rounded-[10px] px-3 py-2 text-[12.5px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-civic text-white shadow-[0_8px_18px_-12px_rgba(37,99,235,0.9)]'
                      : 'text-ink-muted hover:bg-civic-tint hover:text-civic'
                  }`
                }
              >
                <Icon aria-hidden="true" className="size-3.5" />
                {item.label}
                {item.count > 0 ? (
                  <span className="rounded-full bg-white/25 px-1.5 py-0.5 text-[10px] font-bold tabular-nums leading-4">
                    {item.count}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </nav>
      </section>
      <Outlet />
    </div>
  );
}

function MetricChip({
  icon,
  label,
  value,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  tone: 'accent' | 'good' | 'civic';
}) {
  const tones = {
    accent: 'text-accent',
    good: 'text-good',
    civic: 'text-civic',
  } as const;
  return (
    <span className="inline-flex items-center gap-2 rounded-[10px] border border-line bg-surface px-2.5 py-1.5">
      <span className={tones[tone]}>{icon}</span>
      <span className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink-faint">{label}</span>
      <span className="text-xs font-bold tabular-nums text-ink">{value}</span>
    </span>
  );
}
