/* SAMAE Urussanga – ETA 1 • dados, regras e cálculos (sem tela)
   Regras: documento do projeto "aplicativos-tablet-etas-decisoes" e "mapeamento-ficha-eta1-app". */
'use strict';

/* ---------- utilidades ---------- */
const U = {
  pad: (n) => String(n).padStart(2, '0'),
  iso(d) { return `${d.getFullYear()}-${U.pad(d.getMonth() + 1)}-${U.pad(d.getDate())}T${U.pad(d.getHours())}:${U.pad(d.getMinutes())}:${U.pad(d.getSeconds())}`; },
  dataDe(d) { return `${d.getFullYear()}-${U.pad(d.getMonth() + 1)}-${U.pad(d.getDate())}`; },
  agora() { return U.relogio ? new Date(U.relogio) : new Date(); }, // U.relogio: só para testes
  hoje() { return U.dataDe(U.agora()); },
  agoraHM() { const d = U.agora(); return `${U.pad(d.getHours())}:${U.pad(d.getMinutes())}`; },
  agoraISO() { return U.iso(U.agora()); },
  parseData(s) { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); },
  parseISO(s) { const [dt, hr = '00:00:00'] = s.split('T'); const [y, m, d] = dt.split('-').map(Number); const [hh, mm, ss = 0] = hr.split(':').map(Number); return new Date(y, m - 1, d, hh, mm, ss); },
  fmtData(s) { if (!s) return ''; const [y, m, d] = s.slice(0, 10).split('-'); return `${d}/${m}/${y}`; },
  fmtDM(s) { if (!s) return ''; const [, m, d] = s.slice(0, 10).split('-'); return `${d}/${m}`; },
  fmtHora(iso) { return iso ? iso.slice(11, 16) : ''; },
  // término de turno (09/12, Bruno): meia-noite aparece como 24:00 do dia que termina, nunca "00:00 (amanhã)"
  fmtFim(iso) { return !iso ? '' : iso.slice(11, 16) === '00:00' ? '24:00' : iso.slice(11, 16); },
  fmtDMFim(iso) { return !iso ? '' : U.fmtDM(iso.slice(11, 16) === '00:00' ? U.addDias(iso.slice(0, 10), -1) : iso); },
  addDias(s, n) { const d = U.parseData(s); d.setDate(d.getDate() + n); return U.dataDe(d); },
  addHoras(iso, h) { const d = U.parseISO(iso); d.setTime(d.getTime() + h * 3600000); return U.iso(d); },
  minEntre(a, b) { return Math.round((U.parseISO(b) - U.parseISO(a)) / 60000); },
  semana: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
  semanaLonga: ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'],
  meses: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'],
  mesAbrev: ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'],
  diasNoMes(y, m) { return new Date(y, m, 0).getDate(); },
  num(v) {
    if (v === null || v === undefined) return null;
    if (typeof v === 'number') return isFinite(v) ? v : null;
    const s = String(v).trim().replace(/\s/g, '');
    if (s === '') return null;
    const t = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s;
    const n = Number(t); return isFinite(n) ? n : NaN;
  },
  fmtNum(v, casas) {
    if (v === null || v === undefined || v === '' || isNaN(v)) return '';
    const o = casas === undefined ? { maximumFractionDigits: 3 } : { minimumFractionDigits: casas, maximumFractionDigits: casas };
    return Number(v).toLocaleString('pt-BR', o);
  },
  esc(s) { return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  hmMin(hm) { if (!hm) return null; const [h, m] = hm.split(':').map(Number); return h * 60 + m; },
  uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); },
  durTxt(min) { min = Math.max(0, Math.round(min)); const d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60; return d ? `${d} d ${h} h` : h ? `${h} h ${U.pad(m)} min` : `${m} min`; },
};

/* ---------- horários da ETA 1 ----------
   Hora h (1..24) do dia D = leitura de D h:00; h = 24 é a 00:00 do dia seguinte (linha "00:00" da ficha).
   Qualidade 2 em 2 h: horas ímpares 01..23. Processo: 4 turnos fixos (0 Madrugada 00–06, 1 Manhã, 2 Tarde, 3 Noite). */
