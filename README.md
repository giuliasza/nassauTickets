# nassauTickets

Sistema de Controle de Atendimento para um Laboratório de Análises Clínicas.

## Descrição

O **nassauTickets** controla a emissão, a fila, a chamada e o atendimento de senhas de um laboratório de análises clínicas. O cliente retira a senha anonimamente em um Totem e acompanha as chamadas em um Painel. O atendente chama as senhas e realiza o atendimento no guichê. O Gestor acessa cadastros e relatórios.

## Objetivo

Controlar a emissão, a fila, a chamada e o atendimento de senhas do laboratório, respeitando as regras de prioridade e oferecendo relatórios e auditoria dos atendimentos.

O projeto também consolida conhecimentos de desenvolvimento Web, organização de projetos, Git/GitHub, documentação, React e integração entre as partes de uma aplicação.

## Tecnologias utilizadas

* *Frontend:* React
* *Backend:* Node.js 22 com Express
* *Base de Dados:* MongoDB (com Mongoose)
* *Autenticação e Validação:* JWT (jsonwebtoken), bcryptjs, validator e cors

### Justificativa técnica da escolha do backend e banco de dados

O backend usa **Node.js com Express** porque:

- Utiliza JavaScript, a mesma linguagem do frontend em React;
- O Express facilita a criação da API REST consumida pelo frontend;
- O ecossistema npm oferece bibliotecas para MySQL, autenticação e testes;
- Frontend e backend usam a mesma ferramenta (`npm`), o que simplifica instalação e execução.

Embora a infraestrutura padrão sugerida contemple MySQL 8.0, optou-se pelo *MongoDB* com *Mongoose* pelas seguintes vantagens para este domínio:
1. *Concorrência na fila de chamadas:* operações atômicas como findOneAndUpdate garantem que dois atendentes chamando a próxima senha simultaneamente não recebam o mesmo ticket.
2. *Auditoria e máquina de estados:* cada senha armazena diretamente seu histórico de transições (statusHistory) e timestamps (firstCalledAt, secondCalledAt, serviceStartedAt, serviceFinishedAt) no próprio documento.
3. *Agilidade com Node.js:* integração nativa com JSON entre backend e frontend React.

## Arquitetura e visão geral do sistema

O sistema tem frontend e backend separados, que se comunicam por API REST em formato JSON. O backend acessa o banco de dados MySQL.

```
Frontend (React) ──HTTP/JSON──► Backend (Node.js + Express) ──► MySQL 8.0
```

O sistema trabalha com três agentes:

| Agente | Papel |
|---|---|
| **AS — Agente Sistema** | Executa as ações do sistema, comunica-se com o banco de dados, emite senhas, atualiza o Painel e responde aos comandos dos demais agentes. |
| **AA — Agente Atendente** | Chama o próximo cliente e realiza o atendimento no guichê. |
| **AC — Agente Cliente** | Emite a senha pelo Totem e aguarda a chamada no Painel. |

Um único atendente possui o perfil adicional de **Gestor**, responsável pelos cadastros e relatórios.

Tipos de senha: **SP** (Prioritária), **SG** (Geral) e **SE** (Retirada de Exames), com ciclo de atendimento `[SP] → [SE|SG] → [SP] → [SE|SG]`. As senhas seguem o formato `YYMMDD-PPSQ`. O expediente é das 7h às 17h.

### Documentação

Os artefatos ficam em `docs/`:

| Pasta | Conteúdo |
|---|---|
| [`docs/requirements/`](docs/requirements/) | Requisitos funcionais, não funcionais, regras de negócio e casos de uso. |
| [`docs/mer/`](docs/mer/) | Modelo Entidade-Relacionamento. |
| [`docs/models/uml/`](docs/models/uml/) | Diagramas UML. |
| [`docs/mockups/`](docs/mockups/) | Mockups das telas. |
| [`docs/branding/`](docs/branding/) | Identidade visual. |

## Configuração necessária

Antes de iniciar, certifique-se de que tem instalado na sua máquina:
* Node.js (LTS 22+)
* MongoDB (local ou MongoDB Atlas)

Crie um arquivo backend/.env com as seguintes variáveis:
env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/nassau_tickets
JWT_SECRET=sua_chave_secreta
JWT_EXPIRES_IN=8h
IGNORE_BUSINESS_HOURS=false

## Instruções de instalação

```bash
git clone https://github.com/<usuario>/nassauTickets.git
cd nassauTickets

cd backend
npm install

cd ../frontend
npm install
```

## Instruções de execução

Em terminais separados:

```bash
# Backend
cd backend
npm start
```

```bash
# Frontend
cd frontend
npm run dev
```

## Principais Rotas do Backend
| Grupo | Rotas | Acesso |
|---|---|---|
| *Auth* | POST /auth/login, GET /auth/me | Público / JWT |
| *Usuários* | GET /users, POST /users, PATCH /users/:id | Gestor |
| *Guichês* | GET /counters, POST /counters, PATCH /counters/:id | JWT / Gestor |
| *Totem (AC)* | POST /tickets | Público (anônimo) |
| *Atendimento (AA)* | GET /tickets/active, POST /tickets/call-next, POST /tickets/:id/recall, POST /tickets/:id/start, POST /tickets/:id/finish, POST /tickets/:id/no-show | JWT |
| *Painel* | GET /panel/latest | Público |
| *Relatórios* | GET /reports/summary, GET /reports/detailed, GET /reports/audit | Gestor |


## Membros

| Nome | Matrícula | Papel |
|---|---|---|
| Maria Giulia Souza Martins | 01822824 | Scrum Master |
| Pedro Ferreira da Rocha Falcão | 01830497 | Documentador |
| Caique Barbosa Pimentel de Andrade | 01799401 | Desenvolvedor Back |
| Gabriel Morais Justino | 01806064 | Desenvolvedor Front |
| Henrique Gomes Gonzaga Diniz | 01796760 | Testador |

## Branches

| Branch | Uso |
| :--- | :--- |
| `main` | Versão estável e integrada do projeto. Recebe o código consolidado da `dev` via Pull Request / merge. |
| `dev` | Branch principal de desenvolvimento e integração. Centraliza as entregas das frentes de código, documentação e testes antes de irem para a `main`. |
| `backend` | Desenvolvimento da API REST, regras de negócio, controle de fila, concorrência e integração com o banco de dados (`backend/`). |
| `frontend` | Desenvolvimento da interface web em React (`frontend/`), incluindo o Totem, Painel de Chamadas com áudio e Terminal do Atendente/Gestor. |
| `docs/documentacao` | Registro e organização de todos os artefatos de documentação do projeto (`docs/`: requisitos, MER, diagramas UML e mockups). |
| `test/qa` | Execução de validações, testes funcionais das regras de negócio e registro de relatórios de qualidade. |

### Fluxo de Integração
1. Cada frente é desenvolvida e versionada em sua respectiva branch de trabalho (`backend`, `frontend`, `docs/documentacao` e `test/qa`).
2. As alterações validadas são integradas continuamente na branch `dev` por meio de Pull Requests.
3. Após a revisão final e validação de todas as regras de negócio, a `dev` é integrada à `main` via merge commit para manter o histórico completo de contribuições da equipe.

## Licença

Projeto licenciado sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
