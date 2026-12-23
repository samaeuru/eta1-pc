/* SAMAE Urussanga – ETA 1 • kit visual: reproduz os quadros aprovados (mesmos estilos, cores e medidas) */
'use strict';

const CHEFIA_NOME = 'Bruno Zanoni Coelho';
const KC = { azul: '#003D90', azul2: '#1A55A8', texto: '#1B2A44', cinza: '#4A5A73', cinza2: '#5C6B82', borda: '#C9D6E8', borda2: '#DCE3EE', fundo: '#F3F6FA', verde: '#1E6B3A', verde2: '#14512B', verm: '#B42318', amb: '#7A4B00', ambBorda: '#E0A100' };
const KS = {
  raiz: 'width:100%;min-height:100vh;box-sizing:border-box;background:#F3F6FA;font-family:Inter,system-ui,sans-serif;color:#1B2A44;display:flex;flex-direction:column',
  head: 'background:#003D90;color:#FFFFFF;padding:16px 28px;display:flex;align-items:center;gap:16px',
  tit: 'font-size:22px;font-weight:800',
  sub: 'font-size:14px;color:#BFDDFF',
  hora: 'font-size:24px;font-weight:800',
  sec: 'background:#FFFFFF;border-radius:14px;padding:14px 18px;display:flex;flex-direction:column;gap:10px',
  h2: 'margin:0;font-size:15px;font-weight:700;letter-spacing:.6px;color:#003D90',
  lab: 'display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600',
  lab6: 'display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:600',
  inp: 'height:52px;border-radius:10px;border:2px solid #C9D6E8;padding:0 12px;font-size:24px;font-weight:700;color:#1B2A44;min-width:0;width:100%;box-sizing:border-box;background:#FFFFFF',
  out: 'height:52px;border-radius:10px;background:#EEF2F7;padding:0 12px;font-size:24px;font-weight:800;color:#003D90;display:flex;align-items:center',
  sel: 'width:100%;height:50px;border-radius:12px;border:3px solid #003D90;padding:0 52px 0 14px;font-family:Inter,sans-serif;font-size:19px;font-weight:700;color:#1B2A44;background:#FFFFFF;appearance:none;-webkit-appearance:none',
  txa: 'border-radius:10px;border:2px solid #C9D6E8;padding:10px 12px;font-size:17px;color:#1B2A44;font-family:Inter,sans-serif;width:100%;box-sizing:border-box;resize:vertical',
  foot: 'padding:14px 28px 22px;background:#FFFFFF;border-top:1px solid #DCE3EE;display:flex;gap:14px;position:sticky;bottom:0',
  btVoltar: 'flex:1;height:62px;border-radius:12px;border:2px solid #C9D6E8;background:#FFFFFF;color:#1B2A44;font-family:Inter,sans-serif;font-size:18px;font-weight:700;text-decoration:none;display:flex;align-items:center;justify-content:center;cursor:pointer',
  btPri: 'flex:2;height:62px;border-radius:12px;border:0;background:#003D90;color:#FFFFFF;font-family:Inter,sans-serif;font-size:20px;font-weight:800;text-decoration:none;display:flex;align-items:center;justify-content:center;cursor:pointer',
  btSec: 'height:52px;border-radius:10px;background:#FFFFFF;color:#003D90;border:2px solid #003D90;font-family:Inter,sans-serif;font-size:17px;font-weight:800;text-decoration:none;display:flex;align-items:center;justify-content:center;padding:0 14px;cursor:pointer',
  ob: 'color:#B42318;font-size:12px',
  aviso: 'background:#EAF2FF;border-radius:12px;padding:10px 16px;font-size:14px;color:#0B3570',
};
const K_SETA = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5"><path d="M15 5l-7 7 7 7"></path></svg>';
const kCaret = (sz = 26, top = 12, right = 16) => `<svg aria-hidden="true" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="#003D90" stroke-width="2.6" style="position:absolute;right:${right}px;top:${top}px;pointer-events:none"><path d="M6 9l6 6 6-6"></path></svg>`;

function kTela(cab, corpo, rod = '') { const t = `<div style="${KS.raiz}">${cab}${corpo}${rod}</div>`; return PC ? kShellPC(t) : t; }

