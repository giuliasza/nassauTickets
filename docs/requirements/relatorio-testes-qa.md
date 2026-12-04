# Relatório de Validação e Testes de QA — nassauTickets

- **Projeto:** nassauTickets — Sistema de Controle de Atendimento para Laboratório de Análises Clínicas (UNINASSAU)
- **Branch auditada:** `dev`
- **Responsável pelos testes (QA):** Henrique Gomes Gonzaga Diniz (Matrícula: `01796760`)
- **Data da auditoria:** 03/12/2026
- **Parecer Geral de QA:** **APROVADO** — Todas as funcionalidades validadas (CT-01 a CT-10) e conexão com o banco de dados estável.

---

## 1. Auditoria da Estrutura, Governança e Documentação

Verificação completa do repositório em relação à especificação oficial da atividade:

| Item Verificado | Regra Oficial | Situação Encontrada | Status | Ação Recomendada (Scrum Master / Docs) |
|---|---|---|---|---|
| Licença na raiz | Arquivo `LICENSE` (MIT) na raiz | Arquivo nomeado como `.LICENSE` (com ponto inicial) e com placeholder `[year] [fullname]` | **INCONFORME** | Renomear `.LICENSE` para `LICENSE` e preencher ano/nomes |
| `.gitignore` na raiz | Configurado para Node.js (`node_modules/`, `.env`) | Presente na raiz com `node_modules/` e `.env`, porém há linhas duplicadas e `backend/.env` já está rastreado no Git | **ATENÇÃO** | Remover duplicatas do `.gitignore` e executar `git rm --cached backend/.env` |
| Estrutura de pastas | `backend/`, `docs/` (`branding/`, `mer/`, `mockups/`, `models/uml/`, `requirements/`), `frontend/` | Pastas existem na estrutura esperada | **CONFORME** | — |
| Uso de `.gitkeep` | Apenas em diretórios vazios | `docs/mer/.gitkeep` e `docs/models/uml/.gitkeep` estão em pastas vazias (correto). Porém `docs/requirements/.gitkeep` e `docs/models/.gitkeep` estão em diretórios já populados | **INCONFORME** | Remover `docs/requirements/.gitkeep` e `docs/models/.gitkeep` |
| `README.md` | Seção `## Membros` (Nome, Matrícula, Papel), justificativa técnica, arquitetura, instalação/execução, branches | Possui `## Membros`, mas a tabela usa `* \| ... \|` sem separador Markdown; bloco `bash` sem fechar; falta justificativa técnica das tecnologias, instruções de `npm install`/`.env`/`seed` e seção de branches (`main`/`dev`) | **INCONFORME** | Corrigir formatação da tabela `## Membros`, completar instruções de setup e justificar escolha do banco |
| `docs/requirements/` | RF, RNF, Regras de Negócio, Segurança, Disponibilidade, Auditoria, Desempenho, Concorrência, LGPD e Acessibilidade | Documentos `01-requisitos-f.md`, `02-requisitos-nf.md`, `03-regras-de-negocio.md` e `04-casos-de-uso.md` cobrem todos os tópicos exigidos | **CONFORME** | — |
| `docs/mer/` e `docs/models/uml/` | MER e diagramas UML | Diretórios permanecem vazios (apenas `.gitkeep`) | **PENDENTE** | Adicionar MER e diagramas UML caso o grupo produza antes da entrega na `main` |
| Tecnologia de Banco de Dados | Especificação cita MySQL 8.0 (`02-requisitos-nf.md` e `README.md`) | `backend/` foi implementado com **MongoDB + Mongoose** (`mongoose` em `backend/package.json`) | **DIVERGÊNCIA** | Alinhar `README.md` e `02-requisitos-nf.md` com a justificativa técnica do MongoDB (ou registrar decisão arquitetural) |

---

## 2. Pré-requisitos e Configuração para Execução Local (Ambiente de QA)

### 2.1 Variáveis de ambiente do Backend (`backend/.env`)
Como o horário de validação pode ocorrer fora da janela comercial (`07h às 17h`), o backend possui a flag `IGNORE_BUSINESS_HOURS=true` para modo de teste:

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/nassautickets
JWT_SECRET=sua_chave_secreta_qa
JWT_EXPIRES_IN=8h
IGNORE_BUSINESS_HOURS=true
```

### 2.2 Comandos para subir o ambiente
1. **Backend:**
   ```bash
   cd backend
   npm install
   npm run seed   # Cria Gestor, Atendente e Guichês 1, 2 e 3
   npm run dev    # Sobe API em http://localhost:3000
   ```
2. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev    # Sobe React em http://localhost:5173
   ```