const Hora = {
  TURNOS: ['Madrugada', 'Manhã', 'Tarde', 'Noite'],
  ISO(dia, h) { return h === 24 ? `${U.addDias(dia, 1)}T00:00:00` : `${dia}T${U.pad(h)}:00:00`; },
  // slot (dia, h) ao qual pertence um instante "redondo" de hora cheia
  slotDe(iso) { const d = U.parseISO(iso); const h = d.getHours(); return h === 0 ? { dia: U.addDias(U.dataDe(d), -1), h: 24 } : { dia: U.dataDe(d), h }; },
  chegou(dia, h) { return U.agoraISO() >= Hora.ISO(dia, h); },
  // qualidade 2 em 2 h (09/12, Bruno): a leitura abre 30 min ANTES da hora (ex.: a das 09:00 abre às 08:30) e fica no horário até hh:45
  ANTES_Q2H: 30,
  abreQ(dia, h) { return U.agoraISO() >= U.addHoras(Hora.ISO(dia, h), -Hora.ANTES_Q2H / 60); },
  // leitura de qualidade "da vez": a próxima, se já abriu; senão a última que abriu
  qAgora() { const d = U.agora(); d.setMinutes(d.getMinutes() + Hora.ANTES_Q2H, 0, 0); d.setMinutes(0, 0, 0); const s = Hora.slotDe(U.iso(d)); return { dia: s.dia, h: s.h % 2 === 1 ? s.h : s.h - 1 }; },
  // reservação (11/12, Bruno): a hora abre 15 min ANTES (ex.: a das 09:00 abre às 08:45); pendente 30 min depois da hora
  ANTES_RES: 15,
  abreR(dia, h) { return U.agoraISO() >= U.addHoras(Hora.ISO(dia, h), -Hora.ANTES_RES / 60); },
  // hora de reservação "da vez": a próxima, se já abriu; senão a hora em vigor
  rAgora() { const d = U.agora(); d.setMinutes(d.getMinutes() + Hora.ANTES_RES, 0, 0); d.setMinutes(0, 0, 0); return Hora.slotDe(U.iso(d)); },
  QUAL: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23],
  turnoDaHora(h) { return Math.min(3, Math.floor(((h === 24 ? 24 : h) - 1) / 6)); },
  janelaTurno(dia, t) { return { ini: `${dia}T${U.pad(6 * t)}:00:00`, fim: t === 3 ? `${U.addDias(dia, 1)}T00:00:00` : `${dia}T${U.pad(6 * t + 6)}:00:00` }; },
  rotulo(h) { return h === 24 ? '24:00' : `${U.pad(h)}:00`; },
};

/* ---------- banco local (IndexedDB) ---------- */
const LOJAS = ['kv', 'turnos', 'res', 'vazao', 'q2h', 'proc', 'diaria', 'consumo', 'cloro', 'filtros', 'floc', 'recalque', 'horas', 'dosagem', 'estoque', 'qual', 'log'];
const DB = {
  nome: window.MODO_PC ? 'samae_eta1_pc' : 'samae_eta1', versao: 1, db: null, memoria: false,
  async abrir() { if (window.MODO_DEMO) { DB.usarMemoria(); return; } try { await DB.abrirIDB(); } catch (e) { DB.usarMemoria(); } },
  usarMemoria() {
    DB.memoria = true; const m = {}; for (const l of LOJAS) m[l] = new Map();
    Object.assign(DB, {
      get: async (l, k) => m[l].get(k), todos: async (l) => [...m[l].values()], chaves: async (l) => [...m[l].keys()],
      put: async (l, v, k) => { m[l].set(k !== undefined ? k : v.id, JSON.parse(JSON.stringify(v ?? null))); }, del: async (l, k) => { m[l].delete(k); }, limpar: async (l) => { m[l].clear(); },
    });
  },
  abrirIDB() {
    return new Promise((ok, erro) => {
      if (!window.indexedDB) throw new Error('sem IndexedDB');
      const t = setTimeout(() => erro(new Error('IndexedDB não respondeu')), 4000);
      const r = indexedDB.open(DB.nome, DB.versao);
      r.onupgradeneeded = () => { const db = r.result; for (const l of LOJAS) if (!db.objectStoreNames.contains(l)) l === 'kv' ? db.createObjectStore('kv') : db.createObjectStore(l, { keyPath: 'id' }); };
      r.onsuccess = () => { clearTimeout(t); DB.db = r.result; ok(); };
      r.onerror = () => erro(r.error);
    });
  },
  tx(loja, modo, fn) {
    return new Promise((ok, erro) => {
      const t = DB.db.transaction(loja, modo); const s = t.objectStore(loja); let res;
      const req = fn(s); if (req) req.onsuccess = () => { res = req.result; };
      t.oncomplete = () => ok(res); t.onerror = () => erro(t.error); t.onabort = () => erro(t.error);
    });
  },
  get: (l, k) => DB.tx(l, 'readonly', (s) => s.get(k)),
  todos: (l) => DB.tx(l, 'readonly', (s) => s.getAll()),
  chaves: (l) => DB.tx(l, 'readonly', (s) => s.getAllKeys()),
  put: (l, v, k) => DB.tx(l, 'readwrite', (s) => (k === undefined ? s.put(v) : s.put(v, k))),
  del: (l, k) => DB.tx(l, 'readwrite', (s) => s.delete(k)),
  limpar: (l) => DB.tx(l, 'readwrite', (s) => s.clear()),
};

