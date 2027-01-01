<p align="center"><a href="https://liquidblood.abaans.dev/"><picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/hero.png">
  <img src="docs/images/hero.webp" alt="Liquid Blood. A white ray enters a drop of red liquid glass, bends, and leaves as a rainbow. Liquid glass for humans and AI agents, free and open source.">
</picture></a></p>

<p align="center">
  <a href="https://liquidblood.abaans.dev/"><b>Try it live</b></a> ·
  <a href="#install">Install</a> ·
  <a href="docs/guide.md">Guide</a> ·
  <a href="https://liquidblood.abaans.dev/#film">Film</a> ·
  <a href="docs/benchmark.md">Benchmark</a>
</p>

<p align="center"><a href="https://bloodbuilds.com/tools/liquid-blood?ref=badge"><img src="https://bloodbuilds.com/badge/liquid-blood/rank.svg" alt="Liquid Blood on BloodBuilds" height="28"></a></p>

**Liquid Blood is a free, open source liquid glass renderer for humans and AI agents.** You write a few lines of text. It draws glass that overlaps, fuses, moves and bends what is behind it, as a PNG, an animated PNG or video frames for any website or app.

It has a command, an agent skill and an MCP server, and it uses 20 times less processor time a frame than Chrome ([how we measured](#how-fast)). All of it is written in [Blood](https://blood-lang.org), from the outlines to the window, with no web view and no browser engine.

## Point it at anything

<a href="https://liquidblood.abaans.dev/"><picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/anything.png">
  <img src="docs/images/anything.webp" alt="Drops of glass bend a letter over a printed page, six glass icons, a phone screen and a sunset between pillars">
</picture></a>

A letter, an icon, a screen, a whole world. This is the [website](https://liquidblood.abaans.dev/), recorded. The glass on it is live, so go and grab the drop.

## A scene is a few lines of text

<p align="center"><img src="docs/images/drop.png" width="400" alt="A drop of red glass falls into a coin, fuses with it, and the coin turns over"></p>

That picture is this scene, and nothing else:

```text
glass drop #f2142a bevel 2.4 bend 2 hide 0.35 fuse 3
  circle 12 12 2.1
  move y from -16 to 0 at 0 for 0.6 fall

glass coin #f2142a bevel 2.4 bend 2 hide 0.35
  circle 12 12 6.6
  move scale from 0.94 to 1 at 0.52 spring 260 9
  move flip from 0 to 360 at 1.5 for 1.1 smooth
```

The whole file, with the stripes and the sign, is [examples/drop.glass](examples/drop.glass).

## Install

One line. It installs the command, and a skill that teaches your agents to use it:

```sh
curl -fsSL https://raw.githubusercontent.com/Abaans/liquid-blood/main/install.sh -o /tmp/liquid-blood.sh && sh /tmp/liquid-blood.sh
```

It works on macOS on Apple silicon and on Linux on x86-64. On the Mac it draws on the GPU. On Linux it draws on every core of the processor, and the picture is the same to within one step in 255, apart from a few pixels.

**Then ask your agent:**

```text
/liquid-blood make our logo glass and put it on the website
```

**Or do it yourself:**

```sh
liquid-blood new drop.glass
liquid-blood draw drop.glass --size 512 -o drop.png
liquid-blood film drop.glass -o drop-film.png
```

## Add it to anything

| Where | What to use |
| --- | --- |
| A website or a web app | `draw` a PNG, or `film` an animated PNG. Both go into a plain `<img>` and have a see-through background |
| An iPhone, Mac or Android app | `draw` the sizes you need and add them to your assets |
| An app icon | `draw` at 1024 pixels. [examples/mark.glass](examples/mark.glass) is ours |
| A video | `film` into a folder of frames |
| Any other language | Call the command with `--json`, or send the scene on stdin |
| An agent | The skill, or `liquid-blood mcp` |
| A Blood program | [The package](#in-your-own-blood-program), live on the GPU |

The skill is installed for Claude Code, Codex, Cursor, Gemini CLI and others. To add it to one project only, so that your team gets it too, run `liquid-blood skill install --project` and commit the files.

`liquid-blood mcp` serves the same work as tools, and hands each picture straight to the model:

```sh
claude mcp add liquid-blood -- liquid-blood mcp
codex mcp add liquid-blood -- liquid-blood mcp
```

Every verb works without a window, never asks a question, and answers with one JSON object when you add `--json`. A mistake in a scene names its line.

The [demo app](https://github.com/Abaans/liquid-blood/releases/latest) for the Mac has glass you can drag. It is not notarized, so macOS blocks it at first: open it once, then allow it in System Settings, under Privacy & Security.

To build it yourself, see [CONTRIBUTING.md](CONTRIBUTING.md).

## What it does

- **Any outline.** SVG path data, circles, ovals and rectangles, added to or cut out of each other.
- **Real overlaps.** Each sheet lets light through and adds its own, so a new tone appears wherever two of them cross.
- **Bending.** The round edge of a sheet moves and bends what is behind it. The middle stays straight.
- **Fusing.** Two sheets that come near grow a neck and become one piece of glass with one edge.
- **Motion.** Springs, falls and eases, worked out from the time alone, so any moment can be drawn without the ones before it.
- **Three ways to show it.** The same scene in its own colours, in one colour, or as clear glass.
- **Small sizes.** Lines thinner than a pixel fade instead of blurring. The icons below still read at 24 pixels.

![Twenty icons drawn as coloured glass on dark tiles](docs/images/icons.png)

**One switch changes them all.** Their own colours, one colour, or clear glass over whatever is behind:

![Seven icons in three rows over a colourful picture: in their own colours, all in red, and as clear glass](docs/images/tones.png)

```sh
liquid-blood draw drop.glass --tone "#f2142a" -o red.png
liquid-blood draw drop.glass --tone clear --behind wall.jpg -o clear.png
```

The outlines above come from [Hemoglyph](https://hemoglyph.abaans.dev/).

## How it works

Most glass effects copy the screen, blur it in several passes, and bend the copy. Liquid Blood draws in one pass.

Every shape becomes a distance field once. Then one ray goes down through the stack for each pixel. Each sheet moves the ray, widens it, and colours what lies below. A wider ray reads softer edges from the sheets under it, so frost needs no blur pass and no picture in between. A ray skips every sheet that cannot reach it, so a small sheet on a large screen costs little.

The shader is one file of ordinary Blood, [glass/shade.blood](glass/shade.blood). The processor runs it as it is. A small tool in this repository turns the same file into Metal for the GPU. The benchmark compares the two pictures, and they stay within one step in 255. The same tool writes it for the browser too, so the [website](https://liquidblood.abaans.dev/) draws with this shader and not with an imitation.

Two things are not Blood. About ten one-line maths helpers and the entry points of the GPU programs are Metal and GLSL text, kept in [lower/main.blood](lower/main.blood). And the build scripts are shell.

## How fast

On a MacBook Pro with an M5 Pro:

| | |
| --- | --- |
| A phone screen of moving glass, 1206 × 2622 pixels | 0.88 ms a frame |
| Four sheets of glass at 3840 × 3840 | 2.85 ms a frame |
| All 10,431 icons of Hemoglyph 0.7.0 in glass, as PNG files | 1.64 s |
| The whole command | one file of 1.46 MB |

The same scene in three renderers, each held to 60 frames a second:

| | Processor time a frame | Memory |
| --- | --- | --- |
| **Liquid Blood** | **0.20 ms** | **153 MB** |
| liquid-rust 0.2.6 | 1.82 ms | 293 MB |
| Chrome 159, `backdrop-filter` | 4.13 ms | 599 MB |

GPU time is about even for all three. Chrome's memory is a whole browser with one page open. liquid-rust is faster than we are when the picture behind the glass changes with every frame. [The benchmark](docs/benchmark.md) has the method, the scenes and the limits.

## In your own Blood program

`glass/` is a package that asks for threads and touches nothing else. Add it to your `package.blood`:

```blood
Dep { name: "liquid", source: .Git { url: "https://github.com/Abaans/liquid-blood.git", tag: "v0.1.3", path: "glass" }, caps: [.Scheduler] }
```

Then draw:

```blood
let plan = liquid.Plan.read(text)?
let scene = liquid.Scene {}
plan.make(mut scene, 512)
plan.pose(mut scene, 1.25, 512)
let picture = scene.draw(512, 512)
```

`make` builds the distance fields once. `pose` is cheap, so it can run for every frame. `scene.behind(picture)`, called before `pose`, puts a picture of your own behind the glass. `scene.tone(.Clear, 0)`, called after `pose`, makes all of it clear, and `.One(colour)` makes it one colour.

## Questions

### How do I add liquid glass to a website?

Draw a scene with `liquid-blood draw`, or film it with `liquid-blood film`, and put the picture in a plain `<img>`. It looks the same in every browser. [The steps, and when CSS is the better choice](https://liquidblood.abaans.dev/liquid-glass-website/).

### Can Claude Code, Codex or Cursor make liquid glass?

Yes. The installer adds a skill, and `liquid-blood mcp` serves the same work as MCP tools. Ask in plain words, or type `/liquid-blood make our logo glass`. [Set it up](https://liquidblood.abaans.dev/liquid-glass-mcp/).

### Can I turn an SVG into a glass icon?

Yes. Put the path data of each part on a `path` line in a sheet of its own. Turn strokes into outlines first. [How to make a glass icon](https://liquidblood.abaans.dev/liquid-glass-icons/).

### Is it free for commercial work?

Yes. It is under the [MIT license](LICENSE). Keep its notice when you pass on copies of the code.

### Which systems does it run on?

macOS on Apple silicon and Linux on x86-64. There is no Windows version yet. The pictures work anywhere.

## Limits

- It bends what is in the scene. It does not bend other windows on your screen.
- Paths are filled. Turn a stroke into an outline first.
- Colours are sRGB.

## Contribute

Scenes, fixes and better words are all welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## Thanks

The idea of drawing glass from distance fields in one shader was learned from [liquid-rust](https://github.com/al1h3n/liquid-rust) by al1h3n. No code was taken from it.

Liquid Blood is not made by or connected with Apple.

[MIT](LICENSE)
