# — 01 Requisitos Funcionais

Os requisitos funcionais descrevem as funcionalidades que o sistema nassauTickets deverá oferecer.

| ID | Requisito funcional |
|---|---|
| RF01 | O sistema deverá permitir a emissão de senha por meio do Totem de autoatendimento. |
| RF02 | O sistema deverá disponibilizar os tipos de senha Prioritária (SP), Geral (SG) e Retirada de Exames (SE). |
| RF03 | O sistema deverá gerar senhas no formato `YYMMDD-PPSQ`. |
| RF04 | O sistema deverá manter sequências de numeração independentes por tipo de senha, com reinício diário. |
| RF05 | O sistema deverá organizar as senhas em filas conforme seus tipos e regras de prioridade. |
| RF06 | O sistema deverá selecionar a próxima senha conforme o ciclo de priorização definido. |
| RF07 | O sistema deverá permitir que o atendente chame uma nova senha. |
| RF08 | O sistema deverá permitir que o atendente inicie e finalize um atendimento. |
| RF09 | O sistema deverá permitir que o atendente chame uma senha novamente, registrando a segunda chamada. |
| RF10 | O sistema deverá marcar a senha como `NÃO_COMPARECEU` após duas chamadas sem comparecimento do cliente. |
| RF11 | O sistema deverá atualizar automaticamente o Painel de chamadas. |
| RF12 | O Painel deverá apresentar as cinco últimas senhas chamadas e os respectivos guichês. |
| RF13 | O sistema deverá emitir áudio informando a prioridade, o número da senha e o guichê de atendimento. |
| RF14 | O sistema deverá permitir repetir a chamada sonora com a indicação "Última chamada". |
| RF15 | O sistema deverá permitir que qualquer guichê atenda qualquer tipo de senha. |
| RF16 | O sistema deverá respeitar o horário de funcionamento das 7h às 17h para emissão e chamadas de senhas. |
| RF17 | O sistema deverá permitir a conclusão dos atendimentos iniciados antes do encerramento do expediente. |
| RF18 | O sistema deverá descartar as senhas que permanecerem na fila ao final do expediente. |
| RF19 | O sistema deverá disponibilizar autenticação por login para o agente Atendente. |
| RF20 | O sistema deverá permitir que o perfil adicional de Gestor gerencie cadastros e acesse relatórios. |
| RF21 | O sistema deverá disponibilizar relatórios diários e mensais. |
| RF22 | O sistema deverá apresentar nos relatórios o quantitativo geral de senhas emitidas e atendidas. |
| RF23 | O sistema deverá apresentar nos relatórios os quantitativos de senhas emitidas e atendidas por tipo. |
| RF24 | O sistema deverá disponibilizar relatório detalhado contendo número e tipo da senha, data e hora de emissão, data e hora do atendimento e guichê responsável, quando aplicável. |
| RF25 | O sistema deverá apresentar o tempo médio de atendimento. |
| RF26 | O sistema deverá disponibilizar relatório de auditoria dos atendimentos. |
| RF27 | O sistema deverá registrar atendente, guichê, senha, horários da primeira e da segunda chamada (quando houver), início e finalização do atendimento. |
| RF28 | O sistema deverá permitir a interação anônima do cliente pelo Totem, sem exigir login. |

## Observações

- Para senhas não atendidas, os campos referentes ao atendimento deverão permanecer em branco nos relatórios detalhados.
- O Painel apresenta somente as cinco últimas senhas chamadas; a próxima senha não deve ser exibida antecipadamente, pois uma nova senha pode ser emitida entre a finalização de um atendimento e o acionamento do próximo.
- A especificação prevê um único atendente com perfil adicional de Gestor, responsável pelos cadastros e relatórios.