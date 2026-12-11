# Revisão antes de entregar e auditoria dos docs

> Este documento substitui as antigas `.claude/skills/revisar/` e `.claude/skills/atualizar-docs/`, que nunca chegaram ao repositório. Vale para qualquer IA.

## 1. Checklist de revisão (toda mudança, antes do commit)

Confira o **diff inteiro** (`git diff`), não só o trecho que você lembra de ter mexido.

**Regras do portal** (detalhes em [`../AGENTS.md`](../AGENTS.md)):
- [ ] Nenhuma dependência externa nova: sem CDN, `@import`, Google Fonts, `src` ou `href` com `http(s)://`. Só as exceções documentadas (Supabase no Fluxo e na Consulta de Vagas, iframe do Arkanoia).
- [ ] Nenhum dado de candidato vai para a nuvem.
- [ ] Utilitários do `TJPRCore` reaproveitados; nenhuma cópia nova de função que já existe (ver [`core-api.md`](core-api.md)).
- [ ] Reserva reconhecida só com `TJPRCore.reconhecerReserva`.
- [ ] Todo texto vindo de arquivo ou do usuário é escapado antes de ir para o HTML. Em atributo: `TJPRCore.escapeHtml`, ou o `escAttr` local nas páginas sem o core.
- [ ] Nada corrigido em silêncio: ajuste, descarte, valor não reconhecido e empate resolvido geram aviso visível, com o texto da linha. Nenhuma operação falha sem mensagem.
- [ ] Só cores do Manual de Marca e das gradações oficiais; fontes das pilhas do `core.css` (ver [`identidade-visual.md`](identidade-visual.md)).
- [ ] Rodapé presente e com o texto de [`paginas-html.md`](paginas-html.md) § 3.
- [ ] Tudo em português do Brasil: identificadores, comentários, mensagens e interface.
- [ ] Estilo do arquivo preservado: dialeto ES5/ES6, aspas, espaçamento, fim de linha (CRLF onde já existe, como no `changelog.js`).
- [ ] Arquivos gerados (`edital_unidades_sei.js`, `edital_modelos.js`, `tjpr_logo.js`, `vendor/*`) não foram editados à mão.

**Funcionamento:**
- [ ] A página abre direto do disco (`file://`), sem erro no console.
- [ ] Testado com arquivos fictícios, incluindo os caminhos de erro: arquivo vazio, coluna faltando, linha irreconhecível.
- [ ] Regras de negócio novas foram confirmadas com o usuário e estão em [`dominio.md`](dominio.md).

**Publicação** (ver [`processo-de-versao.md`](processo-de-versao.md)):
- [ ] `VERSAO_APP` igual a `CHANGELOG[0].v`.
- [ ] Ferramenta nova registrada em `FERRAMENTAS`; a `descricao` ainda corresponde ao que a ferramenta faz.
- [ ] `git status` não lista planilha, PDF, CSV, backup `.json` nem qualquer arquivo com dados reais.
- [ ] Docs afetados atualizados (§ 2).

## 2. Auditoria dos docs

Quando fazer: depois de toda mudança que altere algo descrito em `docs/`, e sempre que a versão atual estiver bem à frente da "base revisada" anotada no topo de [`README.md`](README.md).

1. **Descubra o que mudou** desde a última revisão: `git log --oneline` a partir da versão anotada e o `CHANGELOG`.
2. **Para cada mudança**, atualize o que ela tocou:
   - ferramenta nova ou alterada → ficha em `catalogo-ferramentas.md`;
   - função nova ou alterada no `core.js` → `core-api.md`;
   - classe nova no `core.css` → `componentes-ui.md`;
   - regra de negócio → `dominio.md`;
   - arquivo novo, movido ou gerado → `arquitetura.md`;
   - problema resolvido → sai de `backlog-tecnico.md` e vai para "Resolvidos", com a versão.
3. **Confira as referências:** todo arquivo, função ou constante citado ainda existe (`grep`). Cite arquivo + nome, nunca número de linha.
4. **Cuidado com o Jekyll:** nada de chave + porcentagem nem chaves duplas nos `.md` (ver [`README.md`](README.md) § Como manter).
5. **Atualize a "base revisada"** no topo de `README.md` com a data e a versão.
