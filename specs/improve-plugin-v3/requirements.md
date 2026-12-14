# Requirements: Melhorar o plugin spec-driven-dev (v3)

## Problema e objetivo
A v2 era um prompt monolítico útil, mas sem validação executável, distribuição Claude Code, ciclo de vida completo ou proteção determinística contra inconsistências de spec. O objetivo da v3 é reduzir retrabalho evitável e tornar as gates verificáveis — sem transformar o processo em burocracia.

## Escopo
Incluído: skill roteadora com referências progressivas; templates com risco/segurança/observabilidade/rollback; scripts determinísticos (`scaffold`, `validate-spec`, `compute-waves` endurecido, `sync-state`); comandos e manifestos Claude Code/Antigravity; hooks seguros; exemplo-ouro; evals de comportamento; BDD-lite opcional; CI e documentação.
Fora do escopo: marketplace público, ícone do plugin, Git/remote, Cucumber ou qualquer nova dependência de runtime.

## Critérios de aceite
- **REQ-1:** WHEN um agente recebe um pedido de mudança THE SYSTEM SHALL rotear para a fase/modo correto (feature, bugfix, quick spec, execute/resume, review, audit ou archive) carregando apenas a referência necessária.
  - **Cenário — roteamento por intenção**
    - **Dado** um pedido de bug vago
    - **Quando** a skill o recebe
    - **Então** ela pede reprodução/evidência antes de propor correção
- **REQ-2:** WHEN uma spec é gerada THE SYSTEM SHALL validar deterministicamente IDs, referências REQ→task, campos obrigatórios, grafo de dependências/waves, fase e risco antes de ser considerada pronta para execução.
  - **Cenário — spec inválida é sinalizada**
    - **Dado** uma spec com task referenciando REQ inexistente
    - **Quando** `validate-spec.js` é executado
    - **Então** ele reporta erro acionável sem alterar arquivos
- **REQ-3:** WHEN duas tasks da mesma wave editam o mesmo arquivo THE SYSTEM SHALL reportar conflito de paralelismo em vez de aprovar waves inseguras.
  - **Cenário — arquivo compartilhado na mesma wave**
    - **Dado** duas tasks independentes editando o mesmo arquivo
    - **Quando** as waves são calculadas
    - **Então** o validador reporta conflito de arquivo
- **REQ-4:** WHEN uma tarefa é concluída THE SYSTEM SHALL exigir a validação declarada executada antes de marcar a task como concluída e sincronizar estado/índice.
  - **Cenário — conclusão somente após validação**
    - **Dado** uma task com validação declarada
    - **Quando** o agente conclui a alteração
    - **Então** ele só marca `[x]` depois de executar a validação e sincronizar o estado
- **REQ-5:** WHEN o comportamento é ambíguo ou de alto risco THE SYSTEM SHALL permitir exemplos BDD-lite (Dado/Quando/Então) ligados a REQ e a testes no framework existente, sem exigir Cucumber.
  - **Cenário — BDD-lite é opcional, sem Cucumber**
    - **Dado** um pedido ambíguo ou de alto risco
    - **Quando** a skill planeja a mudança
    - **Então** ela oferece exemplos Dado/Quando/Então ligados a REQ e a teste existente
    - **E** ela não exige Cucumber nem nova dependência
- **REQ-6:** WHEN BDD-lite não é aplicável THE SYSTEM SHALL permitir registrar explicitamente `N/A` sem bloquear specs comuns.
  - **Cenário — BDD-lite não aplicável**
    - **Dado** uma spec de baixo risco sem regra ambígua
    - **Quando** a task declara `Cenário de aceitação: N/A`
    - **Então** o validador aceita a spec sem exigir cenários
- **REQ-7:** WHEN o plugin é validado com `claude plugin validate` e `npm test` THE SYSTEM SHALL passar nas verificações oficiais e na suíte do repositório.

  - **Cenário — spec de alto risco sem cenário**
    - **Dado** uma spec com `risk: "high"` e um REQ sem cenário BDD-lite
    - **Quando** o `validate-spec.js` roda sem `--strict`
    - **Então** ele emite aviso sobre o REQ sem bloquear a validação comum

  - **Cenário — spec de alto risco com cenário ligado a teste**
    - **Dado** uma spec de alto risco com REQ, cenário e `Cenário de aceitação` apontando para teste existente no projeto
    - **Quando** o `validate-spec.js` roda
    - **Então** não há aviso de BDD-lite nem erro de referência
    - **E** `npm test` e `claude plugin validate .` terminam com sucesso

## Requisitos não funcionais e restrições
- **Risco:** alto para BDD-lite/estado (afeta contratos de spec), médio para distribuição. Rollback: restaurar templates/scripts da v2 a partir do histórico quando o repositório for versionado; specs v2 continuam legíveis porque IDs/campos centrais foram preservados.
- **Compatibilidade:** artifacts antigos sem `risk`/`bdd_lite` permanecem válidos; campos novos são opcionais.
- **Observabilidade:** saída dos scripts com mensagens acionáveis; hooks somente leitura, exceto guard opt-in.
- **Segurança:** nenhum hook bloqueia edição sem marcador explícito no projeto; nenhum script acessa rede.
