# Catálogo de ferramentas

Uma ficha por página. As funções citadas estão no `_logic.js` da ferramenta, salvo quando outro arquivo é indicado. Regras de negócio detalhadas em [`dominio.md`](dominio.md); problemas conhecidos em [`backlog-tecnico.md`](backlog-tecnico.md).

**Visão geral**

| Página | Seção (registro) | Prefixo de ids | Lê | Gera | Persistência |
|---|---|---|---|---|---|
| `edital.html` | sps · "Edital" | `ed` | PDF do formulário de abertura (SEI) | 6 blocos Athos, PDF | rascunho .json |
| `ponto_14.html` | sps · Ponto 14 | `p14` | PDF do formulário + Relatório de Inscritos (.xlsx/.csv) | 7 peças Athos, PDF | rascunho .json |
| `ponto_18.html` | sps · Ponto 18 | `p18` | Relatório de convocação para entrevistas (.xlsx) | documento + PDF, 7 blocos Athos, e-mails | rascunho .json |
| `ponto_20.html` | sps · Ponto 20 | `p20` | Classificação Final (.xlsx ou manual) + Inscritos (.xlsx) | tabela para copiar, CSV, textos | nenhuma |
| `ponto_26.html` | sps · Ponto 26 | (sem prefixo) | PDF do Edital de Classificação Final + Inscritos (.xlsx) | CSV de importação no Hércules | nenhuma |
| `residencia_convocacao.html` | residência | `cv` | PDF da Lista de dados + relatório de aprovados (.xlsx, opcional) | 6 blocos Athos, PDF | rascunho .json |
| `residencia_classificacao.html` | residência | `cf` | PDF da Lista de dados + PDF de notas (opcional) | 6 blocos Athos, PDF | rascunho .json |
| `residencia_hercules.html` | residência | `ed`/`li`/`rh` | PDF do Edital de Classificação Final + PDF da Lista de dados | CSV de importação no Hércules | nenhuma |
| `fluxo.html` | fluxo | `fx`/`fluxo-` | — (é o próprio documento) | PDF, cópia .json | **Supabase** + localStorage |
| `vagas_consulta.html` | gestão | `vg` | planilha de controle de vagas (.xlsx/.xlsm) | consulta na tela | **Supabase** + localStorage |
| `resultado_final.html` | externas · UE | `rf` | digitação | PDF real, CSV | localStorage + .json (sem nuvem desde a v3.24) |
| `index.html` | — | — | — | índice | — |
| `jogos.html`, `flappy.html`, `arkanoia.html` | (JOGOS) | — | — | — | localStorage (Flappy) |
| `residencia_ensalamento.html` | **fora do registro** | — | — | — | — |
| `ferramentas-site/lancanota.html` | **fora do portal** | `ln` | digitação | PDF (impressão) | nenhuma |

---

## Estágio — Seção de Processo Seletivo (`sps`)

### Gerador do Edital de Abertura — `edital.html`

| | |
|---|---|
| **Arquivos** | `edital_logic.js`, `edital_modelos.js` (gerado), `edital_unidades_sei.js` (gerado) |
| **Bibliotecas** | `vendor/pdf.*`. ⚠ **Não carrega `core.js`**: tem cópias locais (`pdfParaTexto`, `esc`, `$`) |
| **Passos** | (1) Envie o formulário respondido (PDF do SEI) → (2) Confira e ajuste as respostas → (3) Texto final do edital |

**Como funciona**
- O texto sai de **40 modelos oficiais** (`EDITAL_PARAS`), filtrados por 6 eixos definidos em `AXES_DEF`:
  - tipo de estágio, obrigatório ou não (só existe para Graduação);
  - modalidade, presencial ou on-line;
  - nível: Médio, Graduação ou Pós;
  - entrevista, com ou sem;
  - consulta durante a prova;
  - webcam (só para prova on-line sem consulta).
- Os campos editáveis ficam em `FIELDS`, com valor padrão, grupo e visibilidade por eixo.
- `parseFormulario` lê o PDF do formulário por rótulos. Há **dois modelos de formulário**, reconhecidos por `formatoDoFormulario`:
  - **antigo** (até 04/11/2026): rótulos em `LABELS`, fim em "Assinar e enviar para a unidade";
  - **novo** (desde a v3.27): "Formulário para solicitação de abertura de processo seletivo de estagiários(as)", com itens numerados (1.1 a 7). Rótulos em `LABELS_NOVO`, fim em "7. ENCAMINHAMENTO". No PDF, cada pergunta sai numa linha e só a opção escolhida na de baixo. `ajustarDadosNovo` converte para as chaves do antigo, e `aplicarDados` trata os dois, com ramos `novo` onde a regra muda.
