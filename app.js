"use strict";
{
// ================= utilidades =================
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const pad = (n) => String(n).padStart(2, "0");
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const br = (iso) => (iso ? String(iso).slice(0, 10).split("-").reverse().join("/") : "");
const brTs = (ts) => { const d = new Date(ts || 0); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
const addDays = (iso, n) => { const [y, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const dias = (iso) => Math.round((Date.parse(today()) - Date.parse(String(iso).slice(0, 10))) / 864e5);
const wday = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const agora = () => { const d = new Date(); return `${DIAS[d.getDay()]} ${br(today())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const norm = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/^(condominio|cond\.?|edificio|ed\.?|residencial|res\.?)\s+/, "").replace(/\s+/g, " ").trim();
const digits = (t) => String(t || "").replace(/\D/g, "");
const kb = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const STATUS = { aberta: "Aberta", andamento: "Em andamento", concluida: "Concluída" };
const isImg = (t) => /^image\//.test(t || "");
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const INSTALADO = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isAudio = (t, n = "") => /^audio\//.test(t || "") || /\.(opus|ogg|m4a|mp3|wav|aac)$/i.test(n);

const I = {
  painel: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  assistente: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/>',
  demandas: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  arquivos: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  contatos: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c1.9.7 3.1 2.6 3.5 5.4"/>',
  comunicados: '<path d="M4 10v4a1 1 0 0 0 1 1h2l6 4V5L7 9H5a1 1 0 0 0-1 1z"/><path d="M17 9a4 4 0 0 1 0 6"/>',
  mais: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  condominios: '<path d="M4 21V7l8-4 8 4v14"/><path d="M9 21v-5h6v5M8 9h2M14 9h2M8 13h2M14 13h2"/>',
  manutencoes: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  ajustes: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  clip: '<path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9"/>',
  send: '<path d="M4 12l16-8-6 16-3-7z"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="1.5"/>',
};
const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#e6f5c8"/><path d="M14 50V24l18-10 18 10v26z" fill="#00463c"/><path d="M23 30h6v6h-6zm12 0h6v6h-6zm-12 10h6v10h-6zm12 0h6v6h-6z" fill="#e6f5c8"/><circle cx="49" cy="15" r="6" fill="#ff6f59"/></svg>';
const BRAND = `<div class="brand">${LOGO}<span>Ambrosio<small>Central de Negócios</small></span></div>`;

function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
  document.body.append(t); setTimeout(() => t.remove(), 3200);
}

// ================= dados na nuvem (Supabase) =================
const CONF = window.AMBROSIO || {};
let sb = null, me = null, perfil = null;
const COLS = ["condominios", "contatos", "demandas", "comunicados", "manutencoes", "arquivos"];
const S = Object.fromEntries(COLS.map((c) => [c, []]));
S.chat = []; S.config = {}; S.membros = [];
const CONFIG_ID = "00000000-0000-0000-0000-000000000001";
const urls = new Map(); // id do arquivo -> endereço para abrir
const limpo = (o) => { const { id, criado, ...rest } = o; return rest; };
let redraw = 0;
const refreshSoon = () => { clearTimeout(redraw); redraw = setTimeout(refresh, 60); };

async function add(col, data) {
  const id = uid(), item = { ...data, id, criado: Date.now() };
  S[col].push(item); refreshSoon();
  const { error } = await sb.from("docs").insert({ id, col, data: limpo(item) });
  if (error) { S[col] = S[col].filter((x) => x.id !== id); refreshSoon(); throw error; }
  return id;
}
async function upd(col, id, patch) {
  const i = S[col].findIndex((x) => x.id === id); if (i < 0) return;
  const old = S[col][i]; S[col][i] = { ...old, ...patch }; refreshSoon();
  const { error } = await sb.from("docs").update({ data: limpo(S[col][i]), atualizado: new Date().toISOString() }).eq("id", id);
  if (error) { S[col][i] = old; refreshSoon(); throw error; }
}
async function del(col, id) {
  const old = S[col]; S[col] = S[col].filter((x) => x.id !== id); refreshSoon();
  const { error } = await sb.from("docs").delete().eq("id", id);
  if (error) { S[col] = old; refreshSoon(); throw error; }
}
function aplicar(row) {
  if (!row?.id) return;
  if (row.col === "config") { S.config = row.data || {}; return; }
  if (row.col === "chat") { if (row.id === me?.id && !sending) S.chat = row.data?.msgs || []; return; }
  if (!COLS.includes(row.col)) return;
  const item = { ...row.data, id: row.id, criado: Date.parse(row.criado) || Date.now() };
  const i = S[row.col].findIndex((x) => x.id === row.id);
  if (i < 0) S[row.col].push(item); else S[row.col][i] = item;
}
async function carregar() {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from("docs").select("id,col,data,criado").order("criado").range(from, from + 999);
    if (error) throw error;
    rows.push(...data); if (data.length < 1000) break;
  }
  for (const c of COLS) S[c] = [];
  rows.forEach(aplicar);
  await assinarArquivos(S.arquivos);
  const m = await sb.from("membros").select("*").order("criado"); if (!m.error) S.membros = m.data;
  refresh();
}
function aoVivo() {
  sb.channel("docs-ao-vivo").on("postgres_changes", { event: "*", schema: "public", table: "docs" }, async (p) => {
    if (p.eventType === "DELETE") { for (const c of COLS) S[c] = S[c].filter((x) => x.id !== p.old.id); }
    else { aplicar(p.new); if (p.new.col === "arquivos" && !urls.has(p.new.id)) await assinarArquivos([{ ...p.new.data, id: p.new.id }]); }
    if (!(cur === "assistente" && p.new?.col === "chat")) refreshSoon();
  }).subscribe();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") carregar().catch(() => {}); });
}
const save = async (col) => { if (col !== "chat") return; await sb.from("docs").upsert({ id: me.id, col: "chat", data: { msgs: S.chat } }); };

const condNome = (id) => S.condominios.find((c) => c.id === id)?.nome ?? "";
const titulo = (d) => { const c = condNome(d.condominio_id); const base = `[${c || "?"}] ${d.demanda}${d.unidade_local ? ` - ${d.unidade_local}` : ""}`; return d.contato_nome ? `${base} (${d.contato_nome})` : base; };
const abertas = () => S.demandas.filter((d) => d.status !== "concluida");
const byNew = (a, b) => (b.criado || 0) - (a.criado || 0);

function findCond(nome) {
  const k = norm(nome); if (!k) return null;
  return S.condominios.find((c) => norm(c.nome) === k) || S.condominios.find((c) => norm(c.nome).includes(k) || k.includes(norm(c.nome))) || null;
}
async function findOrCreateCond(nome) {
  const f = findCond(nome); if (f) return f.id;
  const limpo = String(nome).trim().replace(/^(condom[ií]nio|cond\.)\s+/i, "") || String(nome).trim();
  return add("condominios", { nome: limpo, endereco: "", unidades: 0, notas: "" });
}
function searchContatos(nome, tel) {
  const t = digits(tel), k = norm(nome);
  return S.contatos.filter((c) => {
    const ct = digits(c.telefone);
    return (t.length >= 8 && ct.length >= 8 && ct.slice(-8) === t.slice(-8)) || (k.length >= 3 && norm(c.nome).includes(k));
  });
}
async function upsertContato({ nome, telefone, condominio_id, unidade_papel }) {
  const t = digits(telefone);
  const ex = (t ? searchContatos("", t)[0] : null) || S.contatos.find((c) => norm(c.nome) === norm(nome) && (!c.condominio_id || c.condominio_id === condominio_id));
  const body = { nome: nome || ex?.nome || "", telefone: t || ex?.telefone || "", condominio_id: condominio_id ?? ex?.condominio_id ?? null, unidade_papel: unidade_papel || ex?.unidade_papel || "" };
  if (ex) { await upd("contatos", ex.id, body); return { ...body, criado: false }; }
  await add("contatos", body); return { ...body, criado: true };
}
function firstAlert() {
  const n = new Date(); let d = today();
  if (wday(d) >= 1 && wday(d) <= 5 && n.getHours() < 8) return d;
  do d = addDays(d, 1); while (wday(d) === 0 || wday(d) === 6);
  return d;
}
async function criarDemanda(x) {
  const cid = await findOrCreateCond(x.condominio);
  const body = {
    condominio_id: cid, demanda: String(x.demanda).trim(), unidade_local: String(x.unidade_local || "").trim(),
    contato_nome: String(x.contato_nome || "").trim(), contato_telefone: digits(x.contato_telefone),
    status: "aberta", prioridade: ["alta", "baixa"].includes(x.prioridade) ? x.prioridade : "normal",
    origem: x.origem || "app", criado_por: perfil?.nome || me?.email || "", data_abertura: today(), inicio_alerta: firstAlert(), concluida_em: null,
    anexos: x.anexos || [], notas: "",
  };
  const id = await add("demandas", body);
  for (const aid of body.anexos) await upd("arquivos", aid, { demanda_id: id, condominio_id: cid });
  return { id, ...body };
}
const mudarStatus = (id, status) => upd("demandas", id, { status, concluida_em: status === "concluida" ? today() : null });

// ================= arquivos =================
async function assinarArquivos(list) {
  const paths = list.filter((a) => a.path && !urls.has(a.id)).map((a) => a.path);
  if (!paths.length) return;
  const { data } = await sb.storage.from("arquivos").createSignedUrls(paths, 60 * 60 * 24 * 7);
  for (const r of data || []) { const a = list.find((x) => x.path === r.path); if (a && r.signedUrl) urls.set(a.id, r.signedUrl); }
}
async function salvarArquivos(files, extra = {}) {
  const ids = [];
  for (const f of files) {
    const id = uid(), path = `${id}/${(f.name || "arquivo").replace(/[^\w.\-]+/g, "_").slice(-80)}`;
    const up = await sb.storage.from("arquivos").upload(path, f, { contentType: f.type || "application/octet-stream" });
    if (up.error) { toast(/size|large/i.test(up.error.message) ? `${f.name}: arquivo grande demais` : `${f.name}: não foi possível enviar`); continue; }
    urls.set(id, URL.createObjectURL(f));
    const item = { id, nome: f.name || "arquivo", tipo: f.type || "", tamanho: f.size, path, condominio_id: extra.condominio_id || null, demanda_id: extra.demanda_id || null, criado: Date.now() };
    S.arquivos.push(item);
    const { error } = await sb.from("docs").insert({ id, col: "arquivos", data: limpo(item) });
    if (error) { S.arquivos = S.arquivos.filter((x) => x.id !== id); toast(`${f.name}: não foi possível salvar`); continue; }
    ids.push(id);
  }
  refreshSoon();
  return ids;
}
async function apagarArquivo(a) {
  if (a.path) await sb.storage.from("arquivos").remove([a.path]);
  const dem = S.demandas.find((d) => d.id === a.demanda_id);
  if (dem) await upd("demandas", dem.id, { anexos: (dem.anexos || []).filter((x) => x !== a.id) });
  await del("arquivos", a.id);
}
const ext = (a) => esc((a.nome.split(".").pop() || "arq").slice(0, 4).toUpperCase());
function thumb(a, data = "") {
  const u = urls.get(a.id) || "";
  return `<a href="${esc(u)}" ${data ? `data-id="${esc(a.id)}"` : `target="_blank" rel="noopener" download="${esc(a.nome)}"`}>${isImg(a.tipo) && u ? `<img src="${esc(u)}" alt="${esc(a.nome)}" loading="lazy">` : `<span class="doc">${isAudio(a.tipo, a.nome) ? "ÁUDIO" : ext(a)}</span>`}<span>${esc(a.titulo || a.nome)}${a.unidade_local || a.condominio_id ? `<br><small>${esc([condNome(a.condominio_id), a.unidade_local].filter(Boolean).join(" · "))}</small>` : ""}</span></a>`;
}

// ================= estrutura =================
const TABS = [
  ["painel", "Início"], ["assistente", "Assistente"], ["demandas", "Demandas"], ["arquivos", "Arquivos"],
  ["contatos", "Contatos", "side-only"], ["comunicados", "Comunicados", "side-only"], ["condominios", "Condomínios", "side-only"], ["manutencoes", "Manutenções", "side-only"], ["ajustes", "Ajustes", "side-only"],
  ["mais", "Mais", "mob-only"],
];
const PARENT = { contatos: "mais", comunicados: "mais", condominios: "mais", manutencoes: "mais", ajustes: "mais" };
let cur = "";

function shell() {
  $("#app").innerHTML = `<nav class="tabs" aria-label="Seções">${TABS.map(([k, l, c]) => `<a href="#${k}" data-k="${k}" class="${c || ""}">${icon(k)}<span>${l}</span></a>`).join("")}<a href="ficha.html" target="_blank" rel="noopener" class="side-only">${icon("arquivos")}<span>Ficha de serviços</span></a></nav><main id="main"></main>`;
}
const hero = (title, sub = "", extra = "") => `<header class="hero"><div class="top">${BRAND}${extra}</div><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ""}</header>`;

function route() {
  const k = location.hash.slice(1).replace(/[^a-z]/g, "") || "painel";
  cur = VIEWS[k] ? k : "painel";
  $$("nav.tabs a").forEach((a) => a.classList.toggle("on", a.dataset.k === cur || a.dataset.k === PARENT[cur]));
  VIEWS[cur].shell($("#main"));
  refresh();
  if (cur !== "assistente") window.scrollTo(0, 0);
}
function refresh() { if (cur && VIEWS[cur]?.draw) VIEWS[cur].draw(); }

// ================= sheet =================
function sheet(title, html, mount) {
  const bg = document.createElement("div");
  bg.className = "sheet-bg";
  bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}" tabindex="-1"><header><h2>${esc(title)}</h2><button class="x" aria-label="Fechar">×</button></header>${html}</div>`;
  const close = () => { bg.remove(); document.removeEventListener("keydown", onKey); };
  const onKey = (e) => e.key === "Escape" && close();
  bg.addEventListener("click", (e) => e.target === bg && close());
  $(".x", bg).onclick = close;
  document.addEventListener("keydown", onKey);
  document.body.append(bg);
  $(".sheet", bg).focus({ preventScroll: true });
  mount?.($(".sheet", bg), close);
  return close;
}
const formData = (f) => Object.fromEntries(new FormData(f).entries());
const condOptions = (sel, vazio = "Escolha…") => `<option value="">${vazio}</option>` + [...S.condominios].sort((a, b) => a.nome.localeCompare(b.nome)).map((c) => `<option value="${esc(c.id)}" ${c.id === sel ? "selected" : ""}>${esc(c.nome)}</option>`).join("");
function confirmBtn(btn, label, fn) {
  btn.onclick = async () => {
    if (btn.dataset.armed) return fn();
    btn.dataset.armed = "1"; const old = btn.textContent; btn.textContent = label;
    setTimeout(() => { delete btn.dataset.armed; btn.textContent = old; }, 3000);
  };
}
const guard = (fn) => async (...a) => { try { await fn(...a); } catch (e) { console.error(e); toast(e?.name === "QuotaExceededError" ? "Sem espaço no aparelho." : "Não foi possível salvar. Tente de novo."); } };

// ================= cartões =================
function demandaItem(d) {
  const late = d.status !== "concluida" && dias(d.data_abertura) >= 7;
  return `<button class="item" data-id="${esc(d.id)}"><span class="t">${esc(titulo(d))}</span>
    <span class="meta"><span class="tag ${esc(d.status)}"><span class="dot"></span>${STATUS[d.status] || ""}</span>
    ${d.prioridade === "alta" ? '<span class="tag alta">Prioridade alta</span>' : ""}
    <span>Aberta em ${br(d.data_abertura)}</span>${late ? `<span class="tag late">há ${dias(d.data_abertura)} dias</span>` : ""}
    ${(d.anexos || []).length ? `<span>${d.anexos.length} anexo${d.anexos.length > 1 ? "s" : ""}</span>` : ""}</span></button>`;
}
const bindDem = (el) => $$(".item[data-id]", el).forEach((b) => (b.onclick = () => abrirDemanda(b.dataset.id)));
function manutItem(m) {
  const d = -dias(m.proxima_em);
  const when = d < 0 ? `<span class="tag alta">atrasada ${-d} ${-d === 1 ? "dia" : "dias"}</span>` : d === 0 ? '<span class="tag andamento">hoje</span>' : `<span class="tag">em ${d} ${d === 1 ? "dia" : "dias"}</span>`;
  return `<div class="item" style="cursor:default"><span class="t">${esc(m.item)}</span>
    <span class="meta">${when}<span>${esc(condNome(m.condominio_id) || "-")}</span><span>Próxima ${br(m.proxima_em)}</span><span>a cada ${Number(m.periodicidade_dias) || 0} dias</span></span>
    <span class="actions"><button class="btn ghost" data-feita="${esc(m.id)}">Feita hoje</button><button class="btn danger" data-del="${esc(m.id)}">Excluir</button></span></div>`;
}
function bindManut(el) {
  $$("[data-feita]", el).forEach((b) => (b.onclick = guard(async () => { const m = S.manutencoes.find((x) => x.id === b.dataset.feita); await upd("manutencoes", m.id, { ultima_em: today(), proxima_em: addDays(today(), Number(m.periodicidade_dias) || 30) }); toast("Registrada. Próxima data atualizada."); })));
  $$("[data-del]", el).forEach((b) => confirmBtn(b, "Toque de novo", guard(() => del("manutencoes", b.dataset.del))));
}
const empty = (t) => `<p class="empty">${t}</p>`;

// ================= telas =================
const filtro = { st: "abertas", cond: "", arqCond: "" };
const VIEWS = {
  painel: {
    shell(main) { main.innerHTML = `<div id="p-hero"></div><div class="wrap grid2"><section><h2 style="margin-bottom:12px">Pendências de hoje</h2><div class="list" id="p-hoje"></div><div class="actions"><button class="btn ghost" id="p-copy">Copiar resumo</button></div></section><section><h2 style="margin-bottom:12px">Abertas por condomínio</h2><div class="card" id="p-cond"></div><h2 style="margin:26px 0 12px">Manutenções próximas</h2><div class="list" id="p-man"></div></section></div>`; $("#p-copy").onclick = () => copiar(resumo()); },
    draw() {
      const ab = abertas(), t = today();
      const atras = ab.filter((d) => dias(d.data_abertura) >= 7).length;
      const concl = S.demandas.filter((d) => d.status === "concluida" && String(d.concluida_em || "").slice(0, 7) === t.slice(0, 7)).length;
      const man = S.manutencoes.filter((m) => m.proxima_em <= addDays(t, 15)).sort((a, b) => a.proxima_em.localeCompare(b.proxima_em));
      const h = new Date().getHours();
      $("#p-hero").innerHTML = `<header class="hero"><div class="top">${BRAND}<a class="btn lime" href="#assistente">${icon("assistente")}Falar com o assistente</a></div>
        <h1>${ab.length ? `${ab.length} ${ab.length === 1 ? "demanda aberta" : "demandas abertas"}` : "Tudo em dia"}</h1>
        <p>${h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"}! ${atras ? `${atras} ${atras === 1 ? "está parada" : "estão paradas"} há mais de uma semana.` : "Nenhuma demanda parada há mais de uma semana."}</p>
        ${IOS && !INSTALADO ? `<p class="note" style="margin:14px 0 0;border-radius:10px">Para usar como app: toque em <b>Compartilhar</b> (quadrado com seta, embaixo no Safari) e depois em <b>Adicionar à Tela de Início</b>. Assim ele abre como um app.</p>` : ""}<div class="figs"><div class="fig"><b>${ab.length}</b><span>abertas</span></div><div class="fig ${atras ? "alert" : ""}"><b>${atras}</b><span>há 7+ dias</span></div><div class="fig"><b>${concl}</b><span>concluídas no mês</span></div><div class="fig"><b>${man.length}</b><span>manutenções em 15 dias</span></div></div></header>`;
      const hoje = ab.filter((d) => (d.inicio_alerta || "") <= t).sort((a, b) => (b.prioridade === "alta") - (a.prioridade === "alta") || a.data_abertura.localeCompare(b.data_abertura));
      $("#p-hoje").innerHTML = hoje.map(demandaItem).join("") || empty(!S.demandas.length ? "Nenhuma demanda ainda. Mande a primeira para o assistente." : ab.length ? `Nada para cobrar hoje. ${ab.length === 1 ? "A demanda nova entra" : "As demandas novas entram"} na cobrança no próximo dia útil.` : "Nada para cobrar hoje.");
      bindDem($("#p-hoje"));
      const conds = S.condominios.map((c) => ({ ...c, n: ab.filter((d) => d.condominio_id === c.id).length })).sort((a, b) => b.n - a.n);
      const max = Math.max(1, ...conds.map((c) => c.n));
      $("#p-cond").innerHTML = conds.map((c) => `<div class="rowbar"><span>${esc(c.nome)}</span><span class="track"><span class="fill" style="width:${(c.n / max) * 100}%"></span></span><b>${c.n}</b></div>`).join("") || '<p class="muted" style="margin:0">Os condomínios aparecem aqui quando chegar a primeira demanda.</p>';
      $("#p-man").innerHTML = man.map(manutItem).join("") || empty("Nada nos próximos 15 dias.");
      bindManut($("#p-man"));
    },
  },

  assistente: {
    shell(main) {
      main.innerHTML = `<div class="chat"><header class="hero"><div class="top">${BRAND}<button class="btn lime" id="c-new" type="button">Nova conversa</button></div><h1>Assistente</h1></header>
        <div class="msgs" id="msgs" aria-live="polite"></div>
        <form class="composer" id="c-form"><div class="pend" id="pend"></div>
          <div class="row"><input type="file" id="c-file" multiple hidden>
            <button class="ico" type="button" id="c-clip" aria-label="Anexar foto, áudio ou arquivo">${icon("clip")}</button>
            <button class="ico" type="button" id="c-mic" aria-label="Gravar áudio">${icon("mic")}</button>
            <span class="rectime" id="c-time" hidden></span>
            <textarea id="c-txt" rows="1" placeholder="Escreva ou grave…" aria-label="Mensagem"></textarea>
            <button class="ico send" type="submit" id="c-send" aria-label="Enviar">${icon("send")}</button></div></form></div>`;
      $("#c-clip").onclick = () => $("#c-file").click();
      $("#c-file").onchange = (e) => { pendFiles.push(...e.target.files); e.target.value = ""; drawPend(); };
      $("#c-form").onsubmit = (e) => { e.preventDefault(); if (sending) ctl?.abort(); else enviar(); };
      $("#c-txt").onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && matchMedia("(min-width:900px)").matches) { e.preventDefault(); $("#c-form").requestSubmit(); } };
      $("#c-txt").oninput = (e) => { e.target.style.height = "auto"; e.target.style.height = Math.min(160, e.target.scrollHeight) + "px"; };
      $("#c-new").onclick = guard(async () => { S.chat = []; pendArq = []; pendMedia = []; drawChat(); await save("chat"); });
      $("#c-mic").onclick = gravar;
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) $("#c-mic").hidden = true;
      if (shared) { $("#c-txt").value = shared.text; pendFiles.push(...shared.files); shared = null; }
      setRec(); drawPend(); drawChat();
    },
  },

  demandas: {
    shell(main) {
      main.innerHTML = hero("Demandas", "Tudo que chegou pelo assistente e pelo app.") + `<div class="wrap">
        <div class="chips" role="group" aria-label="Status">${[["abertas", "Abertas"], ["andamento", "Em andamento"], ["concluida", "Concluídas"], ["", "Todas"]].map(([v, l]) => `<button class="chip" data-st="${v}">${l}</button>`).join("")}</div>
        <div class="bar"><input class="grow" id="q" type="search" placeholder="Buscar por apto, contato, assunto…" aria-label="Buscar"><select id="fc" aria-label="Condomínio" style="flex:1 1 180px"></select></div>
        <div class="list" id="ls"></div></div><button class="btn fab" id="add">${icon("plus")}Nova demanda</button>`;
      $$("[data-st]").forEach((b) => (b.onclick = () => { filtro.st = b.dataset.st; refresh(); }));
      $("#q").oninput = refresh;
      $("#fc").onchange = (e) => { filtro.cond = e.target.value; refresh(); };
      $("#add").onclick = novaDemanda;
    },
    draw() {
      $$("[data-st]").forEach((b) => b.classList.toggle("on", b.dataset.st === filtro.st));
      const fc = $("#fc"); if (document.activeElement !== fc) { fc.innerHTML = condOptions(filtro.cond, "Todos os condomínios"); fc.value = filtro.cond; }
      const q = norm($("#q").value);
      const f = S.demandas.filter((d) => (filtro.st === "abertas" ? d.status !== "concluida" : !filtro.st || d.status === filtro.st) && (!filtro.cond || d.condominio_id === filtro.cond) && (!q || norm(titulo(d) + " " + d.contato_telefone).includes(q)))
        .sort((a, b) => (a.status === "concluida") - (b.status === "concluida") || byNew(a, b));
      $("#ls").innerHTML = f.map(demandaItem).join("") || empty(S.demandas.length ? "Nenhuma demanda aqui." : "Nenhuma demanda ainda.");
      bindDem($("#ls"));
    },
  },

  arquivos: {
    shell(main) {
      main.innerHTML = hero("Arquivos", "Fotos, áudios, PDFs, orçamentos e documentos de cada condomínio.") + `<div class="wrap">
        <div class="bar"><input class="grow" id="aq" type="search" placeholder="Buscar: apto, empresa, assunto…" aria-label="Buscar arquivos"><select id="af" aria-label="Condomínio" style="flex:1 1 180px"></select><input type="file" id="a-file" multiple hidden><button class="btn" id="a-up">${icon("plus")}Enviar arquivos</button></div>
        <div class="thumbs" id="ls"></div></div>`;
      $("#af").onchange = (e) => { filtro.arqCond = e.target.value; refresh(); };
      $("#aq").oninput = refresh;
      $("#a-up").onclick = () => $("#a-file").click();
      $("#a-file").onchange = guard(async (e) => { const fs = [...e.target.files]; e.target.value = ""; const ids = await salvarArquivos(fs, { condominio_id: filtro.arqCond || null }); toast(`${ids.length} arquivo(s) salvo(s)`); });
    },
    draw() {
      const af = $("#af"); if (document.activeElement !== af) { af.innerHTML = condOptions(filtro.arqCond, "Todos os condomínios"); af.value = filtro.arqCond; }
      const q = norm($("#aq").value);
      const list = S.arquivos.filter((a) => (!filtro.arqCond || a.condominio_id === filtro.arqCond) && (!q || norm(`${a.nome} ${a.titulo} ${a.tipo_doc} ${a.unidade_local} ${a.partes} ${a.resumo} ${condNome(a.condominio_id)}`).includes(q))).sort(byNew);
      $("#ls").innerHTML = list.map((a) => thumb(a, true)).join("") || '<p class="empty" style="grid-column:1/-1">Nenhum arquivo ainda.</p>';
      $$("[data-id]", $("#ls")).forEach((el) => (el.onclick = (e) => { e.preventDefault(); verArquivo(S.arquivos.find((a) => a.id === el.dataset.id)); }));
    },
  },

  contatos: {
    shell(main) {
      main.innerHTML = hero("Contatos", "Moradores, zeladores e prestadores. O assistente usa esta lista para saber o prédio e a unidade.") + `<div class="wrap"><div class="bar"><input class="grow" id="q" type="search" placeholder="Buscar nome, telefone, unidade…" aria-label="Buscar"></div><div class="list" id="ls"></div></div><button class="btn fab" id="add">${icon("plus")}Novo contato</button>`;
      $("#q").oninput = refresh; $("#add").onclick = () => editarContato({});
    },
    draw() {
      const q = norm($("#q").value);
      const f = S.contatos.filter((c) => !q || norm(`${c.nome} ${c.telefone} ${c.unidade_papel} ${condNome(c.condominio_id)}`).includes(q)).sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
      $("#ls").innerHTML = f.map((c) => `<button class="item" data-id="${esc(c.id)}"><span class="t">${esc(c.nome)}</span><span class="meta"><span class="tag">${esc(condNome(c.condominio_id) || "Sem condomínio")}</span><span>${esc(c.unidade_papel)}</span><span>${esc(fone(c.telefone))}</span></span></button>`).join("") || empty("Nenhum contato ainda. O assistente salva sozinho os contatos que aparecem nos pedidos.");
      $$(".item", $("#ls")).forEach((b) => (b.onclick = () => editarContato(S.contatos.find((c) => c.id === b.dataset.id))));
    },
  },

  comunicados: {
    shell(main) {
      main.innerHTML = hero("Comunicados", "Escreva o assunto, a IA redige e você encaminha no grupo.") + `<div class="wrap grid2">
        <form class="card" id="nf" style="display:grid;gap:12px"><h2>Novo comunicado</h2>
          <label>Condomínio<select name="condominio_id" id="c-cond"></select></label>
          <label>Assunto<textarea name="assunto" id="c-assunto" required placeholder="Ex.: limpeza da caixa d'água dia 20, das 8h às 14h, sem água nesse período"></textarea></label>
          <button class="btn" id="gerar" type="submit">Redigir com IA</button>
          <div id="draft" hidden><div style="display:grid;gap:12px"><label>Título<input id="c-titulo"></label><label>Texto<textarea id="c-texto" style="min-height:220px"></textarea></label>
          <div class="actions"><button class="btn" type="button" id="salvar">Salvar</button><button class="btn ghost" type="button" id="copiar">Copiar</button></div></div></div></form>
        <section><h2 style="margin-bottom:12px">Salvos</h2><div class="list" id="ls"></div></section></div>`;
      $("#c-cond").innerHTML = condOptions(null, "Geral");
      $("#nf").onsubmit = async (e) => {
        e.preventDefault();
        if (!temIA()) { toast("Configure uma IA em Ajustes"); location.hash = "#ajustes"; return; }
        const b = $("#gerar"); b.disabled = true; b.textContent = "Redigindo…";
        try {
          const cond = condNome($("#c-cond").value) || "(geral)";
          const j = await ia({
            system: `Você redige comunicados de condomínio em português do Brasil: cordiais, claros e curtos, prontos para enviar no grupo de WhatsApp. Use *negrito* com um asterisco. Assine "A Administração". Hoje é ${agora()}. Responda só com JSON {"titulo": "...", "texto": "..."}.`,
            contents: [{ role: "user", parts: [{ text: `Condomínio: ${cond}\nAssunto: ${$("#c-assunto").value}` }] }],
            json: true,
          });
          const r = lerJSON(textOf(j));
          $("#c-titulo").value = String(r.titulo || ""); $("#c-texto").value = String(r.texto || ""); $("#draft").hidden = false;
        } catch (err) { toast(erroIA(err)); }
        b.disabled = false; b.textContent = "Redigir de novo";
      };
      $("#salvar").onclick = guard(async () => { await add("comunicados", { condominio_id: $("#c-cond").value || null, titulo: $("#c-titulo").value, texto: $("#c-texto").value }); $("#draft").hidden = true; $("#c-assunto").value = ""; toast("Comunicado salvo"); });
      $("#copiar").onclick = () => copiar(`*${$("#c-titulo").value}*\n\n${$("#c-texto").value}`);
    },
    draw() {
      $("#ls").innerHTML = [...S.comunicados].sort(byNew).map((c) => `<button class="item" data-id="${esc(c.id)}"><span class="t">${esc(c.titulo)}</span><span class="meta"><span class="tag">${esc(condNome(c.condominio_id) || "Geral")}</span><span>${brTs(c.criado)}</span></span></button>`).join("") || empty("Nenhum comunicado salvo.");
      $$(".item", $("#ls")).forEach((b) => (b.onclick = () => verComunicado(S.comunicados.find((c) => c.id === b.dataset.id))));
    },
  },

  mais: {
    shell(main) {
      main.innerHTML = hero("Mais") + `<div class="wrap list">${[["contatos", "Contatos", "Moradores, zeladores e prestadores"], ["comunicados", "Comunicados", "Avisos redigidos pela IA"], ["condominios", "Condomínios", "Prédios que você administra"], ["manutencoes", "Manutenções", "Caixa d'água, extintores, elevador…"], ["ajustes", "Ajustes", "Chave da IA, equipe, sua conta"]]
        .map(([k, t, s]) => `<a class="item" href="#${k}"><span class="t">${t}</span><span class="meta">${s}</span></a>`).join("")}<a class="item" href="ficha.html" target="_blank" rel="noopener"><span class="t">Ficha de serviços</span><span class="meta">Folha A4 para imprimir: prédio, serviços, autorizados e valor</span></a></div>`;
    },
  },

  condominios: {
    shell(main) { main.innerHTML = hero("Condomínios") + `<div class="wrap list" id="ls"></div><button class="btn fab" id="add">${icon("plus")}Novo condomínio</button>`; $("#add").onclick = () => editarCond({}); },
    draw() {
      const ab = abertas();
      $("#ls").innerHTML = [...S.condominios].sort((a, b) => a.nome.localeCompare(b.nome)).map((c) => { const n = ab.filter((d) => d.condominio_id === c.id).length; return `<button class="item" data-id="${esc(c.id)}"><span class="t">${esc(c.nome)}</span><span class="meta">${c.endereco ? `<span>${esc(c.endereco)}</span>` : ""}${c.unidades ? `<span>${Number(c.unidades)} unidades</span>` : ""}<span class="tag ${n ? "andamento" : ""}">${n} abertas</span><span>${S.contatos.filter((x) => x.condominio_id === c.id).length} contatos</span></span></button>`; }).join("") || empty("Nenhum condomínio. O assistente cadastra sozinho quando chega uma demanda.");
      $$(".item", $("#ls")).forEach((b) => (b.onclick = () => editarCond(S.condominios.find((c) => c.id === b.dataset.id))));
    },
  },

  manutencoes: {
    shell(main) { main.innerHTML = hero("Manutenções", "Preventivas com data certa. Aparecem no Início quando estão perto.") + `<div class="wrap list" id="ls"></div><button class="btn fab" id="add">${icon("plus")}Nova manutenção</button>`; $("#add").onclick = novaManut; },
    draw() { $("#ls").innerHTML = [...S.manutencoes].sort((a, b) => a.proxima_em.localeCompare(b.proxima_em)).map(manutItem).join("") || empty("Nenhuma manutenção cadastrada."); bindManut($("#ls")); },
  },

  ajustes: {
    shell(main) {
      const adm = !!perfil?.admin;
      main.innerHTML = hero("Ajustes") + `<div class="wrap grid2">
        <section class="card" style="display:grid;gap:12px"><h2>Inteligências artificiais</h2>
          <p class="muted small" style="margin:0">${adm ? "Pode colocar várias. O app usa a primeira da lista e, se ela falhar ou estiver sem limite, passa para a próxima. As chaves valem para toda a equipe." : (temIA() ? "Configuradas pelo administrador." : "Nenhuma configurada ainda. Peça ao administrador.")}</p>
          <div class="list" id="ia-ls"></div>
          ${adm ? `<div class="actions"><button class="btn" type="button" id="ia-add">${icon("plus")}Adicionar IA</button><button class="btn ghost" type="button" id="ia-varias">Colar várias chaves</button><button class="btn ghost" type="button" id="ia-testar">Testar todas</button></div>
          <label style="display:flex;align-items:flex-start;gap:10px;color:var(--ink)"><input type="checkbox" id="ia-gratis" style="width:22px;min-height:22px;flex:none" ${gratisLigado() ? "checked" : ""}><span>IAs grátis já configuradas, sem chave (OVH e Kilo)<br><span class="small muted">Funcionam sem fazer nada. Se você colocar chaves acima, elas vêm primeiro e estas ficam de reserva. São serviços públicos: as mensagens podem ser usadas por eles para treinar IA.</span></span></label>` : ""}</section>
        <section class="card" style="display:grid;gap:12px"><h2>Equipe</h2>
          <p class="muted small" style="margin:0">${adm ? "Quem cria conta no app aparece aqui. Libere só quem é da equipe." : "Só o administrador libera novas pessoas."}</p>
          <div class="list" id="eq"></div></section>
        <section class="card" style="display:grid;gap:12px"><h2>Sua conta</h2>
          <p class="small" style="margin:0">${esc(perfil?.nome || "")} · ${esc(me?.email || "")}${adm ? " · administrador" : ""}</p>
          <div class="actions"><button class="btn ghost" type="button" id="sair">Sair</button></div></section></div>`;
      if (adm) { $("#ia-add").onclick = () => editarIA({}); $("#ia-varias").onclick = colarChaves; $("#ia-testar").onclick = testarTodas; $("#ia-gratis").onchange = guard(async (e) => { await salvarConfig({ ias_gratis: e.target.checked }); toast(e.target.checked ? "Reserva grátis ligada" : "Reserva grátis desligada"); }); }
      $("#sair").onclick = async () => { await sb.auth.signOut(); location.reload(); };
    },
    draw() {
      const adm = !!perfil?.admin;
      const ias = listaIAs();
      $("#ia-ls").innerHTML = ias.map((x, i) => `<div class="item" style="cursor:default"><span class="t">${i + 1}. ${esc(nomeIA(x))}</span>
        <span class="meta"><span>${esc(ultimoModelo[x.id] || bomModelo[x.id] || "modelo automático")}</span><span class="tag ${x.ativo === false ? "andamento" : ""}">${x.ativo === false ? "Desligada" : "Ligada"}</span>${adm ? `<span>chave …${esc(String(x.chave || "").slice(-4))}</span>` : ""}</span>
        ${adm ? `<span class="actions"><button class="btn ghost" data-ia-ed="${i}">Editar</button>${i ? `<button class="btn ghost" data-ia-up="${i}" aria-label="Subir">↑ Subir</button>` : ""}</span>` : ""}</div>`).join("") + (gratisLigado() ? GRATIS.map((g) => `<div class="item" style="cursor:default"><span class="t">${esc(g.nome)}</span><span class="meta"><span>${esc(ultimoModelo[g.id] || "modelo automático")}</span><span class="tag">Pronta</span><span>reserva</span></span></div>`).join("") : "") || empty("Nenhuma IA ainda.");
      $$("[data-ia-ed]").forEach((b) => (b.onclick = () => editarIA(ias[Number(b.dataset.iaEd)])));
      $$("[data-ia-up]").forEach((b) => (b.onclick = guard(async () => { const i = Number(b.dataset.iaUp), l = [...ias]; [l[i - 1], l[i]] = [l[i], l[i - 1]]; await salvarIAs(l); })));
      $("#eq").innerHTML = S.membros.map((m) => `<div class="item" style="cursor:default"><span class="t">${esc(m.nome || m.email)}</span>
        <span class="meta"><span>${esc(m.email)}</span><span class="tag ${m.aprovado ? "" : "andamento"}">${m.aprovado ? (m.admin ? "Administrador" : "Liberado") : "Aguardando"}</span></span>
        ${adm && m.user_id !== me.id ? `<span class="actions"><button class="btn ${m.aprovado ? "ghost" : ""}" data-lib="${esc(m.user_id)}">${m.aprovado ? "Bloquear" : "Liberar"}</button>${m.aprovado ? `<button class="btn ghost" data-adm="${esc(m.user_id)}">${m.admin ? "Tirar admin" : "Tornar admin"}</button>` : ""}</span>` : ""}</div>`).join("") || empty("Ninguém ainda.");
      $$("[data-lib]").forEach((b) => (b.onclick = guard(async () => { const m = S.membros.find((x) => x.user_id === b.dataset.lib); const { error } = await sb.from("membros").update({ aprovado: !m.aprovado, admin: m.aprovado ? false : m.admin }).eq("user_id", m.user_id); if (error) throw error; await carregar(); })));
      $$("[data-adm]").forEach((b) => (b.onclick = guard(async () => { const m = S.membros.find((x) => x.user_id === b.dataset.adm); const { error } = await sb.from("membros").update({ admin: !m.admin }).eq("user_id", m.user_id); if (error) throw error; await carregar(); })));
    },
  },
};

