# — 03 Regras de Negócio

As regras de negócio definem as condições que orientam a emissão, a priorização e o atendimento das senhas no laboratório.

## 1. Regras

| ID | Regra de negócio | Descrição |
|---|---|---|
| RN01 | Tipos de senha | O sistema deverá trabalhar com três tipos: SP (Senha Prioritária), SG (Senha Geral) e SE (Senha para Retirada de Exames). |
| RN02 | Prioridade dos tipos | A SP possui a maior prioridade; a SG possui a menor prioridade; e a SE possui atendimento operacional especial, devendo ser considerada após uma SP, quando disponível. |
| RN03 | Ciclo de atendimento | A sequência de priorização deverá respeitar o ciclo `[SP] → [SE\|SG] → [SP] → [SE\|SG]`. |
| RN04 | Filas vazias | Quando uma das filas estiver vazia, o sistema deverá selecionar a próxima senha disponível respeitando as regras de prioridade. |
| RN05 | Tempos médios | O tempo médio informado é de 15 minutos para SP, 5 minutos para SG e geralmente inferior a 2 minutos para SE. |
| RN06 | Variação dos tempos | A SP poderá variar aleatoriamente 5 minutos para baixo ou para cima, em igual distribuição; a SG poderá variar 3 minutos para baixo ou para cima, em igual proporção; a SE terá duração de 1 minuto em 95% dos atendimentos e 5 minutos em 5% dos atendimentos. |
| RN07 | Horário de funcionamento | O expediente do laboratório ocorre das 7h às 17h. A emissão e as chamadas de senhas devem respeitar esse período. |
| RN08 | Encerramento do expediente | Os atendimentos já iniciados deverão ser concluídos. As senhas que permanecerem na fila ao final do expediente deverão ser descartadas (ver seção 3). |
| RN09 | Não comparecimento | Quando o cliente não comparecer após duas chamadas, a senha deverá ser considerada abandonada/não compareceu e o sistema deverá avançar para a próxima senha conforme a prioridade. |
| RN10 | Senhas não atendidas | A especificação informa que, historicamente, aproximadamente 5% das senhas emitidas não são atendidas. Esse dado deve ser considerado nos relatórios e na análise do processo; não define, por si só, uma geração aleatória automática de faltas (ver seção 4). |
| RN11 | Formato da numeração | Cada senha deverá seguir o formato `YYMMDD-PPSQ`, com ano, mês e dia em dois dígitos, tipo em dois caracteres e sequência de três dígitos. |
| RN12 | Atendimento por guichê | Qualquer guichê poderá atender qualquer tipo de senha. |
| RN13 | Informações do Painel | O Painel deverá exibir somente as cinco últimas senhas chamadas. A próxima senha não deverá ser exibida antecipadamente. |
| RN14 | Acesso por perfil | O cliente deverá interagir anonimamente pelo Totem. O atendente deverá realizar login. Um único atendente terá perfil adicional de Gestor para cadastros e relatórios. |
| RN15 | Relatórios | O sistema deverá contemplar relatórios diários e mensais com quantitativos gerais, quantitativos por tipo, detalhes das senhas, tempo médio de atendimento e auditoria. |

## 2. Ciclo de priorização (RN02 a RN04)

A especificação define que, a cada novo atendimento, considera-se uma senha **SP**, quando houver; em seguida uma **SE**, quando disponível; e então uma **SG**. O sistema aplica essa regra da seguinte forma:

- Se a última senha chamada foi **SP**, a vez é de **SE ou SG**. A SE é chamada antes da SG, e a SG só é chamada quando não há SE aguardando.
- Se a última senha chamada foi **SE ou SG**, ou se ainda não houve chamada no dia, a vez é da **SP**.
- Se a fila da vez estiver vazia, o sistema chama a próxima senha disponível, seguindo a mesma ordem de prioridade, sem esperar.
- Dentro de cada tipo, as senhas são chamadas por ordem de emissão (sequência `SQ`).

| Fila aguardando | Última chamada | Próxima |
|---|---|---|
| SP, SE, SG | nenhuma | SP |
| SE, SG | SP | SE |
| SG | SP | SG |
| SP, SG | SG | SP |
| SP | SP | SP (não há outra fila) |

Como a SE passa na frente da SG, uma sequência de SE pode atrasar a SG. Isso é aceitável porque a SE é rápida (em geral menos de 2 minutos), e o tempo de espera por tipo, nos relatórios, permite acompanhar o efeito.

## 3. Máquina de estados da senha

