# Working in this repository

Liquid Blood is written in [Blood](https://blood-lang.org), version 0.0.28. Product code is Blood only: no other language and no web view. Shell scripts build and pack, nothing more.

## Drawing glass

Run `liquid-blood guide` or read [docs/guide.md](docs/guide.md). It holds the scene language, every setting and the workflow.

## Where things are

| Folder | Holds | May touch |
| --- | --- | --- |
| `glass/` | Outlines, distance fields, the shader, scenes, motion, PNG files, and a renderer for the processor | Threads, and nothing else outside memory |
| `lower/` | The tool that turns `glass/shade.blood` into Metal | The two files it is given |
| `metal/` | The GPU: `system` names the calls, `gpu` makes them, `kernel` is written by `lower` | Metal |
| `cli/` | The `liquid-blood` command and its MCP server | Files, threads, stdio, Metal |
| `demo/` | The window: `pond` decides, `window` names the calls, `main` runs the loop | The window and Metal |
| `bench/` | The measurements | Files, threads, Metal |

`glass/` may use threads and nothing else, and the compiler holds it to that. Keep it so.

## One shader

`glass/shade.blood` is the only description of how glass looks. The processor runs it as it is, and `lower` writes the Metal form. After you change it, run `scripts/shader.sh`. Never edit `metal/kernel.blood`.

The shader keeps to a small part of Blood, and `lower` refuses the rest with a line number. If you need a new word, give it to `glass/words.blood` and to `WORDS` in `lower/main.blood`, and make sure both do the same.

## Before you finish

```sh
for p in glass lower metal cli demo bench; do blood check "$p"; done
for p in glass lower cli demo; do blood test "$p" --all-reaching; done
scripts/shader.sh --check
scripts/texts.sh --check
```

- A change to how something looks needs a picture you have looked at, large and at 24 pixels.
- A change to geometry, scenes or files needs a test that fails without it.
- Numbers in the docs come from `scripts/bench.sh`. Measure again before you change one.
- After you change the guide, the skill or the first example, run `scripts/texts.sh`.
- Draw your own work. No Apple assets, SF Symbols, or shapes from another icon set.
