import { describe, expect, it } from 'vitest';
import { formatRatio, leadBoard, leadSummary } from '../leadboard';
import type { Payload } from '../dashboard';

function metric(ips: number) {
  return { iterations_per_second: ips, time_per_iteration: 1 / ips };
}

const payload: Payload = {
  combined_results: {
    parsing: {
      small: {
        xml: {
          leptris: {
            'ubuntu-24.04-ruby-3.4': metric(150),
            'macos-15-ruby-3.4': metric(100),
          },
          ox: {
            'ubuntu-24.04-ruby-3.4': metric(300),
            'macos-15-ruby-3.4': metric(400),
          },
        },
      },
      medium: {
        xml: {
          leptris: {
            'ubuntu-24.04-ruby-3.4': metric(1200),
            'macos-15-ruby-3.4': metric(1000),
          },
          ox: {
            'ubuntu-24.04-ruby-3.4': metric(300),
            'macos-15-ruby-3.4': metric(500),
          },
        },
      },
    },
    generation: {
      small: {
        xml: {
          leptris: { 'ubuntu-24.04-ruby-3.4': metric(90) },
          ox: { 'ubuntu-24.04-ruby-3.4': metric(180) },
        },
      },
    },
    memory: {
      small: {
        xml: {
          leptris: { 'ubuntu-24.04-ruby-3.4': { allocated_memory: 10, retained_memory: 5 } } as never,
        },
      },
    },
  },
  environments: {
    'ubuntu-24.04-ruby-3.4': { ruby_version: '3.4', runtime: 'ruby', os: 'linux', arch: 'x86_64', timestamp: '2026-12-26' },
    'macos-15-ruby-3.4': { ruby_version: '3.4', runtime: 'ruby', os: 'macos', arch: 'arm64', timestamp: '2026-12-26' },
  },
  metadata: { generated_at: '2026-12-26T00:00:00Z' },
};

describe('leadBoard', () => {
  it('computes the per-environment ratio and takes the median across environments', () => {
    const rows = leadBoard(payload);
    const parse = rows.find((r) => r.format === 'xml' && r.op === 'parsing')!;
    const small = parse.cells.find((c) => c.size === 'small')!;
    // ubuntu 150/300 = 0.5, macos 100/400 = 0.25 → sorted [0.25, 0.5], upper median 0.5
    expect(small.ratio).toBeCloseTo(0.5);
    expect(small.lead).toBe(false);
    expect(small.tris).toBe('leptris');
    expect(small.rival).toBe('ox');
    expect(small.envs).toBe(2);

    const medium = parse.cells.find((c) => c.size === 'medium')!;
    // ubuntu 1200/300 = 4.0, macos 1000/500 = 2.0 → upper median 4.0
    expect(medium.ratio).toBeCloseTo(4.0);
    expect(medium.lead).toBe(true);
    expect(parse.leadCells).toBe(1);
    expect(parse.totalCells).toBe(2);
  });

  it('skips memory and cells without a competitor', () => {
    const rows = leadBoard(payload);
    expect(rows.find((r) => r.op === 'memory')).toBeUndefined();
    // generation has small only
    const gen = rows.find((r) => r.format === 'xml' && r.op === 'generation')!;
    expect(gen.cells.map((c) => c.size)).toEqual(['small']);
    expect(gen.cells[0].ratio).toBeCloseTo(0.5);
  });

  it('summarises lead vs total cells', () => {
    const rows = leadBoard(payload);
    expect(leadSummary(rows)).toEqual({ lead: 1, total: 3 });
  });

  it('formats ratios', () => {
    expect(formatRatio(1.666)).toBe('1.67×');
    expect(formatRatio(12.34)).toBe('12×');
    expect(formatRatio(0.375)).toBe('0.38×');
  });
});