### 2.3 Credenciais padrão geradas pelo `seed`
- **Gestor:** `gestor@nassautickets.com` / `123456`
- **Atendente:** `atendente@nassautickets.com` / `123456`

---

## 3. Matriz de Casos de Teste (CT-01 a CT-10)

### CT-01 — Emissão Anônima no Totem e Padrão `YYMMDD-PPSQ`
- **Requisitos cobertos:** RF01, RF02, RF03, RF04, RF28, RN01, RN11, RNF09 (LGPD)
- **Critérios de aceite:**
  - Cliente emite senhas `SP`, `SE` e `SG` sem login e sem informar CPF/nome/dados pessoais.
  - Código retornado segue exatamente `YYMMDD-PPSQ` (2 dígitos ano, 2 mês, 2 dia, sigla `SP`/`SE`/`SG`, 3 dígitos sequenciais).
  - Contadores por tipo (`SP`, `SE`, `SG`) são independentes e reiniciam diariamente.
- **Passos para execução:**
  1. Abrir `http://localhost:5173/totem`.
  2. Confirmar que não há login nem campos de identificação pessoal (apenas os 3 botões grandes).
  3. Clicar em **Senha Prioritária (SP)**, depois em **Retirada de Exames (SE)** e depois em **Senha Geral (SG)**.
  4. Clicar novamente em **Senha Prioritária (SP)**.
- **Resultado esperado:** Emissão de `YYMMDD-SP001`, `YYMMDD-SE001`, `YYMMDD-SG001` e `YYMMDD-SP002` respectivamente, com destaque visual na tela e rodapé atualizado.
- **Status Automatizado:** **PASSOU** (`tests/ticketRules.test.js`)
- **Status Manual:** `[x] Passou (Aprovado)`

---

### CT-02 — Algoritmo de Fila `[SP] → [SE | SG]` e Filas Vazias
- **Requisitos cobertos:** RF05, RF06, RF15, RN02, RN03, RN04, RN12
- **Critérios de aceite:**
  - Ciclo obrigatório `[SP] -> [SE|SG] -> [SP] -> [SE|SG]`.
  - Após uma `SP`, `SE` tem preferência sobre `SG`.
  - Quando uma fila está vazia, o sistema avança automaticamente para a próxima disponível sem travar.
  - Qualquer guichê atende qualquer tipo de senha.
- **Passos para execução:**
  1. No `/totem`, emitir na ordem: `SG` (001), `SE` (001), `SP` (001), `SP` (002), `SG` (002).
  2. Em outra aba (`/login`), entrar como Atendente (`atendente@nassautickets.com` / `123456`) e escolher o **Guichê 01**.
  3. Chamar, iniciar e finalizar as 5 senhas em sequência.
- **Resultado esperado:** Ordem obrigatória de chamada: `SP001` → `SE001` → `SP002` → `SG001` → `SG002`. Ao clicar em chamar com a fila vazia, exibir aviso amigável de que não há senhas aguardando.
- **Status Automatizado:** **PASSOU** (`tests/ticketRules.test.js`)
- **Status Manual:** `[x] Passou (Aprovado)`

---

### CT-03 — Máquina de Estados Completa até `ATENDIDA`
- **Requisitos cobertos:** RF07, RF08, RF09, Seção 9 da especificação
- **Critérios de aceite:**
  - Fluxo `EMITIDA → AGUARDANDO → CHAMADA → CHAMADA_NOVAMENTE → EM_ATENDIMENTO → ATENDIDA`.
  - Botões na tela do atendente exibem apenas as transições válidas para o estado atual; backend rejeita transições fora de ordem (`409`).
- **Passos para execução:**
  1. Emitir uma senha `SP` no `/totem`.
  2. No `/atendimento`, clicar em **Chamar próxima senha** (estado `CHAMADA`).
  3. Clicar em **Chamar novamente** (estado `CHAMADA_NOVAMENTE`).
  4. Clicar em **Iniciar atendimento** (estado `EM_ATENDIMENTO` — mostrar o cronômetro e a meta de 15 min para SP / 2 min para SE / 5 min para SG).
  5. Clicar em **Finalizar atendimento** (estado `ATENDIDA`).