/* ---------- estado em memória (espelho do banco) ---------- */
const S = {
  kv: {}, m: {},
  async carregar() {
    await DB.abrir();
    try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) { /* sem suporte */ }
    for (const k of await DB.chaves('kv')) S.kv[k] = await DB.get('kv', k);
    for (const l of LOJAS) if (l !== 'kv') { S.m[l] = {}; for (const r of await DB.todos(l)) S.m[l][r.id] = r; }
    S.inicializar();
  },
  async setKV(k, v) { S.kv[k] = v; await DB.put('kv', v, k); },
  inicializar() {
    if (!S.kv.equipe) { S.kv.equipe = CFG.equipePadrao.map((nome, i) => ({ pos: i + 1, nome, ativo: !!nome })); DB.put('kv', S.kv.equipe, 'equipe'); }
    if (!S.kv.pins) { S.kv.pins = {}; DB.put('kv', S.kv.pins, 'pins'); }
    if (!S.kv.escala) { S.kv.escala = { regras: [{ dias: [6, 0], ini: '22:00', fim: '06:00' }], datas: [] }; DB.put('kv', S.kv.escala, 'escala'); }
  },
  lista(l) { return Object.values(S.m[l]); },
  get(l, id) { return S.m[l][id] || null; },
  async salvar(l, r) { S.m[l][r.id] = r; await DB.put(l, r); },
  async apagar(l, id) { delete S.m[l][id]; await DB.del(l, id); },
  // cada registro da rastreabilidade entra numa CADEIA DE VERIFICAÇÃO (SHA-256 encadeado, nº sequencial):
  // apagar, alterar ou inserir registro fora do app quebra a cadeia e aparece na verificação de integridade
  _fila: Promise.resolve(),
  registrar(tipo, nome, det, extra) {
    const e = { id: U.uid(), em: U.agoraISO(), tipo, nome: nome || '', det: det || '', ...(extra || {}) };
    S._fila = S._fila.then(async () => {
      const ant = S.kv.cadeia || { n: 0, h: '0' };
      e.seq = ant.n + 1; e.hp = ant.h; e.hs = await hashTxt(`${ant.h}|${canonico(e)}`);
      await S.salvar('log', e); await S.setKV('cadeia', { n: e.seq, h: e.hs, em: e.em });
    }).catch(() => {});
    return S._fila.then(() => e);
  },
};
// texto estável de um registro (chaves em ordem, sem o próprio hash) – base do hash da cadeia
function canonico(e) { const o = {}; for (const k of Object.keys(e).filter((k) => k !== 'hs').sort()) o[k] = e[k]; return JSON.stringify(o); }
const Integridade = {
  // confere a cadeia inteira: sequência sem buracos, cada hash recalculado e o último igual ao guardado
  async verificar() {
    const l = S.lista('log').filter((e) => e.seq).sort((a, b) => a.seq - b.seq); const fal = [];
    let h = '0', n = 0;
    for (const e of l) {
      if (e.seq !== n + 1) fal.push(`registro nº ${n + 1}${e.seq > n + 2 ? ` a ${e.seq - 1}` : ''} ausente`);
      if (e.hp !== h) fal.push(`nº ${e.seq}: elo com o anterior não confere`);
      if ((await hashTxt(`${e.hp}|${canonico(e)}`)) !== e.hs) fal.push(`nº ${e.seq}: conteúdo alterado`);
      h = e.hs; n = e.seq;
    }
    const c = S.kv.cadeia; if (c && (c.n !== n || c.h !== h)) fal.push(`último registro esperado nº ${c.n}, encontrado nº ${n}`);
    return { ok: !fal.length, n, h, falhas: fal, semCadeia: S.lista('log').filter((e) => !e.seq).length };
  },
};