- No modelo novo:
  - **Rótulos repetidos** ("Quantidade:", "Peso de cada questão:", "Quantidade de horas:", "Informar a quantidade…") são resolvidos pela ordem e pelo 3º elemento do rótulo (`antesDe`). Chaves com `_` são só marcos que cortam os textos de orientação.
  - **O travessão** de "segunda fase – entrevista" some na extração do PDF; a lista tem as variantes.
  - **Itens dispensados** pela resposta anterior (`ausenciaEsperada`: "Qual", "Especificar", 4.2 sem entrevista, quantidade com "Todos") não entram no aviso de pergunta não localizada.
  - **Unidade** (`aplicarUnidadeNovo`): vale o nome informado (1.1), em maiúsculas e marcado para conferência. O nome é comparado (`chaveUnidade`) com o da planilha para a sigla; divergência, sigla ausente (com sugestão por `siglasPorNome`) e nome em branco geram aviso.
  - **Consulta** (3.4) vale para as duas modalidades. A webcam (3.5) só decide o modelo on-line sem consulta; consulta + webcam usa o modelo com consulta, com aviso. A opção do travamento ("…, sem utilização de webcam") também contém a palavra "webcam", então é testada antes (corrigido na v3.28.1).
  - **Especificação da consulta** (3.4, "Especificar") preenche o campo `CONSULTA_ESPECIFICACAO` (desde a v3.28), ajustado por `ajustarEspecificacaoConsulta` e marcado para conferência.
  - **Composição:** usa o peso das objetivas informado (4º parâmetro de `sugestaoComposicao`) e avisa se a soma não der 10.
  - **Semestres** separados (`ordinalDoSemestre`): "0" ou em branco deixa vazio.
  - **"Incluindo empates"** na entrevista leva a `DESEMPATE_TEXTO` = convocar todos os empatados.
  - **Código de Ética** (5.2) não marca a caixa do Anexo I sozinho, por decisão do usuário. Ele aparece no quadro de conferência.
  - **Respostas sem lugar no edital** (1.2, 1.3, 1.4, observações do 3.3, 3.6, 5.2 e 6) vão para `respostasFormulario`: quadro "Outras respostas do formulário" na Etapa 2, só leitura, salvo no rascunho (campo opcional `respostasFormulario`).
- **Consulta durante a prova** (v3.28): o modelo só traz a frase fixa "Poderá haver consulta durante a realização da prova." (`FRASE_CONSULTA`). Com o campo `CONSULTA_ESPECIFICACAO` preenchido, `subTokens` completa a frase com ", restrita a: [texto]."; vazio, sai a frase do modelo, com aviso dinâmico em `reqEmptyAvisos`. O número do item vai para o rótulo do campo pelo registro de `corpoEditalHTML`. O padrão é "lei seca", usado quando há consulta sem especificação (formulário novo sem "Especificar", formulário antigo, rascunho anterior à v3.28), sempre com aviso. `camposParaConferir` também marca campos não obrigatórios ("confira" e contorno vermelho até a edição manual).
- A sigla da unidade sugere o nome por extenso (`nomeUnidadePorExtenso`). A sugestão fica **marcada para conferência** até a pessoa editar o campo.
- Prazo e duração da prova são lidos de textos livres ("3 (três) horas", "das 9h às 12h") por `lerDuracao`. O que não for entendido fica em branco, com aviso.

**Saídas**
- 6 blocos para o Athos (HTML com estilos em linha), "Copiar tudo", PDF por impressão e rascunho .json (`{ferramenta:'edital_abertura', versao:1, …}`).
- A cópia usa um ouvinte de `copy` com HTML limpo, o que evita a faixa cinza no editor do SEI. É a referência para cópias novas.

**Armadilhas**
- O campo Número do edital vem com `EDITAL N° $$(numerar automaticamente)%%`, que o Athos substitui ao salvar.
- O bloco de data sai como "Curitiba, … ." (as outras ferramentas tiraram a cidade e o ponto; ver backlog).
- O assinante padrão está em `FIELDS.ASSINANTE_*`.
- **A numeração muda com o modelo.** Na prova on-line entra a seção "DA REALIZAÇÃO DAS PROVAS", e da convocação para entrevista em diante tudo desce uma posição (cota 7.1.3 em vez de 6.1.3; classificação final 8.1 em vez de 7.1). Empate em branco também tira um subitem. Por isso nenhuma referência a item é fixa:
  - `corpoEditalHTML(registro)` anota o número que cada item recebeu (pelos campos do parágrafo e por `COTA`), e a ressalva da classificação final usa esse número;
  - os rótulos do formulário e os avisos da leitura pegam o número em `numerosDosItens()`. No `label` de `FIELDS`, o número se escreve `item:CAMPO` entre chaves duplas e é trocado por `rotuloCampo`;
  - ao acrescentar texto que cite outro item, use o mesmo registro, e nunca o número escrito à mão.

### Ponto 14 — Gerador do Edital de Ensalamento — `ponto_14.html`

| | |
|---|---|
| **Arquivos** | `ponto14_logic.js` (**ES5**: `var`/`function`; seções A–K) |
| **Bibliotecas** | `vendor/pdf.*`, `vendor/xlsx.min.js`, `core.js` |
| **Passos** | (1) Formulário de abertura (PDF do SEI) → (2) Relatório de inscritos (Fábrica de Provas) → (3) Confira e ajuste os dados → (4) Blocos para o Athos |

