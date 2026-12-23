// (10/12, Bruno) sem o conceito de "atraso" para o operador: sem roxo, sem motivo do atraso, sem "lançamento com atraso" no relatório.
// (22/12/2026, Bruno) pontualidade RETIRADA do Desempenho: o operador pode lançar a folha até o fim do turno sem perder nota.
const SEM_ATRASO = true;
/* SAMAE Urussanga – ETA 1 • telas de lançamento (qualidade 2/2 h, processo, produtos, filtros, floculador, recalque, horas, entrega, tabelas, qualidade ETAs 1–10) */
'use strict';

const meuTurno = () => Turno.doServidor(Sessao.atual().nome);
const quem = () => Sessao.atual().nome;
function lerVarios(defs) { const v = {}, erros = []; for (const [id, nome, min, max, ob] of defs) { const r = lerCampo(id, nome, min, max, ob); if (r.erro) erros.push(r.erro); else v[id] = r.v; } return { v, erros }; }
// qualidade 2 em 2 h lançada com mais de 45 min de atraso pede o MOTIVO DO ATRASO (09/12); Voltar não grava (devolve false)
// processo (09/12, Bruno): sem tolerância – um por turno, obrigatório para entregar; lançado depois do turno de controle só fica anotado (informativo, sem motivo)
async function gravarComHistorico(loja, reg, ant, rotulo) {
  // contingência (09/12): hora/turno liberado pela administração – marcado, sem motivo de atraso e sem anotação de horário
  // (10/12) turno já entregue: hora/processo travado (lançamento novo ou alteração), salvo liberação da administração
  if (loja === 'q2h' || loja === 'proc') {
    const f = loja === 'q2h' ? Fechado.hora(reg.dia, reg.h) : Fechado.proc(reg.dia, reg.k);
    const IGN = ['id', 'em', 'por', 'ref', 'obs', 'corr', 'atraso', 'posJanela', 'conting', 'libTardio', 'dia', 'h', 'k', 'n'];
    if (f && (!ant || Object.keys(reg).some((k) => !IGN.includes(k) && String(reg[k] ?? '') !== String(ant[k] ?? '')))) { await avisar(Fechado.msg(f)); return false; }
  }
  if (!ant && (loja === 'q2h' || loja === 'proc')) {
    const lib = loja === 'q2h' ? Contingencia.liberada(Hora.ISO(reg.dia, reg.h)) : Contingencia.liberadaJanela(Hora.janelaTurno(reg.dia, reg.k).ini, Hora.janelaTurno(reg.dia, reg.k).fim);
    if (lib && !lib.tardio) reg.conting = lib.id; else if (lib) reg.libTardio = lib.id;
  }
  if (ant && ant.conting) reg.conting = ant.conting;
  if (!ant && loja === 'proc' && !reg.conting && SEM_ATRASO !== true) { const j = Hora.janelaTurno(reg.dia, reg.k); if (U.agoraISO() > j.fim) reg.posJanela = `${j.ini.slice(11, 16)}–${j.fim.slice(11, 16) === '00:00' ? '24:00' : j.fim.slice(11, 16)}`; }
  if (!ant && loja === 'q2h' && !reg.conting && SEM_ATRASO !== true) { // (10/12, Bruno) sem janela de motivo do atraso: o operador só tem pendente/lançado
    const ref = Hora.ISO(reg.dia, reg.h); const min = U.minEntre(ref, U.agoraISO());
    if (min > TOL_Q2H) {
      const m = await pedirMotivo({ titulo: `Lançamento com ${U.durTxt(min)} de atraso`, texto: `${rotulo.charAt(0).toUpperCase() + rotulo.slice(1)} está sendo lançada agora, às ${U.agoraHM()}.\nInforme o motivo do atraso – fica registrado com a hora real do lançamento.`, opcoes: MOTIVOS_ATRASO });
      if (!m) return false;
      reg.atraso = { min, motivo: m.motivo, txt: m.txt };
    }
  }
  if (ant) {
    if (ant && ant.atraso && !reg.atraso) reg.atraso = ant.atraso;
    if (ant && ant.posJanela && !reg.posJanela) reg.posJanela = ant.posJanela;
    const mud = Object.keys(reg).filter((k) => !['id', 'em', 'por', 'corr', 'dia', 'h', 'k', 'n', 'atraso', 'posJanela', 'conting', 'libTardio'].includes(k) && JSON.stringify(reg[k] ?? null) !== JSON.stringify(ant[k] ?? null));
    if (mud.length) { reg.corr = (ant.corr || []).concat([{ em: U.agoraISO(), por: quem(), campos: mud.map((k) => `${k}: ${ant[k] ?? '—'} → ${reg[k] ?? '—'}`).join('; ') }]); await S.registrar('correcao', quem(), `${rotulo}: ${reg.corr[reg.corr.length - 1].campos}`); }
    reg.em = ant.em; reg.por = ant.por;
  } else { await S.registrar('lancamento', quem(), reg.conting ? `${rotulo} • lançamento de contingência ${Contingencia.rotulo(Contingencia.porId(reg.conting))}` : reg.libTardio ? `${rotulo} • lançamento liberado pela administração ${Contingencia.rotulo(Contingencia.porId(reg.libTardio))}${reg.atraso ? ` • motivo do atraso: ${reg.atraso.motivo}` : ''}` : reg.atraso ? `${rotulo} • motivo do atraso: ${reg.atraso.motivo}${reg.atraso.txt && reg.atraso.txt !== reg.atraso.motivo ? ` – ${reg.atraso.txt}` : ''}` : reg.posJanela ? `${rotulo} • lançado depois do turno de controle (${reg.posJanela})` : rotulo, { ref: reg.ref || '' }); }
  await S.salvar(loja, reg); return true;
}

/* ---------- 3 · Qualidade 2 em 2 h ---------- */
const Q2C = [['f1', 'Filtro 1', 0, 1000, 'uT', 'turbF'], ['f2', 'Filtro 2', 0, 1000, 'uT', 'turbF'], ['f3', 'Filtro 3', 0, 1000, 'uT', 'turbF'], ['f4', 'Filtro 4', 0, 1000, 'uT', 'turbF'],
  ['ph', 'pH', 0, 14, '–', 'ph'], ['cor', 'Cor aparente', 0, 1000, 'uH', 'cor'], ['turb', 'Turbidez', 0, 1000, 'uT', 'turb'], ['fl', 'Fluoreto', 0, 10, 'mg/L', 'fl'], ['cl', 'Cloro res. livre', 0, 20, 'mg/L', 'cl']];
const LIM_Q2 = { ph: '6,0 a 9,5', cor: 'uH • ≤ 15', turb: 'uT • ≤ 5,0', fl: 'mg/L • ≤ 1,5', cl: 'mg/L • 0,2 a 5,0' };
function avisoFiltros() {
  const vs = ['f1', 'f2', 'f3', 'f4'].map((k) => U.num(($(`[data-campo="${k}"]`) || {}).value || ''));
  const ok = vs.filter((v) => v !== null && !isNaN(v)); const m = $('#q2media'); if (m) m.textContent = ok.length ? U.fmtNum(ok.reduce((a, b) => a + b, 0) / ok.length, 2) : '';
  const alto = vs.map((v, i) => (v !== null && v > 0.5 ? i + 1 : 0)).filter(Boolean); const av = $('#q2aviso'); if (!av) return;
  const verm = vs.some((v) => v !== null && v > 1);
  av.hidden = !alto.length; av.style.color = verm ? '#B42318' : '#7A4B00'; av.style.background = verm ? '#FDE8E7' : '#FFF4D6';
  av.textContent = alto.length ? `${alto.length > 1 ? `Filtros ${alto.join(', ')}` : `Filtro ${alto[0]}`} acima de 0,5 uT${verm ? ' – acima do máximo de 1,0 uT: lave o filtro' : ' – fique atento à lavagem'}.` : '';
}
ROTAS.qualidade2h = {
  html(dia, h) {
    const t = meuTurno(); const sa = slotAgora(); const qa = Hora.qAgora(); const hq = qa.h;
    dia = dia || qa.dia; h = Number(h) || hq; if (!Hora.abreQ(dia, h)) { dia = qa.dia; h = hq; }
    App.q2 = { dia, h }; const q = Q2.get(dia, h) || {};
    const pend = Q2.pendentes(t);
    const ops = Hora.QUAL.filter((k) => Hora.abreQ(sa.dia, k)).map((k) => ({ dia: sa.dia, h: k }));
    if (qa.dia !== sa.dia && !ops.find((o) => o.dia === qa.dia && o.h === qa.h)) ops.push(qa);
    for (const p of pend) if (!ops.find((o) => o.dia === p.dia && o.h === p.h)) ops.unshift(p);
    if (!ops.find((o) => o.dia === dia && o.h === h)) ops.unshift({ dia, h });
    const prazo = U.addHoras(Hora.ISO(dia, h), TOL_Q2H / 60); const quando = q.em || U.agoraISO(); const atraso = quando > prazo; // (11/12) só informativo nesta tela: não grava atraso, não pede motivo e não muda a cor no Painel
    const sel = kSelHora('hsel', ops.map((o) => `<option value="${o.dia}|${o.h}"${o.dia === dia && o.h === h ? ' selected' : ''}>${Hora.rotulo(o.h)}${o.dia !== sa.dia ? ` (${U.fmtDM(o.dia)})` : ''}${o.dia === dia && o.h === h ? '' : Q2.get(o.dia, o.h) ? '  ✓' : pend.find((p) => p.dia === o.dia && p.h === o.h) ? '  • pendente' : ''}</option>`).join(''), 'Hora da leitura');
    const chip = '';
    const turnoNm = Hora.TURNOS[Hora.turnoDaHora(h)];
    return kTela(kCab(`<span style="white-space:nowrap">Qualidade 2 em 2 h – leitura das</span>${sel}${chip}`, `${dataLonga(U.parseData(dia))} • ${turnoTxt(t)} • ${E(quem())}`),
      `<main data-form style="flex:1;padding:18px 28px;display:flex;flex-direction:column;gap:14px">
    ${kContingencia('qual', dia, h)}${kFechado(Fechado.hora(dia, h))}
    ${faixaHoras('qual', dia, h)}
    <section style="background:#FFFFFF;border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:12px">
      <div style="display:flex;justify-content:space-between;align-items:baseline">${kH2('ÁGUA FILTRADA – TURBIDEZ (uT)')}<span style="font-size:13px;color:#4A5A73">≤ 0,5 (95%) • máx. 1,0</span></div>
      <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px">
        ${Q2C.slice(0, 4).map((c) => `<label style="${KS.lab6}">${c[1]}${kInpRef(c[0], q[c[0]], 'turbF')}</label>`).join('')}
        <div style="${KS.lab6}">Média (automática)<output id="q2media" style="${KS.out};height:58px"></output></div>
      </div>
      <div id="q2aviso" hidden style="font-size:14px;color:#7A4B00;background:#FFF4D6;border-radius:10px;padding:8px 12px"></div>
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:12px">
      ${kH2('ÁGUA TRATADA – SAÍDA DO RESERVATÓRIO')}
      <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px">${Q2C.slice(4).map((c) => `<label style="${KS.lab6}">${c[1]}${kInpRef(c[0], q[c[0]], c[5])}<span style="font-size:12px;font-weight:500;color:#5C6B82">${LIM_Q2[c[0]]}</span></label>`).join('')}</div>
    </section>
    <label style="${KS.lab6}">Observações<textarea id="qobs" rows="2" style="${KS.txa}">${E(q.obs || '')}</textarea></label>
    ${kRegistro([`Servidor: <b>${E(q.por || quem())}</b>`, `Leitura: <b>${Hora.rotulo(h)}</b>${dia !== sa.dia ? ` de ${U.fmtDM(dia)}` : ''} (Turno ${turnoNm})`, `Hora real do lançamento: ${q.em ? `<b>${q.em.slice(11, 19)}</b>${q.em.slice(0, 10) !== dia ? ` (${U.fmtDM(q.em)})` : ''}` : kHoraReal()}`, `Situação: <b style="color:${atraso ? '#B42318' : '#1E6B3A'}">${atraso ? 'em atraso' : 'no horário'}</b> (prazo ${atraso ? 'era' : 'até'} ${U.fmtHora(prazo)})`])}
  </main>`, kRod('#/painel', kBtPri(`Salvar leitura das ${Hora.rotulo(h)}`)));
  },
  depois() {
    $('#hsel').onchange = (e) => { const [d, h] = e.target.value.split('|'); ir(`#/qualidade2h/${d}/${h}`); };
    ['f1', 'f2', 'f3', 'f4'].forEach((k) => $(`[data-campo="${k}"]`).addEventListener('input', avisoFiltros)); avisoFiltros();
    App.salvarAtual = async () => {
      const { v, erros } = lerVarios(Q2C.map((c) => [c[0], c[1], c[2], c[3], false]));
      if (erros.length) return avisar(erros.join('\n'));
      if (Object.values(v).every((x) => x === null)) return avisar('Lance pelo menos um resultado.');
      const { dia, h } = App.q2; const ant = Q2.get(dia, h);
      if ((await gravarComHistorico('q2h', { id: Q2.id(dia, h), dia, h, ...v, obs: $('#qobs').value.trim(), por: quem(), em: U.agoraISO(), ref: Hora.ISO(dia, h) }, ant, `qualidade 2 em 2 h ${U.fmtDM(dia)} ${Hora.rotulo(h)}`)) === false) return;
      toast('Leitura salva.'); ir(Contingencia.liberada(Hora.ISO(dia, h)) ? contProx('qual', dia, h) : '#/painel');
    };
  },
};

/* ---------- 5 · Processo e análises (turno fixo) + diárias da tratada ---------- */
const PRC = [['bt_ta', 'Temp. água', -5, 50, '°C'], ['bt_tr', 'Temp. ar', -10, 50, '°C'], ['b_ph', 'pH', 0, 14, '–'], ['b_tu', 'Turbidez', 0, 5000, 'uT'], ['b_co', 'Cor', 0, 5000, 'uH'], ['b_al', 'Alcalinidade', 0, 1000, 'mg/L'],
  ['c_ph', 'pH', 0, 14, '–'], ['c_tu', 'Turbidez', 0, 5000, 'uT'], ['c_al', 'Alcalinidade', 0, 1000, 'mg/L'], ['d_ph', 'pH', 0, 14, '–'], ['d_tu', 'Turbidez', 0, 5000, 'uT'], ['d_co', 'Cor', 0, 5000, 'uH']];
