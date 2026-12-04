# — 04 Casos de Uso

Este documento apresenta os casos de uso identificados para o sistema nassauTickets, seus atores principais e seus objetivos.

## 1. Agentes

| Ator | Descrição |
|---|---|
| Cliente (AC) | Emite senha anonimamente pelo Totem e acompanha as chamadas no Painel. |
| Atendente (AA) | Realiza login, chama senhas e executa os atendimentos nos guichês. |
| Gestor | Perfil adicional de um único atendente, responsável por cadastros e relatórios. |

O Agente Sistema (AS) representa o funcionamento interno da aplicação e, por isso, não é listado como ator externo nos casos de uso.

## 2. Lista de casos de uso

| ID | Caso de uso | Ator principal | Objetivo |
|---|---|---|---|
| UC01 | Emitir senha | Cliente (AC) | Permitir que o cliente emita uma senha pelo Totem, escolhendo o tipo de atendimento disponível. |
| UC02 | Consultar painel de chamadas | Cliente (AC) | Permitir que o cliente acompanhe as últimas senhas chamadas e seus respectivos guichês. |
| UC03 | Realizar login | Atendente (AA) / Gestor | Permitir a autenticação do atendente e o acesso às funcionalidades autorizadas para seu perfil. |
| UC04 | Chamar próxima senha | Atendente (AA) | Solicitar ao sistema a próxima senha conforme o ciclo de priorização e associá-la ao guichê do atendente. |
| UC05 | Chamar senha novamente | Atendente (AA) | Repetir a chamada de uma senha quando o cliente não comparecer à primeira chamada. |
| UC06 | Iniciar atendimento | Atendente (AA) | Registrar o início do atendimento após o cliente comparecer ao guichê. |
| UC07 | Finalizar atendimento | Atendente (AA) | Registrar a conclusão do atendimento. |
| UC08 | Gerenciar cadastros | Gestor | Permitir ao usuário com perfil adicional de Gestor realizar o gerenciamento de cadastros. |
| UC09 | Gerar relatórios | Gestor | Permitir a geração de relatórios diários e mensais sobre senhas e atendimentos. |
| UC10 | Consultar histórico de atendimentos | Gestor | Permitir a consulta dos registros históricos de atendimentos e chamadas. |

## 3. Relação com os requisitos

| UC | Requisitos funcionais | Regras de negócio |
|---|---|---|
| UC01 | RF01–RF04, RF16, RF28 | RN01, RN07, RN11 |
| UC02 | RF11–RF14 | RN13 |
| UC03 | RF19, RF20 | RN14 |
| UC04 | RF05–RF07, RF15, RF16 | RN02–RN04, RN12 |
| UC05 | RF09, RF10, RF14 | RN09 |
| UC06 | RF08, RF27 | — |
| UC07 | RF08, RF17, RF27 | RN08 |
| UC08 | RF20 | RN14 |
| UC09 | RF21–RF25 | RN15 |
| UC10 | RF26, RF27 | RN15 |

### 4 Cadastros do Gestor (UC08)

O Gestor gerencia dois cadastros:

| Cadastro | Dados principais | Operações |
|---|---|---|
| Atendentes | Nome, login, senha e indicação do perfil de Gestor | Cadastrar, consultar, editar e inativar |
| Guichês | Identificação (número ou nome) | Cadastrar, consultar, editar e inativar |

- Só um atendente pode ter o perfil de Gestor. O sistema recusa a designação de um segundo.
- Atendentes e guichês com histórico são **inativados**, não excluídos, para preservar a auditoria e os relatórios.
- Um guichê em uso não pode ser inativado.

### 5 Associação do atendente ao guichê (UC04)

- Depois do login, o atendente escolhe um guichê livre entre os cadastrados e ativos.
- Um guichê só pode ter um atendente por vez. Se o guichê escolhido já estiver ocupado, o sistema recusa a escolha.
- O guichê é liberado quando o atendente encerra a sessão.
- Todas as chamadas e atendimentos do atendente ficam vinculados a esse guichê, o que alimenta o painel e a auditoria.
- Um guichê com uma senha em chamada ou em atendimento não pode chamar outra senha até concluí-la.