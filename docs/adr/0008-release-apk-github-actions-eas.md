# ADR 0008 — Release do APK por tag: GitHub Actions + EAS Build na nuvem

- **Status:** Aceito
- **Data:** 2026-11-29
- **Task:** EIX-97
- **Decisões relacionadas:** ADR 0001 (login com Google nativo, client Android preso ao SHA-1 da keystore); EIX-88 (APK de release)

## Contexto

O APK de release saía à mão: alguém rodava `eas build --profile preview` no próprio computador e
mandava o link do expo.dev. O link muda a cada build, a versão do app ficava sempre em `1.0.0` e o
`versionCode` não subia, então só dava para saber qual APK era o mais novo perguntando a quem gerou.

Para a entrega e o QA, o time precisa de um link fixo para o APK mais recente e de um jeito de gerar
versão nova que não dependa do computador de uma pessoa.

## Decisão

1. **Uma tag `vX.Y.Z` dispara o workflow `.github/workflows/release-apk.yml`** (e também
   `workflow_dispatch`, com a tag informada à mão). O job `apk` só roda depois do `ci.yml`, chamado
   como workflow reutilizável (`workflow_call`): typecheck, lint e testes iguais aos do PR.
2. **O build roda na nuvem do EAS**, no perfil `preview` (`eas build --non-interactive --wait`), que já
   tem as variáveis `EXPO_PUBLIC_*` cadastradas e usa a keystore Android guardada no EAS. Nenhuma
   keystore nova é gerada: o SHA-1 do client Android no Google Cloud é o dela.
3. **O workflow baixa o APK e cria a GitHub Release** (`softprops/action-gh-release`) com o arquivo
   `eixo-certo-vX.Y.Z.apk` e notas automáticas a partir dos PRs. O README aponta para
   `releases/latest`, um link que nunca muda.
4. **Versão do app vem da tag.** O `version` do `app.config.ts` passa a ler o `package.json`, e o
   workflow roda `npm version X.Y.Z --no-git-tag-version` antes do build. O EAS envia a pasta do
   projeto com as mudanças não commitadas (`requireCommit` desligado), então a nuvem recebe a versão
   sem commit. Uma variável de ambiente não serviria: o servidor do EAS avalia o `app.config.ts` de
   novo, sem o ambiente do runner.
5. **O `versionCode` fica no EAS.** `cli.appVersionSource` vai de `local` para `remote` e o perfil
   `preview` ganha `autoIncrement: true`. Como o `app.config.ts` nunca definiu `versionCode`, todos os
   APKs anteriores têm `versionCode` 1; o primeiro build remoto parte desse valor e sobe para 2, e o
   Android aceita instalar por cima.

## Consequências

- Gerar versão nova é `git tag` + `git push` da tag. Quem não usa terminal dispara pelo botão
  **Run workflow** na aba Actions.
- O repositório precisa do secret `EXPO_TOKEN` (token de acesso da conta `jeanribeir01` no expo.dev).
  Sem ele, o workflow falha no passo do build.
- O runner do Actions fica parado esperando o build na nuvem (limite de 120 minutos no job). Em
  repositório público os minutos do Actions não custam nada.
- Cada release consome um build da cota mensal do plano gratuito do EAS. Builds manuais e do perfil
  `development` saem da mesma cota.
- Builds manuais do `preview` também sobem o `versionCode`. O perfil `development` usa o valor atual
  do EAS sem subir, então o app de desenvolvimento continua instalando por cima do de release.

## Alternativas consideradas

- **`eas build --local` no runner do Actions.** Sem cota do EAS, mas exige Java 17 e Android SDK no
  runner, a keystore em secret base64 e as `EXPO_PUBLIC_*` duplicadas como secrets do GitHub. Fica
  como plano B se a cota do EAS acabar.
- **EAS Workflows (`.eas/workflows/*.yml`).** Dispara o build a partir do push sem Actions, mas anexar o
  APK numa GitHub Release continua exigindo um passo no Actions. Seriam dois lugares para olhar em vez
  de um.
- **Atualizar o `version` num commit antes da tag.** Funciona, mas é um passo manual que alguém
  esquece, e a versão do app e a da tag podem divergir.
- **Publicar na Play Store (AAB).** Fora do escopo: exige conta de desenvolvedor e revisão da loja.
