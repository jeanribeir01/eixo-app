<p align="center">
  <img src="assets/brand/eixo-certo-mark.svg" width="72" alt="">
</p>

<h1 align="center">Eixo Certo</h1>

<p align="center">
  App mobile de <b>gestão financeira e controle de frota</b> para pequenas e médias transportadoras.<br>
  Projeto da disciplina PIEX, reimplementado em <b>React Native + Expo + Supabase</b>.
</p>

<p align="center">
  <a href="https://github.com/jeanribeir01/eixo-app/releases/latest"><img src="https://img.shields.io/github/v/release/jeanribeir01/eixo-app?label=Baixar%20APK&logo=android" alt="Baixar APK"></a>
  <a href="https://jeanribeir01.github.io/eixo-app/"><img src="https://img.shields.io/badge/Manual%20do%20usu%C3%A1rio-abrir-1677c2" alt="Manual do usuário"></a>
  <a href="https://jeanribeir01.github.io/eixo-app/arquitetura/"><img src="https://img.shields.io/badge/Mapa%20de%20arquitetura-abrir-6b6560" alt="Mapa de arquitetura"></a>
</p>

<p align="center">
  <img src="docs/prints/banner.png" width="100%" alt="Cinco telas do Eixo Certo lado a lado: Login, Saldo e projeção, Início, Frota e Relatórios">
</p>

