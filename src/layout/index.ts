import type { WordcloudConfig } from '../config';
import { computeSprites } from './sprites';
import { arrange } from './arrangement';
import type { LayoutResult } from '../common';

export const layout = <T>(config: WordcloudConfig<T>): LayoutResult<T> => {
  if (config.words.length === 0) {
    return {scale: 1, words: []};
  }

  const sprites = computeSprites(config.words);
  return arrange(config, sprites);
};
