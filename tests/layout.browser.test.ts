import { describe, expect, test } from 'vitest';
import { wordcloud } from '../src';
import type { LayoutResult, WordOutput } from '../src';
import { computeSprites } from '../src/layout/sprites';
import type { TextSprite } from '../src/layout/sprites';
import { BLOCK_SIZE, isBlockPixelOccupied } from '../src/util';
import { makeWords, toWords, workloads } from './fixtures/workloads';
import type { TestDatum, Workload } from './fixtures/workloads';

const run = (workload: Workload, seed = `test:${workload.name}`) => wordcloud<TestDatum>()
  .size(workload.size)
  .data(workload.data)
  .seed(seed)
  .text(datum => datum.text)
  .fontSize(datum => datum.fontSize)
  .rotation(datum => datum.rotation)
  .required(datum => datum.required)
  .padding(datum => datum.padding)
  .fontFamily('Arial, sans-serif')
  .fontWeight(datum => datum.fontSize >= 40 ? 700 : 400)
  .start();

const occupiedPixels = (
  word: WordOutput<TestDatum>,
  sprite: TextSprite,
): Set<string> => {
  const left = Math.round(word.position[0] - sprite.textBaselineOffset.x);
  const top = Math.round(word.position[1] - sprite.textBaselineOffset.y);
  const pixels = new Set<string>();

  for (let y = 0; y < sprite.size[1]; y++) {
    for (let blockX = 0; blockX < sprite.blockWidth; blockX++) {
      const block = sprite.data[y * sprite.blockWidth + blockX];
      const validPixels = Math.min(BLOCK_SIZE, sprite.size[0] - blockX * BLOCK_SIZE);

      for (let pixel = 0; pixel < validPixels; pixel++) {
        if (isBlockPixelOccupied(block, pixel)) {
          pixels.add(`${left + blockX * BLOCK_SIZE + pixel},${top + y}`);
        }
      }
    }
  }

  return pixels;
};

const expectValidLayout = (workload: Workload, result: LayoutResult<TestDatum>) => {
  expect(result.scale).toBeGreaterThan(0);
  expect(result.scale).toBeLessThanOrEqual(1);

  const ids = result.words.map(word => word.datum.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids).toEqual(expect.arrayContaining(
    workload.data.filter(word => word.required).map(word => word.id),
  ));

  const sprites = computeSprites(toWords(workload.data));
  const indexById = new Map(workload.data.map((datum, index) => [datum.id, index]));
  const claimedPixels = new Set<string>();

  for (const word of result.words) {
    const sprite = sprites[indexById.get(word.datum.id)!];
    for (const pixel of occupiedPixels(word, sprite)) {
      expect(claimedPixels.has(pixel), `pixel ${pixel} is occupied by more than one word`).toBe(false);
      claimedPixels.add(pixel);
    }
  }
};

describe('real-browser word-cloud layouts', () => {
  test.each([
    ['a compact dashboard widget', workloads.compactWidget],
    ['a typical editorial cloud', workloads.editorial],
    ['a rotation-heavy cloud', workloads.rotationHeavy],
    ['a dense cloud with optional tail words', workloads.denseOptional],
  ])('places non-overlapping words for %s', (_label, workload) => {
    expectValidLayout(workload, run(workload));
  }, 30_000);

  test('is deterministic for the same seed while preserving source data', () => {
    const workload = workloads.editorial;
    const first = run(workload, 'repeatable-seed');
    const second = run(workload, 'repeatable-seed');

    expect(second).toEqual(first);
    expect(first.words.every(word => word.datum === workload.data.find(datum => datum.id === word.datum.id))).toBe(true);
  });

  test('uses the seed to vary crowded layouts', () => {
    const workload = workloads.editorial;
    const first = run(workload, 'seed-a');
    const second = run(workload, 'seed-b');

    expect(second.words.map(word => word.position)).not.toEqual(first.words.map(word => word.position));
  });

  test('supports Unicode text and mixed writing systems', () => {
    const data = [
      ['Datenvisualisierung', 58],
      ['日本語', 50],
      ['naïve façade', 44],
      ['مرحبا', 38],
      ['Добрый день', 32],
      ['São Paulo', 27],
      ['emoji 🚀', 24],
    ].map(([text, fontSize], index) => ({
      id: `unicode-${index}`,
      text: text as string,
      fontSize: fontSize as number,
      rotation: index % 2 === 0 ? 0 : Math.PI / 8,
      required: true,
      padding: 2,
    }));
    const workload: Workload = {name: 'unicode', size: [700, 360], data};

    const result = run(workload);

    expectValidLayout(workload, result);
    expect(result.words.map(word => word.text)).toEqual(expect.arrayContaining(data.map(word => word.text)));
  });

  test.each([
    ['very wide', [900, 120] as [number, number]],
    ['very tall', [160, 700] as [number, number]],
  ])('handles a %s target area', (_label, size) => {
    const workload: Workload = {name: `aspect-${size.join('x')}`, size, data: makeWords(20)};
    expectValidLayout(workload, run(workload));
  });

  test('scales down a required word that starts larger than the target area', () => {
    const workload: Workload = {
      name: 'oversized-required',
      size: [120, 80],
      data: [{
        id: 'oversized',
        text: 'Extraordinary',
        fontSize: 180,
        rotation: Math.PI / 10,
        required: true,
        padding: 5,
      }],
    };

    const result = run(workload);

    expect(result.words).toHaveLength(1);
    expect(result.scale).toBeGreaterThan(0);
    expect(result.scale).toBeLessThan(1);
  });

  test('returns an empty layout for empty input', () => {
    expect(wordcloud().size([640, 480]).data([]).start()).toEqual({scale: 1, words: []});
  });

  test('keeps builder instances immutable', () => {
    const original = wordcloud<TestDatum>();
    const configured = original.size([800, 500]).fontSize(datum => datum.fontSize);

    expect(original.size()).toEqual([512, 512]);
    expect(original.fontSize()({} as TestDatum)).toBe(12);
    expect(configured.size()).toEqual([800, 500]);
    expect(configured.fontSize()({fontSize: 37} as TestDatum)).toBe(37);
  });
});
