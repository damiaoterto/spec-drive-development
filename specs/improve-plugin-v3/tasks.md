# Implementation Tasks: Melhorar o plugin spec-driven-dev (v3)

Status: completed

### Wave 1 (base determinística)

- [x] Task 1.1: Corrigir waves e adicionar validação, scaffold e sync
  - **Requisitos vinculados:** REQ-2, REQ-3, REQ-4
  - **Arquivos:** `skills/sdd-planner/scripts/compute-waves.js`, `skills/sdd-planner/scripts/validate-spec.js`, `skills/sdd-planner/scripts/scaffold.js`, `skills/sdd-planner/scripts/sync-state.js`, `package.json`
  - **Reuso / Menor Diff:** Node stdlib e parser existente; sem novas dependências.
  - **O que alterar:** distinguir classes de erro de dependência, detectar arquivos em conflito; validar specs; criar scaffold e sincronizar estado com dry-run.
  - **Cenário de aceitação:** REQ-2/REQ-3 — testes `test-compute-waves.js`, `test-validate-spec.js`, `test-scaffold.js`, `test-sync-state.js`.
  - **Código previsto:** CommonJS exports puros para testes e CLI via `require.main === module`.
  - **Prevenção de Retrabalho:** preservar parser e aliases PT/EN; testar diretório temporário.
  - **Validação:** `npm test` — aprovado.

### Wave 2 (BDD-lite, skill e templates)

- [x] Task 2.1: Adicionar BDD-lite opcional com validador
  - **Requisitos vinculados:** REQ-5, REQ-6
  - **Depende de:** Task 1.1
  - **Arquivos:** `skills/sdd-planner/references/bdd-lite.md`, templates de requirements/design/tasks/state, `validate-spec.js`, testes.
  - **Reuso / Menor Diff:** Markdown e parser Node existente; testes nativos, sem Cucumber.
  - **O que alterar:** critérios de uso por risco/ambiguidade, formato Dado/Quando/Então, REQ→cenário→teste; warnings para risco alto, strict e N/A.
  - **Cenário de aceitação:** REQ-5 — spec high risk sem cenário avisa, com cenário e teste não avisa -> `test-validate-spec.js`.
  - **Código previsto:** `bdd_lite: false` default e `risk: medium` no state template.
  - **Prevenção de Retrabalho:** manter BDD-lite não bloqueante para specs comuns; sem dependência/runner.
  - **Validação:** `npm test` — aprovado.

- [x] Task 2.2: Refatorar skill para referências progressivas e adicionar perfis/evals
  - **Requisitos vinculados:** REQ-1, REQ-5
  - **Depende de:** Task 1.1
  - **Arquivos:** `skills/sdd-planner/SKILL.md`, `references/*.md`, `references/profiles/*.md`, `evals/cases.json`, `scripts/test-evals.js`.
  - **Reuso / Menor Diff:** conteúdo existente segmentado por fase; sem runtime adicional.
  - **O que alterar:** roteador, modos review/audit/archive, regras de decisão, perfis por plataforma e cenários de eval.
  - **Cenário de aceitação:** REQ-1 — casos de roteamento e quick spec -> `evals/cases.json`.
  - **Código previsto:** SKILL.md com links relativos às referências sob demanda.
  - **Prevenção de Retrabalho:** carregar somente a referência necessária; manter invariantes numa fonte canônica.
  - **Validação:** `npm test` — schema de evals aprovado; evals comportamentais ainda exigem execução manual no harness/modelo.

### Wave 3 (distribuição e entrega)

- [x] Task 3.1: Integrar Claude Code/Antigravity, hooks, docs e CI
  - **Requisitos vinculados:** REQ-7
  - **Depende de:** Task 2.1, Task 2.2
  - **Arquivos:** `.claude-plugin/plugin.json`, `plugin.json`, `commands/`, `hooks/`, `rules/AGENTS.md`, `README.md`, `CHANGELOG.md`, `LICENSE`, `.github/workflows/ci.yml`.
  - **Reuso / Menor Diff:** diretórios padrão do Claude Code e CI em GitHub Actions.
  - **O que alterar:** manifesto, comandos, hooks read-only/opt-in, documentação e CI.
  - **Cenário de aceitação:** REQ-7 — validar estrutura e JSON -> `claude plugin validate .`, checks JSON em CI.
  - **Código previsto:** hooks usam `CLAUDE_PLUGIN_ROOT`, opt-in via `specs/.sdd-guard-enabled`.
  - **Prevenção de Retrabalho:** Antigravity mantém o manifesto raiz; Claude Code usa `.claude-plugin/plugin.json`.
  - **Validação:** `npm test` e `claude plugin validate .` — aprovados.

### Wave 4 (dogfood e revisão)

- [x] Task 4.1: Dogfood, validar exemplo e revisar BDD-lite
  - **Requisitos vinculados:** REQ-1, REQ-2, REQ-5, REQ-6, REQ-7
  - **Depende de:** Task 3.1
  - **Arquivos:** `skills/sdd-planner/examples/mini-feature/*`, `specs/improve-plugin-v3/*`.
  - **Reuso / Menor Diff:** templates e validador já implementados.
  - **O que alterar:** exemplo-ouro de risco baixo sem BDD obrigatório; spec desta mudança; documentação da fonte BDD.
  - **Cenário de aceitação:** REQ-5/REQ-6 — BDD condicional em risco alto e N/A em baixo -> `test-validate-spec.js`.
  - **Código previsto:** exemplo contendo todos os campos e `Cenário de aceitação: N/A`.
  - **Prevenção de Retrabalho:** validar exemplo e spec dogfood com a mesma CLI da CI.
  - **Validação:** `npm test` e `claude plugin validate .` — aprovados.
