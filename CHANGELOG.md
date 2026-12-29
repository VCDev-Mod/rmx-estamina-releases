# Changelog

## 1.7.12 — enemy-gated sprint and roll delay
- Restores the enemy-proximity gate from v1.7.10: Cost: Sprint only drains while an Enemy_* actor is inside the configurable Sprint: Enemy Range (8 m by default).
- Uses Longshot's actual player.state().gait === "sprint" for movement detection; no L3/R3 button polling.
- A detected Rolling animation delays sprint charging until 0.5 s after the roll. Direct Longshot Sprint (L3), with no preceding roll, charges immediately.
- Keeps the 1 s bounded airborne grace and adds diagnostic events for roll detection, sprint origin/delay, and enemy-range transitions.

## 1.7.11 — Longshot sprint gait detection
- Detects Longshot/native sprint through `player.state().gait === "sprint"` rather than requiring a preceding `Rolling` animation or a speed threshold in `Walk/Move`.
- Removes the nearby-enemy condition: sprint stamina drains whenever the actual sprint gait is active and the F1 `Cost: Sprint` option is enabled.
- Keeps a short airborne grace through jumps/landings, and logs gait transitions for the next diagnostic review.
- Declares `requires = ["player.state.gait"]`; requires Longshot 4.3.1 or newer.


## 1.7.10 — Animation-driven ranged stamina
- Removed ZL from ranged stamina activation and release; pull, shot and release are detected from Link's animation states.
- Added `BowChargeUpper` so the loaded session survives the upper-body animation used while moving.
- A direct ranged shot animation without a prior pull now costs one segment; a shot after a paid pull does not charge twice.
- Generic `BowCharge`/`BowShoot` states are attributed to the equipped slingshot or bow from a cached inventory check.
- A short missing-pull-animation grace stops continuous drain after release while retaining the paid-projectile flag; firing later does not double-charge.\n- Animation transitions and shots are logged for diagnosis.


## 1.7.9 — Ranged session lifecycle fix
- ZL now ends the bow/slingshot stamina session as soon as aiming is released, independent of movement animations.
- Shot follow-through animations are recognized; a new pull waits for the prior charge animation to reset.
- Diagnostic HUD no longer relies on Column, records ZL/ranged animation states, and guards missing UI components.


## 1.7.7-test.1 (test build)
- Corrige a cobrança de estamina no sprint: a cobrança termina assim que Link deixa de correr; a regeneração volta imediatamente, sem o atraso global.
- Corrige o estilingue/arco: B guarda o projétil carregado e encerra a drenagem contínua sem exigir que Link saia da mira. B também permanece disponível para guardar o projétil durante a exaustão.
- Build de teste para validação em jogo; ainda requer teste de runtime.

## 1.7.5
- Limpeza de código sem mudança de lógica: `playerState()` lido uma vez por frame e reaproveitado; removidos os casts `as any` do bloco de associação da bomba; `RangedSets` deixou de ser exportado.

## 1.7.4
- Comentários do código traduzidos para inglês (sem mudança de lógica).

## 1.7.3
- Sons novos (sem copyright): exaustão, alarme crítico, Poe e estamina cheia (WAV, formato exigido pela API de áudio).
- Alarme crítico igualado ao volume do estamina cheio; exaustão +1 dB.

## 1.7.2
- Troca dos sons do jogo pelos sons novos nos eventos de crítico, exaustão, saída da exaustão e início do Poe.

## 1.7.1
- Opções de custo novas (escalada, escudo hylian, giro sem carregamento, sprint) integradas aos presets do F1.

## 1.7.0
- Versão final: código limpo, sem depuração e sem variáveis não usadas. Lógica igual à 1.6.6.

## 1.6.6
- Sprint só cobra com inimigo (Enemy_*) dentro da distância configurável (padrão 8 m).

## 1.6.5
- Sprint continua ao passar por obstáculos (pulo, degrau, queda) com tolerância de 1 s; piscar na cor da barra.

## 1.6.4
- Escalada sem estamina solta a parede após 2 s; sprint não fica preso ligado ao sair do jogo.

## 1.6.3
- Pulos seguidos na parede cobram; escalada sem estamina com velocidade reduzida (sem travar); piscar no sprint.

## 1.6.2
- Mira com movimento não cobra mais (só o corpo de puxar a corda inicia sessão do arco/estilingue).

## 1.6.1
- Sprint depois de rolar; escalada cobra só ao mover; soltura automática da parede com B.

## 1.6.0
- Custos novos: escalada (1/s), escudo hylian (1 por bloqueio), giro sem carregamento (3), sprint (opcional).

## 1.5.9
- Opções de custo no F1 com presets (Violent, Defensive, Balanced).

## 1.5.0
- Martelo: 4 segmentos vertical, 3 horizontal, por golpe (contado pela voz).


## 1.7.8 — Diagnostic beta instrumentation
- Added a diagnostic HUD for Link state, position-derived speed, stamina state, selected inventory counts and recent stamina events.
- Added `[RMX-DIAG]` event logging for action costs, ranged pulls/shots/stows, continuous drains, regeneration and exhaustion/recovery. Continuous costs are aggregated once per second.
- Removed per-frame bow/slingshot inventory reads. Ammo is sampled at pull start and every 0.5 s only while a projectile is loaded; diagnostic inventory is sampled every 3 s.
- Reduced Bomb/Bombchu inventory polling from 0.15 s to 0.3 s.
