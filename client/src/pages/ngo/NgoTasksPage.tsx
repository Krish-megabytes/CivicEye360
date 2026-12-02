import { useQueryClient } from '@tanstack/react-query';
import { useMemo, useState, type ReactNode } from 'react';
import { CalendarDays, ClipboardList, Flame, MapPin, Search, Sparkles } from 'lucide-react';
import { api } from '../../api';
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Field,
  Input,
  PageHeader,
  Panel,
  PriorityBadge,
  Select,
} from '../../components/ui/base';
import { useNgoBoard } from '../../hooks/ngo';
import { useCategories } from '../../hooks/queries';
import { categoryLabel, formatRelative, pluralize } from '../../utils/format';

export function NgoTasksPage() {
  const queryClient = useQueryClient();
  const board = useNgoBoard();
  const categories = useCategories();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [sort, setSort] = useState<'points' | 'newest'>('points');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const available = board.data?.available ?? [];
  const urgent = available.filter((task) => task.priority === 'Urgent').length;
  const pointsOnTable = available.reduce((total, task) => total + task.suggestedPoints, 0);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const rows = available.filter((task) => {
      if (category && task.category !== category) return false;
      if (priority && task.priority !== priority) return false;
      if (!term) return true;
      return [task.title, task.description, task.address, task.reportId, task.category]
        .join(' ')
        .toLowerCase()
        .includes(term);
    });
    return rows.sort((a, b) =>
      sort === 'points'
        ? b.suggestedPoints - a.suggestedPoints
        : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [available, category, priority, search, sort]);

  async function claim(reportId: string) {
    setBusy(reportId);
    setError('');
    setNotice('');
    try {
      await api.ngo.claim(reportId);
      setNotice(`${reportId} is now yours. Open "My work" to upload evidence.`);
      await queryClient.invalidateQueries({ queryKey: ['ngo'] });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Task could not be claimed.');
    } finally {
      setBusy('');
    }
  }

  const filtersActive = Boolean(search || category || priority);
  const clearFilters = () => {
    setSearch('');
    setCategory('');
    setPriority('');
  };

  return (
    <>
      <PageHeader
        title="Available tasks"
        description="Open civic reports you can take on. Claiming is exclusive — the first NGO to claim a task owns it."
      />
      {error ? <Alert tone="error" className="mb-4">{error}</Alert> : null}
      {notice ? <Alert tone="info" title="Task claimed" className="mb-4">{notice}</Alert> : null}
      {board.isError ? (
        <ErrorState message="Tasks could not be loaded." onRetry={() => void board.refetch()} />
      ) : null}

      <section
        aria-label="Open task summary"
        className="mb-4 grid gap-px overflow-hidden rounded-[16px] border border-line bg-line sm:grid-cols-3"
      >
        <SummaryCell
          icon={<ClipboardList aria-hidden="true" className="size-3.5" />}
          label="Open tasks"
          value={available.length}
          hint="Ready to claim"
          tone="civic"
        />
        <SummaryCell
          icon={<Flame aria-hidden="true" className="size-3.5" />}
          label="Urgent"
          value={urgent}
          hint={urgent ? 'Highest visibility work' : 'Nothing urgent today'}
          tone="warn"
        />
        <SummaryCell
          icon={<Sparkles aria-hidden="true" className="size-3.5" />}
          label="Points available"
          value={pointsOnTable}
          hint="Total if every task is approved"
          tone="accent"
        />
      </section>

      <Panel className="mb-4 p-3.5">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_170px_150px_160px]">
          <Field label="Search tasks" htmlFor="ngo-task-search">
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-faint" />
              <Input
                id="ngo-task-search"
                className="pl-8"
                placeholder="Title, address or reference"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </Field>
          <Field label="Category" htmlFor="ngo-task-category">
            <Select id="ngo-task-category" value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="">All categories</option>
              {(categories.data ?? []).map((item) => (
                <option key={item.slug} value={item.slug}>{item.label}</option>
              ))}
            </Select>
          </Field>
          <Field label="Priority" htmlFor="ngo-task-priority">
            <Select id="ngo-task-priority" value={priority} onChange={(event) => setPriority(event.target.value)}>
              <option value="">Any priority</option>
              {['Urgent', 'High', 'Medium', 'Low'].map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </Select>
          </Field>
          <Field label="Sort by" htmlFor="ngo-task-sort">
            <Select id="ngo-task-sort" value={sort} onChange={(event) => setSort(event.target.value as 'points' | 'newest')}>
              <option value="points">Highest points</option>
              <option value="newest">Newest first</option>
            </Select>
          </Field>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <p className="text-[11px] text-ink-muted">
            Showing <span className="font-semibold text-ink">{filtered.length}</span> of{' '}
            {pluralize(available.length, 'open task')}
          </p>
          {filtersActive ? (
            <Button variant="secondary" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          ) : null}
        </div>
      </Panel>

      {board.isLoading ? (
        <div className="grid gap-3 md:grid-cols-2" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="panel h-48 animate-pulse" />
          ))}
        </div>
      ) : filtered.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((task) => (
            <article
              key={task.id}
              className={`panel group relative flex flex-col overflow-hidden p-4 transition-all hover:-translate-y-0.5 hover:border-civic/40 hover:shadow-[0_18px_34px_-28px_rgba(15,30,53,0.55)] ${
                task.priority === 'Urgent' ? 'border-danger/25' : ''
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-[3px] ${
                  task.priority === 'Urgent'
                    ? 'bg-danger'
                    : task.priority === 'High'
                      ? 'bg-accent'
                      : 'bg-civic/40'
                }`}
              />
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <PriorityBadge priority={task.priority} />
                  <span className="font-mono text-[10px] text-ink-faint">{task.reportId}</span>
                </div>
                <span className="shrink-0 rounded-[9px] border border-accent/25 bg-accent-soft px-2 py-1 text-right">
                  <span className="block text-[15px] font-bold leading-none tabular-nums text-accent">
                    {task.suggestedPoints}
                  </span>
                  <span className="block text-[8.5px] font-bold uppercase tracking-[0.1em] text-accent/80">
                    points
                  </span>
                </span>
              </div>

              <h2 className="mt-2.5 text-[15px] font-semibold leading-snug text-ink">{task.title}</h2>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
                <span className="font-semibold text-civic">{categoryLabel(categories.data, task.category)}</span>
                <span aria-hidden="true" className="text-ink-faint">·</span>
                <span className="inline-flex items-center gap-1 text-ink-muted">
                  <MapPin aria-hidden="true" className="size-3" />
                  {task.address}
                </span>
              </p>
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-ink-soft">{task.description}</p>

              <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
                <span className="inline-flex items-center gap-1 text-[10px] text-ink-faint">
                  <CalendarDays aria-hidden="true" className="size-3" />
                  Posted {formatRelative(task.createdAt)}
                </span>
                <Button
                  size="sm"
                  loading={busy === task.id}
                  disabled={Boolean(busy)}
                  onClick={() => void claim(task.reportId)}
                >
                  Claim task
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Panel>
          <EmptyState
            icon={filtersActive ? <Search aria-hidden="true" className="size-4" /> : <ClipboardList aria-hidden="true" className="size-4" />}
            title={available.length ? 'No tasks match these filters' : 'No tasks available'}
            description={
              available.length
                ? 'Clear the search or filters to see every open task.'
                : 'New community work appears here as reports are reviewed. Check again later.'
            }
            action={
              available.length ? (
                <Button variant="secondary" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        </Panel>
      )}
    </>
  );
}

function SummaryCell({
  icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  hint: string;
  tone: 'civic' | 'warn' | 'accent';
}) {
  const tones = {
    civic: 'bg-civic-tint text-civic',
    warn: 'bg-warn-soft text-warn',
    accent: 'bg-accent-soft text-accent',
  } as const;
  return (
    <div className="flex items-center gap-3 bg-surface px-4 py-3">
      <span className={`grid size-8 shrink-0 place-items-center rounded-[10px] ${tones[tone]}`}>{icon}</span>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-faint">{label}</p>
        <p className="text-lg font-bold leading-tight tabular-nums text-ink">{value}</p>
        <p className="text-[10px] text-ink-faint">{hint}</p>
      </div>
    </div>
  );
}
