# 01 — Modelo Entidade-Relacionamento Conceitual

## 1. Objetivo

O Modelo Entidade-Relacionamento (MER) conceitual apresenta as principais entidades do sistema nassauTickets e os relacionamentos existentes entre elas.

O objetivo é representar de forma simplificada os dados envolvidos no processo de emissão, chamada e atendimento de senhas.

## 2. Entidades

### 2.1 User (Usuário)

Representa os usuários responsáveis pela operação e administração do sistema.

**Principais atributos:**
- Identificador
- Nome
- E-mail
- Senha armazenada em formato hash
- Perfil de acesso (ATENDENTE ou GESTOR)
- Situação (ativo ou inativo)

### 2.2 Counter (Guichê)

Representa os guichês disponíveis para realização dos atendimentos.

**Principais atributos:**
- Identificador
- Número do guichê
- Situação (ativo ou inativo)

### 2.3 Ticket (Senha)

Representa cada senha emitida pelo sistema, armazenando informações sobre sua identificação, classificação, situação e histórico de atendimento.

**Principais atributos:**
- Identificador
- Código da senha
- Tipo da senha (SP, SE ou SG)
- Número sequencial
- Status
- Quantidade de chamadas
- Data e horário de emissão
- Horários de chamada e atendimento
- Duração do atendimento

## 3. Relacionamentos

### 3.1 User e Ticket

Um usuário pode estar associado a várias senhas ao longo do funcionamento do sistema.

Cada senha pode possuir um usuário responsável pelo atendimento, conforme o andamento do processo.

**Cardinalidade:** User (1) : (0,N) Ticket.

### 3.2 Counter e Ticket

Um guichê pode estar associado a várias senhas ao longo do tempo.

Cada senha pode estar associada a um guichê responsável por sua chamada e atendimento.

**Cardinalidade:** Counter (1) : (0,N) Ticket.

## 4. Regras importantes

- O sistema possui dois perfis de usuário: ATENDENTE e GESTOR.
- Existe no máximo um usuário com perfil GESTOR.
- Os guichês possuem numeração única.
- As senhas são classificadas em SP, SE e SG.
- Uma senha pode permanecer sem usuário ou guichê associado enquanto ainda não foi chamada.
- O histórico de mudanças de status da senha é armazenado na própria estrutura Ticket.

## 5. Observação

As estruturas DailySequence e QueueState são utilizadas para controlar a geração sequencial das senhas e a alternância dos grupos de prioridade. Elas serão detalhadas no modelo lógico, por serem estruturas auxiliares de funcionamento do sistema.

