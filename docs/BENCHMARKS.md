# Pull cord preview measurements

Historical baseline before Motion DNA. Current component sizes and timings may differ.

Headless Chrome 159, 390 × 844 CSS pixels, device scale 1. Each row samples one 1.3 second window beginning at Test pull with speed 2× and theme duration 0.65 seconds. FPS measures animation frame callbacks, including any idle time in that window. The last column measures uncompressed bytes of the default React file. These are local smoke tests. Real devices, refresh rates and host pages will differ.

Mechanical Spider measured 39 FPS with a 133 ms 95th percentile interval on the initial run. After reducing the web ring count for small screens, three repeat runs measured 59, 60 and 60 FPS with 17 ms intervals at the 95th percentile. The table uses the median rerun. These measurements cannot isolate the cause of the first slowdown.

| Cord | Theme changed | Mean FPS | 95th percentile interval (ms) | React bytes |
|---|---|---:|---:|---:|
| The Mirror Dimension | Yes | 59 | 17 | 72375 |
| The Portal | Yes | 60 | 17 | 65232 |
| Thunderstorm | Yes | 60 | 17 | 66510 |
| Sleeping Dragon | Yes | 60 | 17 | 69540 |
| Water Universe | Yes | 59 | 17 | 65658 |
| Cosmic Eye | Yes | 60 | 17 | 65395 |
| Pocket Universe | Yes | 60 | 17 | 65155 |
| Mechanical Spider | Yes | 60 | 17 | 65738 |
| Frozen Time | Yes | 56 | 33 | 67010 |
| Magnetic Core | Yes | 59 | 17 | 65989 |
| Butterfly Effect | Yes | 61 | 17 | 67270 |
| Reality Glitch | Yes | 59 | 17 | 67452 |
| Soap Bubble | Yes | 60 | 17 | 66090 |
| Gravity Reversal | Yes | 61 | 17 | 66666 |
| Ghost Candle | Yes | 60 | 17 | 66975 |
| Living DNA | Yes | 61 | 17 | 64571 |
| Sky Whale | Yes | 60 | 17 | 66281 |
| Living Ferrofluid | Yes | 59 | 17 | 63816 |
| Solar Eclipse | Yes | 61 | 17 | 61331 |
| Vintage Edison | Yes | 60 | 17 | 62818 |
| Bioluminescence | Yes | 59 | 17 | 73631 |
| Hourglass | Yes | 60 | 17 | 65718 |
| Golden Feather | Yes | 60 | 17 | 65272 |
| Japanese Lantern | Yes | 60 | 17 | 66725 |
| Saturn | Yes | 61 | 17 | 64215 |
| Crystal Prism | Yes | 60 | 17 | 63520 |
| Mercury | Yes | 59 | 17 | 72616 |
| Ember | Yes | 60 | 17 | 72598 |

## Illustrated homepage and gallery update

One sequential comparison in the same headless Chrome session at 1280 × 800, device scale 1. The prior offline build ran first, then the updated offline build. Each started in light mode. Counts reflect requestAnimationFrame intervals, including idle frames, and do not measure GPU presentation. The home sample ran for 2.6 s, the scripted scroll for 6.5 s and each effect for 3.2 s, after a 1.6 s pause on the transitions chapter. All three effects changed theme.

| Sample | Prior mean FPS | Updated mean FPS | Prior longest interval (ms) | Updated longest interval (ms) |
| --- | ---: | ---: | ---: | ---: |
| Homepage | 60.0 | 60.4 | 16.8 | 16.8 |
| Scroll | 56.8 | 59.8 | 66.7 | 33.3 |
| Eclipse | 56.9 | 59.4 | 150 | 33.3 |
| Liquid Metal | 58.4 | 60.0 | 100.1 | 16.8 |
| Firestorm | 57.8 | 58.8 | 83.4 | 50 |

Results varied by run and machine load. A separate localhost run of the updated build showed a 333 ms gap during scrolling and a 583 ms gap at Eclipse startup. Short-sample timing, test order, cache warming and other applications affect comparisons. Physical phone performance and sustained frame pacing remain unverified.
