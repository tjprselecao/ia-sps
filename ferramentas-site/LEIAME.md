# ferramentas-site/

Páginas autônomas mantidas junto com o portal, mas que **não fazem parte dele**:

- não entram no registro (`ferramentas.js`) nem no índice;
- **não entram no versionamento**: mudar um arquivo daqui não altera `VERSAO_APP` nem ganha entrada no `CHANGELOG`;
- não carregam `core.css`, `core.js` nem `layout.js`. Cada página é um arquivo único, com CSS, logotipo e lógica embutidos.

Elas ficam no repositório para estarem acessíveis e para servirem de contexto às IAs que as editarem.

## O que continua valendo (regras do `AGENTS.md`)

- Sem dependências externas: nada de CDN, fonte ou script por URL.
- Dados de candidatos nunca saem do navegador.
- Escapar tudo o que vem do usuário antes de inserir no HTML.
- Cores do Manual de Marca do TJPR, textos em português do Brasil e nenhum aviso silencioso.
- Repositório público: sem dados reais, senhas ou chaves.
- Preservar o estilo do arquivo (estas páginas usam ES6: `const`, arrow functions).

## O que não se aplica

- Rodapé padrão do portal, cabeçalho do `layout.js` e classes do `core.css`.
- Versão e changelog. O commit leva só um título descritivo, sem número de versão.

## Páginas

### Lançamento de Notas — `lancanota.html`

Formulário para a unidade lançar as notas dos candidatos e salvar um PDF com o resultado.

| Item | Detalhe |
|---|---|
| Prefixo de ids | `ln` |
| Entradas | Digitação: nome da unidade, número do SEI (máscara `0000000-00.0000.8.16.0000`), responsável pelo preenchimento, e lista de candidatos com nome e nota |
| Saída | PDF pela impressão do navegador (`window.print`), em A4, com o nome do arquivo sugerido `Notas_SEI_<números do SEI>` |
| Documento | Logotipo do TJPR, cabeçalho ("LANÇAMENTO DE NOTAS", SEI, unidade em maiúsculas), tabela ORDEM/NOME/NOTA em ordem alfabética e rodapé com o responsável, a data e a hora |
| Persistência | Nenhuma: tudo fica na memória da página |

**Regras**
- Nota de 0 a 10, com duas casas decimais. A digitação rápida segue a regra dos geradores do portal (`paraNumero`): `33` vira 3,30; `90` vira 9,00; `725` vira 7,25; `10` vira 10,00.
- Os candidatos são ordenados por nome (`ordenarAlfabeticamente`, `localeCompare` pt-BR, sem diferenciar acentos ou maiúsculas). Ao salvar, a tabela da tela também é reordenada e as notas são normalizadas.
- `validar` exige os três campos do Passo 1, nome e nota em toda linha preenchida e ao menos um candidato. Os erros aparecem na caixa `lnAviso`, com o número da linha.
- Enter no nome pula para a nota; Enter na nota da última linha cria uma linha nova.

**Armadilhas**
- O logotipo (`LOGO_TJPR`) é uma cópia em base64 do `tjpr_logo.js` do portal. Se o logo oficial mudar, atualize as cópias (`tjpr_logo.js`, `lancanota.html`, `lancanota_v2.html` e `lancanota_v3.html`).
- O `esc` local escapa aspas, então serve também para valor de atributo.

### Lançamento de Notas (versão 2) — `lancanota_v2.html`