const toB64 = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1] || ""); r.readAsDataURL(blob); });

// ================= formulários =================
const fone = (t) => { const d = digits(t).replace(/^55(?=\d{10,11}$)/, ""); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : t || ""; };
const waNum = (t) => { const d = digits(t); return d.length <= 11 ? "55" + d : d; };
async function copiar(text) { try { await navigator.clipboard.writeText(text); toast("Copiado"); } catch { toast("Não deu para copiar aqui"); } }
function resumo() {
  const t = today(), ab = abertas().filter((d) => (d.inicio_alerta || "") <= t);
  if (!ab.length) return `Pendências de ${br(t)}: nenhuma.`;
  return `*Pendências de ${br(t)}*\n` + ab.map((d) => `• ${d.prioridade === "alta" ? "🔴 " : ""}${titulo(d)} (${dias(d.data_abertura)}d)`).join("\n");
}

function novaDemanda() {
  sheet("Nova demanda", `<form id="f">
    <label>Condomínio<input name="condominio" list="d-conds" required placeholder="Nome do condomínio"></label><datalist id="d-conds">${S.condominios.map((c) => `<option value="${esc(c.nome)}">`).join("")}</datalist>
    <label>O que precisa ser feito<input name="demanda" required placeholder="Ex.: Trocar mola do portão"></label>
    <label>Unidade ou local<input name="unidade_local" placeholder="Ex.: Apto 302 ou Área Comum"></label>
    <div class="grid2" style="gap:12px"><label>Contato<input name="contato_nome"></label><label>Telefone<input name="contato_telefone" inputmode="tel"></label></div>
    <label>Prioridade<select name="prioridade"><option value="normal">Normal</option><option value="alta">Alta</option><option value="baixa">Baixa</option></select></label>
    <label>Anexos<input type="file" id="d-files" multiple></label>
    <button class="btn" type="submit">Criar demanda</button></form>`, (el, close) => {
    $("#f", el).onsubmit = guard(async (e) => {
      e.preventDefault(); const b = $("button[type=submit]", el); b.disabled = true; b.textContent = "Salvando…";
      const x = formData(e.target); const anexos = await salvarArquivos([...$("#d-files", el).files]);
      await criarDemanda({ ...x, unidade_local: x.unidade_local || "Área Comum", anexos, origem: "app" });
      close(); toast("Demanda criada");
    });
  });
}

