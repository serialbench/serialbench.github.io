import type { Payload, PerfMetric } from './dashboard';
import { OPERATIONS, availableFormats } from './dashboard';

/** The tris engines (leptris / yeptris / teptris) — the winners this board tracks. */
export const TRIS_PREFIX = /^(leptris|yeptris|teptris)/;

const SIZE_ORDER = ['small', 'medium', 'large'] as const;

export interface SotaCell {
  size: string;
  /** median over environments of best-tris ips / best-competitor ips */
  ratio: number;
  /** best tris adapter at the median environment */
  tris: string;
  /** best competitor at the median environment */
  rival: string;
  /** environments where both a tris adapter and a competitor produced a row */
  envs: number;
  lead: boolean;
}

export interface SotaRow {
  format: string;
  op: string;
  cells: SotaCell[];
  leadCells: number;
  totalCells: number;
}

export interface SotaSummary {
  lead: number;
  total: number;
}

function ratioForSize(byFormat: Record<string, Record<string, PerfMetric>>): SotaCell | null {
  const envKeys = new Set<string>();
  for (const byEnv of Object.values(byFormat)) Object.keys(byEnv).forEach((k) => envKeys.add(k));

  const perEnv: { ratio: number; tris: string; rival: string }[] = [];
  for (const envKey of envKeys) {
    let trisBest = 0;
    let trisName = '';
    let rivalBest = 0;
    let rivalName = '';
    for (const [name, byEnv] of Object.entries(byFormat)) {
      const ips = byEnv[envKey]?.iterations_per_second;
      if (!ips || ips <= 0) continue;
      if (TRIS_PREFIX.test(name)) {
        if (ips > trisBest) {
          trisBest = ips;
          trisName = name;
        }
      } else if (ips > rivalBest) {
        rivalBest = ips;
        rivalName = name;
      }
    }
    if (trisBest > 0 && rivalBest > 0) {
      perEnv.push({ ratio: trisBest / rivalBest, tris: trisName, rival: rivalName });
    }
  }
  if (perEnv.length === 0) return null;
  perEnv.sort((a, b) => a.ratio - b.ratio);
  const mid = perEnv[Math.floor(perEnv.length / 2)];
  return {
    size: '',
    ratio: mid.ratio,
    tris: mid.tris,
    rival: mid.rival,
    envs: perEnv.length,
    lead: mid.ratio >= 1,
  };
}

/**
 * Per format × operation: the tris engine's median (upper median for an even
 * count) ratio against the best rival adapter on each size. Ratios are
 * computed per environment first and then medianed — comparing a fast
 * environment's tris row against another environment's competitor row would
 * inflate the ratio.
 */
export function sotaBoard(payload: Payload): SotaRow[] {
  const rows: SotaRow[] = [];
  for (const format of availableFormats(payload)) {
    for (const op of OPERATIONS) {
      const bySize = payload.combined_results[op];
      if (!bySize) continue;
      const cells: SotaCell[] = [];
      for (const size of SIZE_ORDER) {
        const byFormat = bySize[size]?.[format] as Record<string, Record<string, PerfMetric>> | undefined;
        if (!byFormat) continue;
        const cell = ratioForSize(byFormat);
        if (cell) cells.push({ ...cell, size });
      }
      if (cells.length === 0) continue;
      rows.push({
        format,
        op,
        cells,
        leadCells: cells.filter((c) => c.lead).length,
        totalCells: cells.length,
      });
    }
  }
  return rows;
}

export function sotaSummary(rows: SotaRow[]): SotaSummary {
  return {
    lead: rows.reduce((n, r) => n + r.leadCells, 0),
    total: rows.reduce((n, r) => n + r.totalCells, 0),
  };
}

export function formatRatio(ratio: number): string {
  return `${ratio >= 10 ? ratio.toFixed(0) : ratio.toFixed(2)}×`;
}