**Como funciona**
- Lê o formulário (`campoForm` + `normComMapa`, algoritmo diferente do Edital) para obter data, horário e local da prova.
- Filtra as inscrições **DEFERIDAS** e ordena em ordem alfabética (`localeCompare('pt-BR')`).
- Normaliza o endereço (`analisarEndereco`: logradouros, abreviaturas, UF, CEP; sem CEP, sai "CEP XXXXXX").
- Avisa quando o texto parece cortado (`pareceTruncado`).
- A tabela é editável, com arrastar e soltar.

**Saídas**
- 7 peças do Athos: 1, 2a "ENSALAMENTO", 2b unidade, 3 só o número SEI, 4 conteúdo, 5 data **sem cidade e sem ponto**, 6 assinatura.
- PDF (o cabeçalho é reconstruído) e rascunho .json (`ponto14-ensalamento`).

**Armadilhas**
- Ainda copia pelo método antigo (`copiarSelecaoViva` + `execCommand`), que pode gerar a faixa cinza no SEI.
- Usa `escapeHtml` dentro de `value="…"` e `aria-label`. Era bug latente com aspas, resolvido na v3.24 com o escape de aspas no core.
- O CSS `.ed-*` está duplicado do `edital.html`, com `.ed-j` alinhado à esquerda.
- Exporta por `module.exports` para testes em Node, mas os testes não estão no repositório.

### Ponto 18 — Convocação para Entrevista — `ponto_18.html`

| | |
|---|---|
| **Arquivos** | `ponto18_logic.js` (**ES5**; seções A–J), `tjpr_logo.js` |
| **Bibliotecas** | `vendor/xlsx.min.js`, `core.js` |
| **Passos** | (1) Relatório de convocação para entrevistas → (2) Alocar os convocados nos dias → (3) Dados da convocação → (4) Convocação gerada → (5) Blocos para publicar no Athos → (6) Lista de e-mails para o SEI |

**Como funciona**
- Lê o .xlsx (`lerPlanilha` + `localizarCabecalho`).
- Descarta reprovados, eliminados, desclassificados e ausentes.
- **Cota na nota mínima** (desde a v3.32; caixa `p18CotaNota`, marcada por padrão e escondida atrás do botão "Mais opções" do passo 1): a Fábrica marca como REPROVADO todo mundo abaixo de 6, inclusive o cotista admitido com nota até 20% inferior. `casoCotaAbaixoMinima` resgata a linha só com REPROVADO (nunca eliminado, desclassificado ou ausente), com reserva reconhecida no GRUPO CADASTRO (as quatro, VS inclusive) e nota da coluna PROVA de 4,80 a 5,99 (`NOTA_MINIMA` = 6; conta em centésimos inteiros). O resgatado entra pela nota (`encaixarPorNota`: antes do primeiro convocado com nota menor) e gera aviso nominal. Com a caixa desmarcada, o caso é descartado, também com aviso. Mudar a caixa vale para o próximo envio da planilha. A regra é própria do estágio: não usa a coluna "Mínima" nem o código da Convocação da Residência.
- A reserva vem do grupo do cadastro (`mapReserva`, sobre `TJPRCore.reconhecerReserva`).
- **Modelo de dados:**
  - cada candidato guarda um `diaId`;
  - os dias são entidades próprias (quadro `.bloco-dia`; tudo começa em "A atribuir");
  - as colunas DATA e HORÁRIO são **derivadas** da alocação.
- Avisa quando há empate na menor nota convocada.
- **Reordenar** (passo 2): `ordenarPorNota` e `ordenarPorNome` (v3.29) ordenam **dentro de cada bloco**, sem desfazer a alocação. A ordem alfabética usa `TJPRCore.normName` + `localeCompare('pt-BR')`, com linhas sem nome no fim. Nos blocos com horário por candidato que já tinham horários, ela refaz os horários na nova ordem (mesma conta de `preencherHorariosDoDia`) e informa o que fez em `p18NotaOrdenar`. A ordenação por nota mantém o horário de cada pessoa.
- Avisa quando falta o link da sala na modalidade on-line.
- **Endereço em várias linhas** (v3.25): o campo do passo 3 é um `textarea`. `enderecoHtml` transforma cada linha numa quebra (`<br>`) dentro do mesmo parágrafo ENDEREÇO:, com o ponto final só no fim da última. Uma linha que seja só URL vira link.
- **Um local por tabela** (v3.25, só no presencial): é a caixa `p18LocalPorTabela`, gravada em `estado.doc.localPorTabela`.
  - Cada dia passa a guardar `local` e `endereco`, digitados no próprio bloco do passo 2. Local e Endereço únicos do passo 3 ficam ocultos e guardados.
  - O documento sai com DATA, HORÁRIO, LOCAL e ENDEREÇO acima de **cada** tabela, sem coluna DATA (`colunasDoDia`). OBSERVAÇÕES saem uma vez, no fim.
  - Cada tabela vira um **grupo** (v3.25.1). O título é editável no cabeçalho do bloco (`p18TituloDia`) e vem preenchido com "Grupo N". Com `dia.titulo` vazio, vale o automático (`tituloAutomatico`/`tituloDoGrupo`/`rotuloDia`), que acompanha a ordem; um título editado fica fixo. Há aviso para título repetido.
  - No documento, cada grupo abre com o título em maiúsculas e negrito, à esquerda. Do segundo grupo em diante, um `<hr>` o separa do anterior; é uma tag de verdade porque o Athos descarta `style`.
  - Data repetida não gera alerta; o aviso só aparece quando data, local e endereço coincidem.
  - A modalidade on-line ou mista oculta a opção sem apagar a marcação. Veio de um pedido real: os 5 primeiros no gabinete e os demais na secretaria, no mesmo dia e horário.