/* ---------- versão para PC (monitor 1920 × 1080): barra lateral fixa + telas em duas colunas ---------- */
const PC = !!window.MODO_PC;
if (PC) document.documentElement.classList.add('pc');
const APAR = PC ? 'computador' : 'tablet';
function kShellPC(tela) {
  const s = Sessao.atual(); const r = rota().nome; const lab = s && Equipe.ehLab(s.nome); const t = s && Turno.doServidor(s.nome);
  const adm = r === 'admin' && adminOk();
  if (!adm && (!s || (!t && !lab) || ['', 'login', 'pin', 'esqueci', 'adminsenha', 'adminrec', 'turno'].includes(r))) return `<div class="pc-solo">${tela}</div>`;
  const atual = location.hash.split('/').slice(0, 3).join('/');
  const item = (href, ic, nome, on) => `<a href="${href}" style="display:flex;align-items:center;gap:12px;height:46px;padding:0 14px;border-radius:10px;text-decoration:none;font-size:15px;font-weight:700;${on ? 'background:#FFFFFF;color:#003D90' : 'color:#FFFFFF'}"><span style="font-size:21px;width:26px;text-align:center">${ic}</span><span>${nome}</span></a>`;
  let nav;
  if (adm) nav = [item('#/admin', '🔒', 'Administração', atual === '#/admin'), ...ADM.map(([k, n]) => item(`#/admin/${k}`, '›', n, location.hash.startsWith(`#/admin/${k}`)))].join('');
  else if (lab) nav = [item('#/qualidade', '💧', 'Qualidade da água', r === 'qualidade'), item('#/tabela/sulfato', '📋', 'Tabelas de consulta', r === 'tabela')].join('');
  else nav = [item('#/painel', '🏠', 'Painel do turno', r === 'painel'), ...MENU.map(([h, ic, n]) => item(h, ic, n, r === h.slice(2))), item('#/tabela/sulfato', '📋', 'Tabelas de consulta', r === 'tabela'), item('#/entrega', '✅', 'Entregar o turno', r === 'entrega')].join('');
  const quem = s ? `<div style="background:rgba(255,255,255,.1);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:4px"><span style="font-size:15px;font-weight:800">${E(adm ? CHEFIA_NOME : s.nome)}</span><span style="font-size:13px;color:#BFDDFF">${adm ? 'Administração' : lab ? 'Laboratório' : `${E(chipTurno(t))} • ${U.fmtHora(t.ini)} → ${U.fmtFim(Turno.fimEfetivo(t))}`}</span></div>` : '';
  return `<div class="pc-shell"><aside class="pc-side" style="background:#003D90;color:#FFFFFF;padding:18px 16px;display:flex;flex-direction:column;gap:14px;overflow:auto">
    <div style="display:flex;align-items:center;gap:12px"><span style="background:#FFFFFF;border-radius:10px;padding:6px 8px;display:flex"><img src="img/logo.png" alt="SAMAE Urussanga" style="height:38px;display:block"></span><span style="display:flex;flex-direction:column"><b style="font-size:19px">ETA 1</b><span style="font-size:13px;color:#BFDDFF">Urussanga</span></span></div>
    <div style="display:flex;flex-direction:column"><span class="pc-relogio" style="font-size:40px;font-weight:800;letter-spacing:-1px">${U.agoraHM()}</span><span style="font-size:14px;color:#BFDDFF">${dataLonga()}</span></div>
    ${quem}
    <nav style="display:flex;flex-direction:column;gap:2px">${nav}</nav>
    <div style="flex:1"></div>
    ${adm ? `<button type="button" data-acao="saiadm" style="height:48px;border-radius:10px;border:0;background:#1A55A8;color:#FFFFFF;font-family:Inter,sans-serif;font-size:15px;font-weight:800;cursor:pointer">Sair da administração</button>` : `<a href="#/adminsenha" style="height:42px;border-radius:10px;border:2px solid #5F8FD6;color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;display:flex;align-items:center;justify-content:center">🔒 Administração</a><button type="button" data-acao="sair" style="height:48px;border-radius:10px;border:0;background:#1A55A8;color:#FFFFFF;font-family:Inter,sans-serif;font-size:15px;font-weight:800;cursor:pointer">Sair</button>`}
    <span style="font-size:11px;color:#9DBBE6;text-align:center">© 2026 SAMAE Urussanga • Desenvolvido por Bruno Zanoni Coelho<br><b style="color:#FFFFFF;font-weight:700">${versaoTxt()}</b></span>
  </aside><div class="pc-tela">${tela}</div></div>`;
}
setInterval(() => { document.querySelectorAll('.pc-relogio').forEach((x) => (x.textContent = U.agoraHM())); }, 15000);
function kMain(html, pad = '16px 28px', gap = 12) { return `<main style="flex:1;padding:${pad};display:flex;flex-direction:column;gap:${gap}px">${html}</main>`; }
// cabeçalho das telas internas: seta de voltar, título (pode levar seletor/chip), linha de baixo e hora
function kCab(tit, sub, { voltar = '#/painel', hora = true, dir = '' } = {}) {
  return `<header style="${KS.head}">
    ${voltar ? `<a href="${voltar}" data-acao="voltar" data-para="${voltar}" aria-label="Voltar" style="width:46px;height:46px;border-radius:12px;background:#1A55A8;display:flex;align-items:center;justify-content:center;flex:none">${K_SETA}</a>` : ''}
    <div style="flex:1;display:flex;flex-direction:column;gap:2px;min-width:0"><div style="display:flex;align-items:center;gap:10px;${KS.tit}">${tit}</div><div style="${KS.sub};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${sub}</div></div>
    ${dir}${hora ? `<div style="${KS.hora}">${U.agoraHM()}</div>` : ''}</header>`;
}
// cabeçalho com a logo (entrada e painel)
function kCabLogo(sub, dir = '') {
  return `<header style="${KS.head}"><span style="background:#FFFFFF;border-radius:10px;padding:6px 10px;display:flex;align-items:center;flex:none"><img src="img/logo.png" alt="SAMAE Urussanga – Água é a fonte da vida" style="height:40px;width:auto;display:block"></span>
    <div style="flex:1;display:flex;flex-direction:column;gap:2px"><div style="${KS.tit}">ETA 1 – Urussanga</div><div style="${KS.sub}">${sub}</div></div>
    <div style="font-size:26px;font-weight:800">${U.agoraHM()}</div>${dir}</header>`;
}
function kSec(html, st = '') { return `<section style="${KS.sec};${st}">${html}</section>`; }
function kH2(txt, extra = '') { return `<h2 style="${KS.h2}">${txt}${extra}</h2>`; }
const kObrig = (t = '* obrigatório') => ` <span style="font-size:13px;letter-spacing:0;color:#B42318">${t}</span>`;
function kRod(voltar, prim = '', { rotVoltar = 'Voltar' } = {}) {
  return `<footer style="${KS.foot}"><button type="button" data-acao="voltar" data-para="${voltar}" style="${KS.btVoltar}">${rotVoltar}</button>${prim}</footer>`;
}
const kBtPri = (txt, acao = 'salvar', id = '') => `<button type="button" data-acao="${acao}"${id ? ` id="${id}"` : ''} style="${KS.btPri}">${txt}</button>`;
const kNumCampo = (v) => (v === undefined || v === null || v === '' || isNaN(v) ? '' : Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 3, useGrouping: false }));
const kInp = (campo, val, st = '') => `<input data-campo="${campo}" inputmode="decimal" autocomplete="off" value="${E(kNumCampo(val))}" style="${KS.inp};${st}">`;
// quantidades em kg (estoque): aceita ponto de milhar (1.250 = 1250)
// (16/12/2026, Bruno) números só com VÍRGULA: ao digitar (ou colar), o ponto vira vírgula na hora – o que aparece é o que é gravado.
// Contagem de estoque em kg (campos e_*): o ponto é separador de milhar e é apenas retirado (1.200 → 1200).
document.addEventListener('input', (ev) => {
  const el = ev.target; if (!el || el.tagName !== 'INPUT' || !el.dataset || !el.dataset.campo || !el.value.includes('.')) return;
  const kg = el.dataset.campo.startsWith('e_') && !['e_cheios', 'e_uso', 'e_vazios'].includes(el.dataset.campo);
  const p = el.selectionStart, antes = el.value.slice(0, p == null ? el.value.length : p);
  el.value = kg ? el.value.replace(/\./g, '') : el.value.replace(/\./g, ',');
  const np = kg ? antes.replace(/\./g, '').length : antes.length; try { el.setSelectionRange(np, np); } catch (e) { /* campo sem cursor */ }
}, true);
const kNumKg = (txt) => { const s = String(txt || '').trim(); return /^\d{1,3}(\.\d{3})+$/.test(s) ? Number(s.replace(/\./g, '')) : U.num(s); };
function kSelect(id, opcoes, st = '') { return `<span style="position:relative;display:block"><select id="${id}" style="${KS.sel};${st}">${opcoes}</select>${kCaret()}</span>`; }
const kCred = () => `<footer class="pc-esconde" style="padding:6px 24px 12px;font-size:12px;color:#5C6B82;text-align:center">© 2026 SAMAE Urussanga • Desenvolvido por Bruno Zanoni Coelho • <b style="font-weight:700;color:#4A5A73">${versaoTxt()}</b></footer>`;
// selo de pendência (vermelho) no cabeçalho
const kChipPend = (txt) => `<span style="font-size:13px;font-weight:700;background:#FDE8E7;color:#B42318;border-radius:999px;padding:4px 10px;white-space:nowrap;letter-spacing:0">${txt}</span>`;