O APK do Android mais recente fica sempre em
[**Releases → Latest**](https://github.com/jeanribeir01/eixo-app/releases/latest), no arquivo
`eixo-certo-vX.Y.Z.apk` ([como instalar](#apk-de-release)).

- **[Manual do usuário](https://jeanribeir01.github.io/eixo-app/):** como usar o app no dia a dia,
  por perfil (motorista, financeiro, gestor de frota e administrador), com tutoriais animados.
- **[Mapa de arquitetura](https://jeanribeir01.github.io/eixo-app/arquitetura/):** telas, dados,
  regras do banco e os 14 fluxos do app, para quem desenvolve. Cada capítulo do manual aponta para o
  fluxo do mapa de onde veio.

O sistema que ele substitui vive em planilhas: o dono da transportadora lança o que entra e o que
sai no caixa, controla dívidas e parcelas, cadastra veículos e rotas, acompanha manutenções e fecha
cada viagem com frete, diesel e pedágio. O motorista faz a mesma coisa de dentro do caminhão,
**sem internet**, e o app sincroniza quando o sinal volta.

Cada perfil vê só o que lhe cabe — e quem garante isso é o banco, por RLS, não a tela:

| Perfil | O que faz no app |
|---|---|
| **Admin** | tudo; aprova contas novas, troca o perfil de quem já está ativo e chega às viagens pelo hub Frota |
| **Financeiro** | caixa, movimentações com comprovante, dívidas, categorias, formas de pagamento e relatórios |
| **Gestor de Frota** | veículos, manutenções, rotas, viagens, a fila de revisões da sincronização e o ranking de rotas nos relatórios |
| **Motorista** | abre e fecha a própria viagem e lança os gastos dela, com ou sem internet |

### Telas

Uma linha por parte do app, todas com os [dados de demonstração](#32-dados-de-demonstração).

**Entrada e visão do dia**

| Login | Início | Conta |
|:-:|:-:|:-:|
| <img src="docs/prints/01-login.jpeg" width="230" alt="Tela de login com a foto de um caminhão na estrada"> | <img src="docs/prints/02-inicio.jpeg" width="230" alt="Início do Admin com o saldo atual e a lista do que pede atenção"> | <img src="docs/prints/09-conta.jpeg" width="230" alt="Conta do Administrador com Usuários, Categorias e Formas de pagamento"> |
| <sub>Entrar com a conta Google</sub> | <sub>O saldo e o que pede atenção hoje</sub> | <sub>Perfil e administração do sistema</sub> |

**Caixa**

| Saldo e projeção | Movimentações | Relatórios |
|:-:|:-:|:-:|
| <img src="docs/prints/03-caixa.jpeg" width="230" alt="Saldo atual e gráfico da projeção de caixa para 12 meses"> | <img src="docs/prints/04-movimentacoes.jpeg" width="230" alt="Movimentações de novembro com filtros e resumo do mês"> | <img src="docs/prints/07-relatorios.jpeg" width="230" alt="Gráfico de rosca das despesas por categoria"> |
| <sub>O saldo e os próximos 12 meses</sub> | <sub>Filtros e resumo do período</sub> | <sub>Despesas por categoria</sub> |

**Frota e logística**

| Frota | Viagens | Ranking |
|:-:|:-:|:-:|
| <img src="docs/prints/05-frota.jpeg" width="230" alt="Frota com cinco veículos por situação e uma linha por veículo"> | <img src="docs/prints/06-viagens.jpeg" width="230" alt="Viagens na estrada e concluídas, com o aviso de revisões pendentes"> | <img src="docs/prints/08-ranking.jpeg" width="230" alt="Ranking das três rotas mais lucrativas"> |
| <sub>Na estrada, na oficina ou parado</sub> | <sub>Concluídas e a fila de revisões</sub> | <sub>As rotas que mais dão lucro</sub> |

> Contexto completo, regras e arquitetura: [`.claude/CLAUDE.md`](.claude/CLAUDE.md) e [`AGENTS.md`](AGENTS.md).
> Guia visual: [`DESIGN_CYAN.md`](DESIGN_CYAN.md).
> Specs por US: [`.specs/features/`](.specs/features/). Decisões: [`docs/adr/`](docs/adr/) e [`.specs/STATE.md`](.specs/STATE.md).
>
> **Expo Go:** o app abre no Expo Go, mas **sem o login com Google** — o Google Sign-In precisa de
> código nativo, que o Expo Go não tem. É o caminho para testar num iPhone sem conta de
> desenvolvedor da Apple ([No iPhone, pelo Expo Go](#no-iphone-pelo-expo-go)).

**Estado atual (nov/2026):** entregue de ponta a ponta. Login com Google e RBAC de 4 perfis
(US15–US18); Financeiro completo — categorias, formas de pagamento, movimentações com comprovante,
dívidas com parcelas gravadas em transação, saldo com projeção de caixa (US01–US05); Frota —
veículos, manutenções e rotas (US06–US07); viagens com lançamento de despesas e sincronização
offline-first (US08–US09); custo por KM (US10); KPIs (US11), gráficos de fluxo de caixa e de
despesas (US12) e ranking de eficiência por rota (US13) nos relatórios; exportação em CSV e PDF (US14)
e a tela inicial própria de cada perfil.

| Camada | Tecnologia |
|---|---|
| App | Expo SDK 58, React Native 0.88, TypeScript `strict`, expo-router com typed routes |
| Offline | SQLite via `expo-sqlite` + `drizzle-orm`: outbox e cache das viagens, sincronização em background |
| Backend | Supabase: Postgres com RLS, RPCs em plpgsql, Auth com provider Google, Storage privado |
| Login | `@react-native-google-signin/google-signin` → `supabase.auth.signInWithIdToken` |
| Sessão | `expo-secure-store` (nunca AsyncStorage) |
| Estado e validação | Zustand, Zod |
| UI | Design system próprio em `src/ui/` (tokens e primitivos), Reanimated + Gesture Handler, ícones Phosphor |
| Gráficos e exportação | `react-native-svg` (gráficos próprios), `expo-print` + `expo-sharing` (PDF) e CSV |
| Testes | Jest (`jest-expo`) + React Native Testing Library; migrations e RLS testadas com PGlite |

---

## Sumário

0. [Arquitetura e documentação](#0-arquitetura-e-documentação)
1. [Pré-requisitos](#1-pré-requisitos)
2. [Configurar o emulador Android](#2-configurar-o-emulador-android)
3. [Configurar o Supabase](#3-configurar-o-supabase)
   - [Banco de dados: migrations e tipos](#31-banco-de-dados-migrations-e-tipos)
   - [Dados de demonstração](#32-dados-de-demonstração)
4. [Configurar o Google Cloud](#4-configurar-o-google-cloud)
5. [Variáveis de ambiente](#5-variáveis-de-ambiente)
6. [Rodar o app](#6-rodar-o-app)
   - [Rodar no celular](#rodar-no-celular)
   - [No iPhone, pelo Expo Go](#no-iphone-pelo-expo-go)
   - [APK de release](#apk-de-release)
   - [Como sai uma versão nova](#como-sai-uma-versão-nova)
7. [Perfis de teste: Admin e Motorista](#7-perfis-de-teste-admin-e-motorista)
8. [Testes, lint e typecheck](#8-testes-lint-e-typecheck)
9. [Problemas comuns](#9-problemas-comuns)
10. [Fluxo de trabalho: Git + Linear](#10-fluxo-de-trabalho-git--linear)

---

## 0. Arquitetura e documentação

**Vídeo tutorial:** [tutorial-eixo-certo.mp4](https://github.com/jeanribeir01/eixo-app/releases/download/v1.0.1/tutorial-eixo-certo.mp4)
— Motorista e Gestor de Frota, percorrendo as rotinas dos dois perfis. **Mapa interativo:**
[jeanribeir01.github.io/eixo-app/arquitetura](https://jeanribeir01.github.io/eixo-app/arquitetura/)
(fonte em [`docs/mapa/`](docs/mapa/index.html))

O app fala **direto** com o Postgres do Supabase, sem API própria no meio. Por isso a segurança
mora no banco:

| Peça | Onde | Por quê |
|---|---|---|
| Autorização | **RLS** em todas as tabelas, deny-by-default, com a função `auth_perfil()` | É a única fronteira: o app esconde telas, o banco decide o acesso ([ADR 0002](docs/adr/0002-schema-base-rls-e-testes-pglite.md)) |
| Operações atômicas | **RPCs em plpgsql** (ex.: `criar_divida` cria a dívida e as N parcelas) | Cada chamada é uma transação: se uma parcela falha, nada é gravado |
| Regras de integridade | Constraints e triggers nas migrations | Valem até para quem chama a API por fora do app |
| Saldo e projeção | RPC `resumo_caixa` agregando no banco | O cliente não soma lançamentos (RNF06) |
| Comprovantes | Storage em bucket **privado**, lido por URL assinada | [ADR 0003](docs/adr/0003-anexo-de-comprovante-imagem.md) |
| Sessão | `expo-secure-store`, só a chave **anon** no app | A `service_role` nunca entra no app ([ADR 0001](docs/adr/0001-google-signin-nativo-e-sessao-securestore.md)) |

No app, as rotas ficam em `app/` (expo-router) e só renderizam telas de `src/features/<módulo>/`,
montadas com os primitivos de `src/ui/` (tokens do `DESIGN_CYAN.md`). O perfil do usuário define
quais abas existem — Admin, Financeiro e Gestor de Frota abrem no **Início**, o Motorista em
**Viagens** — e o Admin chega às viagens pelo hub **Frota**, sem aba própria:

| Aba | Admin | Financeiro | Gestor de Frota | Motorista |
|---|:-:|:-:|:-:|:-:|
| Início | ✅ | ✅ | ✅ | — |
| Caixa | ✅ | ✅ | — | — |
| Frota | ✅ | — | ✅ | — |
| Viagens | — | — | ✅ | ✅ |
| Relatórios | ✅ | ✅ | ✅ | — |
| Conta | ✅ | ✅ | ✅ | ✅ |

---

## 1. Pré-requisitos

| Ferramenta | Versão | Como conferir |
|---|---|---|
| Node.js | 22.13 ou mais novo (o CI usa o 22; o Expo SDK 58 não roda no 20) | `node --version` |
| JDK | 17 ou mais novo (recomendado: Temurin 21) | `java -version` |
| Android Studio | Atual (instala o Android SDK e o emulador) | — |
| Expo CLI | Vem no projeto (`expo` ~58): use `npx expo`, sem instalar nada global | `npx expo --version` |
| Git | Qualquer recente | `git --version` |

> **No dia a dia, use o *development build*.** O login com Google usa código nativo, então o app
> completo roda como *development build*: no emulador, gerado pelo `npx expo run:android`; no
> celular, pelo APK do EAS ([Rodar no celular](#rodar-no-celular)). macOS não é necessário.
>
> **O Expo Go também abre o app, mas sem o Google:** lá a tela de Login mostra só o login por
> e-mail e senha. É o caminho para quem tem **iPhone** e não tem conta de desenvolvedor da Apple
> ([No iPhone, pelo Expo Go](#no-iphone-pelo-expo-go)).

---

## 2. Configurar o emulador Android

### 2.1 Instalar o SDK

1. Instale o [Android Studio](https://developer.android.com/studio).
2. Abra **More Actions → SDK Manager** e marque:
   - **SDK Platforms:** Android 16 (API 36)
   - **SDK Tools:** Android SDK Build-Tools, Android SDK Platform-Tools, Android Emulator

### 2.2 Variáveis de ambiente do SDK

O `adb` e o `emulator` precisam estar no PATH.

**Windows (PowerShell)** — rode uma vez e **abra um terminal novo**:

```powershell
[Environment]::SetEnvironmentVariable('ANDROID_HOME', "$env:LOCALAPPDATA\Android\Sdk", 'User')
$path = [Environment]::GetEnvironmentVariable('Path', 'User')
[Environment]::SetEnvironmentVariable('Path', "$path;$env:LOCALAPPDATA\Android\Sdk\platform-tools;$env:LOCALAPPDATA\Android\Sdk\emulator", 'User')
```

**Linux (CachyOS/Arch, bash ou zsh)** — adicione ao `~/.bashrc` ou `~/.zshrc`:

```bash
export ANDROID_HOME="$HOME/Android/Sdk"
export PATH="$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator"
```

No **fish**: `set -Ux ANDROID_HOME $HOME/Android/Sdk` e `fish_add_path $ANDROID_HOME/platform-tools $ANDROID_HOME/emulator`.

No Linux, habilite aceleração por KVM (`sudo pacman -S qemu-base` e adicione seu usuário ao grupo
`kvm`), senão o emulador fica muito lento.

Confira:

```bash
adb --version
emulator -list-avds
```

### 2.3 Criar o dispositivo virtual

1. Android Studio → **More Actions → Virtual Device Manager → Create Virtual Device**.
2. Escolha **Pixel 7**.
3. Na imagem do sistema, escolha **API 36** (a do vídeo de demonstração) com o ícone da
   **Play Store** (*Google Play*).
   Imagens "Google APIs" sem Play Store **não** fazem login com Google.
4. Finalize e dê um nome (ex.: `pixel_7_-_api_36_0`).

### 2.4 Abrir o emulador

```bash
emulator -avd pixel_7_-_api_36_0
```

Ou pelo botão ▶ no Device Manager. Com o emulador aberto:

1. Abra a **Play Store** no emulador e entre com uma conta Google (a mesma que vai testar o app).
2. Confira que o `adb` enxerga o aparelho:

```bash
adb devices
# List of devices attached
# emulator-5554   device
```

---

## 3. Configurar o Supabase

Há dois caminhos:

- **Usar o projeto da equipe** (devs do time): peça ao Tech Lead a URL e a anon key, peça para
  incluir seu e-mail Google em *Test users* (seção 4.1) e pule para a [seção 5](#5-variáveis-de-ambiente).
- **Montar um projeto próprio** (para reproduzir do zero): siga esta seção e a seção 4.

1. Crie um projeto em [supabase.com](https://supabase.com) (região **South America (São Paulo)**).
2. **Authentication → Sign In / Providers → Google**:
   - Ative **Enable Sign in with Google**.
   - **Client IDs:** o *Client ID* do client **Web** do Google Cloud (seção 4).
   - **Client Secret:** o *Client Secret* desse mesmo client Web.
   - **Skip nonce checks:** só é necessário para iOS; no Android pode ficar desligado.
   - Salve.
3. **Project Settings → API**: copie a **Project URL** e a chave **anon / public**.

> A chave **service_role** nunca vai para o app, para o `.env` ou para o Git.

### 3.1 Banco de dados: migrations e tipos

O schema mora em `supabase/migrations/` (SQL) e é a única forma de mudar o banco. Não crie
tabela pelo painel. A CLI roda via `npx`, sem instalação global e sem Docker.

```bash
npx supabase login                               # uma vez por máquina, abre o navegador
npx supabase link --project-ref <PROJECT-REF>    # uma vez por clone
npx supabase migration list                      # compara local x nuvem
```

O `<PROJECT-REF>` é o trecho da Project URL antes de `.supabase.co`
(`https://<PROJECT-REF>.supabase.co`).

**Aplicar migrations:**

```bash
npx supabase db push
```

Num projeto novo, isso monta o banco inteiro e já cria os dados de partida: os 4 perfis, as
categorias padrão (Combustível, Pedágio, Manutenção, Salário, Financiamento, Frete), as formas de
pagamento (Boleto, Pix, TED, Cartão Corporativo) e o bucket privado de comprovantes. Não há outro
seed para rodar. Lançamentos, dívidas e veículos de exemplo você cria pelo próprio app.

> No projeto da equipe, `db push` altera o banco que todos usam: rode só depois do PR aprovado e
> combine com o Tech Lead.

**Regenerar os tipos** depois de qualquer migration aplicada. O arquivo nunca é editado à mão:

```bash
npx supabase gen types typescript --linked --schema public > src/types/database.ts
```

**Nova migration:** `npx supabase migration new <nome>` cria o arquivo em `supabase/migrations/`.
Toda tabela nova precisa de RLS e policy na mesma migration ou PR.

**Testar as migrations localmente:** `npm test -- supabase/tests` aplica todas as migrations num
Postgres em memória (PGlite) e testa constraints e RLS por perfil. Não toca na nuvem. Detalhes
no `docs/adr/0002-schema-base-rls-e-testes-pglite.md`.

### 3.2 Dados de demonstração

Para ver as telas com volume real — e para os prints e a apresentação — o repositório traz uma
simulação de 3 meses de uso em `supabase/seed/simulacao-3-meses.sql`.

Cole o arquivo **inteiro** no **SQL Editor** do Supabase e rode. Ele apaga veículos, rotas, viagens,
manutenções, revisões, movimentações e dívidas e regrava tudo com datas relativas a hoje: 6 veículos
(um em viagem, um em manutenção, um inativo), 9 rotas (uma desativada e uma com frete abaixo do
custo, para o ranking ter o que mostrar), viagens de 3 meses com frete, diesel e pedágio vinculados,
manutenções concluídas com a despesa ligada e 7 motoristas fictícios para a tela de Perfis.

Usuários reais, perfis, categorias e formas de pagamento **não** são apagados. Os comprovantes no
Storage (bucket `comprovantes`) também ficam: SQL não apaga arquivo, então os que eram de
movimentações apagadas ficam órfãos. Apague pelo painel em Storage → comprovantes, se quiser.

Celular de motorista com viagem na fila offline: depois do script, a viagem que subir aponta para um
veículo que não existe mais e cai em erro de sincronização. Antes de rodar, peça para quem tem viagem
pendente sincronizar, e depois limpe os dados do app nesses aparelhos (ou saia da conta).

> ⚠️ O projeto de nuvem é um só para o time ([AD-003](.specs/STATE.md)): avise o grupo antes de
> rodar. Rodar de novo zera e regrava, o que é útil para trazer as datas para perto do dia da
> apresentação.

---

## 4. Configurar o Google Cloud

> Reaproveita o projeto do Google Cloud já criado (EIX-5). Issue: EIX-15.

No [Google Cloud Console](https://console.cloud.google.com) → **APIs & Services**:

### 4.1 Tela de consentimento (OAuth consent screen)

- Tipo **External**, em modo **Testing**.
- Em **Test users**, adicione o e-mail Google de **cada dev** que vai testar. Quem não está na
  lista recebe erro ao entrar.

### 4.2 Client Web

**Credentials → Create Credentials → OAuth client ID → Web application.** (Se já existir um da
EIX-5, reaproveite.) Guarde o **Client ID** e o **Client Secret**:

- vão no provider Google do Supabase (seção 3);
- o Client ID também vai no `.env` como `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`.

> Parece estranho usar o client **Web** num app Android, mas é assim que funciona: o client Web
> emite o `idToken` que o Supabase valida. O client Android só autoriza o app a pedir esse token.

### 4.3 Client Android

**Create Credentials → OAuth client ID → Android**:

- **Package name:** `com.eixocerto.app`
- **SHA-1:** a impressão digital do certificado de debug.

O certificado de debug vem do template do React Native e é **o mesmo para todos os devs**, então um
único client Android serve para a equipe inteira. O SHA-1 atual é:

```
5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25
```

Para conferir na sua máquina (depois de rodar o app uma vez, que gera a pasta `android/`):

```bash
keytool -list -v -keystore android/app/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

> O APK do EAS ([Rodar no celular](#rodar-no-celular)) é assinado com **outro** certificado, que
> o EAS gera e guarda. Ele precisa de um segundo client Android com o mesmo package e o SHA-1 desse
> certificado, que hoje é `05:93:09:D2:13:B8:8D:39:3B:BB:B0:CB:72:79:BD:89:B0:D6:F4:FE`. Para conferir: `npx eas-cli@latest credentials --platform android` → perfil
> `development` → **Keystore**. O EAS usa o mesmo certificado em todos os perfis do app, então esse
> client também vale para o APK de release.

---

## 5. Variáveis de ambiente

```bash
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
```

Preencha o `.env`:

| Variável | Onde pegar |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → anon public |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Google Cloud → Credentials → client **Web** → Client ID |
| `EXPO_PUBLIC_LOGIN_EMAIL_HABILITADO` | Opcional. `true` mostra o login por e-mail e senha, para as contas de teste da [seção 7](#7-perfis-de-teste-admin-e-motorista). Vazio em produção |
| `EXPO_PUBLIC_NOME_EMPRESA` | Opcional. Nome da empresa no cabeçalho do relatório em PDF (US14). Vazio usa "Eixo Certo" |

Todas são públicas por design (o prefixo `EXPO_PUBLIC_` entra no app). A chave **service_role**
nunca entra aqui. O `.env` está no `.gitignore`. Se faltar alguma variável, o app fecha na abertura com uma mensagem
dizendo qual é.

---

## 6. Rodar o app

Com o emulador aberto (seção 2.4):

```bash
npm install
npx expo run:android
```

A **primeira** execução demora (compila o projeto nativo com Gradle — 5 a 15 minutos). Ela gera a
pasta `android/`, instala o app no emulador e abre o Metro bundler.

Nas próximas vezes, se você **não** instalou nenhuma biblioteca nativa nova, basta:

```bash
npm start
```

e abrir o app **Eixo Certo** já instalado no emulador.

**Quando recompilar o app nativo:**

| Mudou | Rode |
|---|---|
| Só código TypeScript/JS | Nada: o `npm start` recarrega |
| Entrou ou saiu uma biblioteca nativa (ex.: `datetimepicker`) | `npm install` e `npx expo run:android` |
| `app.config.ts` ou arquivos de `assets/` usados nele (ícone, splash, plugins, permissões) | `npx expo prebuild --platform android` e depois `npx expo run:android` |

O `npx expo run:android` só recompila a pasta `android/` que já existe: ele **não** reaplica o
`app.config.ts`. Sem o `prebuild`, o ícone, a splash e as permissões continuam os antigos. O
`prebuild` recria a pasta `android/` do zero, o que é seguro: ela é gerada e fica fora do Git, e o
certificado de debug continua o mesmo, então o login com Google não quebra.

### Rodar no celular

No Android, use o **app de desenvolvimento** do Eixo Certo: ele tem o código nativo do projeto
(inclusive o login com Google) e busca o JavaScript no Metro do seu computador, então toda mudança
de código aparece sem reinstalar. No iPhone, veja [No iPhone, pelo Expo Go](#no-iphone-pelo-expo-go).

**Opção A: APK do EAS (sem cabo, sem Android Studio)**

1. Abra no celular o link de instalação que o Jean compartilhou (ou a página do build mais recente
   em [expo.dev](https://expo.dev), projeto **eixo-app** → Builds). Baixe o APK.
2. Permita a instalação de apps de fontes desconhecidas quando o Android pedir e instale.
3. No computador, rode `npm start`. Celular e computador precisam estar **na mesma rede Wi-Fi**.
4. Abra o app **Eixo Certo** no celular (não o Expo Go). Ele lista o Metro da rede. Se não listar,
   leia o QR code do terminal com a câmera do celular ou pelo próprio app.

**Opção B: cabo USB**

1. Ative as **Opções do desenvolvedor** e a **Depuração USB** no celular e conecte o cabo.
2. Confira com `adb devices` (o celular aparece como `device`; aceite o aviso de depuração na tela).
3. Rode `npx expo run:android --device` e escolha o celular. A primeira vez compila o projeto nativo
   (como na seção 6) e instala o app.

Com o cabo, `adb reverse tcp:8081 tcp:8081` faz o celular achar o Metro mesmo fora do Wi-Fi.

**Login com Google:** o APK do EAS é assinado com o certificado do EAS. Se o login der "Não foi
possível entrar", falta o client Android com o SHA-1 dele (seção 4.3). Na opção B, o app é
assinado com o certificado de debug e usa o client que já existe.

### No iPhone, pelo Expo Go

Instalar o app de verdade num iPhone exige conta paga de desenvolvedor da Apple. Sem ela, o
caminho é o **Expo Go** (grátis na App Store), que roda o JavaScript do seu computador:

1. Instale o **Expo Go** no iPhone. Ele precisa ser da mesma versão do SDK do projeto (58); a App
   Store sempre traz a mais recente.
2. No computador, rode `npx expo start --go`. O `--go` gera o QR code para o Expo Go, e não para o
   app de desenvolvimento. iPhone e computador precisam estar **na mesma rede Wi-Fi**.
3. Leia o QR code com a **câmera** do iPhone e abra no Expo Go.
4. Entre com **e-mail e senha**, numa das contas criadas no painel do Supabase. No Expo Go o botão
   do Google não aparece, porque o login com Google precisa de código nativo que o Expo Go não tem.

O Expo Go só funciona enquanto o `npx expo start` estiver rodando no seu computador: serve para
demonstrar e testar, não para deixar o app instalado no iPhone.

**Quando gerar um APK novo:** o APK traz o código nativo. Mudança só em TypeScript não exige APK
novo, mas **toda dependência nativa nova** (biblioteca com código Android, plugin no
`app.config.ts`) exige. O PR que adiciona uma dessas avisa na descrição: "⚠️ Exige build novo do
app de desenvolvimento". Depois do merge, o Jean gera e compartilha o APK:

```bash
npx eas-cli@latest build --profile development --platform android
```

O perfil `development` está no `eas.json` (development client, distribuição interna, APK).

### APK de release

O APK de release é o app completo: o JavaScript vai **dentro** do APK, então ele abre sem Metro,
sem computador e sem Wi-Fi compartilhado. É o que se instala nos celulares para o QA e para a
entrega. Ele sai do perfil `preview` do `eas.json` (distribuição interna, APK em vez de AAB).

**Uma vez só: variáveis no EAS.** O build roda na nuvem do EAS, que não recebe o `.env` (ele não é
versionado). As variáveis da [seção 5](#5-variáveis-de-ambiente) ficam cadastradas no ambiente
`preview` do projeto no expo.dev, com os mesmos valores do `.env`:

```bash
npx eas-cli@latest env:create --environment preview --visibility plaintext --name EXPO_PUBLIC_SUPABASE_URL --value "https://SEU-PROJETO.supabase.co"
npx eas-cli@latest env:create --environment preview --visibility sensitive --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "SUA-ANON-KEY"
npx eas-cli@latest env:create --environment preview --visibility plaintext --name EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID --value "SEU-CLIENT-WEB.apps.googleusercontent.com"
npx eas-cli@latest env:list --environment preview
```

O `EXPO_PUBLIC_LOGIN_EMAIL_HABILITADO` não entra aí: ele já vem ligado no próprio perfil `preview`,
para o QA e a banca entrarem com as contas de teste da [seção 7](#7-perfis-de-teste-admin-e-motorista)
sem depender do Google em cada celular.

**Gerar o APK:** sai sozinho de uma tag ([Como sai uma versão nova](#como-sai-uma-versão-nova)).
O build manual continua funcionando para testar algo sem publicar versão, mas sobe o `versionCode`
do mesmo jeito:

```bash
npx eas-cli@latest build --profile preview --platform android
```

**Instalar no celular:**

1. No celular, abra [Releases → Latest](https://github.com/jeanribeir01/eixo-app/releases/latest)
   e baixe o `eixo-certo-vX.Y.Z.apk` (ou abra o link de um build manual). O download não pede conta
   no GitHub.
2. Ao abrir o arquivo, o Android avisa que é de fonte desconhecida. Toque em **Configurações** (ou
   **Permitir desta fonte**), ligue a permissão para o app que está abrindo o arquivo — Chrome,
   Arquivos ou Drive — e volte. Se aparecer **"Instalar mesmo assim"** ou um aviso do Play Protect,
   confirme: o APK é assinado, mas não veio da Play Store.
3. Abra o **Eixo Certo** e entre com o Google ou com uma conta de teste. Conta nova nasce como
   Motorista **aguardando liberação** ([seção 7](#7-perfis-de-teste-admin-e-motorista)).

O APK de release tem o mesmo package (`com.eixocerto.app`) e o mesmo certificado do app de
desenvolvimento, então **um substitui o outro** no celular. Para voltar a desenvolver pelo Metro,
reinstale o APK do perfil `development`. Pelo mesmo motivo, o login com Google usa o client
Android do certificado do EAS que já existe ([seção 4.3](#43-client-android)).

### Como sai uma versão nova

Uma tag no GitHub gera o APK e publica a Release ([ADR 0008](docs/adr/0008-release-apk-github-actions-eas.md)):

1. Com tudo que entra na versão já mesclado na `main`, crie e envie a tag a partir dela:

   ```bash
   git checkout main && git pull origin main
   git tag v1.0.1
   git push origin v1.0.1
   ```

2. O workflow **Release APK** (aba Actions) roda typecheck, lint e testes. Se algum falhar, não
   sai APK nenhum.
3. Passando, ele pede o build ao EAS (perfil `preview`) e espera terminar. A fila do plano gratuito
   pode levar de 10 a 40 minutos.
4. No fim, a Release `v1.0.1` aparece em [Releases](https://github.com/jeanribeir01/eixo-app/releases)
   com o `eixo-certo-v1.0.1.apk` e as notas montadas a partir dos PRs. O botão **Baixar APK** do topo
   deste README já aponta para ela.

A versão do app (Conta → Versão) é o número da tag. O `versionCode` do Android o EAS sobe sozinho a
cada build, então o APK novo **instala por cima** do anterior, sem desinstalar e sem perder a sessão.
A tag precisa ser `vX.Y.Z`, só com números: `v1.0.1-beta` é recusada. Sem terminal, dá para disparar
em Actions → Release APK → **Run workflow**, informando a tag: ela é criada no commit da branch
escolhida.

**Uma vez só: o token do EAS.** O workflow entra no EAS com o secret `EXPO_TOKEN` do repositório.
Crie o token em expo.dev → Account settings → Access tokens (conta `jeanribeir01`) e cadastre em
GitHub → Settings → Secrets and variables → Actions → **New repository secret**, nome `EXPO_TOKEN`.

> **Não gere keystore nova** (`eas credentials` → remover ou trocar a keystore Android). O SHA-1 do
> client Android no Google Cloud ([seção 4.3](#43-client-android)) é o da keystore que o EAS já
> guarda: com outra, o login com Google para de funcionar e o APK novo não instala por cima do antigo.

### Testando o login

1. O app abre na tela **Entre para continuar**.
2. Toque **Continuar com Google** e escolha a conta.
3. Na primeira vez, a conta nasce como Motorista **aguardando liberação** e o app mostra a tela
   **Aguardando liberação**. Para liberar, siga a [seção 7](#7-perfis-de-teste-admin-e-motorista).
4. Liberada, a conta abre na aba inicial do perfil: **Início** para Admin, Financeiro e Gestor de
   Frota; **Viagens** para Motorista.
5. Feche o app (arraste para fora da lista de recentes) e abra de novo: a sessão continua.
6. Na aba **Conta**, o cartão mostra nome, e-mail e perfil; **Sair da conta** volta para o Login.

---

## 7. Perfis de teste: Admin e Motorista

Toda conta nova entra como **Motorista** com status **Aguardando liberação**: ninguém ganha acesso
sem aprovação. O primeiro Admin é promovido por SQL; os demais, pelo próprio app.

**1. Criar as contas.** Escolha um jeito:

- **Google:** entre no app com cada conta (o e-mail precisa estar em *Test users*, seção 4.1).
- **E-mail e senha** (mais rápido para testar vários perfis): no Supabase, **Authentication →
  Users → Add user → Create new user**, marque *Auto Confirm User*, e ponha
  `EXPO_PUBLIC_LOGIN_EMAIL_HABILITADO=true` no `.env` (reinicie com `npm start -- --clear`).

**2. Promover o primeiro Admin** no **SQL Editor** do Supabase. O SQL Editor pode fazer isso; pelo
app, ninguém altera o próprio perfil.

```sql
update public.usuario
set perfil_id = (select id from public.perfil where nome = 'Admin'),
    status = 'Ativo'
where email = 'admin@exemplo.com';
```

**3. Liberar o Motorista pelo app:** entre como Admin → **Conta → Usuários** → toque na
conta → **Aprovar**. A conta já nasce como Motorista; para testar outro perfil, escolha o perfil e
toque **Salvar perfil**.

**4. Conferir o RBAC:** o Admin abre no **Início** e vê Caixa, Frota e Relatórios — as viagens ficam
no hub **Frota**, porque com a aba Viagens ele passaria de cinco abas. O Motorista abre em
**Viagens** e não vê nenhuma área financeira. O banco aplica a mesma regra pelo RLS, então nem uma
chamada direta à API devolve dado financeiro ao Motorista.

---

## 8. Testes, lint e typecheck

```bash
npm test                     # Jest: app + migrations (PGlite)
npm test -- supabase/tests   # só as migrations, RLS e RPCs
npm run lint                 # ESLint (config do Expo)
npm run typecheck            # TypeScript sem emitir arquivos
```

Todo PR precisa passar nos três; o CI do GitHub roda os três em cada PR.

**Rota nova e o typecheck.** O projeto usa *typed routes* do expo-router: todo `href` (`router.push('/rotas')`)
é conferido contra as rotas que existem em `app/`. Essa lista mora em `.expo/types/router.d.ts`, que é
**gerado** pelo `npx expo start` (ou `npm start`) e fica fora do Git. Depois de criar uma rota ou de puxar
uma branch que criou, rode `npm start` uma vez (pode fechar assim que o Metro subir) antes do
`npm run typecheck`; sem isso, o typecheck acusa `Type '"/rotas"' is not assignable to type ...` numa rota
que existe.

---

## 9. Problemas comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| "Não foi possível entrar. Tente novamente." | O app mostra essa mesma mensagem genérica tanto para `DEVELOPER_ERROR` do Google (SHA-1/package do client Android não batem, ou `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` não é o client **Web**) quanto para o Supabase recusando o token — **não dá pra saber qual é só olhando a tela** | Confira nesta ordem: (1) seção 4 — client Android com SHA-1 correto e client Web certo no `.env`; (2) Supabase → provider Google ativo e com o Client ID Web em **Client IDs**. Mudanças no Google Cloud podem levar alguns minutos para valer |
| "Google Play Services indisponível neste dispositivo." | Emulador sem Play Store | Crie o AVD com imagem *Google Play* (seção 2.3) |
| App fecha na abertura citando `EXPO_PUBLIC_...` | `.env` ausente ou incompleto | Seção 5; depois reinicie com `npm start -- --clear` |
| `adb: command not found` / `emulator` não encontrado | SDK fora do PATH | Seção 2.2, e abra um terminal novo |
| `SDK location not found` no Gradle | `ANDROID_HOME` não definido | Seção 2.2 |
| Erro de acesso bloqueado na tela do Google | E-mail não está em *Test users* | Seção 4.1 |
| Mudou `.env` e nada aconteceu | Metro guardou o valor antigo em cache | `npm start -- --clear` |
| Tela **Aguardando liberação** depois do login | Conta nova, ainda não aprovada | Seção 7 |
| No Expo Go, a tela de Login não tem o botão do Google | Esperado: o Expo Go não tem o código nativo do login com Google | Entre com e-mail e senha, ou use o app de desenvolvimento ([Rodar no celular](#rodar-no-celular)) |
| O Expo Go diz que o projeto usa um SDK incompatível | O Expo Go do celular é de outra versão do SDK | Atualize o Expo Go pela loja; o projeto está no SDK 58 |
| O workflow Release APK falha no passo **Build no EAS** com erro de login | Secret `EXPO_TOKEN` ausente ou expirado | Gere outro token no expo.dev e atualize o secret ([Como sai uma versão nova](#como-sai-uma-versão-nova)) |
| O workflow Release APK falha no passo **versao** | Tag fora do formato `vX.Y.Z` | Apague a tag (`git push origin :refs/tags/NOME` e `git tag -d NOME`) e crie outra no formato certo |
| O APK de release fecha logo ao abrir | Falta variável no ambiente `preview` do EAS: o app valida `EXPO_PUBLIC_*` na abertura e para se alguma estiver ausente | `npx eas-cli@latest env:list --environment preview`, cadastre a que faltar ([APK de release](#apk-de-release)) e gere o APK de novo |
| O app no celular não acha o Metro | Celular em outra rede, ou firewall do Windows bloqueando a porta 8081 | Mesma rede Wi-Fi; libere o Node.js no firewall (rede privada). Com cabo: `adb reverse tcp:8081 tcp:8081` |
| App fecha ao abrir uma tela depois de um `git pull` | Entrou uma biblioteca nativa nova e o app instalado é o antigo | `npm install` e `npx expo run:android` de novo |
| Ícone ou splash continuam os antigos | A pasta `android/` é anterior à mudança no `app.config.ts` | `npx expo prebuild --platform android` e `npx expo run:android`. Se o launcher ainda mostrar o ícone antigo, é cache: `adb uninstall com.eixocerto.app` e rode de novo |
| `Type '"/rotas"' is not assignable to type ...` no `npm run typecheck` | `.expo/types/router.d.ts` desatualizado: ele é gerado pelo `expo start` e não conhece a rota nova | `npm start` uma vez, até o Metro subir, e rode o typecheck de novo (seção 8) |
| `Error while reading cache, falling back to a full crawl` | Cache do Metro ilegível (comum depois do `prebuild`) | Só um aviso: o Metro refaz o cache. Se repetir sempre, `npx expo start --clear` |

---

## 10. Fluxo de trabalho: Git + Linear

As tarefas ficam no Linear (workspace **Eixo App**, time **EIX**). Cada US é uma issue-mãe com
sub-issues por task. A integração GitHub ↔ Linear liga commits e PRs às issues automaticamente.

### Branch

Uma branch por issue, com o nome escrito no rodapé da issue no Linear (campo **Branch**):

```bash
git checkout main && git pull origin main
git checkout -b feat/eix-64-design-conta-usuarios
```

A `main` é protegida por um ruleset do GitHub: **nada de commit direto** nem `push --force`; tudo
entra por PR com **1 aprovação** de outro dev e merge por **Squash and merge**.

Para instalar dependência, use o npm 10, o mesmo do CI: `npx -y npm@10 install <pacote>`. O npm 11
reescreve o `package-lock.json` de um jeito que quebra o `npm ci` do CI.

### Commits

[Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/) com o ID da issue no rodapé:

```
feat(auth): cria tela de Login com botão Continuar com Google

Botão fica em loading durante a autenticação e cada falha mostra a mensagem do spec.

Closes EIX-21
```

| Tipo | Quando |
|---|---|
| `feat` | Funcionalidade nova |
| `fix` | Correção de bug |
| `refactor` | Mudança de código sem mudar comportamento |
| `test` | Só testes |
| `docs` | Só documentação |
| `build` / `chore` | Dependências, configuração, manutenção |

- `Refs: EIX-NN` → só vincula o commit à issue.
- `Closes EIX-NN` → move a issue para **Done** quando o PR entra na `main`.
- Um commit por task, com os testes da task no mesmo commit.

### Segredos

O repositório é público e o app só carrega chaves públicas por design: a `anon`, que o RLS protege.
Antes de abrir um PR que mexa em configuração, confira que nenhum segredo entrou:

```bash
# valor de chave no que está versionado hoje
git grep -n -I -E "eyJhbGciOiJ[A-Za-z0-9_-]{20,}|sb_secre[t]_[A-Za-z0-9_-]{10,}|AIza[0-9A-Za-z_-]{35}|SERVICE_ROLE_KE[Y]" -- . ':!package-lock.json'

# e em qualquer commit do histórico
git log --all --oneline -E -G "eyJhbGciOiJ[A-Za-z0-9_-]{20,}|sb_secre[t]_[A-Za-z0-9_-]{10,}|AIza[0-9A-Za-z_-]{35}"
```

Os padrões pegam JWT de qualquer algoritmo (a `service_role` antiga), a chave secreta nova do
Supabase (`sb_secret_…`) e chave de API do Google. Os colchetes em `secre[t]` e `KE[Y]` não mudam o
que o padrão procura; eles só impedem que o próprio README case com ele. Os dois comandos não devem
devolver nada. O `.env` está no `.gitignore` e o único arquivo de ambiente
versionado é o `.env.example`, com valores vazios ou de exemplo.

### Pull Request

- Título no mesmo padrão do commit principal; na descrição, o que muda, a US e `Closes EIX-NN`.
- Print ou vídeo quando houver mudança de UI.
- Dependência nativa nova (biblioteca com código Android ou plugin no `app.config.ts`): avise
  "⚠️ Exige build novo do app de desenvolvimento" na descrição ([Rodar no celular](#rodar-no-celular)).
- Precisa passar em `npm test`, `npm run lint` e `npm run typecheck`.
- PR que cria tabela sem RLS, ou muda schema sem a migration local correspondente, não é aprovado.