const Diaria = { get: (dia) => S.get('diaria', dia) };
// botões de coliformes / E. coli (incubando âmbar, ausente verde, presente vermelho)
const MICRO_COR = { inc: ['#E0A100', '#FFF1D6', '#7A4B00'], 0: ['#1E6B3A', '#E3F1E8', '#14512B'], 1: ['#B42318', '#B42318', '#FFFFFF'] };
function estiloMicro(v, on) { const c = MICRO_COR[v]; return on ? `border:2px solid ${c[0]};background:${c[1]};color:${c[2]};font-weight:800` : 'border:2px solid #C9D6E8;background:#FFFFFF;color:#1B2A44;font-weight:700'; }
// regra (08/12): o resultado (ausente/presente) só pode ser lançado depois de 24 h de incubação
const INCUB_H = 24;
const liberaRes = (inc) => (inc ? U.addHoras(inc, INCUB_H) : null);
const resLiberado = (inc) => !!inc && U.agoraISO() >= liberaRes(inc);
const txtLibera = (inc) => (inc ? `resultado liberado a partir de ${U.fmtDM(liberaRes(inc))} às ${U.fmtHora(liberaRes(inc))} (24 h de incubação)` : 'marque incubando; o resultado é lançado após 24 h de incubação');
function botoesMicro(campo, val, inc) {
  const o = [['inc', '⏳ Incubando'], ['0', 'Ausente'], ['1', 'Presente']];
  const temRes = val === 0 || val === 1 || val === '0' || val === '1';
  const bloq = (v) => v !== 'inc' && !temRes && !resLiberado(inc);
  const btn = ([v, t]) => bloq(v)
    ? `<button type="button" data-acao="micro" data-c="${campo}" data-v="${v}" data-bloq="${E(txtLibera(inc))}" aria-disabled="true" aria-pressed="false" style="flex:1;height:48px;border-radius:10px;font-family:Inter,sans-serif;font-size:15px;white-space:nowrap;padding:0 4px;cursor:not-allowed;border:2px dashed #C9D6E8;background:#F3F6FA;color:#9AA8BD;font-weight:700">🔒 ${t}</button>`
    : `<button type="button" data-acao="micro" data-c="${campo}" data-v="${v}" aria-pressed="${String(val ?? '') === v}" style="flex:1;height:48px;border-radius:10px;font-family:Inter,sans-serif;font-size:15px;white-space:nowrap;padding:0 4px;cursor:pointer;${estiloMicro(v, String(val ?? '') === v)}">${t}</button>`;
  const aviso = !temRes && (val === 'inc' || inc) && !resLiberado(inc) ? `<span style="font-size:12px;font-weight:600;color:#7A4B00">${E(txtLibera(inc))}</span>` : '';
  return `<div data-micro="${campo}" style="display:flex;gap:6px">${o.map(btn).join('')}</div>${aviso}`;
}
const INP_P = 'height:52px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-size:20px;font-weight:700;color:#1B2A44;min-width:0';
function campoP(id, nome, val, un, ref) {
  const inp = ref ? kInpRef(id, val, ref, INP_P.replace('border:2px solid #C9D6E8;', '') + ';height:52px') : kInp(id, val, INP_P);
  return `<label style="display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600">${nome}${inp}<span style="font-size:11px;font-weight:500;color:#5C6B82">${un}</span></label>`;
}
ROTAS.processo = {
  html(dia, k) {
    const t = meuTurno(); const agora = U.agoraISO(); const sa = slotAgora();
    if (dia === undefined) { dia = U.hoje(); k = Math.floor(U.agora().getHours() / 6); } else k = k === undefined ? Math.floor(U.agora().getHours() / 6) : Number(k);
    App.pr = { dia, k }; const p = Proc.get(dia, k) || {}; const dd = Diaria.get(dia) || {};
    App.micro = { col: dd.col ?? (dd.colInc ? 'inc' : null), ecoli: dd.ecoli ?? (dd.ecoliInc ? 'inc' : null) };
    const ops = Hora.TURNOS.map((nm, i) => { const j = Hora.janelaTurno(dia, i); const reg = Proc.get(dia, i); const meu = Turno.processos(t).some((x) => x.dia === dia && x.t === i);
      return `<option value="${i}"${i === k ? ' selected' : ''}${agora < j.ini ? ' disabled' : ''}>${nm} ${U.pad(6 * i)}–${U.pad(6 * i + 6)} • ${reg ? `✓ ${nomeCurto(reg.por)}` : agora < j.ini ? 'ainda não chegou' : meu ? 'pendente' : 'não é do seu turno'}</option>`; }).join('');
    const outros = Hora.TURNOS.map((nm, i) => (i !== k && Proc.get(dia, i) ? `${nm} (${nomeCurto(Proc.get(dia, i).por)}, ${U.fmtHora(Proc.get(dia, i).em)})` : null)).filter(Boolean);
    const cc = kContingencia('proc', dia, k) + kFechado(Fechado.proc(dia, k)); const PADP = cc && !PC ? '9px 18px' : '14px 18px'; // com a faixa de contingência o tablet compacta para caber sem rolar
    const grupo = (tit, ini, fim, span) => `<section style="grid-column:${span};background:#FFFFFF;border-radius:14px;padding:${PADP};display:flex;flex-direction:column;gap:10px">${kH2(tit, ' <span style="color:#B42318;font-size:12px;letter-spacing:0">* obrigatório</span>')}<div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px">${PRC.slice(ini, fim).map((c) => campoP(c[0], c[1], p[c[0]], c[4])).join('')}</div></section>`;
    const sel = `<span style="position:relative;display:block"><select id="psel" aria-label="Período do processo" style="height:42px;border-radius:10px;border:0;padding:0 36px 0 12px;font-family:Inter,sans-serif;font-size:19px;font-weight:800;color:#003D90;background:#FFFFFF;appearance:none;-webkit-appearance:none">${ops}</select><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#003D90" stroke-width="2.8" style="position:absolute;right:10px;top:11px;pointer-events:none"><path d="M6 9l6 6 6-6"></path></svg></span>`;
    const alfTxt = dd.alF !== undefined && dd.alF !== null ? `Já lançado ${dia === U.hoje() ? 'hoje' : `em ${U.fmtDM(dia)}`} por ${E(nomeCurto(dd.alFpor || ''))}${dd.alFem ? ` às ${U.fmtHora(dd.alFem)}` : ''}.` : '';
    return kTela(kCab(`<span>Processo e análises –</span>${sel}`, `${dataLonga(U.parseData(dia))} • ${E(quem())}`),
      `<nav aria-label="Escolha" style="padding:14px 28px 0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
    <button type="button" aria-pressed="true" style="height:50px;border-radius:12px;border:2px solid #003D90;background:#003D90;color:#FFFFFF;font-family:Inter,sans-serif;font-size:17px;font-weight:800">Processo – Turno ${Hora.TURNOS[k]}</button>
    <a href="#/qualidade" style="height:50px;border-radius:12px;border:2px solid #C9D6E8;background:#FFFFFF;color:#003D90;font-size:16px;font-weight:700;text-decoration:none;display:flex;align-items:center;justify-content:center">Qualidade da água (ETAs 1 a 10) ›</a>
  </nav>
  <main data-form style="flex:1;padding:${cc && !PC ? '10px' : '14px'} 28px;display:flex;flex-direction:column;gap:${cc && !PC ? 8 : 12}px">
    ${cc}
    ${outros.length ? `<div style="font-size:14px;color:#4A5A73">Já lançado ${dia === U.hoje() ? 'hoje' : `em ${U.fmtDM(dia)}`}: ${E(outros.join(', '))}.</div>` : ''}
    ${p.em ? `<div style="font-size:14px;color:#4A5A73">Este turno já foi lançado por ${E(p.por)} às ${U.fmtHora(p.em)} – ao salvar, a correção fica registrada.</div>` : ''}
    <!-- (09/12, Bruno) ordem escalonada: bruta › coagulada › decantada › filtrada, um quadro embaixo do outro, campos alinhados em 6 colunas -->
    <div style="display:flex;flex-direction:column;gap:10px;break-inside:avoid">${grupo('ÁGUA BRUTA', 0, 6, '1 / -1')}${grupo('ÁGUA COAGULADA', 6, 9, '1 / -1')}${grupo('ÁGUA DECANTADA', 9, 12, '1 / -1')}
    <section style="background:#FFFFFF;border-radius:14px;padding:${PADP};display:flex;flex-direction:column;gap:10px">${kH2('ÁGUA FILTRADA')}
      <div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;align-items:end"><div style="grid-column:span 2">${campoP('alF', 'Alumínio – filtrada', dd.alF, 'mg/L', 'al')}</div><div style="grid-column:3 / -1;font-size:13px;color:#4A5A73;line-height:1.45">${alfTxt}</div></div>
    </section></div>
    <section style="background:#FFFFFF;border-radius:14px;padding:${PADP};display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px">${kH2('ÁGUA TRATADA (SAÍDA DO RESERVATÓRIO)')}<a href="#/qualidade/1/${dia}" style="font-size:13px;font-weight:700;color:#003D90;white-space:nowrap">ver em Qualidade ›</a></div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">
        <div style="display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600">Coliformes totais${botoesMicro('col', App.micro.col, dd.colInc)}</div>
        <div style="display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600">E. coli${botoesMicro('ecoli', App.micro.ecoli, dd.ecoliInc)}</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">${campoP('fe', 'Ferro', dd.fe, 'mg/L • VMP 0,3', 'fe')}${campoP('mn', 'Manganês', dd.mn, 'mg/L • VMP 0,1', 'mn')}${campoP('alT', 'Alumínio – tratada', dd.alT, 'mg/L • VMP 0,2', 'al')}</div>
      <div style="font-size:13px;color:#4A5A73">Coliformes: marque incubando; resultado liberado após 24 h de incubação, até 48 h (depois fica ausente automaticamente).</div>
    </section>
    <div style="${KS.aviso}">Registro automático: <b>${E(quem())}</b> • hora real ${kHoraReal()} • Turno ${Hora.TURNOS[k]}</div>
  </main>`, kRod('#/painel', kBtPri('Salvar processo do turno')));
  },
  depois() {
    $('#psel').onchange = (e) => ir(`#/processo/${App.pr.dia}/${e.target.value}`);
    App.salvarAtual = async () => {
      const { dia, k } = App.pr; const a = lerVarios(PRC.map((c) => [c[0], c[1], c[2], c[3], false]));
      const b = lerVarios([['alF', 'Alumínio filtrada', 0, 20], ['fe', 'Ferro', 0, 50], ['mn', 'Manganês', 0, 20], ['alT', 'Alumínio tratada', 0, 20]]);
      const erros = [...a.erros, ...b.erros];
      const algum = Object.values(a.v).some((x) => x !== null);
      if (algum) for (const c of PRC) if (a.v[c[0]] === null) { erros.push('Bruta, coagulada e decantada: todos os campos são obrigatórios.'); break; }
      if (erros.length) return avisar([...new Set(erros)].join('\n'));
      const ant = Proc.get(dia, k);
      if (algum && (await gravarComHistorico('proc', { id: Proc.id(dia, k), dia, k, ...a.v, obs: ant ? ant.obs || '' : '', por: quem(), em: U.agoraISO(), ref: Hora.janelaTurno(dia, k).ini }, ant, `processo ${U.fmtDM(dia)} ${Hora.TURNOS[k]}`)) === false) return;
      await salvarDiaria(dia, { alF: b.v.alF, fe: b.v.fe, mn: b.v.mn, alT: b.v.alT });
      toast('Processo salvo.'); ir(Contingencia.liberadaJanela(Hora.janelaTurno(dia, k).ini, Hora.janelaTurno(dia, k).fim) ? contProx('proc', dia, k) : '#/painel');
    };
  },
};
async function salvarDiaria(dia, vals) {
  const ant = Diaria.get(dia); const r = { ...(ant || { id: dia, dia }) }; let mud = false;
  for (const [k, v] of Object.entries(vals)) if (v !== null && v !== undefined && r[k] !== v) { r[k] = v; r[k + 'por'] = quem(); r[k + 'em'] = U.agoraISO(); mud = true; }
  for (const c of ['col', 'ecoli']) {
    const m = App.micro && App.micro[c];
    if (m === 'inc' && !r[c + 'Inc'] && (r[c] === undefined || r[c] === null)) { r[c + 'Inc'] = U.agoraISO(); r[c + 'IncPor'] = quem(); mud = true; }
    if ((m === '0' || m === '1') && String(r[c] ?? '') !== m && (r[c] === 0 || r[c] === 1 || resLiberado(r[c + 'Inc']))) { r[c] = Number(m); r[c + 'Res'] = U.agoraISO(); r[c + 'por'] = quem(); mud = true; }
  }
  if (!r.por) r.por = quem();
  if (mud) await S.salvar('diaria', r);
}
// coliformes vencidos (48 h sem resultado) → ausente automático
async function vencerColiformes() {
  const lim = U.addHoras(U.agoraISO(), -48);
  for (const r of S.lista('diaria')) for (const c of ['col', 'ecoli']) if (r[c + 'Inc'] && (r[c] === undefined || r[c] === null) && r[c + 'Inc'] < lim) { r[c] = 0; r[c + 'Auto'] = U.agoraISO(); await S.salvar('diaria', r); }
  for (const r of S.lista('qual')) for (const c of ['s_col', 's_ecoli', 'r_col', 'r_ecoli']) if (r[c + 'Inc'] && (r[c] === undefined || r[c] === null) && r[c + 'Inc'] < lim) { r[c] = 0; r[c + 'Auto'] = U.agoraISO(); await S.salvar('qual', r); }
}

