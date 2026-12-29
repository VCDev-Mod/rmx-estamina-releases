# Auditoria de dependência de botões — RMX-Stamina 1.7.12

Data: 2026-12-29

## Escopo e snapshot

Auditoria estática do código entregue na versão 1.7.12, branch
`test-v1.7.12-sprint-enemy-roll-delay.1`, commit
`09709866c2ebe728ad095067c8cbd880b2b92f28`.

Arquivos revisados:
- `src/main.ts` — blob `63df68c6f84aa445c92620c1a08874f284a9f8b2`
- `src/ranged.ts` — blob `7e8fcc24896842c341d190ac3e8385f3a445604c`
- `src/stamina.ts` — blob `580e619f4c266b44ad83b23745c7eb59338cedc6`
- `mod.toml`

Nenhum arquivo de código foi alterado nesta auditoria.

## Conclusão geral

Não foram encontrados códigos de teclas físicas, scancodes, nomes de teclas de teclado, nem leitura direta de L3/R3. O sprint é determinado pelo estado de marcha `player.state().gait`; os custos de ações são predominantemente associados a behaviours, animações, eventos de inventário e condições do jogador.

Há três dependências explícitas de botões lógicos em `src/main.ts`. Elas não equivalem necessariamente a teclas físicas fixas: `pad.intercept` lê `draft.buttons`, e o próprio código identifica B como o botão lógico após o mapeamento do controle. Portanto, remapear a tecla física que aciona A/B/X/Y/R/ZR tende a continuar funcionando enquanto o jogo mantiver a mesma ação lógica. A limitação aparece quando a lógica do mod pressupõe que uma ação específica do jogo continuará associada ao identificador lógico A ou B.

## Ocorrências encontradas

### 1. Bloqueio de ações durante exaustão

Arquivo: `src/main.ts`, constantes próximas às linhas 81–85 e `pad.intercept` próximo às linhas 645–685.

- `BLOCKED_BUTTONS = ["a", "b", "x", "y", "r", "zr"]`.
- Durante a exaustão, o mod remove do draft os botões lógicos pressionados nessa lista.
- Exceções codificadas: A continua permitido quando Link carrega um objeto (para poder lançá-lo); B continua permitido na parede (para soltar-se) e com projétil carregado (para guardá-lo).
- O evento de aviso de tentativa bloqueada também usa a borda de pressão desses identificadores.

**Classificação:** dependência direta de identificadores de botões lógicos; não é uma detecção por animação. Não há leitura de tecla física.

**Possível transição:** parcialmente direcionável por estado/ação. As exceções já usam condições in-game (`carryingObject`, `wallLockedNow`, `rangedSessionActive`), mas a lista principal de ações bloqueadas permanece fixa. Uma migração completa exigiria uma API que permita interceptar/cancelar ações sem enumerar botões lógicos, ou um mapa confiável de ação semântica → entrada atual. Não foi identificada essa API no código atual.

**Risco de compatibilidade:** baixo para remapeamento físico comum (a ação lógica A continua sendo A mesmo que use outra tecla); potencialmente alto se o jogador puder remapear a função semântica do jogo para outro identificador lógico ou se o jogo/modpack alterar quais ações cada botão lógico dispara.

### 2. Guardar arco/estilingue com B

Arquivo: `src/main.ts`, dentro de `pad.intercept`, próximo às linhas 650–659.

- O código detecta a borda de pressão de `draft.buttons.b`.
- Se houver projétil carregado, define `rangedCancelRequested`; no loop do jogo isso chama `rangedBow.stowProjectile()`.
- A detecção é feita pela entrada lógica B, não por uma animação/estado que confirme que o projétil foi guardado.

**Classificação:** dependência direta do botão lógico B para encerrar a sessão de drenagem.

**Possível transição:** boa candidata a ser substituída por uma condição in-game. O `RangedTracker` já observa as animações de puxada/disparo e possui tolerância de 0,35 s para desaparecimento da animação de puxada. A perda confirmada do estado de puxada poderia encerrar a drenagem sem consultar B, desde que o comportamento real do jogo confirme que guardar/cancelar sempre remove esses estados. A queda de munição já é usada como sinal independente de disparo, mas não identifica necessariamente o ato de guardar.