- **Modalidade mista — presencial e on-line** (v3.34; `estado.doc.modalidade === 'Mista'`, `ehMista` / `usaGruposPorTabela`):
  - cada tabela vira um grupo com título editável ("Grupo 1", "Grupo 2"…), seletor de modalidade próprio (Presencial ou On-line, inclusive na barra de criação de data `#p18NovaMod`) e horários independentes;
  - grupo **Presencial** traz Local e Endereço; grupo **On-line** traz Local (plataforma) e escolhe entre `linkModo: 'unico'` (campo `link` impresso na linha `LINK:` acima da tabela) ou `linkModo: 'candidato'` (coluna `LINK` exibida apenas na tabela daquele grupo);
  - no Passo 3, Local, Endereço e Link únicos ficam ocultos e guardados; Observações seguem únicas no fim do documento e o Passo 6 gera a lista única de e-mails;
  - gera aviso para grupo on-line sem link, candidato sem link em grupo individual, grupos duplicados (mesma data, modalidade, local e endereço/link) e modalidade mista cujos grupos ficaram todos presenciais ou todos on-line.
- Expõe `window.__P18_TEST__` para testes automatizados.

**Saídas**
- Documento com logotipo (PDF por impressão).
- 7 blocos do Athos (os blocos 2 a 4 em texto puro, `BLOCOS_TEXTO_PURO`). No bloco 5 (conteúdo), `conteudoHtml(…, paraAthos)` põe `border="1" cellspacing="0" cellpadding="4"` na tabela, porque o Athos apaga o `style`. O bloco também ganha parágrafos vazios antes da frase de abertura, antes do miolo (DATA:), antes e depois de cada tabela (`comFolga`) e no fim (v3.30.1). O PDF do passo 4 não usa nada disso.
- Lista de e-mails separada por `; ` e assunto do e-mail.
- Rascunho .json (`ponto18`, **versao 2**, com migração da 1). É a referência de rascunho. Desde a v3.25, os dias levam `local`/`endereco` (e `titulo`, na v3.25.1; `modalidade`/`linkModo`/`link`, na v3.34) e o `doc` leva `localPorTabela`; rascunhos antigos abrem sem esses campos (padrão Presencial e link único).

**Referências para reaproveitar:** `ativarBotaoCalendario`, `ativarBotaoRelogio`, `embrulharComBotao`, `interpretarHora`/`fmtHora`, `copiarConteudoEm`.

### Ponto 20 — Edital de Classificação Final — `ponto_20.html`

| | |
|---|---|
| **Arquivos** | `ponto20_logic.js` (ES6, sem `'use strict'`) |
| **Bibliotecas** | `vendor/xlsx.min.js`, `core.js` |
| **Passos** | (1) Tabela 1, Classificação Final (.xlsx) **ou** "Informar classificação manualmente" → (2) Tabela 2, Relatório de inscritos → (3) Número do SEI → (4) Quantidade máxima de classificados (opcional) → (5) Entrevistas dispensadas (opcional) → resultados: Nome do documento, Classificação, Tabela, Data para colar no Athos, Assinatura |

**Como funciona**
- Cruza **todos** os classificados (antes de aplicar a quantidade máxima) por **inscrição** e, na falta dela, por nome normalizado. Lê `NASCIMENTO` da Tabela 2 e, como reserva, também da Tabela 1.
- Descarta REPROVADO, DESCLASSIFICADO e ELIMINADO (a regra dos 20% na nota mínima vale só na prova escrita, nunca na nota final).
- A reserva da Tabela 2 prevalece sobre a da Tabela 1. Os códigos 2.1.x vêm de `mapReserva`, sobre `TJPRCore.reconhecerReserva` (o reconhecimento único do portal).
- **Ordem de cotas e Decreto nº 527/2026** (desde a v3.33; `calcularClassificacaoCotas`, sobre `TJPRCore.compararRegrasChamamento`):
  - reconstrói a lista de mérito de todos os classificados (nota final decrescente, desempate pela data de nascimento; sem data, mantém a ordem de entrada e avisa se houver empate envolvendo cotista) e compara a classificação com o **Decreto nº 527/2026** (`decreto527`), com a **regra original da Decisão 11697384** (`original`) e com a **ordem de entrada** (`entrada`), aplicando depois a quantidade máxima (`maxNum`);
  - quando o Decreto nº 527/2026 alterar posições (§ 11 indígena → negros; § 12 sem indígenas nem negros → PcD → ampla), detalha as reversões e alterações no próprio selo `#p20StampWrap` (`.warn-list`), deixa a **Classificação ajustada (Decreto nº 527/2026)** selecionada por padrão na barra `#p20RegraCotasWrap` (`.upload-panel` + `.link-btn`/`.link-btn.forte`) e permite alternar na hora para a **Regra original** (e também para a **Ordem original da Tabela 1 / informada**, quando a entrada divergia da Decisão 11697384 — por exemplo, cotista identificado só na Tabela 2);
  - se o Decreto 527 não alterar nada mas a entrada divergir da sequência de cotas (ex.: Fábrica omitiu cota de candidato ou lista manual veio por mérito), alerta no selo e oferece na barra alternar entre a ordem corrigida pelas cotas e a ordem original de entrada;
  - candidatos posicionados em vaga VS (`2.1.4`) geram lembrete de que a cota vale apenas para Ensino Médio; candidatos fora do limite máximo cuja reserva não pôde ser conferida geram aviso; eventual caso de § 13 apenas alerta, sem reordenar;
  - linhas que mudaram de posição ganham destaque azul-petróleo claro (`.cota-ajustada`, `#e9f5f6`) **só na tela**, nunca na cópia nem no CSV.
