# SpeedTest Gaming

Este é um aplicativo completo de Teste de Velocidade de Internet projetado para Gamers.
Inclui medição de velocidade de Download/Upload, teste de Ping e verificação de Dispositivos de Rede (Info do Roteador).

## Estrutura (Monorepo)

- **packages/core**: Lógica de negócios compartilhada (Speed Test, Network Scan).
- **packages/ui**: Componentes de UI e lógica compartilhada.
- **apps/web**: Aplicação Web Next.js (Responsiva, Tema Gamer).
- **apps/mobile**: Aplicação Expo React Native (iOS/Android).
- **apps/desktop**: Aplicação Electron (Windows/Linux/Mac) com Varredura de Rede avançada.

## Como Começar

1. Instale as dependências:
   ```bash
   npx pnpm install
   ```
2. Inicie o Modo de Desenvolvimento:
   ```bash
   npx turbo run dev
   ```

## Funcionalidades

- **Tema Gamer**: Modo escuro, detalhes em Neon.
- **Ping/Latência & Jitter**: Medição precisa de ping e variação (Jitter) para verificar estabilidade.
- **Gaming Score**: Classificação da conexão para jogos (S-Tier a D-Tier).
- **Speed Test**: Mede velocidades de Download e Upload.
- **Varredura de Rede**: Detecta IP local e dispositivos (Apenas no Desktop).

## Documentação

Veja a pasta `documentacao/` para relatórios detalhados:
- `relatorio_tarefas.md`: Log de execução das tarefas.
- `plano_implementacao.md`: Plano técnico de implementação.
