import { describe, expect, it } from 'vitest';
import { librarySlugs } from '../dashboard';
import type { Payload } from '../dashboard';

describe('librarySlugs', () => {
  it('excludes libraries that appear in metadata or memory only without non-memory benchmark results', () => {
    const payload: Payload = {
      combined_results: {
        parsing: {
          small: {
            toml: {
              tomllib: {
                'ubuntu-24.04-python-3.13': { iterations_per_second: 1200, time_per_iteration: 1 / 1200 },
              },
            },
          },
        },
        memory: {
          small: {
            toml: {
              'tomli-w': { allocated_memory: 1024, retained_memory: 128 },
            },
          },
        },
      },
      environments: {
        'ubuntu-24.04-python-3.13': {
          ruby_version: '3.13',
          runtime: 'python',
          os: 'linux',
          arch: 'x86_64',
          timestamp: '2026-12-01',
        },
      },
      libraries: [
        { name: 'tomllib', format: 'toml', version: '2.0.0', features: { comments: false } },
        { name: 'tomli-w', format: 'toml', version: '1.0.0', features: { multiline_strings: true } },
      ],
      metadata: {
        generated_at: '2026-12-01T00:00:00Z',
      },
    };

    expect(librarySlugs(payload)).toEqual(['tomllib']);
  });
});