/* cor do campo conforme a referência (vermelho fora do limite; âmbar no alerta dos filtros > 0,5 uT) */
function kEstadoRef(ref, v) { if (v === null || v === undefined || isNaN(v)) return ''; if (foraRef(ref, v)) return 'verm'; if (ref === 'turbF' && v > 0.5) return 'amb'; return ''; }
function kCorCampo(el, est) { el.style.borderColor = est === 'verm' ? '#B42318' : est === 'amb' ? '#E0A100' : '#C9D6E8'; el.style.background = est === 'verm' ? '#FDE8E7' : est === 'amb' ? '#FFF4D6' : '#FFFFFF'; }
function kInpRef(campo, val, ref, st = '') {
  const est = kEstadoRef(ref, val);
  return kInp(campo, val, `height:58px;${est === 'verm' ? 'border-color:#B42318;background:#FDE8E7;' : est === 'amb' ? 'border-color:#E0A100;background:#FFF4D6;' : ''}${st}`).replace('<input ', `<input data-ref="${ref}" `);
}
document.addEventListener('input', (ev) => { const el = ev.target; if (el.dataset && el.dataset.ref) { const v = U.num(el.value); kCorCampo(el, v === null ? '' : kEstadoRef(el.dataset.ref, v)); } });
// seletor de hora no cabeçalho (mesmo estilo da reservação)
function kSelHora(id, ops, rotulo) { return `<span style="position:relative;display:block"><select id="${id}" aria-label="${rotulo}" style="height:42px;border-radius:10px;border:0;padding:0 36px 0 12px;font-family:Inter,sans-serif;font-size:20px;font-weight:800;color:#003D90;background:#FFFFFF;appearance:none;-webkit-appearance:none">${ops}</select><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#003D90" stroke-width="2.8" style="position:absolute;right:10px;top:11px;pointer-events:none"><path d="M6 9l6 6 6-6"></path></svg></span>`; }
// quadro "Registro automático (não pode ser alterado)"
function kRegistro(itens) { return `<section aria-label="Registro automático" style="background:#EAF2FF;border-radius:14px;padding:14px 18px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 18px;font-size:15px;color:#0B3570"><div style="grid-column:1 / -1;font-size:13px;font-weight:700;letter-spacing:.6px">REGISTRO AUTOMÁTICO (não pode ser alterado)</div>${itens.map((x) => `<div>${x}</div>`).join('')}</section>`; }
const kHoraReal = () => `<b class="horareal">${U.agora().toTimeString().slice(0, 8)}</b>`;
setInterval(() => { const t = U.agora().toTimeString().slice(0, 8); document.querySelectorAll('.horareal').forEach((x) => (x.textContent = t)); }, 1000);

