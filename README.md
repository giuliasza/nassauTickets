# nassauTickets

Sistema de Controle de Atendimento para um Laboratório de Análises Clínicas.

## Descrição
O **nassauTickets** é um Sistema de Controle de Atendimento desenvolvido para um Laboratório de Análises Clínicas.
O sistema deve substituir uma fila de atendimento desorganizada por um sistema de senhas, permitindo que o cliente retire a senha, aguarde e seja chamado, seguindo o fluxo sem gerar conflito na gestão.

## Problema
Em um laboratório de análises clínicas, a ausência de um sistema de controle de atendimento pode dificultar a organização das filas e da ordem de chamada dos clientes. O controle manual também pode aumentar o tempo de espera, gerar confusão entre os diferentes tipos de atendimento e dificultar o acompanhamento dos atendimentos pelos funcionários e clientes.

## Objetivo
O **nassauTickets** busca solucionar esse problema por meio do gerenciamento de senhas, filas e chamadas, tornando o processo de atendimento mais organizado e eficiente. Visando:
-> Gerir a emissão, fila, chamada e atendimento de senhas;
-> Organizar o fluxo de atendimento dos clientes;
-> Facilitar o controle e acompanhamento das filas;
-> Trabalhar com três tipos de senhas:
- Prioritária;
- Geral;
- Retirada com exames;
-> Seguir regras específicas de prioridade e fluxos de estado;
-> Consolidar conhecimentos em desenvolvimento Web, integração de sistemas e banco de dados;
-> Aplicar práticas de trabalho em equipe e versionamento utilizando Git/GitHub;
-> Aprender a seguir regras e padrões para adptação ao mercado de trabalho;

## Tecnologias Utilizadas
* **Frontend:** React
* **Backend:** Node.js 22 com Express
* **Base de Dados:** MySQL 8.0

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