- A coluna RESERVA só é suprimida quando está comprovadamente vazia na classificação selecionada (recalculada dinamicamente ao alternar a regra).
- **Modo manual:**
  - aceita texto colado (PDF, Excel ou Word) ou digitação linha a linha;
  - só nome e nota são obrigatórios;
  - a ordem é a das linhas (arrastar, Alt+↑/↓ ou "Ordenar por nota");
  - empates são desempatados pelo **mais velho** (data de nascimento da Tabela 2), sempre com aviso.
- **Entrevistas dispensadas:** inclui o aviso padrão abaixo da tabela (prévia e "Copiar tabela") e confere se a nota FINAL é igual à da PROVA.
- Expõe `window.__P20_TEST__` (`calcularClassificacaoCotas`) para testes.

**Saídas**
- Tabela via `TJPRCore.copyTableToClipboard`.
- CSV `ponto20_classificacao_final_AAAA-MM-DD.csv` (BOM, `;`, CRLF).
- Textos para o Athos.

**Armadilhas**
- `escAttr` local não escapa `'`.
- Há duas funções de lista de avisos (`listaHtml`, `listaAviso`).

### Ponto 26 — Arquivo para importar no Hércules — `ponto_26.html`

| | |
|---|---|
| **Arquivos** | `ponto26_logic.js` (ES6, sem `'use strict'`, **CRLF**, ids sem prefixo) |
| **Bibliotecas** | `vendor/pdf.*`, `vendor/xlsx.min.js`, `core.js` |
| **Passos** | (1) PDF do Edital de Classificação Final, extraído sozinho, ou colagem manual → (2) Relatório de Inscritos (.xlsx; .csv legado aceito) → Processar |

**Como funciona**
- O PDF é lido por `TJPRCore.pdfToText` + `pdfTextToTabela1Lines`, que remonta nomes quebrados em duas linhas e aceita vários códigos de reserva por linha.
- Cruza **só por nome** (`normName`), embora a Tabela 1 tenha a inscrição.
- As INDEFERIDAS são descartadas.
- A reserva do **cadastro prevalece** (`reservaTextoParaCotas`); o código do edital serve para conferência (`codigoEditalParaCotas`). Reserva desconhecida vira "N", **com aviso**.
- O CPF é recomposto com 11 dígitos (`normalizarCPF`) e o telefone fixo recebe o celular.

**Saída:** CSV `tabela_final_classificacao_AAAA-MM-DD.csv` com 11 colunas (`OUT_COLS`): Classificação, CPF, Nome do candidato, Nota final, E-mail, Telefone celular, Telefone fixo, PNE, VS, AFRO, INDÍGENA.

**Armadilhas:** a descrição no registro ainda diz "(CSV)" para a entrada de cadastro, mas hoje a ferramenta lê .xlsx.

---

## Residência (`residencia`)

As três ferramentas compartilham utilitários copiados (`semAcento`, `chaveNome`, `paraNumero` com digitação rápida, leitura de PDF por coordenadas, leitura da "Lista de dados dos inscritos"). Os grupos de cota são `ac`, `ppp`, `pcd` e `ind`.

**Dois formatos de lista de inscritos** (as três leem os dois, cada uma com a própria cópia do código):
- **Lista de dados** (o de sempre): `registroDaLinhaLista` usa a data de nascimento como marco do fim do nome. É tentada primeiro.
- **Planilha exportada do Excel** (desde a v3.30): colunas Nº, Modalidade (inscrição), CPF, Nome Completo, Descricao Necessidade, Celular e E-mail, **sem nascimento**. `reconhecerLista` só cai em `reconhecerPlanilha` quando a Lista de dados não reconhece nada; o retorno traz `formato:'lista'|'planilha'`.
  - A leitura é por coluna. `colunasDaPlanilha` acha o cabeçalho (só na 1ª página; vale para as seguintes) e o centro de cada coluna, e `celulasDaLinha` junta os trechos contínuos (vão > 8pt separa células) e manda cada um para a coluna de centro mais próximo. As células vêm centralizadas.
  - A descrição da necessidade quebra em várias linhas acima e abaixo do registro e é descartada. Pedaço de nome numa linha à parte vai para o registro mais próximo na mesma página (até 12pt), antes ou depois do nome.
  - Vírgula ou ponto e vírgula solto no fim do nome é retirado e listado em `ajustes`; linhas fora das colunas vão para `ignoradas`. Os dois aparecem no aviso do passo.
  - Sem nascimento, Convocação e Classificação dão um aviso único quando **nenhum** inscrito tem data (em vez de listar todos). No quadro de 7 colunas, linha com 7 campos é lida como formato com nascimento mesmo com o campo vazio (`lerQuadroLista`).