/* ---------- equipe, PIN, sessão ---------- */
const Equipe = {
  ativos() { return S.kv.equipe.filter((e) => e.ativo && e.nome); },
  lab() { return (S.kv.lab || []).filter((e) => e.ativo && e.nome); },
  ehLab: (nome) => !S.kv.equipe.some((e) => e.nome === nome) && (S.kv.lab || []).some((e) => e.nome === nome),
  pos(nome) { const e = S.kv.equipe.find((x) => x.nome === nome); return e ? e.pos : null; },
  temPin: (nome) => !!(S.kv.pins[nome] && S.kv.pins[nome].h),
};
async function hashTxt(txt) {
  if (window.crypto && crypto.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)); return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join(''); }
  let h = 2166136261; for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return 'f' + (h >>> 0).toString(16);
}
const hashPin = (nome, pin) => hashTxt(`samae-eta1|${nome}|${pin}`);
const Sessao = {
  OCIOSO_MIN: 0, // (10/12) 0 = sem limite de inatividade
  atual() { return S.kv.sessao || null; },
  // sessão em uso no aparelho (não está na tela de entrada aguardando o PIN)
  ativa() { const s = S.kv.sessao; return s && !s.bloq ? s : null; },
  async entrar(nome) {
    const ant = Sessao.atual();
    // o mesmo servidor voltando pelo PIN: continua a mesma sessão (não abre outra)
    if (ant && ant.nome === nome && ant.bloq) { await S.setKV('sessao', { nome, inicio: ant.inicio }); await S.registrar('retorno', nome, 'voltou com PIN (continua conectado)'); return; }
    if (ant && ant.nome !== nome) await S.registrar('saida', ant.nome, `sessão encerrada automaticamente: entrou ${nome}`);
    await S.setKV('sessao', { nome, inicio: U.agoraISO() });
    await S.registrar('entrada', nome, 'entrou com PIN');
  },
  // botão Sair: volta à tela de entrada mas CONTINUA CONECTADO; só a entrega do turno ou outro servidor entrando encerram
  async bloquear(motivo) { const s = Sessao.atual(); if (!s || s.bloq) return; await S.setKV('sessao', { ...s, bloq: true, bloqEm: U.agoraISO() }); await S.registrar('pausa', s.nome, `${motivo} – continua conectado`); },
  async sair(motivo) { const s = Sessao.atual(); if (s) await S.registrar('saida', s.nome, motivo || 'saiu pelo botão Sair'); await S.setKV('sessao', null); },
};

/* ---------- senha da chefia (10 caracteres, letras e números) ---------- */
const Chefia = {
  valida: (s) => /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{10}$/.test(s),
  criada: () => !!(S.kv.chefia && S.kv.chefia.h),
  async conferir(s) { return S.kv.chefia && (await hashTxt(`samae-eta1-chefia|${s}`)) === S.kv.chefia.h; },
  bloqueadaAte() { const b = S.kv.chefiaBloq; return b && b.ate > U.agoraISO() ? b.ate : null; },
  codigo() { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; const a = new Uint32Array(12); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => (a[i] = Math.random() * 1e9)); a.forEach((x) => (s += c[x % c.length])); return s; },
  async definir(senha, codDado) { const cod = codDado || Chefia.codigo(); await S.setKV('chefia', { h: await hashTxt(`samae-eta1-chefia|${senha}`), r: await hashTxt(`samae-eta1-rec|${cod}`), em: U.agoraISO() }); return cod; },
  async conferirCodigo(c) { return S.kv.chefia && (await hashTxt(`samae-eta1-rec|${String(c).toUpperCase().replace(/[^A-Z0-9]/g, '')}`)) === S.kv.chefia.r; },
};