- **Resultado esperado:** Barra de etapas acompanha cada estado corretamente e a senha vai para "Atendimentos desta sessão" como `Atendida`.
- **Status Automatizado:** **PASSOU** (`tests/ticketRules.test.js`)
- **Status Manual:** `[x] Passou (Aprovado)`

---

### CT-04 — Abandono (`NAO_COMPARECEU`) após 2 Chamadas e Bloqueio de 3ª Tentativa
- **Requisitos cobertos:** RF09, RF10, RN09, RN10
- **Critérios de aceite:**
  - Somente após 2 chamadas (`CHAMADA_NOVAMENTE`) é permitido marcar como `NAO_COMPARECEU`.
  - Não existe botão nem permissão de API para 3ª chamada (`409`).
- **Passos para execução:**
  1. Emitir uma senha `SG` no `/totem`.
  2. No `/atendimento`, clicar em **Chamar próxima senha** (1ª chamada). Mostrar que "Não compareceu" ainda não aparece.
  3. Clicar em **Chamar novamente** (2ª chamada). Mostrar que o botão **Chamar novamente** some (bloqueando 3ª tentativa) e aparece **Não compareceu**.
  4. Clicar em **Não compareceu** e confirmar.
- **Resultado esperado:** Senha encerrada como `Não compareceu` e atendente liberado para chamar a próxima senha.
- **Status Automatizado:** **PASSOU** (`tests/ticketRules.test.js`)
- **Status Manual:** `[x] Passou (Aprovado)`

---

### CT-05 — Concorrência entre Atendentes (Chamada Simultânea)
- **Requisitos cobertos:** RNF05, item 12 da especificação
- **Critérios de aceite:**
  - Dois atendentes solicitando a próxima senha simultaneamente nunca recebem a mesma senha.
  - A fila respeita a trava transacional/sequencial (`runWithQueueLock`).
- **Passos para execução:**
  1. Emitir 2 senhas no `/totem` (`SP` e `SE`).
  2. Abrir 2 janelas/perfis diferentes (ex.: janela normal logada como `atendente@nassautickets.com` no Guichê 01, e janela anônima logada como `gestor@nassautickets.com` no Guichê 02).
  3. Clicar em **Chamar próxima senha** quase ao mesmo tempo nas duas telas (e executar o teste automatizado `node --test tests/ticketRules.test.js` que dispara `Promise.all` simultâneo com atraso artificial).
- **Resultado esperado:** Guichê 01 recebe uma senha (`SP`) e Guichê 02 recebe outra (`SE`), sem duplicidade.
- **Status Automatizado:** **PASSOU** (`tests/ticketRules.test.js`)
- **Status Manual:** `[x] Passou (Aprovado)`

---

### CT-06 — Painel de Chamadas TV, Áudio (Web Speech API) e "Última chamada"
- **Requisitos cobertos:** RF11, RF12, RF13, RF14, RN13, RNF10 (Acessibilidade)
- **Critérios de aceite:**
  - Exibe exclusivamente as **5 últimas senhas chamadas** (1 atual em destaque + até 4 anteriores).
  - Nunca exibe a próxima senha que ainda está em `AGUARDANDO`.
  - Botão para ativar som dispara chime + leitura por voz (Web Speech API) informando prioridade, código da senha e guichê.
  - No "Chamar novamente", áudio e tela iniciam com **"Última chamada"**.
- **Passos para execução:**
  1. Abrir `http://localhost:5173/painel` e clicar em **Ativar som das chamadas**.
  2. Emitir 7 senhas no `/totem` e chamar/finalizar 6 delas no `/atendimento` (deixando a 7ª aguardando).
  3. Em uma das senhas, acionar **Chamar novamente** e mostrar o Painel anunciando `"Última chamada. Senha ... guichê ..."`.
  4. Contar os cartões exibidos no Painel (1 atual + 4 anteriores = 5) e confirmar que a 7ª senha não aparece.