### Gerador do Edital de Convocação para Entrevista — `residencia_convocacao.html`

| | |
|---|---|
| **Arquivos** | `residencia_convocacao_logic.js` (ES6, `'use strict'`) |
| **Bibliotecas** | `vendor/pdf.*`, `vendor/xlsx.min.js`, `core.js` |
| **Passos** | (1) Lista de dados dos inscritos (PDF → quadro editável de 7 colunas; aceita o formato antigo de 6) + relatório de aprovados da Fábrica (.xlsx, opcional) → (2) Selecionar candidatos (todos começam desmarcados) → (3) Tabelas de convocação por cota → (4) Dados do edital → (5) Edital gerado |

**Regras**
- Todos entram na Ampla. O cotista aparece também na tabela da sua cota.
- Há uma única ordem de trabalho, e cada tabela é um recorte dela (`moverParaAoLadoDe`).
- A modalidade é mapeada por `reservaDaModalidade`, sobre `TJPRCore.reconhecerReserva`. A VS (2.1.4) **não** marca cota na Residência e gera aviso.
- **Desempate:** `reordenarPorNotaEIdade`, com a nota decrescente e, no empate, o mais velho pela data.
- O relatório da Fábrica é cruzado por nome (`cruzarComFabrica`): os aprovados já vêm marcados e com nota, e as pendências de monitoramento são sinalizadas. Nas Discursivas, "Corrigida" e "Corrigidas" são o valor normal.
- **Regra da cota na nota mínima** (desde a v3.26; caixa `cvCotaNota`, marcada por padrão): a Fábrica reprova todo mundo abaixo da mínima, inclusive o cotista. O cotista com nota ≥ 80% da coluna "Mínima" (`minimaCotaCentesimos`; 6 → 4,80) e abaixo dela vem marcado, com `cotaAbaixoMinima` no inscrito e no candidato, e aviso com nome, cota e nota. Com a caixa desmarcada, os mesmos casos ficam desmarcados e também geram aviso (`cotaIgnorada`). Sem a coluna "Mínima", vale `NOTA_MINIMA_PADRAO` (6), com aviso. A comparação é em centésimos inteiros, porque 6×0,8 dá 4,800000000000001 em ponto flutuante.
- **Cores só na tela** (`classeLinhaCota`; CSS na própria página): vermelho claro `#fbddd8` para `cotaAbaixoMinima`; azul claro `#d1e8eb` para os demais cotistas (no Passo 2, só os aprovados pela Fábrica; no Passo 3, todos). Com legenda acima das tabelas. Nada disso sai no edital.
- Excluir na tabela da Ampla remove o candidato de tudo; nas outras tabelas, só desmarca aquela cota.
- **Seleção de várias linhas** (modo de edição do Passo 3; objeto `selecao`): clique seleciona uma, Shift+clique pega o intervalo a partir da âncora, Ctrl/Cmd+clique soma ou tira uma linha. Clique comum dentro de um campo continua sendo digitação. A seleção vale para uma tabela por vez, e "Remover selecionados" segue a regra do ✕. A linha selecionada fica dourada; se for de cotista, a barra lateral guarda a cor da cota.
- Aviso no Passo 3 quando um candidato com `cotaAbaixoMinima` deixa de estar em todas as tabelas de cota.

**Saída:** 6 blocos do Athos (Times 11pt, estilos em linha), PDF e rascunho .json (`versao:2`; o campo `cotaAbaixoMinima` é opcional e rascunhos antigos abrem sem ele). O Bloco 3 sai só com o número do processo.

### Gerador do Edital de Classificação Final — `residencia_classificacao.html`

| | |
|---|---|
| **Arquivos** | `residencia_classificacao_logic.js` |
| **Bibliotecas** | `vendor/pdf.*`, `core.js` |
| **Passos** | (1) Lista de dados → (1.1, opcional) PDF de notas → (2) Selecionar → (3) Tabelas de classificação → (4) Dados do edital → (5) Edital gerado |

