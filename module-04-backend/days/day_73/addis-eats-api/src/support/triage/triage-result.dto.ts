export type TriageCategory = 'ORDER_STATUS' | 'PAYMENT' | 'DELIVERY' | 'ACCOUNT' | 'OTHER';
export type TriagePriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface TriageResultDto {
  category: TriageCategory;
  priority: TriagePriority;
  summary: string;
}

const categories: readonly TriageCategory[] = [
  'ORDER_STATUS', 'PAYMENT', 'DELIVERY', 'ACCOUNT', 'OTHER',
];
const priorities: readonly TriagePriority[] = ['LOW', 'MEDIUM', 'HIGH'];

export function validateTriageResult(value: unknown): TriageResultDto | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const data = value as Record<string, unknown>;

  if (
    typeof data.category !== 'string' ||
    !categories.includes(data.category as TriageCategory) ||
    typeof data.priority !== 'string' ||
    !priorities.includes(data.priority as TriagePriority) ||
    typeof data.summary !== 'string' ||
    data.summary.trim().length < 1 ||
    data.summary.length > 180
  ) {
    return undefined;
  }

  const allowed = ['category', 'priority', 'summary'];
  if (Object.keys(data).some((key) => !allowed.includes(key))) return undefined;

  return {
    category: data.category as TriageCategory,
    priority: data.priority as TriagePriority,
    summary: data.summary,
  };
}