### 3.1 Estados

| Estado | Significado |
|---|---|
| `EMITIDA` | Senha gerada pelo Totem. |
| `AGUARDANDO` | Senha na fila, aguardando chamada. |
| `CHAMADA` | Primeira chamada realizada. |
| `CHAMADA_NOVAMENTE` | Segunda chamada realizada (RF09). |
| `EM_ATENDIMENTO` | Atendimento iniciado pelo atendente. |
| `ATENDIDA` | Atendimento finalizado. Estado final. |
| `NÃO_COMPARECEU` | Cliente não compareceu após as duas chamadas (RN09). Estado final. |
| `DESCARTADA` | Senha que estava em `AGUARDANDO` ao fim do expediente (RN08). Estado final. |

Os sete primeiros estados vêm da especificação. O estado `DESCARTADA` foi adicionado pelo grupo porque o PDF manda descartar as senhas ao fim do expediente, mas não prevê um estado para isso. Com ele, as senhas descartadas saem da fila e continuam registradas nos relatórios, o que permite medir quantas senhas o dia não conseguiu atender.

### 3.2 Diagrama

```mermaid
stateDiagram-v2
    [*] --> EMITIDA : cliente emite no Totem
    EMITIDA --> AGUARDANDO : senha entra na fila
    AGUARDANDO --> CHAMADA : atendente chama próxima senha
    AGUARDANDO --> DESCARTADA : fim do expediente (17h)
    CHAMADA --> CHAMADA_NOVAMENTE : cliente não compareceu, atendente chama novamente
    CHAMADA --> EM_ATENDIMENTO : cliente compareceu, atendente inicia
    CHAMADA_NOVAMENTE --> EM_ATENDIMENTO : cliente compareceu, atendente inicia
    CHAMADA_NOVAMENTE --> NÃO_COMPARECEU : cliente não compareceu após 2ª chamada
    EM_ATENDIMENTO --> ATENDIDA : atendente finaliza
    ATENDIDA --> [*]
    NÃO_COMPARECEU --> [*]
    DESCARTADA --> [*]
```

### 3.3 Transições

| De | Para | Evento | Quem executa | Registro |
|---|---|---|---|---|
| (início) | `EMITIDA` | Emissão no Totem | Cliente / Sistema | Data e hora de emissão |
| `EMITIDA` | `AGUARDANDO` | Entrada na fila | Sistema | — |
| `AGUARDANDO` | `CHAMADA` | Chamar próxima senha | Atendente | Atendente, guichê, 1ª chamada |
| `AGUARDANDO` | `DESCARTADA` | Fim do expediente | Sistema | Horário do descarte |
| `CHAMADA` | `CHAMADA_NOVAMENTE` | Chamar novamente | Atendente | 2ª chamada |
| `CHAMADA` | `EM_ATENDIMENTO` | Iniciar atendimento | Atendente | Início do atendimento |
| `CHAMADA_NOVAMENTE` | `EM_ATENDIMENTO` | Iniciar atendimento | Atendente | Início do atendimento |
| `CHAMADA_NOVAMENTE` | `NÃO_COMPARECEU` | Registrar não comparecimento | Atendente | Horário do registro |
| `EM_ATENDIMENTO` | `ATENDIDA` | Finalizar atendimento | Atendente | Finalização do atendimento |

Qualquer transição que não esteja nesta tabela é recusada pelo sistema.

### 3.4 Descarte ao fim do expediente (RN08)

- Às 17h, as senhas em `AGUARDANDO` passam para `DESCARTADA` e saem da fila.
- As senhas já chamadas (`CHAMADA` ou `CHAMADA_NOVAMENTE`) e os atendimentos em andamento seguem o fluxo normal até `ATENDIDA` ou `NÃO_COMPARECEU`.
- Depois das 17h, o sistema não emite nem chama novas senhas.
- Senhas `DESCARTADA` e `NÃO_COMPARECEU` não têm dados de atendimento, que permanecem em branco nos relatórios detalhados.
- Se o sistema estiver fora do ar às 17h, o descarte é executado assim que ele voltar.

## 4. Regra dos 5% (RN10)

Os cerca de 5% de senhas não atendidas são uma estatística histórica e não uma regra para sortear faltas. O sistema só marca uma senha como `NÃO_COMPARECEU` quando o cliente realmente não aparece após duas chamadas.

Os relatórios calculam a taxa real de não comparecimento e a comparam com a referência de cerca de 5%, mostrando se o dia ficou acima ou abaixo do histórico.