Versão 2 da ferramenta, mantida ao lado de `lancanota.html` para comparação. Preserva a lógica de validação, digitação rápida e ordenação alfabética, com as seguintes evoluções:
- **Visual e introdução:** adaptado ao padrão da página **Estagiário - TJPR** (`Open Sans` + `Lato`, paleta institucional, cartões com sombra suave, cantos de `1px`, contêiner escopado `#tjpr-lancanota` para uso embutido no site do TJPR), com faixa de abertura compacta e guia rápido do fluxo até a juntada no SEI!TJPR e encaminhamento à Divisão de Estágio (DSERFTA).
- **Etapa da avaliação (`lnEtapa`, obrigatório):** campo dropdown para informar se as notas são da **Prova escrita** ou da **Entrevista**; entra no cabeçalho do documento (`LANÇAMENTO DE NOTAS — PROVA ESCRITA` / `ENTREVISTA`) e no nome do arquivo (`Notas_SEI_<números>_Prova_Escrita.pdf` / `Notas_SEI_<números>_Entrevista.pdf`).
- **PDF 1.4 direto (sem impressão do navegador):** gera e baixa o arquivo `.pdf` diretamente em A4 retrato (mesma técnica de `construirPdf` em `resultado_final_logic.js`), com fontes nativas `Helvetica` / `Helvetica-Bold` (texto selecionável/pesquisável), logotipo oficial em JPEG embutido, paginação automática para listas longas e sem cabeçalhos nem rodapés do navegador.
- **Cache automático e rascunho `.json`:** grava automaticamente o preenchimento no `localStorage` do navegador (chave `tjpr_lancanota_v1`, restaurado ao reabrir a página e apagado em "Limpar tudo") e oferece barra discreta acima do Passo 1 com **Salvar rascunho (.json)** (`{ ferramenta: "lancanota", versao: 1, ... }`) e **Abrir rascunho** (com validação de formato e aviso visível para arquivos inválidos).
- **Compatibilidade com o Liferay do TJPR (armadilha importante):** o filtro anti-XSS do Liferay remove literalmente a sequência `innerHTML = ` de dentro de blocos `<script>` ao salvar conteúdo HTML no CMS (causando erro de sintaxe e travando o script inteiro), o editor insere `&nbsp;` em `<div>` vazias e o roteador SPA (SennaJS) pode interceptar cliques em `<a>`. Por isso `lancanota_v2.html` não usa `innerHTML` em nenhum ponto (monta tudo com `createElement`, `textContent` e `appendChild`), limpa as caixas vazias ao iniciar, escopa todos os tokens e regras CSS dentro de `#tjpr-lancanota`, usa `data-senna-off="true"` no download do PDF e do rascunho (além de oferecer link clicável de reserva), exibe erros de validação também logo abaixo do botão Baixar PDF (`#lnAvisoPdf`, com `scroll-margin-top: 140px` por causa do cabeçalho fixo do portal), reserva `88px` de margem inferior para a barra de cookies e delimita o trecho colável com `<!-- INÍCIO DO BLOCO PARA COLAR NO LIFERAY -->` ... `<!-- FIM DO BLOCO PARA COLAR NO LIFERAY -->`.

### Lançamento de Notas (versão 3) — `lancanota_v3.html`

A V3 mantém o PDF, a digitação rápida, a chave local e o formato de rascunho da V2. O bloco para o Liferay continua entre os comentários de início e fim. Copie também o estilo e o script. As três opções são botões de rádio em cartões com animações CSS curtas que respeitam a preferência de redução de movimento.

- **Criar manualmente** abre a edição da V2. Ao recuperar um rascunho, a página já mostra a edição.
- **Importar planilha** aceita XLSX, XLSM, ODS, CSV e TSV. No Google Planilhas, baixe a planilha como XLSX ou copie as células. Para XLS antigo, salve como XLSX ou use a colagem. Se houver várias abas, selecione a desejada.
- **Colar tabela** aceita células separadas por tabulação ou texto delimitado por ponto e vírgula ou vírgula. Em CSV com separador de vírgula, coloque notas decimais com vírgula entre aspas.

`lerPlanilha` e `lerTexto` produzem a mesma matriz com os números de linha da origem. `localizarCabecalho` compara as primeiras 15 linhas preenchidas sem distinguir acentos ou maiúsculas. Confira a primeira linha de dados e o mapeamento. Se houver várias colunas de nota, a escolha é manual. Sem títulos, a ferramenta pode sugerir as colunas pelo conteúdo da primeira linha de uma tabela de duas colunas.

`revisarLinhas` mostra a origem das pendências, ajustes e exclusões. Nomes repetidos são mantidos. `tratarNota` interpreta valores de 0 a 10 com ponto ou vírgula e mostra a conversão para duas casas. Atalhos como 90 e 725 só se aplicam à digitação manual. Notas inválidas ficam em branco na edição e impedem a geração do PDF até a correção. A lista atual só é substituída após confirmação. O rascunho guarda os campos do processo e a tabela editável, sem o arquivo original nem as demais colunas.

**Leitura local.** Para manter pequeno o bloco colável, `abrirZip` usa `DecompressionStream('deflate-raw')` do navegador, confere o CRC e lê XML com `DOMParser`. Em navegadores sem esse recurso, use CSV, TSV ou colagem. A ferramenta lê resultados salvos de fórmulas e sinaliza a necessidade de conferência. Não executa macros nem recalcula fórmulas. Arquivos protegidos precisam ser exportados sem senha. Limites de leitura de 16 MiB por arquivo, 24 MiB por parte XML descompactada, 5.000 linhas preenchidas e 512 colunas por tabela.

**Teste no Liferay.** Após salvar no editor, reabra a página publicada e teste a seleção dos três cartões, a importação, os avisos, o rascunho e o download do PDF com dados fictícios. O aviso inicial permanece visível se o script não iniciar.

**Artigo do TJPR.** Em 11/12/2026, o artigo publicado continha a V2. O mesmo conteúdo abriu no [publicador da seção Estagiário](https://www.tjpr.jus.br/estagiario-novo/-/asset_publisher/A2u4o21KAUwp/content/notaspse/14681) e no [publicador de Notícias pelo ID](https://www.tjpr.jus.br/noticias/-/asset_publisher/9jZB/content/id/117074820). O identificador amigável é `notaspse`, mas a rota isolada `/notaspse` devolveu 404. A [busca pelo número do artigo](https://www.tjpr.jus.br/search?q=117074814) também permite localizá-lo.
