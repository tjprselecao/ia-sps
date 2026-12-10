# Páginas HTML: esqueleto, scripts, rodapé e ferramenta nova

> Este documento substitui as antigas `.claude/rules/paginas-html.md` e `.claude/skills/nova-ferramenta/`, que nunca chegaram ao repositório.
> Vale para qualquer IA. A fonte da verdade são as páginas publicadas: se este texto e o código divergirem, confira o código e corrija aqui.

## 1. Esqueleto de uma página

Modelo vivo: `ponto_20.html` (ou `ponto_26.html`, mais curto).

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>…</title>               <!-- o layout.js troca pelo título do registro -->
<link rel="stylesheet" href="core.css">
<style> /* só o que for próprio da ferramenta, com prefixo (ex.: .p20-…) */ </style>
</head>
<body>
<div class="sheet">
  <div id="institutional-placeholder"></div>
  <div class="app-header">
    <div id="menu-placeholder"></div>
    <div id="header-title"></div>
  </div>
  <main>
    <div class="step step-info"> … "Como funciona" … </div>
    <div class="step"> … passo 1 … </div>
  </main>
  <footer> … ver § 3 … </footer>
</div>
<!-- scripts: ver § 2 -->
</body>
</html>
```

- Os "buracos" `#institutional-placeholder`, `#menu-placeholder` e `#header-title` são preenchidos pelo `layout.js` a partir do registro (`ferramentas.js`). Detalhes em [`arquitetura.md`](arquitetura.md) § Ciclo de vida de uma página.
- O nome do arquivo `.html` precisa ser idêntico ao campo `arquivo` do registro: é por ele que o `layout.js` reconhece a página.
- Componentes prontos (passos, botões, avisos, caixa de rascunho): [`componentes-ui.md`](componentes-ui.md).

## 2. Ordem dos scripts

No fim do `<body>`, nesta ordem:

1. bibliotecas de `vendor/`, só as necessárias: `pdf.min.js` seguido de `pdf.worker.min.js`, e/ou `xlsx.min.js`;
2. `core.js`;
3. dados, quando houver (`tjpr_logo.js`, `edital_unidades_sei.js`, `edital_modelos.js`);
4. `<nome>_logic.js`;
5. `ferramentas.js`;
6. `changelog.js`;
7. `layout.js`.

Nunca `src` com `http(s)://`. Há páginas antigas fora dessa ordem (ver `backlog-tecnico.md`, BT-22); funcionam, mas página nova segue a ordem acima.

## 3. Rodapé padrão

Toda página termina com o aviso e o crédito, neste formato (copie de uma página existente para manter os estilos em linha):

```html
<footer>
  <p style="max-width:640px;margin:0 auto 14px;font-family:'Barlow',system-ui,sans-serif;font-size:12px;line-height:1.6;color:var(--ink-soft);">
    <strong style="color:var(--coral);">Aviso:</strong> esta ferramenta está em fase de testes e não é um sistema oficial do Tribunal de Justiça do Estado do Paraná (TJPR).
    É de responsabilidade do(a) utilizador(a) conferir integralmente os dados gerados antes de qualquer lançamento no Hércules.
  </p>
  <p style="margin-top:10px;font-size:9.5px;letter-spacing:0.02em;color:var(--paper-dark);">elaborado com o uso de ia por igor pankiewicz</p>
</footer>
```

- **A primeira frase do aviso é fixa.** No índice e na página de jogos, ela vai no plural: "estas ferramentas estão em fase de testes e não são um sistema oficial…".
- **A segunda frase depende do destino dos dados.** Variantes em uso (levantamento da v3.32.1):

  | Segunda frase | Páginas |
  |---|---|
  | "É de responsabilidade do(a) utilizador(a) conferir integralmente os dados gerados antes de qualquer lançamento no Hércules." | `index.html`, `jogos.html`, Pontos 18, 20 e 26, Hércules e Ensalamento da Residência, jogos |
  | "É de responsabilidade do(a) utilizador(a) conferir integralmente os dados gerados antes de qualquer publicação ou lançamento em sistema oficial." | Edital de Abertura, Ponto 14, Classificação e Convocação da Residência |
  | "O documento gerado é um apoio de trabalho — a conferência das notas e da classificação é responsabilidade da unidade." | Resultado Final |
  | "O fluxo aqui registrado é um apoio de trabalho da unidade, não substitui o edital nem os normativos aplicáveis." | Editor do Fluxo |
  | "Os números aqui exibidos são um apoio de consulta e podem não refletir alterações muito recentes — em caso de dúvida, confira a planilha oficial da unidade." | Consulta de Vagas |

  Ferramenta nova: use a variante do Hércules ou a de "publicação ou lançamento em sistema oficial", conforme o destino. Texto novo, só com o usuário.
- **O crédito é exato**, em minúsculas: "elaborado com o uso de ia por igor pankiewicz". É a única menção a pessoa permitida no repositório.

## 4. Roteiro de ferramenta nova

1. **Combine com o usuário** entradas, saídas, regras de negócio e a seção do portal. Regra que não está em [`dominio.md`](dominio.md) se pergunta, não se supõe.
2. **Leia** `arquitetura.md` → `core-api.md` → `componentes-ui.md` → `identidade-visual.md` → `estilo-de-codigo.md`.
3. **Crie `<nome>.html`** com o esqueleto (§ 1), a ordem de scripts (§ 2) e o rodapé (§ 3). Na SPS, por ponto: `ponto_NN.html`.
4. **Crie `<nome>_logic.js`** (na SPS: `pontoNN_logic.js`):
   - IIFE com `'use strict'` e cabeçalho com o índice de seções `A) B) C)…`;
   - funções puras separadas da ligação com o DOM;
   - prefixo próprio nos `id` e nas classes (ex.: `p20…`);
   - utilitários do `TJPRCore` antes de escrever qualquer função nova; reserva sempre com `TJPRCore.reconhecerReserva`;
   - todo ajuste, descarte ou valor não reconhecido vira aviso visível.
5. **Registre** um objeto em `FERRAMENTAS`, no `ferramentas.js`: `arquivo`, `secao`, `rotulo` ou `ponto`, `ordem`, `emoji`, `cor`, `eyebrow`, `titulo`, `descricao`.
6. **Teste** aberto direto do disco (`file://`) e com arquivos **fictícios**, incluindo os caminhos de erro (arquivo vazio, coluna faltando, linha irreconhecível).
7. **Revise** com [`revisao.md`](revisao.md), **versione** (minor) com [`processo-de-versao.md`](processo-de-versao.md) e acrescente a ficha em [`catalogo-ferramentas.md`](catalogo-ferramentas.md).