/* ---------- 6 · Produtos químicos ---------- */
const Consumo = {
  id: (turnoId) => `c|${turnoId}`,
  doTurno: (t) => S.get('consumo', Consumo.id(t.id)),
  doDia(dia) { const tot = {}; for (const c of S.lista('consumo')) if (c.dia === dia) for (const [k, v] of Object.entries(c.kg)) if (v !== null) tot[k] = (tot[k] || 0) + v; return tot; },
};
const TAB_C = (st, al = 'center') => `padding:3px 8px;text-align:${al};border-bottom:1px solid #EEF2F7;${st}`;
const ST_CAB = 'background:#EAF2FF;color:#003D90;font-weight:800', ST_LIN = 'background:#FFFFFF;color:#1B2A44;font-weight:600', ST_PEND = 'background:#FFFFFF;color:#8798B0;font-weight:500', ST_TOT = 'background:#E3F1E8;color:#14512B;font-weight:800', ST_K = 'background:#F3F6FA;color:#4A5A73;font-weight:500';
const kg = (v) => (v === null || v === undefined ? '—' : U.fmtNum(v));
function ultimoEstoque() { return S.lista('estoque').sort((a, b) => b.em.localeCompare(a.em))[0] || null; }
function proxSabado() { const d = U.agora(); const add = (6 - d.getDay() + 7) % 7 || (d.getHours() >= 8 ? 7 : 0); return U.addDias(U.hoje(), add); }
ROTAS.produtos = {
  html() {
    const t = meuTurno(); const d = Dosagem.atual(); const hist = Dosagem.historico().filter((x) => x.em.slice(0, 10) === U.hoje()).slice(0, 20); const c = Consumo.doTurno(t) || { kg: {} }; const cil = Cloro.emUso();
    const dia = U.hoje(); const doDia = S.lista('consumo').filter((x) => x.dia === dia).sort((a, b) => a.em.localeCompare(b.em)); const u = ultimoEstoque();
    const desde = (iso) => `${U.fmtDM(iso)} ${U.fmtHora(iso)}`;
    const hcells = ['Data e hora', 'Bruta (uT)', 'Dosagem', 'Servidor', 'Registro'].map((v) => `<span style="padding:3px 10px;font-size:13px;border-bottom:1px solid #EEF2F7;${ST_CAB}">${v}</span>`).join('') + hist.map((x, i) => {
      const prox = hist.slice(i + 1).find((y) => y.tipo === 'alterada') || Dosagem.historico().slice(i + 1).find((y) => y.tipo === 'alterada');
      const reg = x.tipo === 'mantida' ? 'mantida (troca de vazão)' : prox ? (x.mgL > prox.mgL ? `alterada de ${U.fmtNum(prox.mgL)} ↑` : x.mgL < prox.mgL ? `alterada de ${U.fmtNum(prox.mgL)} ↓` : 'alterada') : 'alterada';
      const st = x.tipo === 'mantida' ? ST_K : ST_LIN;
      return [desde(x.em), x.turb === null || x.turb === undefined ? '—' : U.fmtNum(x.turb), `${U.fmtNum(x.mgL)} mg/L`, E(nomeCurto(x.por)), reg].map((v) => `<span style="padding:3px 10px;font-size:13px;border-bottom:1px solid #EEF2F7;${st}">${v}</span>`).join('');
    }).join('') + (hist.length ? '' : `<span style="grid-column:1/-1;padding:6px 10px;font-size:13px;color:#8798B0">Nenhum registro de dosagem hoje.</span>`);
    // consumo do dia: uma linha por turno lançado + turnos de controle ainda sem lançamento
    const cob = new Set(doDia.flatMap((x) => { const tt = S.get('turnos', x.turno); return tt ? tt.turnos : []; }));
    const linhaC = (rot, vals, st) => [rot, ...vals].map((v, i) => `<span style="${TAB_C(st, i === 0 ? 'left' : 'center')}">${v}</span>`).join('');
    let tab = linhaC('Turno', CFG.produtos.map((p) => p.l1), ST_CAB);
    for (const x of doDia) { const tt = S.get('turnos', x.turno); tab += linhaC(`${tt ? (tt.turnos.length === 4 ? '24 h' : tt.turnos.join(' + ')) : 'Turno'} • ${E(nomeCurto(x.nome))} • ${U.fmtHora(x.em)}`, CFG.produtos.map((p) => kg(x.kg[p.id])), ST_LIN); }
    for (const nm of Hora.TURNOS) if (!cob.has(nm)) tab += linhaC(`${nm} • aguardando`, CFG.produtos.map(() => '—'), ST_PEND);
    const tot = Consumo.doDia(dia); const parcial = Hora.TURNOS.some((nm) => !cob.has(nm));
    tab += linhaC(`TOTAL DO DIA${parcial ? ' (parcial)' : ''}`, CFG.produtos.map((p) => (tot[p.id] ? U.fmtNum(tot[p.id]) : '—')), ST_TOT);
    const inp = 'height:52px;border-radius:10px;padding:0 10px;font-size:22px;font-weight:800;color:#1B2A44;min-width:0;box-sizing:border-box;border:3px solid #003D90;width:100%';
    const lab = 'display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600';
    const btA = (acao, txt, h = 54) => `<button type="button" data-acao="${acao}" style="height:${h}px;border-radius:12px;border:0;background:#003D90;color:#FFFFFF;font-family:Inter,sans-serif;font-size:${h === 52 ? 16 : 17}px;font-weight:800;line-height:1.1;cursor:pointer">${txt}</button>`;
    const resumoEst = u ? `${['sulf', 'cal', 'bar', 'flu'].map((k) => `${{ sulf: 'Sulfato', cal: 'Cal', bar: 'Barrilha', flu: 'Fluossilicato' }[k]} ${U.fmtNum(u.kg[k])}`).join(' • ')} kg • Cloro gás: ${u.cil.cheios} ${u.cil.cheios === 1 ? 'cheio' : 'cheios'}, ${u.cil.uso} em uso, ${u.cil.vazios} ${u.cil.vazios === 1 ? 'vazio' : 'vazios'}` : 'Nenhuma contagem registrada.';
    return kTela(kCab('Produtos químicos', `${dataLonga()} • ${turnoTxt(t)} • ${E(quem())}`),
      `<main data-form style="flex:1;padding:12px 28px;display:flex;flex-direction:column;gap:8px">
    <section style="background:#FFFFFF;border:3px solid #E0A100;border-radius:14px;padding:8px 16px;display:flex;flex-direction:column;gap:8px">
      <div style="display:flex;justify-content:space-between;align-items:baseline">${kH2('DOSAGEM DE SULFATO DE ALUMÍNIO (mg/L)')}<span style="font-size:14px;color:#4A5A73">em uso: <b style="font-size:20px;color:#1B2A44">${d ? U.fmtNum(d.mgL) : '—'} mg/L</b>${d ? ` desde ${desde(d.em)}${d.turb !== null && d.turb !== undefined ? ` • bruta ${U.fmtNum(d.turb)} uT` : ''}` : ''}</span></div>
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;align-items:end">
        <label style="${lab}">Hora da alteração <span style="color:#B42318;font-size:12px">* até agora</span><input type="time" id="dhora" value="${U.agoraHM()}" max="${U.agoraHM()}" style="height:52px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:20px;font-weight:700;color:#1B2A44;min-width:0;box-sizing:border-box;width:100%"></label>
        <label style="${lab}">Turbidez água bruta (uT) <span style="color:#B42318;font-size:12px">* analisar agora</span>${kInp('dturb', null, inp)}</label>
        <label style="${lab}">Nova dosagem (mg/L) <span style="color:#B42318;font-size:12px">* obrigatório</span>${kInp('dmg', null, inp)}</label>
        ${btA('dosagem', 'Registrar alteração', 52)}
      </div>
      <div class="dz-hist" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,.9fr) minmax(0,1fr) minmax(0,1.9fr);align-content:start;font-size:14px;border:1px solid #DCE3EE;border-radius:10px;overflow:auto">${hcells}</div>
    </section>
    <section class="pc-col2" style="background:#FFFFFF;border-radius:14px;padding:8px 16px;display:flex;flex-direction:column;gap:6px">
      <div style="display:flex;justify-content:space-between;align-items:baseline">${kH2('CLORO GÁS – TROCA DE CILINDRO')}<span style="font-size:13px;color:#4A5A73">${cil ? `em uso: nº ${E(cil.n)} desde ${desde(cil.em)} (${U.durTxt(U.minEntre(cil.em, U.agoraISO())).replace(/ \d+ min$/, '')})` : 'nenhum cilindro registrado'}</span></div>
      <div style="display:grid;grid-template-columns:210px minmax(0,1fr);gap:16px;align-items:start">
        <div style="display:flex;flex-direction:column;gap:6px">
          <label style="${lab}">Hora da troca <span style="color:#B42318;font-size:12px">* obrigatória</span><input type="time" id="chora" value="" style="height:46px;border-radius:10px;border:2px solid #C9D6E8;padding:0 12px;font-family:Inter,sans-serif;font-size:20px;font-weight:700;color:#1B2A44;min-width:0;box-sizing:border-box;width:100%"></label>
          <label style="${lab}">Nº do cilindro novo <span style="color:#B42318;font-size:12px">* obrigatório</span><input id="cnum" inputmode="numeric" autocomplete="off" style="height:46px;border-radius:10px;border:2px solid #C9D6E8;padding:0 12px;font-family:Inter,sans-serif;font-size:20px;font-weight:700;color:#1B2A44;min-width:0;box-sizing:border-box;width:100%"></label>
          ${btA('cloro', 'Registrar troca', 52)}
        </div>
        ${histCloro() || '<span style="font-size:14px;color:#4A5A73">Nenhuma abertura registrada.</span>'}
      </div>
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:10px 16px;display:flex;align-items:center;gap:14px">
      <div style="flex:1;display:flex;flex-direction:column;gap:4px">${kH2('CONTAGEM DE ESTOQUE')}
        <span style="font-size:14px;color:#4A5A73">${u ? `Última: ${U.semanaLonga[U.parseISO(u.em).getDay()].toLowerCase()} ${desde(u.em)} • ${E(nomeCurto(u.por))} • ` : ''}próxima: sábado ${U.fmtDM(proxSabado())} às 08:00</span>
        <span style="font-size:15px;font-weight:700">${resumoEst}</span></div>
      <a href="#/estoque" style="height:54px;padding:0 16px;border-radius:12px;border:2px solid #003D90;color:#003D90;font-size:16px;font-weight:800;text-decoration:none;display:flex;align-items:center;white-space:nowrap">Abrir contagem ›</a>
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:8px 16px;display:flex;flex-direction:column;gap:8px">
      <div style="display:flex;justify-content:space-between;align-items:baseline">${kH2(`CONSUMO DO MEU TURNO – ${E(t.turnos.length === 4 ? '24 h' : t.turnos.join(' + ').toUpperCase())} (kg)`)}<span style="font-size:13px;color:#4A5A73">só o que foi usado neste turno</span></div>
      <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr)) 150px;gap:8px;align-items:end">${CFG.produtos.map((p) => `<label style="${lab}"><span style="height:36px;line-height:18px;display:flex;flex-direction:column"><span>${p.l1}</span><span>${p.l2}</span></span>${kInp('k_' + p.id, c.kg[p.id], 'height:48px;font-size:21px;font-weight:700').replace('<input ', `<input aria-label="${p.l1} ${p.l2} (kg)" `)}</label>`).join('')}${btA('consumo', 'Salvar consumo<br>do turno', 52).replace('font-size:16px', 'font-size:15px')}</div>
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:8px 16px;display:flex;flex-direction:column;gap:8px">
      ${kH2(`CONSUMO DO DIA ${U.fmtDM(dia)} – SOMA DOS TURNOS (kg)`)}
      <div style="display:grid;grid-template-columns:minmax(0,2.4fr) repeat(${CFG.produtos.length},minmax(0,1fr));font-size:14px;border:1px solid #DCE3EE;border-radius:10px;overflow:hidden">${tab}</div>
    </section>
  </main>`, `<footer style="padding:10px 28px 14px;background:#FFFFFF;border-top:1px solid #DCE3EE;display:flex;gap:14px;position:sticky;bottom:0"><button type="button" data-acao="voltar" data-para="#/painel" style="${KS.btVoltar}">Voltar</button>${kBtPri('Concluir')}</footer>`);
  },
  depois() {
    App.salvarAtual = async () => { if (await salvarConsumo(true) === false) return; if (await registrarCloro(true) === false) return; toast('Salvo.'); ir('#/painel'); };
  },
};
// histórico das aberturas de cilindro de cloro gás: 10 últimas, a mais nova em cima
function histCloro() {
  const l = S.lista('cloro').sort((a, b) => b.em.localeCompare(a.em)); const C = '92px 70px minmax(0,1fr) 112px';
  if (!l.length) return '';
  return `<div class="hcl">${HL_CAB(C, ['Abertura', 'Cilindro', 'Servidor', 'Tempo de uso'])}${l.slice(0, 10).map((x, i) => { const fim = i ? l[i - 1].em : U.agoraISO(); const dd = U.durTxt(U.minEntre(x.em, fim)).replace(/ \d+ min$/, '');
    return HL(C, `<b>${U.fmtDM(x.em)} ${U.fmtHora(x.em)}</b><span style="font-weight:700;color:#003D90">nº ${E(x.n)}</span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${E(nomeCurto(x.por))}</span><span style="text-align:right;white-space:nowrap;font-weight:${i ? 600 : 800};color:${i ? '#1B2A44' : '#14512B'}">${i ? dd : `em uso ${dd}`}</span>`).replace('min-height:30px', 'min-height:23px').replace('font-size:14px', 'font-size:13px');  }).join('')}</div>`;
}
// consumo do turno (botão próprio ou "Concluir")
async function salvarConsumo(silencioso) {
  const t = meuTurno(); const r = lerVarios(CFG.produtos.map((p) => ['k_' + p.id, p.l1, 0, 100000, false])); if (r.erros.length) { await avisar(r.erros.join('\n')); return false; }
  const kgv = {}; for (const p of CFG.produtos) kgv[p.id] = r.v['k_' + p.id];
  if (!Object.values(kgv).some((x) => x !== null)) { if (!silencioso) await avisar('Lance o consumo de pelo menos um produto.'); return silencioso ? null : false; }
  const ant = Consumo.doTurno(t);
  await gravarComHistorico('consumo', { id: Consumo.id(t.id), dia: ant ? ant.dia : U.hoje(), turno: t.id, nome: quem(), kg: kgv, por: quem(), em: U.agoraISO() }, ant, `consumo de produtos químicos (turno ${t.turnos.join('+')})`);
  if (!silencioso) { toast('Consumo do turno salvo.'); render(); }
  return true;
}
async function registrarCloro(silencioso) {
  const ch = $('#chora').value, cn = $('#cnum').value.trim();
  if (!ch && !cn) { if (!silencioso) await avisar('Preencha a hora da troca e o nº do cilindro novo.'); return silencioso ? null : false; }
  if (!ch || !cn) { await avisar('Cloro gás: preencha a hora da troca e o nº do cilindro.'); return false; }
  const em = `${U.hoje()}T${ch}:00`; if (em > U.agoraISO()) { await avisar('Hora da troca do cilindro no futuro.'); return false; }
  if (S.lista('cloro').some((x) => x.em.slice(0, 10) === U.hoje())) { await avisar('Já existe abertura de cilindro hoje (a ficha aceita uma por dia). Fale com a chefia.'); return false; }
  await S.salvar('cloro', { id: U.uid(), em, n: cn, por: quem() }); await S.registrar('cloro', quem(), `abertura do cilindro ${cn} às ${ch}`);
  if (!silencioso) { toast('Troca de cilindro registrada.'); render(); }
  return true;
}
async function registrarDosagem() {
  const hm = $('#dhora').value; const tb = lerCampo('dturb', 'Turbidez água bruta', 0, 5000, true); const mg = lerCampo('dmg', 'Nova dosagem', 0, 200, true);
  const erros = [tb.erro, mg.erro].filter(Boolean); if (!hm) erros.push('Hora: obrigatória');
  const em = `${U.hoje()}T${hm}:00`; if (hm && em > U.agoraISO()) erros.push('Hora no futuro.');
  if (erros.length) return avisar(erros.join('\n'));
  const ant = Dosagem.atual();
  await S.salvar('dosagem', { id: U.uid(), em, tipo: 'alterada', mgL: mg.v, turb: tb.v, por: quem() });
  await S.registrar('dosagem', quem(), `dosagem de sulfato ${ant ? U.fmtNum(ant.mgL) : '—'} → ${U.fmtNum(mg.v)} mg/L às ${hm} (bruta ${U.fmtNum(tb.v)} uT)`);
  toast('Dosagem registrada.'); render();
}
const EST_P = [['sulf', 'Sulfato', 'de alumínio'], ['cal', 'Cal', 'hidratada'], ['bar', 'Barrilha', 'leve'], ['flu', 'Fluossilicato', 'de sódio']];
function msgEstoque(v, cil) {
  const ag = U.agora();
  return `ETA 1 – Estoque de produtos químicos\n${U.semanaLonga[ag.getDay()]} ${U.fmtData(U.hoje())} • ${U.agoraHM()} • ${nomeCurto(quem())}\n${EST_P.map(([k, a, b]) => `${a} ${b}: ${v[k] === null || v[k] === undefined || isNaN(v[k]) ? '—' : U.fmtNum(v[k])} kg`).join('\n')}\nCloro gás: ${v.cheios ?? '—'} cheios • ${v.uso ?? '—'} em uso${cil ? ` (nº ${cil.n})` : ''} • ${v.vazios ?? '—'} vazios`;
}
function lerEstoque() { const v = {}; for (const [k] of EST_P) v[k] = kNumKg(($(`[data-campo="e_${k}"]`) || {}).value); for (const k of ['cheios', 'uso', 'vazios']) v[k] = U.num(($(`[data-campo="e_${k}"]`) || {}).value); return v; }
ROTAS.estoque = {
  html() {
    const t = meuTurno(); const hist = S.lista('estoque').sort((a, b) => b.em.localeCompare(a.em)); const u = hist[0]; const cil = Cloro.emUso();
    const sab = U.agora().getDay() === 6; const antTxt = sab ? 'sábado passado' : 'última contagem';
    const lab = 'display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600';
    const inp = (id, h = 58) => kInp('e_' + id, null, `height:${h}px;font-size:22px;font-weight:800`);
    const tcel = (v, st, i) => `<span style="padding:8px 8px;text-align:${i === 0 ? 'left' : 'center'};border-bottom:1px solid #EEF2F7;${st}">${v}</span>`;
    const tab = ['Sábado • servidor', 'Sulfato', 'Cal', 'Barrilha', 'Fluossil.', 'Cl₂ C/U/V'].map((v, i) => tcel(v, ST_CAB, i)).join('') + hist.slice(0, 4).map((x) => [`${U.fmtDM(x.em)} ${U.fmtHora(x.em)} • ${E(nomeCurto(x.por))}`, U.fmtNum(x.kg.sulf), U.fmtNum(x.kg.cal), U.fmtNum(x.kg.bar), U.fmtNum(x.kg.flu), `${x.cil.cheios} / ${x.cil.uso} / ${x.cil.vazios}`].map((v, i) => tcel(v, ST_LIN, i)).join('')).join('');
    return kTela(kCab(`Contagem de estoque${sab ? ' – sábado' : ''}`, `${dataLonga()} • ${turnoTxt(t)} • ${E(quem())}`, { voltar: '#/produtos' }),
      `<main data-form style="flex:1;padding:16px 28px;display:flex;flex-direction:column;gap:12px">
    <section style="background:#FFFFFF;border:3px solid #E0A100;border-radius:14px;padding:14px 18px;display:flex;flex-direction:column;gap:12px">
      <div style="display:flex;justify-content:space-between;align-items:baseline">${kH2('ESTOQUE NA ETA AGORA (kg)', kObrig())}<span style="font-size:13px;color:#4A5A73">contar no depósito</span></div>
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${EST_P.map(([k, a, b]) => `<label style="${lab}"><span style="height:36px;line-height:18px;display:flex;flex-direction:column"><span>${a}</span><span>${b}</span></span>${inp(k)}<span style="font-size:12px;color:#4A5A73">${antTxt}: ${u ? U.fmtNum(u.kg[k]) : '—'}</span></label>`).join('')}</div>
    </section>
    <section style="background:#FFFFFF;border:3px solid #E0A100;border-radius:14px;padding:14px 18px;display:flex;flex-direction:column;gap:10px">
      ${kH2('CLORO GÁS – CILINDROS (unidades)', kObrig())}
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">
        <label style="${lab}">Cheios${inp('cheios', 56)}<span style="font-size:12px;color:#4A5A73">${antTxt}: ${u ? u.cil.cheios : '—'}</span></label>
        <label style="${lab}">Em uso${inp('uso', 56)}<span style="font-size:12px;color:#4A5A73">${cil ? `nº ${E(cil.n)} desde ${U.fmtDM(cil.em)}` : `${antTxt}: ${u ? u.cil.uso : '—'}`}</span></label>
        <label style="${lab}">Vazios${inp('vazios', 56)}<span style="font-size:12px;color:#4A5A73">${antTxt}: ${u ? u.cil.vazios : '—'}</span></label>
      </div>
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:14px 18px;display:flex;flex-direction:column;gap:10px">
      ${kH2('MENSAGEM PARA O GRUPO DOS OPERADORES')}
      <div id="emsg" style="background:#E7F6E9;border-radius:12px;padding:12px 14px;font-size:15px;line-height:1.5;white-space:pre-line;font-family:Inter,sans-serif"></div>
      <button type="button" data-acao="salvar" style="height:60px;border-radius:12px;border:0;background:#1E8E3E;color:#FFFFFF;font-family:Inter,sans-serif;font-size:18px;font-weight:800;cursor:pointer">Gravar e enviar no WhatsApp</button>
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:14px 18px;display:flex;flex-direction:column;gap:10px">
      ${kH2('ÚLTIMAS CONTAGENS (kg)')}
      ${hist.length ? `<div style="display:grid;grid-template-columns:1.5fr repeat(4,minmax(0,1fr)) 1.1fr;font-size:14px;border:1px solid #DCE3EE;border-radius:10px;overflow:hidden">${tab}</div>` : '<span style="font-size:14px;color:#4A5A73">Nenhuma contagem registrada.</span>'}
    </section>
  </main>`, `<footer style="${KS.foot}"><button type="button" data-acao="voltar" data-para="#/produtos" style="${KS.btVoltar}">Voltar</button></footer>`);
  },
  depois() {
    const atual = () => { $('#emsg').textContent = msgEstoque(lerEstoque(), Cloro.emUso()); };
    $$('[data-campo^="e_"]').forEach((x) => x.addEventListener('input', atual)); atual();
    App.salvarAtual = async () => {
      const v = lerEstoque(); const falta = [...EST_P.map(([k, a]) => [k, a]), ['cheios', 'Cilindros cheios'], ['uso', 'Cilindros em uso'], ['vazios', 'Cilindros vazios']].filter(([k]) => v[k] === null || isNaN(v[k]) || v[k] < 0);
      if (falta.length) { falta.forEach(([k]) => { const el = $(`[data-campo="e_${k}"]`); if (el) el.classList.add('erro'); }); return avisar(`Preencha: ${falta.map((x) => x[1]).join(', ')}.`); }
      const reg = { id: U.uid(), em: U.agoraISO(), por: quem(), kg: { sulf: v.sulf, cal: v.cal, bar: v.bar, flu: v.flu }, cil: { cheios: v.cheios, uso: v.uso, vazios: v.vazios } };
      await S.salvar('estoque', reg); await S.registrar('estoque', quem(), 'contagem de estoque');
      window.open(`https://wa.me/?text=${encodeURIComponent(msgEstoque(v, Cloro.emUso()))}`, '_blank'); toast('Contagem gravada.'); ir('#/produtos');
    };
  },
};

