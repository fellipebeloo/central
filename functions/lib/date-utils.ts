const TZ = 'America/Sao_Paulo';

export function nowInSP(): Date {
  return new Date(new Date().toLocaleString('en-US', { timeZone: TZ }));
}

export function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDefaultDateRange(): { startDate: string; endDate: string } {
  const today = nowInSP();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  return {
    startDate: toDateStr(yesterday),
    endDate: toDateStr(today),
  };
}