/* ---------- escala: horários sem operador ---------- */
const Escala = {
  // configuração do mês (a chefia salva mês a mês; sem configuração, vale a do último mês salvo antes dele, ou a geral)
  doMes(mes) {
    const e = S.kv.escala || {}; const ms = e.meses || {};
    if (ms[mes]) return ms[mes];
    const ant = Object.keys(ms).filter((k) => k < mes).sort().pop();
    return ant ? ms[ant] : { regras: e.regras || [], datas: e.datas || [] };
  },
  semOperador(iso) {
    const d = U.parseISO(iso); const m = d.getHours() * 60 + d.getMinutes();
    const data = U.dataDe(d); const ontem = U.addDias(data, -1);
    const hoje = Escala.doMes(data.slice(0, 7)), ant = Escala.doMes(ontem.slice(0, 7));
    for (const x of [...(hoje.datas || []), ...(ant.datas || [])]) if (iso > `${x.data}T${x.ini}` && iso <= (x.fim > x.ini ? `${x.data}T${x.fim}` : `${U.addDias(x.data, 1)}T${x.fim}`)) return true;
    for (const r of hoje.regras || []) { const ini = U.hmMin(r.ini), fim = U.hmMin(r.fim); if (fim > ini) { if (r.dias.includes(d.getDay()) && m > ini && m <= fim) return true; } else if (r.dias.includes(d.getDay()) && m > ini) return true; }
    for (const r of ant.regras || []) { const ini = U.hmMin(r.ini), fim = U.hmMin(r.fim); if (fim <= ini && r.dias.includes(U.parseData(ontem).getDay()) && m <= fim) return true; }
    return false;
  },
};

/* ---------- contingência (09/12, Bruno): falta de energia / equipamento com defeito – a administração libera, com senha,
   o lançamento de um período passado; os operadores lançam pelo calendário "Dia da rotina" dentro do período e do prazo;
   as horas do período não geram atraso, pendência nem inconformidade e ficam fora do desempenho ---------- */
const Contingencia = {
  VALIDADE_H: 48, MAX_DIAS: 7,
  lista() { return (S.kv.conting || []).slice(); },
  ativa(c, ag = U.agoraISO()) { return !!c && !c.encerrada && ag <= c.validoAte; },
  ativas() { return Contingencia.lista().filter((c) => Contingencia.ativa(c)); },
  // liberação (ativa ou não) que cobre a leitura dessa hora / esse intervalo
  // só as liberações por FALHA (contingência) tiram as cobranças; a liberação de lançamento depois da entrega (tardio) só destrava
  daHora(iso) { return Contingencia.lista().filter((c) => !c.tardio && iso >= c.de && iso <= c.ate).pop() || null; },
  cobre(iso) { return !!Contingencia.daHora(iso); },
  sobrepoe(a, b) { return Contingencia.lista().filter((c) => !c.tardio && a < c.ate && b > c.de).pop() || null; },
  // liberação ATIVA (dentro do prazo) para lançar essa hora / esse turno de controle
  liberada(iso) { return Contingencia.ativas().filter((c) => iso >= c.de && iso <= c.ate).pop() || null; },
  liberadaJanela(a, b) { return Contingencia.ativas().filter((c) => a < c.ate && b > c.de).pop() || null; },
  porId(id) { return Contingencia.lista().find((c) => c.id === id) || null; },
  rotulo(c) { return c ? `nº ${c.n}/${c.ano}` : ''; },
};

/* ---------- (10/12, Bruno) turno ENTREGUE (ou encerrado) fica como foi entregue: as horas dele ficam travadas para lançamento
   e correção; só uma liberação da Administração (Liberação de contingência, inclusive "lançamento depois da entrega") destrava ---------- */
const TRAVA_ENTREGA = true; // (10/12) turno entregue travado (a mudança "prancheta" de 10/12 19:55 foi desfeita a pedido do Bruno)
const Fechado = {
  turno(iso) { return Turno.todos().find((t) => t.entrega && iso > t.ini && iso <= Turno.fimEfetivo(t)) || null; },
  hora(dia, h) { if (!TRAVA_ENTREGA) return null; const iso = Hora.ISO(dia, h); const t = Fechado.turno(iso); return t && !Contingencia.liberada(iso) ? t : null; },
  proc(dia, k) { if (!TRAVA_ENTREGA) return null; const j = Hora.janelaTurno(dia, k); const t = Turno.todos().find((x) => x.entrega && Turno.processos(x).some((p) => p.dia === dia && p.t === k)); return t && !Contingencia.liberadaJanela(j.ini, j.fim) ? t : null; },
  msg(t) { return `Esta hora é do turno de ${t.nome} (${U.fmtHora(t.ini)} → ${U.fmtFim(Turno.fimEfetivo(t))}), ${t.entrega.naoEntregue ? 'encerrado como NÃO ENTREGUE' : 'já entregue'} às ${U.fmtHora(t.entrega.em)}. Depois da entrega as horas do turno ficam travadas: só a Administração libera lançamento.`; },
};