/* ---------- 7 · Lavagem de filtros (quadro 7) ---------- */
const INP_T = 'height:54px;border-radius:10px;border:2px solid #C9D6E8;padding:0 12px;font-family:Inter,sans-serif;font-size:21px;font-weight:700;color:#1B2A44;min-width:0;box-sizing:border-box;width:100%;background:#FFFFFF';
const LAB = 'display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600';
const BT_AZ = (acao, txt, st = '') => `<button type="button" data-acao="${acao}" style="height:54px;border-radius:12px;border:0;background:#003D90;color:#FFFFFF;font-family:Inter,sans-serif;font-size:17px;font-weight:800;cursor:pointer;${st}">${txt}</button>`;
const BT_CORR = (acao, id, h = 28) => `<button type="button" data-acao="${acao}" data-id="${id}" style="height:${h}px;${h > 34 ? 'padding:0 12px;' : ''}border-radius:8px;border:2px solid #C9D6E8;background:#FFFFFF;color:#003D90;font-family:Inter,sans-serif;font-size:13px;font-weight:700;cursor:pointer">Corrigir</button>`;
// linha compacta dos históricos (filtros, floculadores, cloro gás, recalque) – cabem sem rolar
const HL = (cols, cel) => `<div class="hl" style="display:grid;grid-template-columns:${cols};gap:8px;padding:2px 0;min-height:30px;box-sizing:border-box;border-bottom:1px solid #EEF2F7;font-size:14px;align-items:center">${cel}</div>`;
const HL_CAB = (cols, nomes) => `<div style="display:grid;grid-template-columns:${cols};gap:8px;padding:3px 0;font-size:12px;font-weight:800;letter-spacing:.3px;color:#003D90;border-bottom:2px solid #DCE3EE">${nomes.map((n) => `<span>${n}</span>`).join('')}</div>`;
// tablet: histórico longo em duas colunas lado a lado (10 + 10), cada uma com o cabeçalho; PC: uma coluna
const HL2 = (cab, linhas) => (PC ? cab + linhas.join('') : `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:start">${[linhas.slice(0, Math.ceil(linhas.length / 2)), linhas.slice(Math.ceil(linhas.length / 2))].map((l) => `<div>${l.length ? cab + l.join('') : ''}</div>`).join('')}</div>`);
function pintarEscolha(sel, alvo, on, off) { $$(sel).forEach((x) => { const s = x === alvo ? on : off; x.style.border = s[0]; x.style.background = s[1]; x.style.color = s[2]; if (s[3]) x.style.fontWeight = s[3]; x.setAttribute('aria-pressed', String(x === alvo)); }); }
function procFiltro() { const i = $('#fini').value, f = $('#ffim').value, m = U.num($('[data-campo="fmin"]').value); const el = $('#fproc'); if (!el) return; const dur = i && f ? (U.hmMin(f) - U.hmMin(i) + 1440) % 1440 : null; el.innerHTML = dur !== null || m ? `Procedimento: ${dur !== null ? `${dur} min` : '—'} • retrolavagem: <b>${m !== null && !isNaN(m) ? `${U.fmtNum(m)} min` : '—'}</b>` : ''; }
ROTAS.filtros = {
  html() {
    const todas = S.lista('filtros').sort((a, b) => (b.data + b.ini).localeCompare(a.data + a.ini)); App.filtro = null; App.filtroEd = null;
    const ult = (f) => todas.find((x) => x.filtro === f);
    const card = (f) => {
      const u = ult(f); const hoje = u && u.data === U.hoje(); const dias = u ? Math.floor(U.minEntre(`${u.data}T${u.ini}:00`, U.agoraISO()) / 1440) : null;
      const [bd, bg, cor] = hoje ? ['#2E8B57', '#E3F1E8', '#14512B'] : !u || dias >= 3 ? ['#E0A100', '#FFF1D6', '#7A4B00'] : ['#DCE3EE', '#FFFFFF', '#1B2A44'];
      return `<div style="border-radius:14px;border:3px solid ${bd};background:${bg};color:${cor};padding:14px 10px;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center"><span style="font-size:24px;font-weight:800">F${f}</span><span style="font-size:13px;font-weight:800">${hoje ? '✓ LAVADO HOJE' : !u ? '⚠ sem registro' : dias >= 3 ? `⚠ há ${dias} dias` : 'filtrando'}</span><span style="font-size:12px;font-weight:500">${u ? (hoje ? `${U.fmtDM(u.data)} ${u.ini} • ${u.min} min` : `última: ${U.fmtDM(u.data)} ${u.ini}`) : '&nbsp;'}</span><span style="font-size:12px;font-weight:700">${u ? `👤 ${E(nomeCurto(u.por))}` : '&nbsp;'}</span></div>`;
    };
    const h20 = todas.slice(0, 20); const CF = PC ? '56px 74px 104px minmax(0,1fr) 60px 76px' : '50px minmax(0,1fr) 52px 70px';
    return kTela(kCab('Lavagem de filtros', `${dataLonga()} • ${E(quem())}`),
      `<main data-form style="flex:1;padding:16px 28px;display:flex;flex-direction:column;gap:12px">
    <div class="pc-full" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${[1, 2, 3, 4].map(card).join('')}</div>
    <section style="background:#FFFFFF;border-radius:14px;padding:14px 18px;display:flex;flex-direction:column;gap:10px;border:2px solid #003D90">
      <h2 id="ftit" style="${KS.h2}">LANÇAR LAVAGEM DE FILTRO</h2>
      <div style="display:grid;grid-template-columns:200px;gap:12px;align-items:end"><label style="${LAB}">Dia<input type="date" id="fdia" value="${U.hoje()}" max="${U.hoje()}" style="${INP_T};font-size:17px"></label></div>
      <div role="group" aria-label="Filtro" style="display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:600">Filtro <span style="color:#B42318;font-size:12px">* obrigatório – toque um</span>
        <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${[1, 2, 3, 4].map((f) => `<button type="button" data-acao="filtro" data-f="${f}" aria-pressed="false" style="height:60px;border-radius:12px;border:2px solid #C9D6E8;background:#FFFFFF;color:#1B2A44;font-family:Inter,sans-serif;font-size:20px;font-weight:700;cursor:pointer">Filtro ${U.pad(f)}</button>`).join('')}</div></div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:start">
        <label style="${LAB}">Início do procedimento <span style="color:#B42318;font-size:12px">* obrigatório</span><input type="time" id="fini" style="${INP_T}"></label>
        <label style="${LAB}">Fim do procedimento <span style="color:#B42318;font-size:12px">* obrigatório</span><input type="time" id="ffim" style="${INP_T}"></label>
        <label style="${LAB}">Retrolavagem (min) <span style="color:#B42318;font-size:12px">* obrigatório</span>${kInp('fmin', null, 'height:54px;font-size:21px;font-weight:700;border-color:#003D90').replace('inputmode="decimal"', 'inputmode="numeric"')}<span style="font-size:12px;font-weight:500;color:#4A5A73">só o tempo de água tratada na retrolavagem</span></label>
      </div>
      <div id="fproc" style="font-size:14px;color:#0B3570"></div>
      ${BT_AZ('salvarfiltro', 'Salvar lavagem', 'height:64px;font-size:19px')}
    </section>
    <section class="pc-col2" style="background:#FFFFFF;border-radius:14px;padding:14px 18px;display:flex;flex-direction:column;gap:10px">
      ${kH2('LAVAGENS – ÚLTIMOS 20 REGISTROS')}
      <div class="hist20">${h20.length ? (PC ? HL2(HL_CAB(CF, ['Dia', 'Filtro', 'Procedimento', 'Servidor', 'Retrol.', '']), h20.map((x) => HL(CF, `<b>${U.fmtDM(x.data)}</b><span style="font-weight:700;color:#003D90">Filtro ${U.pad(x.filtro)}</span><span>${x.ini} – ${x.fim}</span><span style="color:#4A5A73;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${E(nomeCurto(x.por))}</span><span style="text-align:right;font-weight:800">${x.min} min</span>${BT_CORR('corrfiltro', x.id)}`)))
        : HL2(HL_CAB(CF, ['Dia', 'Procedimento', 'Retrol.', '']), h20.map((x) => HL(CF, `<span style="line-height:1.15"><b>${U.fmtDM(x.data)}</b><br><b style="color:#003D90">F${x.filtro}</b></span><span style="line-height:1.15;min-width:0">${x.ini} – ${x.fim}<br><span style="color:#4A5A73;font-size:13px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${E(nomeCurto(x.por))}</span></span><span style="text-align:right;font-weight:800">${x.min} min</span>${BT_CORR('corrfiltro', x.id)}`)))) : '<span style="font-size:14px;color:#4A5A73">Nenhuma lavagem registrada.</span>'}</div>
    </section>
  </main>`, kRod('#/painel', kBtPri('Concluir')));
  },
  depois() {
    ['#fini', '#ffim'].forEach((s) => $(s).addEventListener('input', procFiltro)); $('[data-campo="fmin"]').addEventListener('input', procFiltro);
    App.salvarAtual = async () => { if ($('#fini').value || $('#ffim').value || App.filtro) { if (await salvarFiltro() === false) return; } ir('#/painel'); };
  },
};
async function salvarFiltro() {
  const f = App.filtro; const dia = $('#fdia').value, ini = $('#fini').value, fim = $('#ffim').value; const m = lerCampo('fmin', 'Retrolavagem', 0, 1440, true);
  const erros = []; if (!f) erros.push('Escolha o filtro.'); if (!dia || !ini || !fim) erros.push('Dia, início e fim são obrigatórios.'); if (m.erro) erros.push(m.erro);
  if (ini && fim && m.v !== null) { const dur = (U.hmMin(fim) - U.hmMin(ini) + 1440) % 1440; if (m.v > dur) erros.push(`Retrolavagem (${m.v} min) maior que o procedimento (${dur} min).`); }
  if (dia && ini && `${dia}T${ini}` > U.agoraISO()) erros.push('Hora no futuro.');
  if (erros.length) { await avisar(erros.join('\n')); return false; }
  const ant = App.filtroEd ? S.get('filtros', App.filtroEd) : null;
  await gravarComHistorico('filtros', { id: ant ? ant.id : U.uid(), data: dia, filtro: f, ini, fim, min: m.v, por: quem(), em: U.agoraISO() }, ant, `lavagem Filtro ${f} ${U.fmtDM(dia)} ${ini}–${fim} • ${m.v} min`);
  toast(ant ? 'Lavagem corrigida.' : 'Lavagem salva.'); render(); return true;
}
const ESC_ON = ['3px solid #003D90', '#003D90', '#FFFFFF', '800'], ESC_OFF = ['2px solid #C9D6E8', '#FFFFFF', '#1B2A44', '700'];

/* ---------- 8 · Floculador / decantador (quadro 8) ---------- */
function flocAberto(u) { return S.lista('floc').filter((x) => x.unidade === u && !x.fim).sort((a, b) => (b.data + b.ini).localeCompare(a.data + a.ini))[0] || null; }
ROTAS.floculador = {
  html() {
    App.floc = { u: null, serv: null, ed: null };
    const ult = S.lista('floc').sort((a, b) => (b.data + b.ini).localeCompare(a.data + a.ini));
    const un = CFG.floc.unidades.map((u) => { const ab = flocAberto(u); const x = ult.find((y) => y.unidade === u);
      return `<button type="button" data-acao="flocu" data-u="${E(u)}" aria-pressed="false" style="border-radius:14px;border:3px solid #DCE3EE;background:#FFFFFF;color:#1B2A44;padding:14px 8px;display:flex;flex-direction:column;align-items:center;gap:4px;font-family:Inter,sans-serif;cursor:pointer"><span style="font-size:18px;font-weight:800">${E(u)}</span><span style="font-size:12px;font-weight:600">${ab ? `em serviço desde ${ab.data !== U.hoje() ? U.fmtDM(ab.data) + ' ' : ''}${ab.ini}` : x ? `última: ${U.fmtDM(x.data)}` : 'sem registro'}</span></button>`; }).join('');
    const dur = (x) => (x.fim ? kDurHM((U.hmMin(x.fim) - U.hmMin(x.ini) + 1440) % 1440) : 'em serviço'); const CL = PC ? '92px 118px minmax(0,1fr) 74px 76px' : '96px minmax(0,1fr) 70px';
    return kTela(kCab('Floculadores e decantadores', `${dataLonga()} • ${E(quem())}`),
      `<main data-form style="flex:1;padding:16px 28px;display:flex;flex-direction:column;gap:12px">
    <div class="pc-full" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${un}</div>
    <section style="background:#FFFFFF;border-radius:14px;padding:14px 18px;display:flex;flex-direction:column;gap:10px">
      <h2 id="flt" style="${KS.h2}">REGISTRAR SERVIÇO – escolha a unidade acima</h2>
      <div style="display:flex;flex-wrap:wrap;gap:8px">${CFG.floc.servicos.map((sv) => `<button type="button" data-acao="flocs" data-s="${E(sv)}" aria-pressed="false" style="height:48px;padding:0 16px;border-radius:999px;border:2px solid #DCE3EE;background:#FFFFFF;color:#1B2A44;font-family:Inter,sans-serif;font-size:15px;font-weight:700;cursor:pointer">${E(sv)}</button>`).join('')}</div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:end">
        <label style="${LAB}">Início<input type="time" id="flini" style="${INP_T}"></label>
        <label style="${LAB}">Término<input type="time" id="flfim" style="${INP_T}"></label>
        <button type="button" data-acao="termagora" style="height:54px;border-radius:12px;border:2px solid #003D90;background:#FFFFFF;color:#003D90;font-family:Inter,sans-serif;font-size:17px;font-weight:700;cursor:pointer">Término = agora</button>
      </div>
      <label style="${LAB}">Observações<input id="flobs" placeholder="opcional" style="${INP_T};font-size:17px;font-weight:500"></label>
      ${BT_AZ('salvarfloc', 'Registrar serviço')}
    </section>
    <section class="pc-col2" style="background:#FFFFFF;border-radius:14px;padding:14px 18px;display:flex;flex-direction:column;gap:10px">
      ${kH2('SERVIÇOS – ÚLTIMOS 20 REGISTROS')}
      <div class="hist20">${ult.length ? (PC ? HL2(HL_CAB(CL, ['Início', 'Unidade', 'Serviço • servidor', 'Duração', '']), ult.slice(0, 20).map((x) => HL(CL, `<b>${U.fmtDM(x.data)} ${x.ini}</b><span style="font-weight:700;color:#003D90">${E(x.unidade)}</span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${E(x.servico)} • ${E(nomeCurto(x.por))}</span><span style="text-align:right;font-weight:700">${dur(x)}</span>${BT_CORR('corrfloc', x.id)}`)))
        : HL2(HL_CAB(CL, ['Início', 'Unidade • serviço', '']), ult.slice(0, 20).map((x) => HL(CL, `<span style="line-height:1.2;white-space:nowrap"><b>${U.fmtDM(x.data)} ${x.ini}</b><br><span style="font-size:13px">${dur(x)}</span></span><span style="line-height:1.2;min-width:0"><b style="color:#003D90">${E(x.unidade)}</b><br><span style="font-size:13px;color:#4A5A73;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${E(x.servico)} • ${E(nomeCurto(x.por))}</span></span>${BT_CORR('corrfloc', x.id)}`)))) : '<span style="font-size:14px;color:#4A5A73">Nenhum serviço registrado.</span>'}</div>
    </section>
  </main>`, kRod('#/painel', kBtPri('Concluir')));
  },
  depois() { App.salvarAtual = async () => { if (App.floc.u && ($('#flini').value || App.floc.serv)) { if (await salvarFloc() === false) return; } ir('#/painel'); }; },
};
async function salvarFloc() {
  const { u, serv: sv, ed } = App.floc; const ini = $('#flini').value, fim = $('#flfim').value;
  const erros = []; if (!u) erros.push('Escolha a unidade.'); if (!sv) erros.push('Serviço: obrigatório.'); if (!ini) erros.push('Início: obrigatório.');
  if (erros.length) { await avisar(erros.join('\n')); return false; }
  const ant = ed ? S.get('floc', ed) : null; const dia = ant ? ant.data : U.hoje();
  await gravarComHistorico('floc', { id: ant ? ant.id : U.uid(), data: dia, unidade: u, servico: sv, ini, fim, obs: $('#flobs').value.trim(), por: quem(), em: U.agoraISO() }, ant, `${u} – ${sv} ${U.fmtDM(dia)} ${ini}–${fim || '…'}`);
  toast(App.floc.corr ? 'Serviço corrigido.' : fim ? 'Serviço registrado.' : 'Serviço iniciado – lance o término quando terminar.'); render(); return true;
}

/* ---------- 9 · Recalque Rio Maior (um toque, desfazer 60 s) – quadro 9 ---------- */
// (16/12/2026) a bomba é identificada pelo CÓDIGO (MB-02), não pelo nome inteiro: um acionamento gravado como "MB-02 (40 cv)" continua sendo a MB-02 (100 cv); idem MB-01 (60→100 cv) e MB-03 (100→40 cv) na REV20
const codBomba = (n) => String(n || '').split(' ')[0];
const mesmaBomba = (a, b) => codBomba(a) === codBomba(b);
function eventosBombas(dias = 7) {
  const lim = U.addHoras(U.agoraISO(), -24 * dias); const ev = [];
  for (const x of S.lista('recalque')) { if (x.ligou >= lim) ev.push({ em: x.ligou, r: x, tipo: 'lig' }); if (x.desligou && x.desligou >= lim) ev.push({ em: x.desligou, r: x, tipo: 'des' }); }
  return ev.sort((a, b) => b.em.localeCompare(a.em));
}
ROTAS.recalque = {
  html() {
    const regs = S.lista('recalque').sort((a, b) => b.ligou.localeCompare(a.ligou)); const mes = U.hoje().slice(0, 7); const agora = U.agoraISO();
    const card = (b) => {
      const [nm, cv] = [b.nome.split(' ')[0], (b.nome.match(/\(([^)]*)\)/) || [, ''])[1]];
      const lig = regs.find((x) => mesmaBomba(x.bomba, b.nome) && !x.desligou); const ult = regs.find((x) => mesmaBomba(x.bomba, b.nome) && x.desligou);
      const horasMes = regs.filter((x) => mesmaBomba(x.bomba, b.nome) && (x.desligou || agora) >= `${mes}-01`).reduce((s, x) => { const ini = x.ligou < `${mes}-01T00:00:00` ? `${mes}-01T00:00:00` : x.ligou; return s + Math.max(0, U.minEntre(ini, x.desligou || agora)) / 60; }, 0);
      const st = lig ? ['● LIGADA', '#1E6B3A', '#FFFFFF', '#2E8B57', '#F1F9F4', '#14512B', 'DESLIGAR', '#B42318'] : ['○ DESLIGADA', '#EEF2F7', '#4A5A73', '#DCE3EE', '#FFFFFF', '#4A5A73', 'LIGAR', '#1E6B3A'];
      const tempo = lig ? `há ${U.durTxt(U.minEntre(lig.ligou, agora)).replace(/ \d+ min$/, '')}` : ult ? `parada há ${U.durTxt(U.minEntre(ult.desligou, agora)).replace(/ \d+ h$| \d+ min$/, '')}` : 'sem registro';
      const desde = lig ? `Ligada ${U.minEntre(lig.ligou, agora) < 2 ? 'agora' : U.fmtDM(lig.ligou)} ${U.fmtHora(lig.ligou)} • ${E(nomeCurto(lig.por))}` : ult ? `Desligada ${U.fmtDM(ult.desligou)} ${U.fmtHora(ult.desligou)} • ${E(nomeCurto(ult.porDesl || ult.por))}` : '&nbsp;';
      const seg = lig && U.minEntre(lig.ligou, agora) >= 24 * 60 ? `${U.fmtNum(Math.floor(U.minEntre(lig.ligou, agora) / 60))} h seguidas • ` : '';
      return `<div style="border-radius:14px;border:3px solid ${st[3]};background:${st[4]};padding:12px;display:flex;flex-direction:column;gap:6px">
        <span style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:22px">${E(nm)}</b><span style="font-size:13px;color:#4A5A73">${E(cv)}</span></span>
        <span style="align-self:flex-start;font-size:14px;font-weight:800;padding:5px 12px;border-radius:999px;background:${st[1]};color:${st[2]}">${st[0]}</span>
        <span style="font-size:22px;font-weight:800;color:${st[5]}">${tempo}</span>
        <span style="font-size:13px;color:#4A5A73;line-height:1.35">${desde}</span>
        <span style="font-size:13px;color:#4A5A73">${seg}mês: ${U.fmtNum(Math.round(horasMes))} h</span>
        <button type="button" data-acao="bomba" data-b="${E(b.nome)}" style="margin-top:4px;height:64px;border-radius:12px;border:0;background:${st[7]};color:#FFFFFF;font-family:Inter,sans-serif;font-size:19px;font-weight:800;cursor:pointer">${st[6]}</button></div>`;
    };
    const ev = eventosBombas(36500).slice(0, 10); const CR = '104px 64px 84px minmax(0,1fr) 70px 76px';
    return kTela(kCab('Recalque Rio Maior', `${dataLonga()} • ${E(quem())}`),
      `<main style="flex:1;padding:16px 28px;display:flex;flex-direction:column;gap:12px">
    <section class="pc-full" style="background:#FFFFFF;border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:10px">
      ${kH2('QUADRO DAS MOTOBOMBAS – um toque liga ou desliga')}
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">${CFG.bombas.map(card).join('')}</div>
    </section>
    <div id="desfazer" class="pc-full"></div>
    <section class="pc-full" style="background:#FFFFFF;border-radius:14px;padding:14px 18px;display:flex;flex-direction:column;gap:10px">
      ${kH2('ACIONAMENTOS – ÚLTIMOS 10 REGISTROS')}
      <div>${ev.length ? HL_CAB(CR, ['Dia e hora', 'Bomba', 'Ação', 'Servidor', 'Duração', '']) + ev.map((e) => { const dur = e.tipo === 'des' ? kDurHM(U.minEntre(e.r.ligou, e.r.desligou)).replace(/ h 00$/, ' h') : '—';
        return HL(CR, `<b>${U.fmtDM(e.em)} ${U.fmtHora(e.em)}</b><span style="font-weight:700;color:#003D90">${E(e.r.bomba.split(' ')[0])}</span><span style="font-weight:700;color:${e.tipo === 'lig' ? '#14512B' : '#8A1C13'}">${e.tipo === 'lig' ? 'Ligou' : 'Desligou'}</span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${E(nomeCurto(e.tipo === 'lig' ? e.r.por : e.r.porDesl || e.r.por))}</span><span style="text-align:right;font-weight:700">${dur}</span><button type="button" data-acao="corrbomba" data-id="${e.r.id}" data-t="${e.tipo}" style="height:28px;border-radius:8px;border:2px solid #C9D6E8;background:#FFFFFF;color:#003D90;font-family:Inter,sans-serif;font-size:13px;font-weight:700;cursor:pointer">Corrigir</button>`); }).join('') : '<span style="font-size:14px;color:#4A5A73">Nenhum acionamento registrado.</span>'}</div>
    </section>
  </main>`, kRod('#/painel', `<button type="button" data-acao="voltar" data-para="#/painel" style="${KS.btPri}">Concluir</button>`));
  },
};
async function tocarBomba(nome) {
  const lig = S.lista('recalque').find((x) => mesmaBomba(x.bomba, nome) && !x.desligou); let desf, txt;
  if (lig) { lig.desligou = U.agoraISO(); lig.porDesl = quem(); await S.salvar('recalque', lig); await S.registrar('recalque', quem(), `${nome} DESLIGADA`); txt = `${nome.split(' ')[0]} desligada às ${U.fmtHora(lig.desligou)}`; desf = async () => { delete lig.desligou; delete lig.porDesl; await S.salvar('recalque', lig); await S.registrar('correcao', quem(), `${nome}: desligamento desfeito`); }; }
  else { const r = { id: U.uid(), bomba: nome, ligou: U.agoraISO(), por: quem() }; await S.salvar('recalque', r); await S.registrar('recalque', quem(), `${nome} LIGADA`); txt = `${nome.split(' ')[0]} ligada às ${U.fmtHora(r.ligou)}`; desf = async () => { await S.apagar('recalque', r.id); await S.registrar('correcao', quem(), `${nome}: acionamento desfeito`); }; }
  render(); setTimeout(() => { const el = $('#desfazer'); if (!el) return; App.desfazer = desf; let s = 60;
    el.innerHTML = `<section role="status" style="background:#1B2A44;color:#FFFFFF;border-radius:14px;padding:12px 16px;display:flex;align-items:center;gap:12px"><span style="flex:1;font-size:16px;line-height:1.4">✓ <b>${E(txt)}</b> – registrado por ${E(quem())}</span><button type="button" data-acao="desfazer" style="height:48px;padding:0 16px;border-radius:10px;border:2px solid #FFFFFF;background:transparent;color:#FFFFFF;font-family:Inter,sans-serif;font-size:16px;font-weight:800;cursor:pointer">Desfazer (<span id="ds">60</span> s)</button></section>`;
    clearInterval(App.dt); App.dt = setInterval(() => { s--; const x = $('#ds'); if (!x || s <= 0) { clearInterval(App.dt); App.desfazer = null; if ($('#desfazer')) $('#desfazer').innerHTML = ''; return; } x.textContent = s; }, 1000); }, 50);
}
async function corrigirBomba(id, tipo) {
  const r = S.get('recalque', id); if (!r) return; const campo = tipo === 'lig' ? 'ligou' : 'desligou'; const atual = r[campo];
  const hm = await kPerguntarHora(`${r.bomba.split(' ')[0]} – corrigir a hora em que ${tipo === 'lig' ? 'ligou' : 'desligou'} (${U.fmtDM(atual)})`, U.fmtHora(atual)); if (!hm) return;
  const novo = `${atual.slice(0, 10)}T${hm}:00`;
  if (novo > U.agoraISO()) return avisar('Hora no futuro.');
  if (tipo === 'des' && novo <= r.ligou) return avisar('O desligamento deve ser depois do acionamento.');
  if (tipo === 'lig' && r.desligou && novo >= r.desligou) return avisar('O acionamento deve ser antes do desligamento.');
  r[campo] = novo; r.corr = (r.corr || []).concat([{ em: U.agoraISO(), por: quem(), campos: `${campo}: ${U.fmtHora(atual)} → ${hm}` }]);
  await S.salvar('recalque', r); await S.registrar('correcao', quem(), `${r.bomba}: ${tipo === 'lig' ? 'acionamento' : 'desligamento'} ${U.fmtDM(atual)} ${U.fmtHora(atual)} → ${hm}`);
  toast('Horário corrigido.'); render();
}

/* ---------- 10 · Horas adicionais ---------- */
const HE_C = [['he50', 'HE 50%', 'horas', 24], ['he100', 'HE 100%', 'horas', 24], ['not', 'Ad. noturno', 'horas', 24], ['fer', 'Feriado', 'dias', 1]];
const fmtHE = (k, v) => `${U.fmtNum(v)} ${k === 'fer' ? 'd' : 'h'}`;
// justificativa das horas adicionais: lista fixa + "Outro" com texto (09/12); grava como "Outro: texto"
const HJ_OUTRO = 'Outro (descrever)'; const HJ_PREF = 'Outro: ';
ROTAS.horas = {
  html(dia) {
    dia = dia || U.hoje(); const mes = dia.slice(0, 7);
    const meus = S.lista('horas').filter((x) => x.nome === quem()).sort((a, b) => b.data.localeCompare(a.data)); const doMes = meus.filter((x) => x.data.startsWith(mes)); const r = S.get('horas', `${dia}|${quem()}`) || {};
    const tot = {}; for (const [k] of HE_C) tot[k] = doMes.reduce((s, x) => s + (x[k] || 0), 0);
    const [y, m] = mes.split('-').map(Number);
    const th = 'padding:6px;border-bottom:2px solid #DCE3EE', td = 'padding:8px 6px;border-bottom:1px solid #EEF2F7';
    const outro = (r.just || '').startsWith(HJ_PREF);
    const resumo = (x) => HE_C.filter(([k]) => x[k]).map(([k, n]) => (k === 'not' ? `Not.: ${fmtHE(k, x[k])}` : `${n}: ${fmtHE(k, x[k])}`)).join(' • ');
    return kTela(kCab('Horas adicionais', `${E(quem())} • só as suas horas`),
      `<main data-form style="flex:1;padding:18px 28px;display:flex;flex-direction:column;gap:14px">
    <section style="background:#FFFFFF;border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:12px">
      <label style="${KS.lab6}">Dia trabalhado<input type="date" id="hdia" value="${dia}" max="${U.hoje()}" style="height:54px;border-radius:10px;border:2px solid #C9D6E8;padding:0 12px;font-family:Inter,sans-serif;font-size:20px;font-weight:700;color:#1B2A44;max-width:280px;background:#FFFFFF"></label>
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${HE_C.map(([k, n, u]) => `<label style="${LAB}">${n}${kInp(k, r[k], 'height:58px')}<span style="font-size:12px;font-weight:500;color:#5C6B82">${u}</span></label>`).join('')}</div>
      <label style="${KS.lab6}">Justificativa <span style="color:#B42318;font-size:12px">* obrigatória</span>${kSelect('hjus', `<option value="">— escolha a justificativa —</option>${CFG.justHoras.map((j) => `<option${r.just === j ? ' selected' : ''}>${E(j)}</option>`).join('')}<option value="${HJ_OUTRO}"${outro ? ' selected' : ''}>${HJ_OUTRO}</option>`, 'height:58px;font-size:18px')}</label>
      <label id="hjoutro" style="${KS.lab6}"${outro ? '' : ' hidden'}>Descreva a justificativa <span style="color:#B42318;font-size:12px">* obrigatória (mínimo 15 caracteres)</span><textarea id="hjtxt" rows="2" maxlength="300" style="border-radius:10px;border:2px solid #C9D6E8;padding:10px 12px;font-family:Inter,sans-serif;font-size:17px;color:#1B2A44;resize:vertical">${outro ? E(r.just.slice(HJ_PREF.length)) : ''}</textarea></label>
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:10px">
      ${kH2(`MEU MÊS – ${U.meses[m - 1].toUpperCase()}/${y}`)}
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${HE_C.map(([k, n]) => `<div style="background:#EEF2F7;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:2px"><span style="font-size:13px;color:#4A5A73">${n}</span><span style="font-size:26px;font-weight:800;color:#003D90">${fmtHE(k, tot[k])}</span></div>`).join('')}</div>
      ${doMes.length ? `<table style="border-collapse:collapse;width:100%;font-size:15px;margin-top:4px"><thead><tr style="text-align:left;font-size:12px;color:#4A5A73"><th style="${th}">Dia</th><th style="${th}">Horas</th><th style="${th}">Lançado em</th><th style="${th}"></th></tr></thead><tbody>
        ${doMes.slice(0, 8).map((x) => `<tr><td style="${td};font-weight:700">${U.fmtDM(x.data)}</td><td style="${td}">${resumo(x)}</td><td style="${td};color:#4A5A73">${U.minEntre(x.em, U.agoraISO()) < 5 ? 'agora' : `${U.fmtDM(x.em)} às ${U.fmtHora(x.em)}`}</td><td style="${td};text-align:right"><a href="#/horas/${x.data}" style="height:36px;padding:0 12px;border-radius:8px;border:2px solid #C9D6E8;background:#FFFFFF;color:#003D90;font-size:13px;font-weight:700;text-decoration:none;display:inline-flex;align-items:center">Corrigir</a></td></tr>`).join('')}
      </tbody></table>` : '<span style="font-size:14px;color:#4A5A73">Nenhuma hora adicional lançada neste mês.</span>'}
    </section>
  </main>`, kRod('#/painel', kBtPri(`Salvar horas do dia ${dia.slice(8, 10)}`, 'salvar', 'btsalvar')));
  },
  depois() {
    $('#hdia').onchange = (e) => { if (e.target.value) ir(`#/horas/${e.target.value}`); };
    $('#hjus').onchange = (e) => { const o = e.target.value === HJ_OUTRO; $('#hjoutro').hidden = !o; if (o) $('#hjtxt').focus(); };
    App.salvarAtual = async () => {
      const r = lerVarios(HE_C.map(([k, n, , mx]) => [k, n, 0, mx])); let just = $('#hjus').value; const dia = $('#hdia').value;
      if (!just) r.erros.push('Justificativa: obrigatória.');
      if (just === HJ_OUTRO) { const tx = $('#hjtxt').value.trim().replace(/\s+/g, ' '); if (tx.length < 15) r.erros.push('Justificativa "Outro": descreva o motivo (mínimo 15 caracteres).'); just = HJ_PREF + tx; } if (Object.values(r.v).every((x) => x === null)) r.erros.push('Lance pelo menos um valor.');
      if (!Equipe.pos(quem()) || Equipe.pos(quem()) > 8) r.erros.push('Seu nome não está numa das 8 posições da equipe (fale com a chefia).');
      if (r.erros.length) return avisar(r.erros.join('\n'));
      const id = `${dia}|${quem()}`; const ant = S.get('horas', id);
      await gravarComHistorico('horas', { id, data: dia, nome: quem(), ...r.v, just, por: quem(), em: U.agoraISO() }, ant, `horas adicionais ${U.fmtDM(dia)}`);
      toast('Horas salvas.'); ir('#/painel');
    };
  },
};

