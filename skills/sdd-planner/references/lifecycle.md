# Review, audit and archive

## Spec review

Read all artifacts and validate: verifiable objectives; stable IDs; requirements → tasks; design consistent with existing code; risk/rollback; atomic tasks, valid waves, executable commands, placeholders and real dependencies. Report prioritized findings (blockers before suggestions), with path/line and impact scenario. Do not edit without a request.

## Post-implementation audit

Compare each REQ with the implementation and evidence: completed task, executed test/validation, diff/file and gaps. Do not assume a checked box proves behavior. Report coverage per REQ: covered, partial, not covered, or not verifiable; identify changes without a requirement and requirements without evidence. Do not change status to completed if there is a relevant gap without a user decision.

## Archive

Archive only with user authorization or an explicit project-flow instruction. Keep `features.yaml` as the index, change `directory` when moving and never delete history. Prefer generating/updating a release-notes entry only if the project has a changelog convention. Do not commit, push or publish externally without authorization.