/* janela de correção de horário (Corrigir): devolve 'HH:MM' ou null */
function kPerguntarHora(txt, valor) {
  return new Promise((ok) => {
    const m = document.getElementById('modal');
    m.innerHTML = `<div style="position:fixed;inset:0;background:rgba(16,28,48,.55);display:flex;align-items:center;justify-content:center;z-index:50;padding:20px;font-family:Inter,sans-serif"><div style="background:#FFFFFF;border-radius:16px;padding:22px;max-width:520px;width:100%;display:flex;flex-direction:column;gap:14px">
      <div style="font-size:18px;font-weight:700;color:#1B2A44">${E(txt)}</div>
      <input type="time" id="kph" value="${valor || ''}" style="height:58px;border-radius:10px;border:3px solid #003D90;padding:0 12px;font-family:Inter,sans-serif;font-size:24px;font-weight:700;color:#1B2A44">
      <div style="display:flex;gap:10px"><button type="button" id="kpv" style="${KS.btVoltar};height:56px">Voltar</button><button type="button" id="kps" style="${KS.btPri};height:56px">Salvar correção</button></div></div></div>`;
    document.getElementById('kpv').onclick = () => { m.innerHTML = ''; ok(null); };
    document.getElementById('kps').onclick = () => { const v = document.getElementById('kph').value; m.innerHTML = ''; ok(v || null); };
  });
}
const kDurHM = (min) => (min === null || min === undefined || isNaN(min) ? '—' : min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${U.pad(min % 60)}`);