/* ---------- 1d · Entrega do turno ---------- */
const ITENS_ENTREGA = ['ETA limpa e organizada', 'Superfícies limpas, bancadas livres e itens pessoais guardados nos armários', 'Dosagens de produtos químicos conferidas', 'Tanques de produtos químicos preparados para o próximo turno, quando necessário', 'Filtros conferidos e/ou lavagens realizadas e lançadas', 'Sistema de cloro gás funcionando e operando'];
function pendenciasTurno(t) {
  const agora = U.agoraISO(); const fe = Turno.fimEfetivo(t); const fim = fe <= U.addHoras(agora, ANTEC_ENTREGA_MIN / 60) ? fe : agora; // (11/12) nos 15 min finais a última hora do turno já conta (reservação abre 15 min antes)
  const tt = { ...t, fim, entrega: null }; // horas só até agora (ou até a saída)
  // contingência (09/12): horas/turnos de controle de um período liberado pela administração não contam como pendência
  const fora = (s) => !Contingencia.cobre(Hora.ISO(s.dia, s.h));
  const rs = Turno.slots(tt).filter(fora), qs = Turno.slotsQual(tt).filter(fora), ps = Turno.processos(t).filter((p) => p.janela.ini < agora && !Contingencia.sobrepoe(p.janela.ini, p.janela.fim));
  return { res: [rs.filter((s) => Res.get(s.dia, s.h)).length, rs.length, rs.filter((s) => !Res.get(s.dia, s.h))], q: [qs.filter((s) => Q2.get(s.dia, s.h)).length, qs.length, qs.filter((s) => !Q2.get(s.dia, s.h))], p: [ps.filter((p) => Proc.get(p.dia, p.t)).length, ps.length, ps.filter((p) => !Proc.get(p.dia, p.t))] };
}
// contagem de estoque do sábado (a partir das 08:00) ainda não enviada no turno
function estoqueSabadoPendente(t) {
  const ag = U.agora(); if (ag.getDay() !== 6 || ag.getHours() < 8) return false;
  const lim = `${U.hoje()}T08:00:00`; return !S.lista('estoque').some((x) => x.em >= lim);
}
const CX_AMB = 'background:#FFF8E6;border:3px solid #E0A100;border-radius:14px;padding:8px 14px;display:flex;flex-direction:column;gap:4px';
const BT_OK = 'height:46px;border-radius:10px;font-family:Inter,sans-serif;font-size:15px;font-weight:800;text-decoration:none;display:flex;align-items:center;justify-content:center;box-sizing:border-box;border:2px solid #E0A100;background:#FFFFFF;color:#7A4B00;cursor:pointer';
const BT_VOLTA = 'height:46px;border-radius:10px;font-family:Inter,sans-serif;font-size:15px;font-weight:800;text-decoration:none;display:flex;align-items:center;justify-content:center;box-sizing:border-box;background:#003D90;color:#FFFFFF';
function caixaConf(id, tit, linhas, ok, link, lab) {
  return `<section role="alert" id="cx_${id}" style="${CX_AMB}"><span class="cz-cor" style="font-size:15px;font-weight:800;color:#7A4B00">⚠ ${tit} <span class="cz-ob" style="font-size:12px;color:#B42318">* confirme</span></span>${linhas.map((l) => `<span style="font-size:13px;color:#4A5A73">${l}</span>`).join('')}
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:2px"><button type="button" data-acao="entok" data-k="${id}" aria-pressed="false" style="${BT_OK}">${ok}</button><a href="${link}" style="${BT_VOLTA}">${lab}</a></div></section>`;
}
ROTAS.entrega = {
  html() {
    const t = meuTurno(); const pd = pendenciasTurno(t); const c = Consumo.doTurno(t); const cil = Cloro.emUso(); const agora = U.agoraISO();
    const lig = S.lista('recalque').filter((x) => !x.desligou); const rec = S.lista('recalque').filter((x) => (x.ligou > t.ini) || (x.desligou && x.desligou > t.ini)).sort((a, b) => a.ligou.localeCompare(b.ligou));
    const abriu = S.lista('cloro').filter((x) => x.em > t.ini);
    App.ent = { consumo: !!c, cloro: false, bombas: false, eta: false };
    const ok = ['#E3F1E8', '#14512B'], pe = ['#FDE8E7', '#B42318'], am = ['#FFF1D6', '#7A4B00'], ne = ['#F3F6FA', '#4A5A73'];
    const lin = (txt, st, [f, cor], id = '') => `<div${id ? ` id="${id}"` : ''} style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:7px 12px;border-radius:10px;background:${f};font-size:15px"><span style="font-weight:700">${txt}</span><span style="font-weight:800;color:${cor};text-align:right">${st}</span></div>`;
    const cont = ([a, b, falt], fmt, vazio) => (b === 0 ? [vazio, ne] : a === b ? [`✓ ${a} de ${b}`, ok] : [`${a} de ${b} • falta ${fmt(falt)}`, pe]);
    const rs = Turno.slots(t); const qs = Turno.slotsQual(t);
    const faixa = rs.length ? `${U.pad(rs[0].h)} a ${U.pad(rs[rs.length - 1].h)} h` : '';
    const lr = cont(pd.res, (f) => f.map((x) => Hora.rotulo(x.h)).join(', '), 'nenhuma hora');
    const lq = cont(pd.q, (f) => f.map((x) => Hora.rotulo(x.h)).join(', '), 'nenhuma no turno');
    const lp = pd.p[1] === 0 ? ['nenhum no turno', ne] : pd.p[0] === pd.p[1] ? [pd.p[1] === 1 ? '✓ lançado' : `✓ ${pd.p[0]} de ${pd.p[1]}`, ok] : [`falta ${pd.p[2].map((p) => Hora.TURNOS[p.t]).join(', ')}`, pe];
    const he = S.lista('horas').filter((x) => x.nome === quem() && x.em > t.ini);
    const linhas = [
      lin(`Reservação${faixa ? ` (${faixa})` : ''}`, ...lr),
      lin(`Qualidade 2 em 2 h${qs.length && qs.length <= 6 ? ` (${qs.map((x) => U.pad(x.h)).join(', ')})` : ''}`, ...lq),
      lin('Processo e análises', ...lp),
      lin('Consumo de produtos químicos', ...(c ? ['✓ lançado', ok] : ['nenhum lançado – confirme', am]), 'lin_consumo'),
      lin('Horas adicionais', ...(he.length ? [`✓ ${he.length} ${he.length > 1 ? 'lançamentos' : 'lançamento'}`, ok] : ['nenhuma', ne])),
    ];
    if (estoqueSabadoPendente(t)) linhas.push(`<a href="#/estoque" style="text-decoration:none;color:inherit">${lin('Contagem de estoque (sábado)', 'pendente – enviar ›', pe)}</a>`);
    const desde = (iso) => `${U.fmtDM(iso)} ${U.fmtHora(iso)}`; const mb = (n) => n.split(' ')[0];
    const cd = cil ? U.minEntre(cil.em, agora) : 0;
    const cloroL = [`${abriu.length ? `Lançado no seu turno: cilindro <b style="color:#1B2A44">${E(abriu[abriu.length - 1].n)}</b> aberto às ${U.fmtHora(abriu[abriu.length - 1].em)}` : 'Nenhuma abertura lançada no seu turno'}${cil && !abriu.length ? ` • em uso: <b style="color:#1B2A44">cilindro ${E(cil.n)}</b>, aberto em ${desde(cil.em)} por ${E(nomeCurto(cil.por))} • há ${U.durTxt(cd)}` : ''}`];
    if (cil && cd >= 7 * 1440) cloroL.push(`<b style="color:#B42318">Cilindro em uso há ${U.durTxt(cd)} – troca próxima</b>`);
    const bombasL = [`No app agora: ${CFG.bombas.map((b) => { const l = lig.find((x) => mb(x.bomba) === mb(b.nome)); return l ? `<b style="color:#1E6B3A">${mb(b.nome)} LIGADA</b> desde ${desde(l.ligou)}` : `${mb(b.nome)} desligada`; }).join(' • ')}`];
    if (rec.length) bombasL.push(`Lançado no seu turno: ${rec.map((x) => `${mb(x.bomba)}${x.ligou > t.ini ? ` ligada às ${U.fmtHora(x.ligou)}` : ''}${x.desligou && x.desligou > t.ini ? `${x.ligou > t.ini ? ' •' : ''} desligada às ${U.fmtHora(x.desligou)}` : ''}`).join(' • ')}`);
    return kTela(kCab('Entrega do turno', `${E(t.turnos.length === 4 ? 'Jornada 24 h' : t.turnos.join(' + '))} • ${E(quem())} • ${U.fmtHora(t.ini)}–${U.fmtFim(t.fim)}`).replace(`<div style="${KS.hora}">`, '<div style="font-size:26px;font-weight:800">'),
      `<main style="flex:1;padding:14px 28px;display:flex;flex-direction:column;gap:10px">
    <section class="pc-full" style="background:#FFFFFF;border-radius:14px;padding:12px 18px;display:flex;flex-direction:column;gap:6px">
      <h2 style="margin:0;font-size:15px;font-weight:700;letter-spacing:.8px;color:#003D90">LANÇAMENTOS DO SEU TURNO</h2>${linhas.join('')}
    </section>
    <div class="ent-esp pc-full" style="height:6px"></div>
    ${c ? '' : caixaConf('consumo', 'NENHUM CONSUMO DE PRODUTOS QUÍMICOS LANÇADO NESTE TURNO', [], '✓ OK – não houve consumo', '#/produtos', 'Voltar e lançar o consumo ›').replace(`style="${CX_AMB}"`, `style="${CX_AMB};gap:6px"`)}
    ${caixaConf('cloro', 'CLORO GÁS – HOUVE ABERTURA DE CILINDRO NO SEU TURNO?', cloroL, '✓ OK – situação confere', '#/produtos', 'Voltar e lançar a abertura ›')}
    ${caixaConf('bombas', 'MOTOBOMBAS – A SITUAÇÃO DAS BOMBAS CONFERE?', bombasL, '✓ OK – situação confere', '#/recalque', 'Voltar e lançar situação atual ›')}
    <section role="alert" id="cx_eta" class="pc-col2" style="background:#FFF8E6;border:3px solid #E0A100;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:6px">
      <h2 class="cz-cor" style="margin:0;font-size:14px;font-weight:800;letter-spacing:.8px;color:#7A4B00">ENTREGA DA ETA <span style="font-size:12px;letter-spacing:0">rotina operacional</span></h2>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:72px;gap:6px">${ITENS_ENTREGA.map((x, i) => `<div style="display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.7);border-radius:8px;padding:6px 8px;min-height:52px;box-sizing:border-box;font-size:13px;font-weight:600;line-height:1.25"><span class="cz-num" style="flex:none;width:20px;height:20px;border-radius:50%;background:#7A4B00;color:#FFFFFF;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center">${i + 1}</span><span>${E(x)}</span></div>`).join('')}</div>
      <button type="button" data-acao="entok" data-k="eta" aria-pressed="false" style="margin-top:4px;height:52px;border-radius:12px;border:3px solid #E0A100;background:#FFFFFF;color:#7A4B00;font-family:Inter,sans-serif;font-size:17px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer"><span style="width:26px;height:26px;border-radius:8px;border:2px solid #E0A100;background:#FFFFFF;color:#FFFFFF;display:flex;align-items:center;justify-content:center"></span>Entrega da ETA conferida <span style="font-size:13px;color:#B42318">* obrigatório</span></button>
    </section>
    <div id="ejust"></div>
  </main>`,
      `<footer style="background:#FFFFFF;border-top:1px solid #DCE3EE;padding:16px 28px;display:flex;gap:12px;position:sticky;bottom:0"><button type="button" data-acao="voltar" data-para="#/painel" style="${KS.btVoltar};height:64px">Voltar</button><button type="button" data-acao="entregar" style="${KS.btPri};height:64px">Entregar o turno</button></footer>`);
  },
  depois() {
    const t = meuTurno(); const fimH = fimEntrega(t);
    const hj = U.minEntre(t.ini, fimH) / 60;
    // (14/12, Bruno) turno planejado abaixo de 6 h e justificado no início: na entrega no término previsto, aproveita a justificativa do início
    if (hj < 6 && t.just6h && fimH === t.fim) { $('#ejust').innerHTML = `<section style="background:#F3F6FA;border:2px solid #C9D6E8;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:4px"><span style="font-size:14px;font-weight:800;color:#003D90">TURNO DE ${U.fmtNum(hj)} h – ABAIXO DE 6 h, JUSTIFICADO NO INÍCIO</span><span style="font-size:14px;color:#4A5A73">"${E(t.just6h)}"</span></section>`; return; }
    if (hj < 6) $('#ejust').innerHTML = `<section role="alert" style="background:#FFF8E6;border:3px solid #E0A100;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:6px"><span style="font-size:15px;font-weight:800;color:#7A4B00">⚠ ENTREGA ANTES DO PREVISTO: TURNO DE ${U.fmtNum(hj)} h – ABAIXO DE 6 h <span style="font-size:12px;color:#B42318">* justificativa obrigatória</span></span>${U.minEntre(t.ini, t.fim) >= 360 ? `<span style="font-size:13px;color:#4A5A73">Com tudo lançado, a entrega a partir das ${U.fmtHora(U.addHoras(t.fim, -ANTEC_ENTREGA_MIN / 60))} (${ANTEC_ENTREGA_MIN} min antes do término previsto ${U.fmtFim(t.fim)}) não pede esta justificativa.</span>` : ''}<textarea id="ejtxt" rows="1" placeholder="Escreva o motivo (mínimo 15 caracteres)" style="border-radius:10px;border:2px solid #E0A100;padding:8px 12px;font-family:Inter,sans-serif;font-size:16px;color:#1B2A44;resize:none"></textarea></section>`;
  },
};
// marca uma caixa de confirmação como conferida (verde, com hora e quem)
function marcarConferido(k, b) {
  const cx = $(`#cx_${k}`); cx.style.background = '#E3F1E8'; cx.style.borderColor = '#1E6B3A';
  $$('.cz-cor', cx).forEach((x) => (x.style.color = '#14512B')); $$('.cz-num', cx).forEach((x) => (x.style.background = '#14512B')); $$('.cz-ob', cx).forEach((x) => x.remove());
  b.setAttribute('aria-pressed', 'true'); b.style.background = '#1E6B3A'; b.style.borderColor = '#1E6B3A'; b.style.color = '#FFFFFF';
  const quando = `${U.agoraHM()} • ${E(nomeCurto(quem()))}`;
  if (k === 'eta') b.innerHTML = `<span style="width:26px;height:26px;border-radius:8px;border:2px solid #1E6B3A;background:#14512B;color:#FFFFFF;display:flex;align-items:center;justify-content:center">✓</span>Entrega da ETA conferida <span style="font-size:13px;color:#E3F1E8">${quando}</span>`;
  else b.textContent = `${b.textContent} • ${U.agoraHM()}`;
  if (k === 'consumo') { const l = $('#lin_consumo'); if (l) { l.style.background = '#E3F1E8'; l.lastElementChild.style.color = '#14512B'; l.lastElementChild.textContent = '✓ não houve consumo'; } }
}
async function entregarTurno() {
  const t = meuTurno(); const e = App.ent; const falta = [];
  if (!e.consumo) falta.push('produtos químicos'); if (!e.cloro) falta.push('cloro gás'); if (!e.bombas) falta.push('motobombas'); if (!e.eta) falta.push('"Entrega da ETA conferida"');
  if (falta.length) return avisar(`Confirme antes de entregar: ${falta.join(', ')}.`);
  const fimH = fimEntrega(t); const abaixo6 = U.minEntre(t.ini, fimH) / 60 < 6 && !(t.just6h && fimH === t.fim); // (14/12) justificado no início e entregue no término: não pede de novo
  const j = abaixo6 ? $('#ejtxt') : null; // (11/12) dentro dos 15 min finais não pede justificativa, mesmo que a tela tenha sido aberta antes
  if (abaixo6 && (!j || j.value.trim().length < 15)) { if (!j) ir('#/entrega'); return avisar('Entrega antes do previsto (turno abaixo de 6 h): escreva a justificativa (mínimo 15 caracteres).'); }
  const pd = pendenciasTurno({ ...t, entrega: { fimHora: fimH } });
  const pend = [...pd.res[2].map((s) => `reservação ${U.fmtDM(s.dia)} ${Hora.rotulo(s.h)}`), ...pd.q[2].map((s) => `qualidade ${U.fmtDM(s.dia)} ${Hora.rotulo(s.h)}`), ...pd.p[2].map((p) => `processo ${U.fmtDM(p.dia)} ${Hora.TURNOS[p.t]}`)];
  // regra (08/12): com lançamento pendente a entrega fica bloqueada até justificar e dar nova ciência
  let jp = null;
  if (pend.length) { jp = await janelaPendencias(pd); if (!jp) return; }
  t.entrega = { em: U.agoraISO(), fimHora: fimH, pend, conf: { consumo: App.ent.consumoOk ? 'não houve consumo' : 'lançado', cloro: true, bombas: true, eta: true }, just: j ? j.value.trim() : null, ...(jp ? { justPend: jp.txt, cienciaPend: jp.em } : {}) };
  await S.salvar('turnos', t); await S.setKV('turnoAtual', null);
  if (jp) await S.registrar('entrega', quem(), `entrega bloqueada por ${pend.length} pendência(s) • justificativa: "${jp.txt}" • nova ciência às ${U.fmtHora(jp.em)}`);
  await S.registrar('entrega', quem(), `entregou o turno às ${U.fmtHora(t.entrega.em)} • ${pend.length ? `${pend.length} pendência(s) justificada(s): ${pend.join(', ')}` : 'tudo lançado'}${t.entrega.just ? ' • turno < 6 h: ' + t.entrega.just : ''}`);
  await Sessao.sair('entregou o turno'); toast('Turno entregue.'); ir('#/login');
}

