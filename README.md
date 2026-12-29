# RMX-Stamina

A configurable stamina system for Longshot, with a segmented HUD bar, action costs, continuous drains, exhaustion handling, Poe Boost, and Agony Stone Reward Boost.

## Requirements

- Longshot 4.3.1 or newer, for the `player.state().gait` feature used to detect the actual sprint state.
- RMX-Stamina uses Longshot script, state, actor, audio, input, storage, and reward-rule APIs. API availability can vary between Longshot releases; keeping Longshot up to date is recommended.

## Installation

1. Close the game.
2. Open the Longshot Launcher and select the profile or mod pack where you want to install the mod.
3. Open **Mods** → **Add mods** → **Add a file**.
4. Select the RMX-Stamina ZIP.
5. Enable **RMX-Stamina** and launch the game.

For manual installation, extract the ZIP and copy the `local~rmx-stamina` folder into the launcher's mods folder.

### Sounds

The alert sounds in `sounds/` are free sound effects without copyright, converted to WAV for the Longshot audio API. They are included with the mod, so no extra files are needed.

## Features

- 16-segment stamina bar, scaling from 8 to 16 segments with Gold Skulltulas.
- Normal and simplified HUD styles, color and position adjustments, and idle visibility options.
- Configurable costs for dodging, attacks, jumping, guarding, sword charging, Boomerang, Hookshot, lifting/throwing objects, and vertical/horizontal hammer hits.
- Violent, Defensive, Balanced, and Custom balance presets.
- Lifted objects, bombs, and Bombchus: stamina drains while held and the drain ends when the item is put down, thrown, returned, Link takes damage, or a held bomb explodes.
- Exhaustion limits action buttons and movement until stamina recovers. Link can still throw a carried object while exhausted.
- Audio and visual alerts for low stamina and exhaustion.
- Sprint (optional, off by default): stamina is spent per second only while an enemy is within the configured range. After a detected roll, sprint charging begins 0.5 s after the roll; direct Longshot Sprint (L3), which skips rolling, charges immediately.
- All costs are configurable in the Longshot F1 settings and included in the balance presets.

## Settings

The RMX-Stamina settings page in Longshot includes:

- HUD position, visibility, style, and color.
- Boost color and optional custom HEX color.
- Reward Boost activation.
- Balance preset, stamina costs, sprint enemy range, and regeneration settings.

## License

MIT. See `LICENSE`.

## Diagnostic tools (test build)

Version 1.7.7-test.2 adds an optional diagnostic HUD, enabled by default with the setting **Diagnostics: HUD and Event Log**. It reports Link's mode/age/map, behaviour and body/voice animations, life, position and estimated movement speed, stamina value/status, ranged projectile state, selected inventory quantities, and recent costs/regeneration events.

The event log uses the `[RMX-DIAG]` prefix in Longshot's log. Discrete actions are logged as they occur; continuous drain (bow, slingshot, sword, sprint and climbing) and regeneration are aggregated to one line per second.

## Source code and test snapshots

The public source repository is [VCDev-Mod/rmx-estamina-releases](https://github.com/VCDev-Mod/rmx-estamina-releases). Historical test snapshots are listed in [test-versions/README.md](test-versions/README.md).

**Current test package:** [RMX-Stamina v1.7.12 ZIP](https://github.com/VCDev-Mod/rmx-estamina-releases/blob/main/dist/rmx-stamina-v1.7.12-sprint-enemy-roll-delay.zip).
