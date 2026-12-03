# Guia de Integração da API — nassauTickets (Frontend)

Documentação completa de todas as rotas, formatos de JSON (envio e retorno), autenticação, códigos HTTP e exemplos práticos com `fetch` para o time de Frontend (React).

---

## 1. Informações Gerais

- **Base URL (local):** `http://localhost:3000`
- **Formato:** todas as requisições com corpo devem enviar o header:
  ```http
  Content-Type: application/json
  ```
- **Autenticação (rotas protegidas):** enviar o token JWT retornado no login no header:
  ```http
  Authorization: Bearer <SEU_TOKEN_JWT>
  ```
- **Padrão de erro:** toda resposta de erro (`400`, `401`, `403`, `404`, `409`, `500`) retorna:
  ```json
  {
    "error": "Mensagem explicando o motivo"
  }
  ```
- **Horário de expediente:** `POST /tickets` e `POST /tickets/call-next` só funcionam entre **07h e 17h** (retornam `403` fora do horário), exceto quando `IGNORE_BUSINESS_HOURS=true` no `backend/.env`.
- **Credenciais iniciais (após `npm run seed`):**
  - **Gestor:** `gestor@nassautickets.com` / `123456`
  - **Atendente:** `atendente@nassautickets.com` / `123456`

---

## 2. Status da API

### `GET /`
- **Acesso:** Público
- **Retorno `200`:**
  ```json
  {
    "message": "API nassauTickets online"
  }
  ```

---

## 3. Autenticação (`/auth`)

### `POST /auth/login`
Autentica um **Atendente** ou **Gestor** e retorna o token JWT.
- **Acesso:** Público
- **Envio (JSON):**
  ```json
  {
    "email": "gestor@nassautickets.com",
    "password": "123456"
  }
  ```