// janela de bloqueio da entrega: lista as pendências, pede justificativa escrita e nova ciência do operador
function janelaPendencias(pd) {
  return new Promise((ok) => {
    const m = $('#modal');
    const grupo = (tit, feitos, total, itens) => itens.length ? `<div style="display:flex;flex-direction:column;gap:6px;padding:10px 12px;border:1px solid #F3C5C1;border-radius:10px;background:#FFF7F6">
      <div style="display:flex;justify-content:space-between;font-size:15px;font-weight:800;color:#8A1C13"><span>${tit}</span><span>${feitos} de ${total} • faltam ${itens.length}</span></div>
      <div style="display:flex;flex-wrap:wrap;gap:6px">${itens.map((x) => `<span style="padding:4px 9px;border-radius:7px;background:#FDE8E7;color:#8A1C13;font-size:14px;font-weight:700">${x}</span>`).join('')}</div></div>` : '';
    const lista = grupo('Reservação', pd.res[0], pd.res[1], pd.res[2].map((x) => `${U.fmtDM(x.dia)} ${Hora.rotulo(x.h)}`))
      + grupo('Qualidade 2 em 2 h', pd.q[0], pd.q[1], pd.q[2].map((x) => `${U.fmtDM(x.dia)} ${Hora.rotulo(x.h)}`))
      + grupo('Processo e análises', pd.p[0], pd.p[1], pd.p[2].map((x) => `${U.fmtDM(x.dia)} ${Hora.TURNOS[x.t]}`));
    m.innerHTML = `<div style="position:fixed;inset:0;background:rgba(11,25,48,.55);display:flex;align-items:center;justify-content:center;z-index:50;padding:20px;font-family:Inter,sans-serif"><section role="dialog" aria-modal="true" aria-labelledby="jptit" style="width:680px;max-width:100%;max-height:calc(100vh - 40px);overflow:auto;background:#FFFFFF;border-radius:18px;padding:22px 24px;display:flex;flex-direction:column;gap:14px;box-shadow:0 18px 50px rgba(0,0,0,.35);border-top:8px solid #B42318">
      <h2 id="jptit" style="margin:0;font-size:22px;font-weight:800;color:#B42318">⛔ Entrega bloqueada – lançamentos pendentes</h2>
      <div style="font-size:15px;color:#4A5A73;line-height:1.4">O turno só pode ser entregue com reservação, qualidade 2 em 2 h e processo e análises lançados. Lance o que falta ou justifique para entregar.</div>
      ${lista}
      <label style="display:flex;flex-direction:column;gap:6px;font-size:15px;font-weight:700;color:#1B2A44">Justificativa das pendências <span style="font-size:12px;color:#B42318;font-weight:700">* obrigatória – mínimo 15 caracteres</span>
        <textarea id="jptxt" rows="3" maxlength="400" style="border-radius:10px;border:2px solid #C9D6E8;padding:10px 12px;font-family:Inter,sans-serif;font-size:16px;color:#1B2A44;resize:vertical"></textarea></label>
      <button type="button" id="jpcie" aria-pressed="false" style="min-height:52px;border-radius:12px;border:3px solid #E0A100;background:#FFF8E6;color:#7A4B00;font-family:Inter,sans-serif;font-size:16px;font-weight:800;display:flex;align-items:center;gap:10px;padding:8px 14px;text-align:left;cursor:pointer"><span id="jpbox" style="flex:0 0 26px;width:26px;height:26px;border-radius:8px;border:2px solid #E0A100;background:#FFFFFF;display:flex;align-items:center;justify-content:center"></span><span>Ciente: entrego o turno com estas pendências; a justificativa fica registrada em meu nome <span style="font-size:12px;color:#B42318">* obrigatório</span></span></button>
      <div style="display:grid;grid-template-columns:1fr 1.4fr;gap:12px"><button type="button" id="jpvolta" style="height:58px;border-radius:12px;border:2px solid #C9D6E8;background:#FFFFFF;color:#1B2A44;font-family:Inter,sans-serif;font-size:17px;font-weight:700;cursor:pointer">Voltar e lançar</button><button type="button" id="jpent" disabled style="height:58px;border-radius:12px;border:0;background:#9AA8BD;color:#FFFFFF;font-family:Inter,sans-serif;font-size:17px;font-weight:800;cursor:not-allowed">Entregar com justificativa</button></div>
    </section></div>`;
    let cienteEm = null;
    const tx = $('#jptxt'), bc = $('#jpcie'), be = $('#jpent');
    const atual = () => { const pode = tx.value.trim().length >= 15 && !!cienteEm; be.disabled = !pode; be.style.background = pode ? '#003D90' : '#9AA8BD'; be.style.cursor = pode ? 'pointer' : 'not-allowed'; };
    tx.oninput = atual;
    bc.onclick = () => {
      cienteEm = cienteEm ? null : U.agoraISO(); bc.setAttribute('aria-pressed', cienteEm ? 'true' : 'false');
      bc.style.borderColor = cienteEm ? '#1E6B3A' : '#E0A100'; bc.style.background = cienteEm ? '#E3F1E8' : '#FFF8E6'; bc.style.color = cienteEm ? '#14512B' : '#7A4B00';
      const bx = $('#jpbox'); bx.style.borderColor = cienteEm ? '#1E6B3A' : '#E0A100'; bx.style.background = cienteEm ? '#1E6B3A' : '#FFFFFF'; bx.style.color = '#FFFFFF'; bx.textContent = cienteEm ? '✓' : '';
      atual();
    };
    $('#jpvolta').onclick = () => { m.innerHTML = ''; ok(null); };
    be.onclick = () => { if (be.disabled) { if (tx.value.trim().length < 15) tx.classList.add('erro'); return; } m.innerHTML = ''; ok({ txt: tx.value.trim(), em: cienteEm }); };
    tx.focus();
  });
}

/* ---------- 2c–2e · tabelas de consulta ---------- */
ROTAS.tabela = {
  html(qual = 'sulfato') {
    const v = Vazao.atual(); const uso = v ? v.ls : null; const d = Dosagem.atual(); const dose = d ? d.mgL : null; const V = CFG.vazoes;
    const nG = (x, c = 0) => Number(x).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c, useGrouping: false });
    const abas = [['vazoes', 'Vazões'], ['sulfato', 'Sulfato de alumínio'], ['fluor', 'Flúor']].map(([k, n]) => `<a href="#/tabela/${k}" style="flex:1;height:52px;border-radius:10px;background:${k === qual ? '#003D90' : '#FFFFFF'};color:${k === qual ? '#FFFFFF' : '#003D90'};border:2px solid #003D90;font-size:17px;font-weight:800;text-decoration:none;display:flex;align-items:center;justify-content:center">${n}</a>`).join('');
    const red = (x) => `<span style="color:#B42318;font-weight:800;font-size:18px">${x}</span>`;
    const C = { h: ['#EAF2FF', '#003D90', 800], n: ['#FFFFFF', '#1B2A44', 600], u: ['#FFF1D6', '#1B2A44', 800], uc: ['#FFF1D6', '#1B2A44', 600], r: ['#FDE8E7', '#B42318', 800], dl: ['#FFF7F6', '#1B2A44', 700], ur: ['#FFF1D6', '#B42318', 800] };
    const cel = (v, k) => { const [f, c, w] = C[k]; return `<span style="padding:6px 4px;background:${f};color:${c};font-weight:${w};text-align:center;border-bottom:1px solid #EEF2F7;border-right:1px solid #F3F6FA;white-space:pre-line">${v}</span>`; };
    let topo = '', corpo = '', cols = '', tit = '', nota = '';
    const regua = (q) => Math.pow((q * 3.6) / CFG.parshall.k, 1 / CFG.parshall.n) * 100;
    if (qual === 'vazoes') {
      tit = 'TABELA DE VAZÕES OPERACIONAIS – CALHA PARSHALL';
      topo = uso ? `Em uso agora: ${U.fmtNum(uso, 2)} L/s • ${U.fmtNum(uso * 3.6, 1)} m³/h • régua ${U.fmtNum(regua(uso), 1)} cm` : 'Sem vazão registrada';
      cols = 'repeat(4,minmax(0,1fr))';
      corpo = ['Altura na régua (cm)', 'Vazão (L/s)', 'm³/h', 'm³/dia'].map((h) => cel(h, 'h')).join('') + V.map((q) => [U.fmtNum(regua(q), 1), U.fmtNum(q, 2), U.fmtNum(q * 3.6, 1), nG(q * 86.4)].map((x) => cel(x, q === uso ? 'u' : 'n')).join('')).join('') + cel('—', uso === 0 ? 'u' : 'n') + cel('0 – parada', 'r') + cel('0', uso === 0 ? 'u' : 'n') + cel('0', uso === 0 ? 'u' : 'n');
      nota = `Calha Parshall 3" • Q (m³/h) = K × Hⁿ (H em m) • K = ${U.fmtNum(CFG.parshall.k, 1)} • n = ${U.fmtNum(CFG.parshall.n, 3)} • m³/dia = L/s × 86,4`;
    } else if (qual === 'sulfato') {
      tit = 'SULFATO DE ALUMÍNIO – mL A CADA 15 s (dose × vazão)';
      const ml = (q, ds) => Math.round((q * ds * 15) / (CFG.sulfato.conc * 10));
      topo = uso && dose ? `Em uso agora: ${red(U.fmtNum(dose) + ' mg/L')} × ${U.fmtNum(uso, 2)} L/s = ${red(ml(uso, dose) + ' mL a cada 15 s')} (${U.fmtNum((ml(uso, dose) * 240) / 1000, 1)} L/h) • solução a ${CFG.sulfato.conc}%` : 'Sem vazão ou dosagem registrada';
      const doses = [...new Set([...CFG.sulfato.doses, ...(dose ? [dose] : [])])].sort((a, b) => a - b);
      cols = `76px repeat(${V.length},minmax(0,1fr))`;
      corpo = cel('mg/L', 'h') + V.map((q) => cel(U.fmtNum(q, 2), 'h')).join('') + doses.map((ds) => { const u = ds === dose; return cel(`${u ? '► ' : ''}${U.fmtNum(ds)}`, u ? 'r' : 'h') + V.map((q) => cel(ml(q, ds), u && q === uso ? 'r' : u ? 'dl' : q === uso ? 'uc' : 'n')).join(''); }).join('');
      nota = `mL/15 s = Q (L/s) × dose (mg/L) × 15 ÷ (C% × 10) • solução a ${CFG.sulfato.conc}% = ${CFG.sulfato.conc * 10} g/L • coluna da vazão em uso destacada • linha vermelha = dose em uso`;
    } else {
      tit = 'FLUOSSILICATO DE SÓDIO – DOSAGEM × VAZÕES';
      const f = CFG.fluor; const ml = (q) => Math.round((q * f.dose * f.fator * 15) / (f.conc * 10));
      topo = uso ? `Em uso agora: ${U.fmtNum(uso, 2)} L/s → ${red(ml(uso) + ' mL/15 s')} (${U.fmtNum((ml(uso) * 240) / 1000, 1)} L/h • ${nG((ml(uso) * 240 * 24) / 1000)} L/dia) • ${U.fmtNum(f.dose, 1)} mg/L de F` : 'Sem vazão registrada';
      cols = 'repeat(4,minmax(0,1fr))';
      corpo = ['Vazão (L/s)', 'mL a cada 15 s', 'L/h', 'L/dia'].map((h) => cel(h, 'h')).join('') + V.map((q) => { const u = q === uso; return cel(U.fmtNum(q, 2), u ? 'u' : 'n') + cel(ml(q), u ? 'ur' : 'n') + cel(U.fmtNum((ml(q) * 240) / 1000, 1), u ? 'u' : 'n') + cel(nG((ml(q) * 240 * 24) / 1000), u ? 'u' : 'n'); }).join('');
      nota = `mL/15 s = Q (L/s) × dose (mg/L) × ${U.fmtNum(f.fator, 2)} × 15 ÷ (${U.fmtNum(f.conc, 2)} × 10) • L/h = mL/15 s × 240 ÷ 1000 • L/dia = L/h × 24 • fator ${U.fmtNum(f.fator, 2)} kg produto/kg F`;
    }
    return kTela(kCab('Tabelas de consulta', 'Parâmetros do controle'),
      `<main style="flex:1;padding:14px 24px;display:flex;flex-direction:column;gap:10px">
    <div class="pc-full" style="display:flex;gap:8px">${abas}</div>
    <section class="pc-full" style="background:#FFF8E6;border:3px solid #E0A100;border-radius:14px;padding:10px 14px;font-size:16px;font-weight:700;color:#7A4B00">${topo}</section>
    <section class="pc-full" style="background:#FFFFFF;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:6px">
      <h2 style="margin:0;font-size:15px;font-weight:800;color:#003D90">${tit}</h2>
      <div class="pc-tab" style="display:grid;grid-template-columns:${cols};font-size:14px;border:1px solid #DCE3EE;border-radius:10px;overflow:hidden">${corpo}</div>
      <span style="font-size:12px;color:#4A5A73">${nota}</span>
    </section>
  </main>`, `<footer style="padding:12px 24px 18px;background:#FFFFFF;border-top:1px solid #DCE3EE;display:flex;position:sticky;bottom:0"><button type="button" data-acao="voltar" data-para="#/painel" style="${KS.btVoltar};height:58px">Voltar</button></footer>`);
  },
};

/* ---------- Qualidade da água – ETAs 1 a 10 (saída e rede) ---------- */
const QP = [['ph', 'pH', 0, 14, '–', 'ph'], ['turb', 'Turbidez', 0, 1000, 'uT', 'turb'], ['cor', 'Cor', 0, 1000, 'uH', 'cor'], ['cl', 'Cloro res. livre', 0, 20, 'mg/L', 'cl'], ['fl', 'Fluoreto', 0, 10, 'mg/L', 'fl'], ['fe', 'Ferro', 0, 50, 'mg/L', 'fe'], ['mn', 'Manganês', 0, 20, 'mg/L', 'mn'], ['al', 'Alumínio', 0, 20, 'mg/L', 'al']];
const ETAS = ['ETA 1 – Urussanga', 'ETA 2 – Santana', 'ETA 3 – Rio Café', 'ETA 4 – Rio Salto', 'ETA 5 – Rio Maior', 'ETA 6 – Rio Carvão', 'ETA 7 – Belvedere', 'ETA 8 – Santa Luzia', 'ETA 9 – Coxia Rica', 'ETA 10 – Rio América'];
// linhas da tabela da Qualidade (ordem da ficha) e referência da Portaria GM/MS 888/2021
const QL = [['ph', 'pH', '–', 'sem VMP • faixa operacional 6,0–9,5'], ['turb', 'Turbidez', 'uT', 'VMP 5,0 uT'], ['cor', 'Cor', 'uH', 'VMP 15 uH'], ['cl', 'Cloro res. livre', 'mg/L', 'mín. 0,2 (art. 32) • VMP 5,0'], ['fl', 'Fluoreto', 'mg/L', 'VMP 1,5 • meta 0,7–1,0'],
  ['col', 'Coliformes totais', 'P/A', 'Ausência em 100 mL'], ['ecoli', 'E. coli', 'P/A', 'Ausência em 100 mL'], ['fe', 'Ferro', 'mg/L', 'VMP 0,3'], ['mn', 'Manganês', 'mg/L', 'VMP 0,1'], ['al', 'Alumínio', 'mg/L', 'VMP 0,2']];
