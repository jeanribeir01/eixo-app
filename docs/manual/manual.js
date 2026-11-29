/* Manual do usuário do Eixo Certo (EIX-98): índice, busca e tutoriais animados.
   Sem biblioteca e sem build. Os tutoriais recriam os componentes de src/ui em HTML e animam o uso
   com a Web Animations API, dentro de uma moldura de celular. Com "reduzir movimento" ligado no
   aparelho, nada se mexe: os passos numerados ficam na tela e cada um mostra a tela daquele passo. */
/* global window, document, matchMedia, performance, IntersectionObserver, ResizeObserver, requestAnimationFrame */
(() => {
  'use strict';

  const ICONES = window.ICONES || {};
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)');

  function icone(nome, { peso = 'r', tam = 20, cls = '' } = {}) {
    const def = ICONES[nome];
    if (!def) {
      console.warn(`Ícone ausente no manual: ${nome}`);
      return '';
    }
    const caminhos = def[peso].map((d) => `<path d="${d}"/>`).join('');
    return `<svg class="ic ${cls}" width="${tam}" height="${tam}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false">${caminhos}</svg>`;
  }

  document.querySelectorAll('i[data-icone]').forEach((i) => {
    i.outerHTML = icone(i.dataset.icone, { tam: i.closest('.circulo') ? 22 : 18 });
  });

  // ---------- Índice: gaveta no celular e capítulo atual ----------
  const indice = document.getElementById('indice');
  const botaoIndice = document.getElementById('abrir-indice');

  function abrirIndice(abrir) {
    indice.classList.toggle('is-aberto', abrir);
    botaoIndice.setAttribute('aria-expanded', String(abrir));
    botaoIndice.setAttribute('aria-label', abrir ? 'Fechar o índice' : 'Abrir o índice');
  }
  botaoIndice.addEventListener('click', () => abrirIndice(!indice.classList.contains('is-aberto')));
  indice.addEventListener('click', (ev) => {
    if (ev.target.closest('a')) abrirIndice(false);
  });
  document.addEventListener('click', (ev) => {
    if (indice.classList.contains('is-aberto') && !ev.target.closest('#indice, #abrir-indice')) abrirIndice(false);
  });

  const linksIndice = new Map([...indice.querySelectorAll('a[href^="#"]')].map((a) => [a.hash.slice(1), a]));
  const visiveis = new Set();
  const espiao = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((e) => (e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target)));
      const atual = [...visiveis].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
      if (!atual) return;
      const capitulo = atual.closest('.capitulo');
      linksIndice.forEach((a, id) => {
        const ativo = id === atual.id || (capitulo && id === capitulo.id);
        if (ativo) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    },
    { rootMargin: '-20% 0px -65% 0px' },
  );
  document.querySelectorAll('.capitulo, .tarefa').forEach((el) => espiao.observe(el));

  // ---------- Busca ----------
  const campoBusca = document.getElementById('busca');
  const semResultado = document.getElementById('sem-resultado');
  const capa = document.getElementById('inicio');
  const normalizar = (t) =>
    t
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase();
  const tarefas = [...document.querySelectorAll('.tarefa')].map((el) => ({
    el,
    texto: normalizar(el.textContent),
    perguntas: [...el.querySelectorAll('details')].map((d) => ({ d, texto: normalizar(d.textContent) })),
  }));

  function buscar() {
    const termos = normalizar(campoBusca.value.trim()).split(/\s+/).filter(Boolean);
    const confere = (texto) => termos.every((t) => texto.includes(t));
    let achou = 0;
    tarefas.forEach(({ el, texto, perguntas }) => {
      let mostra = !termos.length || confere(texto);
      if (termos.length && perguntas.length) {
        let algum = false;
        perguntas.forEach(({ d, texto: tp }) => {
          const ok = confere(tp);
          d.hidden = !ok;
          d.open = ok;
          algum = algum || ok;
        });
        mostra = algum;
      } else {
        perguntas.forEach(({ d }) => {
          d.hidden = false;
          if (!termos.length) d.open = false;
        });
      }
      el.hidden = !mostra;
      if (mostra) achou++;
    });
    document.querySelectorAll('.capitulo').forEach((c) => {
      c.hidden = !c.querySelector('.tarefa:not([hidden])');
    });
    capa.hidden = termos.length > 0;
    semResultado.hidden = !termos.length || achou > 0;
  }
  let esperaBusca;
  campoBusca.addEventListener('input', () => {
    clearTimeout(esperaBusca);
    esperaBusca = setTimeout(buscar, 120);
  });
  campoBusca.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      campoBusca.value = '';
      buscar();
    }
    if (ev.key === 'Enter') {
      const primeira = document.querySelector('.tarefa:not([hidden])');
      if (primeira) primeira.scrollIntoView({ block: 'start' });
    }
  });
  document.addEventListener('keydown', (ev) => {
    const digitando = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if (ev.key === '/' && !digitando) {
      ev.preventDefault();
      campoBusca.focus();
    }
    if (ev.key === 'Escape' && indice.classList.contains('is-aberto')) {
      abrirIndice(false);
      botaoIndice.focus();
    }
  });

  // ---------- Componentes do app (src/ui), em HTML ----------
  const alvo = (nome) => (nome ? ` data-alvo="${nome}"` : '');
  const C = {
    header: (titulo) => `<div class="a-header">${icone('voltar', { tam: 24 })}<span>${titulo}</span></div>`,
    cabecalho: (nome) =>
      `<div><div class="a-sub">Bom dia, ${nome}</div><div class="a-sm a-corpo">Domingo, 29 de novembro</div></div>`,
    btn: (label, variante = 'primary', nome = '', extra = '') =>
      `<div class="a-btn a-btn--${variante} ${extra}"${alvo(nome)}>${label}</div>`,
    card: (conteudo, destaque = false, nome = '') =>
      `<div class="a-card${destaque ? ' a-card--feature' : ''}"${alvo(nome)}>${conteudo}</div>`,
    badge: (label, tom = 'neutral', nome = '') =>
      `<span class="a-badge${tom === 'neutral' ? '' : ` a-badge--${tom}`}"${alvo(nome)}>${label}</span>`,
    item: ({ titulo, sub = '', ic = '', direita = '', seta = true, nome = '', solta = false, extra = '' }) =>
      `<div class="a-item${solta ? ' a-item--solta' : ''}"${alvo(nome)} ${extra}>${ic ? icone(ic) : ''}<div class="a-item-texto">${titulo}${
        sub ? `<span>${sub}</span>` : ''
      }</div>${direita}${seta ? icone('avancar', { tam: 16, cls: 'a-seta' }) : ''}</div>`,
    secao: (titulo, quantidade) =>
      `<div class="a-titulo-secao">${titulo}${quantidade == null ? '' : ` · ${quantidade}`}</div>`,
    grupo: (titulo, itens, quantidade, nome = '') =>
      `<div class="a-col a-col--sm"${alvo(nome)}>${titulo ? C.secao(titulo, quantidade) : ''}<div class="a-grupo">${itens.join('')}</div></div>`,
    campo: ({ label, placeholder = '', valor = '', nome = '', ic = '', select = false }) =>
      `<div class="a-campo">${label ? `<label>${label}</label>` : ''}<div class="a-caixa"${alvo(nome)}>${
        ic ? icone(ic) : ''
      }<span class="a-valor" data-placeholder="${placeholder}">${valor}</span>${select ? icone('recolher', { tam: 16 }) : ''}</div></div>`,
    busca: (placeholder) =>
      `<div class="a-caixa">${icone('buscar')}<span class="a-valor" data-placeholder="${placeholder}"></span></div>`,
    pilulas: (opcoes, ativa, prefixo, chips = false) =>
      `<div class="a-pilulas${chips ? ' a-pilulas--chips' : ''}">${opcoes
        .map((o, i) => `<div class="a-pilula${i === ativa ? ' is-ativa' : ''}"${alvo(`${prefixo}-${i}`)}>${o}</div>`)
        .join('')}</div>`,
    aviso: ({ tom = 'info', titulo, texto = '', ic = '', nome = '', girando = false }) =>
      `<div class="a-aviso${tom === 'info' ? '' : ` a-aviso--${tom}`}"${alvo(nome)}><div class="a-aviso-topo">${
        girando ? '<span class="a-girando"></span>' : ic ? icone(ic) : ''
      }<span>${titulo}</span></div>${texto ? `<p>${texto}</p>` : ''}</div>`,
    fab: (label, nome) => `<div class="a-fab"${alvo(nome)}>${icone('adicionar')}<span>${label}</span></div>`,
    tabbar: (perfil, ativa) =>
      `<div class="a-tabbar">${PERFIS[perfil]
        .map((id) => {
          const [rotulo, ic] = ABAS[id];
          const sel = id === ativa;
          return `<div class="a-aba${sel ? ' is-ativa' : ''}"${alvo(`aba-${id}`)}><span class="a-aba-ic">${icone(ic, {
            peso: sel ? 'f' : 'r',
          })}</span>${rotulo}</div>`;
        })
        .join('')}</div>`,
    folhaConfirmacao: ({ id, titulo, mensagem, acao, tom = 'primary' }) =>
      `<div class="a-veu" data-folha="${id}" hidden><div class="a-folha"><div class="a-folha-titulo">${titulo}</div><p>${mensagem}</p>${C.btn(
        acao,
        tom,
        `${id}-confirmar`,
      )}${C.btn('Cancelar', 'ghost')}</div></div>`,
    folhaEscolha: ({ id, titulo, mensagem, opcoes }) =>
      `<div class="a-veu" data-folha="${id}" hidden><div class="a-folha"><div class="a-folha-titulo">${titulo}</div>${
        mensagem ? `<p>${mensagem}</p>` : ''
      }<div>${opcoes
        .map(
          ([rotulo, desc, ic], i) =>
            `<div class="a-escolha"${alvo(`${id}-${i}`)}><span class="circulo">${icone(ic)}</span><div class="a-item-texto">${rotulo}<span>${desc}</span></div></div>`,
        )
        .join('')}</div>${C.btn('Cancelar', 'ghost')}</div></div>`,
    // O seletor (Select) abre a mesma folha inferior, com uma linha por opção.
    folhaSelect: ({ id, titulo, opcoes }) =>
      `<div class="a-veu" data-folha="${id}" hidden><div class="a-folha"><div class="a-folha-titulo">${titulo}</div><div>${opcoes
        .map((o, i) => `<div class="a-escolha"${alvo(`${id}-${i}`)}><div class="a-item-texto">${o}</div></div>`)
        .join('')}</div></div></div>`,
    tela: ({ header = '', conteudo, fab = '', tabbar = '', folhas = '' }) =>
      `<div class="a-tela">${header ? C.header(header) : ''}<div class="a-conteudo"><div class="a-col">${conteudo}</div></div>${fab}${tabbar}${folhas}</div>`,
  };

  const ABAS = {
    inicio: ['Início', 'inicio'],
    caixa: ['Caixa', 'financeiro'],
    frota: ['Frota', 'frota'],
    viagens: ['Viagens', 'viagens'],
    relatorios: ['Relatórios', 'dashboards'],
    conta: ['Conta', 'conta'],
  };
  // As mesmas abas de src/navigation/menu.ts, por perfil.
  const PERFIS = {
    admin: ['inicio', 'caixa', 'frota', 'relatorios', 'conta'],
    financeiro: ['inicio', 'caixa', 'relatorios', 'conta'],
    gestor: ['inicio', 'frota', 'viagens', 'relatorios', 'conta'],
    motorista: ['viagens', 'conta'],
  };

  // ---------- Telas dos tutoriais ----------
  const historicoMotorista = (extra = '') =>
    `<div class="a-col a-col--sm">${C.secao('Suas viagens')}<div>${extra}${C.item({
      titulo: 'ABC1D23 · Curitiba → São Paulo',
      sub: '27/11/2026 · 408 km',
      solta: true,
    })}${C.item({ titulo: 'ABC1D23 · São Paulo → Campinas', sub: '25/11/2026 · 96 km', solta: true })}</div></div>`;

  const viagemNaEstrada = (botao = true) =>
    C.card(
      `<div class="a-linha a-entre"><span class="a-sm a-corpo">Sua viagem</span>${C.badge('Na estrada')}</div>
       <div><div class="a-display">ABC1D23</div><div class="a-corpo">Campinas → Belo Horizonte</div></div>
       <div class="a-divisor"></div>
       <div class="a-sm a-corpo">Saída às 07:40 · hodômetro 184.230 km</div>
       <div><div class="a-medio">Próxima etapa: registrar a chegada</div><div class="a-sm a-corpo">Ao chegar, informe o hodômetro final para concluir a viagem.</div></div>
       ${botao ? C.btn('Finalizar viagem', 'primary', 'finalizar') : ''}`,
      true,
    );

  const semViagem = () =>
    C.card(
      `<div class="a-sm a-corpo">Sua viagem</div><div class="a-sub a-sub--forte">Nenhuma viagem em andamento</div>
       <div class="a-corpo">Ao sair com o caminhão, abra a viagem com a placa e o hodômetro do painel.</div>
       ${C.btn('Abrir viagem', 'primary', 'abrir')}`,
      true,
    );

  const avisoSemInternet = C.aviso({
    tom: 'warning',
    ic: 'semInternet',
    titulo: 'Sem internet',
    texto: 'O que você registrar fica guardado no aparelho e é enviado quando a conexão voltar.',
    nome: 'aviso',
  });

  const mesEmAndamento = () =>
    C.card(
      `<div class="a-sm a-corpo">Novembro · resultado previsto</div>
       <div class="a-numero a-entrada">+ R$ 12.430,00</div>
       <div class="a-col a-col--sm">
         <div class="a-linha a-entre a-sm"><span class="a-medio">Entradas</span><span class="a-corpo">R$ 58.200 de R$ 64.900</span></div>
         <div class="a-barra"><i class="barra-entrada" style="width:90%"></i></div>
         <div class="a-cap a-corpo">Falta receber R$ 6.700,00</div>
       </div>
       <div class="a-col a-col--sm">
         <div class="a-linha a-entre a-sm"><span class="a-medio">Saídas</span><span class="a-corpo">R$ 41.020 de R$ 52.470</span></div>
         <div class="a-barra"><i class="barra-saida" style="width:78%"></i></div>
         <div class="a-cap a-corpo">Falta pagar R$ 11.450,00</div>
       </div>`,
      true,
    );

  const vencimentos = (novo = false) =>
    C.grupo(
      'Próximos vencimentos',
      [
        novo
          ? C.item({ titulo: 'Pedágio Rodovia dos Bandeirantes', sub: 'Vence hoje · A pagar', direita: '<span class="a-saida a-sm a-medio">− R$ 86,40</span>', seta: false })
          : '',
        C.item({ titulo: 'Diesel S10 · Posto Rodoanel', sub: 'Vence amanhã · A pagar', direita: '<span class="a-saida a-sm a-medio">− R$ 2.180,00</span>', seta: false }),
        C.item({ titulo: 'Frete Campinas → BH', sub: 'Vence em 3 dias · A receber', direita: '<span class="a-entrada a-sm a-medio">+ R$ 7.900,00</span>', seta: false }),
        C.item({ titulo: 'Parcela 4 de 36 · Financiamento', sub: 'Vence em 5 dias · A pagar', direita: '<span class="a-saida a-sm a-medio">− R$ 4.850,00</span>', seta: false }),
      ],
    );

  const telaCaixa = (novo) =>
    C.tela({
      conteudo: `${mesEmAndamento()}${vencimentos(novo)}`,
      fab: C.fab('Nova movimentação', 'nova'),
      tabbar: C.tabbar('financeiro', 'caixa'),
    });

  const linhaManutencao = ({ titulo, sub, concluir, nome }) =>
    C.item({
      titulo,
      sub,
      ic: 'manutencoes',
      seta: !concluir,
      direita: concluir ? C.btn('Concluir', 'ghost', concluir, 'a-btn--pequeno') : '',
      nome,
    });

  const telaManutencoes = (nova) =>
    C.tela({
      header: 'Manutenções',
      conteudo: `${C.grupo(
        'Em aberto',
        [
          nova
            ? linhaManutencao({ titulo: 'RST4E56 · Troca de pneus dianteiros', sub: '29/11/2026 · R$ 3.640,00', concluir: 'concluir-0', nome: 'linha-0' })
            : '',
          linhaManutencao({ titulo: 'QWE7R89 · Retífica do motor', sub: '21/11/2026 · R$ 9.800,00', concluir: 'concluir-1' }),
        ],
        nova ? 2 : 1,
      )}${C.grupo(
        'Concluídas',
        [
          linhaManutencao({ titulo: 'ABC1D23 · Revisão dos freios', sub: '12/11/2026 · R$ 1.250,00 · Concluída' }),
          linhaManutencao({ titulo: 'QWE7R89 · Alinhamento', sub: '03/11/2026 · R$ 380,00 · Concluída' }),
        ],
        12,
      )}`,
      fab: C.fab('Nova manutenção', 'nova'),
    });

  const listaCategorias = (desativou) => {
    const nomes = ['Combustível', 'Manutenção', 'Pedágio', 'Lavagem', 'Salários', 'Seguro'].filter(
      (n) => !(desativou && n === 'Lavagem'),
    );
    return C.tela({
      header: 'Categorias',
      conteudo: `${C.pilulas(['Saídas', 'Entradas'], 0, 'tipo')}${C.busca('Buscar categoria')}<div>${nomes
        .map((n) => C.item({ titulo: n, solta: true, nome: n === 'Lavagem' ? 'lavagem' : '' }))
        .join('')}</div>
        ${grupoDesativadas(desativou, false)}
        <div data-alvo="grupo-itens" hidden>${(desativou ? ['Lavagem', 'Multas antigas'] : ['Multas antigas'])
          .map((n) => C.item({ titulo: n, solta: true, nome: n === 'Lavagem' ? 'g-lavagem' : '' }))
          .join('')}</div>`,
      fab: C.fab('Nova categoria', 'nova'),
    });
  };
  const grupoDesativadas = (desativou, aberto) =>
    `<div class="a-recolhivel" data-alvo="grupo"><div class="a-titulo-secao">Desativadas · ${desativou ? 2 : 1}</div><span>${
      desativou ? 'Lavagem, Multas antigas' : 'Multas antigas'
    }</span>${icone(aberto ? 'recolher' : 'avancar', { tam: 20 })}</div>`;

  const acaoCategoria = (desativada) =>
    desativada
      ? `<div class="a-col a-col--sm" data-alvo="acao">${C.btn('Reativar categoria', 'ghost', 'reativar')}<div class="a-sm a-corpo">Ela volta a aparecer nos novos lançamentos.</div></div>`
      : `<div class="a-col a-col--sm" data-alvo="acao">${C.btn('Desativar categoria', 'danger', 'desativar')}<div class="a-sm a-corpo">Ela some dos novos lançamentos. Os lançamentos antigos continuam com ela.</div></div>`;

  const editarCategoria = (desativada) =>
    C.tela({
      header: 'Editar categoria',
      conteudo: `<div data-alvo="aviso"${desativada ? '' : ' hidden'}>${C.aviso({
        ic: 'bloqueado',
        titulo: 'Categoria desativada',
        texto: 'Não aparece nos novos lançamentos. Para usar de novo, reative no fim da tela.',
      })}</div>
        ${C.campo({ label: 'Título', valor: 'Lavagem' })}
        <div class="a-grupo">
          <div class="a-opcao is-ativa"><span class="a-radio"></span><div class="a-item-texto">Saída<span>Dinheiro que sai do caixa</span></div></div>
          <div class="a-opcao"><span class="a-radio"></span><div class="a-item-texto">Entrada<span>Dinheiro que entra no caixa</span></div></div>
        </div>
        ${C.btn('Salvar alterações')}
        <div class="a-divisor"></div>
        ${acaoCategoria(desativada)}`,
    });

  const perfisDeAcesso = [
    ['Administrador', 'Tudo, inclusive aprovar e bloquear usuários'],
    ['Gestor de Frota', 'Veículos, rotas, viagens e manutenções'],
    ['Financeiro', 'Caixa, dívidas, categorias e relatórios financeiros'],
    ['Motorista', 'Só as próprias viagens e o hodômetro'],
  ];

  const TUTORIAIS = {
    'abrir-viagem': {
      inicio: 'viagens',
      telas: {
        viagens: () =>
          C.tela({
            conteudo: `${C.cabecalho('Carlos')}${avisoSemInternet}${semViagem()}${historicoMotorista()}`,
            tabbar: C.tabbar('motorista', 'viagens'),
          }),
        abrir: () =>
          C.tela({
            header: 'Abrir viagem',
            conteudo: `<div class="a-corpo">Confira a placa e o hodômetro no painel antes de sair.</div>
              ${C.campo({ label: 'Veículo', placeholder: 'Selecione o veículo', nome: 'veiculo', select: true })}
              ${C.campo({ label: 'Rota', placeholder: 'Selecione a rota', nome: 'rota', select: true })}
              ${C.campo({ label: 'Hodômetro inicial (km)', placeholder: 'Como está no painel', nome: 'hodometro', ic: 'hodometro' })}
              ${C.aviso({ ic: 'enviando', titulo: 'Pode abrir sem internet', texto: 'A viagem fica guardada no aparelho e é enviada quando a conexão voltar.' })}
              <div class="a-col a-col--sm">${C.btn('Abrir viagem', 'primary', 'salvar')}${C.btn('Cancelar', 'ghost')}</div>`,
            folhas:
              C.folhaSelect({ id: 'f-veiculo', titulo: 'Veículo', opcoes: ['ABC1D23 · Volvo FH 540', 'RST4E56 · Scania R 450', 'QWE7R89 · Mercedes Actros'] }) +
              C.folhaSelect({ id: 'f-rota', titulo: 'Rota', opcoes: ['Campinas → Belo Horizonte', 'Curitiba → São Paulo', 'São Paulo → Campinas'] }),
          }),
        estrada: () =>
          C.tela({
            conteudo: `${C.cabecalho('Carlos')}${C.aviso({
              tom: 'warning',
              ic: 'semInternet',
              titulo: 'Sem internet · 1 registro aguardando envio',
              texto: 'Você pode continuar usando o app. O envio é automático quando a conexão voltar.',
              nome: 'aviso',
            })}${viagemNaEstrada()}${historicoMotorista()}`,
            tabbar: C.tabbar('motorista', 'viagens'),
          }),
      },
      passos: [
        [{ tocar: 'abrir' }, { tela: 'abrir' }],
        [
          { tocar: 'veiculo' },
          { folha: 'f-veiculo' },
          { tocar: 'f-veiculo-0' },
          { fecharFolha: 'f-veiculo' },
          { valor: 'veiculo', texto: 'ABC1D23 · Volvo FH 540' },
          { tocar: 'rota' },
          { folha: 'f-rota' },
          { tocar: 'f-rota-0' },
          { fecharFolha: 'f-rota' },
          { valor: 'rota', texto: 'Campinas → Belo Horizonte' },
        ],
        [{ tocar: 'hodometro' }, { digitar: 'hodometro', texto: '184.230' }],
        [{ tocar: 'salvar' }, { tela: 'estrada', voltar: true }, { snackbar: 'Viagem aberta. Boa viagem!' }],
        [
          { esperar: 900 },
          { fecharSnackbar: true },
          { troca: 'aviso', html: C.aviso({ girando: true, titulo: 'Enviando 1 registro', nome: 'aviso' }) },
          { esperar: 1500 },
          { troca: 'aviso', html: C.aviso({ tom: 'success', ic: 'enviado', titulo: 'Tudo enviado', nome: 'aviso' }) },
        ],
      ],
    },

    'finalizar-viagem': {
      inicio: 'estrada',
      telas: {
        estrada: () =>
          C.tela({
            conteudo: `${C.cabecalho('Carlos')}${viagemNaEstrada()}${historicoMotorista()}`,
            tabbar: C.tabbar('motorista', 'viagens'),
          }),
        fechar: () =>
          C.tela({
            header: 'Finalizar viagem',
            conteudo: `${C.card(
              `<div class="a-sub">ABC1D23</div><div class="a-corpo">Campinas → Belo Horizonte</div><div class="a-sm a-corpo">Carlos Souza · saída às 07:40</div><div class="a-divisor"></div><div class="a-sm a-corpo">Hodômetro inicial: 184.230 km · rota de 590 km</div>`,
            )}
              <div class="a-col a-col--sm">${C.campo({
                label: 'Hodômetro final (km)',
                placeholder: 'Maior que 184.230',
                nome: 'hodometro',
                ic: 'hodometro',
              })}<div class="a-sm a-corpo" data-alvo="km" hidden>596 km rodados nesta viagem.</div></div>
              <div class="a-col a-col--sm">${C.btn('Finalizar viagem', 'primary', 'finalizar')}${C.btn('Continuar viagem', 'ghost')}</div>`,
            folhas: C.folhaConfirmacao({ id: 'f-fim', titulo: 'Finalizar viagem?', mensagem: '596 km rodados nesta viagem.', acao: 'Finalizar' }),
          }),
        concluida: () =>
          C.tela({
            conteudo: `${C.cabecalho('Carlos')}${semViagem()}${historicoMotorista(
              C.item({ titulo: 'ABC1D23 · Campinas → Belo Horizonte', sub: '29/11/2026 · 596 km', solta: true }),
            )}`,
            tabbar: C.tabbar('motorista', 'viagens'),
          }),
      },
      passos: [
        [{ tocar: 'finalizar' }, { tela: 'fechar' }],
        [{ tocar: 'hodometro' }, { digitar: 'hodometro', texto: '184.826' }, { mostrar: 'km' }],
        [{ tocar: 'finalizar' }, { folha: 'f-fim' }],
        [{ tocar: 'f-fim-confirmar' }, { fecharFolha: 'f-fim' }, { tela: 'concluida', voltar: true }, { snackbar: 'Viagem finalizada.' }],
      ],
    },

    'lancar-saida': {
      inicio: 'caixa',
      telas: {
        caixa: () => telaCaixa(false),
        caixaDepois: () => telaCaixa(true),
        nova: () =>
          C.tela({
            header: 'Nova movimentação',
            conteudo: `<div class="a-corpo">Registre uma entrada ou saída do caixa.</div>
              ${C.pilulas(['Saída', 'Entrada'], 0, 'tipo')}
              ${C.campo({ label: 'Descrição', placeholder: 'Ex.: Frete São Paulo–Curitiba', nome: 'desc' })}
              ${C.campo({ label: 'Categoria', placeholder: 'Escolha a categoria de saída', nome: 'cat', select: true })}
              ${C.campo({ label: 'Valor', placeholder: 'R$ 0,00', nome: 'valor' })}
              ${C.campo({ label: 'Forma de pagamento', placeholder: 'Escolha a forma de pagamento', nome: 'forma', select: true })}
              ${C.campo({ label: 'Viagem (opcional)', valor: 'Sem viagem', nome: 'viagem', select: true })}
              <div class="a-campo"><label>Situação</label>${C.pilulas(['Pendente', 'Pago'], 0, 'sit')}</div>
              ${C.campo({ label: 'Data de vencimento', placeholder: 'DD/MM/AAAA', nome: 'data', ic: 'calendario' })}
              <div class="a-campo"><label>Comprovante (opcional)</label>
                ${C.btn(`${icone('camera')}Anexar comprovante`, 'ghost', 'anexar')}
                <div class="a-grupo" data-alvo="anexo" hidden>${C.item({
                  titulo: 'Comprovante anexado',
                  sub: 'Toque para ver em tela cheia',
                  ic: 'galeria',
                  seta: false,
                  direita: C.btn('Remover', 'ghost', '', 'a-btn--pequeno'),
                })}</div>
              </div>
              <div class="a-col a-col--sm">${C.btn('Salvar movimentação', 'primary', 'salvar')}${C.btn('Cancelar', 'ghost')}</div>`,
            folhas:
              C.folhaSelect({ id: 'f-cat', titulo: 'Categoria', opcoes: ['Combustível', 'Pedágio', 'Manutenção', 'Salários'] }) +
              C.folhaSelect({ id: 'f-forma', titulo: 'Forma de pagamento', opcoes: ['Pix', 'Boleto', 'Cartão Corporativo', 'TED'] }) +
              C.folhaSelect({ id: 'f-viagem', titulo: 'Viagem', opcoes: ['Sem viagem', 'ABC1D23 · Campinas → Belo Horizonte', 'RST4E56 · Curitiba → São Paulo'] }) +
              C.folhaEscolha({
                id: 'f-anexo',
                titulo: 'Anexar comprovante',
                mensagem: 'De onde vem a imagem?',
                opcoes: [
                  ['Câmera', 'Tirar uma foto agora', 'camera'],
                  ['Galeria', 'Escolher uma imagem do aparelho', 'galeria'],
                ],
              }),
          }),
      },
      passos: [
        [{ tocar: 'nova' }, { tela: 'nova' }],
        [{ tocar: 'desc' }, { digitar: 'desc', texto: 'Pedágio Rodovia dos Bandeirantes' }, { tocar: 'valor' }, { digitar: 'valor', texto: 'R$ 86,40' }],
        [
          { tocar: 'cat' },
          { folha: 'f-cat' },
          { tocar: 'f-cat-1' },
          { fecharFolha: 'f-cat' },
          { valor: 'cat', texto: 'Pedágio' },
          { tocar: 'forma' },
          { folha: 'f-forma' },
          { tocar: 'f-forma-2' },
          { fecharFolha: 'f-forma' },
          { valor: 'forma', texto: 'Cartão Corporativo' },
        ],
        [
          { tocar: 'viagem' },
          { folha: 'f-viagem' },
          { tocar: 'f-viagem-1' },
          { fecharFolha: 'f-viagem' },
          { valor: 'viagem', texto: 'ABC1D23 · Campinas → Belo Horizonte' },
          { tocar: 'data' },
          { digitar: 'data', texto: '29/11/2026' },
        ],
        [{ tocar: 'anexar' }, { folha: 'f-anexo' }, { tocar: 'f-anexo-0' }, { fecharFolha: 'f-anexo' }, { esconder: 'anexar' }, { mostrar: 'anexo' }],
        [{ tocar: 'salvar' }, { tela: 'caixaDepois', voltar: true }, { snackbar: 'Movimentação registrada.' }],
      ],
    },

    'registrar-manutencao': {
      inicio: 'frota',
      telas: {
        frota: () =>
          C.tela({
            conteudo: `${C.card(
              `<div class="a-sub a-sub--forte">8 veículos</div>
               <div class="a-barra"><i class="barra-estrada" style="width:37.5%"></i><i class="barra-livre" style="width:50%"></i><i class="barra-oficina" style="width:12.5%"></i></div>
               <div class="a-sm a-corpo">3 na estrada · 4 disponíveis · 1 na oficina</div>`,
              true,
            )}
            ${C.grupo('Veículos agora', [
              C.item({ titulo: 'ABC1D23', sub: 'Na estrada · Campinas → Belo Horizonte', ic: 'frota' }),
              C.item({ titulo: 'QWE7R89', sub: 'Na oficina há 8 dias · Retífica do motor', ic: 'manutencoes' }),
              C.item({ titulo: 'RST4E56', sub: 'Parado há 10 dias · Scania R 450', ic: 'aguardando' }),
            ])}
            ${C.grupo('Operação', [C.item({ titulo: 'Manutenções', sub: 'Ordens de serviço e despesa no caixa', ic: 'manutencoes', nome: 'manut' })])}`,
            tabbar: C.tabbar('gestor', 'frota'),
          }),
        manutencoes: () => telaManutencoes(false),
        manutencoesDepois: () => telaManutencoes(true),
        nova: () =>
          C.tela({
            header: 'Nova manutenção',
            conteudo: `<div class="a-corpo">Registre o serviço feito no caminhão.</div>
              ${C.campo({ label: 'Veículo', placeholder: 'Escolha o veículo', nome: 'veic', select: true })}
              ${C.campo({ label: 'Descrição do serviço', placeholder: 'Ex.: Troca de pneus', nome: 'desc' })}
              ${C.campo({ label: 'Valor total', placeholder: 'R$ 0,00', nome: 'valor' })}
              ${C.campo({ label: 'Data da manutenção', valor: '29/11/2026', ic: 'calendario' })}
              ${C.campo({ label: 'Forma de pagamento', placeholder: 'Escolha a forma de pagamento', nome: 'forma', select: true })}
              ${C.pilulas(['Pendente', 'Pago'], 0, 'sit')}
              ${C.aviso({ ic: 'manutencoes', titulo: 'Manutenção e despesa juntas', texto: 'Ao registrar, o valor entra no caixa como despesa de Manutenção e o veículo fica em manutenção até o serviço ser concluído.' })}
              <div class="a-col a-col--sm">${C.btn('Registrar manutenção', 'primary', 'salvar')}${C.btn('Cancelar', 'ghost')}</div>`,
            folhas:
              C.folhaSelect({ id: 'f-veic', titulo: 'Veículo', opcoes: ['ABC1D23 · Volvo FH 540', 'RST4E56 · Scania R 450', 'JKL2M34 · DAF XF'] }) +
              C.folhaSelect({ id: 'f-forma', titulo: 'Forma de pagamento', opcoes: ['Pix', 'Boleto', 'Cartão Corporativo', 'TED'] }),
          }),
      },
      passos: [
        [{ tocar: 'manut' }, { tela: 'manutencoes' }],
        [{ tocar: 'nova' }, { tela: 'nova' }],
        [
          { tocar: 'veic' },
          { folha: 'f-veic' },
          { tocar: 'f-veic-1' },
          { fecharFolha: 'f-veic' },
          { valor: 'veic', texto: 'RST4E56 · Scania R 450' },
          { tocar: 'desc' },
          { digitar: 'desc', texto: 'Troca de pneus dianteiros' },
        ],
        [
          { tocar: 'valor' },
          { digitar: 'valor', texto: 'R$ 3.640,00' },
          { tocar: 'forma' },
          { folha: 'f-forma' },
          { tocar: 'f-forma-1' },
          { fecharFolha: 'f-forma' },
          { valor: 'forma', texto: 'Boleto' },
        ],
        [{ tocar: 'salvar' }, { tela: 'manutencoesDepois', voltar: true }, { snackbar: 'Manutenção registrada. O veículo está em manutenção.' }],
        [
          { esperar: 700 },
          { fecharSnackbar: true },
          { tocar: 'concluir-0' },
          {
            troca: 'linha-0',
            html: linhaManutencao({ titulo: 'RST4E56 · Troca de pneus dianteiros', sub: '29/11/2026 · R$ 3.640,00 · Concluída', nome: 'linha-0' }),
          },
          { snackbar: 'Manutenção concluída. Veículo disponível.' },
        ],
      ],
    },

    'aprovar-usuario': {
      inicio: 'conta',
      telas: {
        conta: () =>
          C.tela({
            conteudo: `${C.card(
              `<div class="a-linha"><span class="a-avatar">PA</span><div class="a-item-texto"><div class="a-sub">Paula Andrade</div><span>paula@empresa.com.br</span></div></div><div>${C.badge('Administrador')}</div>`,
              true,
            )}
            ${C.grupo('Administração', [
              C.item({ titulo: 'Usuários', sub: 'Aprovar, mudar perfil e bloquear', ic: 'usuarios', direita: C.badge('1 aguardando', 'warning'), nome: 'usuarios' }),
            ])}
            ${C.grupo('Cadastros', [
              C.item({ titulo: 'Categorias', sub: 'Entradas e saídas do caixa', ic: 'categorias' }),
              C.item({ titulo: 'Formas de pagamento', sub: 'Pix, boleto, cartão e TED', ic: 'formasPagamento' }),
            ])}`,
            tabbar: C.tabbar('admin', 'conta'),
          }),
        usuarios: () =>
          C.tela({
            header: 'Usuários',
            conteudo: `${C.busca('Buscar por nome ou e-mail')}
              <div class="a-col a-col--sm" data-alvo="pendentes">${C.secao('Aguardando aprovação')}${C.card(
                `<div class="a-linha"><span class="a-avatar">MC</span><div class="a-item-texto">Marina Costa<span>marina@empresa.com.br</span></div></div>
                 <div class="a-linha">${C.btn('Recusar', 'ghost', '', 'a-btn--pequeno')}${C.btn('Aprovar', 'primary', 'aprovar', 'a-btn--pequeno')}</div>`,
              )}</div>
              ${C.secao('Equipe')}
              <div class="a-grupo">
                <div data-alvo="marina" hidden>${C.item({ titulo: 'Marina Costa', sub: 'marina@empresa.com.br', direita: C.badge('Motorista', 'muted') })}</div>
                ${C.item({ titulo: 'Paula Andrade', sub: 'paula@empresa.com.br', direita: C.badge('Administrador') })}
                ${C.item({ titulo: 'Carlos Souza', sub: 'carlos@empresa.com.br', direita: C.badge('Motorista', 'muted') })}
                ${C.item({ titulo: 'Rafael Lima', sub: 'rafael@empresa.com.br', direita: C.badge('Gestor de Frota', 'muted') })}
              </div>`,
          }),
        usuario: () =>
          C.tela({
            header: 'Usuário',
            conteudo: `${C.card(
              `<div class="a-linha"><span class="a-avatar">MC</span><div class="a-item-texto"><div class="a-sub">Marina Costa</div><span>marina@empresa.com.br</span></div></div><div class="a-linha">${C.badge(
                'Ativo',
                'success',
              )}<span data-alvo="perfil-badge">${C.badge('Motorista', 'muted')}</span></div>`,
              true,
            )}
              <div class="a-col a-col--sm">${C.secao('Perfil de acesso')}<div class="a-grupo">${perfisDeAcesso
                .map(
                  ([nome, desc], i) =>
                    `<div class="a-opcao${i === 3 ? ' is-ativa' : ''}"${alvo(`op-${i}`)}><span class="a-radio"></span><div class="a-item-texto">${nome}<span>${desc}</span></div></div>`,
                )
                .join('')}</div></div>
              ${C.btn('Salvar perfil', 'primary', 'salvar')}
              <div class="a-divisor"></div>
              ${C.btn('Bloquear acesso', 'danger')}`,
          }),
      },
      passos: [
        [{ tocar: 'usuarios' }, { tela: 'usuarios' }],
        [{ tocar: 'aprovar' }, { esconder: 'pendentes' }, { mostrar: 'marina' }, { snackbar: 'Usuário aprovado.' }],
        [{ esperar: 500 }, { fecharSnackbar: true }, { tocar: 'marina' }, { tela: 'usuario' }],
        [
          { tocar: 'op-2' },
          { classe: 'op-3', remover: 'is-ativa' },
          { classe: 'op-2', adicionar: 'is-ativa' },
          { tocar: 'salvar' },
          { texto: 'perfil-badge', html: C.badge('Financeiro', 'muted') },
          { snackbar: 'Perfil atualizado.' },
        ],
      ],
    },

    'desativar-categoria': {
      inicio: 'lista',
      telas: {
        lista: () => listaCategorias(false),
        listaDepois: () => listaCategorias(true),
        editar: () => editarCategoria(false),
        editarDesativada: () => editarCategoria(true),
      },
      passos: [
        [{ tocar: 'lavagem' }, { tela: 'editar' }],
        [{ tocar: 'desativar' }, { troca: 'acao', html: acaoCategoria(true) }, { mostrar: 'aviso' }, { snackbar: 'Categoria desativada.', acao: 'Desfazer' }],
        [{ destacar: 'desfazer' }],
        [{ fecharSnackbar: true }, { tela: 'listaDepois', voltar: true }, { tocar: 'grupo' }, { troca: 'grupo', html: grupoDesativadas(true, true) }, { mostrar: 'grupo-itens' }],
        [{ tocar: 'g-lavagem' }, { tela: 'editarDesativada' }, { tocar: 'reativar' }, { troca: 'acao', html: acaoCategoria(false) }, { esconder: 'aviso' }, { snackbar: 'Categoria reativada.' }],
      ],
    },

    'exportar-relatorio': {
      inicio: 'relatorios',
      telas: {
        relatorios: () =>
          C.tela({
            conteudo: `<div class="a-heading">Relatórios</div>
              ${C.pilulas(['Mês', 'Ano', 'Período'], 0, 'per', true)}
              <div class="a-linha a-entre"><span data-alvo="mes-anterior">${icone('voltarMes', { tam: 24 })}</span><span class="a-medio" data-alvo="mes">Novembro de 2026</span><span>${icone('avancarMes', { tam: 24 })}</span></div>
              <div class="a-col a-col--sm"><div class="a-sm a-corpo">Envie as transações do período para a contabilidade, em planilha (CSV) ou PDF.</div><div>${C.btn('Exportar', 'primary', 'exportar', 'a-btn--inline')}</div></div>
              <div class="a-col a-col--sm">${C.secao('Entradas e saídas')}${C.card(
                `<div class="grafico">${[
                  [62, 48],
                  [70, 55],
                  [58, 61],
                  [80, 52],
                  [74, 66],
                  [88, 63],
                ]
                  .map(([e, s]) => `<div><i class="barra-entrada" style="height:${e}%"></i><i class="barra-saida" style="height:${s}%"></i></div>`)
                  .join('')}</div><div class="a-linha a-cap a-corpo"><span class="ponto barra-entrada"></span>Entradas<span class="ponto barra-saida"></span>Saídas</div>`,
              )}</div>`,
            tabbar: C.tabbar('financeiro', 'relatorios'),
            folhas:
              C.folhaEscolha({
                id: 'f-exp',
                titulo: 'Exportar relatório',
                mensagem: 'Transações de outubro de 2026. Em qual formato?',
                opcoes: [
                  ['Planilha (CSV)', 'Abre no Excel e no Google Planilhas', 'planilha'],
                  ['PDF', 'Pronto para imprimir ou enviar', 'pdf'],
                ],
              }) +
              C.folhaEscolha({
                id: 'f-enviar',
                titulo: 'Enviar relatorio-outubro-2026.pdf',
                opcoes: [
                  ['E-mail', 'Mandar para a contabilidade', 'email'],
                  ['Salvar no aparelho', 'Guardar nos arquivos do celular', 'telefone'],
                ],
              }),
          }),
      },
      passos: [
        [{ tocar: 'mes-anterior' }, { texto: 'mes', html: 'Outubro de 2026' }],
        [{ tocar: 'exportar' }, { folha: 'f-exp' }],
        [{ tocar: 'f-exp-1' }, { fecharFolha: 'f-exp' }, { esperar: 500 }, { folha: 'f-enviar' }],
        [{ tocar: 'f-enviar-0' }, { fecharFolha: 'f-enviar' }, { snackbar: 'Relatório gerado.' }],
      ],
    },
  };

  // ---------- Motor dos tutoriais ----------
  const CANCELADO = Symbol('cancelado');
  const CURVA = 'cubic-bezier(0.77, 0, 0.175, 1)'; // motion.listEasing (tokens.ts)
  const SUAVE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
  const suavizar = (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);

  class Tutorial {
    constructor(figura, def) {
      this.fig = figura;
      this.def = def;
      this.n = def.passos.length;
      this.token = 0;
      this.passo = -1;
      this.executando = false;
      this.pausado = false;
      this.iniciado = false;
      this.autoPausado = false;
      this.anims = new Set();
      this.aoRetomar = [];
      this.escala = 0.75;
      this.lis = [...figura.querySelectorAll('.tutorial-passos > li')];
      if (this.lis.length !== this.n) {
        console.warn(`Tutorial "${figura.dataset.tutorial}": ${this.lis.length} passos no texto e ${this.n} na animação.`);
      }
      this.montar();
    }

    montar() {
      const palco = document.createElement('div');
      palco.className = 'tutorial-palco';
      palco.setAttribute('aria-hidden', 'true');
      palco.innerHTML =
        '<div class="celular"><div class="celular-tela"><div class="celular-status"><span>9:41</span><span><i></i><i></i><i></i><b></b></span></div><div class="a-pilha"></div><div class="dedo"></div><div class="celular-gesto"></div></div></div>';
      const lado = this.fig.querySelector('.tutorial-lado');
      this.fig.insertBefore(palco, lado);
      this.celular = palco.querySelector('.celular');
      this.tela = palco.querySelector('.celular-tela');
      this.pilha = palco.querySelector('.a-pilha');
      this.dedo = palco.querySelector('.dedo');

      this.lis.forEach((li, i) => {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'passo-botao';
        botao.append(...li.childNodes);
        // Escolher um passo para a animação: quem escolheu quer ler aquela tela com calma.
        botao.addEventListener('click', () => {
          this.iniciado = true;
          this.irPara(i);
        });
        li.append(botao);
      });

      const controles = document.createElement('div');
      controles.className = 'tutorial-controles';
      controles.innerHTML = `<button type="button" class="botao" data-acao="tocar"></button><button type="button" class="botao" data-acao="repetir">${icone('repetir', {
        tam: 18,
      })}<span>Repetir</span></button><span class="tutorial-progresso" aria-live="polite"></span>`;
      this.nota = document.createElement('p');
      this.nota.className = 'tutorial-nota';
      this.nota.textContent = 'O movimento está desligado no seu aparelho. Toque num passo para ver a tela dele.';
      lado.append(controles, this.nota);
      this.botaoTocar = controles.querySelector('[data-acao="tocar"]');
      this.botaoRepetir = controles.querySelector('[data-acao="repetir"]');
      this.progresso = controles.querySelector('.tutorial-progresso');
      this.botaoTocar.addEventListener('click', () => {
        if (this.executando && !this.pausado) this.pausar();
        else this.reproduzir();
      });
      this.botaoRepetir.addEventListener('click', () => {
        this.iniciado = true;
        this.irPara(-1);
        if (!reduzido.matches) this.reproduzir();
      });

      // A tela do celular tem 360×760 pontos, como um Android comum; a moldura escala para a coluna.
      const medir = () => {
        if (!this.celular.clientWidth) return; // escondido pela busca: mantém a última escala
        this.escala = this.celular.clientWidth / 360;
        this.tela.style.setProperty('--escala', String(this.escala));
      };
      medir();
      new ResizeObserver(medir).observe(this.celular);

      // Começa quando o celular aparece na tela e pausa quando sai: nada se mexe fora da vista.
      new IntersectionObserver(
        ([e]) => {
          if (reduzido.matches) return;
          if (e.isIntersecting && e.intersectionRatio >= 0.55) {
            if (!this.iniciado) this.reproduzir();
            else if (this.autoPausado) {
              this.autoPausado = false;
              this.retomar();
            }
          } else if (e.intersectionRatio < 0.15 && this.executando && !this.pausado) {
            this.pausar();
            this.autoPausado = true;
          }
        },
        { threshold: [0, 0.15, 0.55] },
      ).observe(this.celular);

      reduzido.addEventListener('change', () => this.aplicarModo());
      this.aplicarModo();
    }

    aplicarModo() {
      const estatico = reduzido.matches;
      this.fig.classList.toggle('is-estatico', estatico);
      this.botaoTocar.hidden = estatico;
      this.botaoRepetir.hidden = estatico;
      this.nota.hidden = !estatico;
      this.irPara(estatico ? 0 : -1);
    }

    atualizar() {
      const tocando = this.executando && !this.pausado;
      this.botaoTocar.innerHTML = `${icone(tocando ? 'pausa' : 'play', { tam: 18 })}<span>${tocando ? 'Pausar' : 'Reproduzir'}</span>`;
      this.botaoTocar.setAttribute('aria-pressed', String(tocando));
    }

    marcarPasso(i) {
      this.lis.forEach((li, j) => {
        li.classList.toggle('is-feito', j < i);
        if (j === i) li.setAttribute('aria-current', 'step');
        else li.removeAttribute('aria-current');
      });
      this.progresso.textContent = i < 0 ? `${this.n} passos` : `Passo ${i + 1} de ${this.n}`;
    }

    // ---- controle
    async reproduzir() {
      if (this.executando) {
        if (this.pausado) this.retomar();
        return;
      }
      if (this.passo >= this.n - 1) this.irPara(-1);
      const token = ++this.token;
      this.executando = true;
      this.pausado = false;
      this.iniciado = true;
      this.atualizar();
      try {
        await this.esperar(400, token);
        for (let i = this.passo + 1; i < this.n; i++) {
          this.marcarPasso(i);
          for (const acao of this.def.passos[i]) await this.executar(acao, token, false);
          this.passo = i;
          await this.esperar(i === this.n - 1 ? 500 : 1300, token);
        }
        await this.esconderDedo(token);
      } catch (erro) {
        if (erro !== CANCELADO) throw erro;
        return;
      }
      if (token === this.token) {
        this.executando = false;
        this.atualizar();
      }
    }

    pausar() {
      this.pausado = true;
      this.acordar?.();
      this.anims.forEach((a) => a.pause());
      this.atualizar();
    }

    retomar() {
      this.pausado = false;
      this.anims.forEach((a) => a.play());
      this.aoRetomar.splice(0).forEach((r) => r());
      this.atualizar();
    }

    cancelar() {
      this.token++;
      this.executando = false;
      this.pausado = false;
      this.acordar?.();
      this.anims.forEach((a) => a.cancel());
      this.anims.clear();
      this.aoRetomar.splice(0).forEach((r) => r());
    }

    // Mostra, sem animação, a tela do fim do passo `i` (-1 = antes do primeiro).
    irPara(i) {
      this.cancelar();
      this.pilha.replaceChildren(this.criarTela(this.def.inicio));
      this.dedo.style.opacity = '0';
      this.dedoNaTela = false;
      const token = this.token;
      for (let k = 0; k <= i; k++) {
        for (const acao of this.def.passos[k]) this.executar(acao, token, true);
      }
      this.passo = i;
      this.marcarPasso(i);
      this.atualizar();
    }

    checar(token) {
      if (token !== this.token) throw CANCELADO;
    }

    async esperar(ms, token) {
      let resta = ms;
      while (resta > 0) {
        this.checar(token);
        if (this.pausado) {
          await new Promise((r) => this.aoRetomar.push(r));
          continue;
        }
        // Um timer só por espera (aba em segundo plano atrasa cada timer); pausar ou cancelar acorda antes.
        const inicio = performance.now();
        await new Promise((r) => {
          const timer = setTimeout(r, resta);
          this.acordar = () => {
            clearTimeout(timer);
            r();
          };
        });
        this.acordar = null;
        resta -= performance.now() - inicio;
      }
      this.checar(token);
    }

    async animar(el, quadros, { manter = true, ...opcoes }, token) {
      const a = el.animate(quadros, { duration: 240, easing: CURVA, fill: 'forwards', ...opcoes });
      this.anims.add(a);
      if (this.pausado) a.pause();
      try {
        await a.finished;
      } catch {
        throw CANCELADO;
      } finally {
        this.anims.delete(a);
      }
      this.checar(token);
      if (manter) {
        try {
          a.commitStyles();
        } catch {
          /* elemento fora da tela: o estilo final não importa */
        }
      }
      a.cancel();
    }

    // ---- telas e elementos
    criarTela(nome) {
      const molde = document.createElement('div');
      molde.innerHTML = this.def.telas[nome]().trim();
      const tela = molde.firstElementChild;
      tela.insertAdjacentHTML('beforeend', '<div class="a-overlay"></div>');
      return tela;
    }

    telaAtual() {
      return this.pilha.lastElementChild;
    }

    el(nome) {
      const achado = this.telaAtual().querySelector(`[data-alvo="${nome}"], [data-folha="${nome}"]`);
      if (!achado) throw new Error(`Tutorial "${this.fig.dataset.tutorial}": alvo "${nome}" não existe na tela atual.`);
      return achado;
    }

    posicao(el) {
      const r = el.getBoundingClientRect();
      const b = this.tela.getBoundingClientRect();
      return { x: (r.left + r.width / 2 - b.left) / this.escala, y: (r.top + r.height / 2 - b.top) / this.escala };
    }

    async executar(acao, token, instante) {
      if ('tela' in acao) return this.trocarTela(acao, token, instante);
      if ('tocar' in acao) return this.tocar(this.el(acao.tocar), token, instante);
      if ('digitar' in acao) return this.digitar(this.el(acao.digitar), acao.texto, token, instante);
      if ('valor' in acao) {
        this.el(acao.valor).querySelector('.a-valor').textContent = acao.texto;
        return undefined;
      }
      if ('folha' in acao) return this.folha(this.el(acao.folha), true, token, instante);
      if ('fecharFolha' in acao) return this.folha(this.el(acao.fecharFolha), false, token, instante);
      if ('snackbar' in acao) return this.snackbar(acao, token, instante);
      if ('fecharSnackbar' in acao) return this.fecharSnackbar(token, instante);
      if ('mostrar' in acao) return this.visivel(this.el(acao.mostrar), true, token, instante);
      if ('esconder' in acao) return this.visivel(this.el(acao.esconder), false, token, instante);
      if ('troca' in acao) return this.trocar(this.el(acao.troca), acao.html, token, instante);
      if ('texto' in acao) {
        this.el(acao.texto).innerHTML = acao.html;
        return undefined;
      }
      if ('classe' in acao) {
        const el = this.el(acao.classe);
        if (acao.adicionar) el.classList.add(acao.adicionar);
        if (acao.remover) el.classList.remove(acao.remover);
        return undefined;
      }
      if ('destacar' in acao) {
        if (instante) return undefined;
        const el = this.el(acao.destacar);
        await this.tocar(el, token, false, false);
        return this.animar(el, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 700, iterations: 2, manter: false }, token);
      }
      if ('esperar' in acao) return instante ? undefined : this.esperar(acao.esperar, token);
      throw new Error(`Ação desconhecida: ${JSON.stringify(acao)}`);
    }

    async trocarTela({ tela: nome, voltar = false }, token, instante) {
      const atual = this.telaAtual();
      const nova = this.criarTela(nome);
      if (instante || !atual) {
        this.pilha.replaceChildren(nova);
        return;
      }
      // Como a pilha nativa: a tela nova entra pela direita; ao voltar, a de cima sai pela direita.
      if (voltar) this.pilha.insertBefore(nova, atual);
      else this.pilha.append(nova);
      const dur = { duration: 300, easing: SUAVE, manter: false };
      await Promise.all(
        voltar
          ? [
              this.animar(nova, [{ transform: 'translateX(-30%)' }, { transform: 'translateX(0)' }], dur, token),
              this.animar(atual, [{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], dur, token),
            ]
          : [
              this.animar(nova, [{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }], dur, token),
              this.animar(atual, [{ transform: 'translateX(0)' }, { transform: 'translateX(-30%)' }], dur, token),
            ],
      );
      atual.remove();
      await this.esperar(200, token);
    }

    async garantirVisivel(el, token, instante) {
      const caixa = el.closest('.a-conteudo');
      if (!caixa || el.closest('.a-veu')) return;
      const rc = caixa.getBoundingClientRect();
      const re = el.getBoundingClientRect();
      const topo = (re.top - rc.top) / this.escala;
      const fundo = (re.bottom - rc.top) / this.escala;
      const altura = rc.height / this.escala;
      const folga = caixa.parentElement.querySelector('.a-fab') ? 110 : 40;
      if (topo >= 8 && fundo <= altura - folga) return;
      const max = caixa.scrollHeight - caixa.clientHeight;
      const destino = Math.max(0, Math.min(max, caixa.scrollTop + topo - altura * 0.35));
      if (instante) {
        caixa.scrollTop = destino;
        return;
      }
      const inicio = caixa.scrollTop;
      const duracao = 450;
      for (let t = 0; t < duracao; ) {
        await this.esperar(16, token);
        t += 16;
        caixa.scrollTop = inicio + (destino - inicio) * suavizar(Math.min(1, t / duracao));
      }
    }

    async tocar(el, token, instante, pressionar = true) {
      await this.garantirVisivel(el, token, instante);
      if (instante) return;
      const p = this.posicao(el);
      const em = (x, y, s = 1) => `translate(${x}px, ${y}px) scale(${s})`;
      if (!this.dedoNaTela) {
        await this.animar(this.dedo, [{ opacity: 0, transform: em(p.x, p.y + 70) }, { opacity: 1, transform: em(p.x, p.y) }], { duration: 380, easing: SUAVE }, token);
        this.dedoNaTela = true;
      } else {
        const distancia = Math.hypot(p.x - this.pos.x, p.y - this.pos.y);
        await this.animar(
          this.dedo,
          [{ opacity: 1, transform: em(this.pos.x, this.pos.y) }, { opacity: 1, transform: em(p.x, p.y) }],
          { duration: Math.min(650, 260 + distancia * 0.8), easing: 'cubic-bezier(0.45, 0, 0.25, 1)' },
          token,
        );
      }
      this.pos = p;
      if (!pressionar) return;
      await this.esperar(120, token);
      el.classList.add('is-tocado');
      const onda = document.createElement('div');
      onda.className = 'onda';
      onda.style.left = `${p.x}px`;
      onda.style.top = `${p.y}px`;
      this.tela.append(onda);
      try {
        await Promise.all([
          this.animar(this.dedo, [{ transform: em(p.x, p.y) }, { transform: em(p.x, p.y, 0.8) }, { transform: em(p.x, p.y) }], { duration: 260, easing: 'ease-out' }, token),
          this.animar(onda, [{ opacity: 0.9, transform: 'scale(0.25)' }, { opacity: 0, transform: 'scale(1)' }], { duration: 440, easing: 'ease-out', manter: false }, token),
        ]);
      } finally {
        onda.remove();
        el.classList.remove('is-tocado');
      }
      await this.esperar(160, token);
    }

    async esconderDedo(token) {
      if (!this.dedoNaTela) return;
      await this.animar(this.dedo, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }, token);
      this.dedoNaTela = false;
    }

    async digitar(el, texto, token, instante) {
      const valor = el.querySelector('.a-valor');
      if (instante) {
        valor.textContent = texto;
        return;
      }
      el.classList.add('is-foco');
      valor.textContent = '';
      for (const letra of texto) {
        await this.esperar(55, token);
        valor.textContent += letra;
      }
      await this.esperar(300, token);
      el.classList.remove('is-foco');
    }

    async folha(veu, abrir, token, instante) {
      const folha = veu.firstElementChild;
      if (instante) {
        veu.hidden = !abrir;
        return;
      }
      if (abrir) {
        veu.hidden = false;
        await Promise.all([
          this.animar(veu, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, manter: false }, token),
          this.animar(folha, [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 300, easing: SUAVE, manter: false }, token),
        ]);
        await this.esperar(300, token);
      } else {
        await Promise.all([
          this.animar(veu, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, manter: false }, token),
          this.animar(folha, [{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }], { duration: 220, manter: false }, token),
        ]);
        veu.hidden = true;
      }
    }

    async snackbar({ snackbar: texto, acao }, token, instante) {
      const camada = this.telaAtual().querySelector('.a-overlay');
      camada.innerHTML = `<div class="a-snackbar"><span>${texto}</span>${acao ? `<b data-alvo="desfazer">${acao}</b>` : ''}</div>`;
      if (instante) return;
      // Entrada do Snackbar do app: fade e 8 pontos para cima em 200 ms (DESIGN_CYAN §7).
      await this.animar(camada.firstElementChild, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out', manter: false }, token);
    }

    async fecharSnackbar(token, instante) {
      const camada = this.telaAtual().querySelector('.a-overlay');
      const snack = camada.firstElementChild;
      if (!snack) return;
      if (!instante) await this.animar(snack, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, manter: false }, token);
      camada.replaceChildren();
    }

    async visivel(el, mostrar, token, instante) {
      if (instante) {
        el.hidden = !mostrar;
        return;
      }
      if (mostrar) {
        el.hidden = false;
        await this.animar(el, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 220, manter: false }, token);
      } else {
        await this.animar(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, manter: false }, token);
        el.hidden = true;
      }
    }

    async trocar(el, html, token, instante) {
      const molde = document.createElement('div');
      molde.innerHTML = html.trim();
      const novo = molde.firstElementChild;
      if (!instante) await this.animar(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, manter: false }, token);
      el.replaceWith(novo);
      if (!instante) await this.animar(novo, [{ opacity: 0 }, { opacity: 1 }], { duration: 220, manter: false }, token);
    }
  }

  document.querySelectorAll('figure.tutorial[data-tutorial]').forEach((figura) => {
    const def = TUTORIAIS[figura.dataset.tutorial];
    if (def) new Tutorial(figura, def);
    else console.warn(`Tutorial sem animação: ${figura.dataset.tutorial}`);
  });

  // O mapa linka cada fluxo para cá com #fluxo-F07: abre a primeira tarefa que veio daquele fluxo.
  // Também mantém a âncora certa depois que as fontes e os tutoriais mudam a altura da página.
  function irParaAncora() {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    const fluxo = hash.match(/^fluxo-(F\d{2})$/);
    const destino = fluxo ? document.querySelector(`.tarefa[data-fluxo="${fluxo[1]}"]`) : document.getElementById(hash);
    destino?.scrollIntoView();
  }
  window.addEventListener('hashchange', irParaAncora);
  requestAnimationFrame(irParaAncora);
})();
