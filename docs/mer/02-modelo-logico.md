# 02 — Modelo Lógico de Dados

## 1. Objetivo

O modelo lógico apresenta a estrutura de armazenamento dos dados do sistema nassauTickets, detalhando os atributos, tipos, identificadores, referências e restrições de cada estrutura.

O sistema contempla cinco estruturas: User, Counter, DailySequence, QueueState e Ticket.

## 2. Estrutura User

Representa os usuários responsáveis pela operação e administração do sistema.

| Campo | Tipo | Restrições e características |
|---|---|---|
| _id | ObjectId | Identificador único |
| name | String | Obrigatório, com remoção de espaços nas extremidades |
| email | String | Obrigatório, único, convertido para letras minúsculas e sem espaços nas extremidades |
| passwordHash | String | Obrigatório; armazena a senha em formato hash |
| role | String | Enum: ATENDENTE ou GESTOR. Padrão: ATENDENTE |
| active | Boolean | Padrão: true |
| createdAt | Date | Gerado automaticamente |
| updatedAt | Date | Atualizado automaticamente |

**Índices e restrições:**
- O e-mail deve ser único.
- Existe um índice único parcial para o campo `role`, aplicado aos documentos com valor `GESTOR`, garantindo no máximo um gestor.

## 3. Estrutura Counter

Representa os guichês utilizados durante os atendimentos.

| Campo | Tipo | Restrições e características |
|---|---|---|
| _id | ObjectId | Identificador único |
| number | Number | Obrigatório e único |
| active | Boolean | Padrão: true |
| createdAt | Date | Gerado automaticamente |
| updatedAt | Date | Atualizado automaticamente |

**Índices e restrições:**
- O número do guichê deve ser único.

## 4. Estrutura DailySequence

Controla a sequência diária de emissão das senhas para cada tipo.

| Campo | Tipo | Restrições e características |
|---|---|---|
| _id | ObjectId | Identificador único |
| dateKey | String | Obrigatório; representa a data no formato YYMMDD |
| type | String | Obrigatório; enum: SP, SE ou SG |
| seq | Number | Sequencial diário. Padrão: 0 |

**Índices e restrições:**
- Índice composto único em `dateKey` e `type`.
- Mantém uma sequência independente para cada tipo de senha em cada dia.

## 5. Estrutura QueueState

Armazena o último grupo chamado no dia, permitindo controlar a alternância da fila.

| Campo | Tipo | Restrições e características |
|---|---|---|
| _id | ObjectId | Identificador único |
| dateKey | String | Obrigatório e único; representa a data no formato YYMMDD |
| lastCalledGroup | String | Enum: NONE, SP ou NON_SP. Padrão: NONE |

**Índices e restrições:**
- O campo `dateKey` possui índice único.
- O campo `lastCalledGroup` registra o último grupo chamado para manter a alternância entre prioritárias e não prioritárias.

## 6. Estrutura Ticket

Representa cada senha emitida, armazenando sua identificação, classificação, situação e informações de auditoria do atendimento.

| Campo | Tipo | Restrições e características |
|---|---|---|
| _id | ObjectId | Identificador único |
| code | String | Obrigatório e único. Exemplo: 261202-SP001 |
| dateKey | String | Obrigatório e indexado |
| type | String | Obrigatório; enum: SP, SE ou SG |
| sequence | Number | Obrigatório; número sequencial |
| status | String | Enum: EMITIDA, AGUARDANDO, CHAMADA, CHAMADA_NOVAMENTE, EM_ATENDIMENTO, ATENDIDA, NAO_COMPARECEU ou DESCARTADA. Padrão: AGUARDANDO |
| statusHistory | Array | Histórico de alterações de status |
| callCount | Number | Quantidade de chamadas. Padrão: 0 |
| isLastCall | Boolean | Indica se é a última chamada. Padrão: false |
| attendantId | ObjectId | Referência para User. Padrão: null |
| counterId | ObjectId | Referência para Counter. Padrão: null |
| issuedAt | Date | Data de emissão. Padrão: Date.now |
| firstCalledAt | Date | Data da primeira chamada. Padrão: null |
| secondCalledAt | Date | Data da segunda chamada. Padrão: null |
| lastCalledAt | Date | Data da última chamada. Padrão: null |
| serviceStartedAt | Date | Início do atendimento. Padrão: null |
| serviceFinishedAt | Date | Finalização do atendimento. Padrão: null |
| serviceDurationSeconds | Number | Duração do atendimento em segundos. Padrão: null |
| createdAt | Date | Gerado automaticamente |
| updatedAt | Date | Atualizado automaticamente |

### 6.1 Histórico de status

O campo `statusHistory` armazena uma lista de registros com os seguintes atributos:

| Campo | Tipo | Descrição |
|---|---|---|
| status | String | Situação assumida pela senha |
| at | Date | Data e horário da alteração |

### 6.2 Referências

- `attendantId` referencia um documento da estrutura User.
- `counterId` referencia um documento da estrutura Counter.

### 6.3 Índices e restrições

- O código da senha deve ser único.
- O campo `dateKey` possui índice para facilitar consultas por data.
- Os tipos de senha e os estados seguem os valores definidos em seus respectivos enums.

## 7. Considerações sobre a organização dos dados

As estruturas User, Counter e Ticket representam os principais elementos do processo de atendimento.

DailySequence e QueueState são estruturas auxiliares responsáveis pelo controle da numeração diária e da alternância dos grupos de prioridade.

O histórico de alterações de status é armazenado dentro da própria estrutura Ticket, assim como os horários e informações de auditoria do atendimento.

As referências entre Ticket, User e Counter permitem relacionar cada senha ao atendente e ao guichê envolvidos no atendimento.

As estruturas utilizam identificadores ObjectId e campos de data gerados ou atualizados automaticamente por meio da configuração de timestamps.