const QL_TXT = { ph: 'pH', turb: 'turbidez', cor: 'cor', cl: 'cloro residual livre', fl: 'fluoreto', fe: 'ferro', mn: 'manganês', al: 'alumínio' };
const MICRO = ['s_col', 's_ecoli', 'r_col', 'r_ecoli'];
const nomeEta = (n) => ETAS[n - 1].replace(/^ETA (\d+) – /, (m, k) => `ETA ${k} – `);
// saída do reservatório da ETA 1: vem da Qualidade 2 em 2 h (última leitura do dia) e do Processo (diárias)
function eta1Saida(dia) {
  const q = S.lista('q2h').filter((x) => x.dia === dia).sort((a, b) => b.h - a.h); const dd = Diaria.get(dia) || {}; const o = {};
  for (const k of ['ph', 'turb', 'cor', 'cl', 'fl']) { const x = q.find((y) => y[k] !== null && y[k] !== undefined); o[k] = x ? x[k] : null; }
  o.fe = dd.fe ?? null; o.mn = dd.mn ?? null; o.al = dd.alT ?? null; o.col = dd.col ?? (dd.colInc ? 'inc' : null); o.ecoli = dd.ecoli ?? (dd.ecoliInc ? 'inc' : null);
  return o;
}
const microTxt = (v) => (v === 'inc' ? 'incubando' : v === 0 || v === '0' ? 'ausente' : v === 1 || v === '1' ? 'PRESENTE' : '');
function microDe(q, c) { return q[c] ?? (q[c + 'Inc'] ? 'inc' : null); }
function foraQual(k, v) { return k === 'ph' ? v !== null && (v < 6 || v > 9.5) : foraRef(k, v); }
function descFora(lado, k, v) {
  const r = REF[k]; const nome = QL_TXT[k]; const un = QL.find((x) => x[0] === k)[2];
  if (k === 'cl' && v < r.min) return `${lado} – cloro residual livre ${U.fmtNum(v)} mg/L: abaixo do mínimo de 0,2 mg/L (Portaria GM/MS 888/2021, art. 32)`;
  if (k === 'ph') return `${lado} – pH ${U.fmtNum(v)}: fora da faixa operacional de 6,0 a 9,5`;
  return `${lado} – ${nome} ${U.fmtNum(v)} ${un === '–' ? '' : un}: acima do VMP de ${U.fmtNum(r.max)} ${un === '–' ? '' : un} (Portaria GM/MS 888/2021)`.replace(/ {2,}/g, ' ');
}
function etaBotoes(n, dia, modo) {
  return `<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px">${ETAS.map((_, i) => {
    const k = i + 1; let q = S.get('qual', `${k}|${dia}`); if (qualRestrita(k) && dia !== U.hoje() && !qualAberta(q)) q = null; let st, c;
    if (modo === 'hoje') { st = k === n ? 'editando' : q && q.por ? '✓ gravada' : 'sem lançamento'; c = k === n ? 'sel' : q && q.por ? 'ok' : 'vaz'; }
    else { const pend = q && MICRO.some((m) => q[m + 'Inc'] && (q[m] === undefined || q[m] === null)); st = k === n ? 'lançando' : !q ? '—' : pend ? '⏳ aguardando' : '✓ completo'; c = k === n ? 'sel' : !q ? 'vaz' : pend ? 'pend' : 'ok'; }
    const [bd, bg, cor] = { ok: ['#9CCBAE', '#E3F1E8', '#14512B'], sel: ['#003D90', '#003D90', '#FFFFFF'], vaz: ['#DCE3EE', '#FFFFFF', '#4A5A73'], pend: ['#E0A100', '#FFF1D6', '#7A4B00'] }[c];
    return `<a href="#/qualidade/${k}/${dia}" style="height:${modo === 'hoje' ? 52 : 62}px;box-sizing:border-box;border-radius:12px;border:3px solid ${bd};background:${bg};color:${cor};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-decoration:none"><b style="font-size:15px">ETA ${k}</b><span style="font-size:12px;font-weight:600">${st}</span></a>`;
  }).join('')}</div>`;
}
const INP_Q = 'height:40px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-size:19px;font-weight:700;color:#1B2A44;min-width:0;box-sizing:border-box;width:100%';
function linhaDiaBusca(dia, extra = '', ordem = 'antes') {
  const campo = `<label style="${LAB}">Dia da coleta<input type="date" id="qdia" value="${dia}" max="${U.hoje()}" style="height:50px;border-radius:10px;border:2px solid ${ordem === 'antes' ? '#C9D6E8' : '#003D90'};padding:0 12px;font-family:Inter,sans-serif;font-size:18px;font-weight:700;color:#1B2A44;min-width:0;box-sizing:border-box;width:100%;background:#FFFFFF"></label><button type="button" data-acao="qbuscar" style="height:50px;border-radius:12px;border:2px solid #003D90;background:#FFFFFF;color:#003D90;font-family:Inter,sans-serif;font-size:17px;font-weight:700;cursor:pointer">Buscar dia</button>`;
  return ordem === 'antes' ? `<div style="display:grid;grid-template-columns:1fr 230px 150px;gap:10px;align-items:end">${extra || '<span></span>'}${campo}</div>` : `<div style="display:grid;grid-template-columns:230px 150px 1fr;gap:10px;align-items:end">${campo}${extra}</div>`;
}
/* (09/12, Bruno) QUALIDADE DA ÁGUA – ETAs 2 a 10 com acesso restrito para operadores e laboratório:
   sem busca de dias anteriores; o lançamento fica visível/editável só por 24 h depois da gravação;
   coliformes: só a lista "resultados para lançar" (ETA, data da coleta e Ausente/Presente), que some ao lançar.
   O histórico completo fica só na Administração (Qualidade da água – correções) e no arquivo do mês. ETA 1 sem mudança. */
const QJAN_H = 24;
const qualRestrita = (n) => n >= 2;
const qualAberta = (q) => !!(q && q.em && U.agoraISO() < U.addHoras(q.em, QJAN_H));
const qualPendente = (q) => !!q && MICRO.some((c) => q[c + 'Inc'] && (q[c] === undefined || q[c] === null) && U.agoraISO() < U.addHoras(q[c + 'Inc'], 48));
function qualRecentes() { return S.lista('qual').filter((q) => qualRestrita(q.n) && qualAberta(q)).sort((a, b) => b.em.localeCompare(a.em)); }
function blocoQualRestrito() {
  const pend = coliformesPend().filter((x) => qualRestrita(x.eta)); const rec = qualRecentes();
  const it = (href, a, b, cor) => `<a href="${href}" style="display:flex;justify-content:space-between;gap:8px;align-items:center;text-decoration:none;border-radius:10px;padding:6px 10px;background:${cor[0]};border:2px solid ${cor[1]};color:${cor[2]};font-size:14px;font-weight:700"><span>${a}</span><span style="font-size:12px;font-weight:600">${b}</span></a>`;
  return `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
    <section style="background:#FFFFFF;border-radius:12px;padding:8px 12px;display:flex;flex-direction:column;gap:6px"><b style="font-size:12px;letter-spacing:.4px;color:#7A4B00">RESULTADOS DE COLIFORMES PARA LANÇAR</b>${pend.length ? pend.slice(0, 4).map((x) => it(`#/qualidade/${x.eta}/${x.dia}/res`, `ETA ${x.eta} • coleta ${U.fmtDM(x.dia)}`, `até ${U.fmtDM(x.prazo)} ${U.fmtHora(x.prazo)} ›`, ['#FFF1D6', '#E0A100', '#7A4B00'])).join('') : '<span style="font-size:13px;color:#4A5A73">Nenhum resultado para lançar.</span>'}</section>
    <section style="background:#FFFFFF;border-radius:12px;padding:8px 12px;display:flex;flex-direction:column;gap:6px"><b style="font-size:12px;letter-spacing:.4px;color:#003D90">LANÇADOS NAS ÚLTIMAS 24 h</b>${rec.length ? rec.slice(0, 4).map((q) => it(`#/qualidade/${q.n}/${q.dia}`, `ETA ${q.n} • ${U.fmtDM(q.dia)}`, `alterar até ${U.fmtDM(U.addHoras(q.em, QJAN_H))} ${U.fmtHora(U.addHoras(q.em, QJAN_H))} ›`, ['#EAF2FF', '#C9D6E8', '#003D90'])).join('') : '<span style="font-size:13px;color:#4A5A73">Nenhum lançamento nas últimas 24 h.</span>'}</section>
  </div>`;
}
ROTAS.qualidade = {
  html(n = '1', dia, modo) {
    n = Number(n) || 1; dia = dia || U.hoje(); if (dia > U.hoje()) dia = U.hoje();
    if (qualRestrita(n)) { // ETAs 2 a 10: só hoje, lançamento das últimas 24 h ou resultado de coliforme pendente
      const q = S.get('qual', `${n}|${dia}`);
      if (modo === 'res' && qualPendente(q)) return telaQualResultado(n, dia);
      if (dia !== U.hoje() && !qualAberta(q)) { if (qualPendente(q)) return telaQualResultado(n, dia); dia = U.hoje(); }
      let h = telaQualHoje(n, dia);
      if (Equipe.ehLab(quem())) h = h.split('data-acao="voltar" data-para="#/painel"').join('data-acao="sair"').replace(`data-acao="sair" style="${KS.btVoltar}">Voltar<`, `data-acao="sair" style="${KS.btVoltar}">Sair<`);
      return h;
    }
    let h = dia < U.hoje() ? telaQualResultado(n, dia) : telaQualHoje(n, dia);
    // laboratório: não tem painel; o Voltar da tela inicial dele vira Sair
    if (Equipe.ehLab(quem()) && dia >= U.hoje()) h = h.split('data-acao="voltar" data-para="#/painel"').join('data-acao="sair"').replace(`data-acao="sair" style="${KS.btVoltar}">Voltar<`, `data-acao="sair" style="${KS.btVoltar}">Sair<`);
    return h;
  },
  depois() {
    const vai = () => { const d = $('#qdia').value; if (d) ir(`#/qualidade/${App.ql.n}/${d}`); };
    if ($('#qdia')) { $('#qdia').onchange = vai; App.qlBuscar = vai; } else App.qlBuscar = null;
    if (App.ql.modo === 'hoje') { $$('[data-campo^="s_"],[data-campo^="r_"]').forEach((x) => x.addEventListener('input', avisoQual)); avisoQual(); App.salvarAtual = salvarQualHoje; }
    else App.salvarAtual = salvarQualResultado;
  },
};
function telaQualHoje(n, dia) {
  const id = `${n}|${dia}`; const q = S.get('qual', id) || {}; const e1 = n === 1 ? eta1Saida(dia) : null;
  App.ql = { n, dia, modo: 'hoje', micro: {} }; for (const c of MICRO) App.ql.micro[c] = microDe(q, c);
  const col = coliformesPend().filter((x) => x.dia < dia);
  const caixaCol = col.length ? `<a href="#/qualidade/${col[0].eta}/${col[0].dia}${col[0].eta >= 2 ? '/res' : ''}" style="text-decoration:none;background:#FFF1D6;border:2px solid #E0A100;border-radius:12px;padding:8px 12px;color:#7A4B00;font-size:14px;font-weight:700;display:flex;flex-direction:column;gap:2px"><span>⏳ ${col.length} ${col.length > 1 ? 'resultados' : 'resultado'} de coliformes para lançar</span><span style="font-weight:500">${[...new Set(col.map((x) => `ETA ${x.eta}`))].join(col.length > 2 ? ', ' : ' e ')} – coleta de ${[...new Set(col.map((x) => U.fmtDM(x.dia)))].join(', ')} • abrir ›</span></a>` : '';
  const celMicro = (c, travado) => { const v = App.ql.micro[c]; const tx = microTxt(v); const pres = v === 1 || v === '1';
    return travado ? `<span style="${INP_Q};display:flex;align-items:center;background:#EEF2F7;color:#4A5A73;font-size:16px">${tx || '—'}</span>`
      : `<button type="button" data-acao="qinc" data-c="${c}" aria-pressed="${v === 'inc'}" style="${INP_Q};background:#FFFFFF;text-align:left;font-family:Inter,sans-serif;font-size:16px;cursor:pointer;${pres ? 'border-color:#B42318;background:#FDE8E7;color:#8A1C13;' : v === 'inc' ? '' : 'color:#8798B0;font-weight:600;'}">${tx || '+ incubando'}</button>`; };
  const celNum = (lado, k) => {
    if (lado === 's' && e1) { const v = e1[k]; return `<span title="vem da ficha da ETA 1" style="${INP_Q};display:flex;align-items:center;background:#EEF2F7;color:#4A5A73">${v === null || v === undefined ? '—' : U.fmtNum(v)}</span>`; }
    return kInp(`${lado}_${k}`, q[`${lado}_${k}`], INP_Q).replace('<input ', `<input aria-label="${QL.find((x) => x[0] === k)[1]} ${lado === 's' ? 'saída do reservatório' : 'rede de distribuição'}" `);
  };
  const linhas = QL.map(([k, nm, un, ref]) => {
    const micro = k === 'col' || k === 'ecoli';
    const s = micro ? (e1 ? celMicro('s_' + k, true).replace(/>[^<]*<\/span>$/, `>${microTxt(e1[k]) || '—'}</span>`) : celMicro('s_' + k)) : celNum('s', k);
    const r = micro ? celMicro('r_' + k) : celNum('r', k);
    return `<div style="display:grid;grid-template-columns:140px 52px minmax(0,1fr) minmax(0,1fr) 176px;gap:8px;padding:5px 0;border-bottom:1px solid #EEF2F7;align-items:center"><b style="font-size:15px">${nm}</b><span style="font-size:13px;color:#4A5A73">${un}</span>${s}${r}<span id="qref_${k}" style="font-size:12px;color:#4A5A73;font-weight:600">${ref}</span></div>`;
  }).join('');
  return kTela(kCab('Qualidade da água', `${dataLonga()} • ${E(quem())} • lançamentos de hoje`),
    `<main data-form style="flex:1;padding:14px 28px;display:flex;flex-direction:column;gap:12px">
    ${qualRestrita(n) ? blocoQualRestrito() : linhaDiaBusca(dia, caixaCol, 'antes')}
    ${etaBotoes(n, dia, 'hoje')}
    <section style="background:#FFFFFF;border-radius:14px;padding:12px 16px;display:flex;flex-direction:column;gap:6px">
      <div style="display:flex;justify-content:space-between;align-items:baseline"><h2 style="${KS.h2};font-size:17px">${E(nomeEta(n).toUpperCase())} • ${U.fmtData(dia)}</h2><span style="font-size:13px;color:#4A5A73">${qualRestrita(n) ? (q.em ? `pode ver e alterar até ${U.fmtDM(U.addHoras(q.em, QJAN_H))} ${U.fmtHora(U.addHoras(q.em, QJAN_H))}` : 'depois de gravar, fica disponível por 24 h') : 'pode alterar até 23:59 de hoje'}</span></div>
      <div style="display:grid;grid-template-columns:140px 52px minmax(0,1fr) minmax(0,1fr) 176px;gap:8px;padding:6px 0;border-bottom:2px solid #DCE3EE;font-size:12px;font-weight:800;color:#4A5A73;letter-spacing:.4px"><span>PARÂMETRO</span><span>UN.</span><span style="color:#003D90">SAÍDA DO RESERVATÓRIO</span><span style="color:#003D90">REDE DE DISTRIBUIÇÃO</span><span>PORTARIA GM/MS 888/2021</span></div>
      ${linhas}
      ${e1 ? '<span style="font-size:12px;color:#4A5A73">ETA 1 – saída do reservatório: vem da Qualidade 2 em 2 h e do Processo (não se digita de novo).</span>' : ''}
      <label style="${LAB};margin-top:6px">Servidor / observações<input id="qobs" value="${E(q.obs || '')}" style="height:46px;border-radius:10px;border:2px solid #C9D6E8;padding:0 12px;font-family:Inter,sans-serif;font-size:16px;font-weight:500;color:#1B2A44;min-width:0;box-sizing:border-box;width:100%"></label>
    </section>
    <div id="qfora" hidden style="display:flex;flex-direction:column;gap:4px;background:#FDE8E7;color:#8A1C13;border-radius:12px;padding:10px 14px;font-size:14px;font-weight:600"></div>
  </main>`, kRod('#/painel', kBtPri(`Gravar ETA ${n}`)));
}
function lerQualForm() {
  const v = {}; for (const lado of ['s', 'r']) for (const [k] of QL) { const el = $(`[data-campo="${lado}_${k}"]`); if (el) v[`${lado}_${k}`] = U.num(el.value); }
  return v;
}
function avisoQual() {
  const v = lerQualForm(); const msgs = []; const foraK = new Set();
  for (const [ck, val] of Object.entries(v)) { if (val === null || isNaN(val)) continue; const k = ck.slice(2); const el = $(`[data-campo="${ck}"]`); const f = foraQual(k, val);
    el.style.borderColor = f ? '#B42318' : '#C9D6E8'; el.style.background = f ? '#FDE8E7' : '#FFFFFF'; el.style.color = f ? '#8A1C13' : '#1B2A44';
    if (f) { foraK.add(k); msgs.push(descFora(ck[0] === 's' ? 'Saída' : 'Rede', k, val)); } }
  for (const [k] of QL) { const r = $(`#qref_${k}`); if (r) r.style.color = foraK.has(k) ? '#B42318' : '#4A5A73'; }
  const box = $('#qfora'); box.hidden = !msgs.length; box.innerHTML = msgs.map((m) => `<span>⚠ ${E(m)}.${msgs.length === 1 ? ' Confira a leitura antes de gravar.' : ''}</span>`).join('') + (msgs.length > 1 ? '<span>Confira as leituras antes de gravar.</span>' : '');
}
// janela "Confira antes de gravar" (quadro de confirmação aprovado)
function confirmarQual(titulo, sub, linhas, foraMsg) {
  return new Promise((ok) => {
    const m = $('#modal'); const cel = (v, st) => `<span style="padding:7px 10px;border-bottom:1px solid #EEF2F7;${st}">${v}</span>`;
    const cab = 'background:#EAF2FF;color:#003D90;font-weight:800', lin = 'background:#FFFFFF;color:#1B2A44;font-weight:600', fo = 'background:#FDE8E7;color:#8A1C13;font-weight:800';
    m.innerHTML = `<div style="position:fixed;inset:0;background:rgba(11,25,48,.55);display:flex;align-items:center;justify-content:center;z-index:50;padding:20px;font-family:Inter,sans-serif"><section role="dialog" aria-modal="true" style="width:660px;max-width:100%;background:#FFFFFF;border-radius:18px;padding:22px 24px;display:flex;flex-direction:column;gap:12px;box-shadow:0 18px 50px rgba(0,0,0,.3)">
      <h2 style="margin:0;font-size:22px;font-weight:800;color:#003D90">${titulo}</h2><div style="font-size:16px;color:#4A5A73">${sub}</div>
      <div style="display:grid;grid-template-columns:1.3fr 1fr 1fr;font-size:15px;border:1px solid #DCE3EE;border-radius:10px;overflow:hidden">${linhas.map((l, i) => l.map((v, j) => cel(typeof v === 'object' ? v.t : v, i === 0 ? cab : typeof v === 'object' && v.fora ? fo : lin)).join('')).join('')}</div>
      ${foraMsg ? `<div style="background:#FDE8E7;color:#8A1C13;border-radius:10px;padding:10px 12px;font-size:14px;font-weight:700">${foraMsg}</div>` : ''}
      <div style="display:grid;grid-template-columns:1fr 1.4fr;gap:12px"><button type="button" id="qcv" style="height:60px;border-radius:12px;border:2px solid #C9D6E8;background:#FFFFFF;color:#1B2A44;font-family:Inter,sans-serif;font-size:18px;font-weight:700;cursor:pointer">Corrigir</button><button type="button" id="qcs" style="height:60px;border-radius:12px;border:0;background:#1E6B3A;color:#FFFFFF;font-family:Inter,sans-serif;font-size:19px;font-weight:800;cursor:pointer">Confirmar e gravar</button></div>
    </section></div>`;
    $('#qcv').onclick = () => { m.innerHTML = ''; ok(false); }; $('#qcs').onclick = () => { m.innerHTML = ''; ok(true); };
  });
}
async function salvarQualHoje() {
  const { n, dia } = App.ql; const defs = [];
  if (qualRestrita(n) && dia !== U.hoje() && !qualAberta(S.get('qual', `${n}|${dia}`))) { avisar('O prazo de 24 h para alterar este lançamento terminou.'); return ir(`#/qualidade/${n}`); } for (const lado of n === 1 ? ['r'] : ['s', 'r']) for (const c of QP) defs.push([`${lado}_${c[0]}`, `${lado === 's' ? 'Saída' : 'Rede'} – ${c[1]}`, c[2], c[3], false]);
  const r = lerVarios(defs.filter((d) => $(`[data-campo="${d[0]}"]`))); if (r.erros.length) return avisar(r.erros.join('\n'));
  const e1 = n === 1 ? eta1Saida(dia) : null; const fora = [];
  const fmt = (lado, k) => { if (k === 'col' || k === 'ecoli') { const v = lado === 's' && e1 ? e1[k] : App.ql.micro[`${lado}_${k}`]; return { t: microTxt(v) || '—', fora: v === 1 || v === '1' }; }
    const v = lado === 's' && e1 ? e1[k] : r.v[`${lado}_${k}`]; if (v === null || v === undefined) return { t: '—' }; const f = foraQual(k, v); const bruto = lado === 's' && e1 ? null : ($(`[data-campo="${lado}_${k}"]`) || {}).value; if (f && !(lado === 's' && e1)) { const r = REF[k]; fora.push(`${lado === 's' ? 'saída' : 'rede'} – ${QL_TXT[k]} ${U.fmtNum(v)}${['ph'].includes(k) ? '' : ` ${QL.find((x) => x[0] === k)[2]}`} (${k === 'ph' ? 'faixa 6,0 a 9,5' : r.min !== undefined && v < r.min ? `mínimo ${U.fmtNum(r.min)}` : `VMP ${U.fmtNum(r.max)}`})`); } return { t: bruto ? E(bruto.trim().replace('.', ',')) : U.fmtNum(v), fora: f }; };
  const linhas = [['Parâmetro', 'Saída reserv.', 'Rede'], ...QL.map(([k, nm, un]) => [`${k === 'cl' ? 'Cloro livre' : nm}${un !== '–' && un !== 'P/A' ? ` (${un})` : ''}`, fmt('s', k), fmt('r', k)])];
  const ok = await confirmarQual('Confira antes de gravar', `${E(nomeEta(n))} • ${U.fmtData(dia)} • ${E(quem())}`, linhas, fora.length ? `${fora.length} ${fora.length > 1 ? 'valores fora' : 'valor fora'} da Portaria GM/MS 888/2021: ${E(fora.join('; '))}` : '');
  if (!ok) return;
  const id = `${n}|${dia}`; const ant = S.get('qual', id); const reg = { ...(ant || { id, n, dia }) };
  for (const [k, v] of Object.entries(r.v)) if (v !== null) reg[k] = v;
  for (const [c, m] of Object.entries(App.ql.micro)) { if (n === 1 && c.startsWith('s_')) continue; if (m === 'inc' && !reg[c + 'Inc'] && (reg[c] === undefined || reg[c] === null)) { reg[c + 'Inc'] = U.agoraISO(); reg[c + 'IncPor'] = quem(); } if (m === null && reg[c + 'Inc'] && (reg[c] === undefined || reg[c] === null)) { delete reg[c + 'Inc']; delete reg[c + 'IncPor']; } }
  reg.obs = $('#qobs').value.trim(); reg.por = ant && ant.por ? ant.por : quem(); reg.em = ant && ant.em ? ant.em : U.agoraISO(); // (09/12, Bruno) qualidade da água das ETAs: sem rastreabilidade – alterações não ficam registradas
  await S.salvar('qual', reg);
  toast(`ETA ${n} gravada.`); ir(`#/qualidade/${n}/${dia}`); if (qualRestrita(n)) render();
}
function telaQualResultado(n, dia) {
  const id = `${n}|${dia}`; const q = S.get('qual', id) || {}; const dd = n === 1 ? Diaria.get(dia) || {} : null;
  App.ql = { n, dia, modo: 'res', micro: {} };
  const fonte = (c) => (n === 1 && c.startsWith('s_') ? { r: dd, k: c.slice(2) } : { r: q, k: c });
  for (const c of MICRO) { const f = fonte(c); App.ql.micro[c] = f.r[f.k] ?? null; }
  const prazo = U.addDias(dia, 2);
  const nomes = { s_col: 'Saída do reservatório – coliformes totais', s_ecoli: 'Saída do reservatório – E. coli', r_col: 'Rede – coliformes totais', r_ecoli: 'Rede – E. coli' };
  const linhas = MICRO.map((c) => { const f = fonte(c); const inc = f.r[f.k + 'Inc']; const v = App.ql.micro[c]; const auto = f.r[f.k + 'Auto'];
    if (!inc && (v === null || v === undefined)) return '';
    const temRes = v === 0 || v === 1 || v === '0' || v === '1'; const bloq = !temRes && !resLiberado(inc);
    const bt = (val, txt) => { const on = String(v ?? '') === val; const cor = val === '0' ? '#1E6B3A' : '#B42318';
      if (bloq) return `<button type="button" data-acao="qres" data-c="${c}" data-v="${val}" data-bloq="${E(txtLibera(inc))}" aria-disabled="true" aria-pressed="false" style="height:54px;border-radius:12px;border:2px dashed #C9D6E8;background:#F3F6FA;color:#9AA8BD;font-family:Inter,sans-serif;font-size:17px;font-weight:800;cursor:not-allowed;white-space:nowrap">${txt}</button>`;
      return `<button type="button" data-acao="qres" data-c="${c}" data-v="${val}" aria-pressed="${on}" style="height:54px;border-radius:12px;border:3px solid ${on ? cor : '#DCE3EE'};background:${on ? cor : '#FFFFFF'};color:${on ? '#FFFFFF' : '#1B2A44'};font-family:Inter,sans-serif;font-size:17px;font-weight:800;cursor:pointer">${txt}</button>`; };
    return `<div style="display:grid;grid-template-columns:1fr 140px 140px;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid #EEF2F7"><b style="font-size:16px">${nomes[c]}${auto ? ' <span style="font-size:12px;font-weight:600;color:#4A5A73">(automático – prazo vencido)</span>' : ''}${bloq ? `<br><span style="font-size:13px;font-weight:600;color:#7A4B00">⏳ incubando • ${E(txtLibera(inc))}</span>` : ''}</b>${bt('0', 'A • ausente')}${bt('1', 'P • presente')}</div>`; }).join('');
  const fq = []; for (const lado of ['s', 'r']) for (const [k, nm] of QL) { if (k === 'col' || k === 'ecoli') continue; const v = lado === 's' && n === 1 ? eta1Saida(dia)[k] : q[`${lado}_${k}`]; fq.push(`<span style="background:#FFFFFF;border-radius:8px;padding:6px 8px"><b style="color:#1B2A44">${v === null || v === undefined ? '—' : U.fmtNum(v)}</b> ${{ ph: 'pH', turb: 'turb.', cor: 'cor', cl: 'cloro', fl: 'flúor', fe: 'Fe', mn: 'Mn', al: 'Al' }[k]} ${lado === 's' ? 'saída' : 'rede'}</span>`); }
  const incEm = MICRO.map((c) => { const f = fonte(c); return f.r[f.k + 'Inc'] ? { em: f.r[f.k + 'Inc'], por: f.r[f.k + 'IncPor'] } : null; }).filter(Boolean)[0];
  return kTela(kCab('Qualidade da água – resultado de coliformes', `${dataLonga()} • ${E(quem())}`),
    `<main data-form style="flex:1;padding:14px 28px;display:flex;flex-direction:column;gap:12px">
    ${qualRestrita(n) ? `<div style="font-size:14px;color:#7A4B00;background:#FFF1D6;border-radius:10px;padding:8px 12px;font-weight:600">Coleta de ${U.fmtDM(dia)}: lançar o resultado até ${U.fmtDM(prazo)} (48 h após a coleta) • depois fica ausente automaticamente</div>` : `${linhaDiaBusca(dia, `<div style="font-size:14px;color:#7A4B00;background:#FFF1D6;border-radius:10px;padding:8px 12px;font-weight:600">Resultados de ${U.fmtDM(dia)}: lançar até ${U.fmtDM(prazo)} (48 h após a coleta) • depois fica ausente automaticamente</div>`, 'depois')}
    ${etaBotoes(n, dia, 'res')}`}
    <section style="background:#FFFFFF;border-radius:14px;padding:14px 18px;display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;justify-content:space-between;align-items:baseline"><h2 style="${KS.h2};font-size:17px">${E(nomeEta(n).toUpperCase())} • COLETA DE ${U.fmtData(dia)}</h2><span style="font-size:13px;color:#4A5A73">${incEm ? `coletada às ${U.fmtHora(incEm.em)}${incEm.por ? ` por ${E(nomeCurto(incEm.por))}` : ''}` : ''}</span></div>
      <h3 style="margin:4px 0 0;font-size:14px;font-weight:800;color:#003D90">RESULTADO DA INCUBAÇÃO</h3>
      ${linhas || '<span style="font-size:14px;color:#4A5A73">Nenhum coliforme incubando nesta coleta.</span>'}
      ${linhas ? `<div style="display:grid;grid-template-columns:200px 1fr;gap:10px;align-items:end"><label style="${LAB}">Hora da leitura<input type="time" id="qrhora" value="${U.agoraHM()}" style="height:50px;border-radius:10px;border:2px solid #C9D6E8;padding:0 12px;font-family:Inter,sans-serif;font-size:21px;font-weight:700;color:#1B2A44;min-width:0;box-sizing:border-box;width:100%"></label></div>` : ''}
    </section>
    ${qualRestrita(n) ? '' : `<section style="background:#F7F9FC;border:1px dashed #C9D6E8;border-radius:14px;padding:12px 16px;display:flex;flex-direction:column;gap:6px">
      <h3 style="margin:0;font-size:14px;font-weight:800;color:#4A5A73">🔒 DEMAIS PARÂMETROS DE ${U.fmtDM(dia)} – fechados (só consulta)</h3>
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;font-size:14px;color:#4A5A73">${fq.join('')}</div>
    </section>`}
  </main>`, kRod(`#/qualidade/${n}/${U.hoje()}`, linhas ? kBtPri('Gravar resultado') : ''));
}
async function salvarQualResultado() {
  const { n, dia, micro } = App.ql; const hm = ($('#qrhora') || {}).value || U.agoraHM(); const em = `${U.hoje()}T${hm}:00`;
  const nomes = { s_col: 'Saída – coliformes totais', s_ecoli: 'Saída – E. coli', r_col: 'Rede – coliformes totais', r_ecoli: 'Rede – E. coli' };
  const linhas = [['Resultado', 'Antes', 'Agora']]; const mud = [];
  const id = `${n}|${dia}`; const reg = { ...(S.get('qual', id) || { id, n, dia }) }; const dd = n === 1 ? { ...(Diaria.get(dia) || { id: dia, dia }) } : null;
  for (const c of MICRO) { const alvo = n === 1 && c.startsWith('s_') ? dd : reg; const k = n === 1 && c.startsWith('s_') ? c.slice(2) : c; const v = micro[c];
    if (v === null || v === undefined || String(alvo[k] ?? '') === String(v)) continue;
    if (!(alvo[k] === 0 || alvo[k] === 1) && !resLiberado(alvo[k + 'Inc'])) continue;
    linhas.push([nomes[c], microTxt(alvo[k] ?? (alvo[k + 'Inc'] ? 'inc' : null)) || '—', { t: microTxt(v), fora: String(v) === '1' }]); mud.push([alvo, k, Number(v), c]); }
  if (!mud.length) return avisar('Marque A • ausente ou P • presente.');
  const pres = mud.some((x) => x[2] === 1);
  const ok = await confirmarQual('Confira antes de gravar', `${E(nomeEta(n))} • coleta de ${U.fmtData(dia)} • leitura ${hm} • ${E(quem())}`, linhas, pres ? 'Coliforme PRESENTE: comunique a chefia e faça a recoleta.' : '');
  if (!ok) return;
  for (const [alvo, k, v] of mud) { alvo[k] = v; alvo[k + 'Res'] = em; alvo[k + 'por'] = quem(); }
  if (mud.some((x) => x[0] === reg)) await S.salvar('qual', reg); if (dd && mud.some((x) => x[0] === dd)) await S.salvar('diaria', dd);
  // (09/12) resultado de coliformes: sem registro na rastreabilidade
  toast('Resultado gravado.'); ir(qualRestrita(n) ? `#/qualidade/${n}` : `#/qualidade/${n}/${dia}`); if (qualRestrita(n)) render();
}

