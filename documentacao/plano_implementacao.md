# Plano de Implementação SpeedTestGaming

Objetivo: Criar uma aplicação multiplataforma (Windows, Linux, Mobile, Web) de Teste de Velocidade de Internet com foco em Gamers (Ping, FPS, Latência, Info do Roteador).

## Revisão do Usuário
> [!IMPORTANT]
> A Varredura de Rede (Info do Roteador/Dispositivos) é restrita em navegadores Web padrão. Este recurso estará totalmente disponível apenas nas versões Desktop (Electron) e Mobile (React Native). A versão Web terá capacidades limitadas (Apenas Speed Test e Ping).

## Mudanças Propostas

### Estrutura do Projeto (Monorepo)
- **Ferramentas**: Turborepo + pnpm
- **Arquivos Raiz**: `turbo.json`, `pnpm-workspace.yaml`, `package.json`

### Pacotes Compartilhados (`packages/`)
#### `packages/core`
- Lógica para medição de velocidade Download/Upload.
- Lógica para varredura de IP (Compatível com Node.js/Nativo).

#### `packages/ui`
- Componentes de UI estilo Gamer (Gauges, Gráficos).
- Paleta de cores Dark/Gaming (Neon/Cyberpunk).

### Aplicações (`apps/`)

#### `apps/web` (Next.js)
- **Stack**: Next.js 14, Tailwind CSS, Framer Motion.
- Dashboard Principal (Speed + Ping).
- Integração via Bridge com Electron quando disponível.

#### `apps/desktop` (Electron)
- **Stack**: Electron, React.
- Processo principal com acesso nativo à rede (Ping Sweep).
- Preload script para expor APIs seguras para a UI.

#### `apps/mobile` (Expo)
- **Stack**: React Native, Expo.
- Dashboard Mobile adaptado.

## Plano de Verificação

### Testes Automatizados
- Executar `pnpm build` para verificar se todos os apps compilam.

### Verificação Manual
1. **Web**: Executar `pnpm dev` -> Abrir localhost -> Executar Speed Test.
2. **Desktop**: Executar `electron .` -> Verificar se "Info do Roteador" exibe IPs da rede local.
3. **Mobile**: Verificar carregamento da UI via Expo.
