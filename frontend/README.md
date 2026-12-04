# nassauTickets — Frontend

Interface web do **nassauTickets**, o sistema de controle de atendimento por senhas do Laboratório de Análises Clínicas. Feita com **React 19** e **Vite**, consome a API REST do diretório [`backend/`](../backend).

## Tecnologias

- React 19 (componentes funcionais e hooks)
- React Router 7 (rotas e proteção por perfil)
- Vite (servidor de desenvolvimento e build)
- CSS puro, com tokens do sistema de design (`docs/branding`)
- Web Speech API e Web Audio API (chamada sonora no painel)

## Pré-requisitos

- Node.js 22 LTS ou superior
- Backend do nassauTickets em execução (por padrão em `http://localhost:3000`)

## Instalação e execução

```bash
cd frontend
npm install
npm run dev
```

A aplicação abre em `http://localhost:5173`.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com recarga automática |
| `npm run build` | Gera a versão de produção em `dist/` |
| `npm run preview` | Serve localmente a versão de produção |
| `npm run lint` | Verifica o código com ESLint |

## Configuração

O endereço da API é lido da variável `VITE_API_URL`. Se o backend não estiver em `http://localhost:3000`, copie o arquivo de exemplo e ajuste:

```bash
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:3000
```

## Telas

| Rota | Tela | Acesso |
|---|---|---|
| `/` | Início, com os atalhos para os módulos | Público |
| `/totem` | **Totem**: o cliente escolhe SP, SE ou SG e recebe a senha | Público (anônimo) |
| `/painel` | **Painel de chamadas** em modo escuro para TV 16:9: senha atual, guichê e as 5 últimas chamadas | Público |
| `/login` | Login do atendente/gestor | Público |
| `/atendimento` | **Guichê**: chamar próxima, chamar novamente, iniciar, finalizar e não compareceu | Atendente ou gestor |
| `/gestor/usuarios` | Cadastro, edição e ativação de usuários | Gestor |
| `/gestor/guiches` | Cadastro e ativação de guichês | Gestor |
| `/gestor/relatorios` | Relatórios diário/mensal: resumo, detalhado e auditoria | Gestor |

Credenciais criadas pelo `npm run seed` do backend:

- **Gestor:** `gestor@nassautickets.com` / `123456`
- **Atendente:** `atendente@nassautickets.com` / `123456`

## Como usar

1. **Totem:** abra `/totem` no dispositivo de autoatendimento. O cliente toca no tipo de senha e recebe o número no formato `YYMMDD-PPSQ`.
2. **Painel:** abra `/painel` na TV e clique uma vez em **"Ativar som das chamadas"**. Os navegadores só liberam áudio depois de uma interação do usuário.
3. **Atendimento:** o atendente faz login, escolhe o guichê e clica em **Chamar próxima senha**. O backend aplica a regra `[SP] → [SE|SG] → [SP] → [SE|SG]`. Os botões disponíveis seguem a máquina de estados:
   - `CHAMADA` → Iniciar atendimento / Chamar novamente
   - `CHAMADA_NOVAMENTE` → Iniciar atendimento / Não compareceu
   - `EM_ATENDIMENTO` → Finalizar atendimento
4. **Gestão:** o gestor cadastra usuários e guichês e consulta os relatórios.

## Recursos adicionais (item 12 da especificação)

- **Concorrência:** os botões ficam bloqueados durante cada requisição, para evitar cliques duplicados. A escolha da próxima senha é feita no backend, com trava de fila.
- **Acompanhamento de desempenho:** durante o atendimento, um cronômetro compara o tempo com a meta do tipo de senha (SP 15 min, SE 2 min, SG 5 min). Os relatórios mostram o tempo médio por tipo, a situação em relação à meta e o desempenho por atendente.
- **Áudio na chamada:** sinal sonoro seguido da leitura de prioridade, senha e guichê.
- **Chamar Novamente:** o painel repete o áudio com **"Última chamada"** e destaca a senha.
- **Falhas do backend:** o painel mantém as últimas chamadas na tela, mostra "Servidor Offline" com um aviso de reconexão e continua consultando a API até ela voltar. O atendente não perde a senha em aberto ao recarregar a página (`GET /tickets/active`). Uma sessão expirada (401) leva de volta ao login.

## Estrutura de pastas

```
frontend/
├── public/               # favicon
└── src/
    ├── components/       # componentes reutilizáveis (Layout, FormField, ProtectedRoute...)
    │   └── reports/      # componentes dos relatórios
    ├── context/          # contexto de autenticação (AuthProvider)
    ├── hooks/            # hooks próprios (useAuth, useClock, useLatestCalls)
    ├── pages/            # uma página por rota, com o CSS da página ao lado
    ├── services/         # comunicação com a API REST (fetch) e áudio
    ├── utils/            # constantes e formatação (tipos, status, datas)
    ├── App.jsx           # definição das rotas
    ├── index.css         # tokens do sistema de design e estilos globais
    └── main.jsx          # ponto de entrada
```

## Conceitos de React aplicados

| Conceito | Onde |
|---|---|
| Componentes e props | `TicketOptionCard`, `PreviousCallItem`, `StatCard`, `StatusToggle`, `FormField` |
| Estado (`useState`) e eventos | todas as páginas; por exemplo, a emissão de senha em `TotemPage` |
| `useEffect` | polling do painel (`useLatestCalls`), relógio (`useClock`), carga inicial do atendimento e dos relatórios |
| Renderização condicional | botões por status em `AttendancePage`, aviso de servidor offline em `PanelPage` |
| Renderização de listas | chamadas anteriores, tabelas de usuários, guichês e relatórios |
| Formulários | `LoginPage`, `UsersPage`, `CountersPage`, `ReportFilters` (com validação) |
| Comunicação assíncrona / API REST / JSON | `src/services/*` usando `fetch` com `async/await` |
| Context API | `AuthProvider` + `useAuth` (usuário logado em toda a aplicação) |
| Hooks personalizados | `useAuth`, `useClock`, `useLatestCalls` |

## Acessibilidade

- Contraste WCAG AA nas cores de texto e botões.
- Áreas de toque amplas no totem.
- Navegação por teclado com foco visível.
- `aria-live` no painel e no totem, para leitores de tela anunciarem novas senhas.
- Status nunca indicado só por cor: sempre há um texto junto ("Última chamada", "Acima da meta", "Inativo").
