# Wordcloud Layout

## Testing

The layout depends on native canvas text measurement and pixel reads, so the test suite runs in a real headless Chromium browser rather than a simulated DOM.

```sh
npm test
```

The suite covers typical compact and editorial clouds, dense optional words, rotations, Unicode, extreme aspect ratios, oversized required words, deterministic seeds, input identity, and empty input. It also checks the core invariant that placed glyph pixels do not overlap.

## Performance baselines

```sh
npm run benchmark
```

The benchmark prints a `WORDCLOUD_BENCHMARK` JSON record with median, p95, minimum, and maximum timings. It measures sprite generation, arrangement, and the complete layout separately for four repeatable workloads. Timings are deliberately reported rather than asserted because absolute performance varies by machine. Set `PLAYWRIGHT_CHANNEL` to use a Chromium channel other than the default `chrome`.
