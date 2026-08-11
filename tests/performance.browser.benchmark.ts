import { expect, test } from 'vitest';
import { layout } from '../src/layout';
import { arrange } from '../src/layout/arrangement';
import { computeSprites } from '../src/layout/sprites';
import { toConfig, workloads } from './fixtures/workloads';
import type { Workload } from './fixtures/workloads';

interface Statistics {
  medianMs: number;
  p95Ms: number;
  minMs: number;
  maxMs: number;
  iterations: number;
}

const percentile = (sorted: number[], value: number) =>
  sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * value) - 1)];

const measure = (operation: () => unknown, iterations: number): Statistics => {
  operation();

  const timings: number[] = [];
  for (let iteration = 0; iteration < iterations; iteration++) {
    const start = performance.now();
    operation();
    timings.push(performance.now() - start);
  }

  timings.sort((a, b) => a - b);
  return {
    medianMs: percentile(timings, 0.5),
    p95Ms: percentile(timings, 0.95),
    minMs: timings[0],
    maxMs: timings[timings.length - 1],
    iterations,
  };
};

const benchmark = (workload: Workload, iterations: number) => {
  const config = toConfig(workload);
  const sprites = computeSprites(config.words);

  return {
    workload: workload.name,
    wordCount: workload.data.length,
    requiredCount: workload.data.filter(word => word.required).length,
    size: workload.size,
    spriteGeneration: measure(() => computeSprites(config.words), iterations),
    arrangement: measure(() => arrange(config, sprites), iterations),
    endToEnd: measure(() => layout(config), iterations),
  };
};

test('records browser performance baselines without enforcing machine-specific thresholds', async ({annotate}) => {
  const results = [
    benchmark(workloads.compactWidget, 12),
    benchmark(workloads.editorial, 10),
    benchmark(workloads.rotationHeavy, 6),
    benchmark(workloads.denseOptional, 6),
  ];

  await annotate(`WORDCLOUD_BENCHMARK ${JSON.stringify({
    userAgent: navigator.userAgent,
    results,
  })}`);

  for (const result of results) {
    expect(result.spriteGeneration.medianMs).toBeGreaterThan(0);
    expect(result.arrangement.medianMs).toBeGreaterThan(0);
    expect(result.endToEnd.medianMs).toBeGreaterThan(0);
  }
}, 120_000);
