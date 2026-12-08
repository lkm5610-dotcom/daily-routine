export interface Habit {
  id: string;
  name: string;
  emoji: string;
  color: string;
  days: number[];
  sort_order: number;
  archived: boolean;
  created_at: string;
}

export interface HabitWithStats extends Habit {
  scheduledToday: boolean;
  checkedToday: boolean;
  current: number;
  best: number;
  rate30: number;
  recent: { date: string; scheduled: boolean; checked: boolean }[]; // 최근 7일
}

export interface HeatmapDay {
  date: string;
  due: number;
  done: number;
}
