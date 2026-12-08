/* SAMAE Urussanga – ETA 1 • telas (base: entrada, PIN, início do turno, painel, reservação) */
'use strict';

const VERSAO = '1.0.2';
const App = { sujo: false, salvarAtual: null, pin: '', pin1: '', etapaPin: 1, ultimoUso: Date.now() };
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const E = U.esc;
const ir = (h) => { App.sujo = false; if (location.hash === h) render(); else location.hash = h; };

/* ---------- componentes ---------- */
function dataLonga(d = U.agora()) { return `${U.semanaLonga[d.getDay()]}, ${U.pad(d.getDate())}/${U.pad(d.getMonth() + 1)}/${d.getFullYear()}`; }
function toast(txt, ms = 2600) { const t = $('#toast'); t.textContent = txt; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => (t.style.display = 'none'), ms); }
function perguntar(txt, botoes) {
  return new Promise((ok) => {
    const m = $('#modal');
    const est = (c) => (c === 'pri' ? 'background:#003D90;color:#FFFFFF;border:0' : c === 'verm' ? 'background:#B42318;color:#FFFFFF;border:0' : c === 'verde' ? 'background:#1E6B3A;color:#FFFFFF;border:0' : 'background:#FFFFFF;color:#1B2A44;border:2px solid #C9D6E8');
    m.innerHTML = `<div style="position:fixed;inset:0;background:rgba(11,25,48,.55);display:flex;align-items:center;justify-content:center;z-index:50;padding:20px;font-family:Inter,sans-serif"><section role="dialog" aria-modal="true" style="width:600px;max-width:100%;background:#FFFFFF;border-radius:18px;padding:22px 24px;display:flex;flex-direction:column;gap:16px;box-shadow:0 18px 50px rgba(0,0,0,.3)">
      <div style="font-size:18px;font-weight:600;color:#1B2A44;white-space:pre-line;line-height:1.45">${E(txt)}</div>
      <div style="display:flex;gap:12px;flex-wrap:wrap">${botoes.map((b, i) => `<button type="button" data-i="${i}" style="flex:1;min-width:120px;height:58px;border-radius:12px;font-family:Inter,sans-serif;font-size:18px;font-weight:800;cursor:pointer;${est(b.cls)}">${E(b.t)}</button>`).join('')}</div></section></div>`;
    $$('button', m).forEach((b) => (b.onclick = () => { m.innerHTML = ''; ok(botoes[Number(b.dataset.i)].v); }));
  });
}
const avisar = (txt) => perguntar(txt, [{ t: 'OK', v: true, cls: 'pri' }]);
function lerCampo(id, nome, min, max, obrig) {
  const el = $(`[data-campo="${id}"]`); const v = U.num(el ? el.value : '');
  if (v === null) { if (obrig) { el && el.classList.add('erro'); return { erro: `${nome}: obrigatório` }; } return { v: null }; }
  if (isNaN(v)) { el.classList.add('erro'); return { erro: `${nome}: número inválido` }; }
  if (v < min || v > max) { el.classList.add('erro'); return { erro: `${nome}: ${U.fmtNum(v)} fora do limite da ficha (${U.fmtNum(min)} a ${U.fmtNum(max)})` }; }
  return { v };
}
const nomeCurto = (n) => (n || '').split(' ')[0];

/* ---------- roteamento ---------- */
const ROTAS = {};
function rota() { const p = (location.hash || '#/').slice(2).split('/').map(decodeURIComponent); return { nome: p[0] || '', args: p.slice(1) }; }
const LIVRES = ['', 'login', 'pin', 'esqueci', 'admin', 'adminsenha', 'adminrec'];
async function render() {
  const r = rota();
  if (!LIVRES.includes(r.nome) && !Sessao.atual()) { location.hash = '#/login'; return; }
  // quem está conectado sem turno assumido vai para o início do turno
  // laboratório: entra com PIN e abre direto em Qualidade da água (sem turno)
  if (!LIVRES.includes(r.nome) && Equipe.ehLab(Sessao.atual().nome)) { if (!['qualidade', 'tabela'].includes(r.nome)) { location.hash = '#/qualidade'; return; } }
  else if (!LIVRES.includes(r.nome) && r.nome !== 'turno' && !Turno.doServidor(Sessao.atual().nome) && !['tabela'].includes(r.nome)) { location.hash = '#/turno'; return; }
  const t = ROTAS[r.nome] || ROTAS.painel;
  App.sujo = false; App.salvarAtual = null;
  $('#app').innerHTML = await t.html(...r.args);
  window.scrollTo(0, 0);
  if (t.depois) t.depois(...r.args);
}
ROTAS[''] = { html: () => ROTAS.login.html() };

/* ---------- entrada + PIN (quadro 1 aprovado: nomes e teclado na mesma tela) ---------- */
function telaEntrada(sel, msg) {
  const nomes = [...Equipe.ativos(), ...Equipe.lab()].map((e) => e.nome);
  const bt = (n) => `<button type="button" data-acao="selnome" data-n="${E(n)}" aria-pressed="${n === sel}" style="min-height:64px;border-radius:12px;border:2px solid ${n === sel ? '#003D90' : '#C9D6E8'};background:${n === sel ? '#EAF2FF' : '#FFFFFF'};color:#1B2A44;font-family:Inter,sans-serif;font-size:18px;font-weight:700;padding:8px 16px;text-align:left;cursor:pointer">${E(n)}</button>`;
  const tecla = (txt, rot, acao, fundo = '#FFFFFF', cor = '#1B2A44') => `<button type="button" aria-label="${rot}" data-acao="tecla" data-t="${acao}" style="height:64px;border-radius:12px;border:1px solid #C9D6E8;background:${fundo};color:${cor};font-family:Inter,sans-serif;font-size:26px;font-weight:700;cursor:pointer">${txt}</button>`;
  const pin = sel ? `<section style="background:#FFFFFF;border-radius:16px;padding:22px;display:flex;flex-direction:column;align-items:center;gap:16px">
      <div id="pinlbl" style="font-size:17px;font-weight:600;text-align:center">${E(sel)} – ${E(msg)}</div>
      <div class="pinbox" aria-label="PIN com 4 dígitos" style="display:flex;gap:14px">${[0, 1, 2, 3].map(() => '<span style="width:22px;height:22px;border-radius:50%;border:2px solid #8798B0;box-sizing:border-box"></span>').join('')}</div>
      <div id="pinmsg" hidden style="font-size:15px;font-weight:700;color:#B42318;text-align:center"></div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;width:420px;max-width:100%">${['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => tecla(d, d, d)).join('')}${tecla('←', 'Apagar', 'x', '#EEF2F7', '#4A5A73')}${tecla('0', '0', '0')}${tecla('OK', 'Entrar', 'ok', '#003D90', '#FFFFFF')}</div>
      ${App.pinModo === 'entrar' ? `<a href="#/esqueci/${encodeURIComponent(sel)}" style="font-size:15px;font-weight:700;color:#003D90">Esqueci o PIN – criar um novo agora</a>` : `<a href="#/login" style="font-size:15px;font-weight:700;color:#003D90">Voltar à lista de nomes</a>`}
    </section>` : '';
  return `<div style="${KS.raiz}">
  <header style="background:#003D90;color:#FFFFFF;padding:32px;display:flex;justify-content:space-between;align-items:center">
    <div style="display:flex;align-items:center;gap:18px"><span style="background:#FFFFFF;border-radius:14px;padding:10px 14px;display:flex;align-items:center;flex:none"><img src="img/logo.png" alt="SAMAE Urussanga – Água é a fonte da vida" style="height:64px;width:auto;display:block"></span>
      <div style="display:flex;flex-direction:column;gap:6px"><div style="font-size:34px;font-weight:800">ETA 1 – Urussanga</div><div style="font-size:15px;color:#BFDDFF">${PC ? 'Computador da ETA' : 'Tablet fixo da ETA'} • qualidade, reservação e operação</div></div></div>
    <div style="display:flex;flex-direction:column;align-items:flex-end;gap:2px"><div style="font-size:44px;font-weight:800;letter-spacing:-1px">${U.agoraHM()}</div><div style="font-size:16px;color:#BFDDFF;white-space:nowrap">${dataLonga()}</div></div>
  </header>
  <main style="flex:1;padding:28px 32px;display:flex;flex-direction:column;gap:20px">
    <div class="${sel ? '' : 'pc-full'}" style="display:flex;flex-direction:column;gap:20px"><h1 style="margin:0;font-size:24px;font-weight:700">Quem está lançando?</h1>
    <div style="display:grid;grid-template-columns:repeat(${PC && !sel ? 4 : 2},minmax(0,1fr));gap:12px">${nomes.map(bt).join('')}</div></div>
    ${pin}
  </main>
  <footer style="padding:14px 32px 22px;display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#5C6B82">
    <span>© 2026 SAMAE Urussanga • Desenvolvido por Bruno Zanoni Coelho</span>
    <a href="#/adminsenha" style="height:40px;padding:0 14px;border-radius:10px;border:2px solid #C9D6E8;background:#EEF2F7;color:#4A5A73;font-size:14px;font-weight:700;text-decoration:none;display:flex;align-items:center;gap:6px">🔒 Administração</a>
  </footer></div>`;
}
ROTAS.login = { html: () => { App.pinNome = null; return telaEntrada(null); } };
ROTAS.pin = {
  html(nome) {
    App.pin = ''; App.pin1 = ''; App.etapaPin = 1; App.pinNome = nome; App.pinModo = Equipe.temPin(nome) ? 'entrar' : 'criar';
    return telaEntrada(nome, App.pinModo === 'entrar' ? 'digite seu PIN' : 'primeiro acesso: crie seu PIN de 4 números');
  },
};
ROTAS.esqueci = {
  html(nome) {
    if (!nome) return ROTAS.login.html();
    App.pin = ''; App.pin1 = ''; App.etapaPin = 1; App.pinNome = nome; App.pinModo = 'refazer';
    return telaEntrada(nome, 'crie um novo PIN de 4 números');
  },
};
function atualizarPinbox() { $$('.pinbox span').forEach((s, i) => { const c = App.pin.length > i; s.style.background = c ? '#003D90' : 'transparent'; s.style.border = c ? '0' : '2px solid #8798B0'; }); }
async function teclaPin(t) {
  if (t === 'x') { App.pin = App.pin.slice(0, -1); atualizarPinbox(); return; }
  if (t === 'ok') { if (App.pin.length < 4) { $('#pinmsg').textContent = 'Digite os 4 números do PIN.'; $('#pinmsg').hidden = false; } return; }
  if (App.pin.length >= 4) return;
  App.pin += t; atualizarPinbox();
  if (App.pin.length < 4) return;
  const nome = App.pinNome; const pm = $('#pinmsg'); const msg = { set textContent(x) { pm.textContent = x; pm.hidden = !x; } }; const lbl = (x) => ($('#pinlbl').textContent = `${nome} – ${x}`);
  if (App.pinModo === 'entrar') {
    if ((await hashPin(nome, App.pin)) === S.kv.pins[nome].h) { await Sessao.entrar(nome); App.pin = ''; ir(Equipe.ehLab(nome) ? '#/qualidade' : Turno.doServidor(nome) ? '#/painel' : '#/turno'); return; }
    await S.registrar('pin_errado', nome, 'PIN não conferiu');
    msg.textContent = 'PIN não confere. Tente de novo ou use "Esqueci o PIN".';
    setTimeout(() => { App.pin = ''; atualizarPinbox(); }, 350); return;
  }
  if (App.etapaPin === 1) { App.pin1 = App.pin; App.pin = ''; App.etapaPin = 2; setTimeout(atualizarPinbox, 200); lbl('digite o mesmo PIN de novo para confirmar'); msg.textContent = ''; return; }
  if (App.pin !== App.pin1) { msg.textContent = 'Os dois PINs não são iguais. Comece de novo.'; App.pin = ''; App.pin1 = ''; App.etapaPin = 1; setTimeout(atualizarPinbox, 300); lbl(App.pinModo === 'refazer' ? 'crie um novo PIN de 4 números' : 'primeiro acesso: crie seu PIN de 4 números'); return; }
  const ant = S.kv.pins[nome];
  S.kv.pins[nome] = { h: await hashPin(nome, App.pin), criado: ant && ant.criado ? ant.criado : U.agoraISO(), refeito: App.pinModo === 'refazer' ? U.agoraISO() : null };
  await S.setKV('pins', S.kv.pins);
  await S.registrar(App.pinModo === 'refazer' ? 'pin_refeito' : 'pin_criado', nome, App.pinModo === 'refazer' ? 'PIN refeito pelo servidor' : 'PIN criado no 1º acesso');
  await Sessao.entrar(nome); App.pin = '';
  toast(App.pinModo === 'refazer' ? 'Novo PIN criado.' : 'PIN criado.');
  ir(Equipe.ehLab(nome) ? '#/qualidade' : Turno.doServidor(nome) ? '#/painel' : '#/turno');
}

