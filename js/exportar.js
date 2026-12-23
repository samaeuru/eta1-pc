/* Gera os arquivos do mês no modelo REV20 (mesmas abas e células – ver "mapeamento-ficha-eta1-app"):
   FICHAS_DIGITAIS_OPERACIONAL_ETA1.xlsx (+ abas RASTREABILIDADE e TURNOS, ignoradas pelo importador)
   FICHAS_DIGITAIS_QUALIDADE_ETAs.xlsx */
'use strict';
const Ficha = {
  OPER: { nome: 'FICHAS_DIGITAIS_OPERACIONAL_ETA1.xlsx', modelo: 'ficha/FICHAS_DIGITAIS_OPERACIONAL_ETA1.xlsx' },
  QUAL: { nome: 'FICHAS_DIGITAIS_QUALIDADE_ETAs.xlsx', modelo: 'ficha/FICHAS_DIGITAIS_QUALIDADE_ETAs.xlsx' },
  serial(dataISO) { const [y, m, d] = dataISO.slice(0, 10).split('-').map(Number); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000); },
  frac(hm) { const m = U.hmMin(hm); return m === null ? null : m / 1440; },
  xmlEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); },
  col(n) { let s = ''; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; },
  colN(c) { let n = 0; for (const ch of c) n = n * 26 + ch.charCodeAt(0) - 64; return n; },
  num: (v) => (v === null || v === undefined || v === '' || isNaN(v) ? null : { n: Number(v) }),
  txt: (v) => (v === null || v === undefined || v === '' ? null : { s: String(v) }),
  nomeEquipe(n) { return S.kv.equipe.some((e) => e.nome === n) ? n : ''; },

  // ---------- ficha operacional ETA 1 ----------
  montarOper(ano) {
    const up = {}; const aba = (n) => (up[n] = up[n] || {}); const put = (a, ref, v) => { if (v) aba(a)[ref] = v; };
    const ini = aba('INÍCIO'); ini.E6 = { n: ano };
    S.kv.equipe.slice(0, 8).forEach((e, i) => { ini[`G${24 + i}`] = e.nome ? { s: e.nome } : { vazio: true }; });
    const cont = { res: 0, vaz: 0, q2: 0, proc: 0, dia: 0, lav: 0, rec: 0, horas: 0 };
    const agora = U.agoraISO();
    for (let m = 1; m <= 12; m++) {
      const O = `OPER ${U.mesAbrev[m - 1]}`, Q = `ETA1 ${U.mesAbrev[m - 1]}`; const nd = U.diasNoMes(ano, m);
      for (let d = 1; d <= nd; d++) {
        const dia = `${ano}-${U.pad(m)}-${U.pad(d)}`;
        // reservação hora a hora (níveis lançados + vazão automática pela maior parte da hora)
        for (let h = 1; h <= 24; h++) {
          const L = 7 + (d - 1) * 24 + (h - 1); const iso = Hora.ISO(dia, h); if (iso > agora) continue;
          const r = Res.get(dia, h); const v = Vazao.daHora(dia, h);
          if (r) { put(O, `AZ${L}`, Ficha.num(r.rc)); put(O, `BA${L}`, Ficha.num(r.r1)); put(O, `BG${L}`, Ficha.txt(r.obs)); cont.res++; }
          if (v) { put(O, `BC${L}`, { n: v.ls }); cont.vaz++; const mv = Vazao.motivoNaHora(dia, h); if (mv && mv.motivo && Vazao.eventos()[0] !== mv) put(O, `BF${L}`, { s: mv.motivo }); }
          if (r || v) { const nm = Ficha.nomeEquipe(r ? r.por : Turno.responsavel(iso)); if (nm) put(O, `BH${L}`, { s: nm }); }
        }
        // qualidade 2 em 2 h
        Hora.QUAL.forEach((h, k) => {
          const q = Q2.get(dia, h); if (!q) return; const L = 7 + (d - 1) * 12 + k;
          [['f1', 'G'], ['f2', 'H'], ['f3', 'I'], ['f4', 'J'], ['ph', 'K'], ['cor', 'L'], ['turb', 'M'], ['fl', 'N'], ['cl', 'O']].forEach(([c, col]) => put(Q, `${col}${L}`, Ficha.num(q[c])));
          put(Q, `Q${L}`, Ficha.txt(q.obs)); cont.q2++;
        });
        // processo por turno fixo
        for (let k = 0; k < 4; k++) {
          const p = Proc.get(dia, k); if (!p) continue; const L = 7 + (d - 1) * 4 + k;
          [['bt_ta', 'AI'], ['bt_tr', 'AJ'], ['b_ph', 'AK'], ['b_tu', 'AL'], ['b_co', 'AM'], ['b_al', 'AN'], ['c_ph', 'AO'], ['c_tu', 'AP'], ['c_al', 'AQ'], ['d_ph', 'AR'], ['d_tu', 'AS'], ['d_co', 'AT']].forEach(([c, col]) => put(Q, `${col}${L}`, Ficha.num(p[c])));
          cont.proc++;
        }
        // diárias (ETA1) e diárias (OPER)
        const L = 7 + (d - 1); const dd = Diaria.get(dia);
        if (dd) {
          [['col', 'V'], ['ecoli', 'W'], ['alF', 'X'], ['alT', 'Y'], ['fe', 'Z'], ['mn', 'AA']].forEach(([c, col]) => put(Q, `${col}${L}`, Ficha.num(dd[c])));
          const nm = Ficha.nomeEquipe(dd.por); if (nm) put(Q, `AB${L}`, { s: nm }); put(Q, `AC${L}`, Ficha.txt(dd.obs)); cont.dia++;
        }
        const lav = { 1: 0, 2: 0, 3: 0, 4: 0 }; let temLav = false;
        for (const f of S.lista('filtros')) if (f.data === dia) { lav[f.filtro] += f.min; temLav = true; }
        if (temLav) [1, 2, 3, 4].forEach((f, i) => { if (lav[f]) put(O, `${'NOPQ'[i]}${L}`, { n: lav[f] }); });
        const cons = Consumo.doDia(dia); CFG.produtos.forEach((p) => { if (cons[p.id] !== undefined) put(O, `${p.col}${L}`, { n: Math.round(cons[p.id] * 1000) / 1000 }); });
        const cl = S.lista('cloro').filter((x) => x.em.slice(0, 10) === dia).sort((a, b) => a.em.localeCompare(b.em))[0];
        if (cl) { put(O, `W${L}`, { n: Ficha.frac(cl.em.slice(11, 16)) }); put(O, `X${L}`, /^\d+$/.test(cl.n) ? { n: Number(cl.n) } : { s: cl.n }); }
        for (const hx of S.lista('horas')) if (hx.data === dia) {
          const pos = Equipe.pos(hx.nome); if (!pos || pos > 8) continue; const c0 = Ficha.colN('BM') + (pos - 1) * 4;
          [hx.he50, hx.he100, hx.not, hx.fer].forEach((v, i) => put(O, `${Ficha.col(c0 + i)}${L}`, Ficha.num(v))); cont.horas++;
        }
      }
    }
    // registros anuais
    let l = 15;
    for (const f of S.lista('floc').filter((x) => x.data.startsWith(String(ano))).sort((a, b) => (a.data + a.ini).localeCompare(b.data + b.ini))) {
      if (l > 264) break; const A = 'LAVAGEM FLOC-DEC';
      put(A, `B${l}`, { n: Ficha.serial(f.data) }); put(A, `D${l}`, { s: f.unidade }); put(A, `E${l}`, { s: f.servico }); put(A, `F${l}`, Ficha.num(Ficha.frac(f.ini))); if (f.fim) put(A, `G${l}`, { n: Ficha.frac(f.fim) });
      const nm = Ficha.nomeEquipe(f.por); if (nm) put(A, `H${l}`, { s: nm }); put(A, `I${l}`, Ficha.txt(f.obs)); l++; cont.lav++;
    }
    l = 15;
    for (const r of S.lista('recalque').filter((x) => x.ligou.startsWith(String(ano))).sort((a, b) => a.ligou.localeCompare(b.ligou))) {
      if (l > 414) break; const A = 'RECALQUE RIO MAIOR';
      put(A, `B${l}`, { n: Ficha.serial(r.ligou) }); put(A, `D${l}`, { n: Ficha.frac(r.ligou.slice(11, 16)) });
      if (r.desligou) { put(A, `E${l}`, { n: Ficha.frac(r.desligou.slice(11, 16)) }); if (r.desligou.slice(0, 10) !== r.ligou.slice(0, 10)) put(A, `F${l}`, { n: Ficha.serial(r.desligou) }); }
      put(A, `G${l}`, { s: (CFG.bombas.find((b) => b.nome.split(' ')[0] === String(r.bomba).split(' ')[0]) || { nome: r.bomba }).nome }); /* nome atual do MENU (REV19) */ const nm = Ficha.nomeEquipe(r.por); if (nm) put(A, `H${l}`, { s: nm }); put(A, `I${l}`, Ficha.txt(r.obs)); l++; cont.rec++;
    }
    return { up, cont };
  },

  // ---------- ficha de qualidade das ETAs 1 a 10 ----------
  montarQual(ano) {
    const up = {}; const aba = (n) => (up[n] = up[n] || {}); let n = 0;
    aba('INÍCIO').E6 = { n: ano };
    const MES = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];
    const ordem = [['ph', 0], ['turb', 1], ['cor', 2], ['cl', 3], ['fl', 4], ['col', 5], ['ecoli', 6], ['fe', 7], ['mn', 8], ['al', 9]];
    for (const q of S.lista('qual')) {
      if (!q.dia.startsWith(String(ano))) continue; const m = Number(q.dia.slice(5, 7)), d = Number(q.dia.slice(8, 10));
      const A = aba(MES[m - 1]); const L = 11 + 45 * (q.n - 1) + (d - 1);
      for (const [p, base] of [['s', 'D'], ['r', 'N']]) {
        if (p === 's' && q.n === 1) continue; // saída da ETA 1: vai na ficha operacional
        for (const [c, i] of ordem) { const v = q[`${p}_${c}`]; if (v !== undefined && v !== null) { A[`${Ficha.col(Ficha.colN(base) + i)}${L}`] = { n: v }; n++; } }
      }
      const txt = [q.por, q.obs].filter(Boolean).join(' – '); if (txt) A[`X${L}`] = { s: txt };
    }
    return { up, cont: { valores: n } };
  },

  aplicar(xml, cel) {
    const usadas = new Set();
    const out = xml.replace(/<c r="([A-Z]+[0-9]+)"([^>]*?)(\/>|>[\s\S]*?<\/c>)/g, (m, ref, attrs) => {
      const u = cel[ref]; if (!u) return m; usadas.add(ref);
      const s = (attrs.match(/ s="(\d+)"/) || [])[0] || '';
      if (u.vazio) return `<c r="${ref}"${s}/>`;
      if (u.s !== undefined) return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${Ficha.xmlEsc(u.s)}</t></is></c>`;
      return `<c r="${ref}"${s} t="n"><v>${u.n}</v></c>`;
    });
    const faltando = Object.keys(cel).filter((r) => !usadas.has(r));
    if (faltando.length) throw new Error(`Células não encontradas no modelo: ${faltando.slice(0, 5).join(', ')}`);
    return out;
  },
  abaSimples(linhas, larguras) {
    const rows = linhas.map((l, i) => `<row r="${i + 1}">${l.map((v, j) => `<c r="${Ficha.col(j + 1)}${i + 1}" t="inlineStr"><is><t xml:space="preserve">${Ficha.xmlEsc(v ?? '')}</t></is></c>`).join('')}</row>`).join('');
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${larguras.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows}</sheetData></worksheet>`;
  },
  rastreabilidade(ano) {
    const nomes = { entrada: 'Entrada com PIN', saida: 'Saída / sessão encerrada', pausa: 'Saiu para a tela de entrada (continua conectado)', tentativa: 'Tentou entrar com turno de outro em aberto', aviso: 'Aviso de término do turno', retorno: 'Voltou com PIN (mesma sessão)', pin_errado: 'PIN errado', pin_criado: 'PIN criado', pin_refeito: 'PIN refeito pelo servidor', turno: 'Turno', ciencia: 'Ciência da rotina', entrega: 'Entrega do turno', entrega_conf: 'Confirmação na entrega', lancamento: 'Lançamento', correcao: 'Correção', vazao: 'Troca de vazão (hora exata)', dosagem: 'Dosagem de sulfato', cloro: 'Cloro gás', recalque: 'Recalque', estoque: 'Contagem de estoque', qualidade: 'Qualidade da água', auto: 'Automático', admin: 'Administração', exportacao: 'Fim do mês – exportação' };
    const L = [['Data', 'Hora real', 'Evento', 'Servidor', 'Detalhe', 'Leitura de referência', 'Atraso (min)', 'Nº na cadeia', 'Verificação (SHA-256)']];
    for (const e of S.lista('log').sort((a, b) => a.em.localeCompare(b.em))) if (e.em.startsWith(String(ano))) {
      const atraso = e.ref && /^qualidade 2 em 2 h/.test(e.det || '') ? U.minEntre(e.ref, e.em) : null; // (09/12) só a qualidade 2 em 2 h tem tolerância
      L.push([U.fmtData(e.em), e.em.slice(11, 19), nomes[e.tipo] || e.tipo, e.nome, e.det, e.ref ? `${U.fmtData(e.ref)} ${e.ref.slice(11, 16)}` : '', atraso !== null && atraso > TOL_Q2H ? String(atraso) : '', e.seq ? String(e.seq) : '', e.hs || '']);
    }
    return Ficha.abaSimples(L, [12, 10, 26, 30, 80, 18, 12, 12, 66]);
  },
  turnos(ano) {
    const L = [['Dia', 'Servidor', 'Turnos', 'Início', 'Término previsto', 'Entrega', 'Horas', 'Ciência', 'Pendências na entrega', 'Inconformidades / justificativas']];
    for (const t of Turno.todos()) if (t.ini.startsWith(String(ano))) {
      const inc = [t.just6h ? `turno < 6 h: ${t.just6h}` : '', t.lacuna ? `lacuna ${U.fmtHora(t.lacuna.de)}–${U.fmtHora(t.lacuna.ate)} (${t.lacuna.op === 'incluir' ? 'incluída' : 'não incluída'})` : '', t.entrega && t.entrega.just ? `entrega < 6 h: ${t.entrega.just}` : '', t.entrega && t.entrega.justPend ? `pendências justificadas na entrega: ${t.entrega.justPend} (ciência ${U.fmtHora(t.entrega.cienciaPend)})` : '', t.entrega && t.entrega.naoEntregue ? `TURNO NÃO ENTREGUE – encerrado quando ${t.entrega.naoEntregue.por} assumiu${t.entrega.naoEntregue.ausente ? ` e declarou que ${t.nome} não estava presente e não fez a entrega (chegada ${U.fmtHora(t.entrega.naoEntregue.chegada)}; última atividade ${t.entrega.naoEntregue.ultimaAtividade ? U.fmtHora(t.entrega.naoEntregue.ultimaAtividade) : 'nenhuma'})` : ''}: ${t.entrega.naoEntregue.just}` : '', t.semEntregaDe ? `assumiu sem a entrega do turno de ${t.semEntregaDe.nome}: ${t.semEntregaDe.just}` : ''].filter(Boolean).join(' • ');
      L.push([U.fmtData(t.ini), t.nome, t.turnos.join(' + '), `${U.fmtDM(t.ini)} ${U.fmtHora(t.ini)}`, `${U.fmtDMFim(t.fim)} ${U.fmtFim(t.fim)}`, t.entrega ? `${t.entrega.naoEntregue ? (typeof turnoAbandonado === 'function' && turnoAbandonado(t) ? 'ABANDONO (GRAVÍSSIMA) – NÃO ENTREGUE – encerrado ' : 'NÃO ENTREGUE – encerrado ') : ''}${U.fmtDM(t.entrega.em)} ${U.fmtHora(t.entrega.em)}` : 'NÃO ENTREGOU', U.fmtNum(Turno.horasJornada(t), 1), t.ciencia ? U.fmtHora(t.ciencia.em) : '', t.entrega ? (t.entrega.pend || []).join(', ') : '', inc]);
    }
    return Ficha.abaSimples(L, [12, 30, 22, 14, 16, 16, 8, 10, 60, 60]);
  },

  async gerar(qual, ano) {
    const cfg = qual === 'oper' ? Ficha.OPER : Ficha.QUAL;
    const resp = await fetch(cfg.modelo); if (!resp.ok) throw new Error('Modelo da ficha não encontrado no aplicativo.');
    const zip = await JSZip.loadAsync(await resp.arrayBuffer());
    let wbXml = await zip.file('xl/workbook.xml').async('string'); let rels = await zip.file('xl/_rels/workbook.xml.rels').async('string');
    const alvo = {};
    for (const m of wbXml.matchAll(/<sheet [^>]*name="([^"]+)"[^>]*r:id="([^"]+)"/g)) {
      const rel = rels.match(new RegExp(`<Relationship [^>]*Target="([^"]+)"[^>]*Id="${m[2]}"|<Relationship [^>]*Id="${m[2]}"[^>]*Target="([^"]+)"`));
      const t = (rel[1] || rel[2]).replace(/^\//, ''); alvo[m[1].replace(/&amp;/g, '&')] = t.startsWith('xl/') ? t : `xl/${t}`;
    }
    const { up, cont } = qual === 'oper' ? Ficha.montarOper(ano) : Ficha.montarQual(ano);
    for (const [aba, cel] of Object.entries(up)) {
      const p = alvo[aba]; if (!p) throw new Error(`Aba ${aba} não existe no modelo.`);
      zip.file(p, Ficha.aplicar(await zip.file(p).async('string'), cel));
    }
    let ct = await zip.file('[Content_Types].xml').async('string');
    const extras = qual === 'oper' ? [['RASTREABILIDADE', Ficha.rastreabilidade(ano)], ['TURNOS', Ficha.turnos(ano)]] : [];
    extras.forEach(([nome, xml], i) => {
      const f = `xl/worksheets/sheet_app${i + 1}.xml`; zip.file(f, xml);
      wbXml = wbXml.replace('</sheets>', `<sheet xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" name="${nome}" sheetId="${90 + i}" state="visible" r:id="rIdApp${i + 1}"/></sheets>`);
      rels = rels.replace('</Relationships>', `<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="/${f}" Id="rIdApp${i + 1}"/></Relationships>`);
      ct = ct.replace('</Types>', `<Override PartName="/${f}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`);
    });
    // recalcula as fórmulas ao abrir (nomes de servidor automáticos, médias etc.)
    wbXml = /<calcPr[^>]*\/>/.test(wbXml) ? wbXml.replace(/<calcPr([^>]*?)\/>/, (m, a) => `<calcPr${a.replace(/ fullCalcOnLoad="[^"]*"/, '')} fullCalcOnLoad="1"/>`) : wbXml.replace('</workbook>', '<calcPr fullCalcOnLoad="1"/></workbook>');
    zip.file('xl/workbook.xml', wbXml); zip.file('xl/_rels/workbook.xml.rels', rels); zip.file('[Content_Types].xml', ct);
    if (zip.file('xl/calcChain.xml')) { zip.remove('xl/calcChain.xml'); ct = ct.replace(/<Override PartName="\/xl\/calcChain.xml"[^>]*\/>/, ''); zip.file('[Content_Types].xml', ct); rels = rels.replace(/<Relationship [^>]*calcChain[^>]*\/>/, ''); zip.file('xl/_rels/workbook.xml.rels', rels); }
    const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    return { blob, cont, nome: cfg.nome };
  },
};
