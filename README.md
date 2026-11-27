# WealthFlow

App mobile nativo de gestão financeira pessoal, com onboarding guiado, dashboard de metas com juros compostos, lançamentos, contas recorrentes e builds nativos diretos no GitHub Actions — **sem EAS, sem conta Expo e sem token**.

## Stack

- React Native 0.86 + Expo SDK 57 (Managed Workflow com `expo prebuild` para builds nativos) + TypeScript 6
- React Navigation 7 (Native Stack + Bottom Tabs customizado com FAB central)
- NativeWind 4 + Tailwind 3, tema claro/escuro com tokens persistidos
- `expo-sqlite` para persistência local, `expo-haptics` para feedback tátil
- `react-native-gifted-charts` para gráficos nativos, `lucide-react-native` para ícones
- GitHub Actions: `ubuntu-latest` para `.apk`, `macos-latest` para `.ipa` unsigned

## Requisitos

### Para desenvolver

- Node.js 24 e npm 11
- Expo CLI (via `npx`)

### Para reproduzir os builds localmente

- Android: JDK 17, Android SDK e Gradle (o `expo prebuild` gera o wrapper)
- iOS: macOS com Xcode, Command Line Tools e CocoaPods

Não é necessário `eas-cli`, login na Expo ou `EXPO_TOKEN`.

## Começando

```bash
npm install
npm run assets        # gera ícones e splash PNG nativos em assets/
npm start             # inicia o Metro (use --android ou --ios)
```

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm start` | Inicia o bundler Metro |
| `npm run android` / `npm run ios` | Abre o app no emulador/simulador |
| `npm run assets` | Regera ícones, adaptive icon, splash e favicon |
| `npm run typecheck` | Valida TypeScript em modo estrito |
| `npm run lint` | Valida o código com ESLint |
| `npm test` | Executa os testes unitários do motor financeiro |

Antes de publicar, rode a bateria local:

```bash
npm run typecheck && npm run lint && npm test && npx expo install --check
```

## Estrutura

```
App.tsx                      Providers nativos (gestos, safe area, finanças, tema)
app.json                     Configuração Expo (sem projectId, sem EAS)
.github/workflows/build.yml  Builds diretos Android + iOS
scripts/generate-assets.mjs  Geração de assets PNG
src/
  components/                UI, gráficos e TabBar customizada
  constants/                 Categorias e catálogo de assinaturas
  lib/                       Motor financeiro (money, compound, dates, recurring)
  navigation/                Root stack, tabs e tipos de navegação
  screens/                   Onboarding, Dashboard, Lançamentos, Contas, Perfil
  storage/                   Repositório SQLite (schema + CRUD + baixa atômica)
  store/                     FinanceProvider e ponte de tema
  theme/                     Paleta e hooks de tema
  types/                     Tipos de domínio
```

As pastas `android/` e `ios/` são geradas pelo `expo prebuild` durante o build e não precisam ser commitadas.

### Persistência e regras financeiras

O banco SQLite possui quatro tabelas: `profile`, `goals`, `transactions` e `recurring_items`. A baixa de uma conta recorrente usa transação atômica: grava o lançamento e avança o vencimento no mesmo bloco, evitando duplicidade.

O motor de metas usa juros compostos com taxa anual efetiva de 10% convertida para taxa mensal equivalente. O aporte necessário é arredondado **para cima** na casa dos centavos, garantindo que o valor futuro realmente atinja o alvo no prazo informado. Todos os valores são exibidos no formato brasileiro `R$ 0.000,00`.

## Pipeline de build direto

O workflow `.github/workflows/build.yml` é disparado em **todo push na branch `main`** e também por `workflow_dispatch` (execução manual). Ele roda dois jobs em paralelo, sem nenhuma etapa de nuvem:

### Job Android — `ubuntu-latest`

1. Checkout, Node 24 e JDK 17 (Temurin); o Android SDK já vem instalado no runner `ubuntu-latest`
2. `npm ci`
3. Validação: `npm run typecheck`, `npm run lint`, `npm test`
4. `npx expo prebuild --platform android --clean`
5. `./gradlew assembleRelease --no-daemon`
6. Copia o APK encontrado em `android/app/build/outputs/apk/release/` para `WealthFlow.apk`
7. Gera `WealthFlow.apk.sha256` e publica o artefato `WealthFlow-android-apk`

### Job iOS — `macos-latest`

1. Checkout e Node 24
2. `npm ci`
3. Validação: `npm run typecheck`, `npm run lint`, `npm test`
4. `npx expo prebuild --platform ios --clean`
5. `pod install --repo-update` dentro de `ios/`
6. `xcodebuild` com `-sdk iphoneos` e assinatura desabilitada:

   ```bash
   CODE_SIGN_IDENTITY="" CODE_SIGNING_REQUIRED=NO CODE_SIGNING_ALLOWED=NO
   ```

7. Copia o `WealthFlow.app` gerado para `Payload/`, compacta como `WealthFlow.ipa`
8. Gera `WealthFlow.ipa.sha256` e publica o artefato `WealthFlow-ios-unsigned-ipa`

### Artefatos

Os dois artefatos ficam disponíveis na aba **Actions → execução do workflow → Artifacts**, com retenção de 90 dias. Cada pacote inclui o binário e seu `.sha256` para conferência de integridade:

```
WealthFlow.apk
WealthFlow.apk.sha256
WealthFlow.ipa
WealthFlow.ipa.sha256
```

O workflow não cria Releases automaticamente. Para publicar, baixe os artefatos e anexe-os a uma Release manualmente com `gh release create v1.0.0 WealthFlow.apk WealthFlow.ipa` (ou pelo GitHub Web).

### Sobre o `.ipa` unsigned

O IPA gerado **não possui assinatura de distribuição da Apple**. Não é possível instalá-lo diretamente pela App Store nem por TestFlight. Para usar em dispositivo, re-assine com seu próprio Apple ID usando Sideloadly, AltStore, Xcode (janela Devices) ou ferramenta similar. O `.apk` release não precisa de assinatura adicional.

## Reproduzindo localmente

Android:

```bash
npm ci
npx expo prebuild --platform android --clean
cd android
chmod +x gradlew
./gradlew assembleRelease --no-daemon
# APK em: android/app/build/outputs/apk/release/
```

iOS (somente macOS):

```bash
npm ci
npx expo prebuild --platform ios --clean
cd ios && pod install --repo-update && cd ..
xcodebuild -workspace ios/WealthFlow.xcworkspace -scheme WealthFlow \
  -configuration Release -sdk iphoneos -derivedDataPath build/ios \
  CODE_SIGN_IDENTITY="" CODE_SIGNING_REQUIRED=NO CODE_SIGNING_ALLOWED=NO build
# APP em: build/ios/Build/Products/Release-iphoneos/WealthFlow.app
mkdir -p Payload && cp -R build/ios/Build/Products/Release-iphoneos/WealthFlow.app Payload/
zip -qry WealthFlow.ipa Payload
```

## Solução de problemas

- **`./gradlew: Permission denied`** — execute `chmod +x android/gradlew` (o workflow já faz isso).
- **`pod install` com specs desatualizados** — o workflow usa `--repo-update`; localmente, faça o mesmo.
- **`xcodebuild` falha em `CODE_SIGNING`** — confirme que as três variáveis de assinatura estão vazias/NO; o projeto gerado não usa assinatura automática.
- **Artefato não encontrado no GitHub** — verifique se o job terminou com sucesso; o upload usa `if-no-files-found: error` e falha alto se o binário não existir.
- **Assets ausentes** — execute `npm run assets` antes do primeiro build.