- **PDF complementar (v3.31):** `lerNotasEdital` usa o leitor local de PDF e as linhas por coordenadas da Residência. Lê tabelas com nome e nota, com ou sem ordem, horário e divisões por reserva. No edital de convocação, a coluna “NOTA” é a **nota da prova**. No resultado das entrevistas, é a **nota da entrevista**. Colunas com a etapa por extenso têm prioridade. Cabeçalhos ambíguos e linhas com nota ausente, ilegível ou fora de 0 a 10 geram aviso.
- **Cruzamento:** `cruzarNotasEdital` usa o nome completo normalizado. O Passo 2 pré-seleciona as correspondências únicas e mostra as notas importadas. Repetições entre tabelas contam uma vez. Homônimos, nomes ausentes e notas conflitantes ficam para conferência nos avisos. A modalidade continua vindo da lista de inscritos. O Passo 3 aproveita as notas da seleção, inclusive zero. Sem o PDF, a seleção e o preenchimento continuam manuais. O rascunho guarda as notas já processadas.
- **Regras:** a estrutura é a mesma da Convocação, com três notas: prova, entrevista e final (`calcularMedia`). Se a nota final for editada e não bater com a média, ela aparece sinalizada (`notaFinalDivergente`). O desempate usa a nota final.
- **Saída:** 6 blocos (o preâmbulo vem sem a linha do Tribunal, porque o Athos já a imprime), PDF e rascunho .json.
- **Armadilha:** o HTML diz que o Bloco 1 "não sai no PDF", mas `imprimirPdf` e `copiarTudo` o incluem.

### Gerar arquivo para importar no Hércules (Residência) — `residencia_hercules.html`

| | |
|---|---|
| **Arquivos** | `residencia_hercules_logic.js` (expõe `window.RH`) |
| **Bibliotecas** | `vendor/pdf.*`, `core.js` |
| **Passos** | (1) Edital de Classificação Final (PDF) → (2) Lista de dados dos inscritos (PDF) → (3) Cruzar e gerar |

**Regras**
- O edital é lido por blocos de proximidade vertical (`reconhecerEdital`). A nota final é o decimal mais à direita.
- A **ordem de chamamento** (Decisão 11697384 + **Decreto nº 527/2026**, desde a v3.33) é montada por `montarChamamento` e `compararChamamento` sobre `TJPRCore.ORDEM_VAGAS` e `TJPRCore.compararRegrasChamamento` (com `vsVale: false`), conforme [`dominio.md`](dominio.md).
- Quando as reversões entre cotas (§ 11 / § 12) alteram alguma posição, o selo `#stampWrap` lista cada vaga revertida (mostrada também em `Vaga (tipo)`, ex.: `3 — Negros → PcD (§ 12)`) e cada posição alterada, a barra `#rhRegraCotasWrap` (`.upload-panel` + `.link-btn`/`.link-btn.forte`) mantém a **Classificação ajustada (Decreto nº 527/2026)** selecionada por padrão com troca imediata para a **Regra original (sem reversão entre cotas)** (com confirmação se houver edições manuais na tabela), e as linhas alteradas recebem destaque azul-petróleo claro na tela (`.cota-ajustada`, fora do CSV). Falta de candidatos na Ampla com cotistas restantes (§ 13) gera apenas alerta no selo, sem reordenar.
- O cruzamento é por `chaveNome`, com aproximação controlada (`acharAproximado`).
- As cotas S/N vêm da **modalidade** da Lista (`modalidadeParaCotas`, sobre `TJPRCore.reconhecerReserva`). VS é forçado para "N".
- O CPF é completado com zeros e o telefone fixo recebe o celular.

**Saída:** CSV com as mesmas 11 colunas do Ponto 26 (`COLS_CSV`) e grade de conferência editável (`rh-edit-table`). O CSV reproduz o que está na tela.

**Armadilha:** o leitor da Lista tem 6 colunas, **sem nascimento**. Colar o quadro de 7 colunas da Convocação desloca os dados.

### `residencia_ensalamento.html` (órfã)

Página reservada ("Em desenvolvimento"), **sem `_logic.js` e fora de `FERRAMENTAS`**: nenhum menu leva até ela. Antes de construir a ferramenta, decida com o usuário se ela deve existir.

---

## Fluxo de Processo Seletivo (`fluxo`)

### Editor do Fluxo — `fluxo.html`

| | |
|---|---|
| **Arquivos** | `fluxo_logic.js` (ES6; expõe `window.Fluxo`). Usa `body.pagina-larga` |
| **Bibliotecas** | nenhuma. ⚠ Não carrega `core.js` |

**Como funciona**
- O quadro **é** o documento: cada linha traz fase (com cor), atividade, responsáveis, número da etapa e as marcações **Ponto**, **Tag** e **Vinculação**.
- As células são `contenteditable` (colagem só em texto puro; Enter bloqueado).
- As linhas se movem com setas, arrasto ou Alt+setas. Excluir oferece "Desfazer".
- **Fonte da verdade:** a nuvem (`carregar` tenta a nuvem, depois a cópia local, depois o `QUADRO_SEMENTE`).
- **Gravação:** salva sozinho 1 segundo depois de cada mudança (`agendarGravacao`), além do botão Salvar. Vale a última gravação.
- **Saídas:** PDF A4 paisagem e cópia de segurança .json (restaurar sobrescreve o quadro para todos, com confirmação).
- **Contrato:** `{version:4, savedAt, rows:[{phase,color,activity,owners,stage,classifications}]}`, com chaves **em inglês** de propósito. Ver [`nuvem-supabase.md`](nuvem-supabase.md).

---

## Divisão de Gestão (`gestao`)

### Consulta de Vagas Disponíveis por Unidade — `vagas_consulta.html`