/* ---------- eventos destas telas ---------- */
document.addEventListener('click', async (ev) => {
  const b = ev.target.closest('[data-acao]'); if (!b) return; const a = b.dataset.acao;
  if (a === 'qbuscar') return App.qlBuscar && App.qlBuscar();
  if (a === 'qinc') { const c = b.dataset.c; const v = App.ql.micro[c]; if (v === 0 || v === 1 || v === '0' || v === '1') return; App.ql.micro[c] = v === 'inc' ? null : 'inc'; const on = App.ql.micro[c] === 'inc'; b.textContent = on ? 'incubando' : '+ incubando'; b.style.borderColor = '#C9D6E8'; b.style.background = '#FFFFFF'; b.style.color = on ? '#1B2A44' : '#8798B0'; b.style.fontWeight = on ? '700' : '600'; b.setAttribute('aria-pressed', String(on)); App.sujo = true; return; }
  if (a === 'qres' && b.dataset.bloq) return avisar(`Resultado ainda não liberado: ${b.dataset.bloq}.`);
  if (a === 'qres') { const c = b.dataset.c; App.ql.micro[c] = b.dataset.v; $$(`[data-acao="qres"][data-c="${c}"]`).forEach((x) => { const on = x === b; const cor = x.dataset.v === '0' ? '#1E6B3A' : '#B42318'; x.style.borderColor = on ? cor : '#DCE3EE'; x.style.background = on ? cor : '#FFFFFF'; x.style.color = on ? '#FFFFFF' : '#1B2A44'; x.setAttribute('aria-pressed', String(on)); }); App.sujo = true; return; }
  if (a === 'micro' && b.dataset.bloq) return avisar(`Resultado ainda não liberado: ${b.dataset.bloq}.`);
  if (a === 'micro') { const c = b.dataset.c; const alvo = rota().nome === 'qualidade' ? App.ql.micro : App.micro; alvo[c] = b.dataset.v; $$(`[data-micro="${c}"] button`).forEach((x) => { x.setAttribute('aria-pressed', String(x === b)); const on = x === b; const cc = MICRO_COR[x.dataset.v]; x.style.border = `2px solid ${on ? cc[0] : '#C9D6E8'}`; x.style.background = on ? cc[1] : '#FFFFFF'; x.style.color = on ? cc[2] : '#1B2A44'; x.style.fontWeight = on ? '800' : '700'; }); App.sujo = true; return; }
  if (a === 'dosagem') return registrarDosagem();
  if (a === 'consumo') return salvarConsumo(false);
  if (a === 'cloro') return registrarCloro(false);
  if (a === 'filtro') { App.filtro = Number(b.dataset.f); pintarEscolha('[data-acao="filtro"]', b, ESC_ON, ESC_OFF); App.sujo = true; return; }
  if (a === 'salvarfiltro') return salvarFiltro();
  if (a === 'corrfiltro') { const x = S.get('filtros', b.dataset.id); if (!x) return; App.filtroEd = x.id; App.filtro = x.filtro; $('#fdia').value = x.data; $('#fini').value = x.ini; $('#ffim').value = x.fim; $('[data-campo="fmin"]').value = x.min; pintarEscolha('[data-acao="filtro"]', $(`[data-acao="filtro"][data-f="${x.filtro}"]`), ESC_ON, ESC_OFF); $('#ftit').textContent = `CORRIGIR LAVAGEM – ${U.fmtDM(x.data)} • FILTRO ${U.pad(x.filtro)}`; procFiltro(); $('#ftit').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  if (a === 'flocu') {
    const u = b.dataset.u; App.floc.u = u; pintarEscolha('[data-acao="flocu"]', b, ['3px solid #003D90', '#003D90', '#FFFFFF'], ['3px solid #DCE3EE', '#FFFFFF', '#1B2A44']);
    const ab = flocAberto(u); App.floc.ed = ab ? ab.id : null; App.floc.corr = false; $('#flt').textContent = `${ab ? 'TÉRMINO DO SERVIÇO' : 'REGISTRAR SERVIÇO'} – ${u.toUpperCase()}`;
    $('#flini').value = ab ? ab.ini : ''; $('#flfim').value = ''; $('#flobs').value = ab ? ab.obs || '' : ''; App.floc.serv = ab ? ab.servico : null;
    pintarEscolha('[data-acao="flocs"]', ab ? $$('[data-acao="flocs"]').find((x) => x.dataset.s === ab.servico) : null, ['2px solid #003D90', '#003D90', '#FFFFFF'], ['2px solid #DCE3EE', '#FFFFFF', '#1B2A44']); return;
  }
  if (a === 'flocs') { App.floc.serv = b.dataset.s; pintarEscolha('[data-acao="flocs"]', b, ['2px solid #003D90', '#003D90', '#FFFFFF'], ['2px solid #DCE3EE', '#FFFFFF', '#1B2A44']); App.sujo = true; return; }
  if (a === 'salvarfloc') return salvarFloc();
  if (a === 'corrfloc') { const x = S.get('floc', b.dataset.id); if (!x) return; App.floc = { u: x.unidade, serv: x.servico, ed: x.id, corr: true };
    pintarEscolha('[data-acao="flocu"]', $$('[data-acao="flocu"]').find((y) => y.dataset.u === x.unidade) || null, ['3px solid #003D90', '#003D90', '#FFFFFF'], ['3px solid #DCE3EE', '#FFFFFF', '#1B2A44']);
    pintarEscolha('[data-acao="flocs"]', $$('[data-acao="flocs"]').find((y) => y.dataset.s === x.servico) || null, ['2px solid #003D90', '#003D90', '#FFFFFF'], ['2px solid #DCE3EE', '#FFFFFF', '#1B2A44']);
    $('#flini').value = x.ini || ''; $('#flfim').value = x.fim || ''; $('#flobs').value = x.obs || ''; $('#flt').textContent = `CORRIGIR SERVIÇO – ${U.fmtDM(x.data)} • ${x.unidade.toUpperCase()}`; $('#flt').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  if (a === 'corrbomba') return corrigirBomba(b.dataset.id, b.dataset.t);
  if (a === 'termagora') { $('#flfim').value = U.agoraHM(); return; }
  if (a === 'bomba') return tocarBomba(b.dataset.b);
  if (a === 'desfazer' && App.desfazer) { const f = App.desfazer; App.desfazer = null; clearInterval(App.dt); await f(); toast('Desfeito.'); return render(); }
  if (a === 'entok') { const k = b.dataset.k; if (App.ent[k] && b.getAttribute('aria-pressed') === 'true') return; App.ent[k] = true; if (k === 'consumo') App.ent.consumoOk = true; marcarConferido(k, b); await S.registrar('entrega_conf', quem(), { consumo: 'confirmou: não houve consumo de produtos químicos no turno', cloro: 'confirmou cloro gás (abertura de cilindro)', bombas: 'confirmou a situação das motobombas', eta: 'entrega da ETA conferida' }[k]); return; }
  if (a === 'entregar') return entregarTurno();
});
setInterval(() => { vencerColiformes(); }, 10 * 60000);
