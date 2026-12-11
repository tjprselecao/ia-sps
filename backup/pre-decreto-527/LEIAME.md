# Backup pré-alteração: Decreto Judiciário nº 527/2026

Cópia **congelada** do portal na **versão 3.32.3**, feita em 2026-12-11. Ela é anterior às regras de reversão das vagas reservadas incluídas pelo Decreto Judiciário nº 527, de 24 de setembro de 2026 (§§ 9 a 13).

- **Não edite nada aqui.** Esta pasta só serve para consulta e rollback. Nenhuma página do portal pode apontar para ela.
- **Conteúdo:** todas as páginas `.html`, os `.js`, o `core.css`, a pasta `vendor/` e a pasta `docs/`, como estavam na v3.32.3. Ficaram de fora `ferramentas-site/`, `deprecados/`, `Recursos/` e os arquivos de instrução para IA (`AGENTS.md`, `GEMINI.md`).
- **Como usar:** abra qualquer página desta pasta direto do disco (`file://`) ou pelo GitHub Pages (`…/backup/pre-decreto-527/index.html`). As ferramentas funcionam como na v3.32.3, inclusive a ordem de chamamento sem as reversões novas.
- **Tag Git:** `pre-decreto-527` marca o mesmo estado no histórico.
- **Rollback completo** (só com pedido do usuário): `git checkout pre-decreto-527 -- <arquivo>` restaura um arquivo. Outra opção é copiar o arquivo desta pasta de volta para a raiz. Depois, versione normalmente (`docs/processo-de-versao.md`).
- **Links quebrados:** os documentos desta cópia citam `../AGENTS.md` e outros arquivos que não foram copiados. Para regras atuais, use sempre a raiz do repositório.
