import { readFileSync } from 'fs';
import { join } from 'path';

import appConfig from '../app.config';
import eas from '../eas.json';
import pacote from '../package.json';

// EIX-97 (ADR 0008): o workflow de release depende destas três peças de configuração. Se alguém
// voltar qualquer uma delas, a tag continua gerando APK, mas com a versão errada ou um versionCode
// que o Android recusa instalar por cima. O teste falha antes disso chegar ao celular.

describe('release do APK (EIX-97)', () => {
  it('a versão do app é a do package.json, que o workflow troca pela da tag', () => {
    expect(appConfig.version).toBe(pacote.version);
  });

  it('o versionCode fica no EAS e sobe sozinho no perfil preview', () => {
    expect(eas.cli.appVersionSource).toBe('remote');
    expect(eas.build.preview.autoIncrement).toBe(true);
    expect(appConfig.android?.versionCode).toBeUndefined();
  });

  it('o APK continua saindo do perfil preview, com as variáveis do ambiente preview', () => {
    expect(eas.build.preview.android.buildType).toBe('apk');
    expect(eas.build.preview.environment).toBe('preview');
  });

  it('o workflow só gera o APK depois do CI e sem perguntas no EAS', () => {
    const workflow = readFileSync(join(__dirname, '../.github/workflows/release-apk.yml'), 'utf8');
    const ci = readFileSync(join(__dirname, '../.github/workflows/ci.yml'), 'utf8');

    expect(workflow).toContain("tags: ['v*.*.*']");
    expect(workflow).toContain('workflow_dispatch:');
    expect(workflow).toContain('uses: ./.github/workflows/ci.yml');
    expect(workflow).toContain('needs: [versao, verificar]');
    expect(workflow).toContain('--profile preview --non-interactive');
    expect(workflow).toContain('npm version "$VERSAO" --no-git-tag-version');
    expect(ci).toContain('workflow_call:');
  });
});