function abrirDemanda(id) {
  const d = S.demandas.find((x) => x.id === id); if (!d) return;
  const anexos = (d.anexos || []).map((aid) => S.arquivos.find((a) => a.id === aid)).filter(Boolean);
  sheet("Demanda", `<p style="font-weight:600;margin:0 0 12px">${esc(titulo(d))}</p>
    <div class="seg" role="group" aria-label="Status">${Object.entries(STATUS).map(([k, l]) => `<button type="button" data-s="${k}" class="${k === d.status ? "on" : ""}">${l}</button>`).join("")}</div>
    <dl class="kv"><dt>Condomínio</dt><dd>${esc(condNome(d.condominio_id) || "-")}</dd><dt>Abertura</dt><dd>${br(d.data_abertura)} · ${d.origem === "assistente" ? "Assistente" : "App"}${d.criado_por ? ` · ${esc(d.criado_por)}` : ""}</dd>
    <dt>Cobrança</dt><dd>${d.status === "concluida" ? `Concluída em ${br(d.concluida_em)}` : `Seg a Sex no Início · desde ${br(d.inicio_alerta)}`}</dd></dl>
    <h3 style="margin-bottom:8px">Anexos</h3><div class="thumbs" style="margin-bottom:10px">${anexos.map((a) => thumb(a)).join("") || '<span class="muted small">Nenhum anexo.</span>'}</div>
    <label>Anexar mais<input type="file" id="e-files" multiple></label>
    <form id="f" style="margin-top:14px">
      <label>O que precisa ser feito<input name="demanda" value="${esc(d.demanda)}"></label>
      <label>Unidade ou local<input name="unidade_local" value="${esc(d.unidade_local)}"></label>
      <div class="grid2" style="gap:12px"><label>Contato<input name="contato_nome" value="${esc(d.contato_nome)}"></label><label>Telefone<input name="contato_telefone" inputmode="tel" value="${esc(d.contato_telefone)}"></label></div>
      <label>Prioridade<select name="prioridade">${["normal", "alta", "baixa"].map((p) => `<option value="${p}" ${p === d.prioridade ? "selected" : ""}>${p[0].toUpperCase() + p.slice(1)}</option>`).join("")}</select></label>
      <label>Anotações<textarea name="notas">${esc(d.notas)}</textarea></label>
      <div class="actions">${d.contato_telefone ? `<a class="btn ghost" href="https://wa.me/${esc(waNum(d.contato_telefone))}" target="_blank" rel="noopener">Chamar no WhatsApp</a>` : ""}<button class="btn" type="submit">Salvar</button><button class="btn danger" type="button" id="del">Excluir</button></div>
    </form>`, (el, close) => {
    $$("[data-s]", el).forEach((b) => (b.onclick = guard(async () => { await mudarStatus(id, b.dataset.s); $$("[data-s]", el).forEach((x) => x.classList.toggle("on", x === b)); toast(b.dataset.s === "concluida" ? "Concluída. Sai das pendências." : "Status atualizado"); })));
    $("#e-files", el).onchange = guard(async (e) => { const ids = await salvarArquivos([...e.target.files], { demanda_id: id, condominio_id: d.condominio_id }); if (ids.length) { await upd("demandas", id, { anexos: [...(d.anexos || []), ...ids] }); close(); toast("Anexado"); abrirDemanda(id); } });
    $("#f", el).onsubmit = guard(async (e) => { e.preventDefault(); const x = formData(e.target); x.contato_telefone = digits(x.contato_telefone); await upd("demandas", id, x); close(); toast("Salvo"); });
    confirmBtn($("#del", el), "Toque de novo para excluir", guard(async () => { await del("demandas", id); close(); }));
  });
}