- **Resultado esperado:** Máximo 5 senhas no painel, voz audível em pt-BR com prefixo "Última chamada" na rechamada e alto contraste.
- **Status Automatizado:** **PASSOU (API /panel/latest)** (`tests/ticketRules.test.js`)
- **Status Manual:** `[x] Passou (Aprovado)`

---

### CT-07 — Horário de Expediente (`07h às 17h`), Modo Teste e Descarte às 17h
- **Requisitos cobertos:** RF16, RF17, RF18, RN07, RN08
- **Critérios de aceite:**
  - Com `IGNORE_BUSINESS_HOURS=false` fora de 07h–17h, emissão e chamada retornam `403`.
  - Com `IGNORE_BUSINESS_HOURS=true`, a banca/QA consegue testar normalmente fora do horário.
  - Atendimentos iniciados antes das 17h podem ser concluídos; senhas em `AGUARDANDO` após 17h ou de dias anteriores passam para `DESCARTADA`.
- **Passos para execução:**
  1. Mostrar o arquivo `backend/.env` com `IGNORE_BUSINESS_HOURS=false` (se estiver fora das 07h–17h) e tentar emitir no `/totem` -> sistema exibe bloqueio `"Atendimento disponível apenas das 7h às 17h"`.
  2. Alterar para `IGNORE_BUSINESS_HOURS=true`, reiniciar backend e verificar que a emissão e chamadas funcionam normalmente.
  3. Executar o teste automatizado de descarte (`discardPendingTickets`) validando a transição `AGUARDANDO → DESCARTADA`.
- **Resultado esperado:** Bloqueio fora de horário funcional quando flag desativada e descarte automático validado. *(Ver bug BUG-02 sobre o indicador visual do Totem).*
- **Status Automatizado:** **PASSOU** (`tests/ticketRules.test.js`)
- **Status Manual:** `[x] Passou (Aprovado)`

---

### CT-08 — Relatórios Gerenciais (Diário/Mensal, Quantitativos e Tempo Médio)
- **Requisitos cobertos:** RF21, RF22, RF23, RF25, RN05, RN06, RN10, RN15
- **Critérios de aceite:**
  - Relatórios acessíveis apenas ao Gestor (diário e mensal).
  - Exibem total emitido, total atendido, emitidas/atendidas por prioridade (`SP`, `SE`, `SG`), taxa de não comparecimento (comparada aos ~5%) e Tempo Médio (TM) por tipo e por atendente.
- **Passos para execução:**
  1. Logar como Gestor (`gestor@nassautickets.com` / `123456`) e acessar **Gestão → Relatórios**.
  2. Na aba **Resumo**, mostrar o filtro **Diário** (data de hoje) e conferir os totais emitidos, atendidos, não compareceram (%) e tabela por prioridade com metas (`15 min`, `2 min`, `5 min`).
  3. Alternar o filtro para **Mensal**, clicar em **Gerar relatório** e confirmar a consolidação do mês.
- **Resultado esperado:** Números consistentes com os atendimentos realizados nos CTs anteriores.
- **Status Automatizado:** **PASSOU** (`tests/ticketRules.test.js`)
- **Status Manual:** `[x] Passou (Aprovado)`

---

### CT-09 — Relatório Detalhado e Relatório de Auditoria
- **Requisitos cobertos:** RF24, RF26, RF27, RNF06
- **Critérios de aceite:**
  - **Detalhado:** número, tipo, data/hora emissão, data/hora atendimento e guichê; senhas **não atendidas** (`NAO_COMPARECEU`, `AGUARDANDO`, `DESCARTADA`) mantêm atendimento e guichê em branco.
  - **Auditoria:** atendente, guichê, senha, 1ª chamada, 2ª chamada (se houver), início e finalização do atendimento.
- **Passos para execução:**
  1. Na tela de **Relatórios**, clicar na aba **Detalhado**.
  2. Mostrar uma senha `Atendida` (com horário de atendimento e guichê preenchidos) e a senha `Não compareceu` do CT-04 (com colunas Atendimento e Guichê **em branco**).
  3. Clicar na aba **Auditoria** e mostrar a linha da senha com 2 chamadas (exibindo 1ª e 2ª chamada) e a linha da senha atendida (com início e fim).
- **Resultado esperado:** Todas as colunas exigidas preenchidas corretamente, preservando campos em branco para não atendidas.
- **Status Automatizado:** **PASSOU** (`tests/ticketRules.test.js`)
- **Status Manual:** `[x] Passou (Aprovado)`

