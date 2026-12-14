# Technical Design: Melhorar o plugin spec-driven-dev (v3)

## 1. Arquitetura e componentes

```mermaid
flowchart TD
    User[Usuário] --> Router[SKILL.md roteadora]
    Router --> Phases[references: requirements/design/tasks/execution/lifecycle]
    Router --> Bdd[bdd-lite.md opcional]
    Phases --> Templates[resources/]
    Phases --> Scripts[scripts/: scaffold, validate, compute-waves, sync-state]
    Scripts --> Specs[specs/ do projeto consumidor]
    ClaudePlugin[.claude-plugin/ + commands/ + hooks/] --> Router
```

A skill vira roteador: mantém invariantes e delega detalhes às referências. `rules/AGENTS.md` apenas aponta para a skill canônica, eliminando duplicação.

## 2. Contratos e interfaces

- Artefatos: `specs/<slug>/{requirements|bugfix}.md`, `design.md`, `tasks.md`, `state.lock.yaml`; índice `specs/features.yaml`.
- Campos novos opcionais: `risk: low|medium|high`, `bdd_lite: boolean`; campo de task `Cenário de aceitação` aceita referência `REQ-N → teste` ou `N/A`.
- Scripts: CommonJS, zero dependências, executáveis por `node` a partir de qualquer diretório consumidor via caminho da skill.

## 3. Menor diff viável

| Alternativa | Complexidade | Dependências | Avaliação |
|---|---:|---:|---|
| Estender a v2 in-place (templates + scripts + refs) | Baixa | Nenhuma | Reusa parser/testes, corrige texto onde quebra — escolhida. |
| Reescrever do zero em outra linguagem/runner | Alta | Provavelmente novas | Migração sem ganho mensurável; descartada. |

## 4. Raio de impacto

- Consumidores v2: templates ganham seções opcionais; parser continua aceitando `Depende de`/`depends_on` e `Arquivos`/`Files`.
- Hooks Claude Code: `session-start`/`remind-sync` somente leitura; `guard-planning` opt-in por `specs/.sdd-guard-enabled`.
- Testes: suíte local cobre waves/validação/scaffold/sync/evals + exemplo-ouro validado.
- Nenhum dado de usuário é migrado; índice e estado são reconciliáveis por `sync-state.js` (dry-run padrão).

## 5. Estratégia de testes

`npm test` executa: `compute-waves` (ciclos, dependência ausente, duplicidade, autodependência, conflito de arquivo), `validate-spec` (incl. BDD-lite em alto risco e N/A), `scaffold`, `sync-state` e schema de evals; valida o exemplo-ouro. Distribuição verificada com `claude plugin validate .`.

## 6. Risco, segurança, observabilidade e rollback

- **Risco:** alto nos contratos de artefato/validador; mitigado por compatibilidade aditiva e testes negativos.
- **Segurança:** hooks não escrevem; guard opt-in; scripts sem rede e sem dependências externas.
- **Observabilidade:** mensagens de erro nomeiam task/REQ/arquivo; hooks emitem `additionalContext`/`systemMessage` sem dados sensíveis.
- **Rollback:** reverter para a cópia v2 (quando houver Git) ou remover `.claude-plugin/`, `commands/` e `hooks/` mantendo templates novos — specs geradas continuam sendo Markdown/YAML legíveis.