/* ---------- situação da ETA (usada na 1c e no painel) ---------- */
function situacao() {
  const v = Vazao.atual(); const d = Dosagem.atual(); const r = Res.ultima(); const c = Cloro.emUso();
  const filt = S.lista('filtros').sort((a, b) => (a.data + a.ini).localeCompare(b.data + b.ini)); const uf = filt[filt.length - 1];
  const lig = S.lista('recalque').filter((x) => !x.desligou);
  return {
    vazao: v ? (v.ls === 0 ? 'ETA PARADA' : `${U.fmtNum(v.ls, 2)} L/s`) : 'sem registro', vazaoDesde: v ? `desde ${U.fmtDM(v.em)} ${U.fmtHora(v.em)}` : '',
    m3h: v && v.ls ? U.fmtNum(v.ls * 3.6, 1) : '—',
    sulf: d ? `${U.fmtNum(d.mgL)} mg/L` : '—', sulfDet: d ? `desde ${U.fmtDM(d.em)} ${U.fmtHora(d.em)}${d.turb !== null && d.turb !== undefined ? ` • bruta ${U.fmtNum(d.turb)} uT` : ''}` : '',
    rd1: r ? U.fmtNum(r.r1, 2) : '—', rd2: r ? U.fmtNum(r.r1 + CFG.difR2, 2) : '—', resHora: r ? Hora.rotulo(r.h) : '',
    cloro: c ? `cilindro ${c.n} • em uso há ${U.durTxt(U.minEntre(c.em, U.agoraISO()))} (aberto ${U.fmtDM(c.em)} por ${nomeCurto(c.por)})` : 'nenhuma abertura registrada',
    cloroDias: c ? U.minEntre(c.em, U.agoraISO()) / 1440 : null,
    filtros: uf ? `última lavagem: Filtro ${uf.filtro} em ${U.fmtDM(uf.data)} ${uf.ini} (${nomeCurto(uf.por)})` : 'nenhuma lavagem registrada',
    recalque: lig.length ? lig.map((x) => `${x.bomba.split(' ')[0]} ligada há ${U.durTxt(U.minEntre(x.ligou, U.agoraISO()))}`).join(' • ') : 'motobombas desligadas',
  };
}

