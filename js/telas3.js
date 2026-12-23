/* SAMAE Urussanga – ETA 1 • administração (quadros aprovados): senha da administração, equipe, rastreabilidade, horas, escala, desempenho, fim do mês, cópia */
'use strict';

App.adminAte = 0;
const adminOk = () => Date.now() < App.adminAte;
const renovarAdmin = () => { App.adminAte = Date.now() + 5 * 60000; };
const SUB_ADM = '🔒 Acesso restrito • fecha sozinho após 5 min sem uso';
const admCab = (tit, voltar = '#/admin', sub = SUB_ADM) => kCab(tit, sub, { voltar });
const mesNome = (mes) => `${U.meses[Number(mes.slice(5, 7)) - 1]}/${mes.slice(0, 4)}`;
const mesesAte = (fim, n) => { const out = []; let [y, m] = fim.split('-').map(Number); for (let i = 0; i < n; i++) { out.unshift(`${y}-${U.pad(m)}`); m--; if (!m) { m = 12; y--; } } return out; };
const mesMais = (mes, k) => { let [y, m] = mes.split('-').map(Number); m += k; while (m > 12) { m -= 12; y++; } while (m < 1) { m += 12; y--; } return `${y}-${U.pad(m)}`; };
const ultimoDia = (mes) => `${mes}-${U.pad(U.diasNoMes(Number(mes.slice(0, 4)), Number(mes.slice(5, 7))))}`;
function selGrande(id, opcoes, rot, h = 56) { return `<span style="position:relative;display:block"><select id="${id}" aria-label="${rot}" style="width:100%;height:${h}px;border-radius:12px;border:3px solid #003D90;padding:0 48px 0 14px;font-family:Inter,sans-serif;font-size:20px;font-weight:800;color:#1B2A44;background:#FFFFFF;appearance:none;-webkit-appearance:none">${opcoes}</select>${kCaret(24, Math.round((h - 24) / 2), 16)}</span>`; }
function alternar(opcoes) { return `<div role="group" style="display:flex;border:2px solid #C9D6E8;border-radius:12px;overflow:hidden;height:56px">${opcoes.map(([txt, href, on]) => (on ? `<span aria-current="true" style="padding:0 18px;background:#003D90;color:#FFFFFF;font-size:16px;font-weight:800;display:flex;align-items:center">${txt}</span>` : `<a href="${href}" style="padding:0 18px;background:#FFFFFF;color:#1B2A44;font-size:16px;font-weight:700;text-decoration:none;display:flex;align-items:center">${txt}</a>`)).join('')}</div>`; }
const celT = (v, st, al = 'center', pad = '7px 4px', extra = '') => `<span style="padding:${pad};text-align:${al};border-bottom:1px solid #EEF2F7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${st}${extra}">${v}</span>`;
const T_CAB = 'background:#EAF2FF;color:#003D90;font-weight:800', T_LIN = 'background:#FFFFFF;color:#1B2A44;font-weight:600', T_SEL = 'background:#F2F7FF;color:#1B2A44;font-weight:800', T_TOT = 'background:#E3F1E8;color:#14512B;font-weight:800';
const btPdf = (txt) => `<button type="button" data-acao="imprimir" style="${KS.btPri};font-size:17px">${txt}</button>`;

/* ---------- senha da administração ---------- */
function checksSenha(v, v2) {
  const it = [[v.length === 10, `${v.length} de 10 caracteres`], [/[A-Za-z]/.test(v), 'letras'], [/\d/.test(v), 'números']];
  if (v2 !== undefined) it.push([v.length > 0 && v === v2, 'iguais']);
  if (/[^A-Za-z\d]/.test(v)) it.push([false, 'sem espaços ou símbolos']);
  return it.map(([ok, t]) => `<span style="color:${ok ? '#14512B' : '#4A5A73'}">${ok ? '✓' : '○'} ${t}</span>`).join('');
}
const INP_SENHA = 'width:100%;height:64px;box-sizing:border-box;border-radius:12px;border:3px solid #003D90;padding:0 60px 0 18px;font-family:Inter,sans-serif;font-size:26px;font-weight:800;letter-spacing:6px;color:#1B2A44;background:#FFFFFF';
const campoSenha = (id, rot) => `<label style="${KS.lab6}">${rot}<span style="position:relative;display:block"><input type="password" id="${id}" maxlength="10" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${rot}" style="${INP_SENHA}"><button type="button" data-acao="olho" data-alvo="${id}" aria-label="Mostrar senha" style="position:absolute;right:10px;top:10px;width:44px;height:44px;border-radius:10px;border:0;background:#EEF2F7;color:#003D90;font-size:20px;cursor:pointer">👁</button></span></label>`;
ROTAS.adminsenha = {
  html() {
    if (adminOk()) { setTimeout(() => ir('#/admin'), 0); return ''; }
    const criar = !Chefia.criada(); const bl = Chefia.bloqueadaAte(); const volta = Sessao.atual() && !Equipe.ehLab(Sessao.atual().nome) ? '#/painel' : '#/login';
    return kTela(kCab(criar ? 'Administração – criar a senha' : 'Administração – acesso', '🔒 Acesso restrito', { voltar: volta }),
      `<main class="pc-1col" style="flex:1;padding:60px 90px;display:flex;flex-direction:column;gap:18px">
    <section style="background:#FFFFFF;border-radius:16px;padding:28px 30px;display:flex;flex-direction:column;gap:16px">
      <h2 style="margin:0;font-size:22px;font-weight:800;color:#003D90">${criar ? 'Criar a senha da administração' : 'Senha da administração'}</h2>
      ${campoSenha('s1', '10 caracteres – letras e números')}
      ${criar ? campoSenha('s2', 'Digite de novo') : ''}
      <div id="schk" style="display:flex;gap:16px;flex-wrap:wrap;font-size:14px;font-weight:700"></div>
      ${bl ? `<div style="background:#FDE8E7;color:#8A1C13;border-radius:10px;padding:10px 12px;font-size:15px;font-weight:700">Bloqueado por 5 tentativas erradas até ${U.fmtHora(bl)}.</div>` : ''}
      <div id="smsg" hidden style="background:#FDE8E7;color:#8A1C13;border-radius:10px;padding:10px 12px;font-size:15px;font-weight:700"></div>
      <button type="button" data-acao="${criar ? 'criasenha' : 'entraadmin'}"${bl ? ' disabled' : ''} style="height:64px;border-radius:12px;border:0;background:#003D90;color:#FFFFFF;font-family:Inter,sans-serif;font-size:20px;font-weight:800;cursor:pointer;${bl ? 'opacity:.45' : ''}">${criar ? 'Criar a senha' : 'Entrar na administração'}</button>
      ${criar ? `<span style="font-size:14px;color:#4A5A73;text-align:center">Depois de criar, o app mostra um código de recuperação para guardar fora do ${APAR}.</span>` : '<a href="#/adminrec" style="font-size:15px;font-weight:700;color:#003D90;text-align:center">Esqueci a senha – usar o código de recuperação</a>'}
    </section>
    <span style="font-size:13px;color:#4A5A73;text-align:center">5 tentativas erradas bloqueiam por 15 min • toda tentativa fica registrada</span>
  </main>`, `<footer style="${KS.foot}"><button type="button" data-acao="voltar" data-para="${volta}" style="${KS.btVoltar}">Voltar</button></footer>`);
  },
  depois() {
    if (!$('#s1')) return;
    const at = () => { const a = $('#s1').value, b = $('#s2') ? $('#s2').value : undefined; $('#schk').innerHTML = checksSenha(a, b); };
    $$('#s1,#s2').forEach((x) => x.addEventListener('input', at)); at();
    $('#s1').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !Chefia.criada() === false) entrarAdmin(); });
  },
};
ROTAS.adminrec = {
  html() {
    App.recCod = Chefia.codigo(); App.recOk = false;
    const inp = 'height:58px;box-sizing:border-box;border-radius:12px;border:3px solid #003D90;padding:0 16px;font-family:Inter,sans-serif;font-size:22px;font-weight:800;letter-spacing:4px;color:#1B2A44;width:100%;background:#FFFFFF';
    const c = App.recCod;
    return kTela(kCab('Recuperar a senha da administração', '🔒 Acesso restrito', { voltar: '#/adminsenha' }),
      `<main style="flex:1;padding:40px 90px;display:flex;flex-direction:column;gap:16px">
    <section style="background:#FFFFFF;border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:14px">
      <h2 style="margin:0;font-size:18px;font-weight:800;color:#003D90">1. CÓDIGO DE RECUPERAÇÃO</h2>
      <label style="${KS.lab6}">12 caracteres – o código guardado fora do ${APAR}<input type="text" id="rcod" maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false" style="${inp}"></label>
      <span id="rchk" style="font-size:14px;font-weight:700;color:#4A5A73">○ digite o código</span>
    </section>
    <section style="background:#FFFFFF;border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:14px">
      <h2 style="margin:0;font-size:18px;font-weight:800;color:#003D90">2. NOVA SENHA DA ADMINISTRAÇÃO</h2>
      <label style="${KS.lab6}">10 caracteres – letras e números<input type="password" id="s1" maxlength="10" autocomplete="off" style="${inp}"></label>
      <label style="${KS.lab6}">Digite de novo<input type="password" id="s2" maxlength="10" autocomplete="off" style="${inp}"></label>
      <div id="schk" style="display:flex;gap:16px;flex-wrap:wrap;font-size:14px;font-weight:700"></div>
    </section>
    <section id="rnovo" style="background:#FFF8E6;border:3px solid #E0A100;border-radius:16px;padding:18px 24px;display:flex;flex-direction:column;gap:6px">
      <span style="font-size:15px;font-weight:800;color:#7A4B00">3. NOVO CÓDIGO DE RECUPERAÇÃO (o anterior deixa de valer)</span>
      <span id="rnovocod" style="font-size:30px;font-weight:800;letter-spacing:4px;color:#8798B0">••••-••••-••••</span>
      <span id="rnovotxt" style="font-size:14px;color:#7A4B00">Aparece depois de conferir o código atual.</span>
    </section>
  </main>`, kRod('#/adminsenha', `<button type="button" data-acao="recsenha" style="${KS.btPri};font-size:18px">Anotei o código – salvar nova senha</button>`));
    void c;
  },
  depois() {
    const fmt = (c) => `${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}`;
    const at = async () => {
      const v = $('#rcod').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      App.recOk = v.length === 12 && (await Chefia.conferirCodigo(v));
      $('#rchk').textContent = v.length < 12 ? '○ digite os 12 caracteres' : App.recOk ? '✓ código conferido' : '✗ código não confere';
      $('#rchk').style.color = App.recOk ? '#14512B' : v.length < 12 ? '#4A5A73' : '#B42318';
      $('#rnovocod').textContent = App.recOk ? fmt(App.recCod) : '••••-••••-••••'; $('#rnovocod').style.color = App.recOk ? '#1B2A44' : '#8798B0';
      $('#rnovotxt').textContent = App.recOk ? `Anote e guarde fora do ${APAR}. Ele aparece só agora.` : 'Aparece depois de conferir o código atual.';
    };
    const sc = () => { $('#schk').innerHTML = checksSenha($('#s1').value, $('#s2').value); };
    $('#rcod').addEventListener('input', at); $$('#s1,#s2').forEach((x) => x.addEventListener('input', sc)); sc();
  },
};
async function mostrarCodigo(cod) { await avisar(`Código de recuperação – anote e guarde FORA do ${APAR} (ex.: envelope lacrado com a direção):\n\n${cod.slice(0, 4)}-${cod.slice(4, 8)}-${cod.slice(8)}\n\nEle serve para criar uma nova senha se a atual for esquecida. Aparece só agora.`); }
async function criarSenha(modo) {
  const a = $('#s1').value, b = $('#s2').value;
  if (modo === 'rec' && !App.recOk) { await S.registrar('admin', '', 'código de recuperação NÃO conferiu'); return avisar('Código de recuperação não confere.'); }
  if (!Chefia.valida(a)) return avisar('A senha precisa ter exatamente 10 caracteres, com letras E números (sem espaços ou símbolos).');
  if (a !== b) return avisar('As duas senhas não são iguais.');
  const cod = await Chefia.definir(a, modo === 'rec' ? App.recCod : undefined); await S.setKV('chefiaBloq', null);
  await S.registrar('admin', 'Administração', modo === 'rec' ? 'senha da administração trocada com o código de recuperação' : modo === 'troca' ? 'senha da administração trocada' : 'senha da administração criada');
  if (modo !== 'rec') await mostrarCodigo(cod);
  renovarAdmin(); App.adminDesde = U.agoraISO(); ir('#/admin');
}
async function entrarAdmin() {
  if (Chefia.bloqueadaAte()) return;
  if (await Chefia.conferir($('#s1').value)) { await S.setKV('chefiaErros', 0); await S.registrar('admin', 'Administração', 'entrou na Administração'); renovarAdmin(); App.adminDesde = U.agoraISO(); return ir('#/admin'); }
  const n = (S.kv.chefiaErros || 0) + 1; await S.setKV('chefiaErros', n); await S.registrar('admin', '', `senha da administração errada (${n}ª tentativa)`);
  if (n >= 5) { await S.setKV('chefiaBloq', { ate: U.addHoras(U.agoraISO(), 0.25) }); await S.setKV('chefiaErros', 0); return render(); }
  const m = $('#smsg'); m.hidden = false; m.textContent = `Senha não confere (${n} de 5).`; $('#s1').value = ''; $('#schk').innerHTML = checksSenha('');
}

/* ---------- menu ---------- */
const IC = {
  equipe: '<circle cx="9" cy="8" r="3.5"></circle><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"></path><circle cx="17.5" cy="9" r="2.5"></circle><path d="M17 14c2.6.3 4.5 2.4 4.5 5"></path>',
  rastro: '<rect x="4" y="3" width="16" height="18" rx="2"></rect><path d="M8 8h8"></path><path d="M8 12h8"></path><path d="M8 16h5"></path>',
  horasadm: '<circle cx="12" cy="13" r="8"></circle><path d="M12 9v4l3 2"></path><path d="M9 2h6"></path>',
  escala: '<rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M3 10h18"></path><path d="M8 3v4"></path><path d="M16 3v4"></path>',
  desempenho: '<path d="M4 20V10"></path><path d="M10 20V4"></path><path d="M16 20v-7"></path><path d="M22 20H2"></path>',
  fimmes: '<path d="M12 15V3"></path><path d="M7 8l5-5 5 5"></path><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"></path>',
  relatorios: '<path d="M6 2h9l5 5v15H6z"></path><path d="M14 2v6h6"></path><path d="M9 17v-3"></path><path d="M12 17v-6"></path><path d="M15 17v-4"></path>',
  inconf: '<path d="M12 3l9 16H3z"></path><path d="M12 10v4"></path><path d="M12 17h.01"></path>',
  conting: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"></path>',
  qualcorr: '<path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z"></path><path d="M9.5 14.5l1.8 1.8 3.5-3.5"></path>',
  copia: '<path d="M5 4h11l3 3v13H5z"></path><path d="M8 4v5h7V4"></path><path d="M8 20v-6h8v6"></path>',
  trocasenha: '<rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path>',
};
// (15/12) menu da administração organizado por assunto
const ADM_GRUPOS = [['PESSOAS E ESCALA', ['equipe', 'escala', 'horasadm', 'desempenho']], ['CONTROLE E APURAÇÃO', ['rastro', 'inconf', 'conting', 'qualcorr']],
  ['RELATÓRIOS E FICHAS', ['relatorios', 'fimmes']], ['SISTEMA', ['copia', 'trocasenha']]];
