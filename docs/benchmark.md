# Benchmark

Measured on 31 December 2026 on a MacBook Pro with an Apple M5 Pro and 48 GB of memory, macOS 27.2.1, on mains power. Liquid Blood is commit 573ff2c, built with Blood 0.0.28. Nothing else was rendering, but the desktop and a few programs were open. Every number is the median of three runs unless it says otherwise. The wordmark was measured again later that day, after its letters were redrawn. The renderer had not changed. Version 0.1.1 cuts curves into finer steps when it builds a distance field. Version 0.1.2 adds one square root for each sheet a ray meets, for `slip-x` and `slip-y`. Version 0.1.3 does not touch the renderer. None of these has been measured again yet. The wordmark also bends light more since then, with the same number of sheets.

## The renderer by itself

A frame is timed from placing the sheets to the GPU saying it is done. 600 frames a run, after 30 that are not counted. The sheets move the whole time.

| Scene | Pixels | Whole frame | Of that, GPU | The same on 18 processor cores |
| --- | --- | --- | --- | --- |
| Drop, 4 sheets | 512 × 512 | 0.20 ms | 0.06 ms | 1.8 ms |
| Drop, 4 sheets | 1920 × 1920 | 0.84 ms | 0.67 ms | 25.6 ms |
| Drop, 4 sheets | 3840 × 3840 | 2.85 ms | 2.66 ms | 102 ms |
| Wordmark, 18 sheets | 1920 × 731 | 0.74 ms | 0.57 ms | 9.4 ms |
| Wordmark, 18 sheets | 3840 × 1462 | 2.44 ms | 2.26 ms | 37 ms |
| Panels, 8 sheets over a picture | 1206 × 2622 | 0.88 ms | 0.69 ms | 21.5 ms |

- The smallest pictures vary most from run to run: the GPU has not reached full speed when they are done.
- Making the distance fields takes 1 to 20 ms. It happens once for a size, not for every frame.
- The two renderers never differ by more than one step in 255 in any of these pictures.
- The `liquid-blood` command is one file of 1.46 MB. Drawing a 512 pixel picture with it peaks at 81 MB, most of which is Metal.

## Next to others

The scene is the showcase that [liquid-rust](https://github.com/al1h3n/liquid-rust) 0.2.6 measures itself on: three buttons, a blue button, two blobs, a panel, and a sheet that springs up and down over it, on 1206 × 2622 pixels. We laid it out again in [bench/panels.glass](../bench/panels.glass), and as a web page in [bench/compare/browser.html](../bench/compare/browser.html). The three look alike. They are not the same pixel for pixel.

### At 60 frames a second

This is what glass costs while it is on screen. All three are watched from outside for ten seconds with the same script, which reads the GPU time, processor time and memory that macOS counts for each process.

| | Processor time a frame | GPU time a frame | Memory |
| --- | --- | --- | --- |
| **Liquid Blood** | **0.20 ms** | 3.1 ms | **153 MB** |
| liquid-rust 0.2.6 | 1.69 ms | 3.4 ms | 293 MB |
| Chrome 159, headless | 4.41 ms | 3.0 ms | 648 MB |

We ran it again on 1 January 2027 with version 0.1.3, three runs each. The README, the website and the film use these newer medians:

| | Processor time a frame | Memory |
| --- | --- | --- |
| **Liquid Blood** | **0.20 ms** | **153 MB** |
| liquid-rust 0.2.6 | 1.82 ms | 293 MB |
| Chrome 159 | 4.13 ms | 599 MB |

- The GPU slows its clock when it has little to do, so these GPU times are longer than those of a renderer running flat out. All three are treated the same.
- GPU time is about even. The difference is in the processor and the memory.
- Chrome's memory is all of its processes with one page open, a whole browser. The same page without glass takes 373 MB and 1.84 ms.
- Chrome may redraw only the part that changed. The other two redraw every pixel. macOS may also count some of Chrome's drawing elsewhere: the page without glass reads 0.
- The web page cannot fuse shapes, so its necks are missing. Its bending works only in Chromium.

### As fast as they go

Each frame is waited for before the next begins, with the sheet moving.

| | Picture behind stays | Picture behind changes every frame |
| --- | --- | --- |
| **Liquid Blood** | **0.88 ms** | 2.97 ms |
| liquid-rust 0.2.6 | 1.11 ms | **1.35 ms** |

**liquid-rust is faster when the picture behind changes with every frame**, over video for example. Liquid Blood makes the smaller sizes of that picture on the processor and copies them over. liquid-rust does it on the GPU, and here its picture is already there.

We changed liquid-rust's own benchmark in two ways: it also waits for every frame and prints the median, and it can hold itself to 60 frames a second. Its renderer is untouched. Its own way of counting, which queues frames without waiting, gave 1.49 to 1.67 ms and 2.73 to 3.17 ms.

## 10,431 icons

`hemoglyph build library --looks glass --formats png --sizes 96` draws every icon of [Hemoglyph](https://github.com/Abaans/hemoglyph) in glass, on the processor, and writes 10,431 PNG files. Median of five runs: **1.64 s**, from 1.62 to 1.66 s. That is about 6,300 icons a second. It peaks at 143 MB. This was Hemoglyph 0.7.0. Its glass look has changed since, and has not been measured again yet.

## Not measured

- **The system's own glass.** macOS draws it in another process together with every other window, so its cost cannot be told apart fairly.
- **Energy.** Reading it needs administrator rights.
- **Other machines.** All of this is one Mac. Linux has no GPU renderer yet.
- **Chrome flat out.** Its page can run ahead of what the GPU draws, so frames counted there say nothing about drawing.

## Run it again

```sh
scripts/bench.sh
scripts/watch.sh 10 build/bench bench/panels.glass 1206 1500 paced
```

For the page, start Chromium with the address of `bench/compare/browser.html?frames=99999`, a window of 402 × 874 and a scale of 3, under `scripts/watch.sh`. Close other programs that draw first.
