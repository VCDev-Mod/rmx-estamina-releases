# RMX-Stamina — v1.7.12

A configurable stamina system for Ocarina of Time in Longshot. It adds a segmented HUD bar, configurable action costs, continuous stamina drains, exhaustion handling, reward boosts, and optional enemy-gated sprint costs.

## Requirements

- Longshot 4.3.1 or newer.
- This version declares the `player.state.gait` API feature, used to detect Longshot's actual sprint state.
- The mod uses Longshot's script, state, actor, audio, input, storage, UI, item and reward-rule APIs.

## Installation

After RMX-Stamina is accepted into the Longshot mods index, open **Mods → Add mods** in the Longshot Launcher, search for **RMX-Stamina**, review its permissions, and install it.

## Features

- A stamina HUD with 16 segments, scaling from 8 to 16 with Gold Skulltulas.
- Normal and simplified display styles, adjustable position, selectable colours, custom HEX colours, and idle visibility settings.
- Configurable stamina costs for dodging, attacks, jumps, blocking, charged attacks, bow and slingshot, Boomerang, Hookshot, lifting and throwing objects, hammer attacks, and climbing.
- Violent, Defensive, Balanced and Custom balance presets.
- Bow and slingshot stamina tracking based on the ranged-action lifecycle, including continuous drain while holding a loaded projectile.
- Continuous stamina drain while carrying supported objects, bombs and Bombchus, with lifecycle handling when an item is put down, thrown, returned, or otherwise ends its held state.
- Exhaustion handling that limits actions and movement until stamina recovers.
- Poe Boost: 10 seconds of stamina immunity after Link regains control.
- Agony Stone Reward Boost: infinite stamina while the stone is equipped, with detection for child and adult Link.
- Temporary 20-Skulltula and 100-Skulltula reward swapping before the Agony Stone is obtained; the temporary rules are removed after the stone is obtained.
- Climbing costs stamina only while Link is moving on a wall. Without stamina, climbing slows for 2 seconds before Link releases the wall automatically.
- Hylian Shield crouched blocking has its own configurable cost.
- Optional sprint stamina cost, off by default. It drains only while an `Enemy_*` actor is inside the configured range (8 m by default). After a detected roll, charging starts 0.5 seconds later; direct Longshot Sprint (L3) charges immediately.
- Audio and visual alerts for critical stamina, exhaustion, recovery and Poe Boost.
- An optional diagnostic HUD and event log, controlled by **Diagnostics: HUD and Event Log** in the F1 settings. It is enabled by default and can be turned off.

## Settings

Open the RMX-Stamina settings in Longshot (F1) to adjust HUD layout and appearance, stamina costs, regeneration, balance presets, reward boosts, sprint range and diagnostics.

The diagnostics display selected Link state, estimated movement speed, stamina events and a limited inventory snapshot. It samples at a bounded rate to reduce overhead. Longshot's log uses the `[RMX-DIAG]` prefix for diagnostic events. Review and redact local paths, profile/save identifiers and unrelated environment details before sharing log excerpts; do not publish raw logs.

## License

MIT. See [LICENSE](LICENSE).

## Source

The public source repository is [VCDev-Mod/rmx-estamina-releases](https://github.com/VCDev-Mod/rmx-estamina-releases).
