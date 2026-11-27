# WealthFlow

WealthFlow é um aplicativo mobile de gestão financeira pessoal com onboarding guiado, painel de metas com juros compostos, lançamentos, contas recorrentes, consultas de mercado e builds nativos diretos no GitHub Actions.

O APK Android e o IPA iOS são gerados nos runners do GitHub e publicados como artefatos e Release.

## Visão geral

O fluxo do aplicativo possui quatro áreas principais:

- **Onboarding**: coleta de renda, meta, aporte mensal e assinaturas.
- **Compromisso de poupança**: etapa obrigatória de leitura e confirmação antes do acesso ao painel.
- **Painel**: saldo livre, salário mensal, projeção da meta, gráficos e próximos vencimentos.
- **Mercado**: consultas online de juros, índices, criptomoedas, Ibovespa e ações.

Os dados ficam no SQLite local e são sincronizados com a conta quando `EXPO_PUBLIC_API_URL` está configurada. A tela de mercado consulta fontes públicas por HTTPS e não registra ordens nem movimentações.

## Funcionalidades

### Onboarding e compromisso

O onboarding coleta nome, salário líquido, rendas extras, meta, valor alvo, prazo, aporte mensal e assinaturas. Antes da ativação, o usuário lê o compromisso de poupança e confirma a reserva mensal planejada. A confirmação fica persistida no perfil.

Contas já existentes recebem a mesma etapa de leitura no primeiro acesso após a atualização. O registro é gravado na coluna `savings_commitment_accepted` do perfil.

### Painel

O painel apresenta saldo livre no mês, salário mensal, receitas, despesas, contas em aberto, cartão da meta, simulador de cortes, gastos por categoria, curva de patrimônio e próximos vencimentos.

As projeções usam juros compostos com taxa anual efetiva configurável, convertida para a taxa mensal equivalente. O aporte necessário é arredondado para cima na casa dos centavos para que o valor futuro atinja o alvo no prazo informado.

### Mercado

A aba Mercado exibe três grupos de dados:

| Grupo | Fontes | Dados |
| --- | --- | --- |
| Juros e índices | Banco Central do Brasil (SGS 432, 12 e 433) | Selic meta, CDI diário e IPCA mensal |
| Criptomoedas | CoinGecko | Preço em BRL e variação de 24 horas de BTC, ETH e SOL |
| Bolsa e ações | Yahoo Finance | Ibovespa, PETR4, VALE3 e ITUB4 com variação diária |

Cada grupo trata os estados de carregamento, erro, vazio e conteúdo. A falha de uma fonte não impede a exibição das demais. O botão de atualização recarrega todos os grupos. Nenhum valor de mercado é fixo no código.

### Persistência

O banco SQLite possui quatro tabelas: `profile`, `goals`, `transactions` e `recurring_items`. A baixa de uma conta recorrente usa transação atômica: o lançamento é gravado e o vencimento é avançado no mesmo bloco, evitando duplicidade.

### Conta

Com `EXPO_PUBLIC_API_URL` definida, o aplicativo exige e-mail e senha. O token fica no SecureStore e o snapshot financeiro é enviado automaticamente. Ao reinstalar o app, entrar com a mesma conta restaura metas, lançamentos e contas recorrentes.

### Identidade visual

A paleta é única e aplicada por variáveis de tema em `global.css`, `tailwind.config.js` e `src/theme/palette.ts`.

| Função | Variável | Cor |
| --- | --- | --- |
| Fundo principal | `background` | `#000000` |
| Ação principal, entradas e saldo | `primary` | `#00FA9A` |
| Gráficos, links e detalhes | `accent` | `#7FFFD4` |
| Cartões e superfícies | `card` | `#0D0D0D` |
| Superfície elevada | `raised` | `#141414` |
| Bordas | `line` | `#1F1F1F` |
| Texto principal | `text` | `#F5F5F5` |
| Texto secundário | `secondary` | `#8A8A8A` |
| Erros, alertas e despesas | `destructive` | `#FF5C7A` |
| Texto sobre verde ou aquamarine | `onAccent` | `#000000` |

O cartão de saldo usa degradê de `#00FA9A` para `#7FFFD4`. Textos e ícones sobre esse degradê são pretos. Cada tela mantém no máximo uma ação principal com preenchimento verde.

## Requisitos

### Desenvolvimento

- Node.js 24 e npm 11
- Expo CLI (disponível por `npx`)

### Builds locais

- Android: JDK 17, Android SDK e Gradle
- iOS: macOS com Xcode, Command Line Tools e CocoaPods

## Instalação

```bash
npm install
npm run assets
npm start
```

O comando `npm run assets` gera ícones, adaptive icon, splash e favicon em `assets/`.

## Conta e VPS

Cadastre no GitHub em **Settings → Secrets and variables → Actions**:

| Nome | Tipo | Valor |
| --- | --- | --- |
| `EXPO_PUBLIC_API_URL` | Variable | `https://api.seudominio.com` |
| `VPS_HOST` | Variable | host ou IP da VPS |
| `VPS_USER` | Variable | usuário SSH |
| `VPS_PORT` | Variable | porta SSH, normalmente `22` |
| `API_DOMAIN` | Variable | domínio da API |
| `LE_EMAIL` | Variable | e-mail para o certificado TLS |
| `VPS_SSH_PASSWORD` | Secret | senha SSH da VPS |

A API usa Node 24 e SQLite nativo. O script `scripts/setup-vps.sh` instala o serviço, o nginx e o certificado TLS. O workflow `.github/workflows/deploy-api.yml` publica a API em pushes que alteram `server/` ou por execução manual.

## Comandos

