import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

// EIX-98: o manual do usuário (docs/manual) nasce dos 14 fluxos do mapa (docs/mapa). Estes testes
// avisam quando os dois se separam: um fluxo novo no mapa sem tarefa no manual, um link quebrado,
// uma cor fora do DESIGN_CYAN.md, um termo técnico no texto ou um arquivo que o Pages não publica.

const raiz = join(__dirname, '..');
const ler = (...caminho: string[]) => readFileSync(join(raiz, ...caminho), 'utf8');

const manual = ler('docs/manual/index.html');
const manualJs = ler('docs/manual/manual.js');
const mapa = ler('docs/mapa/index.html');

// O eixo-mapa.json não é versionado: a fonte versionada dos fluxos é a cópia embutida no index.html.
function fluxosDoMapa(): string[] {
  const bloco = mapa.match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/);
  if (!bloco) throw new Error('docs/mapa/index.html sem o bloco <script id="data">');
  const dados = JSON.parse(bloco[1]) as { flows: { id: string }[] };
  return dados.flows.map((fluxo) => fluxo.id);
}

const tarefas = [...manual.matchAll(/<article class="tarefa"[^>]*data-fluxo="(F\d{2})"[^>]*>([\s\S]*?)<\/article>/g)].map(
  (m) => ({ fluxo: m[1], html: m[2] }),
);
const textoVisivel = manual.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ');

describe('manual do usuário (EIX-98)', () => {
  it('todo fluxo do mapa tem pelo menos uma tarefa no manual', () => {
    const fluxos = fluxosDoMapa();
    expect(fluxos).toHaveLength(14);
    const semTarefa = fluxos.filter((id) => !tarefas.some((t) => t.fluxo === id));
    expect(semTarefa).toEqual([]);
  });

  it('o manual só cita fluxos que existem no mapa', () => {
    const fluxos = new Set(fluxosDoMapa());
    const citados = [...manual.matchAll(/(?:data-fluxos?="([^"]+)"|#fluxo-(F\d{2}))/g)].flatMap((m) =>
      (m[1] ?? m[2]).split(' '),
    );
    expect(citados.filter((id) => !fluxos.has(id))).toEqual([]);
  });

  it('cada tarefa linka para o fluxo do mapa de onde veio', () => {
    const semLink = tarefas.filter((t) => !t.html.includes(`href="../mapa/#fluxo-${t.fluxo}"`)).map((t) => t.fluxo);
    expect(semLink).toEqual([]);
  });

  it('mapa e manual têm link um para o outro', () => {
    expect(manual).toContain('href="../mapa/"');
    expect(mapa).toContain('href="../manual/"');
    expect(mapa).toContain("'../manual/#fluxo-' + f.id");
    expect(mapa).toContain('location.hash.match(/^#fluxo-(F\\d{2})$/)');
  });

  it('as cores do manual são só as da tabela do DESIGN_CYAN.md', () => {
    const guia = ler('DESIGN_CYAN.md');
    const tabela = guia.slice(guia.indexOf('## 1. Cores'), guia.indexOf('## 2. Tipografia'));
    const doGuia = new Set([...tabela.matchAll(/#[0-9a-f]{6}\b/gi)].map((m) => m[0].toLowerCase()));
    const usadas = ['index.html', 'manual.css', 'manual.js'].flatMap((arquivo) =>
      [...ler('docs/manual', arquivo).matchAll(/#[0-9a-f]{3,8}\b/gi)].map((m) => m[0].toLowerCase()),
    );

    expect(doGuia.size).toBeGreaterThanOrEqual(20);
    expect(usadas.length).toBeGreaterThan(0);
    expect(usadas.filter((cor) => !doGuia.has(cor))).toEqual([]);
  });

  it('o texto fala com quem usa o app, sem termos técnicos', () => {
    const tecnico = /\b(rpc|rls|outbox|sync|trigger|supabase|sqlite)\b/i;
    expect(textoVisivel).not.toMatch(tecnico);
    // As telas dos tutoriais são escritas no manual.js e também aparecem para o leitor.
    expect(manualJs).not.toMatch(tecnico);
  });

  it('tem pelo menos um tutorial animado por perfil, cada um com animação', () => {
    const figuras = [...manual.matchAll(/<figure class="tutorial" data-tutorial="([^"]+)"[\s\S]*?<\/figure>/g)];
    const perfis = new Set(figuras.map((f) => f[0].match(/selo--perfil">([^<]+)</)?.[1]));

    expect(figuras.length).toBeGreaterThanOrEqual(4);
    expect([...perfis]).toEqual(expect.arrayContaining(['Motorista', 'Financeiro', 'Gestor de Frota', 'Administrador']));
    for (const [, id] of figuras) {
      expect(manualJs).toContain(`'${id}': {`);
    }
  });

  it('o workflow do Pages publica o mapa e todos os arquivos do manual', () => {
    const workflow = ler('.github/workflows/pages-mapa.yml');

    expect(workflow).toContain("- 'docs/manual/**'");
    expect(workflow).toContain('cp docs/mapa/index.html _site/arquitetura/index.html');
    for (const arquivo of readdirSync(join(raiz, 'docs/manual'))) {
      expect(workflow).toContain(`docs/manual/${arquivo}`);
    }
  });

  // No site o manual fica na raiz e o mapa em /arquitetura/; o workflow troca os prefixos de link.
  it('a troca de links do workflow deixa manual e mapa apontando um para o outro no site', () => {
    const workflow = ler('.github/workflows/pages-mapa.yml');
    expect(workflow).toContain("sed -i 's#\\.\\./mapa/#arquitetura/#g' _site/index.html");
    expect(workflow).toContain("sed -i 's#\\.\\./manual/#../#g' _site/arquitetura/index.html");

    const manualNoSite = manual.replace(/\.\.\/mapa\//g, 'arquitetura/');
    const mapaNoSite = mapa.replace(/\.\.\/manual\//g, '../');
    expect(manualNoSite).not.toMatch(/\.\.\/(mapa|manual)\//);
    expect(mapaNoSite).not.toMatch(/\.\.\/(mapa|manual)\//);
    expect(manualNoSite).toContain('href="arquitetura/#fluxo-F07"');
    expect(mapaNoSite).toContain('href="../"');
  });

  it('o README leva ao manual e ao mapa publicados', () => {
    const readme = ler('README.md');
    expect(readme).toContain('(https://jeanribeir01.github.io/eixo-app/)');
    expect(readme).toContain('(https://jeanribeir01.github.io/eixo-app/arquitetura/)');
  });
});