---

### CT-10 — Perfis de Acesso, Cadastros do Gestor e Recuperação de Falhas
- **Requisitos cobertos:** RF19, RF20, RNF03, RNF11, RN14, UC08
- **Critérios de aceite:**
  - Atendente comum não acessa `/gestor/*` nem endpoints de gestão/relatórios (`403`).
  - Sistema impede criação de um segundo usuário `GESTOR`.
  - Se o backend cair, o Painel mantém a última lista na tela, exibe `"Servidor Offline"` / `"Serviço temporariamente indisponível — tentando reconectar..."` e reconecta automaticamente quando o backend volta; Totem e Terminal exibem erro amigável sem quebrar a tela.
- **Passos para execução:**
  1. Logado como Atendente, mostrar que o menu **Gestão** não aparece e tentar acessar `/gestor/relatorios` pela URL (deve redirecionar/bloquear).
  2. Logar como Gestor, acessar **Gestão → Usuários** (mostrar que a opção "Gestor (já cadastrado)" fica desabilitada) e **Gestão → Guichês** (cadastrar um Guichê 04 e ativar/inativar).
  3. Com o `/painel` aberto exibindo chamadas, derrubar o backend (`Ctrl+C` no terminal do backend). Aguardar 3–5 segundos e mostrar no Painel a lista preservada + alerta `"Serviço temporariamente indisponível — tentando reconectar..."`.
  4. Tentar emitir uma senha no `/totem` com o backend desligado e mostrar o alerta amigável.
  5. Subir novamente o backend (`npm run dev`) e mostrar o `/painel` voltando para `"Servidor Online"` automaticamente sem dar F5.
- **Resultado esperado:** Controle de acesso rigoroso e recuperação automática do Painel ao restabelecer o servidor.
- **Status Automatizado:** **PASSOU (Segurança/Gestor Único)** (`tests/ticketRules.test.js`)
- **Status Manual:** `[x] Passou (Aprovado)`

---

## 4. Resultados dos Testes Automatizados

Foi criada a suíte automatizada em [`backend/tests/ticketRules.test.js`](../../backend/tests/ticketRules.test.js) utilizando o runner nativo do Node.js (`node:test`) contra as rotas reais do Express (`ticketRoutes`, `panelRoutes`, `reportRoutes`, `userRoutes`, `businessHours`, `endOfDayJob`).

**Comando executado (em `backend/`):**
```bash
node --test tests/ticketRules.test.js
```

**Resultado obtido:**
- **Total:** 8 testes | **Passaram:** 8 | **Falharam:** 0
- Casos cobertos automaticamente:
  - `CT-01/RN11`: Padrão `YYMMDD-PPSQ` e sequência independente por tipo (`SP`, `SE`, `SG`).
  - `CT-02/RN02-RN04`: Ciclo `[SP] -> [SE|SG]` e fallback para filas disponíveis.
  - `CT-03/CT-04`: Máquina de estados completa (`EMITIDA` → `AGUARDANDO` → `CHAMADA` → `CHAMADA_NOVAMENTE` → `EM_ATENDIMENTO` → `ATENDIDA` / `NAO_COMPARECEU`) e bloqueio de 3ª chamada (`409`).
  - `CT-05/RNF05`: Chamadas simultâneas (`Promise.all`) garantindo ausência de duplicidade entre atendentes.
  - `CT-06/RF11-RF12`: Limite de 5 últimas senhas no `/panel/latest` e ocultação de senhas em `AGUARDANDO`.
  - `CT-07/RN07-RN08`: Bloqueio de expediente fora de 07h–17h e descarte via `discardPendingTickets`.
  - `CT-08/CT-09/RF21-RF27`: Relatórios resumo, detalhado (campos nulos quando não atendida) e auditoria.
  - `CT-10/RF19-RF20-RNF03`: Proteção JWT (`401`), restrição de acesso ao Gestor (`403`) e unicidade do perfil `GESTOR` (`409`).

---

## 5. Registro de Bugs e Inconformidades Encontradas (Code & Docs Audit)

> **Nota de QA:** Nenhuma alteração foi feita no código-fonte de produção durante a etapa de testes. Os itens abaixo devem ser avaliados pelos Desenvolvedores, Documentador e Scrum Master antes do merge de `dev` para `main`.

