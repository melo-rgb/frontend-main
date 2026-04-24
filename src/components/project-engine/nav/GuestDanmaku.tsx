import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { apiFetch } from '@/api/client';

type GuestDanmakuEventType = 'reward' | 'task' | 'stats_users' | 'stats_rewards';

type GuestDanmakuEvent = {
  id: string;
  type: GuestDanmakuEventType;
  userName?: string;
  amount?: number | string;
  taskName?: string;
  value?: number | string;
};

type GuestDanmakuResponse = {
  data?: {
    events?: GuestDanmakuEvent[];
  };
};

const rewardUsers = ['Luna', 'Aiden', 'Mia', 'Nova', 'Leo', 'Ethan', 'Ava', 'Mason'];
const taskUsers = ['Olivia', 'Noah', 'Sofia', 'Lucas', 'Emma', 'Ryan', 'Liam', 'Ella'];
const taskNames = ['Join Discord', 'Follow X', 'Daily Check-in', 'Invite Friends', 'Watch Video', 'Bind Wallet'];

function maskUserName(name?: string) {
  const value = String(name || '').trim();
  if (!value) return '***';
  if (value.length === 1) return `${value}*`;
  if (value.length === 2) return `${value[0]}*`;
  return `${value[0]}${'*'.repeat(Math.max(1, value.length - 2))}${value[value.length - 1]}`;
}

function formatNumber(value?: number | string) {
  const parsed = Number(value);
  if (Number.isFinite(parsed)) return parsed.toLocaleString();
  return String(value ?? 0);
}

function buildFallbackEvents(): GuestDanmakuEvent[] {
  const rewards = rewardUsers.map((name, index) => ({
    id: `reward-${name}-${index}`,
    type: 'reward' as const,
    userName: name,
    amount: (index % 4) + 2,
  }));

  const tasks = taskUsers.map((name, index) => ({
    id: `task-${name}-${index}`,
    type: 'task' as const,
    userName: name,
    taskName: taskNames[index % taskNames.length],
  }));

  return [
    ...rewards,
    ...tasks,
    { id: 'stats-users', type: 'stats_users', value: 18426 },
    { id: 'stats-rewards', type: 'stats_rewards', value: 92680 },
  ];
}

function buildEventText(event: GuestDanmakuEvent, t: (key: string, options?: Record<string, any>) => string) {
  switch (event.type) {
    case 'reward':
      return t('guest_danmaku_reward', { user: maskUserName(event.userName), amount: formatNumber(event.amount) });
    case 'task':
      return t('guest_danmaku_task', { user: maskUserName(event.userName), task: event.taskName || t('guest_danmaku_default_task') });
    case 'stats_users':
      return t('guest_danmaku_total_users', { count: formatNumber(event.value) });
    case 'stats_rewards':
      return t('guest_danmaku_total_rewards', { amount: formatNumber(event.value) });
    default:
      return '';
  }
}

function DanmakuRow({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  const loopItems = [...items, ...items];

  return (
    <div className="overflow-hidden">
      <div className={`flex min-w-max gap-3 will-change-transform ${reverse ? 'animate-[guest-danmaku-reverse_26s_linear_infinite]' : 'animate-[guest-danmaku_22s_linear_infinite]'}`}>
        {loopItems.map((text, index) => (
          <div key={`${text}-${index}`} className="shrink-0 rounded-full bg-white/8 px-3 py-1.5 text-xs font-medium text-white/92 shadow-[0_6px_24px_rgba(0,0,0,0.18)] backdrop-blur-sm">
            {text}
          </div>
        ))}
      </div>
    </div>
  );
}

export function GuestDanmaku({ apiGroupId, apiLang }: { apiGroupId?: string; apiLang: string }) {
  const { t } = useTranslation();
  const [events, setEvents] = useState<GuestDanmakuEvent[]>(() => buildFallbackEvents());
  const isChinese = apiLang.toLowerCase().startsWith('zh');

  useEffect(() => {
    if (!apiGroupId) return;
    let cancelled = false;

    apiFetch<GuestDanmakuResponse>(`/public/task-groups/groups/code/${apiGroupId}/live-activity?lang=${encodeURIComponent(apiLang)}`)
      .then((res) => {
        if (cancelled) return;
        const nextEvents = Array.isArray(res?.data?.events) ? res.data.events : [];
        if (nextEvents.length > 0) setEvents(nextEvents);
      })
      .catch(() => {
        // keep fallback data until backend is connected
      });

    return () => {
      cancelled = true;
    };
  }, [apiGroupId, apiLang]);

  const texts = useMemo(() => {
    const built = events.map((event) => buildEventText(event, t)).filter(Boolean);
    return built.length ? built : buildFallbackEvents().map((event) => buildEventText(event, t)).filter(Boolean);
  }, [events, t]);

  const firstRow = texts.filter((_, index) => index % 2 === 0);
  const secondRow = texts.filter((_, index) => index % 2 === 1);

  return (
    <>
      <style>{`
        @keyframes guest-danmaku {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes guest-danmaku-reverse {
          0% { transform: translate3d(-50%, 0, 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
      `}</style>

      <div className="pointer-events-none fixed bottom-24 left-0 right-0 z-40 overflow-hidden px-0">
        <div className="space-y-2">
          <div className={isChinese ? '[&_div]:text-[11px]' : '[&_div]:text-[10px]'}>
            <DanmakuRow items={firstRow} />
          </div>
          <div className={isChinese ? '[&_div]:text-[11px]' : '[&_div]:text-[10px]'}>
            <DanmakuRow items={secondRow.length > 0 ? secondRow : firstRow} reverse />
          </div>
        </div>
      </div>
    </>
  );
}