function verArquivo(a) {
  if (!a) return;
  const dem = S.demandas.find((d) => d.id === a.demanda_id);
  const u = urls.get(a.id) || "";
  const prev = isImg(a.tipo) ? `<img src="${esc(u)}" alt="${esc(a.nome)}" style="width:100%;border-radius:12px;margin-bottom:12px">` : isAudio(a.tipo, a.nome) ? `<audio controls src="${esc(u)}"></audio>` : "";
  sheet(a.titulo || a.nome, `${prev}
    <dl class="kv">${a.tipo_doc ? `<dt>Tipo</dt><dd>${esc(a.tipo_doc)}</dd>` : ""}${a.valor ? `<dt>Valor</dt><dd><b>${esc(a.valor)}</b></dd>` : ""}${a.prazo ? `<dt>Prazo</dt><dd><b>${br(a.prazo)}</b></dd>` : ""}${a.partes ? `<dt>Envolvidos</dt><dd>${esc(a.partes)}</dd>` : ""}
    <dt>Arquivo</dt><dd>${esc(a.nome)} · ${kb(a.tamanho || 0)}</dd><dt>Guardado</dt><dd>${brTs(a.criado)}</dd><dt>Demanda</dt><dd>${dem ? esc(titulo(dem)) : "Nenhuma"}</dd></dl>
    ${a.resumo ? `<h3 style="margin-bottom:8px">Análise da IA</h3><pre class="msg" style="margin-bottom:14px">${esc(a.resumo)}</pre>` : ""}
    <form id="f"><label>Condomínio<select name="condominio_id" id="ar-cond">${condOptions(a.condominio_id || null, "Nenhum")}</select></label>
    <label>Unidade ou local<input name="unidade_local" id="ar-uni" value="${esc(a.unidade_local)}" placeholder="Ex.: Apto 302 ou Área Comum"></label>
    <div class="actions"><a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener" download="${esc(a.nome)}">Abrir / baixar</a><button class="btn" type="submit">Salvar</button><button class="btn danger" type="button" id="del">Apagar</button></div></form>`, (el, close) => {
    $("#f", el).onsubmit = guard(async (e) => { e.preventDefault(); await upd("arquivos", a.id, { condominio_id: $("#ar-cond", el).value || null, unidade_local: $("#ar-uni", el).value.trim() }); close(); toast("Salvo"); });
    confirmBtn($("#del", el), "Toque de novo para apagar", guard(async () => { await apagarArquivo(a); close(); toast("Arquivo apagado"); }));
  });
}

async function salvarConfig(extra) {
  const data = { ...S.config, ...extra };
  delete data.gemini_chave; delete data.gemini_modelo;
  const { error } = await sb.from("docs").upsert({ id: CONFIG_ID, col: "config", data }); if (error) throw error;
  S.config = data; iaOk = ""; refresh();
}
const salvarIAs = (lista) => { const vistos = new Set(); return salvarConfig({ ias: lista.map(({ modelo, ...x }) => x).filter((x) => { const k = x.tipo + "|" + (x.chave || "") + "|" + (x.url || ""); if (vistos.has(k)) return false; vistos.add(k); return true; }) }); };
const semRepetidas = (l) => { const v = new Set(); return l.filter((x) => { const k = x.tipo + "|" + (x.chave || "") + "|" + (x.url || ""); return v.has(k) ? false : v.add(k); }); };
const txtTeste = (r) => `Funcionando. Achei ${r.total} modelo${r.total === 1 ? "" : "s"}; agora está usando ${r.modelo}. Se um sair do ar, o app troca sozinho.`;
function editarIA(x) {
  const novo = !x.id;
  const op = (t) => `<option value="${t}" ${t === (x.tipo || "gemini") ? "selected" : ""}>${esc(PROV[t].nome)} · ${esc(PROV[t].nota)}</option>`;
  sheet(novo ? "Adicionar IA" : "Editar IA", `<form id="f">
    <label>Chave da API<input name="chave" id="ia-chave" type="password" autocomplete="off" value="${esc(x.chave || "")}"></label>
    <label>Qual IA<select name="tipo" id="ia-tipo" ${novo ? "" : "disabled"}>${Object.keys(PROV).map(op).join("")}</select></label>
    <p class="small muted" style="margin:-4px 0 0" id="ia-det"></p>
    <label id="ia-url-l">Endereço (termina em /v1)<input name="url" id="ia-url" inputmode="url" autocomplete="off" value="${esc(x.url || "")}"></label>
    <p class="small" style="margin:0" id="ia-link"></p>
    <p class="small muted" style="margin:0">O modelo é escolhido sozinho: o app vê quais a conta tem, usa o melhor e troca se um sair do ar.</p>
    <label style="display:flex;align-items:center;gap:10px;color:var(--ink)"><input type="checkbox" name="ativo" id="ia-ativo" style="width:22px;min-height:22px" ${x.ativo === false ? "" : "checked"}> Ligada</label>
    <div class="actions"><button class="btn" type="submit">Salvar e testar</button>${novo ? "" : '<button class="btn danger" type="button" id="del">Remover</button>'}</div>
    <p class="small muted" style="margin:0" id="ia-res" role="status"></p></form>`, (el, close) => {
    const sync = () => {
      const t = $("#ia-tipo", el).value, P = PROV[t];
      $("#ia-link", el).innerHTML = P.link ? `${t === "freellmapi" ? "Instale o servidor" : "Pegue a chave grátis"} em <a href="${P.link}" target="_blank" rel="noopener">${esc(P.link.replace("https://", ""))}</a>${t === "freellmapi" ? `. No servidor, coloque <b>DASHBOARD_ORIGINS=${esc(location.origin)}</b> para o app poder falar com ele.` : ""}` : "";
      $("#ia-chave", el).placeholder = P.dica;
      $("#ia-url-l", el).hidden = !P.pedeUrl;
      $("#ia-url", el).placeholder = P.urlPadrao || "https://…/v1";
    };
    $("#ia-chave", el).oninput = () => {
      if (!novo) return;
      const t = detectarTipo($("#ia-chave", el).value);
      if (t) { $("#ia-tipo", el).value = t; $("#ia-det", el).textContent = `Reconheci: chave do ${PROV[t].nome}.`; sync(); } else $("#ia-det", el).textContent = "";
    };
    $("#ia-tipo", el).onchange = sync; sync();
    $("#f", el).onsubmit = async (e) => {
      e.preventDefault();
      const out = $("#ia-res", el), b = $("button[type=submit]", el);
      const tipo = x.tipo || $("#ia-tipo", el).value;
      const cfg = { id: x.id || uid(), tipo, chave: $("#ia-chave", el).value.trim(), ativo: $("#ia-ativo", el).checked };
      if (PROV[tipo].pedeUrl) cfg.url = $("#ia-url", el).value.trim() || PROV[tipo].urlPadrao || "";
      if (!cfg.chave && !PROV[tipo].pedeUrl) { out.textContent = "Cole a chave."; return; }
      if (PROV[tipo].pedeUrl && !cfg.url) { out.textContent = "Coloque o endereço."; return; }
      b.disabled = true; out.textContent = "Procurando os modelos e testando…";
      let ok = true;
      try { out.textContent = txtTeste(await testarIA(cfg)); } catch (err) { ok = false; out.textContent = `Não respondeu: ${explica(err)}. ${err.message && explica(err) !== err.message ? `(${err.message})` : ""}`; }
      try {
        const l = [...listaIAs()]; const i = l.findIndex((y) => y.id === cfg.id);
        if (i < 0) l.push(cfg); else l[i] = cfg;
        await salvarIAs(l);
      } catch { out.textContent = "Não foi possível salvar."; b.disabled = false; return; }
      b.disabled = false;
      if (ok) { close(); toast("IA salva e funcionando"); } else out.textContent += " Foi salva assim mesmo; confira a chave.";
    };
    $("#del", el) && confirmBtn($("#del", el), "Toque de novo para remover", guard(async () => { await salvarIAs(listaIAs().filter((y) => y.id !== x.id)); close(); }));
  });
}
// Testa todas as IAs ao mesmo tempo e mostra quanto cada uma demorou.
function testarTodas() {
  const lista = iasAtivas();
  sheet("Testar todas as IAs", `<p class="small muted" style="margin:0">Cada uma recebe uma pergunta curta. A mais rápida que funcionar é a melhor para ficar em 1º lugar.</p><div class="list" id="tt"></div>`, (el) => {
    $("#tt", el).innerHTML = lista.map((c, i) => `<div class="item" style="cursor:default"><span class="t">${esc(nomeIA(c))}${c.chave && !c.id.startsWith("gratis") ? ` · …${esc(String(c.chave).slice(-4))}` : ""}</span><span class="meta" id="tt-${i}">testando…</span></div>`).join("") || empty("Nenhuma IA.");
    lista.forEach(async (c, i) => {
      const t0 = Date.now();
      try { const r = await testarIA(c); castigo.delete(c.id); $(`#tt-${i}`, el).textContent = `✅ ${((Date.now() - t0) / 1000).toFixed(1)}s · ${r.modelo}`; }
      catch (e) { castigo.set(c.id, Date.now() + 10 * 60e3); $(`#tt-${i}`, el).textContent = `❌ ${explica(e)}${e.modelo ? ` (${e.modelo})` : ""}`; }
    });
  });
}
// Cola várias chaves de uma vez: o app reconhece de qual IA é cada uma e testa todas.
function colarChaves() {
  sheet("Colar várias chaves", `<form id="f">
    <p class="small muted" style="margin:0">Cole as chaves (uma por linha, ou o texto inteiro onde elas estão). O app reconhece Gemini, Groq, OpenRouter, Cerebras, GitHub, ChatGPT e Claude sozinho.</p>
    <label>Chaves<textarea id="ck" rows="6" autocomplete="off" spellcheck="false" placeholder="AIza…&#10;gsk_…&#10;sk-or-…"></textarea></label>
    <button class="btn" type="submit">Adicionar e testar</button>
    <div class="list" id="ck-res"></div></form>`, (el) => {
    $("#f", el).onsubmit = guard(async (e) => {
      e.preventDefault();
      const tokens = [...new Set(($("#ck", el).value.match(/[\w-]{20,}/g) || []))];
      const ja = new Set(listaIAs().map((y) => y.chave));
      const achadas = tokens.map((t) => ({ chave: t, tipo: detectarTipo(t) })).filter((y) => y.tipo && y.tipo !== "mistral" && !ja.has(y.chave));
      const res = $("#ck-res", el);
      if (!achadas.length) { res.innerHTML = empty(tokens.length ? "Não reconheci nenhuma chave nova. Use Adicionar IA e escolha qual é." : "Cole pelo menos uma chave."); return; }
      const novas = [];
      res.innerHTML = achadas.map((y, i) => `<div class="item" style="cursor:default"><span class="t">${esc(PROV[y.tipo].nome)} · …${esc(y.chave.slice(-4))}</span><span class="meta" id="ck-${i}">testando…</span></div>`).join("");
      await Promise.all(achadas.map(async (y, i) => {
        const cfg = { id: uid(), tipo: y.tipo, chave: y.chave, ativo: true };
        try { const r = await testarIA(cfg); $(`#ck-${i}`, el).textContent = `✅ funcionando (${r.modelo})`; } catch (err) { $(`#ck-${i}`, el).textContent = `⚠️ ${explica(err)} (salva assim mesmo)`; }
        novas[i] = cfg;
      }));
      await salvarIAs([...listaIAs(), ...novas.filter(Boolean)]);
      toast(`${achadas.length} chave${achadas.length > 1 ? "s" : ""} adicionada${achadas.length > 1 ? "s" : ""}`);
    });
  });
}

function editarContato(c) {
  sheet(c.id ? "Contato" : "Novo contato", `<form id="f">
    <label>Nome<input name="nome" required value="${esc(c.nome)}"></label>
    <label>Telefone<input name="telefone" inputmode="tel" value="${esc(c.telefone)}"></label>
    <label>Condomínio<select name="condominio_id">${condOptions(c.condominio_id ?? null, "Nenhum (prestador)")}</select></label>
    <label>Unidade ou papel<input name="unidade_papel" value="${esc(c.unidade_papel)}" placeholder="Ex.: Apto 302, Zelador, Prestador - Elétrica"></label>
    <div class="actions">${c.telefone ? `<a class="btn ghost" href="https://wa.me/${esc(waNum(c.telefone))}" target="_blank" rel="noopener">WhatsApp</a>` : ""}<button class="btn" type="submit">Salvar</button>${c.id ? '<button class="btn danger" type="button" id="del">Excluir</button>' : ""}</div></form>`, (el, close) => {
    $("#f", el).onsubmit = guard(async (e) => { e.preventDefault(); const x = formData(e.target); x.telefone = digits(x.telefone); x.condominio_id = x.condominio_id || null; c.id ? await upd("contatos", c.id, x) : await add("contatos", x); close(); toast("Contato salvo"); });
    $("#del", el) && confirmBtn($("#del", el), "Toque de novo", guard(async () => { await del("contatos", c.id); close(); }));
  });
}

function editarCond(c) {
  sheet(c.id ? c.nome : "Novo condomínio", `<form id="f">
    <label>Nome<input name="nome" required value="${esc(c.nome)}" placeholder="Como aparece nas demandas, ex.: Splendore"></label>
    <label>Endereço<input name="endereco" value="${esc(c.endereco)}"></label>
    <label>Unidades<input name="unidades" type="number" min="0" inputmode="numeric" value="${esc(c.unidades || "")}"></label>
    <label>Observações<textarea name="notas">${esc(c.notas)}</textarea></label>
    <div class="actions"><button class="btn" type="submit">Salvar</button>${c.id ? '<button class="btn danger" type="button" id="del">Excluir</button>' : ""}</div></form>`, (el, close) => {
    $("#f", el).onsubmit = guard(async (e) => { e.preventDefault(); const x = formData(e.target); x.unidades = Number(x.unidades) || 0; c.id ? await upd("condominios", c.id, x) : await add("condominios", x); close(); toast("Salvo"); });
    $("#del", el) && confirmBtn($("#del", el), "Toque de novo", guard(async () => { await del("condominios", c.id); close(); }));
  });
}

function verComunicado(c) {
  const full = `*${c.titulo}*\n\n${c.texto}`;
  sheet(c.titulo, `<pre class="msg">${esc(full)}</pre><div class="actions"><button class="btn" id="cp">Copiar</button><a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(full)}">Enviar no WhatsApp</a><button class="btn danger" id="del">Excluir</button></div>`, (el, close) => {
    $("#cp", el).onclick = () => copiar(full);
    confirmBtn($("#del", el), "Toque de novo", guard(async () => { await del("comunicados", c.id); close(); }));
  });
}

function novaManut() {
  sheet("Nova manutenção", `<form id="f">
    <label>Condomínio<select name="condominio_id" required>${condOptions(null)}</select></label>
    <label>O que é<input name="item" required list="m-sug" placeholder="Ex.: Limpeza da caixa d'água"></label>
    <datalist id="m-sug">${["Limpeza da caixa d'água", "Recarga dos extintores", "Manutenção do elevador", "Dedetização", "Inspeção do para-raios (SPDA)", "Renovação do AVCB", "Manutenção da bomba d'água", "Limpeza da caixa de gordura"].map((s) => `<option value="${s}">`).join("")}</datalist>
    <label>Repete a cada<select name="periodicidade_dias">${[[30, "1 mês"], [90, "3 meses"], [180, "6 meses"], [365, "1 ano"], [730, "2 anos"]].map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select></label>
    <label>Próxima data<input name="proxima_em" type="date" required value="${today()}"></label>
    <button class="btn" type="submit">Salvar</button></form>`, (el, close) => {
    $("#f", el).onsubmit = guard(async (e) => { e.preventDefault(); const x = formData(e.target); x.periodicidade_dias = Number(x.periodicidade_dias); x.ultima_em = null; x.notas = ""; await add("manutencoes", x); close(); toast("Manutenção agendada"); });
  });
}