- **Retorno `200`:**
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "665f1a2b3c4d5e6f7a8b9c0d",
      "name": "Gestor Geral",
      "email": "gestor@nassautickets.com",
      "role": "GESTOR"
    }
  }
  ```
- **Possíveis erros:** `400` (e-mail ou senha inválidos), `401` (credenciais incorretas ou usuário inativo).

### `GET /auth/me`
Retorna os dados do usuário logado (útil ao recarregar o React para validar se o token ainda é válido).
- **Acesso:** JWT
- **Retorno `200`:**
  ```json
  {
    "_id": "665f1a2b3c4d5e6f7a8b9c0d",
    "name": "Gestor Geral",
    "email": "gestor@nassautickets.com",
    "role": "GESTOR",
    "active": true,
    "createdAt": "2026-12-02T22:00:00.000Z",
    "updatedAt": "2026-12-02T22:00:00.000Z"
  }
  ```
- **Possíveis erros:** `401` (token ausente/expirado), `404` (usuário não encontrado).

---

## 4. Usuários (`/users`) — Apenas `GESTOR`

### `GET /users`
Lista todos os usuários cadastrados (sem senha).
- **Acesso:** JWT + `GESTOR`
- **Retorno `200`:** array de usuários:
  ```json
  [
    {
      "_id": "665f1a2b3c4d5e6f7a8b9c0d",
      "name": "Atendente 1",
      "email": "atendente@nassautickets.com",
      "role": "ATENDENTE",
      "active": true,
      "createdAt": "2026-12-02T22:00:00.000Z",
      "updatedAt": "2026-12-02T22:00:00.000Z"
    }
  ]
  ```

### `POST /users`
Cadastra um novo usuário.
- **Acesso:** JWT + `GESTOR`
- **Envio (JSON):** (`role` é opcional, padrão `"ATENDENTE"`; só pode existir **1** `"GESTOR"` no sistema)
  ```json
  {
    "name": "Maria Silva",
    "email": "maria@nassautickets.com",
    "password": "senha123",
    "role": "ATENDENTE"
  }
  ```
- **Retorno `201`:**
  ```json
  {
    "id": "665f1a2b3c4d5e6f7a8b9c0e",
    "name": "Maria Silva",
    "email": "maria@nassautickets.com",
    "role": "ATENDENTE",
    "active": true
  }
  ```
- **Possíveis erros:** `400` (campos inválidos / senha < 6 chars / e-mail já em uso), `403` (não é gestor), `409` (já existe um gestor).

### `PATCH /users/:id`
Atualiza dados ou ativa/desativa um usuário. Todos os campos são opcionais.
- **Acesso:** JWT + `GESTOR`
- **Envio (JSON):**
  ```json
  {
    "name": "Maria Souza",
    "active": false
  }
  ```
- **Retorno `200`:** objeto do usuário atualizado (sem `passwordHash`).
- **Possíveis erros:** `400` (ID ou dados inválidos), `403`, `404` (não encontrado).

---

## 5. Guichês (`/counters`)

### `GET /counters`
Lista todos os guichês em ordem crescente de número (usado no login/tela do atendente para escolher o guichê).
- **Acesso:** JWT (Atendente ou Gestor)
- **Retorno `200`:**
  ```json
  [
    {
      "_id": "665f1a2b3c4d5e6f7a8b9c11",
      "number": 1,
      "active": true,
      "createdAt": "2026-12-02T22:00:00.000Z",
      "updatedAt": "2026-12-02T22:00:00.000Z"
    }
  ]
  ```

### `POST /counters`
Cadastra um novo guichê.
- **Acesso:** JWT + `GESTOR`
- **Envio (JSON):**
  ```json
  {
    "number": 4
  }
  ```
- **Retorno `201`:** objeto do guichê criado.
- **Possíveis erros:** `400` (número inválido), `403`, `409` (guichê já cadastrado).

### `PATCH /counters/:id`
Atualiza número ou status ativo de um guichê.
- **Acesso:** JWT + `GESTOR`
- **Envio (JSON):**
  ```json
  {
    "number": 5,
    "active": true
  }
  ```
- **Retorno `200`:** objeto do guichê atualizado.
- **Possíveis erros:** `400`, `403`, `404`, `409`.

---

## 6. Totem e Atendimento (`/tickets`)

### 6.1 Emitir Senha (Totem — Cliente Anônimo)
### `POST /tickets`
- **Acesso:** Público (sem login) — respeita horário de expediente (07h–17h)
- **Envio (JSON):** `type` deve ser `"SP"` (Prioritária), `"SE"` (Exames) ou `"SG"` (Geral)
  ```json
  {
    "type": "SP"
  }
  ```
- **Retorno `201`:**
  ```json
  {
    "id": "665f1a2b3c4d5e6f7a8b9c20",
    "code": "261202-SP001",
    "type": "SP",
    "status": "AGUARDANDO",
    "issuedAt": "2026-12-02T10:15:00.000Z"
  }
  ```
- **Possíveis erros:** `400` (tipo inválido), `403` (fora do expediente).

### 6.2 Recuperar Senha Ativa do Atendente
### `GET /tickets/active`
Usar ao carregar a tela do Atendente (ex.: `useEffect`) para recuperar a senha em aberto caso ele dê F5.
- **Acesso:** JWT
- **Retorno `200` (com senha em aberto):**
  ```json
  {
    "ticket": {
      "_id": "665f1a2b3c4d5e6f7a8b9c20",
      "code": "261202-SP001",
      "type": "SP",
      "status": "CHAMADA",
      "callCount": 1,
      "isLastCall": false,
      "counterId": {
        "_id": "665f1a2b3c4d5e6f7a8b9c11",
        "number": 1
      },
      "firstCalledAt": "2026-12-02T10:16:00.000Z"
    }
  }
  ```
- **Retorno `200` (sem senha em aberto):**
  ```json
  {
    "ticket": null
  }
  ```

### 6.3 Chamar Próxima Senha
### `POST /tickets/call-next`
Aplica automaticamente a regra `[SP] -> [SE|SG] -> [SP] -> [SE|SG]` e o controle de concorrência.
- **Acesso:** JWT — respeita horário de expediente (07h–17h)
- **Envio (JSON):**
  ```json
  {
    "counterId": "665f1a2b3c4d5e6f7a8b9c11"
  }
  ```
- **Retorno `200`:**
  ```json
  {
    "ticket": {
      "_id": "665f1a2b3c4d5e6f7a8b9c20",
      "code": "261202-SP001",
      "type": "SP",
      "status": "CHAMADA",
      "callCount": 1,
      "isLastCall": false,
      "firstCalledAt": "2026-12-02T10:16:00.000Z",
      "lastCalledAt": "2026-12-02T10:16:00.000Z"
    },
    "counterNumber": 1
  }
  ```
- **Possíveis erros:**
  - `400`: `counterId` inválido
  - `403`: fora do expediente
  - `404`: guichê não encontrado/inativo **ou** fila vazia (`"Não há senhas aguardando na fila"`)
  - `409`: atendente já tem uma senha em aberto

### 6.4 Máquina de Estados do Atendimento
Todas as rotas abaixo exigem **JWT**, **não** precisam de body JSON e retornam `200` com `{ "ticket": { ... } }`.

| Rota | Quando pode chamar | Novo `status` | Observações |
|---|---|---|---|
| `POST /tickets/:id/recall` | `CHAMADA` | `CHAMADA_NOVAMENTE` | Marca `callCount: 2` e `isLastCall: true` ("Última chamada") |
| `POST /tickets/:id/start` | `CHAMADA` ou `CHAMADA_NOVAMENTE` | `EM_ATENDIMENTO` | Registra `serviceStartedAt` e zera `isLastCall` |
| `POST /tickets/:id/finish` | `EM_ATENDIMENTO` | `ATENDIDA` | Registra `serviceFinishedAt` e calcula `serviceDurationSeconds` |
| `POST /tickets/:id/no-show` | `CHAMADA_NOVAMENTE` (2 chamadas) | `NAO_COMPARECEU` | Abandono após 2 chamadas |

- **Possíveis erros:** `400` (ID inválido), `403` (senha pertence a outro atendente), `404` (não encontrada), `409` (transição de estado não permitida).

---

## 7. Painel de Chamadas (`/panel`)

### `GET /panel/latest`
Retorna estritamente as **5 últimas senhas chamadas** (nunca exibe a próxima senha da fila).
- **Acesso:** Público (sem login)
- **Retorno `200`:**
  ```json
  {
    "latest": [
      {
        "id": "665f1a2b3c4d5e6f7a8b9c20",
        "code": "261202-SP001",
        "type": "SP",
        "status": "CHAMADA_NOVAMENTE",
        "counterNumber": 1,
        "isLastCall": true,
        "callCount": 2,
        "lastCalledAt": "2026-12-02T10:18:00.000Z"
      }
    ]
  }
  ```

> **Dica para o Painel (Áudio + Polling):**
> Faça polling a cada 2 ou 3 segundos com `setInterval` dentro de um `useEffect`. Guarde o `id + lastCalledAt` da primeira senha da lista (`latest[0]`). Sempre que mudar, dispare a fala com `window.speechSynthesis`:
> - Se `isLastCall === true`: `"Última chamada. Senha prioritária 261202-SP001, guichê 1."`
> - Se `isLastCall === false`: `"Senha prioritária 261202-SP001, guichê 1."`

---

## 8. Relatórios (`/reports`) — Apenas `GESTOR`

Todas as rotas aceitam os mesmos parâmetros de query:
- `period`: `"daily"` (padrão) ou `"monthly"`
- `date`:
  - Se `period=daily`: `YYYY-MM-DD` (ex.: `2026-12-02`) — se omitido, usa **hoje**
  - Se `period=monthly`: `YYYY-MM` (ex.: `2026-12`) — se omitido, usa o **mês atual**

### `GET /reports/summary?period=daily&date=2026-12-02`
- **Acesso:** JWT + `GESTOR`
- **Retorno `200`:**
  ```json
  {
    "period": "daily",
    "totalIssued": 20,
    "totalAttended": 18,
    "issuedByType": { "SP": 8, "SE": 5, "SG": 7 },
    "attendedByType": { "SP": 7, "SE": 5, "SG": 6 },
    "noShowCount": 1,
    "abandonmentRatePercent": 5,
    "averageServiceMinutes": {
      "overall": 6.4,
      "SP": 13.5,
      "SE": 1.2,
      "SG": 4.8,
      "targets": { "SP": 15, "SE": 2, "SG": 5 }
    },
    "performanceByAttendant": [
      {
        "attendantName": "Atendente 1",
        "attendedCount": 18,
        "averageMinutes": 6.4
      }
    ]
  }
  ```

### `GET /reports/detailed?period=daily&date=2026-12-02`
Para senhas não atendidas, `serviceAt` e `counterNumber` vêm como `null` (devem aparecer em branco na tabela).
- **Acesso:** JWT + `GESTOR`
- **Retorno `200`:**
  ```json
  {
    "period": "daily",
    "items": [
      {
        "code": "261202-SP001",
        "type": "SP",
        "status": "ATENDIDA",
        "issuedAt": "2026-12-02T10:15:00.000Z",
        "serviceAt": "2026-12-02T10:16:30.000Z",
        "counterNumber": 1
      },
      {
        "code": "261202-SG001",
        "type": "SG",
        "status": "NAO_COMPARECEU",
        "issuedAt": "2026-12-02T10:20:00.000Z",
        "serviceAt": null,
        "counterNumber": null
      }
    ]
  }
  ```

### `GET /reports/audit?period=daily&date=2026-12-02`
- **Acesso:** JWT + `GESTOR`
- **Retorno `200`:**
  ```json
  {
    "period": "daily",
    "items": [
      {
        "attendant": "Atendente 1",
        "counterNumber": 1,
        "code": "261202-SP001",
        "status": "ATENDIDA",
        "firstCalledAt": "2026-12-02T10:16:00.000Z",
        "secondCalledAt": null,
        "serviceStartedAt": "2026-12-02T10:16:30.000Z",
        "serviceFinishedAt": "2026-12-02T10:28:00.000Z"
      }
    ]
  }
  ```

---

## 9. Exemplos Práticos para o React (`fetch`)

### Login e salvamento do token
```js
const API_URL = "http://localhost:3000"

async function fazerLogin(email, password) {
    const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    })

    const data = await res.json()
    if (!res.ok) throw new Error(data.error)

    localStorage.setItem("token", data.token)
    localStorage.setItem("user", JSON.stringify(data.user))
    return data
}
```

### Emitir senha no Totem (sem token)
```js
async function emitirSenha(type) {
    const res = await fetch(`${API_URL}/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }) // "SP", "SE" ou "SG"
    })

    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    return data
}
```

### Chamar próxima senha (com token JWT)
```js
async function chamarProxima(counterId) {
    const token = localStorage.getItem("token")

    const res = await fetch(`${API_URL}/tickets/call-next`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ counterId })
    })

    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    return data
}
```

### Tratamento de queda do backend no Frontend/Painel
Se o `fetch` lançar exceção de rede (`Failed to fetch`) ou retornar `500`, exiba um banner de aviso ("Serviço temporariamente indisponível — tentando reconectar...") e mantenha o polling ativo para retomar automaticamente quando o servidor voltar.