/* ---------- 1c · início do turno (quadros 1c aprovados) ---------- */
const ITENS_TURNO = [
  'Conferir e preparar os tanques de produtos químicos nas concentrações usuais de funcionamento',
  'Conferir a dosagem de sulfato de alumínio em uso', 'Conferir a dosagem de flúor em uso',
  'Conferir o funcionamento do sistema dosador de cloro gás', 'Conferir o funcionamento dos filtros',
  'Fazer todos os registros operacionais e de controle de qualidade',
  'Comunicar à chefia o que faltar para a operação da ETA (produtos químicos, reagentes, materiais de limpeza, peças)',
  'Manter a ETA limpa e organizada: superfícies limpas, bancadas livres e itens pessoais guardados no armário',
  'Varrer a ETA no fim do turno e entregá-la limpa e organizada',
];
function rotHoraDia(x) { const d = x.slice(0, 10); const hj = U.hoje(); return `${x.slice(11, 16)}${d === hj ? '' : d === U.addDias(hj, 1) ? ' (amanhã)' : d === U.addDias(hj, -1) ? ' (ontem)' : ` (${U.fmtDM(d)})`}`; }
function opcoesHora(base, n, sel) { const out = []; for (let i = 0; i <= n; i++) { const x = U.addHoras(base, i); out.push(`<option value="${x}"${x === sel ? ' selected' : ''}>${rotHoraDia(x)}</option>`); } return out.join(''); }
function horaCheia(iso) { const d = U.parseISO(iso); if (d.getMinutes() >= 30) d.setHours(d.getHours() + 1); d.setMinutes(0, 0, 0); return U.iso(d); }
function cartoesSituacao() {
  const agora = U.agoraISO(); const ok = ['#FFFFFF', '#DCE3EE', '#1B2A44'], av = ['#FFF8F7', '#F3B8B3', '#B42318'];
  const v = Vazao.atual(); const d = Dosagem.atual(); const r = Res.ultima(); const c = Cloro.emUso();
  const desde = (iso) => `${iso.slice(0, 10) !== U.hoje() ? U.fmtDM(iso) + ' ' : ''}${U.fmtHora(iso)}`;
  const fl = S.lista('filtros').sort((a, b) => (a.data + a.ini).localeCompare(b.data + b.ini)); const uf = fl[fl.length - 1];
  const hSem = uf ? U.minEntre(`${uf.data}T${uf.ini}:00`, agora) : null;
  const lig = S.lista('recalque').filter((x) => !x.desligou).sort((a, b) => a.ligou.localeCompare(b.ligou));
  const cd = c ? U.minEntre(c.em, agora) : 0;
  const L = [
    ['VAZÃO EM OPERAÇÃO', v ? (v.ls === 0 ? 'ETA PARADA' : `${U.fmtNum(v.ls, 2)} L/s`) : 'sem registro', v ? `${v.ls ? `${U.fmtNum(v.ls * 3.6, 1)} m³/h • ` : ''}desde ${desde(v.em)}` : '', !v || v.ls === 0 ? av : ok],
    ['SULFATO DE ALUMÍNIO', d ? `${U.fmtNum(d.mgL)} mg/L` : 'sem registro', d ? `desde ${desde(d.em)}${d.turb !== null && d.turb !== undefined ? ` • bruta ${U.fmtNum(d.turb)} uT` : ''}` : '', d ? ok : av],
    ['RESERVAÇÃO', r ? `${U.fmtNum(r.rc, 2)} m • ${U.fmtNum(r.r1, 2)} m` : 'sem registro', 'R-contato • R-1', r ? ok : av],
    ['CLORO GÁS', c ? `Cilindro ${E(c.n)}` : 'sem registro', c ? `há ${U.durTxt(cd).replace(/ \d+ min$/, '')}` : '', c && cd <= 7 * 1440 ? ok : av],
    ['FILTROS', uf ? (hSem >= 20 * 60 ? `⚠ ${hSem < 72 * 60 ? `${Math.floor(hSem / 60)} h` : `${Math.floor(hSem / 1440)} dias`} sem lavar` : `F${uf.filtro} há ${Math.floor(hSem / 60)} h`) : '⚠ sem lavagem registrada', uf ? `última: F${uf.filtro} ${U.fmtDM(uf.data)} ${uf.ini}` : '', !uf || hSem >= 20 * 60 ? av : ok],
    ['RECALQUE RIO MAIOR', lig.length ? `${lig.map((x) => x.bomba.split(' ')[0]).join(' e ')} ${lig.length > 1 ? 'ligadas' : 'ligada'}` : 'Desligadas', lig.length ? `há ${U.durTxt(U.minEntre(lig[0].ligou, agora)).replace(/ \d+ h$| \d+ min$/, '')}` : 'motobombas paradas', ok],
  ];
  return L.map(([rt, vv, dd, [f, b, cor]]) => `<div style="background:${f};border:2px solid ${b};border-radius:10px;padding:6px 10px;display:flex;flex-direction:column;gap:1px;min-width:0"><span style="font-size:11px;font-weight:700;letter-spacing:.5px;color:#4A5A73">${rt}</span><span style="font-size:17px;font-weight:800;color:${cor}">${vv}</span><span style="font-size:12px;color:#4A5A73">${dd}</span></div>`).join('');
}
function linhaTurnoAnterior(ant) {
  if (!ant) return '';
  const fim = Turno.fimEfetivo(ant); const hj = U.minEntre(ant.ini, fim) / 60; const prev = ant.fim;
  let st;
  if (!ant.entrega) st = '<b style="color:#B42318">⚠ não entregou o turno</b>';
  else {
    const p = []; if (fim < prev) p.push(`entregou às ${U.fmtHora(ant.entrega.em)}, previsto ${U.fmtHora(prev)}`);
    if (hj < 6) p.push(`turno abaixo de 6 h (${ant.just6h ? 'justificado' : 'sem justificativa'})`);
    if (ant.entrega.pend && ant.entrega.pend.length) p.push(`${ant.entrega.pend.length} ${ant.entrega.pend.length > 1 ? 'pendências' : 'pendência'} na entrega`);
    st = p.length ? `<b style="color:#B42318">⚠ ${p.join(' • ')}</b>` : `<b style="color:#1E6B3A">✓ Tudo lançado • ✓ Entrega conferida ${U.fmtHora(ant.entrega.em)}</b>`;
  }
  return `<div style="font-size:14px;border-top:1px solid #EEF2F7;padding-top:8px"><b style="color:#4A5A73;font-size:12px;letter-spacing:.5px">TURNO ANTERIOR</b> &nbsp;${(ant.turnos || []).length === 4 ? 'Jornada 24 h' : E((ant.turnos || []).join(' + '))} • ${E(nomeCurto(ant.nome))} • ${U.fmtHora(ant.ini)}–${U.fmtHora(fim)}${hj < 6 ? ` (${U.fmtNum(hj)} h)` : ''} &nbsp;${st}</div>`;
}
const SEL_T = 'width:100%;border-radius:12px;border:3px solid #003D90;padding:0 44px 0 14px;font-family:Inter,sans-serif;font-size:22px;font-weight:800;color:#1B2A44;background:#FFFFFF;appearance:none;-webkit-appearance:none';
ROTAS.turno = {
  html() {
    const nome = Sessao.atual().nome;
    const ant = Turno.todos().filter((x) => x.nome !== nome || x.entrega).pop();
    const agora = U.agoraISO();
    const fimAnt = ant ? Turno.fimEfetivo(ant) : null;
    const ini0 = fimAnt && U.minEntre(fimAnt, agora) < 12 * 60 && U.minEntre(fimAnt, agora) > -60 ? fimAnt : horaCheia(agora);
    App.t1c = { turnos: [Hora.TURNOS[Hora.turnoDaHora(U.parseISO(ini0).getHours() + 1)]], ini: ini0, fim: U.addHoras(ini0, 8), ciente: false, lacuna: null };
    const baseIni = U.addHoras(horaCheia(agora), -12);
    const h2 = (t) => `<h2 style="margin:0;font-size:14px;font-weight:700;letter-spacing:.8px;color:#003D90">${t}</h2>`;
    return kTela(kCabLogo(`${E(nome)} • ${dataLonga()}`).replace('>ETA 1 – Urussanga<', '>Início do turno<'),
      `<main data-form id="tmain" style="flex:1;padding:14px 24px;display:flex;flex-direction:column;gap:10px">
    <section style="background:#FFFFFF;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:8px">
      ${h2('SITUAÇÃO DA ETA AGORA')}
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${cartoesSituacao()}</div>
      ${linhaTurnoAnterior(ant)}
    </section>
    <div id="tlacuna"></div>
    <section style="background:#FFFFFF;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:8px">
      ${h2('TURNO <span style="font-size:12px;letter-spacing:0;color:#B42318">* obrigatório</span> <span style="font-size:12px;letter-spacing:0;color:#4A5A73">– pode marcar mais de um</span>')}
      <div id="tbts" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px">${Hora.TURNOS.map((t) => `<button type="button" class="t-bt" data-acao="tturno" data-t="${t}" aria-pressed="false" style="min-height:58px;border-radius:12px;font-family:Inter,sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer"><span style="font-size:18px;font-weight:800">${t}</span></button>`).join('')}</div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
        <label style="${KS.lab};font-size:13px">Início (hora cheia) <span style="color:#B42318">*</span><span style="position:relative;display:block"><select id="tini" class="t-sel" aria-label="Início (hora cheia)" style="height:52px;${SEL_T}">${opcoesHora(baseIni, 24, ini0)}</select>${kCaret(22, 14)}</span></label>
        <label style="${KS.lab};font-size:13px">Término previsto (hora cheia) <span style="color:#B42318">*</span><span style="position:relative;display:block"><select id="tfim" class="t-sel" aria-label="Término previsto (hora cheia)" style="height:52px;${SEL_T}"></select>${kCaret(22, 14)}</span></label>
      </div>
      <div id="thoras"></div>
      <div id="tresumo" style="font-size:14px;color:#1B2A44"></div>
    </section>
    <div id="tavisos"></div>
    <section id="cxciente" role="alert" style="background:#FFF8E6;border:3px solid #E0A100;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:6px">
      <h2 class="cz-cor" style="margin:0;font-size:14px;font-weight:800;letter-spacing:.8px;color:#7A4B00">NO SEU TURNO <span style="font-size:12px;letter-spacing:0">rotina operacional</span></h2>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:82px;gap:6px">${ITENS_TURNO.map((t, i) => `<div style="display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.7);border-radius:8px;padding:6px 8px;min-height:52px;box-sizing:border-box;font-size:13px;font-weight:600;line-height:1.25"><span class="cz-num" style="flex:none;width:20px;height:20px;border-radius:50%;background:#7A4B00;color:#FFFFFF;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center">${i + 1}</span><span>${E(t)}</span></div>`).join('')}</div>
      <button type="button" id="btciente" data-acao="ciente" aria-pressed="false" style="margin-top:4px;height:52px;border-radius:12px;border:3px solid #E0A100;background:#FFFFFF;color:#7A4B00;font-family:Inter,sans-serif;font-size:17px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer"><span style="width:26px;height:26px;border-radius:8px;border:2px solid #E0A100;background:#FFFFFF;color:#FFFFFF;display:flex;align-items:center;justify-content:center"></span>Ciente da rotina do turno <span style="font-size:13px;color:#B42318">* obrigatório</span></button>
    </section>
  </main>`,
      `<footer style="background:#FFFFFF;border-top:1px solid #DCE3EE;padding:12px 24px;display:flex;gap:12px;position:sticky;bottom:0"><button type="button" data-acao="voltar" data-para="#/login" style="${KS.btVoltar};height:58px">Voltar</button><button type="button" data-acao="salvar" style="${KS.btPri};height:58px">Assumir o turno</button></footer>`);
  },
  depois() {
    const pintarTurnos = () => $$('#tbts button').forEach((x) => { const on = App.t1c.turnos.includes(x.dataset.t); x.setAttribute('aria-pressed', String(on)); x.style.border = `2px solid ${on ? '#003D90' : '#C9D6E8'}`; x.style.background = on ? '#003D90' : '#FFFFFF'; x.style.color = on ? '#FFFFFF' : '#1B2A44'; });
    App.t1cPintar = pintarTurnos;
    const atualizar = () => {
      const t = App.t1c; t.ini = $('#tini').value;
      const selFim = $('#tfim').value || U.addHoras(t.ini, 8);
      $('#tfim').innerHTML = opcoesHora(U.addHoras(t.ini, 1), 23, selFim > t.ini ? selFim : U.addHoras(t.ini, 8));
      t.fim = $('#tfim').value;
      const ini = t.lac && t.lacunaOp === 'incluir' ? t.lac.de : t.ini;
      const tt = { ini, fim: t.fim }; const hs = Turno.slots(tt); const nQ = Turno.slotsQual(tt); const pr = Turno.processos(tt); const hj = Turno.horasJornada(tt);
      const lac = Turno.lacuna(t.ini); t.lac = lac;
      if (!t.turnosManual) { t.turnos = pr.length ? Hora.TURNOS.filter((_, k) => pr.some((p) => p.t === k)) : [Hora.TURNOS[Hora.turnoDaHora(U.parseISO(ini).getHours() + 1)]]; pintarTurnos(); }
      const cmp = !!lac || hj < 6; // com aviso na tela, os blocos ficam mais baixos para caber sem rolagem
      $('#tmain').style.padding = cmp ? '8px 24px' : '14px 24px'; $('#tmain').style.gap = cmp ? '7px' : '10px';
      $$('.t-bt').forEach((x) => (x.style.minHeight = cmp ? '48px' : '58px')); $$('.t-sel').forEach((x) => (x.style.height = cmp ? '42px' : '52px'));
      const cols = hs.length <= 8 ? 8 : 12;
      $('#thoras').innerHTML = `<div style="display:grid;grid-template-columns:150px repeat(${cols},minmax(0,1fr));gap:5px;align-items:center"><span style="font-size:12px;font-weight:800;letter-spacing:.5px;color:#003D90;grid-row:span ${Math.ceil(hs.length / cols) || 1}">VOCÊ FICA RESPONSÁVEL POR<br><span style="font-weight:600;color:#4A5A73">${U.fmtHora(ini)} às ${U.fmtHora(t.fim)}</span></span>${hs.map((x) => `<span style="height:${cmp ? 28 : 34}px;border-radius:8px;border:2px solid #003D90;background:#F2F7FF;color:#003D90;font-size:14px;font-weight:800;display:flex;align-items:center;justify-content:center">${U.pad(x.h)}</span>`).join('')}</div>`;
      $('#tresumo').innerHTML = `<b style="color:#003D90">${hs.length}</b> reservações (hora a hora) • <b style="color:#003D90">${nQ.length}</b> leituras de qualidade 2 em 2 h${nQ.length && nQ.length <= 6 ? ` (${nQ.map((x) => U.pad(x.h)).join(', ')})` : ''} • <b style="color:#003D90">${pr.length}</b> processo e análises${pr.length ? ` (${pr.map((p) => Hora.TURNOS[p.t]).join(', ')})` : ''}`;
      if (lac) {
        const sl = lac.horas.map((x) => Hora.slotDe(x)); const sr = sl.filter((x) => !Res.get(x.dia, x.h)).map((x) => U.pad(x.h)); const sq = sl.filter((x) => x.h % 2 === 1 && !Q2.get(x.dia, x.h)).map((x) => U.pad(x.h));
        const e = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}` : l[0]);
        const falta = [sr.length ? `reservação ${e(sr)}` : '', sq.length ? `qualidade ${e(sq)}` : ''].filter(Boolean).join(', ');
        const bt = (v, txt, on, cor) => `<button type="button" data-acao="lacuna" data-v="${v}" aria-pressed="${on}" style="height:40px;border-radius:10px;border:2px solid ${on ? cor : '#C9D6E8'};background:${on ? cor : '#FFFFFF'};color:${on ? '#FFFFFF' : '#1B2A44'};font-family:Inter,sans-serif;font-size:15px;font-weight:800;cursor:pointer">${txt}</button>`;
        $('#tlacuna').innerHTML = `<section role="alert" style="background:#FDE8E7;border:3px solid #B42318;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:8px"><span style="font-size:15px;font-weight:800;color:#8A1C13">⚠ HORAS SEM RESPONSÁVEL: ${U.fmtHora(lac.de)} às ${U.fmtHora(lac.ate)}${falta ? ` <span style="font-weight:600;font-size:13px">• sem lançamento: ${falta}</span>` : ''}</span>
          <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${bt('incluir', `Incluir no meu turno (início ${U.fmtHora(lac.de)})`, t.lacunaOp === 'incluir', '#003D90')}${bt('nao', 'Não incluir – registra inconformidade', t.lacunaOp === 'nao', '#B42318')}</div></section>`;
      } else $('#tlacuna').innerHTML = '';
      const jt = $('#tjust'); if (jt) t.just = jt.value;
      $('#tavisos').innerHTML = hj < 6 ? `<section role="alert" style="background:#FFF8E6;border:3px solid #E0A100;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:6px"><span style="font-size:15px;font-weight:800;color:#7A4B00">⚠ TURNO DE ${U.fmtNum(hj)} h – ABAIXO DE 6 h (inconformidade) <span style="font-size:12px;color:#B42318">* justificativa obrigatória</span></span><textarea id="tjust" rows="1" aria-label="Justificativa do turno abaixo de 6 horas" placeholder="Escreva o motivo (mínimo 15 caracteres)" style="border-radius:10px;border:2px solid #E0A100;padding:8px 12px;font-family:Inter,sans-serif;font-size:16px;color:#1B2A44;resize:none">${E(t.just || '')}</textarea></section>` : '';
    };
    App.t1cAtualizar = atualizar;
    $('#tini').onchange = () => { App.t1c.lacunaOp = null; atualizar(); };
    $('#tfim').onchange = () => { App.t1c.fim = $('#tfim').value; atualizar(); };
    pintarTurnos(); atualizar();
    App.salvarAtual = salvarTurno;
  },
};
async function salvarTurno() {
  const t = App.t1c; const nome = Sessao.atual().nome;
  const j = $('#tjust'); if (j) t.just = j.value.trim();
  if (!t.turnos.length) return avisar('Marque o turno (pode marcar mais de um).');
  if (!t.ciente) { $('#cxciente').scrollIntoView({ behavior: 'smooth' }); return avisar('Toque em "Ciente da rotina do turno" para assumir o turno.'); }
  if (Turno.horasJornada(t) < 6 && (!t.just || t.just.length < 15)) return avisar('Turno abaixo de 6 h: escreva a justificativa (mínimo 15 caracteres).');
  if (t.lac && !t.lacunaOp) return avisar('Há horas sem responsável antes do seu início: escolha "Incluir no meu turno" ou "Não incluir".');
  let ini = t.ini;
  if (t.lac && t.lacunaOp === 'incluir') ini = t.lac.de;
  const reg = { id: U.uid(), nome, turnos: t.turnos, ini, fim: t.fim, assumido: U.agoraISO(), ciencia: { em: U.agoraISO() }, just6h: Turno.horasJornada(t) < 6 ? t.just : null, lacuna: t.lac ? { de: t.lac.de, ate: t.lac.ate, horas: t.lac.horas.length, ant: t.lac.ant.nome, op: t.lacunaOp } : null };
  await S.salvar('turnos', reg); await S.setKV('turnoAtual', reg.id);
  await S.registrar('turno', nome, `assumiu ${t.turnos.join(' + ')} ${U.fmtHora(ini)} → ${U.fmtHora(t.fim)}${reg.just6h ? ' • abaixo de 6 h: ' + reg.just6h : ''}${reg.lacuna ? ` • lacuna ${U.fmtHora(reg.lacuna.de)}–${U.fmtHora(reg.lacuna.ate)}: ${reg.lacuna.op === 'incluir' ? 'incluída no turno' : 'NÃO incluída (inconformidade)'}` : ''}`);
  await S.registrar('ciencia', nome, 'ciente da rotina do turno');
  toast('Turno assumido.'); ir('#/painel');
}

/* ---------- 2 · painel do turno (quadro 2 aprovado) ---------- */
const MENU = [
  ['#/processo', '⚗️', 'Processo e análises', 'bruta, coagulada, decantada'], ['#/qualidade2h', '🧪', 'Qualidade 2 em 2 h', 'filtrada e tratada'], ['#/reservacao', '📈', 'Reservação / Vazão', 'níveis • troca de vazão'],
  ['#/qualidade', '💧', 'Qualidade da água', 'ETAs 1 a 10'], ['#/produtos', '🧴', 'Produtos químicos', 'consumo • dosagem • cloro gás'], ['#/filtros', '🫧', 'Lavagem de filtros', 'lavagem e retrolavagem'],
  ['#/floculador', '🌀', 'Floculador / Decantador', 'descarga e lavagem'], ['#/recalque', '⚙️', 'Recalque Rio Maior', 'ligar / desligar'], ['#/horas', '⏱️', 'Horas adicionais', 'HE e noturno'],
];
const COR = { pend: ['#B42318', '#FFFFFF'], ok: ['#E3F1E8', '#14512B'], agora: ['#003D90', '#FFFFFF'], fut: ['#EEF2F7', '#5C6B82'], atr: ['#E9DDFB', '#5B21B6'], vaz: ['transparent', 'transparent'] };
const ESC = '2px solid #F28C00', SEMB = '2px solid transparent';
function celula(est, txt, href, rot, meu, extra = '') {
  const [f, c] = COR[est];
  return `<a ${href ? `href="${href}"` : ''} aria-label="${E(rot)}" style="${extra}height:40px;box-sizing:border-box;border-radius:5px;background:${f};color:${c};border:${est === 'vaz' ? SEMB : meu ? ESC : SEMB};opacity:${est === 'vaz' || meu ? 1 : 0.45};font-size:12px;font-weight:${extra ? 800 : 700};text-decoration:none;display:flex;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden">${txt}</a>`;
}
// hora "cheia" em vigor agora (arredonda para baixo) e o dia fixo da ETA a que ela pertence
function slotAgora() { const d = U.agora(); d.setMinutes(0, 0, 0); return Hora.slotDe(U.iso(d)); }
const dmSe = (iso, dia) => (iso.slice(0, 10) !== dia ? ` (${U.fmtDM(iso)})` : '');
function jornadaTxt(t, dia) {
  const fim = Turno.fimEfetivo(t); const dIni = Hora.slotDe(U.addHoras(t.ini, 1)).dia;
  return `${U.fmtHora(t.ini)}${dIni !== dia ? ` (${U.fmtDM(t.ini)})` : ''} → ${U.fmtHora(fim)}${Hora.slotDe(fim).dia !== dia ? ` (${U.fmtDM(fim)})` : ''}`;
}
function turnoTxt(t) { return t.turnos.length === 4 ? 'Jornada 24 h' : t.turnos.length > 2 ? `${t.turnos.length} turnos` : `Turno ${E(t.turnos.join(' + '))}`; }
function chipTurno(t) { return t.turnos.length === 4 ? `4 TURNOS • ${U.fmtNum(Turno.horasJornada(t))} h` : t.turnos.join(' + ').toUpperCase(); }
function listaHoras(arr, nome) {
  const porDia = {}; for (const x of arr) (porDia[x.dia] = porDia[x.dia] || []).push(Hora.rotulo(x.h));
  return Object.entries(porDia).map(([d, hs]) => `${d !== slotAgora().dia ? `Dia ${U.fmtDM(d)}: ${nome.toLowerCase()}` : nome} ${hs.join(', ')} ${hs.length > 1 ? 'pendentes' : 'pendente'} (seu turno).`);
}
function coliformesPend() {
  const out = [];
  for (const r of S.lista('qual')) for (const c of ['s_col', 's_ecoli', 'r_col', 'r_ecoli']) if (r[c + 'Inc'] && (r[c] === undefined || r[c] === null)) out.push({ eta: r.n, dia: r.dia, prazo: U.addHoras(r[c + 'Inc'], 48) });
  for (const r of S.lista('diaria')) for (const c of ['col', 'ecoli']) if (r[c + 'Inc'] && (r[c] === undefined || r[c] === null)) out.push({ eta: 1, dia: r.dia, prazo: U.addHoras(r[c + 'Inc'], 48) });
  const un = new Map(); for (const x of out) { const k = `${x.eta}|${x.dia}`; if (!un.has(k) || un.get(k).prazo > x.prazo) un.set(k, x); }
  return [...un.values()].sort((a, b) => a.prazo.localeCompare(b.prazo));
}
function linhaSit(n, a, b, cor, href) {
  return `<a href="${href}" style="display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid #EEF2F7;text-decoration:none;color:#1B2A44;font-size:14px"><b style="width:150px;flex:none;color:#003D90;font-size:13px;letter-spacing:.4px">${n}</b><span style="flex:1"><b style="color:${cor}">${a}</b> ${b}</span><span style="color:#003D90">›</span></a>`;
}
function situacaoLinhas() {
  const agora = U.agoraISO(); const hoje = U.hoje();
  const c = Cloro.emUso(); const dias = c ? U.minEntre(c.em, agora) / 1440 : null;
  const cloro = c ? linhaSit('CLORO GÁS', `Cilindro ${E(c.n)}`, `• há ${U.durTxt(U.minEntre(c.em, agora))} • instalado ${U.fmtDM(c.em)} ${U.fmtHora(c.em)} por ${E(nomeCurto(c.por))}`, dias > 7 ? '#B42318' : dias >= 5 ? '#B45309' : '#14512B', '#/produtos')
    : linhaSit('CLORO GÁS', 'Nenhum cilindro registrado', '', '#B42318', '#/produtos');
  const fl = S.lista('filtros').sort((a, b) => (a.data + a.ini).localeCompare(b.data + b.ini)); const fh = fl.filter((x) => x.data === hoje); const ul = fl[fl.length - 1];
  const filtros = fh.length ? linhaSit('FILTROS', `Hoje: ${fh.map((x) => `F${x.filtro} ${x.ini}`).join(', ')}`, `• ${E(nomeCurto(fh[fh.length - 1].por))}`, '#14512B', '#/filtros')
    : linhaSit('FILTROS', 'Hoje: nenhuma lavagem', ul ? `• última F${ul.filtro} ${U.fmtDM(ul.data)} ${ul.ini} • ${E(nomeCurto(ul.por))}` : '', '#B42318', '#/filtros');
  const lig = S.lista('recalque').filter((x) => !x.desligou).sort((a, b) => a.ligou.localeCompare(b.ligou));
  const mb = (n) => n.split(' ')[0]; const desl = CFG.bombas.map((b) => mb(b.nome)).filter((n) => !lig.some((x) => mb(x.bomba) === n));
  const juntar = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}` : l[0] || '');
  const rec = lig.length ? linhaSit('RECALQUE', `${juntar(lig.map((x) => mb(x.bomba)))} ${lig.length > 1 ? 'ligadas' : 'ligada'}`, `há ${U.durTxt(U.minEntre(lig[0].ligou, agora))}${desl.length ? ` • ${juntar(desl)} ${desl.length > 1 ? 'desligadas' : 'desligada'}` : ''}`, '#14512B', '#/recalque')
    : linhaSit('RECALQUE', 'Motobombas desligadas', '', '#4A5A73', '#/recalque');
  return cloro + filtros + rec.replace('border-bottom:1px solid #EEF2F7;', '');
}
function cartaoAgora(href, rot, tit, est, txt) {
  const c = { ok: ['#9CCBAE', '#1E6B3A'], amb: ['#E0A100', '#7A4B00'], verm: ['#F3B8B3', '#B42318'] }[est];
  return `<a href="${href}" style="text-decoration:none;color:#1B2A44;background:#FFFFFF;border-radius:12px;padding:10px 14px;display:flex;flex-direction:column;gap:2px;border:2px solid ${c[0]}"><span style="font-size:12px;font-weight:700;letter-spacing:.6px;color:${c[1]}">${rot}</span><span style="font-size:20px;font-weight:800">${tit}</span><span style="font-size:14px;color:${c[1]}">${txt}</span></a>`;
}
const tile = (rot, val, un, sub, st, corRot = '#003D90', corVal = '', corSub = '#4A5A73', extra = '') => `<div style="${st};border-radius:12px;padding:8px 12px;display:flex;flex-direction:column;min-width:0"><span style="font-size:11px;font-weight:700;letter-spacing:.5px;color:${corRot};white-space:nowrap">${rot}</span><span style="font-size:24px;font-weight:800;${corVal ? `color:${corVal}` : ''}">${val}${un ? ` <span style="font-size:13px">${un}</span>` : ''}</span><span style="font-size:12px;color:${corSub}">${sub}</span>${extra}</div>`;
ROTAS.painel = {
  html() {
    const s = Sessao.atual(); const t = Turno.doServidor(s.nome); const agora = U.agoraISO();
    const sa = slotAgora(); const dia = sa.dia;
    const meuSet = new Set(Turno.slots(t).map((x) => `${x.dia}|${x.h}`));
    const desde = (iso) => `${iso.slice(0, 10) !== U.hoje() ? U.fmtDM(iso) + ' ' : ''}${U.fmtHora(iso)}`;
    // quadro do dia fixo: reservação 01–24, qualidade nas horas ímpares, processo por turno de controle
    const res = [], qual = [];
    for (let h = 1; h <= 24; h++) {
      const meu = meuSet.has(`${dia}|${h}`); const ch = Hora.chegou(dia, h); const passou = ch ? U.minEntre(Hora.ISO(dia, h), agora) : -1;
      const est = Res.get(dia, h) ? 'ok' : !ch ? 'fut' : passou <= 30 ? 'agora' : 'pend';
      res.push(celula(est, U.pad(h), ch ? `#/reservacao/${dia}/${h}` : '', `Reservação ${Hora.rotulo(h)}`, meu));
      if (h % 2 === 1) {
        const q = Q2.get(dia, h);
        const e2 = q ? (U.minEntre(Hora.ISO(dia, h), q.em) > 30 ? 'atr' : 'ok') : !ch ? 'fut' : passou <= 30 ? 'agora' : 'pend';
        qual.push(celula(e2, U.pad(h), ch ? `#/qualidade2h/${dia}/${h}` : '', `Qualidade ${Hora.rotulo(h)}`, meu));
      } else qual.push(celula('vaz', '', '', '', false));
    }
    const meusProc = new Set(Turno.processos(t).map((p) => `${p.dia}|${p.t}`)); const procPend = [];
    const proc = Hora.TURNOS.map((nm, k) => {
      const p = Proc.get(dia, k); const j = Hora.janelaTurno(dia, k); const meu = meusProc.has(`${dia}|${k}`); const ch = agora > j.ini;
      let est, txt;
      if (p) { est = 'ok'; txt = meu ? `${nm} ✓ lançado ${U.fmtHora(p.em)}` : `${nm} ✓ ${E(nomeCurto(p.por))}`; }
      else if (!ch) { est = 'fut'; txt = nm; }
      else if (agora <= j.fim) { est = 'agora'; txt = meu ? `${nm} • lançar ›` : nm; }
      else { est = 'pend'; txt = meu ? `${nm} • pendente ›` : nm; if (meu) procPend.push(nm); }
      return celula(est, txt, ch ? `#/processo/${dia}/${k}` : '', `Processo ${nm}`, meu, 'grid-column:span 6;');
    }).join('');
    // alertas (caixa vermelha, como no quadro)
    const alertas = [];
    const pr = Res.pendentes(t).filter((x) => U.minEntre(Hora.ISO(x.dia, x.h), agora) > 30);
    const pq = Q2.pendentes(t).filter((x) => U.minEntre(Hora.ISO(x.dia, x.h), agora) > 30);
    if (pr.length) listaHoras(pr, 'Reservação').forEach((txt) => alertas.push({ txt, link: `#/reservacao/${pr[0].dia}/${pr[0].h}` }));
    if (pq.length) listaHoras(pq, 'Qualidade 2 em 2 h').forEach((txt) => alertas.push({ txt, link: `#/qualidade2h/${pq[0].dia}/${pq[0].h}` }));
    for (const nm of procPend) alertas.push({ txt: `Processo e análises – ${nm} pendente (seu turno).`, link: `#/processo/${dia}/${Hora.TURNOS.indexOf(nm)}` });
    const col = coliformesPend();
    if (col.length) alertas.push({ txt: `Coliformes: ${col.length} ${col.length > 1 ? 'resultados' : 'resultado'} para lançar (${[...new Set(col.map((x) => `ETA ${x.eta}`))].join(col.length > 2 ? ', ' : ' e ')}, até ${U.fmtDM(col[0].prazo)}).`, link: `#/qualidade/${col[0].eta}/${col[0].dia}` });
    const v = Vazao.atual(); const d = Dosagem.atual(); const conferir = Dosagem.precisaConferir() && v;
    const caixaAlerta = conferir || alertas.length ? `<section role="alert" class="pc-full" style="background:#FDE8E7;border:2px solid #F3B8B3;border-radius:12px;padding:8px 12px;display:flex;flex-direction:column;gap:6px">
      ${conferir ? `<div style="display:flex;align-items:center;gap:10px;background:#FFF1D6;border-radius:8px;padding:6px 10px"><span style="flex:1;color:#7A4B00;font-size:15px;font-weight:700">⚠ Vazão mudou às ${U.fmtHora(v.em)}${v.em.slice(0, 10) !== U.hoje() ? ` de ${U.fmtDM(v.em)}` : ''} (${v.ant === null || v.ant === undefined ? '—' : U.fmtNum(v.ant, 2)} → ${U.fmtNum(v.ls, 2)}). Confira a dosagem de sulfato.</span>
        <button type="button" data-acao="dosmantida" style="height:40px;padding:0 12px;border-radius:10px;border:2px solid #1E6B3A;background:#FFFFFF;color:#14512B;font-family:Inter,sans-serif;font-size:14px;font-weight:800;white-space:nowrap;cursor:pointer">✓ Mantida${d ? ` ${U.fmtNum(d.mgL)} mg/L` : ''}</button></div>` : ''}
      ${alertas.map((a) => `<a href="${a.link}" style="display:flex;align-items:center;gap:8px;color:#8A1C13;font-size:15px;font-weight:700;text-decoration:none;padding:2px 4px"><span>⚠</span><span style="flex:1">${a.txt}</span><span style="font-size:13px">abrir ›</span></a>`).join('')}
    </section>` : '';
    const r = Res.ultima(); const rh = r ? `${r.dia !== U.hoje() ? U.fmtDM(r.dia) + ' ' : ''}${Hora.rotulo(r.h)}` : '';
    const tiles = `<section class="pc-full" style="display:grid;grid-template-columns:1.15fr 1fr .85fr .85fr 1.3fr;gap:8px">
      <a href="#/reservacao" style="text-decoration:none;color:#FFFFFF;background:${v && v.ls === 0 ? '#B42318' : '#003D90'};border-radius:12px;padding:8px 12px;display:flex;flex-direction:column;min-width:0"><span style="font-size:11px;font-weight:700;letter-spacing:.5px;color:#BFDDFF">VAZÃO</span><span style="font-size:24px;font-weight:800">${v ? U.fmtNum(v.ls, 2) : '—'} <span style="font-size:13px">L/s</span></span><span style="font-size:12px;color:#BFDDFF">${v ? `${v.ls === 0 ? 'parada ' : ''}desde ${desde(v.em)}` : 'sem registro'}</span></a>
      ${tile('PRODUÇÃO', v && v.ls ? U.fmtNum(v.ls * 3.6, 1) : '—', '', 'm³/h', 'background:#FFFFFF;border:2px solid #003D90', '#003D90', '#003D90')}
      ${tile('RD-1', r ? U.fmtNum(r.r1, 2) : '—', 'm', rh, 'background:#FFFFFF;border:2px solid #DCE3EE')}
      ${tile('RD-2', r ? U.fmtNum(r.r1 + CFG.difR2, 2) : '—', 'm', rh, 'background:#FFFFFF;border:2px solid #DCE3EE')}
      <a href="#/produtos" style="text-decoration:none;color:#1B2A44;background:#FFFFFF;border:2px solid #E0A100;border-radius:12px;padding:8px 12px;display:flex;flex-direction:column;min-width:0"><span style="font-size:11px;font-weight:700;letter-spacing:.5px;color:#7A4B00;white-space:nowrap">SULFATO DE ALUMÍNIO</span><span style="font-size:24px;font-weight:800">${d ? U.fmtNum(d.mgL) : '—'} <span style="font-size:13px">mg/L</span></span><span style="font-size:12px;color:#4A5A73">${d ? (d.turb !== null && d.turb !== undefined ? `bruta ${U.fmtNum(d.turb)} uT na troca` : `desde ${desde(d.em)}`) : 'sem registro'}</span><span style="font-size:12px;font-weight:700;color:#003D90">Alterar dosagem ›</span></a>
    </section>`;
    const menu = `<div class="pc-esconde" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${MENU.map(([h, ic, n, sb]) => `<a href="${h}" style="min-height:74px;box-sizing:border-box;border-radius:12px;background:#FFFFFF;border:2px solid #DCE3EE;color:#1B2A44;text-decoration:none;padding:8px 12px;display:flex;align-items:center;gap:10px"><span style="font-size:26px">${ic}</span><span style="display:flex;flex-direction:column;gap:2px"><span style="font-size:16px;font-weight:800;line-height:1.15">${n}</span><span style="font-size:12px;color:#4A5A73">${sb}</span></span></a>`).join('')}</div>`;
    // cartões AGORA
    const hq = sa.h % 2 === 1 ? sa.h : sa.h - 1; const qa = Q2.get(dia, hq); const mq = U.minEntre(Hora.ISO(dia, hq), agora);
    const cq = qa ? cartaoAgora(`#/qualidade2h/${dia}/${hq}`, 'AGORA • QUALIDADE 2 EM 2 h', `Leitura das ${Hora.rotulo(hq)}`, 'ok', `✓ Lançada às ${U.fmtHora(qa.em)} por ${E(nomeCurto(qa.por))} • próxima ${U.pad((hq + 2) % 24)}:00`)
      : cartaoAgora(`#/qualidade2h/${dia}/${hq}`, 'AGORA • QUALIDADE 2 EM 2 h', `Leitura das ${Hora.rotulo(hq)}`, mq <= 30 ? 'amb' : 'verm', mq <= 30 ? `Pendente • no horário até ${U.pad(hq % 24)}:30` : 'Pendente • lançar agora');
    const ra = Res.get(dia, sa.h); const mr = U.minEntre(Hora.ISO(dia, sa.h), agora);
    const cr = ra ? cartaoAgora(`#/reservacao/${dia}/${sa.h}`, 'AGORA • RESERVAÇÃO', `Hora ${Hora.rotulo(sa.h)}`, 'ok', `✓ Lançada às ${U.fmtHora(ra.em)} por ${E(nomeCurto(ra.por))}`)
      : cartaoAgora(`#/reservacao/${dia}/${sa.h}`, 'AGORA • RESERVAÇÃO', `Hora ${Hora.rotulo(sa.h)}`, mr <= 30 ? 'amb' : 'verm', mr <= 30 ? `Pendente • no horário até ${U.pad(sa.h % 24)}:30` : 'Pendente • lançar agora');
    const lb = (x) => `<span style="font-size:12px;font-weight:700;color:#4A5A73">${x}</span>`;
    const faixa = `<section class="pc-full" style="background:#FFFFFF;border:2px solid #003D90;border-radius:12px;padding:8px 12px;display:flex;align-items:center;gap:12px">
      <span style="background:#003D90;color:#FFFFFF;border-radius:8px;padding:6px 10px;font-size:14px;font-weight:800;white-space:nowrap">${E(chipTurno(t))}</span>
      <span style="flex:1;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b>${E(s.nome)}</b> • ${U.fmtHora(t.ini)} → ${U.fmtHora(Turno.fimEfetivo(t))}${Turno.horasJornada(t) >= 16 ? ` (${U.fmtDM(Turno.fimEfetivo(t))})` : ''}</span>
      <button type="button" data-acao="estender" style="height:40px;padding:0 12px;border-radius:10px;border:2px solid #C9D6E8;background:#FFFFFF;color:#003D90;font-family:Inter,sans-serif;font-size:14px;font-weight:700;display:flex;align-items:center;cursor:pointer">Estender</button>
      <a href="#/entrega" style="height:40px;padding:0 12px;border-radius:10px;background:#003D90;color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;display:flex;align-items:center;white-space:nowrap">Entregar o turno</a>
    </section>`;
    const legenda = `<div style="display:flex;flex-wrap:wrap;gap:14px;font-size:13px;color:#4A5A73"><span><b style="color:#1E6B3A">■</b> lançada</span><span><b style="color:#003D90">■</b> lançar agora</span><span><b style="color:#B42318">■</b> pendente</span><span><b style="color:#8798B0">■</b> ainda não chegou</span><span><b style="color:#8B5CF6">■</b> qualidade com atraso</span><span><b style="color:#F28C00">▢</b> escala (minhas horas)</span><span style="opacity:.5"><b style="color:#8798B0">■</b> fora da minha jornada</span></div>`;
    if (PC) {
      const lbP = (x) => `<span style="font-size:15px;font-weight:800;color:#1B2A44">${x}</span>`;
      const meuTurno = `<section class="pc-full pc-mt" style="background:#FFFFFF;border:2px solid #003D90;border-radius:14px;padding:12px 18px;display:flex;flex-direction:column;gap:8px">
      <div style="display:flex;align-items:center;gap:8px"><span style="flex:1;font-size:16px;font-weight:800;letter-spacing:.6px;color:#003D90">MEU TURNO – DIA ${U.fmtDM(dia)} • jornada ${jornadaTxt(t, dia)}</span><span style="font-size:14px;font-weight:800;color:#C2410C">▢ escala = minhas horas</span></div>
      <div style="display:grid;grid-template-columns:120px repeat(24,minmax(0,1fr));gap:5px 4px;align-items:center">${lbP('Reservação')}${res.join('')}${lbP('Qualidade')}${qual.join('')}${lbP('Processo')}${proc}</div>
      ${legenda.replace('font-size:13px', 'font-size:14px')}
    </section>`;
      const graficos = `<a href="#/reservacao" style="text-decoration:none;color:#1B2A44;background:#FFFFFF;border-radius:14px;padding:10px 16px;display:flex;flex-direction:column;gap:2px;min-width:0">
      <div style="display:flex;align-items:baseline;gap:14px"><span style="flex:1;font-size:13px;font-weight:800;letter-spacing:.6px;color:#003D90">RESERVATÓRIOS DE DISTRIBUIÇÃO – DIA ${U.fmtDM(dia)}</span><span style="font-size:13px"><b style="color:#003D90">━</b> RD-1 (m)</span><span style="font-size:13px"><b style="color:#7A4B00">━</b> RD-2 (m)</span><span style="font-size:13px;font-weight:700;color:#003D90">Reservação ›</span></div>
      ${graficoRes(dia)}
      <span style="font-size:13px;font-weight:800;letter-spacing:.6px;color:#003D90;margin-top:2px">VAZÃO (L/s)</span>
      ${graficoVazao(dia)}
    </a>`;
      const lado = `<div style="display:flex;flex-direction:column;gap:12px;min-width:0">
      <section style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${cq}${cr}</section>
      <section style="background:#FFFFFF;border-radius:12px;padding:8px 14px;display:flex;flex-direction:column">${situacaoLinhas()}</section>
    </div>`;
      return kTela(kCab('Painel do turno', `${dataLonga()} • ${E(s.nome)}`, { voltar: '' }),
        kMain(`${faixa}${caixaAlerta}${tiles}${meuTurno}<div class="pc-full" style="display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:12px;align-items:start">${graficos}${lado}</div>`, '14px 24px', 12), kCred());
    }
    return kTela(PC ? kCab('Painel do turno', `${dataLonga()} • ${E(s.nome)}`, { voltar: '' }) : kCabLogo(dataLonga(), `<button type="button" data-acao="sair" style="height:44px;padding:0 16px;border-radius:10px;border:0;background:#1A55A8;color:#FFFFFF;font-family:Inter,sans-serif;font-size:15px;font-weight:700;display:flex;align-items:center;cursor:pointer">Sair</button>`),
      kMain(`<section class="pc-full" style="background:#FFFFFF;border:2px solid #003D90;border-radius:12px;padding:8px 12px;display:flex;align-items:center;gap:12px">
      <span style="background:#003D90;color:#FFFFFF;border-radius:8px;padding:6px 10px;font-size:14px;font-weight:800;white-space:nowrap">${E(chipTurno(t))}</span>
      <span style="flex:1;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b>${E(s.nome)}</b> • ${U.fmtHora(t.ini)} → ${U.fmtHora(Turno.fimEfetivo(t))}${Turno.horasJornada(t) >= 16 ? ` (${U.fmtDM(Turno.fimEfetivo(t))})` : ''}</span>
      <button type="button" data-acao="estender" style="height:40px;padding:0 12px;border-radius:10px;border:2px solid #C9D6E8;background:#FFFFFF;color:#003D90;font-family:Inter,sans-serif;font-size:14px;font-weight:700;display:flex;align-items:center;cursor:pointer">Estender</button>
      <a href="#/entrega" style="height:40px;padding:0 12px;border-radius:10px;background:#003D90;color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;display:flex;align-items:center;white-space:nowrap">Entregar o turno</a>
    </section>
    ${caixaAlerta}${tiles}${menu}
    <a href="#/tabela/sulfato" class="pc-esconde" style="height:52px;border-radius:12px;background:#FFFFFF;border:2px solid #003D90;color:#003D90;font-size:16px;font-weight:800;text-decoration:none;display:flex;align-items:center;justify-content:center;gap:10px">📋 Tabelas de consulta – vazões, sulfato e flúor</a>
    <section style="background:#FFFFFF;border-radius:12px;padding:8px 14px;display:flex;flex-direction:column">${situacaoLinhas()}</section>
    <section style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${cq}${cr}</section>
    <section style="background:#FFFFFF;border-radius:12px;padding:10px 14px;display:flex;flex-direction:column;gap:6px">
      <div style="display:flex;align-items:center;gap:8px"><span style="flex:1;font-size:12px;font-weight:800;letter-spacing:.6px;color:#003D90">MEU TURNO – DIA ${U.fmtDM(dia)} • jornada ${jornadaTxt(t, dia)}</span><span style="font-size:13px;font-weight:800;color:#C2410C">▢ escala = minhas horas</span></div>
      <div style="display:grid;grid-template-columns:74px repeat(24,minmax(0,1fr));gap:3px 2px;align-items:center">${lb('Reservação')}${res.join('')}${lb('Qualidade')}${qual.join('')}${lb('Processo')}${proc}</div>
      <div style="display:flex;flex-wrap:wrap;gap:14px;font-size:13px;color:#4A5A73"><span><b style="color:#1E6B3A">■</b> lançada</span><span><b style="color:#003D90">■</b> lançar agora</span><span><b style="color:#B42318">■</b> pendente</span><span><b style="color:#8798B0">■</b> ainda não chegou</span><span><b style="color:#8B5CF6">■</b> qualidade com atraso</span><span><b style="color:#F28C00">▢</b> escala (minhas horas)</span><span style="opacity:.5"><b style="color:#8798B0">■</b> fora da minha jornada</span></div>
    </section>`, '14px 24px', 12), kCred());
  },
};

/* ---------- 4 · reservação / vazão (quadro 4 aprovado) ---------- */
const GX = (t) => 44 + (t / 24) * 686; // t em horas desde 00:00 do dia fixo (00 → 24)
function eixoHoras(yTxt) { let s = ''; for (let h = 0; h <= 24; h += 2) s += `<text x="${GX(h).toFixed(1)}" y="${yTxt}" text-anchor="middle" font-size="12" fill="#5C6B82">${U.pad(h)}</text>`; return s; }
function faixaFutura(dia, y0, alt) {
  const ag = U.agoraISO(); const ini = `${dia}T00:00:00`; const t = Math.max(0, Math.min(24, U.minEntre(ini, ag) / 60));
  return t < 24 ? `<rect x="${GX(t).toFixed(1)}" y="${y0}" width="${(730 - GX(t)).toFixed(1)}" height="${alt}" fill="#F3F6FA"/>` : '';
}
function grade(vals, y, yTxt) { return vals.map((v) => `<line x1="44" x2="730" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="#E6ECF4" stroke-width="1"/><text x="36" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" font-size="12" fill="#5C6B82">${U.fmtNum(v, yTxt)}</text>`).join(''); }
function graficoRes(dia) {
  const pts = []; for (let h = 1; h <= 24; h++) { const r = Res.get(dia, h); if (r && r.r1 !== null && r.r1 !== undefined) pts.push([h, r.r1, r.r1 + CFG.difR2]); }
  const vs = pts.flatMap((p) => [p[1], p[2]]); let lo = Math.min(2, ...vs.map((v) => Math.floor(v))), hi = Math.max(4, ...vs.map((v) => Math.ceil(v)));
  if ((hi - lo) % 2) hi += 1; const y = (v) => 90 - ((v - lo) / (hi - lo)) * 82;
  const linha = (i, cor) => (pts.length ? `<polyline points="${pts.map((p) => `${GX(p[0]).toFixed(1)},${y(p[i]).toFixed(1)}`).join(' ')}" fill="none" stroke="${cor}" stroke-width="2.5"/>${pts.map((p) => `<circle cx="${GX(p[0]).toFixed(1)}" cy="${y(p[i]).toFixed(1)}" r="3" fill="${cor}"/>`).join('')}` : '');
  return `<svg viewBox="0 0 744 112" width="100%" role="img" aria-label="Nível de RD-1 e RD-2 no dia, hora a hora" style="display:block">${grade([lo, (lo + hi) / 2, hi], y, 1)}${eixoHoras(106)}${faixaFutura(dia, 8, 82)}${linha(2, '#7A4B00')}${linha(1, '#003D90')}</svg>`;
}
function graficoVazao(dia) {
  const ini = `${dia}T00:00:00`; const fimDia = `${U.addDias(dia, 1)}T00:00:00`; const ag = U.agoraISO(); const ate = ag < fimDia ? ag : fimDia;
  const tt = (iso) => Math.max(0, Math.min(24, U.minEntre(ini, iso) / 60));
  const serie = []; const v0 = Vazao.emVigor(ini); if (v0) serie.push([0, v0.ls]);
  for (const e of Vazao.eventos()) if (e.em > ini && e.em <= ate) serie.push([tt(e.em), e.ls]);
  const tf = tt(ate);
  const vs = serie.map((p) => p[1]); let lo = Math.min(30, ...vs.map((v) => Math.floor(v / 15) * 15)), hi = Math.max(60, ...vs.map((v) => Math.ceil(v / 15) * 15));
  if (((hi - lo) / 15) % 2) hi += 15; const y = (v) => 74 - ((v - lo) / (hi - lo)) * 64;
  let pl = '', rot = '';
  if (serie.length && tf > 0) {
    const p = []; serie.forEach(([t, v], i) => { if (i) p.push([t, serie[i - 1][1]]); p.push([t, v]); }); p.push([tf, serie[serie.length - 1][1]]);
    pl = `<polyline points="${p.map(([t, v]) => `${GX(t).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="${'#003D90'}" stroke-width="3"/>`;
    let ultX = -99; serie.forEach(([t, v]) => { const x = GX(t) + (t === 0 ? 14 : 6); if (x - ultX < 46) return; ultX = x; rot += `<text x="${x.toFixed(1)}" y="${(y(v) - 5).toFixed(1)}" font-size="12" font-weight="700" fill="${v === 0 ? '#B42318' : '#003D90'}">${v === 0 ? 'parada' : U.fmtNum(v, 2)}</text>`; });
  }
  return `<svg viewBox="0 0 744 96" width="100%" role="img" aria-label="Vazão no dia, hora a hora" style="display:block">${grade([lo, (lo + hi) / 2, hi], y, 0)}${eixoHoras(90)}${faixaFutura(dia, 10, 64)}${pl}${rot}</svg>`;
}
function rotuloSalvarRes() { const b = $('#btsalvar'); if (b) b.textContent = `Salvar hora ${Hora.rotulo(App.res.h)}${!$('#altvaz').hidden && App.res.novaVaz !== null ? ' e troca de vazão' : ''}`; }
function corBtVaz(q, sel) { return sel ? ['2px solid #003D90', '#003D90', '#FFFFFF'] : q === 0 ? ['2px solid #F3B8B3', '#FFFFFF', '#B42318'] : ['2px solid #C9D6E8', '#FFFFFF', '#1B2A44']; }
function estiloBtVaz(q, sel) { return sel ? 'border:2px solid #003D90;background:#003D90;color:#FFFFFF' : q === 0 ? 'border:2px solid #F3B8B3;background:#FFFFFF;color:#B42318' : 'border:2px solid #C9D6E8;background:#FFFFFF;color:#1B2A44'; }
ROTAS.reservacao = {
  html(dia, h) {
    const t = Turno.doServidor(Sessao.atual().nome); const sa = slotAgora();
    dia = dia || sa.dia; h = Number(h) || sa.h;
    if (!Hora.chegou(dia, h)) { dia = sa.dia; h = sa.h; }
    App.res = { dia, h, novaVaz: null };
    const r = Res.get(dia, h) || {};
    const pend = Res.pendentes(t);
    // seletor: só horas que já chegaram no dia em vigor, mais as pendentes do turno
    const ops = []; for (let k = 1; k <= 24; k++) if (Hora.chegou(sa.dia, k)) ops.push({ dia: sa.dia, h: k });
    for (const p of pend) if (!ops.find((o) => o.dia === p.dia && o.h === p.h)) ops.unshift(p);
    if (!ops.find((o) => o.dia === dia && o.h === h)) ops.unshift({ dia, h });
    const v = Vazao.atual(); const desde = (iso) => `${iso.slice(0, 10) !== U.hoje() ? U.fmtDM(iso) + ' ' : ''}${U.fmtHora(iso)}`;
    const sel = `<span style="position:relative;display:block"><select id="hsel" aria-label="Hora da reservação" style="height:42px;border-radius:10px;border:0;padding:0 36px 0 12px;font-family:Inter,sans-serif;font-size:20px;font-weight:800;color:#003D90;background:#FFFFFF;appearance:none;-webkit-appearance:none">${ops.map((o) => `<option value="${o.dia}|${o.h}"${o.dia === dia && o.h === h ? ' selected' : ''}>${Hora.rotulo(o.h)}${o.dia !== sa.dia ? ` (${U.fmtDM(o.dia)})` : ''}${o.dia === dia && o.h === h ? '' : Res.get(o.dia, o.h) ? '  ✓' : pend.find((p) => p.dia === o.dia && p.h === o.h) ? '  • pendente' : ''}</option>`).join('')}</select>${kCaret(20, 11, 10).replace('stroke-width="2.6"', 'stroke-width="2.8"')}</span>`;
    const chip = pend.length ? kChipPend(`${pend.length} ${pend.length > 1 ? 'pendentes' : 'pendente'}: ${pend.slice(0, 2).map((p) => Hora.rotulo(p.h)).join(', ')}${pend.length > 2 ? '…' : ''}`) : '';
    const r1 = r.r1 !== undefined && r.r1 !== null ? U.fmtNum(r.r1 + CFG.difR2, 2) : '';
    return kTela(kCab(`<span style="white-space:nowrap">Reservação – hora</span>${sel}${chip}`, `${dataLonga(U.parseData(dia))} • ${turnoTxt(t)} • ${E(Sessao.atual().nome)}`),
      `<main data-form style="flex:1;padding:12px 28px;display:flex;flex-direction:column;gap:8px">
    <section style="background:#FFFFFF;border-radius:14px;padding:12px 16px;display:flex;flex-direction:column;gap:12px">
      ${kH2('NÍVEL DOS RESERVATÓRIOS (m)', kObrig('* obrigatório hora a hora'))}
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">
        <label style="${KS.lab6}">R – contato${kInp('rc', r.rc)}</label>
        <label style="${KS.lab6}">RD – 1${kInp('r1', r.r1)}</label>
        <div style="${KS.lab6}">RD – 2 (automático)<output id="rd2" style="${KS.out}">${r1 || '&nbsp;'}</output></div>
      </div>
      ${r.em ? `<span style="font-size:13px;color:#4A5A73">Lançado por ${E(r.por)} às ${U.fmtHora(r.em)} (${U.fmtDM(r.em)})</span>` : ''}
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:10px 16px;display:flex;flex-direction:column;gap:4px">
      <div style="display:flex;justify-content:space-between;align-items:baseline">${kH2('RESERVATÓRIOS DE DISTRIBUIÇÃO')}<span style="font-size:13px;display:flex;gap:14px"><span><b style="color:#003D90">━</b> RD-1 (m)</span><span><b style="color:#7A4B00">━</b> RD-2 (m)</span></span></div>
      ${graficoRes(dia)}
      <span style="font-size:13px;font-weight:700;color:#003D90;margin-top:4px">VAZÃO (L/s)</span>
      ${graficoVazao(dia)}
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:12px 16px;display:flex;flex-direction:column;gap:12px">
      ${kH2('VAZÃO')}
      <div style="display:flex;align-items:center;gap:14px;background:#EAF2FF;border-radius:12px;padding:12px 14px">
        <div style="flex:1;display:flex;flex-direction:column;gap:2px"><span style="font-size:13px;color:#0B3570">${v ? `em operação desde ${desde(v.em)} • segue automática hora a hora` : 'nenhuma vazão registrada'}</span>
          <span style="font-size:26px;font-weight:800;color:${v && v.ls === 0 ? '#B42318' : '#003D90'}">${v ? (v.ls === 0 ? 'ETA PARADA' : `${U.fmtNum(v.ls, 2)} L/s <span style="font-size:18px;color:#0B3570">• ${U.fmtNum(v.ls * 3.6, 1)} m³/h</span>`) : '—'}</span></div>
        <button type="button" id="btaltvaz" data-acao="altvaz" aria-pressed="false" style="height:56px;padding:0 16px;border-radius:12px;border:2px solid #003D90;background:#FFFFFF;color:#003D90;font-family:Inter,sans-serif;font-size:16px;font-weight:800;cursor:pointer">Alterar vazão</button>
      </div>
      <div id="altvaz" hidden style="border:2px solid #003D90;border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:8px">
        <span style="font-size:13px;font-weight:800;letter-spacing:.6px;color:#003D90">NOVA VAZÃO (L/s)</span>
        <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px">${[0, ...CFG.vazoes].map((q) => `<button type="button" data-acao="novavaz" data-q="${q}" aria-pressed="false" style="height:46px;border-radius:10px;${estiloBtVaz(q, false)};font-family:Inter,sans-serif;font-size:18px;font-weight:800;cursor:pointer">${q === 0 ? '0 – parada' : U.fmtNum(q, 2)}</button>`).join('')}</div>
        <div style="display:grid;grid-template-columns:190px minmax(0,1fr);gap:12px;align-items:end">
          <label style="${KS.lab}"><span>Hora exata da troca <span style="${KS.ob}">*</span></span><input type="time" id="vhora" value="${U.agoraHM()}" style="height:50px;border-radius:10px;border:2px solid #003D90;padding:0 12px;font-family:Inter,sans-serif;font-size:21px;font-weight:700;color:#1B2A44;background:#FFFFFF"></label>
          <label style="${KS.lab}"><span>Motivo da troca de vazão <span style="${KS.ob}">*</span></span>${kSelect('vmot', `<option value="">— escolha o motivo —</option>${CFG.motivos.map((m) => `<option>${E(m)}</option>`).join('')}`)}</label>
        </div>
        <div id="vprev" hidden style="background:#E3F1E8;color:#14512B;border-radius:10px;padding:7px 12px;font-size:14px"></div>
      </div>
    </section>
    <label style="${KS.lab6}">Observações<textarea id="robs" rows="1" style="${KS.txa}">${E(r.obs || '')}</textarea></label>
    <div style="${KS.aviso}">Registro automático: <b>${E(Sessao.atual().nome)}</b> • hora real <b id="horareal">${U.agora().toTimeString().slice(0, 8)}</b> • leitura ${Hora.rotulo(h)}${dia !== sa.dia ? ` de ${U.fmtDM(dia)}` : ''}</div>
  </main>`, kRod('#/painel', kBtPri(`Salvar hora ${Hora.rotulo(h)}`, 'salvar', 'btsalvar')));
  },
  depois() {
    $('#hsel').onchange = (e) => { const [d, h] = e.target.value.split('|'); ir(`#/reservacao/${d}/${h}`); };
    $('[data-campo="r1"]').oninput = (e) => { const v = U.num(e.target.value); $('#rd2').innerHTML = v === null || isNaN(v) ? '&nbsp;' : U.fmtNum(v + CFG.difR2, 2); };
    const prev = () => {
      const q = App.res.novaVaz; const hm = $('#vhora').value; const v = Vazao.atual(); rotuloSalvarRes(); if (q === null || !hm) { $('#vprev').hidden = true; return; }
      $('#vprev').hidden = false;
      $('#vprev').innerHTML = `Troca <b>${v ? U.fmtNum(v.ls, 2) : '—'} → ${q === 0 ? '0 (parada)' : U.fmtNum(q, 2) + ' L/s'}</b>${q ? ` (${U.fmtNum(q * 3.6, 1)} m³/h)` : ''} às ${hm} • segue automática até nova troca.`;
    };
    $('#vhora').oninput = prev; App.resPrev = prev;
    clearInterval(App.relRes); App.relRes = setInterval(() => { const x = $('#horareal'); if (x) x.textContent = U.agora().toTimeString().slice(0, 8); else clearInterval(App.relRes); }, 1000);
    App.salvarAtual = salvarReservacao;
  },
};
async function salvarReservacao() {
  const { dia, h } = App.res; const nome = Sessao.atual().nome; const erros = [];
  const rc = lerCampo('rc', 'R – contato', 0, 100000, false), r1 = lerCampo('r1', 'R – 1', 0, 100000, false);
  for (const x of [rc, r1]) if (x.erro) erros.push(x.erro);
  const alterando = !$('#altvaz').hidden && App.res.novaVaz !== null;
  let ev = null;
  if (alterando) {
    const hm = $('#vhora').value; const mot = $('#vmot').value;
    if (!hm) erros.push('Hora exata da troca: obrigatória'); if (!mot) erros.push('Motivo da troca de vazão: obrigatório');
    if (hm) {
      let em = `${U.hoje()}T${hm}:00`; if (em > U.agoraISO()) em = `${U.addDias(U.hoje(), -1)}T${hm}:00`;
      const ult = Vazao.eventos().pop();
      if (ult && em <= ult.em) erros.push(`Hora da troca deve ser depois da última troca (${U.fmtDM(ult.em)} ${U.fmtHora(ult.em)}).`);
      ev = { id: U.uid(), em, ls: App.res.novaVaz, motivo: mot, por: nome, registrado: U.agoraISO(), ant: ult ? ult.ls : null };
    }
  }
  if ((rc.v === null || r1.v === null) && !alterando && !$('#robs').value.trim()) erros.push('Lance o R – contato e o R – 1.');
  if (erros.length) return avisar(erros.join('\n'));
  if (rc.v !== null || r1.v !== null || $('#robs').value.trim()) {
    const ant = Res.get(dia, h);
    const reg = { id: Res.id(dia, h), dia, h, rc: rc.v, r1: r1.v, obs: $('#robs').value.trim(), por: ant ? ant.por : nome, em: ant ? ant.em : U.agoraISO() };
    if (ant && (ant.rc !== reg.rc || ant.r1 !== reg.r1)) { reg.corr = (ant.corr || []).concat([{ em: U.agoraISO(), por: nome, de: `${ant.rc}/${ant.r1}`, para: `${reg.rc}/${reg.r1}` }]); await S.registrar('correcao', nome, `reservação ${U.fmtDM(dia)} ${Hora.rotulo(h)}: ${U.fmtNum(ant.rc)}/${U.fmtNum(ant.r1)} → ${U.fmtNum(reg.rc)}/${U.fmtNum(reg.r1)}`); }
    else if (!ant) await S.registrar('lancamento', nome, `reservação ${U.fmtDM(dia)} ${Hora.rotulo(h)}`, { ref: Hora.ISO(dia, h) });
    await S.salvar('res', reg);
  }
  if (ev) { await S.salvar('vazao', ev); await S.registrar('vazao', nome, `troca de vazão ${ev.ant === null ? '—' : U.fmtNum(ev.ant, 2)} → ${U.fmtNum(ev.ls, 2)} L/s às ${U.fmtHora(ev.em)} (${U.fmtDM(ev.em)}) • ${ev.motivo}`); }
  toast(ev ? 'Hora e troca de vazão salvas.' : 'Hora salva.'); ir('#/painel');
}

async function vencerColiformesSeguro() { try { if (typeof vencerColiformes === 'function') await vencerColiformes(); } catch (e) { /* segue */ } }

/* ---------- eventos ---------- */
document.addEventListener('click', async (ev) => {
  App.ultimoUso = Date.now();
  const b = ev.target.closest('[data-acao]'); if (!b) return;
  const a = b.dataset.acao;
  if (a === 'tecla') return teclaPin(b.dataset.t);
  if (a === 'selnome') return ir(`#/pin/${encodeURIComponent(b.dataset.n)}`);
  if (a === 'voltar') {
    ev.preventDefault();
    if (App.sujo && App.salvarAtual) { const r = await perguntar('Sair sem gravar?', [{ t: 'Gravar', v: 'g', cls: 'pri' }, { t: 'Sair sem gravar', v: 's', cls: 'leve' }]); if (r === 'g') { await App.salvarAtual(); return; } }
    return ir(b.dataset.para);
  }
  if (a === 'salvar' && App.salvarAtual) { b.disabled = true; try { await App.salvarAtual(); } finally { b.disabled = false; } return; }
  if (a === 'sair') { await Sessao.sair(); return ir('#/login'); }
  if (a === 'tturno') { const t = App.t1c; const n = b.dataset.t; t.turnos = t.turnos.includes(n) ? t.turnos.filter((x) => x !== n) : Hora.TURNOS.filter((x) => x === n || t.turnos.includes(x)); t.turnosManual = true; App.t1cPintar(); return; }
  if (a === 'lacuna') { App.t1c.lacunaOp = b.dataset.v; App.t1cAtualizar(); return; }
  if (a === 'ciente') {
    App.t1c.ciente = true; const cx = $('#cxciente'); cx.style.background = '#E3F1E8'; cx.style.borderColor = '#1E6B3A'; $$('.cz-cor', cx).forEach((x) => (x.style.color = '#14512B')); $$('.cz-num', cx).forEach((x) => (x.style.background = '#14512B'));
    b.setAttribute('aria-pressed', 'true'); b.style.background = '#1E6B3A'; b.style.borderColor = '#1E6B3A'; b.style.color = '#FFFFFF';
    b.innerHTML = `<span style="width:26px;height:26px;border-radius:8px;border:2px solid #1E6B3A;background:#14512B;color:#FFFFFF;display:flex;align-items:center;justify-content:center">✓</span>Ciente da rotina do turno <span style="font-size:13px;color:#E3F1E8">${U.agoraHM()} • ${E(nomeCurto(Sessao.atual().nome))}</span>`; return;
  }
  if (a === 'altvaz') { const p = $('#altvaz'); p.hidden = !p.hidden; b.setAttribute('aria-pressed', String(!p.hidden)); b.style.background = p.hidden ? '#FFFFFF' : '#003D90'; b.style.color = p.hidden ? '#003D90' : '#FFFFFF'; rotuloSalvarRes(); return; }
  if (a === 'novavaz') { App.res.novaVaz = Number(b.dataset.q); $$('[data-acao="novavaz"]').forEach((x) => { const q = Number(x.dataset.q); x.setAttribute('aria-pressed', String(x === b)); const [bd, bg, c] = corBtVaz(q, x === b); x.style.border = bd; x.style.background = bg; x.style.color = c; }); App.sujo = true; App.resPrev(); return; }
  if (a === 'dosmantida') { const d = Dosagem.atual(); await S.salvar('dosagem', { id: U.uid(), em: U.agoraISO(), tipo: 'mantida', mgL: d ? d.mgL : null, turb: null, por: Sessao.atual().nome }); await S.registrar('dosagem', Sessao.atual().nome, `dosagem de sulfato mantida após troca de vazão (${d ? U.fmtNum(d.mgL) : '—'} mg/L)`); toast('Dosagem mantida – registrado.'); return render(); }
  if (a === 'estender') {
    const t = Turno.atual(); const op = []; for (let i = 1; i <= 12; i++) op.push(U.addHoras(t.fim, i));
    const r = await perguntar(`Estender o término previsto (hoje ${U.fmtHora(t.fim)}) para:`, [...op.slice(0, 6).map((x) => ({ t: U.fmtHora(x), v: x, cls: 'leve' })), { t: 'Voltar', v: null, cls: 'leve' }]);
    if (r) { await S.registrar('turno', t.nome, `estendeu o término ${U.fmtHora(t.fim)} → ${U.fmtHora(r)}`); t.fim = r; await S.salvar('turnos', t); toast('Término estendido.'); render(); }
    return;
  }
});
document.addEventListener('keydown', (ev) => {
  App.ultimoUso = Date.now();
  if (rota().nome !== 'pin' || ev.target.closest('input,textarea,select') || ev.ctrlKey || ev.altKey || ev.metaKey) return;
  if (/^[0-9]$/.test(ev.key)) { ev.preventDefault(); teclaPin(ev.key); }
  else if (ev.key === 'Backspace') { ev.preventDefault(); teclaPin('x'); }
});
document.addEventListener('input', (ev) => { App.ultimoUso = Date.now(); if (ev.target.closest('[data-form]')) App.sujo = true; });
document.addEventListener('change', (ev) => { if (ev.target.closest('[data-form]')) App.sujo = true; });
window.addEventListener('hashchange', render);
// sem uso por 10 min: volta para a tela de entrada (o turno continua assumido)
setInterval(async () => { if (Sessao.atual() && Date.now() - App.ultimoUso > Sessao.OCIOSO_MIN * 60000) { await Sessao.sair(`sem uso por ${Sessao.OCIOSO_MIN} min`); App.ultimoUso = Date.now(); ir('#/login'); } }, 30000);

(async () => {
  try { await S.carregar(); } catch (e) { document.body.innerHTML = `<div style="padding:30px;font-size:20px">Não foi possível abrir os dados do aparelho: ${E(e.message)}</div>`; return; }
  if (window.DEMO_SEED) await window.DEMO_SEED();
  await vencerColiformesSeguro();
  if ('serviceWorker' in navigator && location.protocol !== 'file:' && !window.MODO_DEMO) navigator.serviceWorker.register('sw.js').catch(() => {});
  render();
})();
