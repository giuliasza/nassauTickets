# — 02 Requisitos Não Funcionais

Os requisitos não funcionais descrevem características de qualidade, restrições técnicas e condições de operação esperadas para o nassauTickets.

## 1. Requisitos

| ID | Categoria | Requisito não funcional |
|---|---|---|
| RNF01 | Tecnologia | O frontend do sistema deverá ser desenvolvido utilizando React, conforme exigência da atividade. |
| RNF02 | Banco de dados | O sistema deverá utilizar MySQL 8.0 para persistir os dados de senhas, atendimentos e usuários. |
| RNF03 | Segurança e autenticação | O acesso às funcionalidades de atendente deverá exigir autenticação. As permissões de Gestor deverão ser disponibilizadas somente ao atendente designado para esse perfil adicional. |
| RNF04 | Integridade e consistência | O sistema deverá manter a integridade dos registros de senhas e atendimentos, evitando inconsistências nos estados e nas informações persistidas. |
| RNF05 | Concorrência | O sistema deverá tratar solicitações simultâneas de atendentes para chamar a próxima senha, impedindo que uma mesma senha seja atribuída a mais de um atendente. |
| RNF06 | Auditoria | O sistema deverá manter registros que permitam rastrear as chamadas e os atendimentos, incluindo atendente, guichê, senha e horários dos eventos previstos. |
| RNF07 | Disponibilidade | O sistema deverá permanecer disponível durante o horário de funcionamento do laboratório, das 7h às 17h. |
| RNF08 | Desempenho | O sistema deverá processar emissão, chamadas e atualização do Painel de forma adequada ao fluxo de atendimento, sem atrasos que prejudiquem a operação. |
| RNF09 | LGPD e privacidade | O sistema deverá considerar a proteção dos dados pessoais tratados, limitar o acesso às informações conforme os perfis e evitar exigir identificação do cliente na emissão anônima pelo Totem. |
| RNF10 | Acessibilidade | As interfaces do Totem, do terminal do atendente e do Painel deverão considerar condições de acessibilidade para permitir a utilização e compreensão das informações apresentadas. |
| RNF11 | Recuperação de falhas | O sistema deverá prever comportamento adequado diante de falhas no Backend ou no banco de dados, preservando a consistência dos registros e permitindo a retomada da operação. |

### 2 Segurança e auditoria (RNF03, RNF06)

O atendente só acessa o sistema mediante login e senha. Sem autenticação, nenhuma funcionalidade de atendente é liberada. O perfil de Gestor pertence a um único atendente, e as funções de cadastros e relatórios só são liberadas a ele. Essa permissão é verificada no backend a cada requisição, não apenas escondida na interface. O cliente é anônimo: o Totem e o Painel não exigem login nem coletam dados.

As senhas de login são armazenadas com hash (bcrypt ou Argon2), nunca em texto puro. A sessão usa token com expiração de 8 horas, equivalente a um expediente, e é encerrada no logout. A comunicação entre as telas e o backend usa HTTPS.

Para cada senha chamada, a auditoria registra atendente, guichê, senha, horário da primeira chamada, horário da segunda chamada (se houver), início e finalização do atendimento. Os registros são apenas inseridos, nunca alterados ou excluídos pela aplicação. Os horários são sempre gerados pelo servidor. A retenção é de 12 meses.

### 3 Disponibilidade (RNF07)

O sistema fica disponível das 7h às 17h, com meta de 99,5% de disponibilidade nesse período. Manutenções e atualizações ocorrem fora do expediente. É feito backup diário, também fora do expediente, com testes periódicos de restauração. Fora do horário de funcionamento, o Totem informa que o atendimento está encerrado e não emite senhas.

### 4 Desempenho e acompanhamento (RNF08)

O desempenho é quantificado com os dados que o sistema já registra (RF24 a RF27) e apresentado nos relatórios diário e mensal:

