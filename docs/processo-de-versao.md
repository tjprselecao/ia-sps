# Processo de versão e publicação

## Onde fica a versão

- **`VERSAO_APP`** em `ferramentas.js` é a versão exibida no canto do cabeçalho (botão "v. x.y.z").
- **`CHANGELOG`** em `changelog.js` é o histórico exibido ao clicar na versão. A **primeira** entrada deve ter `v` igual a `VERSAO_APP`, e o cabeçalho marca essa entrada como "em uso".
- **Fora do versionamento:** mudanças só em `ferramentas-site/` não alteram `VERSAO_APP` nem o `CHANGELOG`. O commit leva um título descritivo sem versão, por exemplo `ferramentas-site: lancanota.html - o que mudou`.

## Numeração (deduzida do histórico)

| Tipo | Quando | Exemplos do histórico |
|---|---|---|
| **patch** `x.y.z` | correção, ajuste de texto, layout ou leitura; nada novo para o usuário aprender | 3.22.1 (Bloco 3 só com o número), 3.20.1–3.20.3 (leitura do PDF do Ponto 26) |
| **minor** `x.y` | funcionalidade nova numa ferramenta, ou ferramenta nova | 3.22 (classificação manual no Ponto 20), 3.15 (Consulta de Vagas) |
| **major** `x` | reorganização do portal ou marco. **Só com confirmação do usuário** | 2.0 (portal em seções), 3.0 (gerador do ensalamento) |

- Um minor sem patch é escrito `3.23`, e não `3.23.0`. Algumas versões antigas usaram `.0`; não repita.
- Várias mudanças pequenas publicadas juntas formam **uma** entrada, com vários itens.

## Como escrever a entrada do changelog

```js
const CHANGELOG = [
  { v:"3.24", data:"AAAA-MM-DD", titulo:"Ferramenta: o que mudou, em uma linha",
    itens:["Frase completa, voltada a quem usa a ferramenta.",
           "Rótulos da interface entre aspas: o botão \"Copiar tabela\" passa a…"] },
  …entradas anteriores…
];
```

- **`titulo`:** "Nome curto da ferramenta: mudança". Exemplos: "Ponto 20: …", "Edital de Abertura: …", "Convocação da Residência: …".
- **`itens`:** opcional, mas recomendado.
  - Descreve **o que muda para o usuário**, e não detalhes de código.
  - Tempo presente ou "passa a…".
  - Menciona avisos novos e o comportamento antigo que foi mantido.
- **`data`:** `AAAA-MM-DD`, a data da publicação. O painel exibe `DD/MM/AAAA` sem passar por `Date()`, para evitar o fuso.
- **Fim de linha:** `changelog.js` está em **CRLF**. Mantenha.

## Mensagem de commit

```
v3.24 - Ponto 20: o que mudou, em uma linha

- item 1 do changelog
- item 2 do changelog
```

O título do commit reproduz o `titulo` do changelog, precedido da versão.

## Repositório e branches

- Repositório: `tjprselecao/ia-sps`, **público**.
- **`Instructo-IA`**: branch de trabalho **e** a branch que o GitHub Pages publica. Um push nela põe o portal no ar em poucos minutos.
- **`main`**: recebe as mudanças da `Instructo-IA` de tempos em tempos, por merge, quando o usuário pedir (§ Merge na main). Ninguém publica direto na `main`.
- `P18-Beta` e `test-update`: branches antigas de teste.
- **Autor dos commits:** `tjprselecao`. Em cada clone novo, configure o autor só naquele repositório, com o e-mail que já aparece no histórico:
  ```
  git config user.name tjprselecao
  git config user.email "$(git log -1 --format=%ae --author=tjprselecao)"
  ```

## Publicação pelo Git

Desde a v3.32.1 o portal é publicado pelo Git. O upload pelo site ficou como plano B (§ abaixo).

**Preparar uma máquina (uma vez):**
1. Ter o Git. O macOS já traz; no Windows, instale o Git for Windows ou o GitHub Desktop.
2. Clonar numa pasta fixa, fora de Downloads (no Mac do usuário: `~/Projetos/ia-sps`):
   ```
   git clone -b Instructo-IA https://github.com/tjprselecao/ia-sps
   ```
3. Configurar o autor (§ Repositório e branches).
4. Credencial: se o `git push` pedir login, use o **GitHub Desktop** (File → Add Local Repository → a pasta do clone) e envie pelo botão **Push origin**. Ele guarda a credencial. Em 2026-12, o `gh auth login` falhou com HTTP 500 no Mac do usuário.

**A cada mudança:**
1. **Antes de começar:** `git pull`. Outra máquina ou uma sessão na nuvem pode ter publicado.
2. Implementar, revisar ([`revisao.md`](revisao.md)) e versionar (seções acima).
3. Conferir `git status` e `git diff`: só os arquivos esperados, **nenhum dado real**. O `.gitignore` bloqueia PDF, planilha, CSV, `.zip` e `Recursos/old/`, mas não substitui a conferência (um backup `.json` de rascunho, por exemplo, não é bloqueado).
4. `git add` dos arquivos pelo nome e `git commit` com a mensagem do modelo. Arquivo excluído ou movido: `git rm` ou `git mv`, no mesmo commit.
5. `git push`. Depois de alguns minutos, abrir o portal, forçar a atualização (Cmd+Shift+R no Mac, Ctrl+F5 no Windows) e conferir a versão no cabeçalho.
6. Ao entregar, a IA informa o commit enviado (hash e título).

**Sessões na nuvem** (claude.ai/code, Jules, Codex e afins): trabalham numa branch própria e abrem um pull request para a `Instructo-IA`. Só entra no ar quando o usuário faz o merge no site. Depois, `git pull` nas máquinas locais.

## Merge na main

Quando o usuário pedir. Pelo site: **Pull requests → New pull request**, base `main` ← compare `Instructo-IA` → **Merge**. Pelo Git:

```
git fetch origin
git checkout main
git pull
git merge Instructo-IA
git push origin main
git checkout Instructo-IA
```

- Último merge: v3.32.2, em 2026-12-10. Ele resolveu o conflito antigo da v3.27, que tinha sido enviada duas vezes (uma direto na `main`). A `main` ficou idêntica à `Instructo-IA`, e os próximos merges devem passar sem conflito.
- Para não criar conflito, nunca publique direto na `main`. Se aparecer um, confira antes de resolver se o lado da `main` tem algo que falta na `Instructo-IA`.

## Plano B: upload pelo site do GitHub

Numa máquina sem Git:
1. Liste os arquivos alterados. Sem lista da sessão, use a data de modificação: `find . -type f -newer index.html` (troque `index.html` por outro arquivo não tocado, se for o caso). Arquivo movido mantém a data antiga: liste-o à mão.
2. No GitHub, escolha a branch **`Instructo-IA`** e use **Add file → Upload files**. Arrastar uma pasta mantém a estrutura. Arquivos com o mesmo caminho são substituídos.
3. Exclusões não acontecem por upload: abra o arquivo no site e use "…" → **Delete file**.
4. Preencha a mensagem de commit (modelo acima) e confirme.
5. Depois, em toda máquina com clone: `git pull`.

## Antes de publicar

- [ ] O checklist de [`revisao.md`](revisao.md) passou.
- [ ] `VERSAO_APP` é igual a `CHANGELOG[0].v`.
- [ ] A `descricao` da ferramenta no registro ainda corresponde ao que ela faz.
- [ ] Os docs afetados foram atualizados ([`revisao.md`](revisao.md) § 2).
- [ ] Nenhum arquivo de dados reais (planilha, PDF, backup .json) vai junto no commit.