| ID | Severidade | Local | Descrição do Problema | Impacto / Regra Afetada |
|---|---|---|---|---|
| **BUG-01** | **Alta** | `README.md` e `02-requisitos-nf.md` vs `backend/` | Documentação exige **MySQL 8.0**, mas o backend foi implementado em **MongoDB (Mongoose)**. | Divergência entre documentação e código (RNF02). |
| **BUG-02** | **Média** | `frontend/src/pages/TotemPage.jsx` (L20) | A pílula de status no Totem verifica apenas o relógio local (`isBusinessHours(now)`), exibindo `"Expediente Encerrado"` mesmo quando o backend está em modo de teste (`IGNORE_BUSINESS_HOURS=true`). Além disso, não há botão na UI do Gestor para ativar o modo de teste de expediente (apenas via `.env`). | Pode confundir a banca durante demonstração fora de 07h–17h. |
| **BUG-03** | **Média** | `backend/src/routes/ticketRoutes.js` e `counterRoutes.js` | A especificação (`04-casos-de-uso.md`, seção 5) prevê que um guichê só pode ter um atendente por vez e que um guichê em uso não pode ser inativado. No código atual, dois atendentes podem selecionar o mesmo número de guichê simultaneamente (armazenado só no `localStorage`). | Dois atendentes podem operar o mesmo guichê na interface (embora a trava de fila impeça puxar a mesma senha). |
| **BUG-04** | **Média** | `backend/src/routes/panelRoutes.js` (L9) | A consulta `Ticket.find({ lastCalledAt: { $ne: null } })` não filtra pelo `dateKey` do dia atual. Se houver registros de dias anteriores no banco, eles continuarão aparecendo no painel no dia seguinte até novas chamadas ocorrerem. | Exibe chamadas de dias anteriores no início do expediente. |
| **BUG-05** | **Baixa** | `frontend/src/pages/TotemPage.jsx` | Quando o backend cai (RNF11), o Totem não faz polling de saúde para desabilitar os botões proativamente nem exibe `"Sistema indisponível. Procure a recepção."` antes do clique; só exibe o erro genérico de `api.js` após o cliente tocar em uma opção. | Diferença leve em relação ao comportamento descrito no RNF11. |
| **BUG-06** | **Baixa** | `backend/src/models/Ticket.js` | O valor armazenado no enum do banco é `"NAO_COMPARECEU"` (sem til), enquanto a especificação grafa `NÃO_COMPARECEU` (na UI já aparece formatado corretamente como `"Não compareceu"`). | Apenas convenção de nomenclatura interna. |
| **GOV-01** | **Alta** | Raiz do repositório | Arquivo de licença está nomeado como `.LICENSE` em vez de `LICENSE`. | Critério obrigatório da atividade (item 18 e 19). |
| **GOV-02** | **Alta** | `backend/.env` | Arquivo `.env` vazio e rastreado no Git (`git ls-files backend/.env`). | Segurança / LGPD (RNF09) e item 17 (`.gitignore`). |
| **GOV-03** | **Média** | `docs/requirements/.gitkeep` e `docs/models/.gitkeep` | Presença de `.gitkeep` em diretórios que não estão vazios. | Regra do `.gitkeep` (item 3 da atividade). |
| **GOV-04** | **Média** | `README.md` | Tabela `## Membros` com formatação quebrada (`* \| ... \|`), bloco de código não fechado, sem instruções completas de instalação/execução (`backend` e `frontend`), sem justificativa técnica e sem seção de branches. | Critério obrigatório da atividade (item 16 e 19). |

---

## 6. Parecer Final de QA e Status de Entrega

- **Testes automatizados (`backend/tests/ticketRules.test.js`):** 8/8 aprovados (`node --test tests/ticketRules.test.js`).
- **Qualidade de build do Frontend (`frontend/`):** `npm run lint` e `npm run build` executados com sucesso (0 erros).
- **Testes funcionais e de integração (CT-01 a CT-10):** Todas as funcionalidades aprovadas pelo Testador responsável, com conexão ao banco de dados validada como estável.
- **Recomendações para o merge `dev → main`:** Resolver os itens de governança (`GOV-01` a `GOV-04`) e avaliar os ajustes registrados na Seção 5 antes da entrega final na branch `main`.
