# Notes

## The physics, and where it is bent

- The background follows light rays in the Schwarzschild metric, `u'' = 1.5u^2 - u`, with the radius of the hole set to 1. The pod, its trail and the markers are placed through the same metric.
- The pod falls with `-1/(2r^2)` on its own clock. The engine pushes with a constant 0.5. No real rocket could hold that, and its fuel is called air.
- Both clocks come from the path flown: `(dT/dtau)^2 = (u^2 + f)/f^2` with `f = 1 - 1/r`, where `u` is the pod's speed on its own clock. The station sits at `r = 6`.
- `yearTau = 6`: six units of station time are one year of the story. That number is storytelling.
- Air, engine wear and the clamp timer are there for the game.

## Five simulated players, 100 dives each

From `node players.mjs`:

| player | lost | years per dive | years per survived dive | middle dive, seconds | middle closest point |
|---|---|---|---|---|---|
| idle, never presses | 100 | 0 | none | 14.9 | 1.03 |
| timid | 2 | 2.90 | 2.96 | 12.6 | 4.27 |
| watcher | 2 | 5.43 | 5.54 | 19.2 | 2.27 |
| greedy | 25 | 16.51 | 22.02 | 39.7 | 1.05 |
| random | 2 | 0.14 to 0.20 | about the same | 0.4 | 6 |

Versions 5 and 6 give the same numbers, apart from `random`.

## Her window

- It runs on the same station clock as the physics. Deeper means her days run together.
- On a phone it is a band above the disc, on a wide screen a box at the top right. The page works out where the black is and puts it there.
- She waves when the pod docks. When it falls she watches for a moment, then goes on: table, kitchen, plant, chair.
- She ages in seven or eight drawings. A partner appears from 27, a daughter is born when she is 36, the partner's chair is empty from 58, and from 95 nobody comes.
- Nothing on the page explains the window.

## The last corrections, from `version-6.html` to `index.html`

- Hair on seated people was drawn at standing height. Fixed.
- The words about the daughter wait until Maya is 39.
- Fast days blur into one dusk, and Maya is drawn faintly in every place she would be.
- The light around the window and the lamp ended in a hard edge. Both fade now.
- In a small frame the hole shrinks and sinks until the window fits.
- Three lines were too long for a narrow phone.

## Still rough

- There is no reduced-motion option.
- Between the drawings her age does not show.
- On a machine without a graphics chip it ran at about 12 pictures a second.
