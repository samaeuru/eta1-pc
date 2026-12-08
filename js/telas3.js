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
  copia: '<path d="M5 4h11l3 3v13H5z"></path><path d="M8 4v5h7V4"></path><path d="M8 20v-6h8v6"></path>',
  trocasenha: '<rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path>',
};
const ADM = [['equipe', 'Equipe', 'servidores, posições do MENU e situação do PIN'], ['rastro', 'Rastreabilidade', 'acessos, pontualidade e ocorrências por servidor'], ['horasadm', 'Horas adicionais', 'controle por servidor e mês • resumo consolidado'],
  ['escala', 'Horários sem operador', 'escala do mês • horas previstas sem cobertura'], ['desempenho', 'Desempenho dos servidores', 'indicadores objetivos • classificação do mês e do ano'], ['fimmes', 'Fim do mês', 'conferir e exportar as fichas'],
  ['copia', 'Cópia de segurança', `salvar e restaurar todos os dados do ${APAR}`], ['trocasenha', 'Trocar a senha da administração', 'nova senha e novo código de recuperação']];
ROTAS.admin = {
  html(sub, ...args) {
    if (!adminOk()) { setTimeout(() => ir('#/adminsenha'), 0); return ''; }
    renovarAdmin();
    if (sub && ADMR[sub]) return ADMR[sub].html(...args);
    const card = ([k, n, d]) => `<a href="#/admin/${k}" style="background:#FFFFFF;border:2px solid #DCE3EE;border-radius:16px;padding:22px 24px;text-decoration:none;color:#1B2A44;display:flex;align-items:center;gap:18px">
      <span style="width:56px;height:56px;border-radius:14px;background:#EAF2FF;display:flex;align-items:center;justify-content:center;flex:none"><svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#003D90" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg></span>
      <span style="flex:1;display:flex;flex-direction:column;gap:4px"><span style="font-size:21px;font-weight:800">${n}</span><span style="font-size:15px;color:#4A5A73">${d}</span></span>
      <span aria-hidden="true" style="font-size:26px;font-weight:800;color:#003D90">›</span></a>`;
    const ult = S.kv.ultimaCopia; const lembra = !ult || U.minEntre(ult, U.agoraISO()) > 7 * 1440;
    return kTela(kCab('Administração', SUB_ADM, { voltar: '' }).replace('<header style="', '<header style="').replace(/<div style="flex:1/, `<a href="#" data-acao="saiadm" aria-label="Sair da administração" style="width:46px;height:46px;border-radius:12px;background:#1A55A8;display:flex;align-items:center;justify-content:center;flex:none">${K_SETA}</a><div style="flex:1`),
      `<main style="flex:1;padding:24px 28px;display:flex;flex-direction:column;gap:14px">
    <div style="font-size:15px;color:#4A5A73;display:flex;justify-content:space-between"><span>${E(CHEFIA_NOME)} • acesso liberado às ${U.fmtHora(App.adminDesde || U.agoraISO())}</span><span>aplicativo ${PC ? 'PC ' : ''}v${VERSAO} • ficha ${CFG.versaoFicha}</span></div>
    ${lembra ? `<a href="#/admin/copia" style="text-decoration:none;background:#FFF1D6;border:2px solid #E0A100;border-radius:12px;padding:10px 14px;color:#7A4B00;font-size:15px;font-weight:700">⚠ Cópia de segurança ${ult ? `há ${Math.floor(U.minEntre(ult, U.agoraISO()) / 1440)} dias` : 'nunca feita'} – faça a cópia semanal ›</a>` : ''}
    ${ADM.map(card).join('')}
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
  // lançamento em bloco: 2+ leituras (qualidade 2/2 h e processo) de horários diferentes lançadas em sequência (até 10 min entre si), fora da tolerância de 30 min
  const regs = [...S.lista('q2h'), ...S.lista('proc')].filter((r) => r.por === nome && r.em >= de && r.em <= ate + 'T23:59:59').map((r) => ({ em: r.em, ref: r.ref || (r.h ? Hora.ISO(r.dia, r.h) : Hora.janelaTurno(r.dia, r.k).ini), r })).sort((a, b) => a.em.localeCompare(b.em));
  const out = []; let bloco = [];
  const fecha = () => { const fora = bloco.filter((x) => U.minEntre(x.ref, x.em) > 30); if (bloco.length >= 2 && fora.length >= 2) out.push(bloco.slice()); bloco = []; };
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
    ...S.lista('res').filter(noPer).map((r) => ({ em: r.em, ref: Hora.ISO(r.dia, r.h), det: `reservação ${Hora.rotulo(r.h)}`, tipo: 'res' })),
    ...S.lista('q2h').filter(noPer).map((r) => ({ em: r.em, ref: Hora.ISO(r.dia, r.h), det: `qualidade 2 em 2 h ${Hora.rotulo(r.h)}`, tipo: 'q2' })),
    ...S.lista('proc').filter(noPer).map((r) => { const j = Hora.janelaTurno(r.dia, r.k); return { em: r.em, ref: U.addHoras(j.fim, -0.5), det: `processo e análises – ${Hora.TURNOS[r.k]}`, tipo: 'proc' }; }),
  ];
  const atr = lanc.filter((e) => e.tipo !== 'res' && U.minEntre(e.ref, e.em) > 30).map((e) => ({ e, min: U.minEntre(e.ref, e.em) }));
  const ts = Turno.todos().filter((t) => t.nome === nome && t.ini.slice(0, 10) >= U.addDias(de, -1) && t.ini.slice(0, 10) <= ate);
  const falt = [];
  for (const t of ts) {
    const fim = Turno.fimEfetivo(t) < agora ? Turno.fimEfetivo(t) : agora; const tt = { ...t, fim };
    for (const s of Turno.slots(tt)) { const iso = Hora.ISO(s.dia, s.h); if (iso.slice(0, 10) < de || iso > fimP || Escala.semOperador(iso) || U.minEntre(iso, agora) <= 30) continue;
      if (s.h % 2 === 1 && !Q2.get(s.dia, s.h)) falt.push({ tipo: 'Qualidade', ref: iso, dia: s.dia, h: s.h }); }
    for (const p of Turno.processos(t)) if (p.janela.fim <= agora && p.janela.ini.slice(0, 10) >= de && p.janela.ini <= fimP && !Proc.get(p.dia, p.t)) falt.push({ tipo: 'Processo', ref: p.janela.fim, dia: p.dia, nome: Hora.TURNOS[p.t] });
  }
  const corr = log.filter((e) => e.tipo === 'correcao');
  const inc = lanc.filter((e) => { const r = e.tipo === 'proc' ? '' : Turno.responsavel(e.ref); return r && r !== nome; });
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
      <label style="${LAB};font-size:13px">Mostrar<select id="rsmos" style="height:46px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:16px;background:#FFFFFF;color:#1B2A44">${[['oc', 'Só ocorrências'], ['cond', 'Só conduta irregular'], ['tudo', 'Tudo']].map(([v, t]) => `<option value="${v}"${v === mostrar ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
    </div>${per === 'datas' ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label style="${LAB};font-size:13px">De<input type="date" id="rsde" value="${P.de}" max="${U.hoje()}" style="height:46px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:16px"></label><label style="${LAB};font-size:13px">Até<input type="date" id="rsate" value="${P.ate}" max="${U.hoje()}" style="height:46px;border-radius:10px;border:2px solid #C9D6E8;padding:0 10px;font-family:Inter,sans-serif;font-size:16px"></label></div>` : ''}`;
    const botoes = `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px"><button type="button" data-acao="imprimir" style="height:56px;border-radius:12px;border:2px solid #003D90;background:#FFFFFF;color:#003D90;font-family:Inter,sans-serif;font-size:17px;font-weight:700;cursor:pointer">Gerar relatório ${nome === 'Todos' ? 'da comparação' : 'do servidor'} (PDF)</button><button type="button" data-acao="rstodos" style="height:56px;border-radius:12px;border:2px solid #C9D6E8;background:#FFFFFF;color:#1B2A44;font-family:Inter,sans-serif;font-size:17px;font-weight:700;cursor:pointer">${nome === 'Todos' ? 'Voltar ao servidor' : 'Comparar todos os servidores'}</button></div>`;
    const sec = (h, st = 'padding:10px 16px') => `<section style="background:#FFFFFF;border-radius:14px;${st};display:flex;flex-direction:column">${h}</section>`;
    if (nome === 'Todos') {
      const cols = ['Servidor', 'Lanç.', 'No horário', 'Atraso', 'Faltando', 'Correções', 'Incompat.', 'Conduta'];
      const linhas = nomes.map((n) => { const a = analisarServidor(n, P.de, P.ate); return [E(n), a.lanc.length, `${a.pctOk}%`, a.atr.length, a.falt.length, a.corr.length, a.inc.length + a.vazFora.length, a.cond.length]; });
      return kTela(admCab('Rastreabilidade'), `<main style="flex:1;padding:16px 28px;display:flex;flex-direction:column;gap:12px">${filtros}
        ${sec(`<h2 style="margin:4px 0 8px;font-size:15px;font-weight:800;color:#003D90">COMPARAÇÃO – TODOS OS SERVIDORES • ${E(P.txt.toUpperCase())}</h2><div style="display:grid;grid-template-columns:minmax(0,2.4fr) repeat(7,minmax(0,1fr));font-size:14px;border:1px solid #DCE3EE;border-radius:10px;overflow:hidden">${cols.map((c, i) => celT(c, T_CAB, i ? 'center' : 'left', '8px 6px')).join('')}${linhas.map((l) => l.map((v, i) => celT(v, T_LIN + (i === 7 && v ? ';color:#B42318;font-weight:800' : ''), i ? 'center' : 'left', '8px 6px')).join('')).join('')}</div><span style="margin-top:8px;font-size:13px;color:#4A5A73">Escolha um servidor em "Servidor" para ver o detalhe.</span>`, 'padding:12px 16px')}
        ${botoes}</main>`, `<footer style="padding:14px 28px 18px;background:#FFFFFF;border-top:1px solid #DCE3EE;display:flex;gap:14px;position:sticky;bottom:0"><button type="button" data-acao="voltar" data-para="#/admin" style="${KS.btVoltar}">Voltar</button></footer>`);
    }
    const a = analisarServidor(nome, P.de, P.ate);
    const condBox = a.cond.length ? `<section role="alert" style="background:#7A0E0E;color:#FFFFFF;border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:6px">
      <div style="display:flex;align-items:center;gap:10px;font-size:18px;font-weight:800"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2"><path d="M12 3l10 18H2z"></path><path d="M12 10v5"></path><path d="M12 18h.01"></path></svg>CONDUTA IRREGULAR – ${a.cond.length} ${a.cond.length > 1 ? 'ocorrências' : 'ocorrência'} no período</div>
      ${a.cond.map((b) => { const id = `${nome}|${b[0].em}`; const ok = a.conf[id]; return `<div style="display:flex;gap:12px;align-items:center"><span style="flex:1;font-size:15px;line-height:1.4">${U.fmtDM(b[0].em)} às ${U.fmtHora(b[b.length - 1].em)} – <b>${b.length} leituras lançadas em bloco em ${Math.max(1, U.minEntre(b[0].em, b[b.length - 1].em))} min</b> (${b.map((x) => `${x.r.h ? 'qualidade' : 'processo'} ${U.fmtHora(x.ref)}`).join(', ')}), fora da tolerância. Indício de fabricação de resultados.</span>${ok ? '<span style="font-size:12px;font-weight:800;padding:4px 9px;border-radius:999px;background:#FFFFFF;color:#7A0E0E">CONFIRMADA</span>' : `<button type="button" data-acao="confcond" data-id="${E(id)}" style="height:40px;padding:0 12px;border-radius:10px;border:2px solid #FFFFFF;background:transparent;color:#FFFFFF;font-family:Inter,sans-serif;font-size:14px;font-weight:800;cursor:pointer">Confirmar</button>`}</div>`; }).join('')}
    </section>` : '';
    const resumo = [[a.lanc.length, 'lançamentos', '#003D90'], [`${a.pctOk}%`, 'no horário', '#1E6B3A'], [a.atr.length, 'com atraso', '#B45309'], [a.atr.length ? hm(a.medAtr) : '—', `atraso médio${a.atr.length ? ` (maior: ${hm(a.maxAtr)})` : ''}`, '#B45309'],
      [a.falt.length, 'faltando (passou do prazo)', '#B42318'], [a.corr.length, 'correções', '#4B2A99'], [a.inc.length, 'leitura de horário em que não estava conectado', '#B42318'], [a.vazFora.length, 'vazão fora da lista', '#B42318']];
    const resumoSec = sec(`<div style="display:flex;justify-content:space-between;align-items:baseline"><h2 style="margin:0;font-size:16px;font-weight:800;color:#003D90">RESUMO – ${E(nome.toUpperCase())} • ${E(P.txt.replace(/ \(até.*\)$/, '').toUpperCase())}</h2><span style="font-size:13px;color:#4A5A73">${a.ts.length} ${a.ts.length === 1 ? 'turno' : 'turnos'} com entrada pelo PIN</span></div>
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${resumo.map(([v, n, c]) => `<div style="background:#F3F6FA;border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:2px"><span style="font-size:24px;font-weight:800;color:${c}">${v}</span><span style="font-size:13px;color:#4A5A73">${n}</span></div>`).join('')}</div>
      <div style="height:14px;border-radius:7px;overflow:hidden;display:flex;background:#EEF2F7"><span style="width:${a.pctOk}%;background:#2E8B57"></span><span style="width:${a.pctAtr}%;background:#E0A100"></span><span style="width:${a.pctFalt}%;background:#B42318"></span></div>
      <div style="display:flex;gap:16px;font-size:13px;color:#4A5A73"><span><b style="color:#2E8B57">■</b> no horário ${a.pctOk}%</span><span><b style="color:#E0A100">■</b> com atraso ${a.pctAtr}%</span><span><b style="color:#B42318">■</b> faltando ${a.pctFalt}%</span></div>`, 'padding:14px 16px;gap:10px');
    const tsRows = a.ts.slice().reverse().filter((t) => mostrar === 'tudo' || !t.entrega || (t.entrega.pend || []).length || Turno.horasJornada(t) < 6 || t.lacuna).map((t) => {
      const fim = Turno.fimEfetivo(t); const h = Turno.horasJornada(t); const inc = [];
      if (t.entrega && (t.entrega.pend || []).length) inc.push(`Pendências: ${t.entrega.pend.join(', ')}`);
      if (h < 6) inc.push(`Turno abaixo de 6 h – justificativa: "${t.just6h || (t.entrega && t.entrega.just) || 'sem justificativa'}"`);
      if (t.lacuna) inc.push(`Lacuna ${U.fmtHora(t.lacuna.de)}–${U.fmtHora(t.lacuna.ate)} ${t.lacuna.op === 'incluir' ? 'incluída no turno' : 'sem responsável'}`);
      const ultSaida = !t.entrega && a.log.filter((e) => e.tipo === 'saida' && e.em >= t.ini).pop();
      const pend = inc.length ? inc.join(' • ') : t.entrega ? 'nenhuma' : ultSaida ? `Saiu: ${ultSaida.det} às ${U.fmtHora(ultSaida.em)}` : '—';
      const atual = Turno.atual() && Turno.atual().id === t.id;
      const cel = (v, st) => `<span style="${st}">${v}</span>`;
      return `<div style="display:grid;grid-template-columns:52px 150px 50px 80px 96px minmax(0,1fr);gap:8px;padding:9px 0;border-bottom:1px solid #EEF2F7;font-size:14px;align-items:center;font-variant-numeric:tabular-nums"><b>${U.fmtDM(t.ini)}</b>${cel(`${E(t.turnos.length === 4 ? '24 h' : t.turnos.join(' + '))} • ${U.fmtHora(t.ini).slice(0, 2)}–${U.fmtHora(fim).slice(0, 2)}`, '')}${cel(`${U.fmtNum(h)} h`, `font-weight:700;color:${h < 6 ? '#B42318' : '#1B2A44'}`)}${cel(t.ciencia ? `✓ ${U.fmtHora(t.ciencia.em) || U.fmtHora(t.assumido)}` : '—', `font-weight:700;color:${t.ciencia ? '#1E6B3A' : '#B42318'}`)}${cel(t.entrega ? `✓ ${U.fmtHora(t.entrega.em)}` : atual ? 'em andamento' : 'não entregou', `font-weight:700;color:${t.entrega ? '#1E6B3A' : atual ? '#4A5A73' : '#B42318'}`)}${cel(E(pend), `color:${inc.length ? '#B42318' : '#1B2A44'};font-weight:${inc.length ? 700 : 500}`)}</div>`;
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
      else if (/sem uso/.test(s.det)) { como = `Sem uso por ${Sessao.OCIOSO_MIN} min – ${APAR} voltou à entrada`; [f, c] = ['#FFF1D6', '#7A4B00']; }
      else if (/entregou/.test(s.det)) { como = 'Entregou o turno'; [f, c] = ['#E3F1E8', '#14512B']; }
      else { como = s.det.charAt(0).toUpperCase() + s.det.slice(1); [f, c] = ['#EEF2F7', '#4A5A73']; }
      const t = U.minEntre(e.em, s ? s.em : U.agoraISO());
      return `<div style="display:grid;grid-template-columns:150px 150px 80px minmax(0,1fr);gap:10px;padding:9px 0;border-bottom:1px solid #EEF2F7;font-size:14px;align-items:center;font-variant-numeric:tabular-nums"><b>${dt(e.em)}</b><span>${s ? dt(s.em) : '—'}</span><span style="font-weight:700">${hm(t)}</span>${pill(E(como), f, c).replace('white-space:nowrap', 'white-space:normal')}</div>`;
    });
    const acSec = sec(`<div style="display:flex;justify-content:space-between;align-items:baseline;margin:4px 0 6px"><h2 style="margin:0;font-size:15px;font-weight:800;color:#003D90">REGISTRO DE ACESSOS (PIN) – ${ent.length} no período</h2><span style="font-size:13px;color:#4A5A73">um servidor conectado por vez</span></div>
      <div style="display:grid;grid-template-columns:150px 150px 80px minmax(0,1fr);gap:10px;padding:6px 0;border-bottom:2px solid #DCE3EE;font-size:12px;font-weight:800;color:#4A5A73;letter-spacing:.4px"><span>ENTRADA</span><span>SAÍDA</span><span>TEMPO</span><span>COMO ENCERROU</span></div>${acessos.slice(0, 12).join('') || '<span style="padding:9px 0;font-size:14px;color:#4A5A73">Nenhum acesso no período.</span>'}${acessos.length > 12 ? `<span style="padding:8px 0;font-size:13px;color:#4A5A73">+ ${acessos.length - 12} acessos mais antigos no relatório</span>` : ''}`);
    // ocorrências
    const ST = { at: ['atraso', '#FFF1D6', '#7A4B00'], ft: ['FALTANDO', '#FDE8E7', '#8A1C13'], cor: ['correção', '#EDE7FB', '#4B2A99'], inc: ['incompatível', '#B42318', '#FFFFFF'], irr: ['CONDUTA IRREGULAR', '#7A0E0E', '#FFFFFF'], ok: ['no horário', '#E3F1E8', '#14512B'] };
    let ev = [];
    if (mostrar !== 'cond') {
      for (const x of a.atr) ev.push({ em: x.e.em, oque: `${x.e.det.charAt(0).toUpperCase() + x.e.det.slice(1)} – lançada com ${U.durTxt(x.min)} de atraso`, det: `Leitura das ${U.fmtHora(x.e.ref)} de ${U.fmtDM(x.e.ref)}`, st: 'at' });
      const fg = {}; for (const f of a.falt) { const k = `${f.tipo}|${f.dia}`; (fg[k] = fg[k] || []).push(f); }
      for (const l of Object.values(fg)) { const f = l[0]; ev.push({ em: l[l.length - 1].ref, oque: f.tipo === 'Processo' ? `Processo e análises – ${l.map((x) => x.nome).join(', ')} não lançado` : `${f.tipo} – ${l.length > 1 ? 'horas' : 'hora'} ${l.map((x) => Hora.rotulo(x.h)).join(', ')} não ${l.length > 1 ? 'lançadas' : 'lançada'}`, det: `Dia ${U.fmtDM(f.dia)} • passou do prazo sem lançamento`, st: 'ft' }); }
      for (const e of a.corr) ev.push({ em: e.em, oque: 'Correção', det: e.det, st: 'cor' });
      for (const e of a.inc) ev.push({ em: e.em, oque: 'Leitura de horário em que não estava conectado', det: `${e.det} às ${U.fmtHora(e.em)} • às ${U.fmtHora(e.ref)} o responsável era ${Turno.responsavel(e.ref)}`, st: 'inc' });
      for (const v of a.vazFora) ev.push({ em: v.em, oque: `Vazão ${U.fmtNum(v.ls, 2)} L/s – fora da lista de vazões`, det: `Troca às ${U.fmtHora(v.em)} • conferir a vazão adotada`, st: 'inc' });
    }
    for (const b of a.cond) ev.push({ em: b[b.length - 1].em, hora: `${b[0].em.slice(11, 19)} – ${b[b.length - 1].em.slice(11, 19)}`, oque: `Lançamento em bloco: ${b.length} leituras em ${Math.max(1, U.minEntre(b[0].em, b[b.length - 1].em))} min, fora da tolerância`, det: b.map((x) => `${x.r.h ? 'qualidade' : 'processo'} ${U.fmtHora(x.ref)} (atraso ${U.durTxt(U.minEntre(x.ref, x.em))})`).join(' • '), st: 'irr' });
    if (mostrar === 'tudo') for (const e of a.lanc) if (U.minEntre(e.ref, e.em) <= 30) ev.push({ em: e.em, oque: e.det.charAt(0).toUpperCase() + e.det.slice(1), det: `Leitura das ${U.fmtHora(e.ref)} • lançada às ${U.fmtHora(e.em)}`, st: 'ok' });
    ev = ev.sort((x, y) => y.em.localeCompare(x.em));
    const evSec = sec(`<h2 style="margin:4px 0 6px;font-size:15px;font-weight:800;color:${mostrar === 'tudo' ? '#003D90' : '#8A1C13'}">${mostrar === 'tudo' ? 'LANÇAMENTOS E OCORRÊNCIAS' : mostrar === 'cond' ? 'CONDUTA IRREGULAR' : 'OCORRÊNCIAS'} – ${ev.length}</h2>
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

/* ---------- desempenho ---------- */
const PESOS = { pont: 25, comp: 25, rot: 15, ent: 15, proc: 10, cond: 10 };
const IND = [['pont', 'Pontualidade'], ['comp', 'Completude'], ['rot', 'Rotina do turno'], ['ent', 'Entrega do turno'], ['proc', 'Procedimentos'], ['cond', 'Conduta']];
function desempenho(nome, de, ate) {
  const ts = Turno.todos().filter((t) => t.nome === nome && t.ini.slice(0, 10) >= de && t.ini.slice(0, 10) <= ate && t.entrega);
  let obr = 0, feitos = 0, pontObr = 0, pontOk = 0, rot = 0, ent = 0, pObr = 0, pOk = 0, sabObr = 0, sabOk = 0, vzObr = 0, vzOk = 0;
  const entFal = [];
  for (const t of ts) {
    const tt = { ...t, fim: Turno.fimEfetivo(t) };
    const rs = Turno.slots(tt).filter((s) => !Escala.semOperador(Hora.ISO(s.dia, s.h))); const qs = rs.filter((s) => s.h % 2 === 1); const ps = Turno.processos(tt);
    obr += rs.length + qs.length + ps.length; feitos += rs.filter((s) => Res.get(s.dia, s.h)).length + qs.filter((s) => Q2.get(s.dia, s.h)).length + ps.filter((p) => Proc.get(p.dia, p.t)).length;
    for (const s of qs) { pontObr++; const q = Q2.get(s.dia, s.h); if (q && U.minEntre(Hora.ISO(s.dia, s.h), q.em) <= 30) pontOk++; }
    for (const p of ps) { pontObr++; const r = Proc.get(p.dia, p.t); if (r && r.em <= p.janela.fim) pontOk++; }
    if (t.ciencia && t.entrega) rot++;
    if (!(t.entrega.pend || []).length && !(t.lacuna && t.lacuna.op === 'nao') && (Turno.horasJornada(tt) >= 6 || t.just6h || t.entrega.just)) ent++; else entFal.push(U.fmtDM(t.ini));
    // procedimentos: contagem de estoque do sábado no turno e conferência da dosagem depois da troca de vazão
    for (let d = t.ini.slice(0, 10); d <= tt.fim.slice(0, 10); d = U.addDias(d, 1)) { const s8 = `${d}T08:00:00`; if (U.parseData(d).getDay() === 6 && s8 >= t.ini && s8 < tt.fim) { sabObr++; if (S.lista('estoque').some((x) => x.em >= s8 && x.em <= tt.fim)) sabOk++; } }
    for (const v of S.lista('vazao')) if (v.em >= t.ini && v.em < tt.fim && v.por === nome) { vzObr++; if (S.lista('dosagem').some((x) => x.em >= v.em && x.em <= tt.fim)) vzOk++; }
  }
  pObr = sabObr + vzObr; pOk = sabOk + vzOk;
  const confs = Object.keys(S.kv.condutas || {}).filter((k) => k.startsWith(nome + '|') && k.split('|')[1].slice(0, 10) >= de && k.split('|')[1].slice(0, 10) <= ate).length;
  const pc = (a, b) => (b ? Math.round((100 * a) / b) : 100);
  const ind = { pont: pc(pontOk, pontObr), comp: pc(feitos, obr), rot: pc(rot, ts.length), ent: pc(ent, ts.length), proc: pc(pOk, pObr), cond: Math.max(0, 100 - 25 * confs) };
  const nota = Math.round(Object.entries(PESOS).reduce((s, [k, p]) => s + p * ind[k], 0) / 10) / 10;
  return { nome, turnos: ts.length, ind, nota, det: {
    pont: `${pontOk} de ${pontObr} leituras de qualidade 2/2 h e processos no horário (até 30 min)`,
    comp: `${feitos} de ${obr} lançamentos obrigatórios das horas assumidas • horas sem operador da escala não contam`,
    rot: `${rot} de ${ts.length} turnos com ciência da rotina no início e entrega da ETA conferida`,
    ent: `${ent} de ${ts.length} sem pendência, sem lacuna e com 6 h ou mais (ou justificado)${entFal.length ? ` • ${entFal.slice(0, 4).join(', ')}` : ''}`,
    proc: pObr ? `${pOk} de ${pObr} – contagem de sábado ${sabOk} de ${sabObr} no prazo; aviso de troca de vazão respondido ${vzOk} de ${vzObr}` : 'sem procedimentos cobrados no período',
    cond: confs ? `${confs} conduta${confs > 1 ? 's' : ''} irregular${confs > 1 ? 'es' : ''} confirmada${confs > 1 ? 's' : ''} pela administração: −25 cada • indícios não confirmados não descontam` : 'nenhuma conduta irregular confirmada • indícios não confirmados não descontam',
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
  const cab = ['Pos.', 'Servidor', 'Turn.', 'Pont.', 'Compl.', 'Rotina', 'Entr.', 'Proc.', 'Cond.', 'Nota', 'Faixa'].map((c) => celT(c, T_CAB)).join('');
  return `<div style="display:grid;grid-template-columns:38px minmax(0,2.5fr) 46px repeat(6,minmax(0,.8fr)) 50px minmax(0,1.3fr);font-size:12.5px;border:1px solid #DCE3EE;border-radius:10px;overflow:hidden">${cab}${rs.map((r) => {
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
  const atr = lg.filter((e) => e.tipo === 'lancamento' && e.ref && U.minEntre(e.ref, e.em) > 30).length; const corr = lg.filter((e) => e.tipo === 'correcao').length;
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
  if (a === 'imprimir') return window.print();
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