| | |
|---|---|
| **Arquivos** | `vagas_consulta_logic.js` (expõe `window.VagasConsulta`) |
| **Bibliotecas** | `vendor/xlsx.min.js`. ⚠ Não carrega `core.js` |

**Como funciona**
- **Busca:**
  - por sigla, comarca, tipo ou nome;
  - todos os termos precisam bater (AND);
  - a pontuação favorece a sigla exata;
  - filtros por entrância e por Gab/Sec;
  - paginação de 80 em 80;
  - comparação lado a lado das unidades marcadas.
- **Planilha de controle** (.xlsx/.xlsm):
  - aba `HERC_VPU` (Sigla e NomeUnidade);
  - aba `GERAL`, com 3 linhas de cabeçalho e os grupos DISPONIBILIZADAS, OCUPADAS, PROVIS_DISP e PROVIS_OCUP, cada um com EM, G e PG, além das colunas SIGLA, ENTRANCIA etc.;
  - se faltar uma coluna, aparece erro explícito.
- **Cálculo:** vagas livres = `max(0, disponibilizadas − ocupadas)`. `formatarPrazo` entende o número de série do Excel.
- **Atualização:** enviar a planilha **substitui tudo para todos**, depois da prévia e do "Confirmar".

---

## Unidades Externas (`externas`)

### Criação da tabela de resultado final — `resultado_final.html`

| | |
|---|---|
| **Arquivos** | `resultado_final_logic.js` (seções A–H; expõe `window.ResultadoFinal`), `tjpr_logo.js`, `edital_unidades_sei.js` |
| **Bibliotecas** | nenhuma. **Não carrega `core.js` de propósito**: foi pensada para poder ser hospedada sozinha. O CSS próprio (`rf-`) fica na página |
| **Passos** | Como deseja começar? (novo ou continuar) → (1) Informações básicas (unidade com autocompletar a partir de `UNIDADES_SEI`, SEI) → (2) Tabela de candidatos (sempre em edição) → (3) Finalizar preenchimento → (4) Documentos |

**Para que serve:** a comarca ou unidade que conduz o próprio processo seletivo informa as notas **sem** usar a Fábrica de Provas. O resultado sai no modelo do Relatório de Classificação Final, com colunas iguais às da Tabela 1 do Ponto 20.

**Regras**
- `RESERVAS`: rótulos por extenso que o reconhecimento do core (`TJPRCore.reconhecerReserva`, usado pelo Ponto 20) entende sem aviso.
- Avisos: nota final divergente, inscrição repetida, nota fora de 0–10, empate sem data.
- Ordenação por nota (desempate pela idade) ou alfabética.
- "Finalizar" valida (unidade, SEI completo, ao menos um candidato), trava a edição e libera os documentos. "Editar" destrava.

**Saídas**
- **PDF de verdade** (`construirPdf`) em formato documentado para leitura por máquina: cabeçalho fixo e colunas CLASSIFICAÇÃO | INSCRIÇÃO | NOME | E-MAIL | PROVA | ENTREVISTA | FINAL | RESERVA | NASCIMENTO.
- CSV aceito pelo Ponto 20.
- Rascunho no localStorage (`tjpr_resultado_final_rascunho_v1`, gravado 1 segundo depois de cada mudança) e em .json (`pacoteAtual`/`aplicarPacote`).

**Sem nuvem (desde a v3.24):** nada é enviado pela internet. Até a v3.23, cada preenchimento era gravado no Supabase (`resultado_final_unidades`), com uma área administrativa atrás de PIN. Isso saiu para não manter dados pessoais de candidatos numa base compartilhada. Ver [`nuvem-supabase.md`](nuvem-supabase.md) para a limpeza da base.

**Rodapé:** variante própria do aviso, voltada à unidade: "O documento gerado é um apoio de trabalho — a conferência das notas e da classificação é responsabilidade da unidade."

**Armadilhas**
- A `rf-tabela` está sem CSS de arrasto (BT-11).
- A página não carrega o `core.js`. Para atributos, use o `escAttr` local.

---

## Moldura e zona secreta

| Página | Notas |
|---|---|
| `index.html` | Índice por seções (`.tool-sections`). O cartão "Próxima ferramenta" da SPS é a porta secreta: 10 cliques seguidos (com menos de 1,5 s entre eles) levam a `jogos.html` |
| `jogos.html` + `jogos.js` | Grade de jogos (`.tool-grid[data-registro="jogos"]`) |
| `flappy.html` + `flappy_logic.js` | Flappy Bird em ASCII. Recordes no localStorage (`tjpr_flappy_scores`) |
| `arkanoia.html` | Iframe de um build Godot hospedado em outro repositório do GitHub Pages. O "ranking global" é do jogo externo, não deste projeto |

Os rodapés dos jogos repetem o aviso das ferramentas, que fala em "lançamento no Hércules".

---

## Fora do portal (`ferramentas-site/`)

Páginas autônomas, sem registro, sem `core` e sem versionamento. A ficha de cada uma está em [`../ferramentas-site/LEIAME.md`](../ferramentas-site/LEIAME.md).

| Página | O que faz |
|---|---|
| `lancanota.html` | Lançamento de Notas: a unidade digita nome e nota dos candidatos e salva um PDF em ordem alfabética |
