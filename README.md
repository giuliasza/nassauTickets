# nassauTickets

## Descrição
O **nassauTickets** é um Sistema de Controle de Atendimento desenvolvido para um Laboratório de Análises Clínicas.

## Objetivo
O projeto tem como objetivo principal gerir a emissão, fila, chamada e atendimento de senhas. A aplicação consolida conhecimentos em desenvolvimento Web, integração de sistemas, banco de dados e trabalho de equipe com Git/GitHub. O sistema suporta três tipos de senhas (Prioritária, Geral e de Retirada de Exames) e segue regras de prioridade e fluxos de estado específicos.

## Tecnologias Utilizadas
* **Frontend:** React
* **Backend:** Node.js 22 com Express
* **Base de Dados:** MongoDB (com Mongoose)
* **Autenticação e Validação:** JWT (`jsonwebtoken`), `bcryptjs`, `validator` e `cors`

### Justificativa Técnica da Escolha do MongoDB
Embora a infraestrutura padrão sugerida contemple MySQL 8.0, optou-se pelo **MongoDB** com **Mongoose** pelas seguintes vantagens para este domínio:
1. **Concorrência na fila de chamadas:** operações atômicas como `findOneAndUpdate` garantem que dois atendentes chamando a próxima senha simultaneamente não recebam o mesmo ticket.
2. **Auditoria e máquina de estados:** cada senha armazena diretamente seu histórico de transições (`statusHistory`) e timestamps (`firstCalledAt`, `secondCalledAt`, `serviceStartedAt`, `serviceFinishedAt`) no próprio documento.
3. **Agilidade com Node.js:** integração nativa com JSON entre backend e frontend React.

## Arquitetura e Visão Geral do Sistema
O sistema baseia-se numa arquitetura cliente-servidor (Frontend e Backend separados) e é operado por três agentes principais:
* **Agente Sistema (AS):** Executa as ações do sistema, comunica-se com a base de dados, atualiza o painel e emite senhas.
* **Agente Atendente (AA):** Chama o próximo cliente e realiza o atendimento no guichê. Possui login próprio, e um único atendente possui perfil adicional de **Gestor** para cadastros e relatórios.
* **Agente Cliente (AC):** Interage anonimamente através de um totem para emitir a sua senha e acompanha o painel de chamadas.

## Configuração Necessária
Antes de iniciar, certifique-se de que tem instalado na sua máquina:
* Node.js (LTS 22+)
* MongoDB (local ou MongoDB Atlas)

Crie um arquivo `backend/.env` com as seguintes variáveis:
```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/nassau_tickets
JWT_SECRET=sua_chave_secreta
JWT_EXPIRES_IN=8h
IGNORE_BUSINESS_HOURS=false
```
> **Dica para testes:** defina `IGNORE_BUSINESS_HOURS=true` para emitir e chamar senhas fora do horário de expediente (07h às 17h).

## Instruções de Instalação e Execução

1. Clone o repositório para a sua máquina:
   ```bash
   git clone https://github.com/seu-utilizador/nassauTickets.git
   ```

2. Para executar o Backend:
   ```bash
   cd backend
   npm install
   npm run seed   # cria Gestor, Atendente e Guichês iniciais
   npm run dev    # ou npm start
   ```
   Credenciais iniciais criadas pelo seed:
   * **Gestor:** `gestor@nassautickets.com` / `123456`
   * **Atendente:** `atendente@nassautickets.com` / `123456`

3. Para executar o Frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Principais Rotas do Backend
| Grupo | Rotas | Acesso |
|---|---|---|
| **Auth** | `POST /auth/login`, `GET /auth/me` | Público / JWT |
| **Usuários** | `GET /users`, `POST /users`, `PATCH /users/:id` | Gestor |
| **Guichês** | `GET /counters`, `POST /counters`, `PATCH /counters/:id` | JWT / Gestor |
| **Totem (AC)** | `POST /tickets` | Público (anônimo) |
| **Atendimento (AA)** | `GET /tickets/active`, `POST /tickets/call-next`, `POST /tickets/:id/recall`, `POST /tickets/:id/start`, `POST /tickets/:id/finish`, `POST /tickets/:id/no-show` | JWT |
| **Painel** | `GET /panel/latest` | Público |
| **Relatórios** | `GET /reports/summary`, `GET /reports/detailed`, `GET /reports/audit` | Gestor |

## Branches
* `main`: versão estável para entrega.
* `dev`: branch principal de desenvolvimento e integração.

## Membros

* | Nome | Matrícula | Papel |
* | Maria Giulia Souza Martins | 01822824 | Scrum Master |
* | Pedro Ferreira da Rocha Falcão | 01830497 | Documentador |
* | Caique Barbosa Pimentel de Andrade | 01799401 | Desenvolvedor |
* | Gabriel Morais Justino | 01806064 | Desenvolvedor |
* | Henrique Gomes Gonzaga Diniz | 01796760 | Testador |
* | José Edeilson da Silva Júnior | 01805046 | Testador |