/* ---------- turnos (jornada) ---------- */
const Turno = {
  atual() { const id = S.kv.turnoAtual; const t = id && S.get('turnos', id); return t && !t.entrega ? t : null; },
  doServidor(nome) { const t = Turno.atual(); return t && t.nome === nome ? t : null; },
  todos() { return S.lista('turnos').sort((a, b) => a.ini.localeCompare(b.ini)); },
  anterior(ini) { return Turno.todos().filter((t) => t.ini < ini).pop() || null; },
  fimEfetivo(t) { return t.entrega ? (t.entrega.fimHora || t.fim) : t.fim; },
  // horas (slots) sob responsabilidade: instantes de hora cheia em (ini, fim]
  slots(t) { const out = []; let x = U.addHoras(t.ini, 1); const fim = Turno.fimEfetivo(t); while (x <= fim) { out.push(Hora.slotDe(x)); x = U.addHoras(x, 1); } return out; },
  slotsQual(t) { return Turno.slots(t).filter((s) => s.h % 2 === 1); },
  // processos devidos: turno fixo do dia em que a jornada cobre a MAIOR parte (empate de 3 h: quem cobre a 1ª metade)
  // (09/12) a obrigação do processo sai do turno ASSUMIDO (início → término previsto): sair antes não tira o processo do turno de controle
  // que já tinha começado; só os turnos de controle que nem começaram até a saída deixam de ser dele
  processos(t) {
    const out = []; const fim = t.fim; const fimE = Turno.fimEfetivo(t);
    let dia = t.ini.slice(0, 10); const ultimo = fim.slice(0, 10);
    for (; dia <= ultimo; dia = U.addDias(dia, 1)) {
      for (let k = 0; k < 4; k++) {
        const j = Hora.janelaTurno(dia, k);
        const a = t.ini > j.ini ? t.ini : j.ini, b = fim < j.fim ? fim : j.fim;
        const cob = Math.max(0, U.minEntre(a, b)) / 60;
        if ((cob > 3 || (cob === 3 && t.ini <= j.ini)) && j.ini < fimE) out.push({ dia, t: k, janela: j, cob });
      }
    }
    return out;
  },
  horasJornada(t) { return U.minEntre(t.ini, Turno.fimEfetivo(t)) / 60; },
  // quem respondia por um instante (para a coluna SERVIDOR da reservação)
  responsavel(iso) { const t = Turno.todos().find((x) => iso > x.ini && iso <= Turno.fimEfetivo(x)); return t ? t.nome : ''; },
  // lacuna entre o fim do turno anterior e um início proposto (descontando horários sem operador)
  lacuna(ini) {
    const ant = Turno.todos().filter((t) => t.entrega || t.id !== S.kv.turnoAtual).pop();
    if (!ant) return null; const fimAnt = Turno.fimEfetivo(ant);
    if (ini <= fimAnt) return null;
    let x = U.addHoras(fimAnt, 1); let n = 0; const horas = [];
    while (x <= ini) { if (!Escala.semOperador(x)) { n++; horas.push(x); } x = U.addHoras(x, 1); }
    return n ? { de: fimAnt, ate: ini, horas, ant } : null;
  },
};

/* ---------- vazão (eventos) e reservação ----------
   Cada troca/parada é um evento {em: hora exata, ls, motivo}. A vazão segue automática até a próxima troca.
   Na ficha, cada hora (h−1 → h) recebe a vazão que funcionou a MAIOR parte da hora (empate: a nova). */