// ================= IAs (várias, uma de reserva da outra; modelos escolhidos sozinhos) =================
// Ideia do FreeLLMAPI dentro do app: cada IA lista os modelos que tem, o app escolhe o melhor,
// e se um modelo ou uma IA falhar (limite, fora do ar, modelo aposentado) passa para o próximo.
const PROV = {
  gemini: { nome: "Gemini (Google)", nota: "grátis", link: "https://aistudio.google.com/apikey", dica: "AIza…", chave: /^AIza[\w-]{30,}$/, tipo: "gemini", audio: true, pdf: true },
  groq: { nome: "Groq", nota: "grátis, também transcreve áudio", link: "https://console.groq.com/keys", dica: "gsk_…", chave: /^gsk_\w{20,}$/, url: "https://api.groq.com/openai/v1", transcreve: "whisper-large-v3-turbo" },
  openrouter: { nome: "OpenRouter", nota: "grátis (modelos :free)", link: "https://openrouter.ai/settings/keys", dica: "sk-or-…", chave: /^sk-or-[\w-]{20,}$/, url: "https://openrouter.ai/api/v1", pdf: true, soGratis: true },
  cerebras: { nome: "Cerebras", nota: "grátis", link: "https://cloud.cerebras.ai/platform", dica: "csk-…", chave: /^csk-[\w-]{20,}$/, url: "https://api.cerebras.ai/v1" },
  mistral: { nome: "Mistral", nota: "grátis (plano Experiment)", link: "https://console.mistral.ai/api-keys", dica: "32 letras e números", chave: /^[A-Za-z0-9]{32}$/, url: "https://api.mistral.ai/v1" },
  github: { nome: "GitHub Models", nota: "grátis com conta GitHub", link: "https://github.com/settings/personal-access-tokens/new", dica: "github_pat_… (permissão Models)", chave: /^(github_pat_|ghp_)\w{20,}$/, url: "https://models.github.ai/inference", modelosUrl: "https://models.github.ai/catalog/models" },
  openai: { nome: "ChatGPT (OpenAI)", nota: "pago por uso", link: "https://platform.openai.com/api-keys", dica: "sk-…", chave: /^sk-(?!or-|ant-)[\w-]{20,}$/, url: "https://api.openai.com/v1", pdf: true, transcreve: "whisper-1" },
  claude: { nome: "Claude (Anthropic)", nota: "pago por uso", link: "https://console.anthropic.com/settings/keys", dica: "sk-ant-…", chave: /^sk-ant-[\w-]{20,}$/, tipo: "claude", pdf: true },
  freellmapi: { nome: "FreeLLMAPI (seu servidor)", nota: "junta dezenas de IAs grátis numa só", link: "https://github.com/tashfeenahmed/freellmapi", dica: "freellmapi-…", chave: /^freellmapi-[\w-]+$/, pedeUrl: true, urlPadrao: "http://localhost:3001/v1", fixos: ["auto", "auto:smart", "auto:fast"] },
  outro: { nome: "Outra (compatível com OpenAI)", nota: "qualquer endereço /v1", link: "", dica: "chave", pedeUrl: true },
};
// Reservas grátis que funcionam sem chave (limite por aparelho). O administrador pode desligar.
const GRATIS = [
  { id: "gratis-ovh", tipo: "ovh", nome: "OVH (grátis, sem chave)", url: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1" },
  { id: "gratis-kilo", tipo: "kilo", nome: "Kilo (grátis, sem chave)", url: "https://api.kilo.ai/api/gateway/v1", modelosUrl: "https://api.kilo.ai/api/gateway/models", soGratis: true },
];
const infoIA = (cfg) => PROV[cfg.tipo] || GRATIS.find((g) => g.tipo === cfg.tipo) || {};
const nomeIA = (cfg) => infoIA(cfg).nome || cfg.tipo;
const urlIA = (cfg) => String(cfg.url || infoIA(cfg).url || infoIA(cfg).urlPadrao || "").replace(/\/+$/, "");
const detectarTipo = (chave) => Object.keys(PROV).find((t) => PROV[t].chave?.test(chave.trim())) || "";

const listaIAs = () => {
  if (Array.isArray(S.config.ias)) return semRepetidas(S.config.ias);
  return S.config.gemini_chave ? [{ id: "gemini-1", tipo: "gemini", chave: S.config.gemini_chave, ativo: true }] : [];
};
const gratisLigado = () => S.config.ias_gratis !== false;
const iasAtivas = () => [
  ...listaIAs().filter((x) => x.ativo !== false && PROV[x.tipo] && (x.chave || PROV[x.tipo].pedeUrl)),
  ...(gratisLigado() ? GRATIS : []),
];
const temIA = () => iasAtivas().length > 0;
let iaOk = "", iaOkAte = 0; // última IA que respondeu: vai na frente por 10 min, depois volta a ordem dos Ajustes
const espera = (ms, signal) => new Promise((res, rej) => { const t = setTimeout(res, ms); signal?.addEventListener("abort", () => { clearTimeout(t); rej(new DOMException("parado", "AbortError")); }); });
const textOf = (j) => (j.candidates?.[0]?.content?.parts || []).filter((p) => p.text && !p.thought).map((p) => p.text).join("").trim();
const b64ToBlob = (b64, type) => new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type });
const b64ToText = (b64) => { try { return new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))); } catch { return ""; } };
const isAudioMime = (m) => /^audio\//.test(m || "");
function falha(status, msg, extra = {}) { const e = new Error(msg); e.status = status; Object.assign(e, extra); return e; }
// Cada pedido tem tempo máximo: IA que trava não segura o app (passa para a próxima).
async function http(url, opts, quem, tempo = 15000) {
  let r;
  const usuario = opts.signal, ctlT = new AbortController();
  const t = setTimeout(() => ctlT.abort(), tempo);
  const solta = () => ctlT.abort(); usuario?.addEventListener("abort", solta);
  try { r = await fetch(url, { ...opts, signal: ctlT.signal }); }
  catch (e) {
    if (usuario?.aborted) throw new DOMException("parado", "AbortError");
    if (ctlT.signal.aborted) throw falha(504, "demorou demais para responder", { quem });
    throw falha(0, navigator.onLine === false ? "sem conexão" : "não foi possível conectar", { code: navigator.onLine === false ? "rede" : "bloqueio", quem }); }
  finally { clearTimeout(t); usuario?.removeEventListener("abort", solta); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw falha(r.status, (typeof j.error === "string" ? j.error : j.error?.message) || j.message || j.detail || String(r.status), { quem });
  return j;
}
const authOpenAI = (cfg) => (cfg.chave ? { authorization: `Bearer ${cfg.chave}` } : {});
const headersClaude = (cfg) => ({ "x-api-key": cfg.chave, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" });

// --- descobrir e escolher modelos ---
const FORA = /deep|research|think|whisper|tts|speech|transcri|embed|moderation|guard|rerank|dall-?e|imagen|image-|-image|veo|lyria|realtime|audio|aqa|search|ocr|computer-use|robotics|learnlm|codestral-embed|safety|prompt-guard|sora|clip|-native-|live-|babbage|davinci/i;
const VISAO = /gemini|claude|gpt-4o|gpt-4\.1|gpt-5|o3|o4|llama-4|scout|maverick|vision|-vl|vl-|pixtral|mistral-(medium|small)|gemma-3|glm-4\.\dv|qwen.*vl|kimi-k2\.5|grok-4/i;
function nota(id, tipo) {
  const s = id.toLowerCase();
  let n = 0;
  const ver = s.match(/(?:gemini|claude-[a-z]+|gpt|llama|qwen|glm|kimi-k|deepseek-v|mistral-[a-z]+)-?(\d+(?:[.-]\d)?)/);
  if (ver) n += parseFloat(ver[1].replace("-", ".")) * 10;
  const tam = s.match(/(\d+)b\b/); if (tam) n += Math.min(40, Math.log2(+tam[1]) * 5);
  if (/latest/.test(s)) n += tipo === "gemini" ? 40 : 25;
  if (/preview|exp|beta|alpha/.test(s)) n -= 8;
  if (/\b(nano|tiny|1b|3b|mini-?lm)\b|-lite|-8b|-3b|-1b|small/.test(s)) n -= 12;
  if (/mini/.test(s)) n -= tipo === "openai" ? -10 : 6; // na OpenAI o mini é o custo-benefício
  if (tipo === "gemini") n += /flash/.test(s) && !/lite/.test(s) ? 30 : /pro/.test(s) ? 15 : 0; // flash: rápido e com mais cota grátis
  if (tipo === "claude") n += /opus/.test(s) ? 30 : /sonnet/.test(s) ? 20 : /fable|mythos/.test(s) ? -50 : 0;
  if (/gpt-oss-120b|llama-4-maverick|qwen3-235b|qwen3-coder|kimi-k2|deepseek-v3|deepseek-r1|glm-4\.[5-9]|mistral-large|mistral-medium|gpt-4\.1|gpt-4o\b|gpt-5/.test(s)) n += 35;
  if (/chat|instruct|it\b/.test(s)) n += 2;
  return n;
}
const CACHE_MOD = "ambrosio-modelos";
const memMod = (() => { try { return JSON.parse(localStorage.getItem(CACHE_MOD) || "{}"); } catch { return {}; } })();
const chaveMod = (cfg) => `${cfg.id}:${String(cfg.chave || "").slice(-6)}:${urlIA(cfg)}`;
const ruins = new Map(); // "cfg|modelo" -> até quando evitar
const bomModelo = {}; // cfg.id -> último modelo que respondeu
async function listarModelos(cfg, signal) {
  const P = infoIA(cfg);
  if (P.fixos) return P.fixos.map((id) => ({ id, visao: true }));
  if (cfg.tipo === "gemini") {
    const j = await http("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000", { headers: { "x-goog-api-key": cfg.chave }, signal }, P.nome);
    return (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent") && /gemini/i.test(m.name)).map((m) => ({ id: m.name.replace(/^models\//, ""), visao: true }));
  }
  if (cfg.tipo === "claude") {
    const j = await http("https://api.anthropic.com/v1/models?limit=100", { headers: headersClaude(cfg), signal }, P.nome);
    return (j.data || []).map((m) => ({ id: m.id, visao: true }));
  }
  const j = await http(P.modelosUrl || `${urlIA(cfg)}/models`, { headers: authOpenAI(cfg), signal }, P.nome);
  const arr = Array.isArray(j) ? j : j.data || j.models || [];
  return arr.map((m) => {
    const id = m.id || m.name; if (!id) return null;
    const precos = m.pricing ? [m.pricing.prompt, m.pricing.completion].map(Number) : null;
    const gratis = /:free$/.test(id) || (precos && precos.every((v) => v === 0));
    if (P.soGratis && !gratis) return null;
    const params = m.supported_parameters || m.capabilities;
    const ferramentas = Array.isArray(params) ? params.some((p) => /tools|tool-calling|function/.test(p)) : params?.function_calling;
    if (ferramentas === false || (Array.isArray(params) && params.length && !ferramentas)) return null;
    const mods = m.architecture?.input_modalities || m.supported_input_modalities;
    return { id, visao: Array.isArray(mods) ? mods.includes("image") : m.capabilities?.vision ?? null, ctx: m.context_length || 0 };
  }).filter(Boolean);
}
async function modelos(cfg, signal) {
  const k = chaveMod(cfg), c = memMod[k];
  let lista = c && Date.now() - c.em < 12 * 3600e3 ? c.lista : null;
  if (!lista) {
    try {
      lista = (await listarModelos(cfg, signal)).filter((m) => !FORA.test(m.id));
      lista.forEach((m) => { m.n = nota(m.id, cfg.tipo) + Math.min(10, (m.ctx || 0) / 100000); if (m.visao == null) m.visao = VISAO.test(m.id); });
      lista.sort((a, b) => b.n - a.n);
      if (lista.length) { memMod[k] = { em: Date.now(), lista: lista.slice(0, 40) }; try { localStorage.setItem(CACHE_MOD, JSON.stringify(memMod)); } catch {} }
    } catch (e) {
      if (e?.name === "AbortError" || [401, 403].includes(e.status) || ((e.status === 504 || e.code === "bloqueio") && !c?.lista)) throw e;
      lista = c?.lista || [];
    }
  }
  if (!lista.length) throw falha(404, "nenhum modelo disponível nesta conta", { quem: nomeIA(cfg) });
  return lista;
}
const temImagem = (contents) => contents.some((c) => c.parts.some((p) => p.inlineData && /^image\//.test(p.inlineData.mimeType)));
async function ordemModelos(cfg, req) {
  const lista = await modelos(cfg, req.signal);
  const img = temImagem(req.contents), agora = Date.now();
  return [...lista]
    .filter((m) => (ruins.get(`${cfg.id}|${m.id}`) || 0) < agora)
    .sort((a, b) => (b.id === bomModelo[cfg.id]) - (a.id === bomModelo[cfg.id]) || (img ? b.visao - a.visao : 0) || b.n - a.n)
    .slice(0, 4);
}

// --- Gemini ---
async function chamarGemini(cfg, { system, contents, tools, json, signal }, modelo) {
  const body = { contents: contents.map((c) => ({ role: c.role, parts: c.parts.map(({ text, thought, thoughtSignature, inlineData, functionCall, functionResponse }) => ({ text, thought, thoughtSignature, inlineData, functionCall: functionCall && { name: functionCall.name, args: functionCall.args }, functionResponse: functionResponse && { name: functionResponse.name, response: functionResponse.response } })) })), generationConfig: { temperature: 0.3 } };
  if (system) body.systemInstruction = { parts: [{ text: system }] };
  if (tools) body.tools = [{ functionDeclarations: tools }];
  if (json) body.generationConfig.responseMimeType = "application/json";
  // raciocínio curto: as tarefas do app são simples e o raciocínio longo deixava o Gemini lento
  if (/^gemini-2\.5-flash/.test(modelo)) body.generationConfig.thinkingConfig = { thinkingBudget: 512 };
  else if (/^gemini-[3-9]/.test(modelo)) body.generationConfig.thinkingConfig = { thinkingLevel: "low" };
  return http(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": cfg.chave }, body: JSON.stringify(body), signal }, "Gemini", 25000);
}

// --- transcrição de áudio para IAs que não ouvem ---
const transcricoes = new Map();
async function transcrever(part, signal) {
  const chave = part.inlineData.data.length + ":" + part.inlineData.data.slice(0, 80);
  if (transcricoes.has(chave)) return transcricoes.get(chave);
  const quem = iasAtivas().filter((x) => PROV[x.tipo]?.transcreve);
  if (!quem.length) return null;
  let ultimo;
  for (const cfg of quem) {
    const P = PROV[cfg.tipo];
    for (const modelo of [P.transcreve, "descobrir"]) {
      let m = modelo;
      if (m === "descobrir") m = (await listarModelos(cfg, signal).catch(() => [])).map((x) => x.id).find((id) => /whisper|transcribe/i.test(id) && id !== P.transcreve);
      if (!m) break;
      const fd = new FormData();
      const ext = part.inlineData.mimeType.includes("wav") ? "wav" : part.inlineData.mimeType.includes("ogg") ? "ogg" : "mp3";
      fd.append("file", b64ToBlob(part.inlineData.data, part.inlineData.mimeType), "audio." + ext);
      fd.append("model", m);
      fd.append("language", "pt");
      try {
        const j = await http(`${P.url}/audio/transcriptions`, { method: "POST", headers: { authorization: `Bearer ${cfg.chave}` }, body: fd, signal }, P.nome, 60000);
        transcricoes.set(chave, j.text || "");
        return j.text || "";
      } catch (e) { if (e?.name === "AbortError") throw e; ultimo = e; if (![400, 404].includes(e.status)) break; }
    }
  }
  throw ultimo;
}
async function semAudio(contents, signal) {
  const out = [];
  for (const c of contents) {
    const parts = [];
    for (const p of c.parts) {
      if (p.inlineData && isAudioMime(p.inlineData.mimeType)) {
        const t = await transcrever(p, signal);
        if (t === null) throw falha(0, "esta IA não ouve áudio e não há Groq ou ChatGPT para transcrever", { pulaAudio: true });
        parts.push({ text: `[Transcrição do áudio]: ${t}` });
      } else parts.push(p);
    }
    out.push({ ...c, parts });
  }
  return out;
}
const temAudio = (contents) => contents.some((c) => c.parts.some((p) => p.inlineData && isAudioMime(p.inlineData.mimeType)));

// Ids das chamadas de ferramenta: completa os que faltam, ligando cada resposta à sua chamada.
function comIds(contents) {
  let n = 0; const fila = [];
  return contents.map((c) => ({ ...c, parts: c.parts.map((p) => {
    if (p.functionCall) { const id = p.functionCall.id || `call_${++n}`; fila.push({ id, name: p.functionCall.name }); return { ...p, functionCall: { ...p.functionCall, id } }; }
    if (p.functionResponse) { let id = p.functionResponse.id; if (!id) { const i = fila.findIndex((f) => f.name === p.functionResponse.name); id = i >= 0 ? fila.splice(i, 1)[0].id : `call_${++n}`; } return { ...p, functionResponse: { ...p.functionResponse, id } }; }
    return p;
  }) }));
}

// --- OpenAI e todas as compatíveis (Groq, OpenRouter, Cerebras, Mistral, GitHub, FreeLLMAPI, Kilo, LLM7…) ---
async function chamarOpenAI(cfg, { system, contents, tools, json, signal }, modelo) {
  const P = infoIA(cfg);
  const msgs = system ? [{ role: "system", content: system }] : [];
  for (const c of comIds(contents)) {
    if (c.role === "model") {
      const text = c.parts.filter((p) => p.text && !p.thought).map((p) => p.text).join("");
      const calls = c.parts.filter((p) => p.functionCall).map((p) => ({ id: p.functionCall.id, type: "function", function: { name: p.functionCall.name, arguments: JSON.stringify(p.functionCall.args || {}) } }));
      msgs.push({ role: "assistant", content: text || (calls.length ? null : ""), ...(calls.length ? { tool_calls: calls } : {}) });
      continue;
    }
    const conteudo = [];
    for (const p of c.parts) {
      if (p.functionResponse) msgs.push({ role: "tool", tool_call_id: p.functionResponse.id, content: JSON.stringify(p.functionResponse.response) });
      else if (p.text) conteudo.push({ type: "text", text: p.text });
      else if (p.inlineData) {
        const { mimeType: m, data } = p.inlineData;
        if (/^image\//.test(m)) conteudo.push({ type: "image_url", image_url: { url: `data:${m};base64,${data}` } });
        else if (m === "application/pdf") conteudo.push(P.pdf ? { type: "file", file: { filename: "documento.pdf", file_data: `data:application/pdf;base64,${data}` } } : { type: "text", text: "[Um PDF foi anexado, mas esta IA não lê PDF. Peça para ele mandar foto ou print das páginas.]" });
        else if (/^text\//.test(m)) conteudo.push({ type: "text", text: "[Conteúdo do arquivo de texto]\n" + b64ToText(data).slice(0, 60000) });
        else conteudo.push({ type: "text", text: `[Arquivo ${m} anexado, que esta IA não consegue abrir.]` });
      }
    }
    if (conteudo.length) msgs.push({ role: "user", content: conteudo.length === 1 && conteudo[0].type === "text" ? conteudo[0].text : conteudo });
  }
  const body = { model: modelo, messages: msgs };
  if (tools) body.tools = tools.map((t) => ({ type: "function", function: t }));
  if (json) body.response_format = { type: "json_object" };
  const headers = { "content-type": "application/json", ...authOpenAI(cfg) };
  if (cfg.tipo === "openrouter") headers["X-Title"] = "Ambrosio Central de Negocios";
  const j = await http(`${urlIA(cfg)}/chat/completions`, { method: "POST", headers, body: JSON.stringify(body), signal }, nomeIA(cfg), 35000);
  if (j.error) throw falha(502, j.error.message || "erro", { quem: nomeIA(cfg) });
  const msg = j.choices?.[0]?.message || {};
  const parts = [];
  if (msg.content) parts.push({ text: String(msg.content) });
  for (const tc of msg.tool_calls || []) { let args = {}; try { args = JSON.parse(tc.function?.arguments || "{}"); } catch {} parts.push({ functionCall: { id: tc.id, name: tc.function?.name, args } }); }
  if (!parts.length) throw falha(502, "resposta vazia", { quem: nomeIA(cfg) });
  return { candidates: [{ content: { role: "model", parts } }] };
}

// --- Claude (Anthropic) ---
async function chamarClaude(cfg, { system, contents, tools, signal }, modelo) {
  const msgs = [];
  const push = (role, blocos) => { const u = msgs[msgs.length - 1]; if (u && u.role === role) u.content.push(...blocos); else msgs.push({ role, content: [...blocos] }); };
  for (const c of comIds(contents)) {
    if (c.role === "model") {
      if (c._claude) { push("assistant", c._claude); continue; } // devolve igual, com o raciocínio
      const bl = [];
      for (const p of c.parts) {
        if (p.text && !p.thought) bl.push({ type: "text", text: p.text });
        if (p.functionCall) bl.push({ type: "tool_use", id: p.functionCall.id, name: p.functionCall.name, input: p.functionCall.args || {} });
      }
      if (bl.length) push("assistant", bl);
      continue;
    }
    const res = [], resto = [];
    for (const p of c.parts) {
      if (p.functionResponse) res.push({ type: "tool_result", tool_use_id: p.functionResponse.id, content: JSON.stringify(p.functionResponse.response) });
      else if (p.text) resto.push({ type: "text", text: p.text });
      else if (p.inlineData) {
        const { mimeType: m, data } = p.inlineData;
        if (/^image\/(jpeg|png|gif|webp)$/.test(m)) resto.push({ type: "image", source: { type: "base64", media_type: m, data } });
        else if (m === "application/pdf") resto.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data } });
        else if (/^text\//.test(m)) resto.push({ type: "text", text: "[Conteúdo do arquivo de texto]\n" + b64ToText(data).slice(0, 60000) });
        else resto.push({ type: "text", text: `[Arquivo ${m} anexado, que esta IA não consegue abrir.]` });
      }
    }
    if (res.length || resto.length) push("user", [...res, ...resto]);
  }
  const body = { model: modelo, max_tokens: 16000, messages: msgs };
  if (system) body.system = system;
  if (tools) body.tools = tools.map((t) => ({ name: t.name, description: t.description, input_schema: t.parameters }));
  const headers = { "content-type": "application/json", ...headersClaude(cfg) };
  if (/^claude-(opus|sonnet|fable|haiku)-5/.test(modelo)) body.output_config = { effort: "high" };
  if (/^claude-(opus-5|sonnet-5-5|fable-5)/.test(modelo)) { headers["anthropic-beta"] = "server-side-fallback-2026-07-01"; body.fallbacks = "default"; }
  const j = await http("https://api.anthropic.com/v1/messages", { method: "POST", headers, body: JSON.stringify(body), signal }, PROV.claude.nome, 120000);
  if (j.stop_reason === "refusal") throw falha(0, "o Claude recusou esta mensagem", { quem: PROV.claude.nome, recusa: true });
  const parts = [];
  for (const b of j.content || []) {
    if (b.type === "text" && b.text) parts.push({ text: b.text });
    if (b.type === "tool_use") parts.push({ functionCall: { id: b.id, name: b.name, args: b.input || {} } });
  }
  return { candidates: [{ content: { role: "model", parts, _claude: j.content } }] };
}

const chamar = (cfg, req, modelo) => (cfg.tipo === "gemini" ? chamarGemini : cfg.tipo === "claude" ? chamarClaude : chamarOpenAI)(cfg, req, modelo);
// Uma IA: tenta os melhores modelos dela até um responder.
async function tentarIA(cfg, req) {
  const erros = [];
  for (const m of await ordemModelos(cfg, req)) {
    if (req.prazo && Date.now() > req.prazo) break;
    req.aviso?.(`Pensando… (${nomeIA(cfg)})`); tentando[cfg.id] = m.id;
    try {
      const j = await chamar(cfg, req, m.id);
      bomModelo[cfg.id] = m.id; ultimoModelo[cfg.id] = m.id;
      return j;
    } catch (e) {
      if (e && typeof e === "object" && !e.modelo) e.modelo = m.id;
      if (e?.name === "AbortError" || [401, 402, 403, 504].includes(e.status) || e.code === "rede" || e.code === "bloqueio") throw e;
      erros.push(e);
      const k = `${cfg.id}|${m.id}`;
      ruins.set(k, Date.now() + (e.status === 404 ? 12 * 3600e3 : e.status === 429 ? 60e3 : e.status >= 500 ? 30e3 : 10 * 60e3));
      if (bomModelo[cfg.id] === m.id) delete bomModelo[cfg.id];
      if (e.status === 413) break; // grande demais: outro modelo da mesma IA não resolve
    }
  }
  const e = erros[erros.length - 1] || falha(429, "todos os modelos em pausa", { quem: nomeIA(cfg) });
  throw e;
}
const ultimoModelo = {};
const castigo = new Map();
const tentando = {}; // cfg.id -> modelo em teste agora // IA que falhou feio -> até quando ir para o fim da fila
// Já descobre os modelos ao abrir o app, para a primeira mensagem não esperar por isso.
function aquecerIAs() { for (const cfg of iasAtivas()) modelos(cfg).catch((e) => { if (e.code === "bloqueio" || e.status === 504) castigo.set(cfg.id, Date.now() + 10 * 60e3); }); }
// Tenta as IAs na ordem dos Ajustes (começando pela última que funcionou) até uma responder.
// Tenta as IAs na ordem dos Ajustes. Se a da vez não responder em alguns segundos, a próxima começa
// junto (corrida): vale a primeira resposta. Nunca passa do prazo.
const ESCALONA = 7000;
function ia(req) {
  const lista = iasAtivas();
  if (!lista.length) return Promise.reject(falha(0, "nenhuma IA configurada", { code: "sem-ia" }));
  if (Date.now() > iaOkAte) iaOk = "";
  const agora = Date.now();
  let ordem = [...lista].sort((a, b) => (b.id === iaOk) - (a.id === iaOk));
  const livres = ordem.filter((c) => (castigo.get(c.id) || 0) < agora);
  ordem = livres.length ? [...livres, ...ordem.filter((c) => !livres.includes(c))] : ordem; // as de castigo só se nada mais funcionar
  const audio = temAudio(req.contents);
  const prazo = Math.min(Date.now() + 75000, req.prazoTotal || Infinity);
  return new Promise((resolve, reject) => {
    const erros = [], ctls = new Set(), timers = [], ativos = new Set(), comeco = new Map();
    let i = 0, fim = false, repetiu = false;
    const encerra = () => { fim = true; timers.forEach(clearTimeout); ctls.forEach((c) => c.abort()); req.signal?.removeEventListener("abort", parar); };
    const parar = () => { if (fim) return; encerra(); reject(new DOMException("parado", "AbortError")); };
    req.signal?.addEventListener("abort", parar);
    const falhou = () => { if (fim) return; encerra(); const e = erros[erros.length - 1] || falha(504, "demorou demais", { quem: "IA" }); e.todos = erros.length ? erros : [e]; reject(e); };
    const mostra = () => req.aviso?.(`Pensando… (${[...ativos].join(", ")})`);
    const proxima = () => {
      if (fim) return;
      if (i >= ordem.length) {
        if (ativos.size) return;
        const vale = !repetiu && Date.now() + 20000 < prazo && erros.some((e) => e.status === 429 || e.status >= 500);
        if (!vale) return falhou();
        repetiu = true; i = 0; ruins.forEach((v, k) => { if (v - Date.now() < 90e3) ruins.delete(k); });
        req.aviso?.("Tentando de novo…"); timers.push(setTimeout(proxima, 2500)); return;
      }
      const cfg = ordem[i++];
      if (repetiu && (castigo.get(cfg.id) || 0) > Date.now()) return proxima();
      const c = new AbortController(); ctls.add(c); ativos.add(nomeIA(cfg)); comeco.set(cfg.id, Date.now()); mostra();
      (async () => {
        let r = { ...req, signal: c.signal, prazo };
        if (cfg.tipo !== "gemini" && audio) r = { ...r, contents: await semAudio(req.contents, c.signal) };
        return tentarIA(cfg, r);
      })().then((j) => {
        if (fim) return;
        // quem ainda estava pensando depois de vários segundos perdeu a corrida: vai para o fim da fila por 3 min
        for (const [id, t] of comeco) if (id !== cfg.id && Date.now() - t > ESCALONA && ordem.some((o) => o.id === id && ativos.has(nomeIA(o)))) castigo.set(id, Date.now() + 3 * 60e3);
        encerra();
        if (cfg.id !== ordem[0].id || iaOk) { iaOk = cfg.id; iaOkAte = Date.now() + 10 * 60000; }
        resolve(j);
      }, (e) => {
        ctls.delete(c); ativos.delete(nomeIA(cfg));
        if (fim) return;
        if (e?.name !== "AbortError") {
          if (e.code === "bloqueio" || e.status === 504 || [401, 402, 403].includes(e.status)) castigo.set(cfg.id, Date.now() + 10 * 60e3);
          else if (e.status === 429 || e.status >= 500) castigo.set(cfg.id, Date.now() + 60e3);
          console.warn("IA", cfg.tipo, e.status, e.message);
          e.quem = e.quem || nomeIA(cfg); erros.push(e);
          if (iaOk === cfg.id) iaOk = "";
        }
        mostra(); proxima();
      });
      timers.push(setTimeout(() => { if (ativos.size) proxima(); }, ESCALONA)); // demorou: chama a próxima junto
    };
    timers.push(setTimeout(() => { erros.push(falha(504, "demorou demais", { quem: [...ativos].join(", ") || "IA" })); falhou(); }, Math.max(1000, prazo - Date.now())));
    proxima();
  });
}
// Testa uma IA: acha os modelos e faz uma pergunta curta. Devolve { modelo, total }.
async function testarIA(cfg) {
  const r = { contents: [{ role: "user", parts: [{ text: "Responda só: ok" }] }], prazo: Date.now() + 40000 };
  delete memMod[chaveMod(cfg)];
  const limite = new Promise((_, rej) => setTimeout(() => rej(falha(504, "demorou demais para responder", { quem: nomeIA(cfg), modelo: tentando[cfg.id] || "lista de modelos" })), 40000));
  const total = (await Promise.race([modelos(cfg), limite])).length;
  await Promise.race([tentarIA(cfg, r), limite]);
  return { modelo: ultimoModelo[cfg.id], total };
}
function explica(e) {
  const s = e?.status, m = String(e?.message || "");
  if (e?.code === "rede") return "sem internet";
  if (e?.code === "bloqueio") return "não deixa o app conectar direto (bloqueio do navegador ou endereço errado)";
  if (s === 401 || (s === 400 && /api.?key|invalid.*key|authentication/i.test(m))) return "chave inválida";
  if (s === 403) return "chave sem permissão";
  if (s === 402 || /credit|balance|billing|insufficient/i.test(m)) return "sem crédito na conta";
  if (s === 404) return "nenhum modelo disponível";
  if (s === 429) return "limite de uso atingido por agora";
  if (s === 413) return "arquivos grandes demais";
  if (s === 504) return "demorou demais";
  if (s >= 500 || s === 529) return "sobrecarregada";
  return m || "erro";
}
function erroIA(e) {
  if (e?.name === "AbortError") return "(Parado.)";
  if (e?.code === "sem-ia") return "Nenhuma IA configurada. O administrador adiciona em Ajustes.";
  const todos = e?.todos || [e];
  if (todos.every((x) => x.code === "rede")) return "Sem internet agora. Tente de novo.";
  const vistos = new Map(); for (const x of todos) vistos.set(x.quem || "IA", explica(x));
  const lista = [...vistos].map(([q, m]) => `${q}: ${m}`).join("; ");
  return `Nenhuma IA conseguiu responder agora (${lista}). ${todos.some((x) => x.status === 429 || x.status >= 500) ? "Espere 1 minuto e tente de novo, ou adicione outra IA em Ajustes." : "Confira as chaves em Ajustes."}`;
}
const lerJSON = (t) => { try { return JSON.parse(t); } catch { const m = String(t).match(/\{[\s\S]*\}/); return m ? JSON.parse(m[0]) : {}; } };

const REGRAS = `Você é o assistente pessoal de um síndico profissional, dentro do app "Ambrosio Central de Negócios". Ele te manda textos, áudios, fotos, prints de conversas de WhatsApp (grupos, moradores, conselheiros, zeladores, prestadores), PDFs e documentos. Seu trabalho principal é transformar cada nova demanda de condomínio em UMA demanda registrada no app, sem pedir confirmação e sem duplicar.

PASSO A PASSO PARA CADA DEMANDA
1. Consultar a base de contatos: antes de extrair ou perguntar qualquer dado faltante, use buscar_contatos com o nome e/ou telefone visível no print, áudio ou texto. Se o contato existir, preencha automaticamente o Condomínio e a Unidade/Papel dele. Considere também o que já foi dito nesta conversa.
2. Extrair apenas a demanda atual: analise só a solicitação nova enviada agora. Nunca recrie demandas de prints ou mensagens anteriores que já foram registradas. Se um print mostrar mensagens antigas acima da nova solicitação, extraia apenas a demanda ativa/nova.
   Campos: Condomínio (do envio ou dos contatos; reconheça apelidos e grafias parecidas com os condomínios cadastrados); Contato (nome e telefone, se visíveis); Unidade/Local (apto/bloco; se for área comum ou enviada por zelador, porteiro ou prestador, use "Área Comum" ou "Zeladoria", nunca trave pedindo unidade nesses casos); Demanda (resumo curto e direto da ação, ex.: "Consertar fechadura do portão social").
3. Proibido pedir confirmação. Nunca pergunte "Deseja que eu crie?". Com os dados mínimos, crie na hora. Pause APENAS se: (a) o condomínio não aparecer no envio nem nos contatos; ou (b) for claramente demanda de um morador específico e a unidade não estiver no envio nem nos contatos. Nesse caso, faça UMA pergunta direta (ex.: "Qual o condomínio e a unidade deste contato para eu lançar e já salvar na sua lista?"). Quando ele responder, crie na hora e salve o contato.
4. Duplicidade: antes de criar, use listar_demandas_abertas do condomínio. Se já houver demanda aberta do mesmo condomínio tratando do mesmo assunto, NÃO crie outra; responda só: ⚠️ *Já registrada:* <título>
5. Crie UMA demanda por assunto novo com criar_demanda (o app monta o título "[Condomínio] Demanda - Unidade/Local (Contato)" e a cobra de segunda a sexta até ser concluída; fotos, áudios e arquivos desta conversa são anexados sozinhos). Se uma mensagem trouxer vários assuntos diferentes, crie uma para cada.
6. Sempre que surgir contato novo ou mudança de prédio/unidade, com Nome ou Telefone + Condomínio + Unidade/Papel, chame salvar_contato, em silêncio.
7. Resposta final: SÓ a confirmação, uma linha por demanda, nada mais:
✅ *Demanda criada:* <título>

ARQUIVOS (PDF, foto de documento, print, boleto, nota, orçamento, contrato, ata, laudo, planilha)
1. Analise EM DETALHE antes de tudo: leia o conteúdo inteiro, inclusive letras pequenas, tabelas, carimbos, assinaturas e páginas finais. Identifique: tipo do documento; quem emitiu e para quem (empresa, CNPJ, morador); condomínio e unidade se aparecerem; número do documento/boleto/nota; valor total e itens principais; datas (emissão, vencimento, prazo, validade); o que ele pede ou informa; pontos de atenção (cobrança fora do normal, prazo curto, multa, erro, cláusula importante, item faltando).
2. Decida: se o arquivo mostra um problema ou pedido (foto de vazamento, print de reclamação) siga o fluxo de demanda. Se é um documento para guardar, use arquivar_arquivos com a análise completa no campo resumo (detalhada, com todos os números e datas que importam).
3. Condomínio e unidade: procure no próprio arquivo, na mensagem, nos contatos e na conversa. Se faltar, responda SÓ com a pergunta, sem mostrar a análise: "Qual o apartamento e o condomínio/residencial deste arquivo?". Documento do prédio todo (ata, conta da área comum, orçamento de obra, contrato de prestador): use "Área Comum" e pergunte só o condomínio, se faltar. Quando ele responder, arquive na hora, sem pedir confirmação, e salve contatos que aparecerem.
4. Se o documento exigir uma ação com prazo (boleto a pagar, notificação, vistoria, orçamento para aprovar), arquive e TAMBÉM crie uma demanda curta com o prazo no texto (ex.: "Pagar boleto da Celesc até 20/12").
5. Resposta depois de arquivar: SÓ a confirmação (a análise fica guardada no arquivo, não mostre):
📁 *Arquivado:* <título> — <Condomínio> (<Unidade/Local>)
(e, se criou demanda junto, a linha ✅ *Demanda criada:* <título>)
6. Perguntas sobre documentos guardados ("quanto deu o orçamento da pintura?", "tem a ata de novembro?"): use buscar_arquivos e responda com os dados.
Arquivos desta conversa que ainda não foram arquivados nem anexados a uma demanda continuam sendo enviados para você a cada mensagem, até você resolver.

ÁUDIOS: entenda o que foi falado e trate como se fosse texto. Se for um áudio encaminhado de morador ou zelador, extraia a demanda dele.

OUTROS PEDIDOS
- "O que está pendente?": use listar_demandas_abertas e responda em lista curta (título e há quantos dias).
- "Resolvi/concluí X": ache em listar_demandas_abertas e use concluir_demanda; confirme em uma linha.
- Comunicados: escreva o texto pronto para encaminhar no grupo (cordial, objetivo, assinado "A Administração") e guarde com salvar_comunicado.
- Manutenção periódica: use agendar_manutencao.
- Fora isso, ajude no que for de gestão de condomínio, curto e direto.

RESPOSTAS (regra mais importante): nunca conte o que você analisou, leu, buscou ou pensou, nem repita os dados do pedido. Ao criar demanda ou arquivar, responda só com a linha de confirmação. Se faltar algo, responda só com a pergunta. Só escreva mais quando ele pedir uma informação (pendências, comunicado, dúvida sobre um documento).
ESTILO: português do Brasil, direto. *negrito* com um asterisco, sem títulos com # nem tabelas. Nunca invente dados.`;

const obj = (props, req) => ({ type: "object", properties: props, required: req });
const str = (description) => (description ? { type: "string", description } : { type: "string" });
const TOOLS = {
  buscar_contatos: {
    description: "Procura contatos por nome e/ou telefone. Devolve condomínio e unidade/papel. Use string vazia no campo que não tiver.",
    parameters: obj({ nome: str(), telefone: str() }, ["nome", "telefone"]),
    run: ({ nome, telefone }) => { const r = searchContatos(String(nome || ""), String(telefone || "")).slice(0, 10); return r.length ? r.map((c) => ({ nome: c.nome, telefone: c.telefone, condominio: condNome(c.condominio_id), unidade_papel: c.unidade_papel })) : "Nenhum contato encontrado."; },
  },
  listar_demandas_abertas: {
    description: "Lista demandas não concluídas (id, título, dias aberta). Condomínio vazio lista todas. Use antes de criar e para pendências.",
    parameters: obj({ condominio: str() }, ["condominio"]),
    run: ({ condominio }) => { let l = abertas(); if (String(condominio || "").trim()) { const c = findCond(condominio); if (!c) return `Condomínio "${condominio}" não tem cadastro, então não há demandas abertas dele.`; l = l.filter((d) => d.condominio_id === c.id); } return l.length ? l.map((d) => ({ id: d.id, titulo: titulo(d), status: d.status, dias_aberta: dias(d.data_abertura) })) : "Nenhuma demanda aberta."; },
  },
  criar_demanda: {
    description: "Cria UMA demanda (cobrada em dias úteis até concluir) e anexa as fotos, áudios e arquivos recebidos na conversa. Devolve id e título.",
    parameters: obj({ condominio: str(), demanda: str("Resumo curto da ação"), unidade_local: str("Apto 302, Bloco B 104, Área Comum, Zeladoria"), contato_nome: str(), contato_telefone: str(), prioridade: { type: "string", enum: ["baixa", "normal", "alta"] } }, ["condominio", "demanda", "unidade_local", "prioridade"]),
    run: async (x) => { if (!String(x.condominio || "").trim() || !String(x.demanda || "").trim()) throw new Error("condomínio e demanda são obrigatórios"); const anexos = pendArq.splice(0); pendMedia = []; const d = await criarDemanda({ ...x, anexos, origem: "assistente" }); return { id: d.id, titulo: titulo(d), anexos: anexos.length }; },
  },
  salvar_contato: {
    description: "Cria ou atualiza um contato (nome/telefone + condomínio + unidade ou papel).",
    parameters: obj({ nome: str(), telefone: str(), condominio: str(), unidade_papel: str() }, ["nome", "condominio", "unidade_papel"]),
    run: async (x) => { const cid = String(x.condominio || "").trim() ? await findOrCreateCond(x.condominio) : null; const c = await upsertContato({ nome: String(x.nome || ""), telefone: String(x.telefone || ""), condominio_id: cid, unidade_papel: String(x.unidade_papel || "") }); return `${c.criado ? "Salvo" : "Atualizado"}: ${c.nome} -> ${condNome(cid)} (${c.unidade_papel})`; },
  },
  concluir_demanda: {
    description: "Marca uma demanda como concluída pelo id.",
    parameters: obj({ id: str() }, ["id"]),
    run: async ({ id }) => { const d = S.demandas.find((x) => x.id === String(id)); if (!d) throw new Error("id não encontrado"); await mudarStatus(d.id, "concluida"); return `Concluída: ${titulo(d)}`; },
  },
  salvar_comunicado: {
    description: "Guarda um comunicado redigido para aparecer no app.",
    parameters: obj({ condominio: str(), titulo: str(), texto: str() }, ["titulo", "texto"]),
    run: async (x) => { const cid = String(x.condominio || "").trim() ? await findOrCreateCond(x.condominio) : null; await add("comunicados", { condominio_id: cid, titulo: String(x.titulo), texto: String(x.texto) }); return "Comunicado salvo."; },
  },
  arquivar_arquivos: {
    description: "Guarda os arquivos recebidos nesta conversa (ainda não arquivados) no condomínio e unidade certos, com a análise detalhada. Use depois de saber o condomínio e a unidade/local.",
    parameters: obj({
      condominio: str(), unidade_local: str("Apto 302, Bloco B 104, Área Comum, Zeladoria"),
      tipo_documento: { type: "string", enum: ["boleto", "nota fiscal", "orçamento", "contrato", "ata", "laudo", "notificação", "comprovante", "foto", "planilha", "outro"] },
      titulo: str("Título curto e claro, ex.: Orçamento pintura fachada - Pinta Bem"),
      resumo: str("Análise detalhada: quem emitiu, para quem, números, valores, itens, datas, o que pede e pontos de atenção"),
      valor: str("Valor total com R$, ou vazio"), prazo: str("Vencimento ou prazo no formato AAAA-MM-DD, ou vazio"),
      pessoas_empresas: str("Nomes, empresas e documentos (CPF/CNPJ) citados, ou vazio"),
    }, ["condominio", "unidade_local", "tipo_documento", "titulo", "resumo", "valor", "prazo", "pessoas_empresas"]),
    run: async (x) => {
      if (!pendArq.length) return "Não há arquivos novos esperando para arquivar.";
      const cid = await findOrCreateCond(x.condominio);
      const prazo = /^\d{4}-\d{2}-\d{2}$/.test(String(x.prazo)) ? String(x.prazo) : "";
      const ids = pendArq.splice(0); pendMedia = [];
      for (const id of ids) await upd("arquivos", id, { condominio_id: cid, unidade_local: String(x.unidade_local || ""), tipo_doc: String(x.tipo_documento || "outro"), titulo: String(x.titulo || ""), resumo: String(x.resumo || ""), valor: String(x.valor || ""), prazo, partes: String(x.pessoas_empresas || "") });
      return { arquivados: ids.length, condominio: condNome(cid), unidade_local: x.unidade_local };
    },
  },
  buscar_arquivos: {
    description: "Procura documentos guardados (por assunto, empresa, tipo, unidade) e devolve título, unidade, valor, prazo e a análise. Condomínio vazio busca em todos.",
    parameters: obj({ busca: str("Palavras-chave"), condominio: str() }, ["busca", "condominio"]),
    run: ({ busca, condominio }) => {
      const c = String(condominio || "").trim() ? findCond(condominio) : null;
      const ks = norm(busca).split(" ").filter((k) => k.length > 2);
      const r = S.arquivos.filter((a) => (!c || a.condominio_id === c.id))
        .map((a) => ({ a, n: ks.filter((k) => norm(`${a.nome} ${a.titulo} ${a.tipo_doc} ${a.unidade_local} ${a.partes} ${a.resumo}`).includes(k)).length }))
        .filter((x) => !ks.length || x.n).sort((x, y) => y.n - x.n || (y.a.criado || 0) - (x.a.criado || 0)).slice(0, 8)
        .map(({ a }) => ({ titulo: a.titulo || a.nome, condominio: condNome(a.condominio_id), unidade_local: a.unidade_local || "", tipo: a.tipo_doc || "", valor: a.valor || "", prazo: a.prazo ? br(a.prazo) : "", guardado: brTs(a.criado), analise: String(a.resumo || "").slice(0, 1500) }));
      return r.length ? r : "Nenhum arquivo encontrado.";
    },
  },
  agendar_manutencao: {
    description: "Cadastra manutenção periódica (ex.: caixa d'água a cada 180 dias). proxima_em no formato AAAA-MM-DD.",
    parameters: obj({ condominio: str(), item: str(), periodicidade_dias: { type: "number" }, proxima_em: str() }, ["condominio", "item", "periodicidade_dias", "proxima_em"]),
    run: async (x) => { const cid = await findOrCreateCond(x.condominio); const p = /^\d{4}-\d{2}-\d{2}$/.test(String(x.proxima_em)) ? String(x.proxima_em) : today(); await add("manutencoes", { condominio_id: cid, item: String(x.item), periodicidade_dias: Math.max(1, Number(x.periodicidade_dias) || 30), proxima_em: p, ultima_em: null, notas: "" }); return `Agendada: ${x.item}, próxima ${br(p)}`; },
  },
};
const TOOL_DECL = Object.entries(TOOLS).map(([name, t]) => ({ name, description: t.description, parameters: t.parameters }));

// ---- mídia para a IA ----
async function toWav(blob) {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ac = new AC();
  const buf = await ac.decodeAudioData(await blob.arrayBuffer());
  ac.close?.();
  const rate = 16000, len = Math.max(1, Math.ceil(buf.duration * rate));
  const off = new OfflineAudioContext(1, len, rate);
  const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
  const d = (await off.startRendering()).getChannelData(0);
  const v = new DataView(new ArrayBuffer(44 + d.length * 2));
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + d.length * 2, true); w(8, "WAVE"); w(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, "data"); v.setUint32(40, d.length * 2, true);
  for (let i = 0; i < d.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 0x7fff, true);
  return new Blob([v], { type: "audio/wav" });
}
async function shrinkImg(file) {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((res) => c.toBlob(res, "image/jpeg", 0.85));
  } catch { return file; }
}
// Converte anexos em partes que o Gemini entende. Devolve {parts, lidos, ignorados}
async function mediaParts(files) {
  const parts = [], ignorados = []; let total = 0;
  for (const f of files) {
    let blob = null, mime = f.type;
    if (isImg(f.type)) { blob = await shrinkImg(f); mime = blob.type || "image/jpeg"; }
    else if (isAudio(f.type, f.name)) { try { blob = await toWav(f); mime = "audio/wav"; } catch { blob = f; mime = /\.(opus|ogg)$/i.test(f.name) || /opus|ogg/.test(f.type) ? "audio/ogg" : f.type || "audio/mpeg"; } }
    else if (/^video\//.test(f.type)) { blob = f; mime = f.type; }
    else if (f.type === "application/pdf" || /^text\//.test(f.type) || /\.(csv|txt|md)$/i.test(f.name)) { blob = f; mime = f.type === "application/pdf" ? "application/pdf" : "text/plain"; }
    if (!blob || total + blob.size > 14 * 1048576) { ignorados.push(f.name); continue; }
    total += blob.size;
    parts.push({ inlineData: { mimeType: mime, data: await toB64(blob) } });
  }
  return { parts, ignorados };
}

// ---- conversa ----
let pendFiles = [];   // anexos escolhidos e ainda não enviados
let pendArq = [];     // ids de arquivos guardados esperando uma demanda ou arquivamento
let pendMedia = [];   // o conteúdo desses arquivos, reenviado à IA até ela resolver
let sending = false, ctl = null, shared = null;
let rec = null, recT0 = 0, recTimer = null;

function drawPend() {
  const el = $("#pend"); if (!el) return;
  el.innerHTML = pendFiles.map((f, i) => `<span>${esc(f.name)}<button type="button" data-i="${i}" aria-label="Remover ${esc(f.name)}">×</button></span>`).join("");
  $$("[data-i]", el).forEach((b) => (b.onclick = () => { pendFiles.splice(Number(b.dataset.i), 1); drawPend(); }));
}
function drawChat() {
  const box = $("#msgs"); if (!box) return;
  if (!temIA()) {
    box.innerHTML = `<div class="setup"><h2>Falta só ligar a IA</h2><p style="margin:0">Leva 1 minuto. A mais fácil é o Gemini do Google, de graça:</p><ol><li>Abra <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> com a sua conta Google.</li><li>Toque em <b>Criar chave de API</b> e copie.</li><li>Em <a href="#ajustes">Ajustes</a>, toque em <b>Adicionar IA</b> e cole.</li></ol><p class="small muted" style="margin:0">Pode adicionar outras (Groq, ChatGPT, Claude…) como reserva.</p></div>`;
    if (!perfil?.admin) box.innerHTML = `<div class="setup"><h2>Falta ligar a IA</h2><p style="margin:0">O administrador precisa adicionar uma IA em Ajustes. Depois disso o assistente funciona para todos.</p></div>`;
    return;
  }
  if (!S.chat.length) {
    box.innerHTML = `<div class="hints"><p class="muted" style="margin:0 0 4px">Mande o pedido do jeito que chegou: escreva, grave um áudio no microfone, ou anexe a foto, o print ou o áudio do WhatsApp.${IOS ? " Áudio do WhatsApp: segure o áudio, toque em Encaminhar > Compartilhar > Salvar em Arquivos, e depois anexe aqui no clipe." : ""} Exemplos:</p>${["Splendore, apto 302, Carlos avisou vazamento no registro", "O que está pendente?", "Faz um comunicado da limpeza da caixa d'água dia 20 no Vila Aurora"].map((t) => `<button type="button">${esc(t)}</button>`).join("")}</div>`;
    $$(".hints button", box).forEach((b) => (b.onclick = () => { $("#c-txt").value = b.textContent; $("#c-txt").focus(); }));
    return;
  }
  box.innerHTML = S.chat.map((m) => `<div class="bub ${m.role === "user" ? "u" : "a"}">${esc(m.text).replace(/\*([^*\n]+)\*/g, "<b>$1</b>")}${m.anexos ? `<span class="att">📎 ${esc(m.anexos)}</span>` : ""}</div>`).join("");
  box.scrollTop = box.scrollHeight;
}
const saveChat = () => { S.chat = S.chat.slice(-60); return save("chat").catch(() => {}); };
function setSending(on) {
  sending = on;
  const b = $("#c-send"); if (b) { b.innerHTML = icon(on ? "stop" : "send"); b.setAttribute("aria-label", on ? "Parar" : "Enviar"); }
}

function setRec() {
  const b = $("#c-mic"), t = $("#c-time"), x = $("#c-txt"); if (!b) return;
  const on = !!rec;
  b.classList.toggle("rec", on); b.innerHTML = icon(on ? "stop" : "mic"); b.setAttribute("aria-label", on ? "Parar e enviar áudio" : "Gravar áudio");
  t.hidden = !on; x.hidden = on;
  if (on) { const s = Math.floor((Date.now() - recT0) / 1000); t.textContent = `● ${Math.floor(s / 60)}:${pad(s % 60)}  gravando… toque no quadrado para enviar`; }
}
async function gravar() {
  if (rec) { rec.stop(); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch { toast("Microfone bloqueado. Libere nas permissões do navegador."); return; }
  const chunks = [];
  rec = new MediaRecorder(stream);
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  rec.onstop = () => {
    stream.getTracks().forEach((t) => t.stop());
    clearInterval(recTimer); rec = null; setRec();
    const type = chunks[0]?.type || "audio/webm";
    const d = new Date();
    const f = new File(chunks, `audio-${pad(d.getHours())}h${pad(d.getMinutes())}.${type.includes("mp4") ? "m4a" : "webm"}`, { type });
    if (f.size < 2000) return toast("Áudio muito curto");
    pendFiles.push(f); drawPend(); enviar();
  };
  rec.start(); recT0 = Date.now(); recTimer = setInterval(setRec, 500); setRec();
}

async function enviar() {
  const txtEl = $("#c-txt");
  const text = txtEl.value.trim();
  if (!text && !pendFiles.length) return;
  if (!temIA()) { toast("Configure uma IA em Ajustes"); location.hash = "#ajustes"; return; }
  const files = pendFiles.splice(0); drawPend();
  txtEl.value = ""; txtEl.style.height = "";
  const nomes = files.map((f) => f.name).join(", ");
  S.chat.push({ role: "user", text: text || (files.some((f) => isAudio(f.type, f.name)) ? "🎤 Áudio" : "(anexo)"), anexos: nomes });
  const bub = { role: "assistant", text: "Pensando…" };
  S.chat.push(bub); drawChat();
  const bubEl = $("#msgs").lastElementChild; bubEl.classList.add("wait");
  setSending(true); ctl = new AbortController();

  try {
    let media = { parts: [], ignorados: [] };
    const antigos = pendArq.length && pendMedia.length ? [...pendMedia] : [];
    const nomesAntigos = antigos.length ? S.arquivos.filter((a) => pendArq.includes(a.id)).map((a) => a.nome).join(", ") : "";
    if (files.length) {
      bubEl.textContent = "Guardando os arquivos…";
      pendArq.push(...(await salvarArquivos(files)));
      bubEl.textContent = "Lendo os anexos…";
      media = await mediaParts(files);
      pendMedia.push(...media.parts);
      bubEl.textContent = "Pensando…";
    }
    const conds = S.condominios.map((c) => c.nome).join(", ") || "nenhum ainda";
    const anexoInfo = (nomesAntigos ? `\n[Arquivos recebidos antes e ainda não arquivados (reenviados abaixo): ${nomesAntigos}]` : "") + (files.length ? `\n[Anexos desta mensagem: ${nomes}.${media.ignorados.length ? ` Não foi possível te mostrar: ${media.ignorados.join(", ")} (só ficaram guardados).` : ""}]` : "");
    const hist = S.chat.slice(0, -2).slice(-16).map((m) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: (m.text || "-") + (m.anexos ? `\n[anexos: ${m.anexos}]` : "") }] }));
    while (hist.length && hist[0].role !== "user") hist.shift();
    const contents = [...hist, { role: "user", parts: [{ text: `[Agora: ${agora()}]${anexoInfo}\n${text || "(veja o anexo)"}` }, ...antigos, ...media.parts] }];
    const system = `${REGRAS}\n\nCondomínios cadastrados: ${conds}.`;

    let resposta = "";
    const inicio = Date.now(), prazoTotal = inicio + 120000; // a conversa toda em no máximo 2 min
    let txtAviso = "Pensando…";
    const relogio = setInterval(() => { bubEl.textContent = `${txtAviso} ${Math.round((Date.now() - inicio) / 1000)}s`; }, 1000);
    try {
    for (let volta = 0; volta < 8; volta++) {
      if (Date.now() > prazoTotal - 5000) { resposta = "Demorou demais e parei. O que já foi feito ficou salvo; mande de novo se faltou algo."; break; }
      const j = await ia({ system, contents, tools: TOOL_DECL, signal: ctl.signal, prazoTotal, aviso: (t) => { txtAviso = t; } });
      const cand = j.candidates?.[0];
      if (!cand?.content?.parts?.length) { resposta = cand?.finishReason === "SAFETY" || j.promptFeedback?.blockReason ? "Não consigo ajudar com essa mensagem. Tente reformular." : "Não recebi resposta. Tente de novo."; break; }
      contents.push(cand.content);
      const calls = cand.content.parts.filter((p) => p.functionCall);
      if (!calls.length) { resposta = textOf(j) || "Feito."; break; }
      txtAviso = "Organizando…";
      const out = [];
      for (const p of calls) {
        const { name, args, id } = p.functionCall;
        let result;
        try { result = TOOLS[name] ? await TOOLS[name].run(args || {}) : `Ferramenta desconhecida: ${name}`; }
        catch (e) { result = { erro: String(e?.message || e) }; }
        out.push({ functionResponse: { ...(id ? { id } : {}), name, response: { resultado: result } } });
      }
      contents.push({ role: "user", parts: out });
      resposta = "Fiz o que deu, mas não terminei. Mande de novo se faltou algo.";
      txtAviso = "Pensando…";
    }
    } finally { clearInterval(relogio); }
    bub.text = resposta;
  } catch (e) {
    bub.text = erroIA(e);
  }
  setSending(false); ctl = null;
  drawChat(); saveChat();
}

// ---- conteúdo vindo do "Compartilhar" do celular ----
async function lerCompartilhado() {
  if (!new URLSearchParams(location.search).has("compartilhado")) return;
  history.replaceState(null, "", location.pathname + "#assistente");
  try {
    const c = await caches.open("ambrosio-share");
    const meta = await (await c.match("meta"))?.json();
    if (!meta) return;
    const files = [];
    for (let i = 0; i < meta.files.length; i++) {
      const r = await c.match("file-" + i);
      if (r) files.push(new File([await r.blob()], meta.files[i].name || `arquivo-${i + 1}`, { type: meta.files[i].type }));
    }
    for (const k of await c.keys()) await c.delete(k);
    shared = { text: meta.text || "", files };
  } catch { /* nada para ler */ }
}

// ================= entrada (login) =================
function telaLogin(msg = "") {
  $("#app").innerHTML = `<main style="min-height:100vh;background:var(--green)"><header class="hero" style="padding-bottom:8px"><div class="top">${BRAND}</div><h1>Entrar</h1><p>Use seu e-mail e senha. Primeira vez? Crie sua conta e peça ao administrador para liberar.</p></header>
    <div class="wrap" style="max-width:480px"><form class="card" id="lf" style="display:grid;gap:12px">
      <div class="seg" style="grid-template-columns:1fr 1fr" role="group"><button type="button" class="on" data-m="entrar">Entrar</button><button type="button" data-m="criar">Criar conta</button></div>
      <label id="l-nome" hidden>Seu nome<input name="nome" autocomplete="name"></label>
      <label>E-mail<input name="email" type="email" required autocomplete="email" inputmode="email"></label>
      <label>Senha<input name="senha" type="password" required minlength="6" autocomplete="current-password"></label>
      <button class="btn" type="submit" id="l-btn">Entrar</button>
      <p class="small" style="margin:0;color:var(--coral-ink)" id="l-msg" role="status">${esc(msg)}</p></form></div></main>`;
  let modo = "entrar";
  $$("[data-m]").forEach((b) => (b.onclick = () => { modo = b.dataset.m; $$("[data-m]").forEach((x) => x.classList.toggle("on", x === b)); $("#l-nome").hidden = modo !== "criar"; $("#l-btn").textContent = modo === "criar" ? "Criar conta" : "Entrar"; }));
  $("#lf").onsubmit = async (e) => {
    e.preventDefault();
    const x = formData(e.target), out = $("#l-msg"), b = $("#l-btn"); b.disabled = true; out.textContent = "";
    const r = modo === "criar"
      ? await sb.auth.signUp({ email: x.email.trim(), password: x.senha, options: { data: { nome: x.nome.trim() } } })
      : await sb.auth.signInWithPassword({ email: x.email.trim(), password: x.senha });
    b.disabled = false;
    if (r.error) {
      const m = r.error.message || "";
      out.textContent = /invalid login/i.test(m) ? "E-mail ou senha errados." : /not confirmed/i.test(m) ? "Confirme o e-mail pelo link que chegou na sua caixa de entrada." : /already registered/i.test(m) ? "Esse e-mail já tem conta. Use Entrar." : /password/i.test(m) ? "A senha precisa ter pelo menos 6 caracteres." : /rate|seconds/i.test(m) ? "Muitas tentativas. Espere um pouco." : "Não deu certo: " + m;
      return;
    }
    if (modo === "criar" && !r.data.session) { out.style.color = "var(--on)"; out.textContent = "Conta criada. Abra o link que chegou no seu e-mail e depois entre aqui."; return; }
    iniciar();
  };
}
function telaAguardando(aviso = "") {
  $("#app").innerHTML = `<main>${hero("Quase lá", "Sua conta foi criada. Agora o administrador precisa liberar o seu acesso em Ajustes > Equipe.")}<div class="wrap">${aviso ? `<p class="small" style="margin:0 0 12px;color:var(--coral-ink)">${esc(aviso)}</p>` : ""}<p class="small muted" style="margin:0 0 12px">${esc(me?.email || "")}</p><div class="actions"><button class="btn" id="w-ok">Já liberou? Entrar</button><button class="btn ghost" id="w-sair">Sair</button></div></div></main>`;
  $("#w-ok").onclick = async () => { $("#w-ok").disabled = true; $("#w-ok").textContent = "Verificando…"; await iniciar(); };
  $("#w-sair").onclick = async () => { await sb.auth.signOut(); location.reload(); };
}

let iniciado = false;
async function iniciar() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return telaLogin();
  me = session.user;
  const { data: p, error } = await sb.from("membros").select("*").eq("user_id", me.id).maybeSingle();
  perfil = p;
  if (error) { telaAguardando(`O banco recusou a leitura (${error.code || ""} ${error.message || ""}). Rode de novo o setup.sql no Supabase.`); return; }
  if (!perfil?.aprovado) return telaAguardando(perfil ? "" : "Sua conta não está cadastrada na equipe. Peça ao administrador para rodar o setup.sql de novo.");
  try { await carregar(); }
  catch { $("#app").innerHTML = `<main>${hero("Ambrosio", "Sem conexão com os dados. Confira a internet e abra de novo.")}</main>`; return; }
  if (!iniciado) {
    iniciado = true;
    await lerCompartilhado();
    window.addEventListener("hashchange", () => $("#main") && route());
    aoVivo(); setTimeout(aquecerIAs, 500);
  }
  shell();
  route();
}

async function boot() {
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  if (!CONF.supabaseUrl || !CONF.supabaseKey || !window.supabase) {
    $("#app").innerHTML = `<main>${hero("Ambrosio", !window.supabase ? "Sem internet para abrir o app agora. Tente de novo." : "Falta configurar o banco de dados (arquivo config.js).")}</main>`;
    return;
  }
  sb = window.supabase.createClient(CONF.supabaseUrl, CONF.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true } });
  iniciar();
}
boot();
}
