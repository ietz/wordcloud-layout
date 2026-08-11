import type { Size, Word, WordcloudConfig } from '../../src';

export interface TestDatum {
  id: string;
  text: string;
  fontSize: number;
  rotation: number;
  required: boolean;
  padding: number;
}

export interface Workload {
  name: string;
  size: Size;
  data: TestDatum[];
}

const terms = [
  'visualization', 'layout', 'data', 'design', 'analytics', 'cloud', 'browser',
  'canvas', 'typography', 'performance', 'interaction', 'dashboard', 'insight',
  'research', 'product', 'strategy', 'customer', 'growth', 'quality', 'testing',
  'rendering', 'geometry', 'algorithm', 'metrics', 'frontend', 'accessibility',
  'information', 'engineering', 'iteration', 'prototype', 'experience', 'system',
  'platform', 'service', 'workflow', 'content', 'search', 'ranking', 'frequency',
  'context', 'language', 'semantic', 'creative', 'exploration', 'pattern', 'signal',
  'trend', 'report', 'analysis', 'collaboration',
];

export const makeWords = (
  count: number,
  requiredCount = count,
  rotations: number[] = [0, 0, 0, -Math.PI / 6, Math.PI / 6],
): TestDatum[] => Array.from({length: count}, (_, index) => {
  const rank = (count - index) / count;
  const term = terms[index % terms.length];
  const round = Math.floor(index / terms.length);

  return {
    id: `word-${index}`,
    text: round === 0 ? term : `${term} ${round + 1}`,
    fontSize: Math.round(11 + 53 * Math.pow(rank, 1.35)),
    rotation: rotations[index % rotations.length],
    required: index < requiredCount,
    padding: index % 7 === 0 ? 3 : 2,
  };
});

export const toWords = (data: TestDatum[]): Word<TestDatum>[] => data.map(datum => ({
  datum,
  text: datum.text,
  fontSize: datum.fontSize,
  rotation: datum.rotation,
  required: datum.required,
  padding: datum.padding,
  fontFamily: 'Arial, sans-serif',
  fontWeight: datum.fontSize >= 40 ? 700 : 400,
}));

export const toConfig = (workload: Workload): WordcloudConfig<TestDatum> => ({
  size: workload.size,
  data: workload.data,
  seed: `benchmark:${workload.name}`,
  words: toWords(workload.data),
});

export const workloads = {
  compactWidget: {
    name: 'compact-widget-24',
    size: [480, 320],
    data: makeWords(24),
  },
  editorial: {
    name: 'editorial-50',
    size: [800, 500],
    data: makeWords(50),
  },
  rotationHeavy: {
    name: 'rotation-heavy-100',
    size: [1000, 600],
    data: makeWords(100, 100, [-Math.PI / 2, -Math.PI / 4, 0, Math.PI / 4, Math.PI / 2]),
  },
  denseOptional: {
    name: 'dense-optional-200',
    size: [640, 400],
    data: makeWords(200, 30),
  },
} satisfies Record<string, Workload>;
