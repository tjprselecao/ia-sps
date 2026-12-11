/*
  core.js — funções compartilhadas entre todas as ferramentas (Ponto XX) da
  Seção de Processo Seletivo (TJPR). Referenciar sempre por caminho relativo:
  <script src="core.js"></script>

  100% client-side, sem chamadas a APIs externas.

  Para usar em uma nova ferramenta:
    const { escapeHtml, csvEscape, normName, detectDelimiter, parseCSV,
            copyTableToClipboard, reconhecerReserva } = TJPRCore;
*/
window.TJPRCore = (function(){

  // Serve tanto para texto quanto para VALOR DE ATRIBUTO: as aspas também são
  // neutralizadas. Até a v3.23 só & < > eram tratados, e um valor com aspas
  // (um nome digitado com "apelido", por exemplo) quebrava atributos como
  // value="…" na tabela editável do Ponto 14. Os escAttr locais das
  // ferramentas continuam funcionando: depois deste escape não sobra aspa
  // crua para eles trocarem.
  function escapeHtml(s){
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }

  function csvEscape(val){
    val = String(val === undefined || val === null ? '' : val);
    if(/[";\n]/.test(val)){
      return '"' + val.replace(/"/g,'""') + '"';
    }
    return val;
  }

  function normName(s){
    if(!s) return '';
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .toUpperCase()
      .replace(/[^A-Z\s]/g,'')
      .replace(/\s+/g,' ')
      .trim();
  }

  function detectDelimiter(text){
    const firstLine = text.split(/\r\n|\r|\n/)[0] || '';
    const commaCount = (firstLine.match(/,/g) || []).length;
    const semiCount = (firstLine.match(/;/g) || []).length;
    return semiCount > commaCount ? ';' : ',';
  }

  // Parser de CSV robusto (lida com campos entre aspas; delimitador é
  // autodetectado — Excel exportado em locale pt-BR normalmente usa ";")
  function parseCSV(text){
    const delim = detectDelimiter(text);
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;
    text = text.replace(/\r\n/g,'\n').replace(/\r/g,'\n');
    for(let i=0; i<text.length; i++){
      const c = text[i];
      if(inQuotes){
        if(c === '"'){
          if(text[i+1] === '"'){ field += '"'; i++; }
          else { inQuotes = false; }
        } else {
          field += c;
        }
      } else {
        if(c === '"'){ inQuotes = true; }
        else if(c === delim){ row.push(field); field=''; }
        else if(c === '\n'){ row.push(field); rows.push(row); row=[]; field=''; }
        else { field += c; }
      }
    }
    if(field.length > 0 || row.length > 0){ row.push(field); rows.push(row); }
    return rows.filter(r => !(r.length===1 && r[0].trim()===''));
  }

  /* ------------------------------------------------------------------------
     Reservas de vagas (cotas) — reconhecimento ÚNICO para todo o portal.

     Até a v3.23 cada ferramenta tinha o seu mapa (Pontos 18, 20 e 26,
     Convocação, Classificação e Hércules da Residência), e um mesmo texto da
     Fábrica podia ser reconhecido numa e não noutra. Aqui está a UNIÃO de
     tudo o que elas aceitavam: nenhum texto que alguma ferramenta já
     reconhecia deixou de ser reconhecido, nem passou a cair em outra cota.
     Cada ferramenta continua decidindo o que fazer com o resultado — o Ponto
     20 escreve o código, o Ponto 26 marca as colunas S/N do Hércules, a
     Residência ignora a VS com aviso.
     ------------------------------------------------------------------------ */

  // Os quatro grupos de reserva do edital (subitens do item 2) e como cada um
  // aparece nas saídas das ferramentas.
  const RESERVAS = [
    { codigo:'2.1.1', rotulo:'Pessoas pretas ou pardas', hercules:'AFRO',     residencia:'ppp' },
    { codigo:'2.1.2', rotulo:'Pessoas com deficiência',  hercules:'PNE',      residencia:'pcd' },
    { codigo:'2.1.3', rotulo:'Indígenas',                hercules:'INDÍGENA', residencia:'ind' },
    // a VS só vale para editais de Ensino Médio; a Residência não tem esse grupo
    { codigo:'2.1.4', rotulo:'Vulnerabilidade social',   hercules:'VS',       residencia:null  }
  ];

  // Radicais procurados no texto já sem acento e em maiúsculas. Casam por
  // TRECHO (PRET[OA] cobre "Preto", "Preta", "Pessoa Preta ou Parda"), e o
  // próprio código também vale ("2.1.1"). Ao acrescentar um termo, confira que
  // ele não aparece dentro de termos de outra cota.
  const TERMOS_RESERVA = {
    '2.1.1': /PRET[OA]|PARD[OA]|NEGR|AFRO|ETNICO|PPP|PNP|2\.1\.1/,
    '2.1.2': /DEFICI|PCD|PNE|PORTADOR DE NECESSIDADE|2\.1\.2/,
    '2.1.3': /INDIGEN|2\.1\.3/,
    '2.1.4': /VULNERAB|HIPOSSUF|BAIXA RENDA|CADUNICO|CAD UNICO|SOCIOECONOMIC|ESCOLA PUBLICA|2\.1\.4/
  };

  // Textos que significam "não é cotista" — ausência de reserva, não erro.
  const SEM_RESERVA = ['', '-', '--', '—', 'N/A', 'NA', 'NAO', 'NAO SE APLICA', 'NAO POSSUI',
    'NENHUMA', 'NENHUM', 'AC', 'AMPLA', 'AMPLA CONCORRENCIA', 'AMPLA CONCORRENCIA (AC)',
    'AMPLA CONCORRENCIA - AC', 'GERAL', 'CONCORRENCIA GERAL', 'SEM RESERVA', 'SEM COTA',
    'NAO COTISTA', 'NAO E COTISTA', 'NAO OPTANTE'];

  function normReserva(s){
    return String(s === undefined || s === null ? '' : s)
      .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .toUpperCase().replace(/\s+/g,' ').trim();
  }
  // Mesmo texto só com letras ("CAD-ÚNICO" -> "CADUNICO"), como o normName:
  // é assim que o Ponto 26 comparava, e os dois jeitos continuam valendo.
  function soLetras(s){ return s.replace(/[^A-Z\s]/g,'').replace(/\s+/g,' ').trim(); }

  function codigosNoTexto(norm){
    const letras = soLetras(norm);
    return RESERVAS
      .filter(r => TERMOS_RESERVA[r.codigo].test(norm) || TERMOS_RESERVA[r.codigo].test(letras))
      .map(r => r.codigo);
  }

  // Texto livre de reserva -> { codigos, desconhecidos, semReserva }
  //   codigos       códigos reconhecidos ('2.1.1'…), sem repetição, em ordem
  //   desconhecidos trechos (separados por , ; / |) que não são cota nem
  //                 "sem reserva", já normalizados — para virar aviso
  //   semReserva    true quando o texto só diz "não é cotista" (vazio, "-", AC…)
  // Os códigos são procurados no texto INTEIRO, os desconhecidos trecho a
  // trecho: "Preto ou pardo e PcD" vale pelas duas cotas, e um trecho estranho
  // ao lado de uma cota reconhecida ainda aparece como aviso.
  function reconhecerReserva(texto){
    const norm = normReserva(texto);
    if(SEM_RESERVA.indexOf(norm) !== -1) return { codigos:[], desconhecidos:[], semReserva:true };
    const codigos = codigosNoTexto(norm);
    const desconhecidos = [];
    norm.split(/[,;\/|]+/).map(p => p.trim()).filter(p => p !== '').forEach(p => {
      if(SEM_RESERVA.indexOf(p) !== -1) return;
      if(codigosNoTexto(p).length) return;
      if(desconhecidos.indexOf(p) === -1) desconhecidos.push(p);
    });
    return { codigos, desconhecidos, semReserva: codigos.length === 0 && desconhecidos.length === 0 };
  }

  // Código '2.1.x' -> coluna S/N do CSV do Hércules ('AFRO', 'PNE'…)
  function colunaHercules(codigo){
    const r = RESERVAS.find(x => x.codigo === codigo);
    return r ? r.hercules : null;
  }
  // Código '2.1.x' -> grupo de cota da Residência ('ppp', 'pcd', 'ind'; null na VS)
  function grupoResidencia(codigo){
    const r = RESERVAS.find(x => x.codigo === codigo);
    return r ? r.residencia : null;
  }

  /* ------------------------------------------------------------------------
     Ordem de chamamento das vagas (Decisão 11697384) e reversão das vagas
     reservadas — uma única implementação para o estágio (Ponto 20) e para a
     Residência (arquivo do Hércules), desde a v3.33.

     Vagas 1 a 100, num padrão que se repete depois da 100 (47 Geral, 30
     Negros, 10 PcD, 10 VS, 3 Indígenas):
       G = Geral (ampla), N = Negros (pretos e pardos, 2.1.1),
       P = PcD (2.1.2), I = Indígenas (2.1.3), V = VS (2.1.4).
     A VS só vale em edital de Ensino Médio; nos demais, a vaga V é Geral.

     Duas regras de reversão, para quando a lista da cota da vaga acabou:
       'original'   (até a v3.32) a vaga vai para a ampla;
       'decreto527' (Decreto Judiciário nº 527, de 24/09/2026)
                    § 11 indígena sem candidato -> pretos e pardos;
                    § 12 sem indígenas nem pretos e pardos -> PcD e, por
                         último, ampla;
                    PcD e VS não mudaram: sem candidato, vão para a ampla.
     §§ 9 e 10 (indígenas <-> quilombolas) não se aplicam: o TJPR não tem
     reserva para quilombolas nos editais atuais.
     § 13 (faltam aprovados na ampla -> vagas para pretos e pardos,
     indígenas e quilombolas, com proporcionalidade) NÃO reordena nada: por
     decisão do usuário, o caso só é apontado (`casosParagrafo13`). Na prática
     não acontece, porque todo aprovado também está na lista de mérito.
     ------------------------------------------------------------------------ */
  const ORDEM_VAGAS = (
    'GGNGPNVGNI' + 'PVNGGGNGGN' + 'PVGNGGNGGN' + 'PVGNGGNGGN' + 'PVGNIGNGGN' +
    'PVGNGGNGGN' + 'PVGNGGNGGN' + 'PVNGGNGGNI' + 'PVNGGGNGGN' + 'PVGNGGNGGN'
  ).split('');

  function tipoDaVaga(n){ return ORDEM_VAGAS[(n - 1) % ORDEM_VAGAS.length]; }

  const ROTULO_TIPO_VAGA = { G:'Geral', N:'Negros', P:'PcD', I:'Indígenas', V:'VS' };

  // Listas que atendem cada tipo de vaga, em ordem de tentativa.
  const REVERSAO_VAGAS = {
    original:   { G:['G'], N:['N','G'],     P:['P','G'], I:['I','G'],         V:['V','G'] },
    decreto527: { G:['G'], N:['N','P','G'], P:['P','G'], I:['I','N','P','G'], V:['V','G'] }
  };

  // Parágrafo do Decreto 527 quando a vaga reverte para OUTRA COTA
  // (os casos que a regra original resolveria de outro jeito, jogando direto
  // para a ampla). Reversão final para 'G' já acontecia na regra original.
  function paragrafoDaReversao(tipo, lista){
    if(tipo === 'I' && lista === 'N') return '§ 11';
    if((tipo === 'I' || tipo === 'N') && lista === 'P') return '§ 12';
    return '';
  }

  /* Monta a ordem de chamamento.
       opcoes.merito  ids de TODOS os candidatos, em ordem de mérito (é a
                      lista que atende as vagas Gerais)
       opcoes.listas  { N:[ids], P:[ids], I:[ids], V:[ids] }, cada uma em
                      ordem de mérito
       opcoes.vsVale  true só em edital de Ensino Médio
       opcoes.regra   'decreto527' (padrão) ou 'original'
     Devolve { linhas, naoPosicionados, casosParagrafo13 }, com
       linhas[i] = { vaga, tipo, tipoTabela, id, lista, revertida,
                     reversaoEntreCotas, paragrafo }
         tipoTabela          tipo da vaga na tabela da Decisão 11697384
         tipo                tipo efetivo ('V' vira 'G' quando a VS não vale)
         lista               lista que forneceu o candidato
         revertida           a vaga de cota foi para outra lista
         reversaoEntreCotas  true quando o Decreto 527 desviou para outra cota
         paragrafo           '§ 11' / '§ 12' quando houve reversão entre cotas
     Cada id aparece uma única vez; quem já entrou por uma vaga é pulado nas
     outras listas, então vale sempre a posição mais vantajosa. */
  function montarOrdemChamamento(opcoes){
    const nomeRegra = opcoes.regra || 'decreto527';
    const regra = REVERSAO_VAGAS[nomeRegra];
    const listas = { G: opcoes.merito || [] };
    ['N','P','I','V'].forEach(k => { listas[k] = (opcoes.listas && opcoes.listas[k]) || []; });
    const todos = new Set();
    Object.keys(listas).forEach(k => listas[k].forEach(id => todos.add(id)));

    const alocados = new Set();
    const cursor = { G:0, N:0, P:0, I:0, V:0 };
    function proximo(k){
      const l = listas[k];
      while(cursor[k] < l.length){
        if(!alocados.has(l[cursor[k]])) return l[cursor[k]];
        cursor[k]++;
      }
      return null;
    }
    function restantes(){
      const r = {};
      ['N','P','I','V'].forEach(k => {
        const n = listas[k].filter(id => !alocados.has(id)).length;
        if(n) r[k] = n;
      });
      return r;
    }

    const linhas = [];
    const casosParagrafo13 = [];
    const limite = todos.size * 4 + 200;     // trava contra laço infinito
    let vaga = 1;
    while(alocados.size < todos.size && vaga <= limite){
      const tipoTabela = tipoDaVaga(vaga);
      const tipo = (tipoTabela === 'V' && !opcoes.vsVale) ? 'G' : tipoTabela;
      let id = null, lista = null;
      for(const k of regra[tipo]){
        id = proximo(k);
        if(id !== null){ lista = k; break; }
      }
      if(id === null){
        // vaga Geral sem ninguém na lista de mérito, mas com cotista ainda
        // sem vaga: é o cenário do § 13 — só apontado, nunca reordenado
        const r = restantes();
        if(tipo === 'G' && Object.keys(r).length) casosParagrafo13.push({ vaga, restantes:r });
        vaga++;
        continue;
      }
      alocados.add(id);
      const paragrafo = nomeRegra === 'decreto527' ? paragrafoDaReversao(tipo, lista) : '';
      linhas.push({
        vaga, tipo, tipoTabela, id, lista,
        revertida: lista !== tipo,
        reversaoEntreCotas: paragrafo !== '',
        paragrafo
      });
      vaga++;
    }
    const naoPosicionados = Array.from(todos).filter(id => !alocados.has(id));
    return { linhas, naoPosicionados, casosParagrafo13 };
  }

  // Compara duas ordens (arrays de ids) e devolve quem mudou de posição:
  // [{ id, de, para }] com posições a partir de 1 (de/para = null se o id
  // não está numa das ordens), na ordem da segunda lista.
  function mudancasDeOrdem(antes, depois){
    const pos = new Map();
    antes.forEach((id, i) => pos.set(id, i + 1));
    const mud = [];
    depois.forEach((id, i) => {
      const de = pos.has(id) ? pos.get(id) : null;
      if(de !== i + 1) mud.push({ id, de, para: i + 1 });
    });
    antes.forEach(id => { if(depois.indexOf(id) === -1) mud.push({ id, de: pos.get(id), para: null }); });
    return mud;
  }

  // Roda as duas regras (original e Decreto 527) sobre os mesmos candidatos e
  // devolve o comparativo pronto para alerta e alternância na interface.
  function compararRegrasChamamento(opcoes){
    const base = { merito: opcoes.merito, listas: opcoes.listas, vsVale: !!opcoes.vsVale };
    const original   = montarOrdemChamamento(Object.assign({}, base, { regra: 'original' }));
    const decreto527 = montarOrdemChamamento(Object.assign({}, base, { regra: 'decreto527' }));

    const idsOrig = original.linhas.map(l => l.id);
    const idsDec  = decreto527.linhas.map(l => l.id);
    const posOriginal = new Map();
    idsOrig.forEach((id, i) => posOriginal.set(id, i + 1));
    const posDecreto = new Map();
    idsDec.forEach((id, i) => posDecreto.set(id, i + 1));

    const mudancas = mudancasDeOrdem(idsOrig, idsDec);
    const reversoes = decreto527.linhas
      .filter(l => l.reversaoEntreCotas)
      .map(l => ({
        vaga: l.vaga,
        tipo: l.tipo,
        lista: l.lista,
        paragrafo: l.paragrafo,
        id: l.id,
        posOriginal: posOriginal.has(l.id) ? posOriginal.get(l.id) : null,
        posDecreto: posDecreto.has(l.id) ? posDecreto.get(l.id) : null
      }));

    return {
      original,
      decreto527,
      mudancas,
      reversoes,
      posOriginal,
      posDecreto,
      temEfeitoDecreto: mudancas.length > 0,
      casosParagrafo13: decreto527.casosParagrafo13
    };
  }

  // Monta um HTML de tabela "limpo" (sem font-family, sem font-size, sem cor)
  // para uso exclusivo na área de transferência. Usa <td> em vez de <th> no
  // cabeçalho porque Word/Excel reconhecem <th> como linha de cabeçalho e
  // aplicam seu próprio estilo automático (fonte maior, centralizada),
  // ignorando qualquer CSS definido aqui.
  function buildCleanTableHTML(cols, rows, getCell){
    const cellStyle = 'border:1pt solid #000000;text-align:left;padding:4px 8px;font-weight:normal;';
    const headerStyle = 'border:1pt solid #000000;text-align:left;padding:4px 8px;font-weight:bold;';
    let html = '<table border="1" cellspacing="0" cellpadding="4" style="border-collapse:collapse;">';
    // negrito também na tag <b>: o Athos (como outros editores) descarta o
    // atributo style ao colar e, com ele, o font-weight — a tag ele preserva
    html += '<tr>' + cols.map(c =>
      '<td style="' + headerStyle + '"><b>' + escapeHtml(c) + '</b></td>'
    ).join('') + '</tr>';
    rows.forEach(r => {
      html += '<tr>' + cols.map(c =>
        '<td style="' + cellStyle + '">' + escapeHtml(getCell(r, c)) + '</td>'
      ).join('') + '</tr>';
    });
    html += '</table>';
    return html;
  }

  function buildTSV(cols, rows, getCell){
    const lines = [cols.join('\t')];
    rows.forEach(r => {
      lines.push(cols.map(c => String(getCell(r, c))).join('\t'));
    });
    return lines.join('\n');
  }

  // Copia cols/rows para a área de transferência como tabela real (HTML) +
  // texto puro (fallback). getCell(row, col) deve devolver o valor de cada
  // célula. buttonEl recebe o feedback visual "Copiado!".
  // opcoes.paragrafosApos (opcional): textos copiados logo abaixo da tabela,
  // justificados, depois de um parágrafo em branco — sem fonte nem cor, para
  // herdar a formatação do documento onde forem colados.
  async function copyTableToClipboard(cols, rows, getCell, buttonEl, opcoes){
    if(rows.length === 0) return;
    const apos = (opcoes && opcoes.paragrafosApos) || [];
    let tsv = buildTSV(cols, rows, getCell);
    let htmlTable = buildCleanTableHTML(cols, rows, getCell);
    if(apos.length){
      htmlTable += '<p style="margin:0;">&nbsp;</p>'
        + apos.map(t => '<p style="margin:0;text-align:justify;">' + escapeHtml(t) + '</p>').join('');
      tsv += '\n\n' + apos.join('\n');
    }

    function showCopied(){
      if(!buttonEl) return;
      const original = buttonEl.textContent;
      buttonEl.textContent = 'Copiado!';
      setTimeout(() => { buttonEl.textContent = original; }, 1800);
    }

    if(navigator.clipboard && window.ClipboardItem){
      try{
        const item = new ClipboardItem({
          'text/html': new Blob([htmlTable], {type:'text/html'}),
          'text/plain': new Blob([tsv], {type:'text/plain'})
        });
        await navigator.clipboard.write([item]);
        showCopied();
        return;
      }catch(err){
        // segue para o fallback abaixo
      }
    }

    const holder = document.createElement('div');
    holder.contentEditable = 'true';
    holder.style.position = 'fixed';
    holder.style.opacity = '0';
    holder.style.pointerEvents = 'none';
    holder.innerHTML = htmlTable;
    document.body.appendChild(holder);
    const range = document.createRange();
    range.selectNodeContents(holder);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    try{
      document.execCommand('copy');
      showCopied();
    }catch(err2){
      alert('Não foi possível copiar automaticamente. Selecione a tabela manualmente e copie com Ctrl+C.');
    }
    sel.removeAllRanges();
    document.body.removeChild(holder);
  }

  // Extrai o texto de um PDF usando pdf.js (vendor/pdf.min.js + vendor/pdf.worker.min.js
  // precisam estar incluídos na página, via <script>, antes de chamar esta função).
  // Agrupa os itens de texto por linha (coordenada Y) e ordena por X, reconstruindo
  // a leitura visual do documento — inclusive tabelas simples.
  async function pdfToText(file){
    if(typeof pdfjsLib === 'undefined'){
      throw new Error('Biblioteca pdf.js não carregada (vendor/pdf.min.js).');
    }
    try{ pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js'; }catch(e){}
    const buf = await file.arrayBuffer();
    const doc = await pdfjsLib.getDocument({data: buf}).promise;
    let out = '';
    for(let p=1; p<=doc.numPages; p++){
      const page = await doc.getPage(p);
      const tc = await page.getTextContent();
      const linhas = {};
      tc.items.forEach(it => {
        if(!it.str) return;
        const y = Math.round(it.transform[5]);
        (linhas[y] = linhas[y] || []).push({x: it.transform[4], t: it.str});
      });
      const ys = Object.keys(linhas).map(Number).sort((a,b) => b-a);
      ys.forEach(y => {
        const l = linhas[y].sort((a,b) => a.x-b.x).map(o => o.t).join(' ').replace(/\s+/g,' ').trim();
        if(l) out += l + '\n';
      });
      out += '\n';
    }
    return out;
  }

  /* ------------------------------------------------------------------------
     Seletor de horário próprio, no lugar do popup nativo do <input type="time">.
     Dois motivos para não usar o do navegador:
       1) não há como fechá-lo por código — clicar de novo no 🕐 não o fecha;
       2) suas colunas giram sem fim (de 23 passa direto para 00).
     Aqui cada coluna é uma lista de rolagem comum: para no primeiro e no último
     item, e a roda do mouse não vaza para a página (overscroll-behavior).
     ------------------------------------------------------------------------ */

  let horaAberto = null;   // { caixa, ancora }

  function fecharSeletorHora(){
    if(!horaAberto) return;
    horaAberto.caixa.remove();
    horaAberto = null;
    document.removeEventListener('mousedown', fecharPorClickFora, true);
    document.removeEventListener('keydown', fecharPorEsc, true);
    window.removeEventListener('resize', fecharSeletorHora);
  }
  function fecharPorClickFora(ev){
    if(!horaAberto) return;
    if(horaAberto.caixa.contains(ev.target) || horaAberto.ancora.contains(ev.target)) return;
    fecharSeletorHora();
  }
  function fecharPorEsc(ev){ if(ev.key === 'Escape') fecharSeletorHora(); }

  function colunaHora(titulo, de, ate, selecionado, aoClicar){
    const col = document.createElement('div');
    col.className = 'hora-col';
    const tit = document.createElement('p');
    tit.className = 'hora-col-tit';
    tit.textContent = titulo;
    col.appendChild(tit);
    const lista = document.createElement('div');
    lista.className = 'hora-lista';
    for(let v = de; v <= ate; v++){
      const it = document.createElement('button');
      it.type = 'button';
      it.tabIndex = -1;                    // 84 itens não entram na ordem do Tab
      it.className = 'hora-item' + (v === selecionado ? ' sel' : '');
      it.textContent = String(v).padStart(2,'0');
      it.addEventListener('click', function(){ aoClicar(v, lista, it); });
      lista.appendChild(it);
    }
    col.appendChild(lista);
    return { col, lista };
  }

  // Deixa o item escolhido visível sem animação: o seletor abre já no valor
  // que está no campo.
  function centralizar(lista, item){
    if(!item) return;
    lista.scrollTop = Math.max(0, item.offsetTop - lista.clientHeight/2 + item.offsetHeight/2);
  }

  /* Abre (ou fecha, se já estiver aberto no mesmo botão) o seletor ancorado em
     `ancora`. `opcoes.valor` é {h,m} ou null; `opcoes.aoEscolher` recebe {h,m}
     a cada clique — o campo acompanha a escolha em tempo real. */
  function seletorHora(ancora, opcoes){
    if(horaAberto && horaAberto.ancora === ancora){ fecharSeletorHora(); return; }
    fecharSeletorHora();
    opcoes = opcoes || {};
    const atual = opcoes.valor || null;
    let h = atual ? atual.h : null;
    let m = atual ? atual.m : null;

    const caixa = document.createElement('div');
    caixa.className = 'hora-pop';
    caixa.setAttribute('role','dialog');
    caixa.setAttribute('aria-label','Escolher horário');

    function avisar(){
      if(opcoes.aoEscolher) opcoes.aoEscolher({ h: h || 0, m: m || 0 });
    }

    const ch = colunaHora('hora', 0, 23, h, function(v, lista, it){
      h = v;
      lista.querySelectorAll('.hora-item.sel').forEach(e => e.classList.remove('sel'));
      it.classList.add('sel');
      avisar();
    });
    // escolher o minuto encerra: é sempre o último passo
    const cm = colunaHora('min', 0, 59, m, function(v, lista, it){
      m = v;
      lista.querySelectorAll('.hora-item.sel').forEach(e => e.classList.remove('sel'));
      it.classList.add('sel');
      avisar();
      fecharSeletorHora();
    });
    caixa.appendChild(ch.col);
    caixa.appendChild(cm.col);
    document.body.appendChild(caixa);

    const r = ancora.getBoundingClientRect();
    const alturaPop = caixa.offsetHeight;
    const cabeAbaixo = (window.innerHeight - r.bottom) > (alturaPop + 8);
    caixa.style.top = (cabeAbaixo ? r.bottom + 4 : r.top - alturaPop - 4) + window.scrollY + 'px';
    caixa.style.left = Math.max(8, Math.min(r.left, window.innerWidth - caixa.offsetWidth - 8))
      + window.scrollX + 'px';

    // sem valor no campo, abre no começo do expediente em vez de 00h
    centralizar(ch.lista, ch.lista.querySelector('.hora-item.sel') || ch.lista.children[8]);
    centralizar(cm.lista, cm.lista.querySelector('.hora-item.sel') || cm.lista.children[0]);

    horaAberto = { caixa, ancora };
    document.addEventListener('mousedown', fecharPorClickFora, true);
    document.addEventListener('keydown', fecharPorEsc, true);
    window.addEventListener('resize', fecharSeletorHora);
  }

  return {
    escapeHtml, csvEscape, normName, detectDelimiter, parseCSV,
    buildCleanTableHTML, buildTSV, copyTableToClipboard, pdfToText,
    seletorHora, fecharSeletorHora,
    RESERVAS, reconhecerReserva, colunaHercules, grupoResidencia,
    ORDEM_VAGAS, tipoDaVaga, ROTULO_TIPO_VAGA, REVERSAO_VAGAS,
    montarOrdemChamamento, mudancasDeOrdem, compararRegrasChamamento
  };
})();