**Limite:** essa mudança substituiria a detecção do ato de guardar para fins de estamina; não simularia o comando de guardar. O jogo continuaria recebendo o botão escolhido pelo jogador.

### 3. Soltar automaticamente da parede durante exaustão

Arquivo: `src/main.ts`, próximo às linhas 1045–1046.

- Quando Link permanece escalando sem estamina por `WALL_RELEASE_DELAY` (2 s), o mod chama `press("b", { seconds: 0.1 })`.
- Isso injeta o botão lógico B para provocar a ação de soltar-se da parede.

**Classificação:** comando de entrada sintético, explicitamente amarrado ao botão lógico B; não é apenas detecção de estado.

**Possível transição:** não é substituível apenas por uma condição/animação de observação, porque o mod precisa provocar a ação, não apenas reconhecê-la. Seria necessário localizar uma API oficial de detach/release do jogador ou uma ação semântica de soltar-se da parede. Nenhuma foi identificada no código auditado. Alterar a animação diretamente não foi considerado equivalente nem seguro.

**Risco de compatibilidade:** remapeamento físico de B deve ser preservado se `press("b")` injeta a ação lógica B no pipeline do Longshot. Se a ação de soltar da parede tiver sido remapeada para outro identificador lógico, o comando sintético poderá não corresponder à configuração do jogador.

## O que já é dirigido por estado do jogo

- Sprint: `player.state().gait === "sprint"`; não consulta L3/R3.
- Início/fim de puxada, disparo e retenção de arco/estilingue: animações e variação de munição em `src/ranged.ts`; o botão B é atualmente um caminho adicional para stow.
- Ataque, esquiva, salto, bloqueio, carga de espada: behaviours/animações e transições em `src/stamina.ts` e `src/main.ts`.
- Escalada e salto na parede: behaviour, animação e velocidade.
- Boomerang, Hookshot, martelo e Deku Stick: animações/voz.
- Objetos, bombas e Bombchus: animações, contagem de inventário, vida e eventos de remoção/morte de ator.
- Poe Boost e Reward Boost: animações, modo/controle, inventário e presença do ator equipado.
- Limitação do analógico durante exaustão: escala os valores analógicos recebidos em `draft.left`; não depende de uma tecla direcional específica.

## Símbolos que parecem depender de botão, mas não leem entrada

- `st.holding` e `holdSource` em `src/stamina.ts` são estados internos de retenção; o débito é dirigido pelo ciclo de estado iniciado pelo código, não por uma consulta de botão.
- O comentário “button held” na configuração `Cost: Hold Charge` descreve a experiência de uso. A implementação observa o behaviour `Charge` e o estado interno de retenção.
- `mod.toml` declara permissão `input.write` porque o mod intercepta/insere entradas; a permissão, por si só, não representa outra dependência de tecla.

## Priorização sugerida para uma etapa futura (sem alterações nesta auditoria)

1. **Primeira candidata:** substituir o encerramento por B da sessão de arco/estilingue por confirmação da perda do estado/animação de puxada, após validar que o estado realmente desaparece ao guardar.
2. **Segunda candidata:** investigar se Longshot expõe interceptação por ação semântica ou configuração de mapeamento, para tornar o bloqueio de exaustão independente da lista fixa A/B/X/Y/R/ZR.
3. **Dependência que provavelmente permanece:** o comando de soltar da parede precisa de uma ação de saída. Só deve ser migrado se houver API oficial para essa ação ou uma forma documentada de invocar a ação sem escolher um botão lógico.

## Validação e limites

Esta é uma revisão estática dos arquivos e símbolos citados. Não foram feitas correções, build, execução in-game ou testes com configurações alternativas de controle. A compatibilidade com remapeamento físico é inferida pela leitura de `draft.buttons` após o mapeamento, conforme comentário no código; ainda não foi testada com um perfil de controles customizado.