const Vazao = {
  eventos() { return S.lista('vazao').sort((a, b) => a.em.localeCompare(b.em)); },
  emVigor(iso = U.agoraISO()) { let v = null; for (const e of Vazao.eventos()) { if (e.em <= iso) v = e; else break; } return v; },
  atual() { return Vazao.emVigor(); },
  daHora(dia, h) {
    const fim = Hora.ISO(dia, h), ini = U.addHoras(fim, -1);
    const evs = Vazao.eventos(); let cur = null; const min = new Map(); let t = ini;
    for (const e of evs) { if (e.em <= ini) cur = e; }
    const dentro = evs.filter((e) => e.em > ini && e.em < fim);
    for (const e of dentro) { if (cur) min.set(cur, (min.get(cur) || 0) + U.minEntre(t, e.em)); cur = e; t = e.em; }
    if (cur) min.set(cur, (min.get(cur) || 0) + U.minEntre(t, fim));
    let melhor = null, mm = -1; for (const [e, m] of min) if (m >= mm) { melhor = e; mm = m; }
    return melhor;
  },
  // linha em que o motivo de um evento vai na ficha: a 1ª hora em que a vazão nova aparece
  motivoNaHora(dia, h) {
    const e = Vazao.daHora(dia, h); if (!e) return null;
    const ant = h === 1 ? Vazao.daHora(U.addDias(dia, -1), 24) : Vazao.daHora(dia, h - 1);
    return !ant || ant.id !== e.id ? e : null;
  },
  ls: (v) => (v ? v.ls : null),
};
const Res = {
  id: (dia, h) => `${dia}|${h}`,
  get: (dia, h) => S.get('res', Res.id(dia, h)),
  pendentes(t) { return Turno.slots(t).filter((s) => Hora.chegou(s.dia, s.h) && !Res.get(s.dia, s.h) && !Contingencia.cobre(Hora.ISO(s.dia, s.h))); },
  ultima() { return S.lista('res').filter((r) => r.r1 !== null && r.r1 !== undefined).sort((a, b) => (a.dia + U.pad(a.h)).localeCompare(b.dia + U.pad(b.h))).pop() || null; },
};
const Q2 = {
  id: (dia, h) => `${dia}|${h}`,
  get: (dia, h) => S.get('q2h', Q2.id(dia, h)),
  pendentes(t) { return Turno.slotsQual(t).filter((s) => Hora.chegou(s.dia, s.h) && !Q2.get(s.dia, s.h) && !Contingencia.cobre(Hora.ISO(s.dia, s.h))); },
};
const Proc = {
  id: (dia, k) => `${dia}|${k}`,
  get: (dia, k) => S.get('proc', Proc.id(dia, k)),
};

/* ---------- produtos, cloro, dosagem ---------- */
const Cloro = {
  emUso() { return S.lista('cloro').sort((a, b) => a.em.localeCompare(b.em)).pop() || null; },
  diasEmUso() { const c = Cloro.emUso(); return c ? U.minEntre(c.em, U.agoraISO()) / 1440 : null; },
};
const Dosagem = {
  historico() { return S.lista('dosagem').sort((a, b) => b.em.localeCompare(a.em)); },
  atual() { return Dosagem.historico().find((d) => d.tipo === 'alterada') || null; },
  // aviso "confira a dosagem": houve troca de vazão depois da última conferência/alteração
  precisaConferir() {
    const v = Vazao.atual(); if (!v) return false;
    const ult = Dosagem.historico()[0];
    return !ult || ult.em < v.em;
  },
};

/* ---------- referências de qualidade (Portaria GM/MS 888/2021; pH faixa operacional) ---------- */
const REF = {
  ph: { min: 6.0, max: 9.5, txt: '6,0 a 9,5' }, cor: { max: 15, txt: 'até 15 uH' }, turb: { max: 5, txt: 'até 5,0 uT' },
  turbF: { max: 1, txt: '≤ 0,5 (95%) • máx 1,0' }, cl: { min: 0.2, max: 5, txt: '0,2 a 5,0 mg/L' }, fl: { max: 1.5, txt: 'até 1,5 mg/L' },
  al: { max: 0.2, txt: 'até 0,2 mg/L' }, fe: { max: 0.3, txt: 'até 0,3 mg/L' }, mn: { max: 0.1, txt: 'até 0,1 mg/L' },
};
function foraRef(ref, v) { const r = REF[ref]; if (!r || v === null || v === undefined || isNaN(v)) return false; return (r.min !== undefined && v < r.min) || (r.max !== undefined && v > r.max); }
