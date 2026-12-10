# Portal de Ferramentas da DSERFTA

Ferramentas web de apoio aos processos seletivos de **estágio** e **residência jurídica** do Tribunal de Justiça do Estado do Paraná (TJPR). São mantidas pela **DSERFTA** (Divisão de Seleção de Estagiários e Residentes, Formação de Talentos e Ambientação), da SGP/CDHO.

> **Não é um sistema oficial do TJPR e está em fase de testes.** Quem usa o portal deve conferir os dados gerados antes de lançá-los em qualquer sistema oficial (Athos, SEI, Hércules).

## Para que serve

Cada etapa de um processo seletivo exige documentos padronizados, montados a partir de PDFs do SEI e de relatórios da Fábrica de Provas. Feito à mão, esse trabalho é repetitivo e sujeito a erro de digitação, de cruzamento de listas e de aplicação de cotas.

O portal automatiza essa montagem. As ferramentas:

- leem PDFs do **SEI** e planilhas da **Fábrica de Provas**;
- cruzam os dados dos candidatos entre as fontes;
- aplicam as regras de reserva de vagas (cotas) e de desempate;
- geram o resultado em blocos para colar no **Athos**, em PDF, em listas de e-mail ou em CSV para importar no **Hércules**.

### Princípios

- **Dados de candidatos não saem do computador.** Todo o processamento acontece no navegador. Só o Editor do Fluxo e a Consulta de Vagas usam a nuvem, e nenhum dos dois guarda dados de candidatos.
- **Nada é corrigido em silêncio.** Ajuste automático, valor não reconhecido, linha descartada ou empate resolvido gera um aviso visível, com o texto original quando for o caso.
- **A pessoa confere e decide.** Os campos lidos dos arquivos ficam editáveis antes de qualquer saída.

## Ferramentas

As ferramentas seguem as etapas numeradas ("pontos") do fluxo do processo seletivo.

### Estágio

| Etapa | Ferramenta | Função |
|---|---|---|
| Abertura | **Edital de Abertura** (`edital.html`) | Lê o formulário de abertura do SEI e monta o edital em 6 blocos para o Athos, escolhendo o modelo conforme tipo de estágio, nível, modalidade, entrevista e consulta. |
| Ponto 14 | **Edital de Ensalamento** (`ponto_14.html`) | Lê o formulário e o relatório de inscritos, filtra os deferidos, normaliza endereços e gera o edital de ensalamento em 7 peças para o Athos. |
| Ponto 18 | **Convocação para Entrevista** (`ponto_18.html`) | Lê o relatório de convocação, distribui os candidatos pelos dias de entrevista e gera o documento, os blocos do Athos e a lista de e-mails. |
| Ponto 20 | **Edital de Classificação Final** (`ponto_20.html`) | Cruza a classificação com o relatório de inscritos (ou aceita digitação manual) e gera a tabela final, o CSV e os textos para o Athos. |
| Ponto 26 | **Arquivo para o Hércules** (`ponto_26.html`) | Extrai a classificação do PDF do edital, cruza com o cadastro e gera o CSV de importação no Hércules. |

### Residência

| Ferramenta | Função |
|---|---|
| **Edital de Convocação para Entrevista** (`residencia_convocacao.html`) | Lê a lista de inscritos e o relatório da Fábrica, aplica a regra de cotas e a nota mínima e gera o edital em 6 blocos para o Athos. |
| **Edital de Classificação Final** (`residencia_classificacao.html`) | Reúne as notas de prova e entrevista, calcula a média, desempata e gera o edital de classificação por cota. |
| **Arquivo para o Hércules** (`residencia_hercules.html`) | Cruza o edital de classificação com a lista de inscritos, monta a ordem de chamamento e gera o CSV de importação. |

### Fluxo e gestão

| Ferramenta | Função |
|---|---|
| **Editor do Fluxo** (`fluxo.html`) | Quadro editável com as fases, atividades e responsáveis do processo seletivo, compartilhado pela nuvem; exporta PDF e cópia de segurança. |
| **Consulta de Vagas** (`vagas_consulta.html`) | Lê a planilha de controle de vagas e permite buscar e comparar as vagas livres por unidade. |

### Unidades externas

| Ferramenta | Função |
|---|---|
| **Tabela de Resultado Final** (`resultado_final.html`) | Permite que a unidade que conduz o próprio processo seletivo digite as notas e gere o resultado no modelo de Classificação Final, em PDF e CSV, sem enviar dados à nuvem. |

## Como usar