const ADM = [['equipe', 'Equipe', 'servidores, posições do MENU e situação do PIN'], ['rastro', 'Rastreabilidade', 'acessos, hora real dos lançamentos e ocorrências por servidor'], ['horasadm', 'Horas adicionais', 'controle por servidor e mês • resumo consolidado'],
  ['escala', 'Horários sem operador', 'escala do mês • horas previstas sem cobertura'], ['conting', 'Liberação de contingência', 'falta de energia ou equipamento parado • lançar dias anteriores'], ['desempenho', 'Desempenho dos servidores', 'indicadores objetivos • classificação do mês e do ano'], ['fimmes', 'Fim do mês', 'conferir e exportar as fichas'],
  ['qualcorr', 'Qualidade da água – correções', 'corrigir análises das ETAs 1 a 10 de qualquer dia'], ['relatorios', 'Relatórios consolidados', 'relatório do dia • fechamento do mês'], ['inconf', 'Relatório de inconformidades', 'fatos registrados por servidor e período • para apuração'],
  ['copia', 'Cópia de segurança', `salvar e restaurar todos os dados do ${APAR}`], ['trocasenha', 'Trocar a senha da administração', 'nova senha e novo código de recuperação']];
{ const ordem = ADM_GRUPOS.flatMap((g) => g[1]); ADM.sort((x, y) => ordem.indexOf(x[0]) - ordem.indexOf(y[0])); } // barra lateral do PC na mesma ordem dos grupos
ROTAS.admin = {
  html(sub, ...args) {
    if (!adminOk()) { setTimeout(() => ir('#/adminsenha'), 0); return ''; }
    renovarAdmin();
    if (sub && ADMR[sub]) return ADMR[sub].html(...args);
    const card = ([k, n, d]) => `<a href="#/admin/${k}" style="background:#FFFFFF;border:2px solid #DCE3EE;border-radius:16px;padding:6px 24px;text-decoration:none;color:#1B2A44;display:flex;align-items:center;gap:18px">
      <span style="width:50px;height:50px;border-radius:14px;background:#EAF2FF;display:flex;align-items:center;justify-content:center;flex:none"><svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#003D90" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg></span>
      <span style="flex:1;display:flex;flex-direction:column;gap:4px"><span style="font-size:21px;font-weight:800">${n}</span><span style="font-size:15px;color:#4A5A73">${d}</span></span>
      <span aria-hidden="true" style="font-size:26px;font-weight:800;color:#003D90">›</span></a>`;
    const ult = S.kv.ultimaCopia; const lembra = !ult || U.minEntre(ult, U.agoraISO()) > 7 * 1440;
    return kTela(kCab('Administração', SUB_ADM, { voltar: '' }).replace('<header style="', '<header style="').replace(/<div style="flex:1/, `<a href="#" data-acao="saiadm" aria-label="Sair da administração" style="width:46px;height:46px;border-radius:12px;background:#1A55A8;display:flex;align-items:center;justify-content:center;flex:none">${K_SETA}</a><div style="flex:1`),
      `<main class="adm-menu" style="flex:1;padding:14px 28px;display:flex;flex-direction:column;gap:10px">
    <div style="font-size:14px;color:#4A5A73;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><span>${E(CHEFIA_NOME)} • acesso liberado às ${U.fmtHora(App.adminDesde || U.agoraISO())}</span><span>${versaoTxt()} • ficha ${CFG.versaoFicha}</span></div>
    ${lembra ? `<a href="#/admin/copia" style="display:block;text-decoration:none;background:#FFF1D6;border:2px solid #E0A100;border-radius:12px;padding:8px 14px;color:#7A4B00;font-size:15px;font-weight:700">⚠ Cópia de segurança ${ult ? `há ${Math.floor(U.minEntre(ult, U.agoraISO()) / 1440)} dias` : 'nunca feita'} – faça a cópia semanal ›</a>` : ''}
    <div class="adm-grupos">${ADM_GRUPOS.map(([tit, ks]) => `<section style="display:flex;flex-direction:column;gap:8px"><h2 style="margin:4px 2px 0;font-size:13px;font-weight:800;letter-spacing:.06em;color:#4A5A73">${tit}</h2>${ks.map((k) => card(ADM.find((x) => x[0] === k))).join('')}</section>`).join('')}</div>
  </main>`, `<footer style="${KS.foot}"><button type="button" data-acao="saiadm" style="${KS.btVoltar}">Sair da administração</button></footer>`);
  },
  depois(sub, ...args) { if (sub && ADMR[sub] && ADMR[sub].depois) ADMR[sub].depois(...args); },
};
const ADMR = {};

/* ---------- equipe ---------- */
function pinTxt(nome) { const p = nome && S.kv.pins[nome]; if (!nome) return '—'; if (!p || !p.h) return 'ainda não criado'; return p.refeito ? `refeito por ele em ${U.fmtDM(p.refeito)}` : p.criado ? `criado em ${U.fmtDM(p.criado)}` : 'criado'; }
const pill = (txt, f, c) => `<span style="justify-self:start;font-size:12px;font-weight:800;padding:4px 9px;border-radius:999px;background:${f};color:${c};white-space:nowrap">${txt}</span>`;
const btPeq = (acao, txt, cor = '#003D90', borda = '#C9D6E8', dados = '') => `<button type="button" data-acao="${acao}" ${dados} style="height:38px;padding:0 10px;border-radius:8px;border:2px solid ${borda};background:#FFFFFF;color:${cor};font-family:Inter,sans-serif;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap">${txt}</button>`;
ADMR.equipe = {
  html(modo, k) {
    const eq = S.kv.equipe; const lab = S.kv.lab || [];
    const vaga = eq.find((e) => !e.nome);
    const ed = modo === 'ed' ? eq[Number(k)] : modo === 'lab' ? (k === 'novo' ? { nome: '', ativo: true, novo: true } : lab[Number(k)]) : null;
    const linha = (e, i) => { const v = !e.nome;
      return `<div style="display:grid;grid-template-columns:34px minmax(0,1fr) 96px 170px 110px;gap:10px;padding:10px 0;border-bottom:1px solid #EEF2F7;align-items:center${modo === 'ed' && Number(k) === i ? ';background:#F2F7FF' : ''}"><b style="font-size:18px;color:#003D90">${e.pos}</b><span style="font-size:16px;font-weight:700;color:${v || !e.ativo ? '#8798B0' : '#1B2A44'}">${v ? '— vaga —' : E(e.nome)}</span>${v ? pill('Vaga', '#EEF2F7', '#4A5A73') : e.ativo ? pill('Ativo', '#E3F1E8', '#14512B') : pill('Inativo', '#FDE8E7', '#B42318')}<span style="font-size:13px;color:#4A5A73">${pinTxt(e.nome)}</span><span style="display:flex;gap:6px;justify-content:flex-end">${v ? `<a href="#/admin/equipe/ed/${i}" style="height:38px;padding:0 10px;border-radius:8px;border:2px solid #003D90;background:#FFFFFF;color:#003D90;font-size:13px;font-weight:700;text-decoration:none;display:flex;align-items:center">+ Incluir</a>` : `<a href="#/admin/equipe/ed/${i}" style="height:38px;padding:0 10px;border-radius:8px;border:2px solid #C9D6E8;background:#FFFFFF;color:#003D90;font-size:13px;font-weight:700;text-decoration:none;display:flex;align-items:center">Editar ›</a>`}</span></div>`; };
    const alvo = ed ? (modo === 'ed' ? `POSIÇÃO ${ed.pos}` : 'LABORATÓRIO') : vaga ? `POSIÇÃO ${vaga.pos} (vaga)` : '';
    const form = ed || vaga ? `<section id="eqform" style="background:#FFFFFF;border-radius:14px;padding:14px 18px;display:flex;flex-direction:column;gap:10px${ed ? ';border:2px solid #003D90' : ''}">
      ${kH2(`${ed && ed.nome ? 'EDITAR SERVIDOR' : 'INCLUIR SERVIDOR'} – ${alvo}`).replace(KS.h2, `${KS.h2}`)}
      <div style="display:grid;grid-template-columns:minmax(0,1fr) 180px;gap:10px;align-items:end">
        <label style="${LAB}">Nome completo (igual ao MENU do controle)<input id="eqnome" value="${E(ed ? ed.nome : '')}" placeholder="ex.: Fulano de Tal" style="height:54px;border-radius:10px;border:2px solid #C9D6E8;padding:0 12px;font-family:Inter,sans-serif;font-size:18px;font-weight:600;color:#1B2A44;min-width:0;box-sizing:border-box;width:100%"></label>
        ${BT_AZ('salvanome', ed && ed.nome ? 'Salvar' : 'Incluir', '')}
      </div>
      ${ed && ed.nome ? `<div style="display:flex;gap:8px;flex-wrap:wrap">${btPeq('ativa', ed.ativo ? 'Desativar servidor' : 'Ativar servidor', ed.ativo ? '#B42318' : '#14512B')}${S.kv.pins[ed.nome] ? btPeq('apagapin', 'Apagar PIN (cria outro no próximo acesso)', '#B42318', '#C9D6E8', `data-nome="${E(ed.nome)}"`) : ''}<a href="#/admin/equipe" style="height:38px;padding:0 10px;border-radius:8px;border:2px solid #C9D6E8;background:#FFFFFF;color:#1B2A44;font-size:13px;font-weight:700;text-decoration:none;display:flex;align-items:center">Voltar sem alterar</a></div>` : ''}
    </section>` : '';
    App.eqEd = { modo: ed ? modo : 'ed', k: ed ? k : vaga ? String(eq.indexOf(vaga)) : null };
    return kTela(admCab('Equipe'),
      `<main style="flex:1;padding:16px 28px;display:flex;flex-direction:column;gap:12px">
    <div style="font-size:13px;color:#4A5A73">Mesmo nome e posição do MENU do controle operacional.</div>
    <section style="background:#FFFFFF;border-radius:14px;padding:8px 16px;display:flex;flex-direction:column">
      <div style="display:grid;grid-template-columns:34px minmax(0,1fr) 96px 170px 110px;gap:10px;padding:8px 0;border-bottom:2px solid #DCE3EE;font-size:12px;font-weight:800;color:#4A5A73;letter-spacing:.4px"><span>Nº</span><span>SERVIDOR</span><span>SITUAÇÃO</span><span>PIN</span><span></span></div>
      ${eq.map(linha).join('')}
    </section>
    ${form}
    <section style="background:#FFFFFF;border-radius:14px;padding:14px 18px;display:flex;flex-direction:column;gap:10px">
      ${kH2('LABORATÓRIO – QUALIDADE DA ÁGUA (fora das 8 posições)')}
      ${lab.map((e, i) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) 96px 170px 110px;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid #EEF2F7"><span style="display:flex;flex-direction:column;gap:2px"><span style="font-size:16px;font-weight:700;color:${e.ativo ? '#1B2A44' : '#8798B0'}">${E(e.nome)}</span><span style="font-size:12px;color:#4A5A73">laboratorista</span></span>${e.ativo ? pill('Ativo', '#E3F1E8', '#14512B') : pill('Inativo', '#FDE8E7', '#B42318')}<span style="font-size:13px;color:#4A5A73">${pinTxt(e.nome)}</span><span style="display:flex;justify-content:flex-end"><a href="#/admin/equipe/lab/${i}" style="height:38px;padding:0 10px;border-radius:8px;border:2px solid #C9D6E8;background:#FFFFFF;color:#003D90;font-size:13px;font-weight:700;text-decoration:none;display:flex;align-items:center">Editar ›</a></span></div>`).join('')}
      <div style="display:grid;grid-template-columns:minmax(0,1fr) 96px 170px 110px;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid #EEF2F7"><span style="display:flex;flex-direction:column;gap:2px"><span style="font-size:16px;font-weight:700;color:#8798B0">— nome a cadastrar —</span><span style="font-size:12px;color:#4A5A73">laboratorista</span></span>${pill('Vaga', '#EEF2F7', '#4A5A73')}<span style="font-size:13px;color:#4A5A73">—</span><span style="display:flex;justify-content:flex-end"><a href="#/admin/equipe/lab/novo" style="height:38px;padding:0 10px;border-radius:8px;border:2px solid #003D90;background:#FFFFFF;color:#003D90;font-size:13px;font-weight:700;text-decoration:none;display:flex;align-items:center">+ Incluir</a></span></div>
      <div style="font-size:13px;color:#4A5A73">Fora das posições do MENU (sem horas adicionais). Entra com PIN e abre direto em Qualidade da água.</div>
    </section>
  </main>`, kRod('#/admin', `<button type="button" data-acao="voltar" data-para="#/admin" style="${KS.btPri}">Concluir</button>`));
  },
  depois(modo) { if (modo && $('#eqform')) { $('#eqform').scrollIntoView({ block: 'center' }); const n = $('#eqnome'); if (n && !n.value) n.focus(); } },
};
async function salvarNomeEquipe() {
  const nome = $('#eqnome').value.trim().replace(/\s+/g, ' '); const { modo, k } = App.eqEd;
  if (nome.length < 5) return avisar('Escreva o nome completo (igual ao MENU do controle).');
  const todos = [...S.kv.equipe.map((e) => e.nome), ...(S.kv.lab || []).map((e) => e.nome)];
  if (modo === 'lab') {
    const lab = (S.kv.lab || []).slice(); const i = k === 'novo' ? -1 : Number(k); const ant = i >= 0 ? lab[i].nome : null;
    if (todos.includes(nome) && nome !== ant) return avisar('Este nome já está cadastrado.');
    if (i >= 0) lab[i] = { ...lab[i], nome }; else lab.push({ nome, ativo: true });
    if (ant && ant !== nome && S.kv.pins[ant]) { S.kv.pins[nome] = S.kv.pins[ant]; delete S.kv.pins[ant]; await S.setKV('pins', S.kv.pins); }
    await S.setKV('lab', lab); await S.registrar('admin', 'Administração', `laboratório: ${ant ? `${ant} → ${nome}` : `incluído ${nome}`}`);
  } else {
    const eq = S.kv.equipe.map((e) => ({ ...e })); const i = Number(k); const ant = eq[i].nome;
    if (todos.includes(nome) && nome !== ant) return avisar('Este nome já está cadastrado.');
    eq[i].nome = nome; if (!ant) eq[i].ativo = true;
    if (ant && ant !== nome && S.kv.pins[ant]) { S.kv.pins[nome] = S.kv.pins[ant]; delete S.kv.pins[ant]; await S.setKV('pins', S.kv.pins); }
    await S.setKV('equipe', eq); await S.registrar('admin', 'Administração', `equipe pos. ${eq[i].pos}: ${ant || '— vaga —'} → ${nome}`);
  }
  toast('Equipe salva.'); ir('#/admin/equipe');
}
async function alternarAtivo() {
  const { modo, k } = App.eqEd;
  if (modo === 'lab') { const lab = S.kv.lab.slice(); const e = lab[Number(k)]; e.ativo = !e.ativo; await S.setKV('lab', lab); await S.registrar('admin', 'Administração', `laboratório: ${e.nome} ${e.ativo ? 'ativado' : 'desativado'}`); }
  else { const eq = S.kv.equipe.map((e) => ({ ...e })); const e = eq[Number(k)]; e.ativo = !e.ativo; await S.setKV('equipe', eq); await S.registrar('admin', 'Administração', `equipe pos. ${e.pos}: ${e.nome} ${e.ativo ? 'ativado' : 'desativado'}`); }
  render();
}

/* ---------- rastreabilidade ---------- */
function condutaIrregular(nome, de, ate) {
  if (!CONDUTA_BLOCO) return [];
  // lançamento em bloco: 2+ leituras de qualidade 2/2 h de horários diferentes lançadas em sequência (até 10 min entre si), fora da tolerância de 45 min
  // (09/12: processo e reservação não têm tolerância de horário e não entram)
  const regs = [...S.lista('q2h')].filter((r) => r.por === nome && !r.conting && r.em >= de && r.em <= ate + 'T23:59:59').map((r) => ({ em: r.em, ref: r.ref || (r.h ? Hora.ISO(r.dia, r.h) : Hora.janelaTurno(r.dia, r.k).ini), r })).sort((a, b) => a.em.localeCompare(b.em));
  const out = []; let bloco = [];
  const fecha = () => { const fora = bloco.filter((x) => U.minEntre(x.ref, x.em) > TOL_Q2H); if (bloco.length >= 2 && fora.length >= 2) out.push(bloco.slice()); bloco = []; };
  for (const x of regs) { if (bloco.length && U.minEntre(bloco[bloco.length - 1].em, x.em) > 10) fecha(); bloco.push(x); }
  fecha(); return out;
}
function periodoRastro(per, de, ate) {
  const hoje = U.hoje(); const mes = hoje.slice(0, 7);
  if (per === 'hoje') return { de: hoje, ate: hoje, txt: `Hoje (${U.fmtDM(hoje)})` };
  if (per === 'ant') { const m = mesMais(mes, -1); return { de: `${m}-01`, ate: ultimoDia(m), txt: mesNome(m) }; }
  if (per === 'datas') { de = de || `${mes}-01`; ate = ate || hoje; return { de, ate, txt: `${U.fmtDM(de)} a ${U.fmtDM(ate)}` }; }
  return { de: `${mes}-01`, ate: hoje, txt: `${mesNome(mes)} (até ${U.fmtDM(hoje)})` };
}
// tudo que a rastreabilidade mostra de um servidor num período
function analisarServidor(nome, de, ate) {
  const agora = U.agoraISO(); const fimP = `${ate}T23:59:59`;
  const log = S.lista('log').filter((e) => e.nome === nome && e.em.slice(0, 10) >= de && e.em.slice(0, 10) <= ate);
  // lançamentos tirados dos próprios registros (quem lançou e a hora real); reservação conta como lançamento, mas atraso/falta dela não é inconformidade (decisão de 02/12)
  const noPer = (r) => r.por === nome && r.em && r.em.slice(0, 10) >= de && r.em.slice(0, 10) <= ate;
  const lanc = [
    ...S.lista('res').filter(noPer).map((r) => ({ em: r.em, ref: Hora.ISO(r.dia, r.h), det: `reservação ${Hora.rotulo(r.h)}${r.conting ? ` • contingência ${Contingencia.rotulo(Contingencia.porId(r.conting))}` : ''}`, tipo: 'res', cont: !!r.conting })),
    ...S.lista('q2h').filter(noPer).map((r) => ({ em: r.em, ref: Hora.ISO(r.dia, r.h), cont: !!r.conting, det: `qualidade 2 em 2 h ${Hora.rotulo(r.h)}${r.conting ? ` • contingência ${Contingencia.rotulo(Contingencia.porId(r.conting))}` : ''}${r.atraso ? ` • motivo do atraso: ${r.atraso.motivo}${r.atraso.txt && r.atraso.txt !== r.atraso.motivo ? ` – ${r.atraso.txt}` : ''}` : ''}`, tipo: 'q2' })),
    ...S.lista('proc').filter(noPer).map((r) => { const j = Hora.janelaTurno(r.dia, r.k); return { em: r.em, ref: U.addHoras(j.fim, -0.5), cont: !!r.conting, det: `processo e análises – ${Hora.TURNOS[r.k]}${r.conting ? ` • contingência ${Contingencia.rotulo(Contingencia.porId(r.conting))}` : ''}${r.posJanela ? ` • lançado depois do turno de controle (${r.posJanela})` : ''}${r.atraso ? ` • motivo do atraso: ${r.atraso.motivo}${r.atraso.txt && r.atraso.txt !== r.atraso.motivo ? ` – ${r.atraso.txt}` : ''}` : ''}`, tipo: 'proc' }; }),
  ];
  const atr = lanc.filter((e) => e.tipo === 'q2' && !e.cont && U.minEntre(e.ref, e.em) > TOL_Q2H).map((e) => ({ e, min: U.minEntre(e.ref, e.em) }));
  const ts = Turno.todos().filter((t) => t.nome === nome && t.ini.slice(0, 10) >= U.addDias(de, -1) && t.ini.slice(0, 10) <= ate);
  const falt = [];
  for (const t of ts) {
    const fim = Turno.fimEfetivo(t) < agora ? Turno.fimEfetivo(t) : agora; const tt = { ...t, fim };
    for (const s of Turno.slots(tt)) { const iso = Hora.ISO(s.dia, s.h); if (iso.slice(0, 10) < de || iso > fimP || Escala.semOperador(iso) || Contingencia.cobre(iso) || U.minEntre(iso, agora) <= TOL_Q2H) continue;
      if (s.h % 2 === 1 && !Q2.get(s.dia, s.h)) falt.push({ tipo: 'Qualidade', ref: iso, dia: s.dia, h: s.h }); }
    // (10/12) processo: só falta quando o turno do operador terminou (entregue ou passou do término) sem ele
    for (const p of Turno.processos(t)) if (p.janela.fim <= agora && (t.entrega || Turno.fimEfetivo(t) <= agora) && !Contingencia.sobrepoe(p.janela.ini, p.janela.fim) && p.janela.ini.slice(0, 10) >= de && p.janela.ini <= fimP && !Proc.get(p.dia, p.t)) falt.push({ tipo: 'Processo', ref: p.janela.fim, dia: p.dia, nome: Hora.TURNOS[p.t] });
  }
  const corr = log.filter((e) => e.tipo === 'correcao');
  const inc = lanc.filter((e) => { const r = e.tipo === 'proc' || e.cont ? '' : Turno.responsavel(e.ref); return r && r !== nome; });
  const vazFora = S.lista('vazao').filter((v) => v.por === nome && v.em.slice(0, 10) >= de && v.em.slice(0, 10) <= ate && v.ls !== 0 && !CFG.vazoes.includes(v.ls));
  const cond = condutaIrregular(nome, de, ate); const conf = S.kv.condutas || {};
  const obrig = lanc.filter((e) => e.tipo !== 'res'); const tot = obrig.length + falt.length; const pc = (a) => (tot ? Math.round((100 * a) / tot) : 0);
  const medAtr = atr.length ? Math.round(atr.reduce((s, x) => s + x.min, 0) / atr.length) : 0; const maxAtr = atr.reduce((m, x) => Math.max(m, x.min), 0);
  return { log, lanc, atr, ts, falt, corr, inc, vazFora, cond, conf, pctOk: pc(obrig.length - atr.length), pctAtr: pc(atr.length), pctFalt: pc(falt.length), medAtr, maxAtr };
}
const hm = (min) => `${Math.floor(min / 60)} h ${U.pad(min % 60)}`;
ADMR.rastro = {
  html(nome, per = 'mes', mostrar = 'oc', de, ate) {
    const nomes = [...Equipe.ativos(), ...Equipe.lab()].map((e) => e.nome); nome = nome ? decodeURIComponent(nome) : nomes[0]; const P = periodoRastro(per, de, ate);
    App.rs = { nome, per, mostrar, de: P.de, ate: P.ate };
    const filtros = `<div style="display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:10px">
      <label style="${LAB};font-size:13px">Servidor<select id="rsnome" style="height:46px;border-radius:10px;border:2px solid #003D90;padding:0 10px;font-family:Inter,sans-serif;font-size:16px;font-weight:700;background:#FFFFFF;color:#1B2A44">${nomes.map((n) => `<option${n === nome ? ' selected' : ''}>${E(n)}</option>`).join('')}<option value="Todos"${nome === 'Todos' ? ' selected' : ''}>Todos</option></select></label>
      <label style="${LAB};font-size:13px">Período<select id="rsper" style="height:46px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:16px;background:#FFFFFF;color:#1B2A44">${[['mes', periodoRastro('mes').txt], ['ant', periodoRastro('ant').txt], ['hoje', 'Hoje'], ['datas', 'Escolher datas…']].map(([v, t]) => `<option value="${v}"${v === per ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label style="${LAB};font-size:13px">Mostrar<select id="rsmos" style="height:46px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:16px;background:#FFFFFF;color:#1B2A44">${[['oc', 'Só ocorrências'], ['cond', 'Só lançamentos em bloco'], ['tudo', 'Tudo']].map(([v, t]) => `<option value="${v}"${v === mostrar ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
    </div>${per === 'datas' ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label style="${LAB};font-size:13px">De<input type="date" id="rsde" value="${P.de}" max="${U.hoje()}" style="height:46px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:16px"></label><label style="${LAB};font-size:13px">Até<input type="date" id="rsate" value="${P.ate}" max="${U.hoje()}" style="height:46px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:16px"></label></div>` : ''}`;
    const botoes = `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px"><button type="button" data-acao="imprimir" style="height:56px;border-radius:12px;border:2px solid #003D90;background:#FFFFFF;color:#003D90;font-family:Inter,sans-serif;font-size:17px;font-weight:700;cursor:pointer">Gerar relatório ${nome === 'Todos' ? 'da comparação' : 'do servidor'} (PDF)</button><button type="button" data-acao="rstodos" style="height:56px;border-radius:12px;border:2px solid #C9D6E8;background:#FFFFFF;color:#1B2A44;font-family:Inter,sans-serif;font-size:17px;font-weight:700;cursor:pointer">${nome === 'Todos' ? 'Voltar ao servidor' : 'Comparar todos os servidores'}</button></div>`;
    const sec = (h, st = 'padding:10px 16px') => `<section style="background:#FFFFFF;border-radius:14px;${st};display:flex;flex-direction:column">${h}</section>`;
    if (nome === 'Todos') {
      const cols = ['Servidor', 'Lanç.', 'No horário', 'Atraso', 'Faltando', 'Correções', 'Incompat.', 'Em bloco'];
      const linhas = nomes.map((n) => { const a = analisarServidor(n, P.de, P.ate); return [E(n), a.lanc.length, `${a.pctOk}%`, a.atr.length, a.falt.length, a.corr.length, a.inc.length + a.vazFora.length, a.cond.length]; });
      return kTela(admCab('Rastreabilidade'), `<main style="flex:1;padding:16px 28px;display:flex;flex-direction:column;gap:12px">${filtros}
        ${sec(`<h2 style="margin:4px 0 8px;font-size:15px;font-weight:800;color:#003D90">COMPARAÇÃO – TODOS OS SERVIDORES • ${E(P.txt.toUpperCase())}</h2><div style="display:grid;grid-template-columns:minmax(0,2.4fr) repeat(7,minmax(0,1fr));font-size:14px;border:1px solid #DCE3EE;border-radius:10px;overflow:hidden">${cols.map((c, i) => celT(c, T_CAB, i ? 'center' : 'left', '8px 6px')).join('')}${linhas.map((l) => l.map((v, i) => celT(v, T_LIN, i ? 'center' : 'left', '8px 6px')).join('')).join('')}</div><span style="margin-top:8px;font-size:13px;color:#4A5A73">Escolha um servidor em "Servidor" para ver o detalhe.</span>`, 'padding:12px 16px')}
        ${botoes}</main>`, `<footer style="padding:14px 28px 18px;background:#FFFFFF;border-top:1px solid #DCE3EE;display:flex;gap:14px;position:sticky;bottom:0"><button type="button" data-acao="voltar" data-para="#/admin" style="${KS.btVoltar}">Voltar</button></footer>`);
    }
    const a = analisarServidor(nome, P.de, P.ate);
    // (14/12, Bruno) lançamento em bloco é SÓ INFORMATIVO: aparece aqui, mas não é inconformidade, não se confirma e não desconta no Desempenho
    const condBox = a.cond.length ? `<section style="background:#EAF2FF;color:#1B2A44;border:2px solid #B9CDEA;border-radius:14px;padding:12px 16px;display:flex;flex-direction:column;gap:6px">
      <div style="font-size:16px;font-weight:800;color:#003D90">LANÇAMENTOS EM BLOCO – ${a.cond.length} no período <span style="font-size:13px;font-weight:700;color:#4A5A73">só informativo (não é inconformidade)</span></div>
      ${a.cond.map((b) => `<span style="font-size:14px;line-height:1.4">${U.fmtDM(b[0].em)} às ${U.fmtHora(b[b.length - 1].em)} – <b>${b.length} leituras lançadas em sequência em ${Math.max(1, U.minEntre(b[0].em, b[b.length - 1].em))} min</b> (${b.map((x) => `${x.r.h ? 'qualidade' : 'processo'} ${U.fmtHora(x.ref)}`).join(', ')}), depois de ${TOL_Q2H} min da hora.</span>`).join('')}
    </section>` : '';
    const resumo = [[a.lanc.length, 'lançamentos', '#003D90'], [`${a.pctOk}%`, 'no horário', '#1E6B3A'], [a.atr.length, 'com atraso', '#B45309'], [a.atr.length ? hm(a.medAtr) : '—', `atraso médio${a.atr.length ? ` (maior: ${hm(a.maxAtr)})` : ''}`, '#B45309'],
      [a.falt.length, 'faltando (passou do prazo)', '#B42318'], [a.corr.length, 'correções', '#4B2A99'], [a.inc.length, 'leitura de horário em que não estava conectado', '#B42318'], [a.vazFora.length, 'vazão fora da lista', '#B42318']];
    const resumoSec = sec(`<div style="display:flex;justify-content:space-between;align-items:baseline"><h2 style="margin:0;font-size:16px;font-weight:800;color:#003D90">RESUMO – ${E(nome.toUpperCase())} • ${E(P.txt.replace(/ \(até.*\)$/, '').toUpperCase())}</h2><span style="font-size:13px;color:#4A5A73">${a.ts.length} ${a.ts.length === 1 ? 'turno' : 'turnos'} com entrada pelo PIN</span></div>
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${resumo.map(([v, n, c]) => `<div style="background:#F3F6FA;border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:2px"><span style="font-size:24px;font-weight:800;color:${c}">${v}</span><span style="font-size:13px;color:#4A5A73">${n}</span></div>`).join('')}</div>
      <div style="height:14px;border-radius:7px;overflow:hidden;display:flex;background:#EEF2F7"><span style="width:${a.pctOk}%;background:#2E8B57"></span><span style="width:${a.pctAtr}%;background:#E0A100"></span><span style="width:${a.pctFalt}%;background:#B42318"></span></div>
      <div style="display:flex;gap:16px;font-size:13px;color:#4A5A73"><span><b style="color:#2E8B57">■</b> no horário ${a.pctOk}%</span><span><b style="color:#E0A100">■</b> com atraso ${a.pctAtr}%</span><span><b style="color:#B42318">■</b> faltando ${a.pctFalt}%</span></div>`, 'padding:14px 16px;gap:10px');
    const tsRows = a.ts.slice().reverse().filter((t) => mostrar === 'tudo' || !t.entrega || t.entrega.naoEntregue || t.semEntregaDe || (t.entrega.pend || []).length || Turno.horasJornada(t) < 6 || t.lacuna).map((t) => {
      const fim = Turno.fimEfetivo(t); const h = Turno.horasJornada(t); const inc = [];
      if (t.entrega && t.entrega.naoEntregue) { const ne = t.entrega.naoEntregue; inc.push(`TURNO NÃO ENTREGUE – encerrado às ${U.fmtHora(t.entrega.em)} quando ${ne.por} assumiu${ne.ausente ? ` e declarou que ${nomeCurto(t.nome)} NÃO ESTAVA PRESENTE e NÃO FEZ a entrega (chegada às ${U.fmtHora(ne.chegada)}; última atividade de ${nomeCurto(t.nome)}: ${ne.ultimaAtividade ? `${U.fmtDM(ne.ultimaAtividade)} ${U.fmtHora(ne.ultimaAtividade)}` : 'nenhuma'})` : ' sem a entrega'}: "${ne.just}"${ne.auto && Contingencia.sobrepoe(t.fim, t.entrega.em) ? ` • período de contingência ${Contingencia.rotulo(Contingencia.sobrepoe(t.fim, t.entrega.em))} – informativo` : ''}`); }
      if (t.semEntregaDe) inc.push(`Assumiu sem a entrega do turno de ${t.semEntregaDe.nome}: "${t.semEntregaDe.just}"`);
      if (t.entrega && (t.entrega.pend || []).length) inc.push(`Pendências: ${t.entrega.pend.join(', ')}${t.entrega.justPend ? ` – justificativa: "${t.entrega.justPend}" (ciência ${U.fmtHora(t.entrega.cienciaPend)})` : ''}`);
      if (h < 6) inc.push(`Turno abaixo de 6 h – justificativa: "${t.just6h || (t.entrega && t.entrega.just) || 'sem justificativa'}"`);
      if (t.lacuna) inc.push(`Lacuna ${U.fmtHora(t.lacuna.de)}–${U.fmtHora(t.lacuna.ate)} ${t.lacuna.op === 'incluir' ? 'incluída no turno' : 'sem responsável'}`);
      const ultSaida = !t.entrega && a.log.filter((e) => e.tipo === 'saida' && e.em >= t.ini).pop();
      const pend = inc.length ? inc.join(' • ') : t.entrega ? 'nenhuma' : ultSaida ? `Saiu: ${ultSaida.det} às ${U.fmtHora(ultSaida.em)}` : '—';
      const atual = Turno.atual() && Turno.atual().id === t.id;
      const cel = (v, st) => `<span style="${st}">${v}</span>`;
      return `<div style="display:grid;grid-template-columns:52px 150px 50px 80px 96px minmax(0,1fr);gap:8px;padding:9px 0;border-bottom:1px solid #EEF2F7;font-size:14px;align-items:center;font-variant-numeric:tabular-nums"><b>${U.fmtDM(t.ini)}</b>${cel(`${E(t.turnos.length === 4 ? '24 h' : t.turnos.join(' + '))} • ${U.fmtHora(t.ini).slice(0, 2)}–${U.fmtFim(fim).slice(0, 2)}`, '')}${cel(`${U.fmtNum(h)} h`, `font-weight:700;color:${h < 6 ? '#B42318' : '#1B2A44'}`)}${cel(t.ciencia ? `✓ ${U.fmtHora(t.ciencia.em) || U.fmtHora(t.assumido)}` : '—', `font-weight:700;color:${t.ciencia ? '#1E6B3A' : '#B42318'}`)}${cel(t.entrega && t.entrega.naoEntregue ? 'NÃO ENTREGUE' : t.entrega ? `✓ ${U.fmtHora(t.entrega.em)}` : atual ? 'em andamento' : 'não entregou', `font-weight:700;color:${t.entrega && !t.entrega.naoEntregue ? '#1E6B3A' : atual ? '#4A5A73' : '#B42318'}`)}${cel(E(pend), `color:${inc.length ? '#B42318' : '#1B2A44'};font-weight:${inc.length ? 700 : 500}`)}</div>`;
    }).join('');
    const tsSec = sec(`<h2 style="margin:4px 0 6px;font-size:15px;font-weight:800;color:#003D90">TURNOS E HORAS – CIÊNCIA, ENTREGA E INCONFORMIDADES</h2>
      <div style="display:grid;grid-template-columns:52px 150px 50px 80px 96px minmax(0,1fr);gap:8px;padding:6px 0;border-bottom:2px solid #DCE3EE;font-size:12px;font-weight:800;color:#4A5A73;letter-spacing:.4px"><span>DIA</span><span>TURNO • HORÁRIO</span><span>HORAS</span><span>CIÊNCIA</span><span>ENTREGA</span><span>PENDÊNCIAS E INCONFORMIDADES</span></div>${tsRows || `<span style="padding:9px 0;font-size:14px;color:#4A5A73">${a.ts.length ? `${a.ts.length} turnos sem inconformidade (escolha "Tudo" para ver todos).` : 'Nenhum turno no período.'}</span>`}`);
    // acessos: cada entrada com PIN e como a sessão terminou
    const ent = a.log.filter((e) => e.tipo === 'entrada').sort((x, y) => y.em.localeCompare(x.em));
    const sessao = Sessao.atual();
    const acessos = ent.map((e) => {
      const s = a.log.filter((x) => x.tipo === 'saida' && x.em >= e.em).sort((x, y) => x.em.localeCompare(y.em))[0];
      const dt = (iso) => `${U.fmtDM(iso)} ${iso.slice(11, 19)}`;
      let como, f, c;
      if (!s) { const agoraC = sessao && sessao.nome === nome && sessao.inicio === e.em; como = agoraC ? 'CONECTADO AGORA' : 'sem registro de saída'; [f, c] = agoraC ? ['#E3F1E8', '#14512B'] : ['#EEF2F7', '#4A5A73']; }
      else if (/entrou /.test(s.det)) { como = `Encerrada automaticamente: ${s.det.replace(/^.*entrou /, 'entrou ')}`; [f, c] = ['#EAF2FF', '#003D90']; }
      else if (/sem uso/.test(s.det)) { como = `Sem uso – ${APAR} voltou à entrada`; [f, c] = ['#FFF1D6', '#7A4B00']; }
      else if (/entregou/.test(s.det)) { como = 'Entregou o turno'; [f, c] = ['#E3F1E8', '#14512B']; }
      else { como = s.det.charAt(0).toUpperCase() + s.det.slice(1); [f, c] = ['#EEF2F7', '#4A5A73']; }
      const t = U.minEntre(e.em, s ? s.em : U.agoraISO());
      return `<div style="display:grid;grid-template-columns:150px 150px 80px minmax(0,1fr);gap:10px;padding:9px 0;border-bottom:1px solid #EEF2F7;font-size:14px;align-items:center;font-variant-numeric:tabular-nums"><b>${dt(e.em)}</b><span>${s ? dt(s.em) : '—'}</span><span style="font-weight:700">${hm(t)}</span>${pill(E(como), f, c).replace('white-space:nowrap', 'white-space:normal')}</div>`;
    });
    const acSec = sec(`<div style="display:flex;justify-content:space-between;align-items:baseline;margin:4px 0 6px"><h2 style="margin:0;font-size:15px;font-weight:800;color:#003D90">REGISTRO DE ACESSOS (PIN) – ${ent.length} no período</h2><span style="font-size:13px;color:#4A5A73">um servidor conectado por vez</span></div>
      <div style="display:grid;grid-template-columns:150px 150px 80px minmax(0,1fr);gap:10px;padding:6px 0;border-bottom:2px solid #DCE3EE;font-size:12px;font-weight:800;color:#4A5A73;letter-spacing:.4px"><span>ENTRADA</span><span>SAÍDA</span><span>TEMPO</span><span>COMO ENCERROU</span></div>${acessos.slice(0, 12).join('') || '<span style="padding:9px 0;font-size:14px;color:#4A5A73">Nenhum acesso no período.</span>'}${acessos.length > 12 ? `<span style="padding:8px 0;font-size:13px;color:#4A5A73">+ ${acessos.length - 12} acessos mais antigos no relatório</span>` : ''}`);
    // ocorrências
    const ST = { at: ['atraso', '#FFF1D6', '#7A4B00'], ft: ['FALTANDO', '#FDE8E7', '#8A1C13'], cor: ['correção', '#EDE7FB', '#4B2A99'], inc: ['incompatível', '#B42318', '#FFFFFF'], irr: ['em bloco (informativo)', '#EAF2FF', '#003D90'], ok: ['no horário', '#E3F1E8', '#14512B'] };
    let ev = [];
    if (mostrar !== 'cond') {
      for (const x of a.atr) ev.push({ em: x.e.em, oque: `${x.e.det.charAt(0).toUpperCase() + x.e.det.slice(1)} – lançada com ${U.durTxt(x.min)} de atraso`, det: `Leitura das ${U.fmtHora(x.e.ref)} de ${U.fmtDM(x.e.ref)}`, st: 'at' });
      const fg = {}; for (const f of a.falt) { const k = `${f.tipo}|${f.dia}`; (fg[k] = fg[k] || []).push(f); }
      for (const l of Object.values(fg)) { const f = l[0]; ev.push({ em: l[l.length - 1].ref, oque: f.tipo === 'Processo' ? `Processo e análises – ${l.map((x) => x.nome).join(', ')} não lançado` : `${f.tipo} – ${l.length > 1 ? 'horas' : 'hora'} ${l.map((x) => Hora.rotulo(x.h)).join(', ')} não ${l.length > 1 ? 'lançadas' : 'lançada'}`, det: `Dia ${U.fmtDM(f.dia)} • passou do prazo sem lançamento`, st: 'ft' }); }
      for (const e of a.corr) ev.push({ em: e.em, oque: 'Correção', det: e.det, st: 'cor' });
      for (const e of a.inc) ev.push({ em: e.em, oque: 'Leitura de horário em que não estava conectado', det: `${e.det} às ${U.fmtHora(e.em)} • às ${U.fmtHora(e.ref)} o responsável era ${Turno.responsavel(e.ref)}`, st: 'inc' });
      for (const v of a.vazFora) ev.push({ em: v.em, oque: `Vazão ${U.fmtNum(v.ls, 2)} L/s – fora da lista de vazões`, det: `Troca às ${U.fmtHora(v.em)} • conferir a vazão adotada`, st: 'inc' });
    }
    for (const b of a.cond) ev.push({ em: b[b.length - 1].em, hora: `${b[0].em.slice(11, 19)} – ${b[b.length - 1].em.slice(11, 19)}`, oque: `Lançamento em bloco (informativo): ${b.length} leituras em ${Math.max(1, U.minEntre(b[0].em, b[b.length - 1].em))} min`, det: b.map((x) => `${x.r.h ? 'qualidade' : 'processo'} ${U.fmtHora(x.ref)} (atraso ${U.durTxt(U.minEntre(x.ref, x.em))})`).join(' • '), st: 'irr' });
    if (mostrar === 'tudo') for (const e of a.lanc) if (e.tipo !== 'q2' || U.minEntre(e.ref, e.em) <= TOL_Q2H) ev.push({ em: e.em, oque: e.det.charAt(0).toUpperCase() + e.det.slice(1), det: `Leitura das ${U.fmtHora(e.ref)} • lançada às ${U.fmtHora(e.em)}`, st: 'ok' });
    ev = ev.sort((x, y) => y.em.localeCompare(x.em));
    const evSec = sec(`<h2 style="margin:4px 0 6px;font-size:15px;font-weight:800;color:${mostrar === 'tudo' ? '#003D90' : '#8A1C13'}">${mostrar === 'tudo' ? 'LANÇAMENTOS E OCORRÊNCIAS' : mostrar === 'cond' ? 'LANÇAMENTOS EM BLOCO (INFORMATIVO)' : 'OCORRÊNCIAS'} – ${ev.length}</h2>
      ${ev.slice(0, 40).map((e) => { const [t, f, c] = ST[e.st]; return `<div style="display:grid;grid-template-columns:112px minmax(0,1fr) 140px;gap:12px;padding:10px 0;border-bottom:1px solid #EEF2F7;align-items:start"><span style="display:flex;flex-direction:column;font-variant-numeric:tabular-nums"><b style="font-size:15px">${U.fmtDM(e.em)}</b><span style="font-size:13px;color:#4A5A73">${e.hora || e.em.slice(11, 19)}</span></span><span style="display:flex;flex-direction:column;gap:3px"><span style="font-size:16px;font-weight:700">${E(e.oque)}</span><span style="font-size:13px;color:#4A5A73">${E(e.det)}</span></span><span style="justify-self:end;font-size:12px;font-weight:800;padding:4px 9px;border-radius:999px;background:${f};color:${c};text-align:center">${t}</span></div>`; }).join('') || '<span style="padding:9px 0;font-size:14px;color:#4A5A73">Nenhuma ocorrência no período.</span>'}`);
    return kTela(admCab('Rastreabilidade'), `<main style="flex:1;padding:16px 28px;display:flex;flex-direction:column;gap:12px">${filtros}${condBox}${resumoSec}${tsSec}${acSec}${evSec}${botoes}</main>`,
      `<footer style="padding:14px 28px 18px;background:#FFFFFF;border-top:1px solid #DCE3EE;display:flex;gap:14px;position:sticky;bottom:0"><button type="button" data-acao="voltar" data-para="#/admin" style="${KS.btVoltar}">Voltar</button></footer>`);
  },
  depois() {
    const f = () => { const r = App.rs; const n = $('#rsnome').value; const p = $('#rsper').value; const m = $('#rsmos').value; const de = $('#rsde') ? $('#rsde').value : r.de; const ate = $('#rsate') ? $('#rsate').value : r.ate; ir(`#/admin/rastro/${encodeURIComponent(n)}/${p}/${m}${p === 'datas' ? `/${de}/${ate}` : ''}`); };
    ['#rsnome', '#rsper', '#rsmos', '#rsde', '#rsate'].forEach((s) => { const el = $(s); if (el) el.onchange = f; });
  },
};

/* ---------- horas adicionais (consulta da chefia) ---------- */
ADMR.horasadm = {
  html(mes, modo = 'mes', sel) {
    mes = mes || U.hoje().slice(0, 7); const ano = mes.slice(0, 4); const anual = modo === 'ano';
    const hs = S.lista('horas').filter((h) => (anual ? h.data.startsWith(ano) && h.data.slice(0, 7) <= mes : h.data.startsWith(mes)));
    const per = anual ? `ACUMULADO DE ${ano} (ATÉ ${U.meses[Number(mes.slice(5)) - 1].toUpperCase()})` : mesNome(mes).toUpperCase();
    const nomes = S.kv.equipe.filter((e) => e.nome && e.ativo && (e.nome !== CHEFIA_NOME || hs.some((h) => h.nome === e.nome))).map((e) => e.nome); for (const h of hs) if (!nomes.includes(h.nome)) nomes.push(h.nome);
    const tot = {}; const g = { he50: 0, he100: 0, not: 0, fer: 0, n: 0 };
    for (const n of nomes) tot[n] = { he50: 0, he100: 0, not: 0, fer: 0, n: 0 };
    for (const h of hs) { const t = tot[h.nome]; for (const k of ['he50', 'he100', 'not', 'fer']) { t[k] += h[k] || 0; g[k] += h[k] || 0; } t.n++; g.n++; }
    const v = (k, x) => (x ? `${U.fmtNum(x)} ${k === 'fer' ? 'd' : 'h'}` : '—');
    const nServ = (k) => Object.values(tot).filter((t) => t[k]).length;
    const ferDias = [...new Set(hs.filter((h) => h.fer).map((h) => U.fmtDM(h.data)))];
    const tiles = [['HE 50%', v('he50', g.he50) === '—' ? '0 h' : v('he50', g.he50), `${nServ('he50')} ${nServ('he50') === 1 ? 'servidor' : 'servidores'}`], ['HE 100%', v('he100', g.he100) === '—' ? '0 h' : v('he100', g.he100), `${nServ('he100')} ${nServ('he100') === 1 ? 'servidor' : 'servidores'}`], ['AD. NOTURNO', v('not', g.not) === '—' ? '0 h' : v('not', g.not), '22h às 5h'], ['FERIADO', v('fer', g.fer) === '—' ? '0 d' : v('fer', g.fer), ferDias.length ? ferDias.slice(0, 3).join(ferDias.length === 2 ? ' e ' : ', ') : 'nenhum']];
    sel = sel ? decodeURIComponent(sel) : null;
    const base = `#/admin/horasadm/${mes}/${modo}`;
    const tab = ['Servidor', 'HE 50%', 'HE 100%', 'Noturno', 'Feriado', 'Lanç.'].map((c, i) => celT(c, T_CAB, i ? 'center' : 'left', '10px 8px')).join('') +
      nomes.map((n) => { const t = tot[n]; const s = n === sel; const st = s ? T_SEL : T_LIN; return `<a href="${base}/${encodeURIComponent(n)}" style="display:contents;color:inherit;text-decoration:none">${[`${s ? '› ' : ''}${E(n)}`, v('he50', t.he50), v('he100', t.he100), v('not', t.not), v('fer', t.fer), t.n || '—'].map((x, i) => celT(x, st, i ? 'center' : 'left', '10px 8px')).join('')}</a>`; }).join('') +
      [`TOTAL ${anual ? 'DO ANO' : 'DO MÊS'}`, v('he50', g.he50), v('he100', g.he100), v('not', g.not), v('fer', g.fer), g.n].map((x, i) => celT(x, T_TOT, i ? 'center' : 'left', '10px 8px')).join('');
    let det = '';
    if (sel) {
      const meus = hs.filter((h) => h.nome === sel).sort((a, b) => a.data.localeCompare(b.data));
      det = `<section style="background:#FFFFFF;border:2px solid #003D90;border-radius:14px;padding:12px 16px;display:flex;flex-direction:column">
        <h2 style="margin:4px 0 8px;font-size:15px;font-weight:800;color:#003D90">${E(sel.toUpperCase())} – LANÇAMENTOS ${anual ? `DE ${ano}` : `DE ${mesNome(mes).toUpperCase()}`}</h2>
        <div style="display:grid;grid-template-columns:60px 120px minmax(0,1fr) 120px;gap:10px;padding:6px 0;border-bottom:2px solid #DCE3EE;font-size:12px;font-weight:800;color:#4A5A73;letter-spacing:.4px"><span>DIA</span><span>HORAS</span><span>JUSTIFICATIVA</span><span>LANÇADO EM</span></div>
        ${meus.map((h) => `<div style="display:grid;grid-template-columns:60px 120px minmax(0,1fr) 120px;gap:10px;padding:9px 0;border-bottom:1px solid #EEF2F7;font-size:14px;align-items:center"><b>${anual ? U.fmtDM(h.data) : h.data.slice(8, 10)}</b><span style="font-weight:700">${HE_C.filter(([k]) => h[k]).map(([k, n]) => `${n} ${fmtHE(k, h[k])}`).join(' • ')}</span><span>${E(h.just)}</span><span style="font-size:13px;color:${h.corr ? '#4B2A99' : '#4A5A73'}">${U.fmtDM(h.em)} ${U.fmtHora(h.em)}${h.corr ? ' • corrigido' : ''}</span></div>`).join('') || '<span style="padding:9px 0;font-size:14px;color:#4A5A73">Nenhum lançamento.</span>'}
      </section>`;
    }
    return kTela(admCab('Horas adicionais – controle'), `<main style="flex:1;padding:18px 28px;display:flex;flex-direction:column;gap:14px">
    <section style="background:#FFFFFF;border-radius:14px;padding:14px 16px;display:flex;align-items:end;gap:12px">
      <label style="flex:1;${KS.lab6}">Mês${selGrande('hmes', mesesAte(U.hoje().slice(0, 7), 12).reverse().map((m) => `<option value="${m}"${m === mes ? ' selected' : ''}>${mesNome(m)}</option>`).join(''), 'Mês')}</label>
      ${alternar([['Mês', `#/admin/horasadm/${mes}/mes`, !anual], ['Acumulado do ano', `#/admin/horasadm/${mes}/ano`, anual]])}
    </section>
    <section style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${tiles.map(([n, x, d]) => `<div style="background:#FFFFFF;border:2px solid #DCE3EE;border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:2px"><span style="font-size:12px;font-weight:700;letter-spacing:.6px;color:#003D90">${n}</span><span style="font-size:28px;font-weight:800">${x}</span><span style="font-size:13px;color:#4A5A73">${d}</span></div>`).join('')}</section>
    <section style="background:#FFFFFF;border-radius:14px;padding:12px 16px;display:flex;flex-direction:column">
      <h2 style="margin:4px 0 8px;font-size:15px;font-weight:800;color:#003D90">RESUMO CONSOLIDADO – ${per}</h2>
      <div style="display:grid;grid-template-columns:minmax(0,2.2fr) repeat(5,minmax(0,1fr));font-size:14px;border:1px solid #DCE3EE;border-radius:10px;overflow:hidden">${tab}</div>
      <span style="margin-top:8px;font-size:13px;color:#4A5A73">Toque no servidor para ver os lançamentos ${anual ? 'do ano' : 'do mês'}.</span>
    </section>
    ${det}
  </main>`, kRod('#/admin', btPdf(`Gerar resumo ${anual ? 'do ano' : 'do mês'} (PDF)`)));
  },
  depois(mes, modo = 'mes') { $('#hmes').onchange = (e) => ir(`#/admin/horasadm/${e.target.value}/${modo}`); },
};

/* ---------- horários sem operador (escala do mês) ---------- */
const DIAS_SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const quandoTxt = (r) => (r.data ? U.fmtData(r.data) : r.dias.map((d) => `Todo ${DIAS_SEM[d] === 'sábado' || DIAS_SEM[d] === 'domingo' ? '' : ''}${DIAS_SEM[d]}`).join(', ').replace(/Todo (segunda|terça|quarta|quinta|sexta)/g, 'Toda $1'));
function horarioTxt(r) { const vira = U.hmMin(r.fim) <= U.hmMin(r.ini); if (!vira) return `${r.ini} às ${r.fim}`; if (r.data) return `${r.ini} às ${r.fim} do dia ${U.fmtDM(U.addDias(r.data, 1))}`; return `${r.ini} às ${r.fim} ${r.dias.length === 1 ? `d${['o', 'a', 'a', 'a', 'a', 'a', 'o'][(r.dias[0] + 1) % 7]} ${DIAS_SEM[(r.dias[0] + 1) % 7]}` : 'do dia seguinte'}`; }
ADMR.escala = {
  html(mes) {
    mes = mes || U.hoje().slice(0, 7);
    if (!App.esc || App.esc.mes !== mes) { const c = Escala.doMes(mes); App.esc = { mes, regras: (c.regras || []).flatMap((r) => r.dias.map((d) => ({ dias: [d], ini: r.ini, fim: r.fim }))).sort((a, b) => ((a.dias[0] + 1) % 7) - ((b.dias[0] + 1) % 7)), datas: JSON.parse(JSON.stringify(c.datas || [])), mud: false }; }
    const ed = App.esc; const [y, m] = mes.split('-').map(Number); const nd = U.diasNoMes(y, m); const pri = (new Date(y, m - 1, 1).getDay() + 6) % 7;
    const marca = (dia) => { const dow = new Date(y, m - 1, dia).getDay(); const ds = `${mes}-${U.pad(dia)}`; const r = ed.regras.find((x) => x.dias.includes(dow)); const d = ed.datas.find((x) => x.data === ds); const x = d || r; return x ? `${x.ini.slice(0, 2)}–${x.fim.slice(0, 2)}` : ''; };
    const cel = []; for (let i = 0; i < pri; i++) cel.push('<div style="height:52px;border-radius:8px;background:transparent"></div>');
    for (let d = 1; d <= nd; d++) { const t = marca(d); cel.push(`<div style="height:52px;box-sizing:border-box;border-radius:8px;background:${t ? '#FFF1D6' : '#FFFFFF'};border:1px solid #EEF2F7;padding:4px 6px;display:flex;flex-direction:column;justify-content:space-between"><span style="font-size:14px;font-weight:800">${d}</span><span style="font-size:12px;font-weight:800;color:${t ? '#7A4B00' : '#1B2A44'}">${t}</span></div>`); }
    const todas = [...ed.regras.map((r, i) => ({ r, i, tipo: 'r' })), ...ed.datas.map((r, i) => ({ r, i, tipo: 'd' }))];
    const horas = Array.from({ length: 24 }, (_, h) => `${U.pad(h)}:00`);
    const selP = (id, ops, val) => `<select id="${id}" style="height:48px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:16px;font-weight:700;background:#FFFFFF;color:#1B2A44">${ops.map(([v, t]) => `<option value="${v}"${v === val ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
    const nomeM = U.meses[m - 1];
    return kTela(admCab('Horários sem operador previstos'), `<main style="flex:1;padding:16px 28px;display:flex;flex-direction:column;gap:12px">
    <section style="background:#FFFFFF;border-radius:14px;padding:12px 16px;display:flex;align-items:end;gap:12px">
      <label style="flex:1;${KS.lab6}">Mês${selGrande('emes', [mesMais(U.hoje().slice(0, 7), -1), U.hoje().slice(0, 7), mesMais(U.hoje().slice(0, 7), 1), mesMais(U.hoje().slice(0, 7), 2)].map((x) => `<option value="${x}"${x === mes ? ' selected' : ''}>${mesNome(x)}</option>`).join(''), 'Mês', 54)}</label>
      <button type="button" data-acao="esccopia" style="height:54px;padding:0 16px;border-radius:12px;border:2px solid #003D90;background:#FFFFFF;color:#003D90;font-family:Inter,sans-serif;font-size:16px;font-weight:800;cursor:pointer">Copiar do mês anterior</button>
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:12px 16px;display:flex;flex-direction:column;gap:8px">
      <h2 style="margin:0;font-size:15px;font-weight:800;color:#003D90">${mesNome(mes).toUpperCase()} – HORAS SEM OPERADOR</h2>
      <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;font-size:12px;font-weight:800;color:#4A5A73;text-align:center"><span>SEG</span><span>TER</span><span>QUA</span><span>QUI</span><span>SEX</span><span>SÁB</span><span>DOM</span></div>
      <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px">${cel.join('')}</div>
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:12px 16px;display:flex;flex-direction:column">
      <h2 style="margin:2px 0 6px;font-size:15px;font-weight:800;color:#003D90">REGRAS DO MÊS</h2>
      ${todas.map(({ r, i, tipo }) => `<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #EEF2F7;font-size:15px"><span style="width:140px;font-weight:800">${quandoTxt(r)}</span><span style="flex:1">${horarioTxt(r)}</span><button type="button" data-acao="escdel" data-t="${tipo}" data-i="${i}" style="height:38px;padding:0 12px;border-radius:8px;border:2px solid #C9D6E8;background:#FFFFFF;color:#B42318;font-family:Inter,sans-serif;font-size:14px;font-weight:700;cursor:pointer">Remover</button></div>`).join('') || '<span style="padding:8px 0;font-size:14px;color:#4A5A73">Nenhuma regra – o app cobra todas as horas.</span>'}
      <div style="display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:8px;align-items:end;margin-top:10px">
        <label style="${LAB};font-size:13px">Quando${selP('equando', [[ '6', 'Todo sábado'], ['0', 'Todo domingo'], ['1', 'Toda segunda'], ['2', 'Toda terça'], ['3', 'Toda quarta'], ['4', 'Toda quinta'], ['5', 'Toda sexta'], ['data', 'Data específica']], '6')}</label>
        <label style="${LAB};font-size:13px">Das${selP('eini', horas.map((h) => [h, h]), '22:00')}</label>
        <label style="${LAB};font-size:13px">Até${selP('efim', horas.map((h) => [h, h]), '06:00')}</label>
        <button type="button" data-acao="escadd" style="height:48px;border-radius:10px;border:0;background:#003D90;color:#FFFFFF;font-family:Inter,sans-serif;font-size:16px;font-weight:800;cursor:pointer">+ Incluir</button>
      </div>
      <label id="edatal" hidden style="${LAB};font-size:13px;margin-top:8px;max-width:260px">Data<input type="date" id="edata" min="${mes}-01" max="${ultimoDia(mes)}" value="${mes}-01" style="height:48px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:16px;font-weight:700"></label>
      <span style="margin-top:8px;font-size:13px;color:#4A5A73">Nesses horários o app não cobra reservação, qualidade nem "horas sem responsável".${ed.mud ? ' <b style="color:#B42318">Alterações ainda não salvas.</b>' : ''}</span>
    </section>
  </main>`, kRod('#/admin', `<button type="button" data-acao="escsalva" style="${KS.btPri};font-size:18px">Salvar escala de ${nomeM}</button>`));
  },
  depois() { $('#emes').onchange = (e) => ir(`#/admin/escala/${e.target.value}`); $('#equando').onchange = (e) => { $('#edatal').hidden = e.target.value !== 'data'; }; },
};

const CONDUTA_BLOCO = true; // detecção do lançamento em bloco – (14/12, Bruno) só informativo na Rastreabilidade
/* ---------- qualidade da água – correções pela administração (09/12, Bruno): qualquer dia, sem registro na rastreabilidade ---------- */
ADMR.qualcorr = {
  html(n, dia) {
    n = Number(n) || 1; dia = dia && dia <= U.hoje() ? dia : U.hoje(); const id = `${n}|${dia}`; const q = S.get('qual', id) || {}; const e1 = n === 1 ? eta1Saida(dia) : null;
    App.qc = { n, dia };
    const inp = (lado, k) => kInp(`qc_${lado}_${k}`, q[`${lado}_${k}`], INP_Q);
    const selM = (lado, k) => { const c = `${lado}_${k}`; const v = q[c]; const inc = !(v === 0 || v === 1) && q[c + 'Inc'];
      return `<select data-micro="${c}" style="${INP_Q};font-size:16px;background:#FFFFFF"><option value=""${v === 0 || v === 1 ? '' : ' selected'}>${inc ? 'incubando (sem resultado)' : '—'}</option><option value="0"${v === 0 ? ' selected' : ''}>ausente${q[c + 'Auto'] ? ' (automático)' : ''}</option><option value="1"${v === 1 ? ' selected' : ''}>PRESENTE</option></select>`; };
    const trav = (v) => `<span title="ETA 1: vem da Qualidade 2 em 2 h e do Processo" style="${INP_Q};display:flex;align-items:center;background:#EEF2F7;color:#4A5A73">${v === null || v === undefined ? '—' : typeof v === 'number' ? U.fmtNum(v) : microTxt(v) || '—'}</span>`;
    const linhas = QL.map(([k, nm, un]) => { const micro = k === 'col' || k === 'ecoli';
      const s = e1 ? trav(e1[k]) : micro ? selM('s', k) : inp('s', k); const r = micro ? selM('r', k) : inp('r', k);
      return `<div style="display:grid;grid-template-columns:150px 56px minmax(0,1fr) minmax(0,1fr);gap:8px;padding:4px 0;border-bottom:1px solid #EEF2F7;align-items:center"><b style="font-size:15px">${nm}</b><span style="font-size:13px;color:#4A5A73">${un}</span>${s}${r}</div>`; }).join('');
    return kTela(admCab('Qualidade da água – correções'), `<main data-form style="flex:1;padding:14px 28px;display:flex;flex-direction:column;gap:12px">
    <section style="background:#FFFFFF;border-radius:14px;padding:12px 16px;display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:12px;align-items:end">
      <label style="${LAB}">ETA<select id="qceta" style="height:50px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:17px;font-weight:700;background:#FFFFFF;color:#1B2A44">${ETAS.map((x, i) => `<option value="${i + 1}"${i + 1 === n ? ' selected' : ''}>${E(x)}</option>`).join('')}</select></label>
      <label style="${LAB}">Dia da coleta<input type="date" id="qcdia" value="${dia}" max="${U.hoje()}" style="height:50px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:17px;font-weight:700;color:#1B2A44;box-sizing:border-box;min-width:0"></label>
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:12px 16px;display:flex;flex-direction:column;gap:4px">
      <div style="display:grid;grid-template-columns:150px 56px minmax(0,1fr) minmax(0,1fr);gap:8px;font-size:12px;font-weight:800;color:#4A5A73;letter-spacing:.4px;padding-bottom:4px;border-bottom:2px solid #DCE3EE"><span>PARÂMETRO</span><span>UN.</span><span>SAÍDA DO RESERVATÓRIO</span><span>REDE DE DISTRIBUIÇÃO</span></div>
      ${linhas}
      <label style="${LAB};margin-top:8px">Observações<textarea id="qcobs" rows="2" style="${KS.txa}">${E(q.obs || '')}</textarea></label>
      <span style="font-size:13px;color:#4A5A73">${q.por ? `Lançado por ${E(q.por)}.` : 'Sem lançamento neste dia.'}${e1 ? ' ETA 1: a saída do reservatório vem da Qualidade 2 em 2 h e do Processo e análises (corrigir lá).' : ''} Campo apagado = valor retirado. A correção não fica registrada.</span>
    </section>
  </main>`, kRod('#/admin', `<button type="button" data-acao="qcsalva" style="${KS.btPri}">Gravar correção</button>`));
  },
  depois() { const vai = () => ir(`#/admin/qualcorr/${$('#qceta').value}/${$('#qcdia').value || U.hoje()}`); $('#qceta').onchange = vai; $('#qcdia').onchange = vai; },
};
async function salvarQualCorr() {
  const { n, dia } = App.qc; const id = `${n}|${dia}`; const ant = S.get('qual', id); const reg = { ...(ant || { id, n, dia }) };
  const lados = n === 1 ? ['r'] : ['s', 'r']; const erros = [];
  for (const lado of lados) for (const c of QP) { const k = `${lado}_${c[0]}`; const r = lerCampo(`qc_${k}`, `${lado === 's' ? 'Saída' : 'Rede'} – ${c[1]}`, c[2], c[3], false); if (r.erro) erros.push(r.erro); else if (r.v === null) delete reg[k]; else reg[k] = r.v; }
  if (erros.length) return avisar(erros.join('\n'));
  for (const el of $$('[data-micro]')) { const c = el.dataset.micro; if (el.value === '') { if (reg[c] === 0 || reg[c] === 1) { delete reg[c]; delete reg[c + 'Auto']; } } else if (String(reg[c]) !== el.value) { reg[c] = Number(el.value); delete reg[c + 'Auto']; } }
  reg.obs = $('#qcobs').value.trim();
  const temDado = Object.keys(reg).some((k) => /^(s|r)_/.test(k) && !/(Inc|IncPor|Res|por|Auto)$/.test(k)) || reg.obs;
  if (!ant && !temDado) return avisar('Nada para gravar neste dia.');
  if (!reg.por) { reg.por = CHEFIA_NOME; reg.em = U.agoraISO(); }
  await S.salvar('qual', reg); toast('Correção gravada.'); render();
}

/* ---------- liberação de contingência (09/12) ---------- */
const MOT_TARDIO = 'Lançamento depois da entrega do turno (aceito pela chefia)';
const MOTIVOS_CONT = ['Falta de energia', 'Computador / tablet com defeito', MOT_TARDIO, 'Outro (descrever)'];
// atividade real no aparelho num período (todos os servidores): lançamentos, confirmações, entradas com PIN – o que o app faz sozinho não conta
function atividadePeriodo(de, ate) {
  const nomes = [...new Set([...(S.kv.equipe || []).map((e) => e.nome), ...(S.kv.lab || []).map((e) => e.nome)].filter(Boolean))];
  const por = {}; let tot = 0, prim = null, ult = null;
  for (const n of nomes) { const m = Atividade.momentos(n, de, ate); if (m.length) { por[n] = m.length; tot += m.length; if (!prim || m[0] < prim) prim = m[0]; if (!ult || m[m.length - 1] > ult) ult = m[m.length - 1]; } }
  const pins = S.lista('log').filter((e) => (e.tipo === 'entrada' || e.tipo === 'retorno') && e.em >= de && e.em <= ate).length;
  return { tot, prim, ult, por, pins };
}
function lerContForm() {
  const c = App.ct; const de = `${$('#ctde').value}T${$('#cthde').value}:00`, ate = `${$('#ctate').value}T${$('#cthate').value}:00`;
  Object.assign(c, { dde: $('#ctde').value, hde: $('#cthde').value, date: $('#ctate').value, hate: $('#cthate').value, motivo: $('#ctmot').value, txt: $('#cttxt').value.trim() });
  const erros = [];
  if (!c.dde || !c.date) erros.push('Informe o início e o fim do período da falha.');
  else if (de >= ate) erros.push('O fim do período tem que ser depois do início.');
  else if (ate > U.agoraISO()) erros.push('O fim do período não pode ser depois de agora.');
  else if (U.minEntre(de, ate) > Contingencia.MAX_DIAS * 1440) erros.push(`Período máximo: ${Contingencia.MAX_DIAS} dias.`);
  if (!c.motivo) erros.push('Escolha o motivo.');
  if (c.motivo === 'Outro (descrever)' && c.txt.length < 10) erros.push('Descreva o que aconteceu (mínimo 10 caracteres).');
  return { de, ate, erros, chave: `${de}|${ate}|${c.motivo}|${c.txt}` };
}
ADMR.conting = {
  html() {
    const ag = U.agoraISO(); const hh = (h) => `${U.pad(h)}:00`; const horas = Array.from({ length: 24 }, (_, i) => hh(i));
    if (!App.ct) App.ct = { dde: U.addDias(U.hoje(), -1), hde: '08:00', date: U.hoje(), hate: hh(U.agora().getHours()), motivo: '', txt: '', conf: null };
    const c = App.ct; const lista = Contingencia.lista().slice().reverse();
    const selH = (id, v) => `<select id="${id}" style="height:50px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:17px;font-weight:700;background:#FFFFFF;color:#1B2A44">${horas.map((x) => `<option${x === v ? ' selected' : ''}>${x}</option>`).join('')}</select>`;
    const inpD = (id, v) => `<input type="date" id="${id}" value="${v}" max="${U.hoje()}" style="height:50px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:17px;font-weight:700;color:#1B2A44;box-sizing:border-box;min-width:0">`;
    const lanc = (id) => ['res', 'q2h', 'proc'].reduce((n, l) => n + S.lista(l).filter((r) => r.conting === id).length, 0);
    const cf = c.conf; const at = cf && cf.ativ;
    const confBox = cf && c.motivo === MOT_TARDIO ? `<div style="background:#EAF2FF;border:2px solid #9DB8E0;border-radius:12px;padding:10px 14px;font-size:15px;color:#1B2A44;line-height:1.45"><b>Lançamento depois da entrega do turno:</b> destrava as horas desse período (turnos já entregues) para lançar ou corrigir. <b>Não</b> é contingência: atraso, motivo do atraso e as pendências da entrega continuam registrados.</div>` : cf ? (at.tot ? `<div role="alert" style="background:#FDE8E7;border:2px solid #F3B8B3;border-radius:12px;padding:10px 14px;font-size:15px;color:#8A1C13;line-height:1.45"><b>⚠ O aplicativo REGISTROU ATIVIDADE nesse período:</b> ${at.tot} ${at.tot > 1 ? 'registros' : 'registro'} de servidores${at.pins ? ` e ${at.pins} ${at.pins > 1 ? 'entradas' : 'entrada'} com PIN` : ''}, de ${U.fmtDM(at.prim)} ${U.fmtHora(at.prim)} a ${U.fmtDM(at.ult)} ${U.fmtHora(at.ult)} (${Object.entries(at.por).map(([n, k]) => `${E(nomeCurto(n))} ${k}`).join(', ')}).<br>Nesse intervalo o ${APAR} estava funcionando – confira o período antes de liberar.</div>`
      : `<div style="background:#E3F1E8;border:2px solid #9CCBAE;border-radius:12px;padding:10px 14px;font-size:15px;color:#14512B;font-weight:700">✓ Nenhuma atividade no ${APAR} nesse período – compatível com a falha informada.</div>`) : '';
    const linha = (x) => { const atv = Contingencia.ativa(x, ag); const n = lanc(x.id);
      return `<div style="display:grid;grid-template-columns:86px minmax(0,1.6fr) minmax(0,1.2fr) 120px 110px;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #EEF2F7;font-size:14px;font-variant-numeric:tabular-nums">
        <b style="color:#003D90">${Contingencia.rotulo(x)}</b><span>${U.fmtDM(x.de)} ${U.fmtHora(x.de)} → ${U.fmtDM(x.ate)} ${U.fmtHora(x.ate)}<br><span style="font-size:12px;color:#5C6B82">liberada ${U.fmtDM(x.em)} ${U.fmtHora(x.em)} • ${x.ativ ? `${x.ativ.tot} registro(s) no período` : ''}</span></span>
        <span>${E(x.motivo)}${x.txt ? `<br><span style="font-size:12px;color:#5C6B82">${E(x.txt)}</span>` : ''}</span><span>${n} ${n === 1 ? 'lançamento' : 'lançamentos'}</span>
        ${atv ? `<button type="button" data-acao="ctenc" data-id="${x.id}" style="height:40px;border-radius:10px;border:2px solid #B42318;background:#FFFFFF;color:#B42318;font-family:Inter,sans-serif;font-size:14px;font-weight:800;cursor:pointer">Encerrar</button>` : `<span style="font-size:13px;color:#5C6B82">${x.encerrada ? `encerrada ${U.fmtDM(x.encerrada)}` : `venceu ${U.fmtDM(x.validoAte)}`}</span>`}</div>`; };
    return kTela(admCab('Liberação de contingência'), `<main style="flex:1;padding:16px 28px;display:flex;flex-direction:column;gap:12px">
    <section style="background:#FFFFFF;border-radius:14px;padding:14px 18px;display:flex;flex-direction:column;gap:12px">
      ${kH2('NOVA LIBERAÇÃO – PERÍODO DA FALHA')}
      <div style="display:grid;grid-template-columns:minmax(0,1fr) 120px minmax(0,1fr) 120px;gap:10px;align-items:end">
        <label style="${LAB}">Início – dia${inpD('ctde', c.dde)}</label><label style="${LAB}">Hora${selH('cthde', c.hde)}</label>
        <label style="${LAB}">Fim – dia${inpD('ctate', c.date)}</label><label style="${LAB}">Hora${selH('cthate', c.hate)}</label>
      </div>
      <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:10px;align-items:end">
        <label style="${LAB}">Motivo<select id="ctmot" style="height:50px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:17px;font-weight:700;background:#FFFFFF;color:#1B2A44"><option value="">— escolha —</option>${MOTIVOS_CONT.map((m) => `<option${m === c.motivo ? ' selected' : ''}>${m}</option>`).join('')}</select></label>
        <label style="${LAB}">O que aconteceu${c.motivo === 'Outro (descrever)' ? ' (obrigatório)' : ' (opcional)'}<input id="cttxt" maxlength="200" value="${E(c.txt)}" placeholder="ex.: queda de energia na região; fonte do computador queimou" style="height:50px;border-radius:10px;border:2px solid #C9D6E8;padding:0 12px;font-family:Inter,sans-serif;font-size:16px;color:#1B2A44;box-sizing:border-box;min-width:0"></label>
      </div>
      ${confBox}
      <div style="display:flex;gap:10px;justify-content:flex-end">
        <button type="button" data-acao="ctconf" style="height:50px;padding:0 18px;border-radius:12px;border:2px solid #003D90;background:#FFFFFF;color:#003D90;font-family:Inter,sans-serif;font-size:16px;font-weight:800;cursor:pointer">1. Conferir o período</button>
        <button type="button" data-acao="ctlib" ${cf ? '' : 'disabled'} style="height:50px;padding:0 18px;border-radius:12px;border:0;background:${cf ? '#003D90' : '#AFC0D6'};color:#FFFFFF;font-family:Inter,sans-serif;font-size:16px;font-weight:800;cursor:${cf ? 'pointer' : 'not-allowed'}">2. Liberar o lançamento (${Contingencia.VALIDADE_H} h)</button>
      </div>
      <span style="font-size:13px;color:#4A5A73">Os operadores lançam pelo "Dia da rotina" das abas Reservação, Qualidade 2 em 2 h e Processo, só dentro do período e por ${Contingencia.VALIDADE_H} h. Falha (energia/equipamento): as horas do período não geram atraso, pendência nem inconformidade – recolha as folhas em papel para conferência. "Lançamento depois da entrega": só destrava as horas de turnos já entregues; as inconformidades continuam.</span>
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:10px 18px;display:flex;flex-direction:column">
      ${kH2(`LIBERAÇÕES – ${lista.length}`)}
      ${lista.length ? lista.map(linha).join('') : '<div style="padding:10px 0;font-size:14px;color:#5C6B82">Nenhuma liberação feita.</div>'}
    </section>
  </main>`, kRod('#/admin', ''));
  },
  depois() { for (const id of ['ctde', 'cthde', 'ctate', 'cthate', 'ctmot', 'cttxt']) { const el = $(`#${id}`); if (el) el.onchange = () => { lerContForm(); App.ct.conf = null; render(); }; } },
};
async function contConferir() {
  const f = lerContForm(); if (f.erros.length) return avisar(f.erros.join('\n'));
  App.ct.conf = { chave: f.chave, ativ: atividadePeriodo(f.de, f.ate) }; render();
}
async function contLiberar() {
  const f = lerContForm(); if (f.erros.length) return avisar(f.erros.join('\n'));
  const cf = App.ct.conf; if (!cf || cf.chave !== f.chave) { App.ct.conf = null; render(); return avisar('Confira o período antes de liberar.'); }
  if (App.ct.motivo !== MOT_TARDIO && cf.ativ.tot && !(await perguntar(`O aplicativo registrou ${cf.ativ.tot} atividade(s) nesse período. Liberar mesmo assim?`, [{ t: 'Voltar', v: false, cls: 'leve' }, { t: 'Liberar mesmo assim', v: true }]))) return;
  const ag = U.agoraISO(); const ano = Number(ag.slice(0, 4)); const n = Contingencia.lista().filter((x) => x.ano === ano).length + 1;
  const c = { id: U.uid(), n, ano, de: f.de, ate: f.ate, motivo: App.ct.motivo, txt: App.ct.txt, em: ag, ...(App.ct.motivo === MOT_TARDIO ? { tardio: true } : {}), validoAte: U.addHoras(ag, Contingencia.VALIDADE_H), ativ: { tot: cf.ativ.tot, pins: cf.ativ.pins, prim: cf.ativ.prim, ult: cf.ativ.ult } };
  await S.setKV('conting', [...Contingencia.lista(), c]);
  await S.registrar('admin', 'Administração', `liberação de contingência ${Contingencia.rotulo(c)}: período ${U.fmtDM(c.de)} ${U.fmtHora(c.de)} → ${U.fmtDM(c.ate)} ${U.fmtHora(c.ate)} • motivo: ${c.motivo}${c.txt ? ` – ${c.txt}` : ''} • lançamento liberado até ${U.fmtDM(c.validoAte)} ${U.fmtHora(c.validoAte)} • atividade no período: ${c.ativ.tot} registro(s)`);
  App.ct = null; toast(`Liberação ${Contingencia.rotulo(c)} feita.`); render();
}
async function contEncerrar(id) {
  const c = Contingencia.porId(id); if (!c) return;
  if (!(await perguntar(`Encerrar a liberação ${Contingencia.rotulo(c)}? Os operadores não poderão mais lançar esse período.`, [{ t: 'Voltar', v: false, cls: 'leve' }, { t: 'Encerrar', v: true }]))) return;
  await S.setKV('conting', Contingencia.lista().map((x) => (x.id === id ? { ...x, encerrada: U.agoraISO() } : x)));
  await S.registrar('admin', 'Administração', `liberação de contingência ${Contingencia.rotulo(c)} encerrada antes do prazo`); render();
}

/* ---------- desempenho ---------- */
// (22/12/2026, Bruno) SEM PONTUALIDADE no Desempenho: o operador pode lançar a folha até o fim do turno sem perder nota.
// Contam a completude (tudo lançado), a rotina, a ENTREGA do turno, os procedimentos e a conduta (ABANDONO de turno desconta 50 cada).
const PESOS = { comp: 35, rot: 15, ent: 30, proc: 10, cond: 10 };
const DESC_ABANDONO = 50;
/* turno ABANDONADO (gravíssima – 22/12/2026): não entregue porque o colega assumiu declarando ausência, ou encerrado pelo sistema
   com a última atividade do servidor mais de 30 min antes do término previsto. Turno encerrado por contingência não conta. */
function turnoAbandonado(t) {
  const e = t.entrega; const ini = t.assumido && t.assumido > t.ini ? t.assumido : t.ini;
  if (!e) return t.fim < U.agoraISO() && !(Turno.atual() && Turno.atual().id === t.id);
  if (!e.naoEntregue) return false;
  const ne = e.naoEntregue; if (!ne.auto) return true;
  if (Contingencia.sobrepoe(t.fim, e.em)) return false;
  const ult = ne.ultimaAtividade || Atividade.ultima(t.nome, ini, e.em);
  return !(ult && U.minEntre(ult, t.fim) <= 30);
}
const IND = [['comp', 'Completude'], ['rot', 'Rotina do turno'], ['ent', 'Entrega do turno'], ['proc', 'Procedimentos'], ['cond', 'Conduta']];
function desempenho(nome, de, ate) {
  const ts = Turno.todos().filter((t) => t.nome === nome && t.ini.slice(0, 10) >= de && t.ini.slice(0, 10) <= ate && t.entrega);
  let semRE = 0, obr = 0, feitos = 0, aband = 0, rot = 0, ent = 0, pObr = 0, pOk = 0, sabObr = 0, sabOk = 0, vzObr = 0, vzOk = 0;
  const entFal = [];
  for (const t of ts) {
    const tt = { ...t, fim: Turno.fimEfetivo(t) };
    const rs = Turno.slots(tt).filter((s) => !Escala.semOperador(Hora.ISO(s.dia, s.h)) && !Contingencia.cobre(Hora.ISO(s.dia, s.h))); const qs = rs.filter((s) => s.h % 2 === 1); const ps = Turno.processos(tt).filter((p) => !Contingencia.sobrepoe(p.janela.ini, p.janela.fim));
    // turno encerrado automaticamente por causa de uma falha liberada como contingência: fora de "rotina" e "entrega" (09/12)
    const porCont = !!(t.entrega.naoEntregue && t.entrega.naoEntregue.auto && Contingencia.sobrepoe(t.fim < t.entrega.em ? t.fim : t.ini, t.entrega.em)); if (porCont) semRE++;
    obr += rs.length + qs.length + ps.length; feitos += rs.filter((s) => Res.get(s.dia, s.h)).length + qs.filter((s) => Q2.get(s.dia, s.h)).length + ps.filter((p) => Proc.get(p.dia, p.t)).length;
    // (22/12) sem pontualidade: a hora real continua só na Rastreabilidade. Abandono de turno desconta na Conduta.
    if (!porCont && turnoAbandonado(t)) aband++;
    if (!porCont && t.ciencia && t.entrega && !t.entrega.naoEntregue) rot++;
    if (porCont) { /* contingência: fora de rotina e entrega */ } else if (!t.entrega.naoEntregue && !(t.entrega.pend || []).length && !(t.lacuna && t.lacuna.op === 'nao') && (Turno.horasJornada(tt) >= 6 || t.just6h || t.entrega.just)) ent++; else entFal.push(U.fmtDM(t.ini));
    // procedimentos: contagem de estoque do sábado no turno e conferência da dosagem depois da troca de vazão
    for (let d = t.ini.slice(0, 10); d <= tt.fim.slice(0, 10); d = U.addDias(d, 1)) { const s8 = `${d}T08:00:00`; if (U.parseData(d).getDay() === 6 && s8 >= t.ini && s8 < tt.fim) { sabObr++; if (S.lista('estoque').some((x) => x.em >= s8 && x.em <= tt.fim)) sabOk++; } }
    for (const v of S.lista('vazao')) if (v.em >= t.ini && v.em < tt.fim && v.por === nome) { vzObr++; if (S.lista('dosagem').some((x) => x.em >= v.em && x.em <= tt.fim)) vzOk++; }
  }
  pObr = sabObr + vzObr; pOk = sabOk + vzOk;
  // (14/12, Bruno) lançamento em bloco só informativo; (22/12, Bruno) ABANDONO de turno é gravíssimo e desconta na Conduta
  const pc = (a, b) => (b ? Math.round((100 * a) / b) : 100);
  const ind = { comp: pc(feitos, obr), rot: pc(rot, ts.length - semRE), ent: pc(ent, ts.length - semRE), proc: pc(pOk, pObr), cond: Math.max(0, 100 - DESC_ABANDONO * aband) };
  const nota = Math.round(Object.entries(PESOS).reduce((s, [k, p]) => s + p * ind[k], 0) / 10) / 10;
  return { nome, turnos: ts.length, ind, nota, det: {
    comp: `${feitos} de ${obr} lançamentos obrigatórios das horas assumidas, feitos até a entrega do turno (lançar no fim do turno não perde nota) • horas sem operador da escala não contam`,
    rot: `${rot} de ${ts.length - semRE} turnos com ciência da rotina no início e entrega da ETA conferida`,
    ent: `${ent} de ${ts.length - semRE} sem pendência, sem lacuna e com 6 h ou mais (ou justificado)${entFal.length ? ` • ${entFal.slice(0, 4).join(', ')}` : ''}`,
    proc: pObr ? `${pOk} de ${pObr} – contagem de sábado ${sabOk} de ${sabObr} no prazo; aviso de troca de vazão respondido ${vzOk} de ${vzObr}` : 'sem procedimentos cobrados no período',
    cond: aband ? `${aband} ABANDONO${aband > 1 ? 'S' : ''} DE TURNO (gravíssima): −${DESC_ABANDONO} cada` : 'nenhum abandono de turno • lançamento em bloco é só informativo e não desconta',
  } };
}
const FAIXA = (n) => (n >= 90 ? ['Excelente', '#E3F1E8', '#14512B'] : n >= 80 ? ['Bom', '#EAF2FF', '#003D90'] : n >= 70 ? ['Regular', '#FFF1D6', '#7A4B00'] : ['Abaixo do esperado', '#FDE8E7', '#B42318']);
const corInd = (v) => (v >= 90 ? '#14512B' : v >= 80 ? '#003D90' : v >= 70 ? '#7A4B00' : '#B42318');
function classificar(de, ate, min) {
  const rs = Equipe.ativos().map((e) => desempenho(e.nome, de, ate)).filter((r) => r.turnos > 0);
  const ok = rs.filter((r) => r.turnos >= min).sort((a, b) => b.nota - a.nota); const fora = rs.filter((r) => r.turnos < min);
  let pos = 0, ant = null; ok.forEach((r, i) => { if (r.nota !== ant) pos = i + 1; r.pos = pos; ant = r.nota; });
  return [...ok, ...fora];
}
function tabelaClass(rs, sel, min, base) {
  const cab = ['Pos.', 'Servidor', 'Turn.', 'Compl.', 'Rotina', 'Entr.', 'Proc.', 'Cond.', 'Nota', 'Faixa'].map((c) => celT(c, T_CAB)).join('');
  return `<div style="display:grid;grid-template-columns:38px minmax(0,2.5fr) 46px repeat(5,minmax(0,.8fr)) 50px minmax(0,1.3fr);font-size:12.5px;border:1px solid #DCE3EE;border-radius:10px;overflow:hidden">${cab}${rs.map((r) => {
    const s = r.nome === sel; const st = s ? T_SEL : T_LIN; const cls = r.turnos >= min; const [f, bg, c] = cls ? FAIXA(r.nota) : [`mín. ${min}`, '#F3F6FA', '#5C6B82'];
    return `<a href="${base}/${encodeURIComponent(r.nome)}" style="display:contents;color:inherit;text-decoration:none">${celT(cls ? `${r.pos}º` : '—', st + ';font-weight:800')}${celT(`${s ? '› ' : ''}${E(r.nome)}`, st, 'left')}${celT(r.turnos, st)}${IND.map(([k]) => celT(cls ? r.ind[k] : '—', st)).join('')}${celT(cls ? U.fmtNum(r.nota, 1) : '—', st + ';font-weight:800')}${celT(f, `background:${bg};color:${c};font-weight:800`)}</a>`;
  }).join('') || `<span style="grid-column:1 / -1;padding:10px;font-size:14px;color:#4A5A73">Nenhum turno entregue no período.</span>`}</div>`;
}
ADMR.desempenho = {
  html(per, sel) {
    per = per || U.hoje().slice(0, 7); if (per.length === 4) return ADMR.desempenhoano.html(per, sel);
    const de = `${per}-01`, ate = ultimoDia(per); const min = 8;
    const rs = classificar(de, ate, min); sel = sel ? decodeURIComponent(sel) : (rs.find((r) => r.turnos >= min) || rs[0] || {}).nome;
    const r = rs.find((x) => x.nome === sel);
    const av = (S.kv.avalChefia || {})[`${per}|${sel}`] || {};
    const crit = [['atend', 'Atendimento'], ['inic', 'Iniciativa'], ['zelo', 'Zelo com equipamentos'], ['equipe', 'Trabalho em equipe']];
    const prazo = `${mesMais(per, 1)}-10`;
    const detSec = r ? `<section style="background:#FFFFFF;border:2px solid #003D90;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:4px">
      <h2 style="margin:0 0 2px;font-size:15px;font-weight:800;color:#003D90">${E(r.nome.toUpperCase())} – DE ONDE VEM A NOTA ${U.fmtNum(r.nota, 1)}${r.turnos < min ? ` (${r.turnos} turnos – abaixo do mínimo de ${min})` : ''}</h2>
      ${IND.map(([k, n]) => `<div style="display:grid;grid-template-columns:140px 40px 58px minmax(0,1fr);gap:8px;align-items:baseline;padding:5px 0;border-bottom:1px solid #EEF2F7;font-size:13.5px"><b>${n}</b><span style="font-weight:800;color:${corInd(r.ind[k])}">${r.ind[k]}</span><span style="color:#4A5A73;font-size:12px">peso ${PESOS[k]}</span><span>${E(r.det[k])}</span></div>`).join('')}
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:6px">
      <h2 style="margin:0;font-size:15px;font-weight:800;color:#003D90">AVALIAÇÃO COMPLEMENTAR – SEPARADA DA NOTA OBJETIVA <span style="font-size:12px;font-weight:600;color:#4A5A73">1 a 5, com descrição de cada nível</span></h2>
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px">${crit.map(([k, n]) => `<label style="border:2px solid #DCE3EE;border-radius:10px;padding:6px 10px;display:flex;flex-direction:column;gap:2px"><span style="font-size:12px;font-weight:700;color:#4A5A73">${n}</span><select data-aval="${k}" style="border:0;padding:0;font-family:Inter,sans-serif;font-size:20px;font-weight:800;color:#1B2A44;background:transparent;appearance:none;-webkit-appearance:none">${['—', '1 – insuficiente', '2 – precisa melhorar', '3 – adequado', '4 – bom', '5 – excelente'].map((t, i) => `<option value="${i || ''}"${String(av[k] || '') === String(i || '') ? ' selected' : ''}>${i ? t : '—'}</option>`).join('')}</select></label>`).join('')}</div>
      <label style="font-size:13px;display:flex;gap:6px;align-items:center">Justificativa:<input data-aval="just" value="${E(av.just || '')}" placeholder="escreva aqui" style="flex:1;border:0;border-bottom:1px solid #C9D6E8;font-family:Inter,sans-serif;font-size:13px;font-style:italic;padding:4px 0;color:#1B2A44"></label>
      <span style="font-size:13px;color:#4A5A73">Contestação do servidor: até ${U.fmtData(prazo)} • ${av.contest ? E(av.contest) : 'nenhuma registrada'}</span>
    </section>` : '';
    return kTela(admCab('Desempenho dos servidores'), `<main style="flex:1;padding:14px 24px;display:flex;flex-direction:column;gap:10px">
    <section style="background:#FFFFFF;border-radius:14px;padding:14px 16px;display:flex;align-items:end;gap:12px">
      <label style="flex:1;${KS.lab6}">Mês${selGrande('dmes', mesesAte(U.hoje().slice(0, 7), 12).reverse().map((m) => `<option value="${m}"${m === per ? ' selected' : ''}>${mesNome(m)}</option>`).join(''), 'Mês')}</label>
      ${alternar([['Mês', '', true], ['Anual', `#/admin/desempenho/${per.slice(0, 4)}`, false]])}
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:6px">
      <h2 style="margin:0;font-size:15px;font-weight:800;color:#003D90">CLASSIFICAÇÃO – ${mesNome(per).toUpperCase()} <span style="font-size:12px;font-weight:600;color:#4A5A73">indicadores em % (0 a 100)</span></h2>
      ${tabelaClass(rs, sel, min, `#/admin/desempenho/${per}`)}
      <span style="font-size:12px;color:#4A5A73">Faixas: Excelente ≥ 90 • Bom 80–89 • Regular 70–79 • Abaixo do esperado &lt; 70. Notas iguais = mesma posição. Mínimo de 8 turnos no mês (60 no ano) para classificar.</span>
    </section>
    ${detSec}
  </main>`, `<footer style="padding:12px 24px 18px;background:#FFFFFF;border-top:1px solid #DCE3EE;display:flex;gap:14px;position:sticky;bottom:0"><button type="button" data-acao="voltar" data-para="#/admin" style="${KS.btVoltar};height:58px">Voltar</button><button type="button" data-acao="imprimir" style="${KS.btPri};height:58px;font-size:17px">Relatório de desempenho (PDF)</button></footer>`);
  },
  depois(per, sel) {
    if (per && per.length === 4) return;
    $('#dmes').onchange = (e) => ir(`#/admin/desempenho/${e.target.value}`);
    per = per || U.hoje().slice(0, 7);
    $$('[data-aval]').forEach((el) => el.addEventListener('change', async () => {
      const nome = decodeURIComponent(sel || '') || (classificar(`${per}-01`, ultimoDia(per), 8)[0] || {}).nome; if (!nome) return;
      const all = { ...(S.kv.avalChefia || {}) }; const k = `${per}|${nome}`; const r = { ...(all[k] || {}) }; r[el.dataset.aval] = el.value; r.em = U.agoraISO(); all[k] = r;
      await S.setKV('avalChefia', all); await S.registrar('admin', 'Administração', `avaliação complementar ${per} – ${nome}: ${el.dataset.aval} = ${el.value || '—'}`); toast('Avaliação salva.');
    }));
  },
};
ADMR.desempenhoano = {
  html(ano, sel) {
    ano = ano || U.hoje().slice(0, 4); const min = 60;
    const rs = classificar(`${ano}-01-01`, `${ano}-12-31`, min); sel = sel ? decodeURIComponent(sel) : null;
    const anos = [...new Set([Number(U.hoje().slice(0, 4)) - 1, Number(U.hoje().slice(0, 4)), Number(ano)])].sort();
    const ms = Array.from({ length: 12 }, (_, i) => `${ano}-${U.pad(i + 1)}`);
    const nomes = rs.map((r) => r.nome);
    const mesCab = ['Servidor', ...U.mesAbrev.map((x) => x.charAt(0) + x.slice(1).toLowerCase()), 'Ano'].map((c, i) => celT(c, T_CAB, i ? 'center' : 'left', '7px 3px', ';border-right:1px solid #F3F6FA')).join('');
    const mesLin = nomes.map((n) => { const anoR = rs.find((r) => r.nome === n);
      return celT(E(n), T_LIN, 'left', '7px 3px', ';border-right:1px solid #F3F6FA') + ms.map((m) => { if (m > U.hoje().slice(0, 7)) return celT('', T_LIN, 'center', '7px 3px', ';border-right:1px solid #F3F6FA'); const d = desempenho(n, `${m}-01`, ultimoDia(m)); if (d.turnos < 8) return celT('—', 'background:#FFFFFF;color:#8798B0;font-weight:600', 'center', '7px 3px', ';border-right:1px solid #F3F6FA'); const [, bg, c] = FAIXA(d.nota); return celT(U.fmtNum(Math.round(d.nota)), `background:${bg};color:${c};font-weight:800`, 'center', '7px 3px', ';border-right:1px solid #F3F6FA'); }).join('') +
        (anoR.turnos >= min ? celT(U.fmtNum(anoR.nota, 1), `background:${FAIXA(anoR.nota)[1]};color:${FAIXA(anoR.nota)[2]};font-weight:800`, 'center', '7px 3px') : celT('—', 'background:#F3F6FA;color:#5C6B82;font-weight:800', 'center', '7px 3px')); }).join('');
    return kTela(admCab('Desempenho dos servidores'), `<main style="flex:1;padding:14px 24px;display:flex;flex-direction:column;gap:10px">
    <section style="background:#FFFFFF;border-radius:14px;padding:14px 16px;display:flex;align-items:end;gap:12px">
      <label style="flex:1;${KS.lab6}">Ano${selGrande('dano', anos.map((a) => `<option value="${a}"${String(a) === String(ano) ? ' selected' : ''}>${a}${String(a) === U.hoje().slice(0, 4) ? ` (até ${U.meses[Number(U.hoje().slice(5, 7)) - 1].toLowerCase()})` : ''}</option>`).join(''), 'Ano')}</label>
      ${alternar([['Mês', `#/admin/desempenho/${ano === U.hoje().slice(0, 4) ? U.hoje().slice(0, 7) : `${ano}-12`}`, false], ['Anual', '', true]])}
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:6px">
      <h2 style="margin:0;font-size:15px;font-weight:800;color:#003D90">CLASSIFICAÇÃO ANUAL – ${ano} <span style="font-size:12px;font-weight:600;color:#4A5A73">indicadores do ano = cumpridos ÷ obrigatórios do ano</span></h2>
      ${tabelaClass(rs, sel, min, `#/admin/desempenho/${ano}`)}
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:6px">
      <h2 style="margin:0;font-size:15px;font-weight:800;color:#003D90">NOTA MÊS A MÊS – ${ano}</h2>
      ${nomes.length ? `<div style="display:grid;grid-template-columns:minmax(0,2.4fr) repeat(12,minmax(0,.55fr)) minmax(0,.8fr);font-size:12px;border:1px solid #DCE3EE;border-radius:10px;overflow:hidden">${mesCab}${mesLin}</div>` : '<span style="font-size:14px;color:#4A5A73">Nenhum turno entregue no ano.</span>'}
      <span style="font-size:12px;color:#4A5A73">Cores pelas faixas: verde Excelente • azul Bom • amarelo Regular • vermelho Abaixo do esperado • — mês sem amostra mínima</span>
    </section>
  </main>`, `<footer style="padding:12px 24px 18px;background:#FFFFFF;border-top:1px solid #DCE3EE;display:flex;gap:14px;position:sticky;bottom:0"><button type="button" data-acao="voltar" data-para="#/admin" style="${KS.btVoltar};height:58px">Voltar</button><button type="button" data-acao="imprimir" style="${KS.btPri};height:58px;font-size:17px">Relatório anual de desempenho (PDF)</button></footer>`);
  },
};
ADMR.desempenho.depoisAno = () => { const d = $('#dano'); if (d) d.onchange = (e) => ir(`#/admin/desempenho/${e.target.value}`); };
const _depDes = ADMR.desempenho.depois; ADMR.desempenho.depois = (per, sel) => { if (per && per.length === 4) return ADMR.desempenho.depoisAno(); return _depDes(per, sel); };

/* ---------- fim do mês ---------- */
function baixar(blob, nome) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }
async function compartilhar(arqs) {
  const fs = arqs.map(({ blob, nome }) => new File([blob], nome, { type: blob.type }));
  if (navigator.canShare && navigator.canShare({ files: fs })) { try { await navigator.share({ files: fs, title: arqs.map((x) => x.nome).join(' + ') }); return 'ok'; } catch (e) { return 'cancelado'; } }
  arqs.forEach(({ blob, nome }) => baixar(blob, nome)); return 'baixado';
}
function mesFicha() { const h = U.hoje(); return Number(h.slice(8, 10)) <= 10 ? mesMais(h.slice(0, 7), -1) : h.slice(0, 7); }
function conferenciaMes(mes) {
  const de = `${mes}-01`, ate = ultimoDia(mes) < U.hoje() ? ultimoDia(mes) : U.hoje(); const agora = U.agoraISO();
  const dias = []; for (let d = de; d <= ate; d = U.addDias(d, 1)) dias.push(d);
  const horasR = []; const horasQ = [];
  for (const d of dias) for (let h = 1; h <= 24; h++) { const iso = Hora.ISO(d, h); if (iso > agora || Escala.semOperador(iso)) continue; horasR.push([d, h]); if (h % 2 === 1) horasQ.push([d, h]); }
  const fR = horasR.filter(([d, h]) => !Res.get(d, h)); const fQ = horasQ.filter(([d, h]) => !Q2.get(d, h));
  const procs = []; for (const d of dias) for (let k = 0; k < 4; k++) if (Hora.janelaTurno(d, k).fim <= agora) procs.push([d, k]);
  const fP = procs.filter(([d, k]) => !Proc.get(d, k)); const alF = dias.filter((d) => (Diaria.get(d) || {}).alF !== undefined).length;
  const noMes = (iso) => iso && iso.slice(0, 7) === mes;
  const consDias = new Set(S.lista('consumo').filter((c) => noMes(c.dia)).map((c) => c.dia)).size;
  const filt = S.lista('filtros').filter((x) => noMes(x.data)).length; const clo = S.lista('cloro').filter((x) => noMes(x.em)).length; const floc = S.lista('floc').filter((x) => noMes(x.data)).length;
  const rec = S.lista('recalque').filter((x) => noMes(x.ligou)).length; const he = S.lista('horas').filter((x) => noMes(x.data)).length;
  const qual = S.lista('qual').filter((x) => noMes(x.dia)); const colPend = coliformesPend().filter((x) => noMes(x.dia));
  const flocAb = S.lista('floc').filter((x) => noMes(x.data) && !x.fim).length;
  const ok = ['Completo', '#1E6B3A'];
  const it = [
    ['Qualidade 2 em 2 h', `${horasQ.length - fQ.length} de ${horasQ.length}`, fQ.length ? [`${fQ.length} faltando`, '#B42318'] : ok],
    ['Reservação hora a hora', `${horasR.length - fR.length} de ${horasR.length}`, fR.length ? [`${fR.length} faltando`, '#B42318'] : ok],
    ['Processo por turno + Al filtrada', `${procs.length - fP.length} de ${procs.length}`, fP.length ? [`${fP.length} faltando`, '#B42318'] : alF < dias.length ? [`Al filtrada: ${alF} de ${dias.length} dias`, '#B45309'] : ok],
    ['Produtos químicos (soma dos turnos)', `${consDias} ${consDias === 1 ? 'dia' : 'dias'}`, consDias < dias.length ? [`${dias.length - consDias} ${dias.length - consDias === 1 ? 'dia' : 'dias'} sem consumo`, '#B45309'] : ok],
    ['Lavagem de filtros', `${filt} ${filt === 1 ? 'lavagem' : 'lavagens'}`, ok],
    ['Cloro gás – trocas', `${clo} ${clo === 1 ? 'troca' : 'trocas'}`, ok],
    ['Floculadores / decantadores', `${floc} ${floc === 1 ? 'serviço' : 'serviços'}`, flocAb ? [`${flocAb} sem término`, '#B45309'] : ok],
    ['Recalque Rio Maior', `${rec} ${rec === 1 ? 'acionamento' : 'acionamentos'}`, ok],
    ['Horas adicionais (para o documento de assinatura)', `${he} ${he === 1 ? 'lançamento' : 'lançamentos'}`, ok],
    ['Qualidade da água (ETAs 1 a 10, coliformes e metais da ETA 1)', `${qual.length} dias-ETA`, colPend.length ? [`${colPend.length} coliforme${colPend.length > 1 ? 's' : ''} pendente${colPend.length > 1 ? 's' : ''} (${[...new Set(colPend.map((x) => U.fmtDM(x.dia)))].join(', ')})`, '#B45309'] : ok],
  ];
  const lg = S.lista('log').filter((e) => noMes(e.em));
  const atr = lg.filter((e) => e.tipo === 'lancamento' && e.ref && /^qualidade 2 em 2 h/.test(e.det || '') && U.minEntre(e.ref, e.em) > TOL_Q2H).length; const corr = lg.filter((e) => e.tipo === 'correcao').length;
  return { it, atr, corr, fR };
}
ADMR.fimmes = {
  depois() { $('#fmmes').onchange = (e) => ir(`#/admin/fimmes/${e.target.value}`); },
  html(mesSel) {
    const mes = mesSel || mesFicha(); const c = conferenciaMes(mes); App.fm = { mes, gerado: null };
    const cab = `<header style="background:#1E6B3A;color:#FFFFFF;padding:16px 28px;display:flex;align-items:center;gap:16px">
    <a href="#/admin" data-acao="voltar" data-para="#/admin" aria-label="Voltar à administração" style="width:46px;height:46px;border-radius:12px;background:#2E8550;display:flex;align-items:center;justify-content:center;flex:none">${K_SETA}</a>
    <div style="flex:1;display:flex;flex-direction:column;gap:2px"><div style="font-size:22px;font-weight:800">Fim do mês – exportar</div><div style="font-size:14px;color:#D6F0DF">🔒 Acesso restrito • ${E(CHEFIA_NOME)}</div></div>
    <label style="display:flex;flex-direction:column;gap:2px;font-size:12px;color:#D6F0DF">Mês<select id="fmmes" style="height:44px;border-radius:10px;border:0;padding:0 10px;font-family:Inter,sans-serif;font-size:17px;font-weight:700;color:#1B2A44;background:#FFFFFF">${mesesAte(U.hoje().slice(0, 7), 12).reverse().map((m) => `<option value="${m}"${m === mes ? ' selected' : ''}>${mesNome(m)}</option>`).join('')}</select></label></header>`;
    return kTela(cab, `<main style="flex:1;padding:16px 28px;display:flex;flex-direction:column;gap:12px">
    <section style="background:#FFFFFF;border-radius:14px;padding:12px 16px;display:flex;flex-direction:column">
      <h2 style="margin:4px 0 6px;font-size:15px;font-weight:700;letter-spacing:.6px;color:#003D90">CONFERÊNCIA DO MÊS</h2>
      ${c.it.map(([n, q, [s, cor]]) => `<div style="display:grid;grid-template-columns:minmax(0,1fr) 150px 150px;gap:10px;padding:9px 0;border-bottom:1px solid #EEF2F7;font-size:15px;align-items:center"><span style="font-weight:700">${n}</span><span style="font-variant-numeric:tabular-nums">${q}</span><span style="font-weight:800;color:${cor}">${s}</span></div>`).join('')}
    </section>
    <section style="background:#FFFFFF;border-radius:14px;padding:14px 16px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">
      <div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:26px;font-weight:800;color:#B45309">${c.atr}</span><span style="font-size:13px;color:#4A5A73">lançamentos com atraso (hora real registrada)</span></div>
      <div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:26px;font-weight:800;color:#4B2A99">${c.corr}</span><span style="font-size:13px;color:#4A5A73">correções registradas</span></div>
      <div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:26px;font-weight:800;color:${c.fR.length ? '#B42318' : '#1E6B3A'}">${c.fR.length}</span><span style="font-size:13px;color:#4A5A73">${c.fR.length ? `reservação faltando: ${c.fR.slice(0, 2).map(([d, h]) => `${U.fmtDM(d)} às ${Hora.rotulo(h)}`).join(', ')}${c.fR.length > 2 ? '…' : ''}` : 'reservação faltando'}</span></div>
    </section>
    <button type="button" data-acao="gerarficha" style="height:72px;border-radius:14px;border:0;background:#1E6B3A;color:#FFFFFF;font-family:Inter,sans-serif;font-size:20px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:12px;cursor:pointer"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2"><path d="M12 3v12"></path><path d="M7 10l5 5 5-5"></path><path d="M4 20h16"></path></svg>Gerar a ficha de ${mesNome(mes)}</button>
    <section id="fmenvio" hidden style="background:#FFFFFF;border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:8px">
      <div style="font-size:16px;font-weight:800;color:#1E6B3A">FICHAS_DIGITAIS_OPERACIONAL_ETA1.xlsx</div>
      <div style="font-size:14px;color:#4A5A73;line-height:1.45">Vai junto a FICHAS_DIGITAIS_QUALIDADE_ETAs.xlsx.</div>
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">
        <button type="button" data-acao="enviar" data-m="baixar" style="height:56px;border-radius:12px;border:0;background:#003D90;font-family:Inter,sans-serif;font-size:16px;font-weight:800;color:#FFFFFF;cursor:pointer">Salvar no ${APAR}</button>
        <button type="button" data-acao="enviar" data-m="email" style="height:56px;border-radius:12px;border:2px solid #C9D6E8;background:#FFFFFF;font-family:Inter,sans-serif;font-size:16px;font-weight:700;color:#1B2A44;cursor:pointer">E-mail</button>
        <button type="button" data-acao="enviar" data-m="whats" style="height:56px;border-radius:12px;border:2px solid #1E8E4E;background:#E3F1E8;font-family:Inter,sans-serif;font-size:16px;font-weight:800;color:#14512B;cursor:pointer">WhatsApp</button>
        <button type="button" data-acao="enviar" data-m="share" style="height:56px;border-radius:12px;border:2px solid #C9D6E8;background:#FFFFFF;font-family:Inter,sans-serif;font-size:16px;font-weight:700;color:#1B2A44;cursor:pointer">Compartilhar</button>
      </div>
      <div style="font-size:13px;color:#14512B">${PC ? '<b>Salvar no computador:</b> fica em Downloads; mova para a pasta RECEBIDAS. <b>E-mail, WhatsApp, Compartilhar:</b> o arquivo é salvo e o app abre; anexe o arquivo baixado.' : '<b>Salvar no tablet:</b> fica em Downloads; copie para o PC pelo cabo USB. <b>E-mail, WhatsApp, Compartilhar:</b> o arquivo é salvo e o app abre; anexe em 📎 › Documento. No PC: salvar em RECEBIDAS.'}</div>
      <div id="fmmsg" hidden style="font-size:14px;font-weight:700;color:#0B3570;background:#EAF2FF;border-radius:10px;padding:8px 12px"></div>
    </section>
  </main>`, `<footer style="padding:14px 28px 18px;background:#FFFFFF;border-top:1px solid #DCE3EE;display:flex;gap:14px"><button type="button" data-acao="voltar" data-para="#/admin" style="${KS.btVoltar}">Voltar</button></footer>${kCred().replace('padding:6px 24px 12px', 'padding:10px 28px 18px')}`);
  },
};
async function gerarFicha(b) {
  const ano = Number(App.fm.mes.slice(0, 4)); b.disabled = true; const t = b.innerHTML; b.lastChild.textContent = 'Gerando as fichas…';
  try { const op = await Ficha.gerar('oper', ano); const ql = await Ficha.gerar('qual', ano); App.fm.gerado = [op, ql]; await S.registrar('exportacao', 'Administração', `${op.nome} + ${ql.nome} (${ano}) gerados`); $('#fmenvio').hidden = false; $('#fmenvio').scrollIntoView({ behavior: 'smooth' }); b.innerHTML = t.replace(/Gerar a ficha de/, '✓ Fichas geradas –'); }
  catch (e) { b.innerHTML = t; await avisar(window.MODO_DEMO ? 'Na demonstração as fichas não são geradas – os modelos da ficha só vêm no aplicativo instalado.' : `Erro ao gerar a ficha: ${e.message}`); }
  b.disabled = false;
}
async function enviarFicha(modo) {
  const g = App.fm.gerado; if (!g) return; const el = $('#fmmsg'); el.hidden = false; const nomes = g.map((x) => x.nome).join(' e ');
  await S.registrar('exportacao', 'Administração', `${nomes} – ${modo}`);
  if (modo === 'baixar') { g.forEach((x) => baixar(x.blob, x.nome)); el.textContent = `${nomes} salvos em Downloads.`; }
  else if (modo === 'share') { const r = await compartilhar(g); el.textContent = r === 'ok' ? 'Enviado.' : r === 'cancelado' ? 'Cancelado.' : `${nomes} salvos em Downloads (este ${APAR} não compartilha planilha direto).`; }
  else { g.forEach((x) => baixar(x.blob, x.nome)); el.innerHTML = `${E(nomes)} salvos em Downloads. ${modo === 'email' ? `<a href="mailto:?subject=${encodeURIComponent(`Fichas ETA 1 – ${mesNome(App.fm.mes)}`)}">Abrir o e-mail</a> e anexar os arquivos.` : '<a href="whatsapp://send">Abrir o WhatsApp</a> e anexar em 📎 › Documento.'}`; }
}

/* ---------- cópia de segurança ---------- */
ADMR.copia = {
  html() {
    const ult = S.kv.ultimaCopia;
    return kTela(admCab('Cópia de segurança'), `<main style="flex:1;padding:24px 28px;display:flex;flex-direction:column;gap:14px">
    <section style="background:#FFFFFF;border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:12px">
      ${kH2(`SALVAR TODOS OS DADOS DO ${APAR.toUpperCase()} NUM ARQUIVO`)}
      <span style="font-size:15px;color:#4A5A73">${ult ? `Última cópia: ${U.fmtData(ult)} às ${U.fmtHora(ult)}` : 'Nenhuma cópia feita ainda'} • faça uma por semana e guarde fora do ${APAR}.</span>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px">${BT_AZ('copia', 'Salvar cópia agora', 'height:60px;font-size:18px')}<button type="button" data-acao="copiashare" style="height:60px;border-radius:12px;border:2px solid #003D90;background:#FFFFFF;color:#003D90;font-family:Inter,sans-serif;font-size:18px;font-weight:800;cursor:pointer">Enviar cópia</button></div>
    </section>
    <section style="background:#FFF8E6;border:3px solid #E0A100;border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:12px">
      <span style="font-size:15px;font-weight:800;color:#7A4B00">RESTAURAR UMA CÓPIA – substitui todos os dados deste ${APAR}</span>
      <input type="file" id="arqcopia" accept=".json,application/json" style="font-family:Inter,sans-serif;font-size:16px;padding:12px;border:2px solid #E0A100;border-radius:10px;background:#FFFFFF">
      <button type="button" data-acao="restaurar" style="height:58px;border-radius:12px;border:0;background:#B42318;color:#FFFFFF;font-family:Inter,sans-serif;font-size:18px;font-weight:800;cursor:pointer">Restaurar a cópia</button>
    </section>
  </main>`, kRod('#/admin'));
  },
};
async function fazerCopia(enviar) {
  const d = { app: 'SAMAE ETA 1', versao: VERSAO, aparelho: APAR, gerado: U.agoraISO(), kv: { ...S.kv, sessao: null }, m: S.m };
  const blob = new Blob([JSON.stringify(d)], { type: 'application/json' }); const nome = `COPIA_ETA1_${U.hoje()}.json`;
  if (enviar) await compartilhar([{ blob, nome }]); else baixar(blob, nome);
  await S.setKV('ultimaCopia', U.agoraISO()); await S.registrar('admin', 'Administração', 'cópia de segurança'); toast('Cópia gerada.'); render();
}
async function restaurar() {
  const f = $('#arqcopia').files[0]; if (!f) return avisar('Escolha o arquivo da cópia.');
  let d; try { d = JSON.parse(await f.text()); } catch (e) { return avisar('Arquivo inválido.'); }
  if (d.app !== 'SAMAE ETA 1') return avisar('Este arquivo não é uma cópia do aplicativo da ETA 1.');
  if (!(await perguntar(`Restaurar a cópia de ${U.fmtData(d.gerado)} às ${U.fmtHora(d.gerado)}? Os dados atuais deste ${APAR} serão substituídos.`, [{ t: 'Voltar', v: false, cls: 'leve' }, { t: 'Restaurar', v: true, cls: 'verm' }]))) return;
  for (const l of LOJAS) await DB.limpar(l);
  for (const [k, v] of Object.entries(d.kv)) if (k !== 'sessao') await DB.put('kv', v, k);
  for (const [l, regs] of Object.entries(d.m)) for (const r of Object.values(regs)) await DB.put(l, r);
  S.kv = {}; S.m = {}; await S.carregar(); await S.registrar('admin', 'Administração', `cópia restaurada (${d.gerado})`); toast('Cópia restaurada.'); ir('#/admin');
}

/* ---------- trocar a senha ---------- */
ADMR.trocasenha = {
  html() {
    const inp = (id, rot) => `<label style="${KS.lab6}">${rot}<input type="password" id="${id}" maxlength="10" autocomplete="off" style="height:58px;box-sizing:border-box;border-radius:12px;border:3px solid #003D90;padding:0 16px;font-family:Inter,sans-serif;font-size:22px;font-weight:800;letter-spacing:4px;color:#1B2A44;width:100%"></label>`;
    return kTela(admCab('Trocar a senha da administração'), `<main style="flex:1;padding:40px 90px;display:flex;flex-direction:column;gap:16px">
    <section style="background:#FFFFFF;border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:14px"><h2 style="margin:0;font-size:18px;font-weight:800;color:#003D90">1. SENHA ATUAL</h2>${inp('s0', 'Senha atual da administração')}</section>
    <section style="background:#FFFFFF;border-radius:16px;padding:24px 28px;display:flex;flex-direction:column;gap:14px"><h2 style="margin:0;font-size:18px;font-weight:800;color:#003D90">2. NOVA SENHA DA ADMINISTRAÇÃO</h2>${inp('s1', '10 caracteres – letras e números')}${inp('s2', 'Digite de novo')}<div id="schk" style="display:flex;gap:16px;flex-wrap:wrap;font-size:14px;font-weight:700"></div></section>
    <span style="font-size:14px;color:#7A4B00;background:#FFF8E6;border:3px solid #E0A100;border-radius:16px;padding:14px 20px;font-weight:700">3. Depois de trocar, o app mostra um NOVO código de recuperação – o anterior deixa de valer.</span>
  </main>`, kRod('#/admin', kBtPri('Trocar a senha', 'trocasenha')));
  },
  depois() { const sc = () => { $('#schk').innerHTML = checksSenha($('#s1').value, $('#s2').value); }; $$('#s1,#s2').forEach((x) => x.addEventListener('input', sc)); sc(); },
};

/* ---------- eventos ---------- */
document.addEventListener('click', async (ev) => {
  const b = ev.target.closest('[data-acao]'); if (!b) return; const a = b.dataset.acao;
  if (rota().nome === 'admin' && adminOk()) renovarAdmin();
  if (a === 'olho') { const i = $(`#${b.dataset.alvo}`); i.type = i.type === 'password' ? 'text' : 'password'; return; }
  if (a === 'imprimir') return imprimirRelatorio();
  if (a === 'criasenha') return criarSenha('criar');
  if (a === 'recsenha') return criarSenha('rec');
  if (a === 'entraadmin') return entrarAdmin();
  if (a === 'trocasenha') { if (!(await Chefia.conferir($('#s0').value))) return avisar('Senha atual não confere.'); return criarSenha('troca'); }
  if (a === 'saiadm') { ev.preventDefault(); App.adminAte = 0; App.esc = null; await S.registrar('admin', 'Administração', 'saiu da Administração'); const s = Sessao.atual(); return ir(s ? (Equipe.ehLab(s.nome) ? '#/qualidade' : '#/painel') : '#/login'); }
  if (a === 'salvanome') return salvarNomeEquipe();
  if (a === 'ativa') return alternarAtivo();
  if (a === 'apagapin') { if (await perguntar(`Apagar o PIN de ${b.dataset.nome}? Ele cria um novo no próximo acesso.`, [{ t: 'Voltar', v: false, cls: 'leve' }, { t: 'Apagar PIN', v: true, cls: 'verm' }])) { delete S.kv.pins[b.dataset.nome]; await S.setKV('pins', S.kv.pins); await S.registrar('admin', 'Administração', `PIN apagado: ${b.dataset.nome}`); render(); } return; }
  if (a === 'confcond') { const c = { ...(S.kv.condutas || {}) }; c[b.dataset.id] = U.agoraISO(); await S.setKV('condutas', c); await S.registrar('admin', 'Administração', `conduta irregular confirmada: ${b.dataset.id}`); return render(); }
  if (a === 'rstodos') { const r = App.rs; return ir(`#/admin/rastro/${r.nome === 'Todos' ? encodeURIComponent([...Equipe.ativos(), ...Equipe.lab()][0].nome) : 'Todos'}/${r.per}/${r.mostrar}${r.per === 'datas' ? `/${r.de}/${r.ate}` : ''}`); }
  if (a === 'escadd') { const q = $('#equando').value; const ini = $('#eini').value, fim = $('#efim').value; if (ini === fim) return avisar('"Das" e "Até" não podem ser iguais.'); if (q === 'data') { const d = $('#edata').value; if (!d) return avisar('Escolha a data.'); App.esc.datas.push({ data: d, ini, fim }); } else App.esc.regras.push({ dias: [Number(q)], ini, fim }); App.esc.mud = true; return render(); }
  if (a === 'qcsalva') return salvarQualCorr();
  if (a === 'ctconf') return contConferir();
  if (a === 'ctlib') return contLiberar();
  if (a === 'ctenc') return contEncerrar(b.dataset.id);
  if (a === 'escdel') { (b.dataset.t === 'd' ? App.esc.datas : App.esc.regras).splice(Number(b.dataset.i), 1); App.esc.mud = true; return render(); }
  if (a === 'esccopia') { const c = Escala.doMes(mesMais(App.esc.mes, -1)); App.esc.regras = JSON.parse(JSON.stringify(c.regras || [])); App.esc.datas = []; App.esc.mud = true; toast('Regras do mês anterior copiadas – confira e salve.'); return render(); }
  if (a === 'escsalva') { const e = { ...S.kv.escala }; e.meses = { ...(e.meses || {}) }; e.meses[App.esc.mes] = { regras: App.esc.regras, datas: App.esc.datas }; await S.setKV('escala', e); await S.registrar('admin', 'Administração', `escala de ${mesNome(App.esc.mes)} salva: ${[...App.esc.regras, ...App.esc.datas].map((r) => `${quandoTxt(r)} ${horarioTxt(r)}`).join('; ') || 'sem horários'}`); App.esc.mud = false; toast(`Escala de ${U.meses[Number(App.esc.mes.slice(5)) - 1]} salva.`); return render(); }
  if (a === 'gerarficha') return gerarFicha(b);
  if (a === 'enviar') return enviarFicha(b.dataset.m);
  if (a === 'copia') return fazerCopia(false);
  if (a === 'copiashare') return fazerCopia(true);
  if (a === 'restaurar') return restaurar();
});
setInterval(() => { if (rota().nome === 'admin' && App.adminAte && !adminOk()) { App.adminAte = 0; App.esc = null; const s = Sessao.atual(); ir(s ? (Equipe.ehLab(s.nome) ? '#/qualidade' : '#/painel') : '#/login'); } }, 15000);

/* ---------- relatórios em PDF (impressão A4 organizada) ----------
   Documento próprio para impressão (A4 retrato): timbrado do SAMAE repetido em cada página,
   identificação, conteúdo em uma coluna ajustado à largura da folha, assinaturas e "Página n de N". */
const OPERADORES = () => Equipe.ativos().map((e) => e.nome).filter((n) => n && n !== CHEFIA_NOME);
function blocoAssinaturas(decl, nomes, comResp = true) {
  return `<div class="imp-ass">
    <div class="imp-obs"><b>Observações:</b><span></span><span></span></div>
    <div class="imp-assblk">${nomes && nomes.length ? `<div class="imp-decl">${E(decl)}</div>
    <div class="imp-gass">${nomes.map((n) => `<div class="imp-a1"><div class="imp-linha2"></div><div class="imp-nome">${E(n)}</div><div class="imp-cargo">Operador de ETA • data: ____/____/______</div></div>`).join('')}</div>` : ''}
    ${comResp ? `<div class="imp-resp"><div class="imp-linha"></div><div class="imp-nome">${E(CHEFIA_NOME)}</div><div class="imp-cargo">Chefe do Controle de Qualidade • responsável</div></div>` : ''}</div>
  </div>`;
}
function montarImpressao({ titulo, ident, corpo, assin }) {
  const emit = `${U.fmtData(U.hoje())} às ${U.agoraHM()}`;
  const linhas = [...ident, ['Emitido em', emit]];
  let d = $('#impressao'); if (!d) { d = document.createElement('div'); d.id = 'impressao'; document.body.appendChild(d); }
  d.innerHTML = `<table class="imp-pag"><thead><tr><td>
      <div class="imp-cab"><img src="img/logo.png" alt="SAMAE Urussanga"><div><div class="imp-org">SAMAE – Serviço Autônomo Municipal de Água e Esgoto de Urussanga/SC</div><div class="imp-set">Controle de Qualidade • ETA 1 – Urussanga</div></div></div>
    </td></tr></thead>
    <tbody><tr><td>
      <h1 class="imp-tit">${E(titulo)}</h1>
      <table class="imp-ident"><tr>${linhas.map(([k]) => `<th>${E(k)}</th>`).join('')}</tr><tr>${linhas.map(([, v]) => `<td>${E(v)}</td>`).join('')}</tr></table>
      <div class="imp-conteudo"></div>
      ${assin}
    </td></tr></tbody>
    <tfoot><tr><td><div class="imp-esp"></div></td></tr></tfoot></table>
    <div class="imp-rod">Travessa da Imigração, nº 1012, Centro, Urussanga/SC – CEP 88840-000 • (48) 3465-1241 • @samaeurussanga<br><span>Gerado pelo aplicativo ETA 1 em ${emit} • ${E(titulo.toLowerCase())}</span></div>`;
  const cx = d.querySelector('.imp-conteudo'); if (typeof corpo === 'string') cx.innerHTML = corpo; else cx.appendChild(corpo);
  document.documentElement.classList.add('imprimindo');
  const larg = cx.clientWidth;
  cx.querySelectorAll('.imp-corpo > *, .imp-corpo section > div, .imp-corpo section, table.rt').forEach((e) => { const w = e.scrollWidth; if (w > larg + 2 && !e.style.zoom) e.style.zoom = (larg / w).toFixed(3); });
  const fim = () => { document.documentElement.classList.remove('imprimindo'); window.removeEventListener('afterprint', fim); };
  window.addEventListener('afterprint', fim);
  const img = d.querySelector('.imp-cab img'); const vai = () => setTimeout(() => window.print(), 60);
  if (img.complete) vai(); else { img.onload = vai; img.onerror = vai; }
}
function imprimirRelatorio() {
  if (location.hash.startsWith('#/admin/relatorios') && App.relDoc) return montarImpressao(App.relDoc);
  if (location.hash.startsWith('#/admin/inconf') && App.inc) return imprimirInconf();
  const tela = document.querySelector('#app main'); if (!tela) return window.print();
  const cab = document.querySelector('#app header');
  const tit = cab ? (cab.querySelector('h1') || cab).textContent.trim().replace(/\s+/g, ' ') : 'Relatório';
  const nomes = { 'admin/rastro': 'RELATÓRIO DE RASTREABILIDADE', 'admin/horasadm': 'RELATÓRIO DE HORAS ADICIONAIS', 'admin/desempenho': 'RELATÓRIO DE DESEMPENHO DOS SERVIDORES' };
  const chave = Object.keys(nomes).find((k) => location.hash.startsWith('#/' + k)) || '';
  const anual = /desempenho\/\d{4}/.test(location.hash);
  const titulo = chave ? (anual ? 'RELATÓRIO ANUAL DE DESEMPENHO DOS SERVIDORES' : nomes[chave]) : tit.toUpperCase();
  const c = tela.cloneNode(true);
  c.removeAttribute('style'); c.className = 'imp-corpo';
  c.querySelectorAll('[data-acao="imprimir"]').forEach((b) => { const p = b.parentElement; b.remove(); if (p && p !== c && !p.textContent.trim()) p.remove(); });
  c.querySelectorAll('[hidden], .pc-esconde, script').forEach((e) => e.remove());
  c.querySelectorAll('[role="group"], [data-acao="rstodos"], [data-acao="confcond"], [data-acao="voltar"], [data-acao="saiadm"]').forEach((e) => e.remove());
  c.querySelectorAll('span, div, p').forEach((e) => { if (!e.children.length && /^(Toque (no|na|em|para)|Escolha um servidor)\b/.test(e.textContent.trim())) e.remove(); });
  const tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); for (let n = tw.nextNode(); n; n = tw.nextNode()) if (/^\s*›\s*/.test(n.textContent)) n.textContent = n.textContent.replace(/^\s*›\s*/, '');
  const filtros = [];
  c.querySelectorAll('select').forEach((sel) => {
    const orig = tela.querySelector(sel.id ? `#${sel.id}` : null); const o = (orig || sel).options[(orig || sel).selectedIndex];
    const lab = sel.closest('label'); const rot = lab ? [...lab.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim() : '';
    const sp = document.createElement('span'); sp.className = 'imp-val'; sp.textContent = o ? o.text.replace(/\s+[✓•].*$/, '').trim() : '';
    if (lab && rot) { filtros.push([rot, sp.textContent]); lab.remove(); } else sel.replaceWith(sp);
  });
  c.querySelectorAll('input, textarea').forEach((i) => {
    const orig = i.id ? tela.querySelector(`#${i.id}`) : null; const v = (orig || i).value;
    if (i.type === 'date') { const lab = i.closest('label'); const rot = lab ? [...lab.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim() : ''; if (lab && rot) { filtros.push([rot, v ? U.fmtData(v) : '—']); lab.remove(); return; } }
    const sp = document.createElement('div'); sp.className = 'imp-txt'; sp.textContent = v || '—'; i.replaceWith(sp);
  });
  c.querySelectorAll('div').forEach((d) => { if (!d.children.length && !d.textContent.trim() && /grid/.test(d.getAttribute('style') || '')) d.remove(); });
  c.querySelectorAll('section').forEach((e) => { if (!e.textContent.trim()) e.remove(); });
  [...c.children].forEach((e) => { if (!e.textContent.trim() && !e.querySelector('svg, img')) e.remove(); });
  c.querySelectorAll('button').forEach((b) => { b.removeAttribute('data-acao'); b.setAttribute('tabindex', '-1'); });
  const assin = chave === 'admin/horasadm'
    ? blocoAssinaturas('Declaro, sob minha responsabilidade, que as horas adicionais lançadas em meu nome neste período conferem com as horas efetivamente trabalhadas.', OPERADORES(), false)
    : blocoAssinaturas('', []);
  montarImpressao({ titulo, ident: filtros.length ? filtros : [['Assunto', tit]], corpo: c, assin });
}

/* ---------- relatórios consolidados: do dia e fechamento do mês ---------- */
const nf = (v, d = 2) => (v === null || v === undefined || v === '' || isNaN(v) ? '—' : U.fmtNum(Number(v), d));
const vOk = (v) => v !== null && v !== undefined && v !== '' && !isNaN(v);
function est(vals) { const a = vals.filter(vOk).map(Number); if (!a.length) return { n: 0, min: null, max: null, med: null }; return { n: a.length, min: Math.min(...a), max: Math.max(...a), med: a.reduce((x, y) => x + y, 0) / a.length }; }
const celR = (ref, v, d = 2) => `<td class="${vOk(v) && foraRef(ref, Number(v)) ? 'fora' : ''}">${nf(v, d)}</td>`;
const microR = (v, inc) => (v === 1 || v === '1' ? '<b class="fora">Presente</b>' : v === 0 || v === '0' ? 'Ausente' : inc ? 'incubando' : '—');
function operDia(dia) {
  let vol = 0, hOp = 0, hLan = 0; const vs = [];
  for (let h = 1; h <= 24; h++) { if (!Hora.chegou(dia, h)) continue; hLan++; const v = Vazao.daHora(dia, h); if (v) { vol += v.ls * 3.6; if (v.ls > 0) { hOp++; vs.push(v.ls); } } }
  const evs = Vazao.eventos(); const trocas = [];
  evs.forEach((e, i) => { if (e.em.slice(0, 10) !== dia) return; const ant = i ? evs[i - 1] : null; const prox = evs[i + 1]; trocas.push({ e, ant, ate: prox ? prox.em : null }); });
  const paradas = trocas.filter((t) => t.e.ls === 0).map((t) => ({ ...t, min: U.minEntre(t.e.em, t.ate || U.agoraISO()) }));
  const lav = S.lista('filtros').filter((f) => f.data === dia).sort((a, b) => (a.ini || '').localeCompare(b.ini || ''));
  const minLav = lav.reduce((s, f) => s + (f.min || 0), 0);
  return { vol, hOp, hLan, vMed: vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : null, trocas, paradas, lav, minLav, aguaLav: (minLav * 60 * CFG.vazaoLavagem) / 1000 };
}
const nomeProd = (p) => `${p.l1} ${p.l2}`;
function relDia(dia) {
  const op = operDia(dia); const dd = Diaria.get(dia) || {};
  const q2 = Hora.QUAL.map((h) => ({ h, q: Q2.get(dia, h) })); const q2n = q2.filter((x) => x.q).length; const q2tot = Hora.QUAL.filter((h) => Hora.chegou(dia, h)).length;
  const pr = [0, 1, 2, 3].map((k) => ({ k, p: Proc.get(dia, k) })); const prn = pr.filter((x) => x.p).length; const prtot = [0, 1, 2, 3].filter((k) => U.agoraISO() >= Hora.janelaTurno(dia, k).fim).length;
  const res = []; for (let h = 1; h <= 24; h++) { const r = Res.get(dia, h); if (r) res.push({ h, r }); }
  const resTot = op.hLan; const rd1 = est(res.map((x) => x.r.r1));
  const outras = S.lista('qual').filter((q) => q.dia === dia && q.n > 1).sort((a, b) => a.n - b.n);
  const cons = Consumo.doDia(dia); const consReg = S.lista('consumo').filter((c) => c.dia === dia).sort((a, b) => a.em.localeCompare(b.em));
  const dos = S.lista('dosagem').filter((d) => d.em.slice(0, 10) === dia).sort((a, b) => a.em.localeCompare(b.em));
  const clo = S.lista('cloro').filter((c) => c.em.slice(0, 10) === dia);
  const floc = S.lista('floc').filter((f) => f.data === dia);
  const rec = S.lista('recalque').filter((r) => r.ligou.slice(0, 10) === dia || (r.desligou && r.desligou.slice(0, 10) === dia));
  const hrs = S.lista('horas').filter((h) => h.data === dia);
  const ts = Turno.todos().filter((t) => t.ini.slice(0, 10) <= dia && Turno.fimEfetivo(t).slice(0, 10) >= dia && !(Turno.fimEfetivo(t) === `${dia}T00:00:00`)).sort((a, b) => a.ini.localeCompare(b.ini));
  const foraQ = q2.reduce((n, x) => n + (x.q ? ['ph', 'cor', 'turb', 'fl', 'cl'].filter((c) => vOk(x.q[c]) && foraRef(c, Number(x.q[c]))).length + ['f1', 'f2', 'f3', 'f4'].filter((c) => vOk(x.q[c]) && foraRef('turbF', Number(x.q[c]))).length : 0), 0);
  const oc = [];
  op.paradas.forEach((p) => oc.push(`ETA parada às ${U.fmtHora(p.e.em)}${p.ate ? ` até ${U.fmtDM(p.ate)} ${U.fmtHora(p.ate)}` : ' (ainda parada)'} – ${E(p.e.motivo || 'sem motivo')} (${hm(Math.round(p.min))})`));
  if (dd.col === 1 || dd.ecoli === 1) oc.push('<b class="fora">Coliforme PRESENTE na água tratada da ETA 1</b>');
  outras.forEach((q) => ['s_col', 's_ecoli', 'r_col', 'r_ecoli'].forEach((c) => { if (q[c] === 1) oc.push(`<b class="fora">${E(ETAS[q.n - 1])}: ${c.startsWith('s') ? 'saída' : 'rede'} – ${c.endsWith('ecoli') ? 'E. coli' : 'coliformes totais'} PRESENTE</b>`); }));
  if (foraQ) oc.push(`${foraQ} valor(es) da qualidade 2 em 2 h fora do padrão (em vermelho na tabela)`);
  ts.forEach((t) => { if (t.entrega && t.entrega.naoEntregue) oc.push(`${E(t.nome)}: TURNO NÃO ENTREGUE – encerrado às ${U.fmtHora(t.entrega.em)} quando ${E(t.entrega.naoEntregue.por)} assumiu${t.entrega.naoEntregue.ausente ? ` e declarou que ${E(nomeCurto(t.nome))} não estava presente e não fez a entrega (chegada às ${U.fmtHora(t.entrega.naoEntregue.chegada)})` : ' sem a entrega'} ("${E(t.entrega.naoEntregue.just)}")`); });
  ts.forEach((t) => { if (t.entrega && (t.entrega.pend || []).length) oc.push(`${E(t.nome)}: turno entregue com ${t.entrega.pend.length} pendência(s)${t.entrega.justPend ? ` – justificativa: "${E(t.entrega.justPend)}"` : ''}`); if (t.lacuna && t.lacuna.op !== 'incluir') oc.push(`Horas sem responsável ${U.fmtHora(t.lacuna.de)}–${U.fmtHora(t.lacuna.ate)} (antes do turno de ${E(t.nome)})`); if (Turno.horasJornada(t) < 6) oc.push(`${E(t.nome)}: turno abaixo de 6 h – "${E(t.just6h || (t.entrega && t.entrega.just) || 'sem justificativa')}"`); });
  const kpi = [[`${U.fmtNum(op.vol, 0)} m³`, 'volume produzido'], [`${op.hOp} h`, `de operação (${op.hLan} h no dia)`], [op.vMed ? `${U.fmtNum(op.vMed, 2)} L/s` : '—', 'vazão média em operação'], [`${op.paradas.length}`, 'parada(s)'],
    [`${res.length}/${resTot}`, 'reservação (leituras)'], [`${q2n}/${q2tot}`, 'qualidade 2 em 2 h'], [`${prn}/${prtot}`, 'processo e análises'], [`${op.lav.length}`, `lavagem(ns) de filtro • ${U.fmtNum(op.aguaLav, 1)} m³`]];
  const corpo = `<div class="imp-corpo rel">
  <h2>1. RESUMO DO DIA</h2>
  <div class="kpis">${kpi.map(([v, t]) => `<div><b>${v}</b><span>${t}</span></div>`).join('')}</div>
  <h2>2. TURNOS E OPERADORES</h2>
  ${ts.length ? `<table class="rt"><tr><th>Servidor</th><th>Turno</th><th>Início → término</th><th>Ciência</th><th>Entrega</th><th>Pendências na entrega</th></tr>${ts.map((t) => `<tr><td class="e">${E(t.nome)}</td><td>${E(t.turnos.join(' + '))}</td><td>${U.fmtDM(t.ini)} ${U.fmtHora(t.ini)} → ${U.fmtDMFim(Turno.fimEfetivo(t))} ${U.fmtFim(Turno.fimEfetivo(t))}</td><td>${t.ciencia ? U.fmtHora(t.ciencia.em || t.ini) : '—'}</td><td>${t.entrega && t.entrega.naoEntregue ? `<b class="fora">NÃO ENTREGUE</b> (encerrado ${U.fmtHora(t.entrega.em)})` : t.entrega ? U.fmtHora(t.entrega.em) : Turno.atual() && Turno.atual().id === t.id ? 'em andamento' : 'não entregue'}</td><td>${t.entrega ? ((t.entrega.pend || []).length || 'nenhuma') : '—'}</td></tr>`).join('')}</table>` : '<p class="vz">Nenhum turno registrado.</p>'}
  <h2>3. VAZÃO E RESERVAÇÃO</h2>
  <table class="rt"><tr><th>Volume produzido</th><th>Horas de operação</th><th>Vazão média</th><th>RD-1 mín • máx (m)</th><th>Leituras de reservação</th></tr><tr><td>${U.fmtNum(op.vol, 0)} m³</td><td>${op.hOp} h</td><td>${op.vMed ? U.fmtNum(op.vMed, 2) + ' L/s' : '—'}</td><td>${nf(rd1.min)} • ${nf(rd1.max)}</td><td>${res.length} de ${resTot}</td></tr></table>
  ${op.trocas.length ? `<table class="rt"><tr><th>Hora</th><th>Vazão (L/s)</th><th>Motivo</th><th>Servidor</th></tr>${op.trocas.map((t) => `<tr><td>${U.fmtHora(t.e.em)}</td><td>${t.ant ? nf(t.ant.ls) : '—'} → ${t.e.ls === 0 ? '<b class="fora">0 (parada)</b>' : nf(t.e.ls)}</td><td class="e">${E(t.e.motivo || '—')}</td><td class="e">${E(nomeCurto(t.e.por || ''))}</td></tr>`).join('')}</table>` : '<p class="vz">Sem troca de vazão no dia.</p>'}
  <h2>4. QUALIDADE 2 EM 2 h – ÁGUA FILTRADA E TRATADA</h2>
  <table class="rt"><tr><th>Hora</th><th>F1 uT</th><th>F2 uT</th><th>F3 uT</th><th>F4 uT</th><th>pH</th><th>Cor uH</th><th>Turbidez uT</th><th>Flúor mg/L</th><th>Cloro mg/L</th><th>Servidor</th></tr>
  ${q2.map(({ h, q }) => q ? `<tr><td>${Hora.rotulo(h)}</td>${celR('turbF', q.f1)}${celR('turbF', q.f2)}${celR('turbF', q.f3)}${celR('turbF', q.f4)}${celR('ph', q.ph, 1)}${celR('cor', q.cor, 0)}${celR('turb', q.turb)}${celR('fl', q.fl)}${celR('cl', q.cl)}<td class="e">${E(nomeCurto(q.por || ''))}</td></tr>` : `<tr class="sem"><td>${Hora.rotulo(h)}</td><td colspan="10">${Hora.chegou(dia, h) ? 'sem lançamento' : '—'}</td></tr>`).join('')}
  ${(() => { const col = (c) => est(q2.map((x) => x.q && x.q[c])); const r = [['f1', 2], ['f2', 2], ['f3', 2], ['f4', 2], ['ph', 1], ['cor', 0], ['turb', 2], ['fl', 2], ['cl', 2]]; return `<tr class="tot"><td>Média</td>${r.map(([c, d]) => `<td>${nf(col(c).med, d)}</td>`).join('')}<td></td></tr><tr class="tot"><td>Mín • máx</td>${r.map(([c, d]) => `<td>${nf(col(c).min, d)} • ${nf(col(c).max, d)}</td>`).join('')}<td></td></tr>`; })()}</table>
  <p class="ref">Referências (Portaria GM/MS 888/2021): turbidez tratada VMP 5,0 uT • filtrada ≤ 0,5 uT em 95% (máx. 1,0) • cor VMP 15 uH • pH 6,0–9,5 (faixa operacional) • cloro residual livre 0,2–5,0 mg/L • fluoreto VMP 1,5 mg/L. Valores fora em <b class="fora">vermelho</b>.</p>
  <h2>5. PROCESSO E ANÁLISES – ÁGUA BRUTA, COAGULADA E DECANTADA</h2>
  <table class="rt"><tr><th rowspan="2">Turno</th><th colspan="6">Água bruta</th><th colspan="3">Coagulada</th><th colspan="3">Decantada</th><th rowspan="2">Servidor</th></tr><tr><th>T água °C</th><th>T ar °C</th><th>pH</th><th>Turb. uT</th><th>Cor uH</th><th>Alc. mg/L</th><th>pH</th><th>Turb.</th><th>Alc.</th><th>pH</th><th>Turb.</th><th>Cor</th></tr>
  ${pr.map(({ k, p }) => p ? `<tr><td>${Hora.TURNOS[k]}</td>${['bt_ta', 'bt_tr'].map((c) => `<td>${nf(p[c], 1)}</td>`).join('')}<td>${nf(p.b_ph, 1)}</td><td>${nf(p.b_tu)}</td><td>${nf(p.b_co, 0)}</td><td>${nf(p.b_al, 1)}</td><td>${nf(p.c_ph, 1)}</td><td>${nf(p.c_tu)}</td><td>${nf(p.c_al, 1)}</td><td>${nf(p.d_ph, 1)}</td><td>${nf(p.d_tu)}</td><td>${nf(p.d_co, 0)}</td><td class="e">${E(nomeCurto(p.por || ''))}</td></tr>` : `<tr class="sem"><td>${Hora.TURNOS[k]}</td><td colspan="13">${U.agoraISO() >= Hora.janelaTurno(dia, k).fim ? 'sem lançamento' : '—'}</td></tr>`).join('')}</table>
  <h2>6. ANÁLISES DIÁRIAS – ÁGUA TRATADA DA ETA 1</h2>
  <table class="rt"><tr><th>Coliformes totais</th><th>E. coli</th><th>Alumínio filtrada mg/L</th><th>Alumínio tratada mg/L</th><th>Ferro mg/L</th><th>Manganês mg/L</th></tr><tr><td>${microR(dd.col, dd.colInc)}</td><td>${microR(dd.ecoli, dd.ecoliInc)}</td>${celR('al', dd.alF, 3)}${celR('al', dd.alT, 3)}${celR('fe', dd.fe, 3)}${celR('mn', dd.mn, 3)}</tr></table>
  <h2>7. QUALIDADE DAS DEMAIS ETAs (COLETAS DO DIA)</h2>
  ${outras.length ? `<table class="rt"><tr><th>ETA</th><th>Ponto</th><th>pH</th><th>Turb.</th><th>Cor</th><th>Cloro</th><th>Flúor</th><th>Colif.</th><th>E. coli</th><th>Fe</th><th>Mn</th><th>Al</th></tr>${outras.flatMap((q) => ['s', 'r'].filter((l) => QL.some(([k]) => vOk(q[`${l}_${k}`]) || q[`${l}_${k}Inc`])).map((l) => `<tr><td class="e">${E(ETAS[q.n - 1])}</td><td>${l === 's' ? 'saída' : 'rede'}</td>${celR('ph', q[`${l}_ph`], 1)}${celR('turb', q[`${l}_turb`])}${celR('cor', q[`${l}_cor`], 0)}${celR('cl', q[`${l}_cl`])}${celR('fl', q[`${l}_fl`])}<td>${microR(q[`${l}_col`], q[`${l}_colInc`])}</td><td>${microR(q[`${l}_ecoli`], q[`${l}_ecoliInc`])}</td>${celR('fe', q[`${l}_fe`], 3)}${celR('mn', q[`${l}_mn`], 3)}${celR('al', q[`${l}_al`], 3)}</tr>`)).join('')}</table>` : '<p class="vz">Nenhuma coleta das demais ETAs neste dia.</p>'}
  <h2>8. PRODUTOS QUÍMICOS</h2>
  <table class="rt"><tr><th>Servidor / turno</th>${CFG.produtos.map((p) => `<th>${E(nomeProd(p))} kg</th>`).join('')}</tr>${consReg.map((c) => `<tr><td class="e">${E(c.nome || c.por || '')}${(() => { const t = c.turno && S.get('turnos', c.turno); return t ? ` • ${E(t.turnos.join(' + '))}` : ''; })()}</td>${CFG.produtos.map((p) => `<td>${nf(c.kg[p.id], 1)}</td>`).join('')}</tr>`).join('')}<tr class="tot"><td>Total do dia</td>${CFG.produtos.map((p) => `<td>${nf(cons[p.id], 1)}</td>`).join('')}</tr></table>
  ${dos.length || clo.length ? `<table class="rt"><tr><th>Hora</th><th>Registro</th><th>Servidor</th></tr>${[...dos.map((d) => ({ em: d.em, t: d.tipo === 'alterada' ? `Sulfato de alumínio: dosagem alterada para <b>${nf(d.mgL, 1)} mg/L</b> (turbidez bruta ${nf(d.turb, 1)} uT)` : `Sulfato de alumínio: dosagem conferida e mantida`, por: d.por })), ...clo.map((c) => ({ em: c.em, t: `Cloro gás: abertura do cilindro nº ${E(c.n)} (${CFG.cloroKg} kg)`, por: c.por }))].sort((a, b) => a.em.localeCompare(b.em)).map((x) => `<tr><td>${U.fmtHora(x.em)}</td><td class="e">${x.t}</td><td class="e">${E(nomeCurto(x.por || ''))}</td></tr>`).join('')}</table>` : '<p class="vz">Sem alteração de dosagem nem abertura de cilindro de cloro no dia.</p>'}
  <h2>9. FILTROS, FLOCULADORES/DECANTADORES E RECALQUE</h2>
  ${op.lav.length ? `<table class="rt"><tr><th>Filtro</th><th>Início</th><th>Fim</th><th>Retrolavagem (min)</th><th>Água de lavagem (m³)</th><th>Servidor</th></tr>${op.lav.map((f) => `<tr><td>F${f.filtro}</td><td>${f.ini || '—'}</td><td>${f.fim || '—'}</td><td>${nf(f.min, 0)}</td><td>${U.fmtNum(((f.min || 0) * 60 * CFG.vazaoLavagem) / 1000, 1)}</td><td class="e">${E(nomeCurto(f.por || ''))}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td></td><td></td><td>${op.minLav}</td><td>${U.fmtNum(op.aguaLav, 1)}</td><td></td></tr></table>` : '<p class="vz">Nenhuma lavagem de filtro no dia.</p>'}
  ${floc.length ? `<table class="rt"><tr><th>Unidade</th><th>Serviço</th><th>Início</th><th>Término</th><th>Servidor</th></tr>${floc.map((f) => `<tr><td class="e">${E(f.unidade)}</td><td class="e">${E(f.servico)}</td><td>${f.ini || '—'}</td><td>${f.fim || 'em aberto'}</td><td class="e">${E(nomeCurto(f.por || ''))}</td></tr>`).join('')}</table>` : '<p class="vz">Nenhum serviço em floculador/decantador no dia.</p>'}
  ${rec.length ? `<table class="rt"><tr><th>Motobomba</th><th>Ligou</th><th>Desligou</th><th>Servidor</th></tr>${rec.map((r) => `<tr><td class="e">${E(r.bomba)}</td><td>${U.fmtDM(r.ligou)} ${U.fmtHora(r.ligou)}</td><td>${r.desligou ? `${U.fmtDM(r.desligou)} ${U.fmtHora(r.desligou)}` : 'ligada'}</td><td class="e">${E(nomeCurto(r.por || ''))}</td></tr>`).join('')}</table>` : '<p class="vz">Sem acionamento de motobomba do recalque no dia.</p>'}
  ${hrs.length ? `<h2>10. HORAS ADICIONAIS LANÇADAS NO DIA</h2><table class="rt"><tr><th>Servidor</th><th>HE 50%</th><th>HE 100%</th><th>Noturno</th><th>Feriado</th><th>Justificativa</th></tr>${hrs.map((h) => `<tr><td class="e">${E(h.nome)}</td><td>${nf(h.he50, 1)}</td><td>${nf(h.he100, 1)}</td><td>${nf(h.not, 1)}</td><td>${nf(h.fer, 1)}</td><td class="e">${E(h.just || '—')}</td></tr>`).join('')}</table>` : ''}
  <h2>${hrs.length ? 11 : 10}. OCORRÊNCIAS DO DIA</h2>
  ${oc.length ? `<ul class="oc">${oc.map((o) => `<li>${o}</li>`).join('')}</ul>` : '<p class="vz">Nenhuma ocorrência registrada.</p>'}
  </div>`;
  return { titulo: 'RELATÓRIO DIÁRIO CONSOLIDADO – ETA 1', ident: [['Data', `${U.fmtData(dia)} (${['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'][U.parseData(dia).getDay()]})`], ['Unidade', 'ETA 1 – Urussanga (Sede)']], corpo, assin: blocoAssinaturas('Declaro que conferi as informações deste relatório referentes aos meus turnos neste dia.', OPERADORES()) };
}
function relMes(mes) {
  const [ano, m] = mes.split('-').map(Number); const nd = U.diasNoMes(ano, m); const hoje = U.hoje();
  const dias = []; for (let d = 1; d <= nd; d++) { const dia = `${mes}-${U.pad(d)}`; if (dia > hoje) break; dias.push(dia); }
  const Q = [], P = [], D = [], linhas = []; let vol = 0, hOp = 0, lavN = 0, lavMin = 0; const paradas = []; const ocPres = [];
  for (const dia of dias) {
    const op = operDia(dia); vol += op.vol; hOp += op.hOp; lavN += op.lav.length; lavMin += op.minLav; paradas.push(...op.paradas.map((p) => ({ ...p, dia })));
    const q2 = Hora.QUAL.map((h) => Q2.get(dia, h)).filter(Boolean); Q.push(...q2);
    const pr = [0, 1, 2, 3].map((k) => Proc.get(dia, k)).filter(Boolean); P.push(...pr);
    const dd = Diaria.get(dia); if (dd) D.push(dd);
    if (dd && (dd.col === 1 || dd.ecoli === 1)) ocPres.push(`${U.fmtDM(dia)} – ETA 1 água tratada: ${dd.col === 1 ? 'coliformes totais' : ''}${dd.col === 1 && dd.ecoli === 1 ? ' e ' : ''}${dd.ecoli === 1 ? 'E. coli' : ''} PRESENTE`);
    const e = (c) => est(q2.map((q) => q[c])); const q2tot = Hora.QUAL.filter((h) => Hora.chegou(dia, h)).length; const prtot = [0, 1, 2, 3].filter((k) => U.agoraISO() >= Hora.janelaTurno(dia, k).fim).length;
    const tb = est(pr.map((p) => p.b_tu));
    linhas.push(`<tr><td>${U.fmtDM(dia)}</td><td>${U.fmtNum(op.vol, 0)}</td><td>${op.hOp}</td>${(() => { const t = e('turb'); return `<td class="${vOk(t.max) && foraRef('turb', t.max) ? 'fora' : ''}">${nf(t.med)} • ${nf(t.max)}</td>`; })()}${(() => { const t = e('cor'); return `<td class="${vOk(t.max) && foraRef('cor', t.max) ? 'fora' : ''}">${nf(t.max, 0)}</td>`; })()}${(() => { const t = e('ph'); return `<td class="${(vOk(t.min) && foraRef('ph', t.min)) || (vOk(t.max) && foraRef('ph', t.max)) ? 'fora' : ''}">${nf(t.min, 1)} • ${nf(t.max, 1)}</td>`; })()}${(() => { const t = e('cl'); return `<td class="${(vOk(t.min) && foraRef('cl', t.min)) || (vOk(t.max) && foraRef('cl', t.max)) ? 'fora' : ''}">${nf(t.min)} • ${nf(t.max)}</td>`; })()}${(() => { const t = e('fl'); return `<td class="${vOk(t.max) && foraRef('fl', t.max) ? 'fora' : ''}">${nf(t.med)}</td>`; })()}<td>${nf(tb.max, 1)}</td><td>${q2.length}/${q2tot}</td><td>${pr.length}/${prtot}</td><td>${dd ? `${dd.col === 1 ? '<b class="fora">P</b>' : dd.col === 0 ? 'A' : '—'}/${dd.ecoli === 1 ? '<b class="fora">P</b>' : dd.ecoli === 0 ? 'A' : '—'}` : '—'}</td><td>${op.lav.length || '—'}</td><td>${op.paradas.length || '—'}</td></tr>`);
  }
  const par = (nome, ref, vals, dec, vmp) => { const s = est(vals); const fora = vals.filter(vOk).filter((v) => foraRef(ref, Number(v))).length; return `<tr><td class="e">${nome}</td><td class="e">${vmp}</td><td>${s.n}</td><td>${nf(s.min, dec)}</td><td>${nf(s.med, dec)}</td><td>${nf(s.max, dec)}</td><td class="${fora ? 'fora' : ''}">${fora}${s.n ? ` (${U.fmtNum((100 * fora) / s.n, 1)}%)` : ''}</td></tr>`; };
  const mic = (nome, vals) => { const a = vals.filter((v) => v === 0 || v === 1); const p = a.filter((v) => v === 1).length; return `<tr><td class="e">${nome}</td><td class="e">ausência em 100 mL</td><td>${a.length}</td><td colspan="3">${a.length - p} ausente(s) • ${p} presente(s)</td><td class="${p ? 'fora' : ''}">${p}${a.length ? ` (${U.fmtNum((100 * p) / a.length, 1)}%)` : ''}</td></tr>`; };
  const filt = Q.flatMap((q) => [q.f1, q.f2, q.f3, q.f4]);
  const bruta = (c, nome, dec) => { const s = est(P.map((p) => p[c])); return `<tr><td class="e">${nome}</td><td>${s.n}</td><td>${nf(s.min, dec)}</td><td>${nf(s.med, dec)}</td><td>${nf(s.max, dec)}</td></tr>`; };
  const consMes = {}; S.lista('consumo').filter((c) => c.dia.startsWith(mes) && c.dia <= hoje).forEach((c) => Object.entries(c.kg).forEach(([k, v]) => { if (v !== null) consMes[k] = (consMes[k] || 0) + v; }));
  const cil = S.lista('cloro').filter((c) => c.em.startsWith(mes)).length;
  const minPar = paradas.reduce((s, p) => s + p.min, 0);
  const porMot = {}; paradas.forEach((p) => { const k = p.e.motivo || 'sem motivo'; porMot[k] = (porMot[k] || 0) + 1; });
  const tsMes = Turno.todos().filter((t) => t.ini.startsWith(mes)); const entPend = tsMes.filter((t) => t.entrega && (t.entrega.pend || []).length).length;
  const nomeMes = `${U.meses[m - 1]}/${ano}`;
  const corpo = `<div class="imp-corpo rel">
  <h2>1. RESUMO DO MÊS</h2>
  <div class="kpis">${[[`${U.fmtNum(vol, 0)} m³`, 'volume tratado no mês'], [`${U.fmtNum(dias.length ? vol / dias.length : 0, 0)} m³`, 'média diária'], [`${hOp} h`, 'de operação'], [`${paradas.length}`, `parada(s) • ${hm(Math.round(minPar))}`], [`${Q.length}`, 'análises 2 em 2 h (leituras)'], [`${P.length}`, 'processos e análises'], [`${D.filter((d) => d.col === 0 || d.col === 1).length}`, 'análises de coliformes (ETA 1)'], [`${lavN}`, `lavagens de filtro • ${U.fmtNum((lavMin * 60 * CFG.vazaoLavagem) / 1000, 0)} m³`]].map(([v, t]) => `<div><b>${v}</b><span>${t}</span></div>`).join('')}</div>
  <h2>2. QUALIDADE DA ÁGUA TRATADA – ETA 1 (SAÍDA DO RESERVATÓRIO)</h2>
  <table class="rt"><tr><th>Parâmetro</th><th>Padrão (Portaria GM/MS 888/2021)</th><th>Nº análises</th><th>Mínimo</th><th>Média</th><th>Máximo</th><th>Fora do padrão</th></tr>
  ${par('Turbidez (uT)', 'turb', Q.map((q) => q.turb), 2, 'VMP 5,0 uT')}${par('Cor aparente (uH)', 'cor', Q.map((q) => q.cor), 0, 'VMP 15 uH')}${par('pH', 'ph', Q.map((q) => q.ph), 1, '6,0 a 9,5 (faixa operacional)')}${par('Cloro residual livre (mg/L)', 'cl', Q.map((q) => q.cl), 2, '0,2 a 5,0 mg/L')}${par('Fluoreto (mg/L)', 'fl', Q.map((q) => q.fl), 2, 'VMP 1,5 mg/L')}
  ${par('Turbidez da água filtrada F1–F4 (uT)', 'turbF', filt, 2, '≤ 0,5 uT em 95% • máx. 1,0')}${mic('Coliformes totais', D.map((d) => d.col))}${mic('Escherichia coli', D.map((d) => d.ecoli))}
  ${par('Alumínio – tratada (mg/L)', 'al', D.map((d) => d.alT), 3, 'VMP 0,2 mg/L')}${par('Ferro (mg/L)', 'fe', D.map((d) => d.fe), 3, 'VMP 0,3 mg/L')}${par('Manganês (mg/L)', 'mn', D.map((d) => d.mn), 3, 'VMP 0,1 mg/L')}</table>
  <h2>3. ÁGUA BRUTA (PROCESSO E ANÁLISES)</h2>
  <table class="rt"><tr><th>Parâmetro</th><th>Nº análises</th><th>Mínimo</th><th>Média</th><th>Máximo</th></tr>${bruta('b_tu', 'Turbidez (uT)', 2)}${bruta('b_co', 'Cor (uH)', 0)}${bruta('b_ph', 'pH', 1)}${bruta('b_al', 'Alcalinidade (mg/L)', 1)}${bruta('bt_ta', 'Temperatura da água (°C)', 1)}</table>
  <h2>4. PARCIAIS DIÁRIAS</h2>
  <table class="rt pq"><tr><th>Dia</th><th>Volume m³</th><th>Oper. h</th><th>Turb. tratada méd • máx</th><th>Cor máx</th><th>pH mín • máx</th><th>Cloro mín • máx</th><th>Flúor méd</th><th>Turb. bruta máx</th><th>2 em 2 h</th><th>Processo</th><th>Colif./E. coli</th><th>Lav. filtros</th><th>Paradas</th></tr>${linhas.join('')}
  <tr class="tot"><td>Mês</td><td>${U.fmtNum(vol, 0)}</td><td>${hOp}</td>${(() => { const t = est(Q.map((q) => q.turb)); return `<td>${nf(t.med)} • ${nf(t.max)}</td>`; })()}<td>${nf(est(Q.map((q) => q.cor)).max, 0)}</td>${(() => { const t = est(Q.map((q) => q.ph)); return `<td>${nf(t.min, 1)} • ${nf(t.max, 1)}</td>`; })()}${(() => { const t = est(Q.map((q) => q.cl)); return `<td>${nf(t.min)} • ${nf(t.max)}</td>`; })()}<td>${nf(est(Q.map((q) => q.fl)).med)}</td><td>${nf(est(P.map((p) => p.b_tu)).max, 1)}</td><td>${Q.length}</td><td>${P.length}</td><td>${D.filter((d) => d.col === 1 || d.ecoli === 1).length ? '<b class="fora">' + D.filter((d) => d.col === 1 || d.ecoli === 1).length + ' P</b>' : 'A'}</td><td>${lavN}</td><td>${paradas.length}</td></tr></table>
  <p class="ref">Colif./E. coli: A = ausente • P = presente • — = sem resultado. 2 em 2 h e Processo: lançados / previstos no dia. Valores fora do padrão em <b class="fora">vermelho</b>.</p>
  <h2>5. OPERAÇÃO E PRODUTOS QUÍMICOS</h2>
  <table class="rt"><tr><th>Produto</th><th>Consumo no mês (kg)</th><th>Média diária (kg)</th><th>Por 1.000 m³ tratados (kg)</th></tr>${CFG.produtos.map((p) => `<tr><td class="e">${E(nomeProd(p))}</td><td>${nf(consMes[p.id], 1)}</td><td>${dias.length && consMes[p.id] !== undefined ? nf(consMes[p.id] / dias.length, 1) : '—'}</td><td>${vol && consMes[p.id] !== undefined ? nf((consMes[p.id] / vol) * 1000, 2) : '—'}</td></tr>`).join('')}<tr><td class="e">Cloro gás</td><td>${cil ? `${cil * CFG.cloroKg} (${cil} cilindro${cil > 1 ? 's' : ''} aberto${cil > 1 ? 's' : ''})` : '—'}</td><td>—</td><td>${vol && cil ? nf(((cil * CFG.cloroKg) / vol) * 1000, 2) : '—'}</td></tr></table>
  ${paradas.length ? `<table class="rt"><tr><th>Dia</th><th>Parada</th><th>Retorno</th><th>Duração</th><th>Motivo</th></tr>${paradas.map((p) => `<tr><td>${U.fmtDM(p.dia)}</td><td>${U.fmtHora(p.e.em)}</td><td>${p.ate ? `${U.fmtDM(p.ate)} ${U.fmtHora(p.ate)}` : 'em aberto'}</td><td>${hm(Math.round(p.min))}</td><td class="e">${E(p.e.motivo || 'sem motivo')}</td></tr>`).join('')}</table>` : '<p class="vz">Nenhuma parada da ETA no mês.</p>'}
  <h2>6. OCORRÊNCIAS RELEVANTES</h2>
  <ul class="oc">${[...ocPres.map((o) => `<li><b class="fora">${E(o)}</b></li>`), ...Object.entries(porMot).map(([k, n]) => `<li>Paradas por "${E(k)}": ${n}</li>`), `<li>Turnos entregues com pendências justificadas: ${entPend} de ${tsMes.filter((t) => t.entrega).length}</li>`, ...(tsMes.filter((t) => t.entrega && t.entrega.naoEntregue).length ? [`<li><b class="fora">Turnos NÃO ENTREGUES (encerrados quando outro servidor assumiu com justificativa): ${tsMes.filter((t) => t.entrega && t.entrega.naoEntregue).length}</b></li>`] : [])].join('') || '<li>Nenhuma ocorrência relevante.</li>'}</ul>
  </div>`;
  return { titulo: 'RELATÓRIO DE FECHAMENTO DO MÊS – ETA 1', ident: [['Mês', nomeMes], ['Período', dias.length ? `${U.fmtData(dias[0])} a ${U.fmtData(dias[dias.length - 1])}` : '—'], ['Unidade', 'ETA 1 – Urussanga (Sede)']], corpo, assin: blocoAssinaturas('', []) };
}
ADMR.relatorios = {
  html(tipo = 'dia', ref) {
    const hoje = U.hoje(); tipo = tipo === 'mes' ? 'mes' : 'dia';
    if (tipo === 'dia') ref = /^\d{4}-\d{2}-\d{2}$/.test(ref || '') && ref <= hoje ? ref : hoje; else ref = /^\d{4}-\d{2}$/.test(ref || '') && ref <= hoje.slice(0, 7) ? ref : hoje.slice(0, 7);
    const doc = tipo === 'dia' ? relDia(ref) : relMes(ref); App.relDoc = doc;
    const mesesOp = []; { let [a, m] = hoje.slice(0, 7).split('-').map(Number); for (let i = 0; i < 13; i++) { mesesOp.push(`${a}-${U.pad(m)}`); m--; if (!m) { m = 12; a--; } } }
    const escolha = tipo === 'dia'
      ? `<label style="${LAB};font-size:13px">Dia do relatório<input type="date" id="rldia" value="${ref}" max="${hoje}" style="height:48px;border-radius:10px;border:2px solid #003D90;padding:0 12px;font-family:Inter,sans-serif;font-size:18px;font-weight:700;color:#1B2A44;background:#FFFFFF"></label>`
      : `<label style="${LAB};font-size:13px">Mês do relatório<select id="rlmes" style="height:48px;border-radius:10px;border:2px solid #003D90;padding:0 12px;font-family:Inter,sans-serif;font-size:18px;font-weight:700;color:#1B2A44;background:#FFFFFF">${mesesOp.map((x) => `<option value="${x}"${x === ref ? ' selected' : ''}>${U.meses[Number(x.slice(5)) - 1]}/${x.slice(0, 4)}</option>`).join('')}</select></label>`;
    return kTela(admCab('Relatórios consolidados'), `<main style="flex:1;padding:16px 28px;display:flex;flex-direction:column;gap:12px">
    <section class="pc-full" style="background:#FFFFFF;border-radius:14px;padding:14px 16px;display:flex;align-items:end;gap:14px;flex-wrap:wrap">
      ${alternar([['Relatório do dia', '#/admin/relatorios/dia', tipo === 'dia'], ['Fechamento do mês', '#/admin/relatorios/mes', tipo === 'mes']])}
      <div style="min-width:240px">${escolha}</div>
      <span style="flex:1;min-width:200px;font-size:14px;color:#4A5A73">${tipo === 'dia' ? 'Resumo geral do dia: análises realizadas (número e valores), operação, produtos químicos, turnos e ocorrências.' : 'Fechamento do mês: parciais diárias, qualidade e operação, ocorrências e assinatura do responsável.'}</span>
    </section>
    <section class="pc-full rel-prev" style="background:#FFFFFF;border-radius:14px;padding:18px 22px">
      <div style="text-align:center;font-size:18px;font-weight:800;color:#1B2A44;margin-bottom:8px">${E(doc.titulo)}</div>
      <div style="text-align:center;font-size:14px;color:#4A5A73;margin-bottom:10px">${doc.ident.map(([k, v]) => `${E(k)}: <b>${E(v)}</b>`).join(' • ')}</div>
      ${doc.corpo}
      <div style="margin-top:14px;font-size:13px;color:#4A5A73">No PDF entram também o timbrado do SAMAE, o campo de observações e ${tipo === 'dia' ? `as assinaturas de ${OPERADORES().length} operadores e do responsável` : 'a assinatura do responsável'}.</div>
    </section>
  </main>`, `<footer style="${KS.foot}"><button type="button" data-acao="voltar" data-para="#/admin" style="${KS.btVoltar}">Voltar</button><button type="button" data-acao="imprimir" style="${KS.btPri};font-size:17px">${tipo === 'dia' ? 'Gerar relatório do dia (PDF)' : 'Gerar fechamento do mês (PDF)'}</button></footer>`);
  },
  depois() {
    const d = $('#rldia'); if (d) d.onchange = () => { if (d.value) ir(`#/admin/relatorios/dia/${d.value}`); };
    const m = $('#rlmes'); if (m) m.onchange = () => ir(`#/admin/relatorios/mes/${m.value}`);
  },
};

/* ---------- RELATÓRIO DE INCONFORMIDADES (09/12) ----------
   Reúne, por servidor e período, os FATOS registrados automaticamente pelo aparelho, com critérios objetivos e iguais para todos.
   Não faz juízo de culpa: indícios são apontados como indícios; declarações e justificativas do próprio servidor (e de colegas) vão junto. */
const GRAV = { x: ['GRAVÍSSIMA', '#4A0000'], g: ['Grave', '#7A0E0E'], m: ['Moderada', '#B42318'], l: ['Leve', '#7A4B00'], i: ['Informativa', '#4A5A73'] };
const dh = (iso) => (iso ? `${U.fmtDM(iso)} ${U.fmtHora(iso)}` : '—');
const dhFim = (iso) => (iso ? `${U.fmtDMFim(iso)} ${U.fmtFim(iso)}` : '—'); // término de turno: meia-noite = 24:00
// valores idênticos em 3 ou mais leituras seguidas do mesmo servidor (qualidade 2 em 2 h e processo)
function valoresRepetidos(nome, de, ate) {
  const out = []; const ini = `${de}T00:00:00`, fim = `${ate}T23:59:59`;
  const seq = (regs, ks, passo, rot) => {
    const chave = (r) => { const v = ks.map((k) => (r[k] === null || r[k] === undefined ? '' : r[k])); return v.filter((x) => x !== '').length >= 3 ? JSON.stringify(v) : `§${r.id}`; };
    let run = []; const fecha = () => { if (run.length >= 3) out.push({ de: run[0].ref, ate: run[run.length - 1].ref, n: run.length, rot, vals: ks.filter((k) => run[0].r[k] !== null && run[0].r[k] !== undefined).map((k) => `${k} ${nf(run[0].r[k], 2)}`).join('; ') }); run = []; };
    for (const x of regs) { const p = run[run.length - 1]; if (p && U.minEntre(p.ref, x.ref) === passo && chave(p.r) === chave(x.r)) run.push(x); else { fecha(); run = [x]; } }
    fecha();
  };
  seq(S.lista('q2h').filter((r) => r.por === nome).map((r) => ({ r, ref: Hora.ISO(r.dia, r.h) })).filter((x) => x.ref >= ini && x.ref <= fim).sort((a, b) => a.ref.localeCompare(b.ref)), ['ph', 'cor', 'turb', 'fl', 'cl', 'f1', 'f2', 'f3', 'f4'], 120, 'qualidade 2 em 2 h');
  seq(S.lista('proc').filter((r) => r.por === nome).map((r) => ({ r, ref: Hora.janelaTurno(r.dia, r.k).ini })).filter((x) => x.ref >= ini && x.ref <= fim).sort((a, b) => a.ref.localeCompare(b.ref)), PRC.map((c) => c[0]), 360, 'processo e análises');
  return out;
}
function inconformidades(nome, de, ate) {
  const it = []; const add = (em, cat, grav, fato, decl = '', fonte = '') => it.push({ em, cat, grav, fato, decl, fonte });
  const agora = U.agoraISO(); const iniP = `${de}T00:00:00`, fimP = `${ate}T23:59:59`; const noP = (iso) => iso && iso >= iniP && iso <= fimP;
  const a = analisarServidor(nome, de, ate);
  const ts = Turno.todos().filter((t) => t.nome === nome && t.ini <= fimP && Turno.fimEfetivo(t) >= iniP);
  const tTxt = (t) => `${(t.turnos || []).join(' + ')} ${dh(t.ini)} → ${dhFim(t.fim)}`;
  for (const t of ts) {
    const e = t.entrega; const atual = Turno.atual() && Turno.atual().id === t.id; const ini = t.assumido && t.assumido > t.ini ? t.assumido : t.ini;
    if (e && e.naoEntregue) {
      const ne = e.naoEntregue; const ult = ne.ultimaAtividade || Atividade.ultima(nome, ini, e.em);
      const pend = (e.pend || []).length ? ` Lançamentos pendentes no encerramento: ${e.pend.length} (${e.pend.join(', ')}).` : '';
      const avs = S.lista('log').filter((x) => x.tipo === 'aviso' && x.nome === nome && x.em >= t.fim && x.em <= e.em).sort((a, b) => a.em.localeCompare(b.em)).map((x) => `${U.fmtHora(x.em)} ${/resposta/.test(x.det) ? `(${x.det.replace('resposta ao aviso de término: ', 'respondeu: ')})` : '(aviso exibido)'}`);
      // encerrado pelo sistema: abandono quando a última atividade ficou mais de 30 min antes do término previsto; se trabalhou até perto do fim, é falta de entrega (moderada)
      const perto = ult && U.minEntre(ult, t.fim) <= 30;
      const cont = ne.auto ? Contingencia.sobrepoe(t.fim, e.em) : null;
      if (cont) add(e.em, 'Turno encerrado por contingência', 'i', `Turno ${tTxt(t)} encerrado automaticamente às ${dh(e.em)}, quando o ${APAR} voltou a funcionar: período de contingência ${Contingencia.rotulo(cont)} (${cont.motivo}${cont.txt ? ` – ${cont.txt}` : ''}; ${dh(cont.de)} → ${dh(cont.ate)}), liberado pela administração. Registro informativo – não é falta do servidor.${pend}`, '', `turno ${t.id}`);
      else if (ne.auto) add(e.em, perto ? 'Turno não entregue (sem a entrega no fim)' : 'Turno não entregue (abandono)', perto ? 'g' : 'x', `Turno ${tTxt(t)} sem entrega e sem extensão do término; encerrado automaticamente pelo sistema às ${dh(e.em)} (${TOL_VENCE_H} h após o término previsto). Última atividade do servidor no ${APAR}: ${dh(ult)}${perto ? ' (até perto do término previsto)' : ` (${U.durTxt(U.minEntre(ult || t.ini, t.fim))} antes do término previsto)`}.${avs.length ? ` Avisos de término no ${APAR}: ${avs.join(', ')}.` : ''}${pend}`, '', `turno ${t.id}`);
      else add(e.em, 'Turno não entregue (abandono)', 'x', `Turno ${tTxt(t)} encerrado às ${dh(e.em)} quando ${ne.por} assumiu a ETA. ${ne.por} declarou que ${nome} NÃO ESTAVA PRESENTE na ETA e NÃO FEZ a entrega do turno${ne.chegada ? ` (chegada de ${nomeCurto(ne.por)} à ETA às ${U.fmtHora(ne.chegada)})` : ''}. Última atividade do servidor no ${APAR}: ${dh(ult)}.${pend}`, `Declaração de ${ne.por} (ciência às ${U.fmtHora(ne.ciencia)}): "${ne.just}"`, `turno ${t.id}`);
    } else if (!e && !atual && t.fim < agora) add(t.fim, 'Turno não entregue (abandono)', 'x', `Turno ${tTxt(t)} sem registro de entrega. Última atividade do servidor no ${APAR}: ${dh(Atividade.ultima(nome, ini, agora))}.`, '', `turno ${t.id}`);
    if (e && !e.naoEntregue) {
      if (e.em > U.addHoras(t.fim, 0.5)) add(e.em, 'Entrega após o término previsto', 'l', `Turno ${tTxt(t)} entregue às ${dh(e.em)}, ${U.durTxt(U.minEntre(t.fim, e.em))} depois do término previsto, sem estender o término.`, '', `turno ${t.id}`);
      const contE = (e.pend || []).length ? Contingencia.sobrepoe(ini, e.em) : null;
      if (contE) add(e.em, 'Entrega com pendências em período de contingência', 'i', `Turno ${tTxt(t)} entregue com ${e.pend.length} lançamento(s) não feito(s): ${e.pend.join(', ')} – o turno coincide com o período de contingência ${Contingencia.rotulo(contE)} (${contE.motivo}; ${dh(contE.de)} → ${dh(contE.ate)}). Registro informativo.`, e.justPend ? `Justificativa do servidor: "${e.justPend}"` : '', `turno ${t.id}`);
      else if ((e.pend || []).length) { // (10/12, Bruno) GRAVE quando ficaram pendentes reservação E qualidade 2 em 2 h E processo – indício de que não fez nada e pediu para sair
        const tipos = ['reservação', 'qualidade', 'processo'].filter((k) => e.pend.some((p) => p.startsWith(k + ' '))); const grave = tipos.length === 3;
        add(e.em, grave ? 'Entrega com pendências em reservação, qualidade e processo' : 'Entrega com lançamentos pendentes', 'g', `Turno ${tTxt(t)} entregue com ${e.pend.length} lançamento(s) obrigatório(s) não feito(s): ${e.pend.join(', ')}.${grave ? ' Ficaram pendentes os três grupos obrigatórios (reservação, qualidade 2 em 2 h e processo e análises).' : ''}`, e.justPend ? `Justificativa do servidor (nova ciência às ${U.fmtHora(e.cienciaPend)}): "${e.justPend}"` : '', `turno ${t.id}`); }
    }
    if (Turno.horasJornada(t) < 6 && (e || !atual)) add(e ? e.em : ini, 'Turno abaixo de 6 h', 'l', `Turno ${tTxt(t)} com ${U.fmtNum(Turno.horasJornada(t), 1)} h (término efetivo ${dhFim(Turno.fimEfetivo(t))}).`, t.just6h || (e && e.just) ? `Justificativa: "${t.just6h || e.just}"` : 'Sem justificativa.', `turno ${t.id}`);
    if (t.lacuna && t.lacuna.op === 'nao') add(ini, 'Lacuna entre turnos (não incluída)', 'i', `Ao assumir, optou por não incluir as horas sem responsável de ${dh(t.lacuna.de)} a ${dh(t.lacuna.ate)} (turno anterior: ${t.lacuna.ant || '—'}).`, '', `turno ${t.id}`);
    if (t.semEntregaDe) add(ini, 'Assumiu a ETA sem a entrega do colega', 'i', `Assumiu a ETA com o turno de ${t.semEntregaDe.nome} em aberto; declarou que o colega não estava presente e não fez a entrega. (Registro informativo – não é falta deste servidor.)`, `Justificativa: "${t.semEntregaDe.just}"`, `turno ${t.id}`);
    // períodos sem nenhuma atividade no aparelho dentro do próprio turno (> 120 min – 10/12, Bruno)
    const fimAt = e ? (e.naoEntregue && e.naoEntregue.auto ? t.fim : e.em) : (t.fim < agora ? t.fim : agora);
    // período sem atividade: só pesa (moderada) quando, nele, ficou lançamento obrigatório sem fazer; sem falta é informativo (serviço longe do aparelho)
    for (const l of Atividade.lacunas(nome, ini, fimAt, 120)) if (noP(l.de) && !Contingencia.sobrepoe(l.de, l.ate)) { const f = a.falt.filter((x) => x.ref > l.de && x.ref <= l.ate).length;
      add(l.de, 'Período sem atividade no aparelho durante o turno', f ? 'm' : 'i', `Nenhum registro do servidor de ${dh(l.de)} a ${dh(l.ate)} (${U.durTxt(l.min)}) dentro do próprio turno ${tTxt(t)}${f ? `; ${f} lançamento(s) obrigatório(s) desse período não foram feitos` : '; sem lançamento obrigatório pendente no período'}.`, '', `turno ${t.id}`); }
  }
  // lançamentos obrigatórios não feitos (agrupados por dia e tipo)
  const fg = {}; for (const f of a.falt) (fg[`${f.tipo}|${f.dia}`] = fg[`${f.tipo}|${f.dia}`] || []).push(f);
  for (const l of Object.values(fg)) add(l[l.length - 1].ref, 'Lançamento obrigatório não realizado', 'g', `${l[0].tipo === 'Processo' ? `Processo e análises – ${l.map((x) => x.nome).join(', ')}` : `Qualidade 2 em 2 h – ${l.map((x) => Hora.rotulo(x.h)).join(', ')}`} de ${U.fmtDM(l[0].dia)} não lançado(s) nas horas sob sua responsabilidade.`);
  // (10/12, Bruno) lançamento com atraso NÃO é inconformidade (o que conta é a entrega do turno com tudo preenchido)
  // (lançamento em bloco: só informativo, ver Rastreabilidade)
  // (14/12, Bruno) lançamento em bloco é só informativo (Rastreabilidade): não entra como inconformidade
  // (10/12, Bruno) valores repetidos NÃO entram como inconformidade nem na rastreabilidade
  for (const e of a.inc) add(e.em, 'Lançamento em horário de outro servidor', 'l', `${e.det} lançado às ${dh(e.em)}; às ${U.fmtHora(e.ref)} o responsável era ${Turno.responsavel(e.ref)}.`);
  for (const v of a.vazFora) add(v.em, 'Vazão fora da lista de vazões', 'l', `Vazão de ${U.fmtNum(v.ls, 2)} L/s registrada às ${dh(v.em)}.`);
  // correções, relógio, tentativas, PIN
  for (const e of S.lista('log').filter((x) => x.nome === nome && noP(x.em))) {
    if (e.tipo === 'correcao') add(e.em, e.de ? 'Correção de lançamento de outro servidor' : 'Correção de lançamento', e.de ? 'l' : 'i', e.det.charAt(0).toUpperCase() + e.det.slice(1) + '.');
    if (e.tipo === 'tentativa') add(e.em, 'Tentativa de entrar com turno de outro em aberto', 'i', e.det.charAt(0).toUpperCase() + e.det.slice(1) + '.');
    if (e.tipo === 'pin_refeito') add(e.em, 'PIN refeito', 'i', e.det + '.');
  }
  // (09/12, Bruno) coliformes "ausente automático" (48 h sem resultado): NÃO entra na rastreabilidade nem no relatório de inconformidades
  it.sort((x, y) => x.em.localeCompare(y.em));
  return { it, ts, a };
}
async function relInconf(nome, de, ate, num) {
  const { it, ts } = inconformidades(nome, de, ate); const integ = await Integridade.verificar();
  const cont = {}; for (const x of it) { const k = `${x.grav}|${x.cat}`; cont[k] = (cont[k] || 0) + 1; }
  const ordem = ['x', 'g', 'm', 'l', 'i']; const cats = Object.keys(cont).sort((a, b) => ordem.indexOf(a[0]) - ordem.indexOf(b[0]) || a.localeCompare(b));
  const nG = (g) => it.filter((x) => x.grav === g).length;
  const tsRows = ts.map((t) => { const e = t.entrega; const atual = Turno.atual() && Turno.atual().id === t.id;
    const sit = e && e.naoEntregue ? `<b class="fora">${turnoAbandonado(t) ? 'ABANDONO (GRAVÍSSIMA) – ' : ''}NÃO ENTREGUE</b> – ${e.naoEntregue.auto ? 'encerrado automaticamente' : `encerrado quando ${E(nomeCurto(e.naoEntregue.por))} assumiu`} ${dh(e.em)}` : e ? `entregue ${dh(e.em)}${e.declaracao ? ' • declaração ✓' : ''}${(e.pend || []).length ? ` • <span class="fora">${e.pend.length} pendência(s)</span>` : ''}` : atual ? 'em andamento' : '<b class="fora">sem entrega</b>';
    return `<tr><td>${U.fmtDM(t.ini)}</td><td class="e">${E((t.turnos || []).join(' + '))}</td><td>${dh(t.ini)} → ${dhFim(t.fim)}</td><td>${t.ciencia ? U.fmtHora(t.ciencia.em || t.ini) : '—'}</td><td class="e">${sit}</td><td>${dh(Atividade.ultima(nome, t.assumido && t.assumido > t.ini ? t.assumido : t.ini, e ? e.em : U.agoraISO()))}</td></tr>`; }).join('');
  const corpo = `<div class="rel">
  <h2>1. RESUMO</h2>
  <div class="kpis" style="grid-template-columns:repeat(5,minmax(0,1fr))"><div><b>${ts.length}</b><span>turnos no período</span></div><div><b class="${nG('x') ? 'fora' : ''}">${nG('x')}</b><span>gravíssimas (abandono)</span></div><div><b class="${nG('g') ? 'fora' : ''}">${nG('g')}</b><span>graves</span></div><div><b class="${nG('m') ? 'fora' : ''}">${nG('m')}</b><span>moderadas</span></div><div><b>${nG('l')} • ${nG('i')}</b><span>leves • informativas</span></div></div>
  ${cats.length ? `<table class="rt"><tr><th>Categoria</th><th>Gravidade</th><th>Quantidade</th></tr>${cats.map((k) => { const [g, c] = [k[0], k.slice(2)]; return `<tr><td class="e">${E(c)}</td><td style="color:${GRAV[g][1]};font-weight:700">${GRAV[g][0]}</td><td>${cont[k]}</td></tr>`; }).join('')}</table>` : '<p class="vz">Nenhuma inconformidade registrada no período.</p>'}
  <h2>2. RELAÇÃO CRONOLÓGICA DOS FATOS REGISTRADOS</h2>
  ${it.length ? `<table class="rt"><tr><th>Nº</th><th>Data e hora</th><th>Categoria</th><th>Fato registrado</th><th>Justificativa / declaração</th></tr>${it.map((x, i) => `<tr><td>${i + 1}</td><td>${dh(x.em)}</td><td class="e" style="color:${GRAV[x.grav][1]};font-weight:700">${E(x.cat)}<br><span style="font-weight:600">${GRAV[x.grav][0]}</span></td><td class="e">${E(x.fato)}</td><td class="e">${E(x.decl || '—')}</td></tr>`).join('')}</table>` : '<p class="vz">Sem registros.</p>'}
  <h2>3. TURNOS DO SERVIDOR NO PERÍODO</h2>
  ${ts.length ? `<table class="rt"><tr><th>Dia</th><th>Turno</th><th>Início → término previsto</th><th>Ciência</th><th>Entrega / encerramento</th><th>Última atividade no ${APAR}</th></tr>${tsRows}</table>` : '<p class="vz">Nenhum turno no período.</p>'}
  <h2>4. CRITÉRIOS ADOTADOS (iguais para todos os servidores)</h2>
  <ul class="oc">
    <li>Todos os fatos vêm dos registros automáticos do aplicativo da ETA 1 (servidor identificado pelo PIN pessoal; data e hora reais do ${APAR} gravadas em cada lançamento, confirmação, entrada e saída).</li>
    <li>Lançamentos: reservação, qualidade 2 em 2 h e processo e análises são obrigatórios em todos os turnos e devem estar todos lançados até a ENTREGA do turno. O servidor pode anotar na folha física e lançar no aplicativo até o fim do turno: lançar depois do horário não é inconformidade e não tira nota no Desempenho. O que não foi lançado aparece como pendência na entrega e conta como lançamento obrigatório não realizado (GRAVE).</li>
    <li>Lançamento em bloco (várias leituras de qualidade lançadas em sequência depois do horário, por exemplo transcrição da prancheta) não é inconformidade: aparece só como informação na Rastreabilidade.</li>
    <li>Turno não entregue: turno assumido e não entregue pelo servidor. ABANDONO de turno é GRAVÍSSIMA; não entregar o turno tendo trabalhado até perto do término é GRAVE. O turno é encerrado quando um colega assume declarando ausência e falta de entrega (abandono), ou automaticamente ${TOL_VENCE_H} h após o término previsto sem entrega nem extensão, inclusive nos fins de semana e horários sem operador (abandono quando a última atividade ficou mais de 30 min antes do término; sem a entrega no fim quando trabalhou até perto do término). Período sem atividade: mais de 120 min sem nenhum registro do servidor dentro do próprio turno (serviços de lavagem e floculador/decantador contam como atividade); só é inconformidade quando, nesse período, ficou lançamento obrigatório sem fazer.</li>
    <li>Entrega: exige confirmações e, quando há lançamentos pendentes, justificativa e nova ciência do servidor. Entrega com lançamentos pendentes é GRAVE (com destaque quando ficaram pendentes os três grupos obrigatórios: reservação, qualidade 2 em 2 h e processo e análises). Depois da entrega, as horas do turno ficam travadas: só a administração libera lançamento posterior (e a pendência da entrega continua registrada). Lançamento depois do horário não pede motivo.</li>
    <li>Contingência: período de falta de energia ou equipamento parado, liberado pela administração com senha, período e motivo (o aplicativo confere se houve atividade no período). Nesse período não há atraso, pendência nem período sem atividade; os lançamentos feitos depois pelo "Dia da rotina" ficam marcados como de contingência; turno encerrado automaticamente por causa da falha é informativo.</li>
    <li>Horários sem operador previstos na escala não geram falta. Justificativas e declarações do servidor e de colegas são transcritas sem alteração.</li>
  </ul>
  <h2>5. INTEGRIDADE DOS REGISTROS</h2>
  <ul class="oc">
    <li>Cadeia de verificação (SHA-256 encadeado e numerado): <b class="${integ.ok ? '' : 'fora'}">${integ.ok ? 'ÍNTEGRA' : 'FALHA'}</b> – ${integ.n} registros conferidos${integ.semCadeia ? ` (${integ.semCadeia} registros anteriores à cadeia, de 09/12/2026)` : ''}; último elo: ${integ.h.slice(0, 16)}…${integ.ok ? '' : ` • ${E(integ.falhas.slice(0, 5).join('; '))}`}</li>
    <li>Os registros também saem no arquivo do mês (aba RASTREABILIDADE) enviado à chefia, que serve de cópia fora do ${APAR}.</li>
  </ul>
  <p class="ref" style="margin-top:10px">Este relatório reúne fatos registrados pelo sistema e não constitui juízo de responsabilidade. Os fatos devem ser apurados com garantia do contraditório e da ampla defesa ao servidor.</p>
</div>`;
  const cod = (await hashTxt(`${num || ''}|${nome}|${de}|${ate}|${corpo}`)).slice(0, 16).toUpperCase().replace(/(.{4})(?=.)/g, '$1-');
  const pos = Equipe.pos(nome);
  return { titulo: 'RELATÓRIO DE INCONFORMIDADES', ident: [['Nº', num || '(numerado ao gerar o PDF)'], ['Servidor', `${nome}${pos ? ` (posição ${pos})` : ''}`], ['Período', `${U.fmtDM(de)}/${de.slice(0, 4)} a ${U.fmtDM(ate)}/${ate.slice(0, 4)}`], ['Código de verificação', cod]], corpo,
    assin: `<div class="imp-ass"><div class="imp-obs"><b>Observações:</b><span></span><span></span></div>
      <div class="imp-assblk"><div class="imp-gass"><div class="imp-a1"><div class="imp-linha2"></div><div class="imp-nome">${E(CHEFIA_NOME)}</div><div class="imp-cargo">Chefe do Controle de Qualidade • responsável</div></div>
      <div class="imp-a1"><div class="imp-linha2"></div><div class="imp-nome">${E(nome)}</div><div class="imp-cargo">Ciência do servidor (recebimento) • data: ____/____/______</div></div></div>
      <div class="imp-decl" style="margin-top:6px">A assinatura do servidor indica apenas o recebimento de cópia deste relatório. Recusa em assinar: testemunhas ______________________ e ______________________.</div></div></div>`, n: it.length };
}
const noPer = (iso, de, ate) => iso && iso.slice(0, 10) >= de && iso.slice(0, 10) <= ate;
ADMR.inconf = {
  async html(nome, per = 'mes', de, ate) {
    const nomes = Equipe.ativos().map((e) => e.nome); nome = nome ? decodeURIComponent(nome) : nomes[0]; const P = periodoRastro(per, de, ate);
    App.inc = { nome, per, de: P.de, ate: P.ate };
    const doc = await relInconf(nome, P.de, P.ate); App.relDoc = doc;
    const sel = (id, ops, v, st = '#C9D6E8') => `<select id="${id}" style="height:46px;border-radius:10px;border:2px solid ${st};padding:0 10px;font-family:Inter,sans-serif;font-size:16px;font-weight:700;background:#FFFFFF;color:#1B2A44">${ops.map(([k, t]) => `<option value="${E(k)}"${k === v ? ' selected' : ''}>${E(t)}</option>`).join('')}</select>`;
    return kTela(admCab('Relatório de inconformidades'), `<main style="flex:1;padding:16px 28px;display:flex;flex-direction:column;gap:12px">
    <section class="pc-full" style="background:#FFFFFF;border-radius:14px;padding:14px 16px;display:grid;grid-template-columns:1.4fr 1fr${per === 'datas' ? ' .8fr .8fr' : ''};gap:10px;align-items:end">
      <label style="${LAB};font-size:13px">Servidor${sel('icnome', nomes.map((n) => [n, n]), nome, '#003D90')}</label>
      <label style="${LAB};font-size:13px">Período${sel('icper', [['mes', periodoRastro('mes').txt], ['ant', periodoRastro('ant').txt], ['datas', 'Escolher datas']], per)}</label>
      ${per === 'datas' ? `<label style="${LAB};font-size:13px">De<input type="date" id="icde" value="${P.de}" max="${U.hoje()}" style="height:46px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:16px"></label><label style="${LAB};font-size:13px">Até<input type="date" id="icate" value="${P.ate}" max="${U.hoje()}" style="height:46px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:16px"></label>` : ''}
    </section>
    <section class="pc-full rel-prev" style="background:#FFFFFF;border-radius:14px;padding:18px 22px">
      <div style="text-align:center;font-size:18px;font-weight:800;color:#1B2A44;margin-bottom:8px">${E(doc.titulo)}</div>
      <div style="text-align:center;font-size:14px;color:#4A5A73;margin-bottom:10px">${doc.ident.map(([k, v]) => `${E(k)}: <b>${E(v)}</b>`).join(' • ')}</div>
      ${doc.corpo}
    </section>
  </main>`, `<footer style="${KS.foot}"><button type="button" data-acao="voltar" data-para="#/admin" style="${KS.btVoltar}">Voltar</button><button type="button" data-acao="imprimir" style="${KS.btPri};font-size:17px">Gerar relatório de inconformidades (PDF)</button></footer>`);
  },
  depois() {
    const go = (o = {}) => { const s = { ...App.inc, ...o }; ir(`#/admin/inconf/${encodeURIComponent(s.nome)}/${s.per}${s.per === 'datas' ? `/${s.de}/${s.ate}` : ''}`); };
    $('#icnome').onchange = (e) => go({ nome: e.target.value }); $('#icper').onchange = (e) => go({ per: e.target.value });
    const d1 = $('#icde'), d2 = $('#icate'); if (d1) d1.onchange = () => go({ de: d1.value }); if (d2) d2.onchange = () => go({ ate: d2.value });
  },
};
// PDF numerado: RIN-nnn/AAAA, registrado na Rastreabilidade
async function imprimirInconf() {
  const s = App.inc; const ano = U.hoje().slice(0, 4); const sq = S.kv.rinSeq && S.kv.rinSeq.ano === ano ? S.kv.rinSeq.n + 1 : 1; await S.setKV('rinSeq', { ano, n: sq });
  const num = `RIN-${String(sq).padStart(3, '0')}/${ano}`; const doc = await relInconf(s.nome, s.de, s.ate, num);
  await S.registrar('admin', 'Administração', `emitiu o ${num} (relatório de inconformidades) de ${s.nome}, ${U.fmtDM(s.de)} a ${U.fmtDM(s.ate)} • ${doc.n} registro(s) • código ${doc.ident[3][1]}`);
  montarImpressao(doc);
}