| Comando | Finalidade |
| --- | --- |
| `npm start` | Inicia o bundler Metro |
| `npm run android` | Abre o aplicativo no Android |
| `npm run ios` | Abre o aplicativo no iOS |
| `npm run assets` | Regera os assets PNG nativos |
| `npm run typecheck` | Valida TypeScript em modo estrito |
| `npm run lint` | Valida o código com ESLint |
| `npm test` | Executa os testes unitários do motor financeiro |

Bateria completa antes de publicar:

```bash
npm run typecheck && npm run lint && npm test && npx expo install --check
```

## Estrutura

```text
App.tsx                       Providers nativos
app.json                      Configuração Expo
global.css                    Variáveis de tema
tailwind.config.js            Tokens do NativeWind
.github/workflows/build.yml       Builds Android, iOS e Release
.github/workflows/deploy-api.yml  Deploy da API na VPS
scripts/generate-assets.mjs       Geração de assets PNG
scripts/setup-vps.sh              Instalação da API na VPS
server/                           API de conta e sincronização
src/
  components/                 UI, gráficos, metas e barra de abas
  constants/                  Categorias e assinaturas
  hooks/                      Estados de consulta de mercado
  lib/                        Motor financeiro, datas, moeda e mercado
  navigation/                 Stack raiz, abas e tipos
  screens/                    Onboarding, painel, mercado, contas e perfil
  storage/                    Schema e repositório SQLite
  store/                      Provedor de finanças e ponte de tema
  theme/                      Paleta e hooks de tema
  types/                      Tipos de domínio
```

As pastas `android/`, `ios/` e `build/` são geradas por `expo prebuild` e não são versionadas.

## Pipeline de build

O workflow `.github/workflows/build.yml` é executado a cada push na branch `main` e por execução manual. Ele possui três jobs.

### Android

Executa em `ubuntu-latest`:

1. Checkout, Node 24, JDK 17 Temurin e `EXPO_PUBLIC_API_URL` do repositório. O Android SDK já está instalado no runner.
2. `npm ci` e validações de TypeScript, ESLint e testes.
3. `npx expo prebuild --platform android --clean`.
4. `./gradlew assembleRelease --no-daemon`.
5. Cópia do APK para `WealthFlow.apk` e geração de `WealthFlow.apk.sha256`.
6. Upload do artefato `WealthFlow-android-apk`.

### iOS

Executa em `macos-latest`:

1. Checkout, Node 24 e `EXPO_PUBLIC_API_URL` do repositório.
2. `npm ci` e validações de TypeScript, ESLint e testes.
3. `npx expo prebuild --platform ios --clean`.
4. `pod install --repo-update` em `ios/`.
5. `xcodebuild` com `-sdk iphoneos` e assinatura desabilitada.
6. Empacotamento do `.app` em `Payload/` e compactação como `WealthFlow.ipa`.
7. Geração de `WealthFlow.ipa.sha256` e upload do artefato `WealthFlow-ios-unsigned-ipa`.

O IPA gerado não possui assinatura de distribuição da Apple. Para instalar em um dispositivo, re-assine com um Apple ID usando Sideloadly, AltStore, Xcode ou ferramenta equivalente. O APK release não exige assinatura adicional.

### Release

O job `release` depende dos dois builds e é executado após ambos concluírem. Ele baixa os artefatos, gera `SHA256SUMS.txt` e publica a Release `v1.0.0`, versão obtida de `package.json`.

Em pushes seguintes, a mesma Release é atualizada com `--clobber`, substituindo os binários anteriores. A Release fica disponível em:

```text
https://github.com/SysArchX/WealthFlow/releases
```

Os artefatos também permanecem disponíveis em Actions, com retenção de 90 dias. Todos os uploads usam `if-no-files-found: error`.

### Deploy da API

O workflow `.github/workflows/deploy-api.yml` envia `server/` para a VPS e executa `scripts/setup-vps.sh`. Ele roda em pushes que alteram a API e por execução manual, desde que `VPS_HOST` e `VPS_SSH_PASSWORD` estejam cadastrados.

## Build local

Android:

```bash
npm ci
npx expo prebuild --platform android --clean
cd android
chmod +x gradlew
./gradlew assembleRelease --no-daemon
```

O APK fica em `android/app/build/outputs/apk/release/`.

iOS (somente macOS):

```bash
npm ci
npx expo prebuild --platform ios --clean
cd ios && pod install --repo-update && cd ..
xcodebuild -workspace ios/WealthFlow.xcworkspace -scheme WealthFlow \
  -configuration Release -sdk iphoneos -derivedDataPath build/ios \
  CODE_SIGN_IDENTITY="" CODE_SIGNING_REQUIRED=NO CODE_SIGNING_ALLOWED=NO build
mkdir -p Payload
cp -R build/ios/Build/Products/Release-iphoneos/WealthFlow.app Payload/
zip -qry WealthFlow.ipa Payload
```

## Solução de problemas

- **`./gradlew: Permission denied`**: execute `chmod +x android/gradlew`. O workflow já faz isso.
- **`pod install` com specs desatualizados**: use `pod install --repo-update`.
- **Falha de `xcodebuild` em assinatura**: confirme as três variáveis de assinatura vazias ou com valor `NO`.
- **Artefato ausente no GitHub**: verifique se os jobs terminaram com sucesso. O upload falha quando o binário não existe.
- **Aba Mercado sem dados**: verifique a conexão com a internet e use o botão de atualização. Provedores públicos podem aplicar limite de requisições.
- **Login não aparece**: configure `EXPO_PUBLIC_API_URL` e gere um novo build.
- **Assets ausentes**: execute `npm run assets` antes do primeiro build.