1. Abra a página inicial (`index.html`) e escolha a ferramenta no menu.
2. Exporte o relatório necessário da Fábrica de Provas em `.xlsx`, **sem editá-lo**, ou baixe o PDF do SEI.
3. Envie o arquivo na ferramenta e siga os passos da página.
4. Confira os avisos e ajuste os campos que precisarem.
5. Copie os blocos para o Athos, baixe o PDF ou o CSV.

Nas ferramentas com rascunho (Edital de Abertura, Pontos 14 e 18, Residência), é possível baixar um arquivo `.json` e reabri-lo depois. As demais não guardam nada: ao recarregar a página, o trabalho se perde.

## Como rodar

O portal é um site estático. Não há instalação, build nem dependências.

- **Mais simples:** dê duplo clique em `index.html`. Tudo funciona direto do disco (`file://`), exceto o que depende de rede (Editor do Fluxo e Consulta de Vagas).
- **Com servidor local**, na raiz do projeto:

  ```
  python3 -m http.server 8000
  ```

  e abra `http://localhost:8000/`.

Para testar, use **arquivos fictícios**. Nunca coloque planilhas ou PDFs reais no repositório: ele é público.

## Como é feito

- **HTML, CSS e JavaScript puros**, sem build, framework, npm ou CDN. As bibliotecas (leitura de PDF e de planilhas) ficam locais, em `vendor/`.
- Cada ferramenta é uma página `.html` com sua lógica em `<nome>_logic.js`.
- Todas compartilham uma base comum:

  | Arquivo | Papel |
  |---|---|
  | `core.css` | Identidade visual do TJPR e componentes compartilhados |
  | `core.js` | Utilitários compartilhados (`TJPRCore`): leitura de PDF e planilha, reconhecimento de cotas, cópia para a área de transferência |
  | `ferramentas.js` | Registro único das seções e ferramentas, além da versão do portal (`VERSAO_APP`) |
  | `layout.js` | Monta cabeçalho, menu e índice a partir do registro |
  | `changelog.js` | Histórico de versões exibido ao clicar no número da versão |

- Publicado pelo **GitHub Pages**, a partir de um repositório público.
- **Não edite à mão** os arquivos gerados: `edital_unidades_sei.js`, `edital_modelos.js`, `tjpr_logo.js` e `vendor/*`. A documentação explica como cada um é produzido.

## Documentação

Todo o conhecimento do projeto está em [`docs/`](docs/README.md), que traz também um mapa de leitura por tarefa.

| Preciso de… | Leia |
|---|---|
| Entender como o portal é montado | [`docs/arquitetura.md`](docs/arquitetura.md) |
| O vocabulário e as regras do processo seletivo (SEI, Athos, Hércules, cotas, desempate) | [`docs/dominio.md`](docs/dominio.md) |
| Detalhes de cada ferramenta: entradas, saídas, regras e armadilhas | [`docs/catalogo-ferramentas.md`](docs/catalogo-ferramentas.md) |
| Funções e utilitários já existentes | [`docs/core-api.md`](docs/core-api.md) |
| Classes e componentes de interface | [`docs/componentes-ui.md`](docs/componentes-ui.md) |
| Cores, fontes e logotipo | [`docs/identidade-visual.md`](docs/identidade-visual.md) |
| Editor do Fluxo e Consulta de Vagas (nuvem) | [`docs/nuvem-supabase.md`](docs/nuvem-supabase.md) |
| Convenções de código | [`docs/estilo-de-codigo.md`](docs/estilo-de-codigo.md) |
| Problemas conhecidos e melhorias | [`docs/backlog-tecnico.md`](docs/backlog-tecnico.md) |
| Publicar uma nova versão | [`docs/processo-de-versao.md`](docs/processo-de-versao.md) |

## Manutenção

O portal é mantido com apoio de assistentes de IA. As regras que valem para qualquer pessoa ou IA que altere o código estão em [`AGENTS.md`](AGENTS.md). Em resumo:

- reaproveite o `core.js` e o registro `ferramentas.js` antes de criar código novo;
- não adicione dependências externas em tempo de execução;
- escreva tudo em português do Brasil e escape o que vier de arquivo ou do usuário antes de inserir no HTML;
- toda mudança publicada atualiza `VERSAO_APP` e ganha uma entrada no topo de `changelog.js`;
- nunca grave no repositório senhas, dados reais de candidatos ou planilhas reais.

A publicação é feita pelo site do GitHub, enviando os arquivos alterados. O passo a passo está em [`docs/processo-de-versao.md`](docs/processo-de-versao.md).
