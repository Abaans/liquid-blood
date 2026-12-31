# Liquid Blood guide

Liquid Blood draws glass from scenes. A scene is plain text: one sheet of glass, then its shapes, one per line. No command here asks a question or opens a window.

## The loop

```sh
liquid-blood new drop.glass
liquid-blood check drop.glass --json
liquid-blood draw drop.glass --size 512 -o drop.png
liquid-blood film drop.glass -o drop-film.png
```

1. Write a scene.
2. `draw` it, open the PNG and look at it.
3. Change the scene until it looks right.
4. If it moves, `draw` it at a few moments with `--time`, then `film` it.

A scene that reads without a mistake can still look wrong. Look at the picture before you call it finished.

`-` stands for stdin, so a scene never has to touch the disk:

```sh
liquid-blood draw - --size 256 -o two.png <<'GLASS'
back #17171b #08080a
glass left #f2142a fuse 3
  circle 9 12 4
glass right #f2142a
  circle 15.5 12 4
GLASS
```

## A scene

```text
canvas 24 24
back #17171b #08080a

glass coin #f2142a
  circle 12 12 6.6

glass sign #ffdada #e89a9a bevel 0.6 bend 0.4
  rect 11.3 8 1.4 8 0.7
```

- `canvas WIDTH HEIGHT` is the size in units. It is 24 by 24 unless you say otherwise. `y` runs down.
- `back #TOP #BOTTOM` puts a colour behind everything. Without it the picture is see-through.
- `glass NAME #TOP #BOTTOM SETTING NUMBER …` begins a sheet. Sheets lie in the order you write them, the first at the bottom. Without a second colour the sheet darkens toward its bottom.
- Lines that begin with `//` are notes.

Indenting is for the reader. It changes nothing.

## Shapes

| Line | Draws |
| --- | --- |
| `path M4 4h16v16z` | Any SVG path data, filled |
| `circle X Y RADIUS` | A circle |
| `oval X Y RADIUS-X RADIUS-Y` | An ellipse |
| `rect X Y WIDTH HEIGHT CORNER` | A rectangle. Its corners take their curve gradually |

A sheet holds as many shapes as you like, and they become one outline. Put `cut` before a shape to take it away from the ones above it, or `invert` to swap inside and outside where they meet.

Paths are filled and not stroked. Turn a stroke into an outline first.

## Settings

Lengths are in units of the canvas.

| Setting | Without it | What it does |
| --- | --- | --- |
| `x`, `y` | 0 | Moves the sheet |
| `scale` | 1 | Grows it about its middle |
| `turn` | 0 | Turns it, in degrees |
| `flip` | 0 | Turns it like a coin, in degrees |
| `body` | 0.6 | How strong its own colour is |
| `hide` | 0.38 | How much it hides of what is under it |
| `present` | 1 | Whether it is there, 0 to 1 |
| `grow` | 0 | Makes it fatter, or thinner below 0 |
| `fuse` | 0 | How far it flows to meet the next sheet |
| `bevel` | 1.6 | How wide its round edge is |
| `bend` | 0.5 | How far the edge bends what is behind it |
| `slip-x`, `slip-y` | 0 | How far the thick glass seems to move what is behind it, right and down |
| `frost` | 0.05 | How much it blurs what is behind it |
| `rim` | 0.07 | How wide the light on its edge is |
| `rim-top`, `rim-low`, `rim-side` | 1, 0.35, 0.12 | How strong that light is at the top, at the bottom and all round |
| `sheen` | 0.06 | A wide faint light inside the edge |
| `line` | 0.5 | The thin dark line outside |
| `drop`, `soft`, `shade` | 0.5, 0.9, 0.35 | How far the shadow falls, how soft it is, how dark |
| `stain` | 0.25 | How much of the sheet's colour the shadow keeps |
| `glow`, `reach` | 0, 4 | Light the sheet gives off, and how far that goes |

- Where `body` is more than `hide`, sheets get brighter where they overlap. That is what makes an overlap read.
- To see glass bend, put an edge under it. Then let that edge through: `hide` near 0.2, `bend` above `bevel`, as in `bevel 1.7 bend 2.8`. Over a plain colour no bend shows. Keep `bevel` under half the width of the shape, or a crease shows along its middle.
- To break a line at the edge like a straw in a glass of water, lay it under the sheet and let it end well inside. Then give the sheet `slip-x 0.85 slip-y 0.4`. `bend` alone cannot do that where a line meets the edge head on: it only slides the line along itself.
- Keep `bend` under a third of `bevel` for a calm edge. Above that the edge starts to mirror what is behind it, as thick glass does.

## Fusing

`fuse 3` joins a sheet to the next one. The two become one piece of glass with one edge, and a neck grows between them as they come near. The number says from how far away that begins. Colours run into each other across the neck. Give three sheets in a row a `fuse` on the first two and all three become one.

## Motion

```text
move SETTING from A to B at SECONDS for SECONDS even|smooth|fall
move SETTING from A to B at SECONDS spring STIFFNESS DAMPING
```

- Any setting in the table can move.
- `fall` speeds up the way a dropped thing does. `smooth` starts and ends slowly. `even` keeps one speed.
- A spring takes as long as it needs. `spring 180 14` passes its mark once and settles. More damping passes it less.
- Write several moves of one setting in the order they happen. Each holds from its start until the next one begins.

Every moment is worked out from its time alone, so `--time 1.25` draws the same picture as frame 75 of a film at 60 frames a second.

## Tones

One scene can be shown in three ways. The scene itself does not change:

```sh
liquid-blood draw drop.glass --tone "#f2142a" -o red.png
liquid-blood draw drop.glass --tone clear --behind wall.jpg -o clear.png
```

| Tone | What it does |
| --- | --- |
| `own` | Keeps the colours of the scene. This is what you get without `--tone` |
| `#rrggbb` | Makes all of it that one colour. What was lighter stays lighter, so a sign on a coin still reads. A black tile stays black |
| `clear` | Takes the colour away. A black tile turns into frosted glass that shows what is behind it |

`--behind FILE` puts a PNG, JPEG or WebP behind the glass, cut to the shape of the canvas. Clear glass needs one to look like glass. Without it the picture is see-through, and what you lay it on is not bent.

## Commands

| Command | Does |
| --- | --- |
| `guide` | Prints this page |
| `new FILE` | Writes a scene to start from. It never replaces a file |
| `check SCENE` | Says what is in a scene, or what is wrong and on which line |
| `draw SCENE` | One PNG. `--size` is its width, `--time` the moment. Without `--time` it draws the scene at rest. `--tone` and `--behind` are [above](#tones) |
| `film SCENE` | `--out name.png` writes one animated PNG, `--out folder` writes numbered frames. `--fps`, `--seconds` and `--once` do what they say. `--tone` and `--behind` work here too |
| `skill install` | Teaches the agents on this computer to use the command |
| `mcp` | Serves the same work as tools over the Model Context Protocol |

`--json` makes any of them answer with one object. `--cpu` draws on the processor even where there is a GPU.

Exit codes: 0 when the work is done, 1 when the scene has a mistake, 2 when the command could not run.