Indicador	Origem dos dados
Tempo médio de atendimento (geral e por tipo)	--> Início e finalização do atendimento
Senhas emitidas e atendidas (geral e por tipo) --> Estados das senhas
Senhas não atendidas (NÃO_COMPARECEU) e descartadas, comparadas à referência histórica de ~5% --> Estados das senhas
Tempo de espera (emissão até a primeira chamada) -->	Horário de emissão e da primeira chamada

Os limites de resposta adotados são: emitir uma senha e chamar a próxima em até 2 segundos, atualizar o Painel em até 3 segundos após a chamada e gerar o relatório diário em até 5 segundos. Para medir, o backend registra o tempo de resposta das operações. A validação é feita com uma simulação do fluxo do dia, usando os tempos de atendimento da RN05 e da RN06.

### 5 Concorrência (RNF05)

Quando dois ou mais atendentes solicitam a próxima senha quase ao mesmo tempo, cada senha é atribuída a um único atendente. A numeração diária por tipo também não repete números. Para isso, a seleção e a atribuição da senha ocorrem em uma única transação no MySQL, com bloqueio dos registros envolvidos. O número de sequência de cada tipo é gerado de forma atômica. As transições de estado só são aceitas se a senha ainda estiver no estado esperado. Se a operação falhar, a transação é desfeita e nada fica gravado pela metade.

### 6 LGPD e privacidade (RNF09)

O cliente é anônimo no Totem, e a senha não contém dado pessoal (formato YYMMDD-PPSQ). Os únicos dados pessoais tratados são os dos atendentes (identificação e login) e os registros de auditoria ligados a eles. O tratamento se justifica pelo legítimo interesse do laboratório em segurança e rastreabilidade.

O acesso é limitado por perfil: o atendente vê apenas o terminal de atendimento, e o Gestor acessa cadastros, relatórios e auditoria. O Painel exibe somente número da senha e guichê, sem nome de atendente. Logs técnicos não gravam senhas nem tokens, e os segredos de configuração ficam em variáveis de ambiente, com o arquivo .env no .gitignore.

Atendimentos e auditoria são mantidos por 12 meses e depois eliminados ou mantidos apenas de forma agregada. Cadastros de atendentes inativos são anonimizados quando deixam de ser necessários à auditoria.

### 7 Acessibilidade (RNF10)

A referência adotada é a WCAG 2.1 nível AA. As medidas principais são:

- Contraste: mínimo de 4,5:1 para texto em todas as telas.
- Totem: botões de pelo menos 48×48 px e fonte principal de pelo menos 24 px, com os três tipos de senha em botões grandes e bem espaçados.
- Painel: senha e guichê em fonte grande, legíveis à distância, com a chamada mais recente em destaque.
- Áudio e visual: toda chamada é anunciada em áudio e na tela (RF13 e RF14), o que atende pessoas com deficiência visual ou auditiva.
- Cor: nenhuma informação é transmitida só por cor; há sempre texto ou ícone.
- Terminal do atendente e área do Gestor: todas as ações acessíveis por teclado, com foco visível e campos e botões com rótulos para leitores de tela.
- Movimento e idioma: sem animações piscantes e com lang="pt-BR" nas páginas.

### 8 Comportamento diante de falhas (RNF11)

Nenhuma senha é emitida ou chamada sem que o registro tenha sido gravado. Se a gravação falhar, a operação é desfeita e o usuário é avisado.

|Totem | |Exibe "Sistema indisponível. Procure a recepção." e desabilita a emissão.|
|Painel| |Mantém a última lista conhecida com o aviso "Atualização indisponível" e tenta reconectar a cada 5 segundos.|
|Terminal do atendente|	|Exibe mensagem de erro, bloqueia as ações e preserva a tela atual.|

As mensagens são curtas, em português e sem detalhes técnicos. Quando o serviço volta, as telas retomam a operação sozinhas, sem recarregar a página. O estado das senhas está no banco e não na memória do backend, então senhas já emitidas e atendimentos em andamento continuam válidos após a falha. Ações do atendente não podem ser duplicadas por clique repetido ou reenvio. Se o sistema estiver fora do ar às 17h, o descarte das senhas em espera é executado assim que ele voltar.
