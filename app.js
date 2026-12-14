import { db, configured } from './supabase/client.js';

// =====================================================================
// OdontoClinic – Prontuário Eletrônico
// app.js
// =====================================================================

// ---- CONSTANTS ----
const C1 = [
  'Hipertensão arterial', 'Diabetes mellitus', 'Cardiopatia / marca-passo',
  'Asma / bronquite', 'Epilepsia / convulsões', 'Gravidez ou amamentação',
  'Coagulopatia / hemofilia', 'Hepatite / cirrose', 'HIV / imunossuprimido', 'Osteoporose'
];
const C2 = [
  'Fumante', 'Uso de álcool', 'Anticoagulantes', 'Antibióticos em uso',
  'Antidepressivos', 'Bifosfonatos', 'Alergia a látex', 'Alergia a anestésico',
  'Marca-passo cardíaco', 'Outro medicamento'
];

const SL = {
  carie: 'Cárie ativa',
  restaurado: 'Restaurado',
  extraido: 'Extraído',
  coroa: 'Coroa protética',
  implante: 'Implante'
};

const UR = [18,17,16,15,14,13,12,11];
const UL = [21,22,23,24,25,26,27,28];
const LL = [31,32,33,34,35,36,37,38];
const LR = [48,47,46,45,44,43,42,41];

// ---- STATE ----
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function emptyPt(id) {
  return {
    id, nome: '', tel: '', email: '', cpf: '', nasc: '',
    conv: '', nconv: '', end: '', alerts: [],
    an: { ck1: [], ck2: [], alerg: '', med: '', obs: '', queixa: '', dor: 0 },
    odo: { states: {}, obs: '' },
    procs: [], orc: [], files: [], nextAppt: ''
  };
}

let patients = [
  Object.assign(emptyPt(1), {
    nome: 'Paciente de demonstração', tel: '(00) 00000-0000',
    email: 'exemplo@example.com', cpf: '',
    nasc: '1991-03-14', conv: 'Convênio fictício', nconv: '',
    end: 'Endereço fictício',
    alerts: [
      { t: 'red',   tx: '⚠ Alergia a penicilina' },
      { t: 'amber', tx: 'Hipertensa – verificar PA antes do procedimento' }
    ],
    an: {
      ck1: [0, 6], ck2: [4],
      alerg: 'Penicilina', med: 'Losartana 50mg',
      obs: 'Ansiedade durante procedimentos.',
      queixa: 'Dor no lado inferior direito há 3 dias.', dor: 6
    },
    odo: {
      states: { 36: 'carie', 46: 'restaurado', 18: 'extraido', 28: 'coroa' },
      obs: 'Desgaste incisal em 11, 12, 21.'
    },
    procs: [
      { date: '08/03/2026', teeth: '36', proc: 'Endodontia', desc: 'Canal concluído. 3 sessões. Material: MTA.', orient: 'Ibuprofeno 600mg se dor. Retorno em 30 dias.' },
      { date: '12/01/2026', teeth: '14, 15', proc: 'Restauração composta', desc: 'Classe II resina composta A2.', orient: 'Evitar alimentos duros por 24h.' }
    ],
    orc: [
      { proc: 'Endodontia – dente 36', val: 650, st: 'Concluído' },
      { proc: 'Coroa cerâmica – dente 36', val: 900, st: 'Pendente' }
    ],
    files: [
      { date: '08/03/2026', name: 'Radiografia panorâmica', tag: 'RX' },
      { date: '12/01/2026', name: 'Radiografia periapical – dente 36', tag: 'RX' }
    ],
    nextAppt: '02/04/2026'
  })
];

let nextId   = 2;
let curId    = null;
let editMode = false;
let dirty    = false;
let savingPatient = false;

// Working copies for current patient
let _ts    = {};
let _procs = [];
let _orc   = [];
let _files = [];
const _ck  = { ck1: new Set(), ck2: new Set() };

// =====================================================================
// PATIENT LIST
// =====================================================================

function renderList(q) {
  const f = q
    ? patients.filter(p => p.nome.toLowerCase().includes(q.toLowerCase()) || p.tel.includes(q))
    : patients;

  const el = document.getElementById('pt-list');

  if (!f.length) {
    el.innerHTML = '<div style="padding:16px;text-align:center;font-size:12px;color:var(--text-muted);">Nenhum paciente encontrado.</div>';
    return;
  }

  el.innerHTML = f.map(p => {
    const ini  = p.nome.split(' ').slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';
    const age  = p.nasc ? calcAge(p.nasc) + ' anos' : '';
    const pend = p.orc.filter(o => o.st !== 'Concluído').length;
    const isA  = p.id === curId;

    return `
      <div class="pt-item${isA ? ' active' : ''}" style="position:relative;"
           onmouseenter="this.querySelector('.pt-del').style.opacity='1'"
           onmouseleave="this.querySelector('.pt-del').style.opacity='0'">
        <div style="display:flex;align-items:center;gap:8px;" onclick="selectPt(${p.id})">
          <div style="width:28px;height:28px;border-radius:50%;
                      background:${isA ? 'var(--blue)' : 'var(--bg-info)'};
                      display:flex;align-items:center;justify-content:center;
                      font-size:10px;font-weight:600;
                      color:${isA ? '#fff' : 'var(--blue)'};flex-shrink:0;">${escapeHtml(ini)}</div>
          <div style="min-width:0;flex:1;">
            <div class="pt-name">${escapeHtml(p.nome)}</div>
            <div class="pt-meta">${escapeHtml(age)}${age && p.tel ? ' · ' : ''}${escapeHtml(p.tel)}</div>
          </div>
          <button class="pt-del"
                  onclick="event.stopPropagation(); deletePt(${p.id})"
                  style="opacity:0;transition:opacity 0.15s;background:none;border:none;
                         cursor:pointer;font-size:15px;color:#A32D2D;padding:2px 4px;
                         border-radius:4px;flex-shrink:0;"
                  title="Apagar paciente">🗑</button>
        </div>
        ${pend ? `<div style="margin-top:4px;" onclick="selectPt(${p.id})">
                    <span class="badge bg-amber">${pend} pendência${pend > 1 ? 's' : ''}</span>
                  </div>` : ''}
      </div>`;
  }).join('');
}

// ---- Helpers ----
function calcAge(n) {
  const [year, month, day] = n.split('-').map(Number);
  const t = new Date();
  let a = t.getFullYear() - year;
  if (t.getMonth() + 1 < month || (t.getMonth() + 1 === month && t.getDate() < day)) a--;
  return a;
}

function fmtNasc(n) {
  if (!n) return '—';
  const [y, m, d] = n.split('-');
  return `${d}/${m}/${y} (${calcAge(n)} anos)`;
}

// =====================================================================
// DELETE PATIENT
// =====================================================================

async function deletePt(id) {
  const p = patients.find(x => x.id === id);
  if (!p) return;
  if (!confirm(`Apagar o prontuário de "${p.nome}"?\n\nEsta ação não pode ser desfeita.`)) return;
  const { data, error } = await db.from('patients').delete().eq('id', id).select('id').single();
  if (error || !data) { alert('Não foi possível excluir. O prontuário foi mantido.'); return; }
  patients = patients.filter(x => x.id !== id);
  if (curId === id) {
    curId = null;
    document.getElementById('pron').style.display = 'none';
    document.getElementById('nopt').style.display = 'flex';
  }
  renderList(document.getElementById('search-inp').value);
}

// =====================================================================
// SELECT PATIENT
// =====================================================================

function selectPt(id) {
  if (dirty && curId !== id) { alert('Salve o prontuário atual antes de trocar de paciente.'); return; }
  curId = id;
  const p = patients.find(x => x.id === id);
  if (!p) return;

  document.getElementById('nopt').style.display = 'none';
  const pr = document.getElementById('pron');
  pr.style.display = 'flex';

  // Topbar
  const ini = p.nome.split(' ').slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';
  document.getElementById('top-av').textContent   = ini;
  document.getElementById('top-name').textContent = p.nome;
  const age = p.nasc ? calcAge(p.nasc) + ' anos · ' : '';
  document.getElementById('top-meta').textContent = `Prontuário #${String(id).padStart(4, '0')} · ${age}${p.tel}`;

  // Dados pessoais
  document.getElementById('d-nome').textContent  = p.nome  || '—';
  document.getElementById('d-nasc').textContent  = fmtNasc(p.nasc);
  document.getElementById('d-cpf').textContent   = p.cpf   || '—';
  document.getElementById('d-tel').textContent   = p.tel   || '—';
  document.getElementById('d-email').textContent = p.email || '—';
  document.getElementById('d-conv').textContent  = (p.conv || '—') + (p.nconv ? ' – ' + p.nconv : '');
  document.getElementById('d-end').textContent   = p.end   || '—';

  // Metrics
  document.getElementById('mc-cons').textContent = p.procs.length;
  document.getElementById('mc-ult').textContent  = p.procs.length ? p.procs[0].date : '—';
  document.getElementById('mc-prox').textContent = p.nextAppt || '—';
  document.getElementById('mc-pend').textContent = p.orc.filter(o => o.st !== 'Concluído').length;

  // Alerts
  renderAlerts(p);

  // Anamnese
  _ck.ck1 = new Set(p.an.ck1);
  _ck.ck2 = new Set(p.an.ck2);
  renderCL('ck1', C1, _ck.ck1, 'ck1');
  renderCL('ck2', C2, _ck.ck2, 'ck2');
  document.getElementById('a-alerg').value  = p.an.alerg || '';
  document.getElementById('a-med').value   = p.an.med   || '';
  document.getElementById('a-obs').value   = p.an.obs   || '';
  document.getElementById('a-queixa').value = p.an.queixa || '';
  document.getElementById('pain-sl').value  = p.an.dor  || 0;
  document.getElementById('pain-v').textContent = p.an.dor || 0;

  // Odontograma
  _ts = Object.assign({}, p.odo.states);
  document.getElementById('odo-obs').value = p.odo.obs || '';
  buildOdo();

  // Procedimentos
  _procs = [...p.procs];
  renderProcs();
  document.getElementById('np-date').value = new Date().toISOString().split('T')[0];

  // Orçamento
  _orc = [...p.orc];
  renderOrc();

  // Arquivos
  _files = [...p.files];
  renderFiles();

  switchTab('paciente');
  renderList(document.getElementById('search-inp').value);
  dirty = false;
}

// =====================================================================
// SAVE PATIENT
// =====================================================================

function collectChanges(p) {
  p.an.alerg  = document.getElementById('a-alerg').value;
  p.an.med    = document.getElementById('a-med').value;
  p.an.obs    = document.getElementById('a-obs').value;
  p.an.queixa = document.getElementById('a-queixa').value;
  p.an.dor    = parseInt(document.getElementById('pain-sl').value);
  p.odo.states = Object.assign({}, _ts);
  p.odo.obs   = document.getElementById('odo-obs').value;
  p.procs     = [..._procs];
  p.orc       = [..._orc];
  p.files     = [..._files];
}

async function savePt() {
  if (!curId) return;
  const p = patients.find(x => x.id === curId);
  if (!p) return;
  collectChanges(p);

  const { data, error } = await db.from('patients').update({ record: p, updated_at: new Date().toISOString() })
    .eq('id', p.id).select('id').single();
  if (error || !data) { alert('Não foi possível salvar no banco. Mantenha esta página aberta e tente novamente.'); return; }
  dirty = false;
  renderList(document.getElementById('search-inp').value);
  alert('Prontuário salvo no banco.');
}

// =====================================================================
// MODAL (novo / editar paciente)
// =====================================================================

function openModal(edit) {
  if (!edit && dirty) { alert('Salve o prontuário atual antes de cadastrar outro paciente.'); return; }
  editMode = !!edit;
  document.getElementById('mo-title').textContent    = edit ? 'Editar dados do paciente' : 'Novo paciente';
  document.getElementById('mo-save-btn').textContent = edit ? 'Salvar alterações' : 'Cadastrar paciente';

  if (edit && curId) {
    const p = patients.find(x => x.id === curId);
    document.getElementById('m-nome').value  = p.nome;
    document.getElementById('m-nasc').value  = p.nasc;
    document.getElementById('m-cpf').value   = p.cpf;
    document.getElementById('m-tel').value   = p.tel;
    document.getElementById('m-email').value = p.email;
    document.getElementById('m-conv').value  = p.conv;
    document.getElementById('m-nconv').value = p.nconv;
    document.getElementById('m-end').value   = p.end;
    document.getElementById('m-obs').value   = '';
  } else {
    ['m-nome','m-nasc','m-cpf','m-tel','m-email','m-conv','m-nconv','m-end','m-obs']
      .forEach(id => document.getElementById(id).value = '');
  }

  document.getElementById('mo').classList.remove('hidden');
  setTimeout(() => document.getElementById('m-nome').focus(), 50);
}

function closeModal() {
  document.getElementById('mo').classList.add('hidden');
}

async function savePatient() {
  if (savingPatient) return;
  const nome = document.getElementById('m-nome').value.trim();
  if (!nome) {
    alert('Informe o nome do paciente.');
    document.getElementById('m-nome').focus();
    return;
  }

  savingPatient = true;
  document.getElementById('mo-save-btn').disabled = true;
  try {
  if (editMode && curId) {
    const p = patients.find(x => x.id === curId);
    collectChanges(p);
    p.nome  = nome;
    p.tel   = document.getElementById('m-tel').value;
    p.nasc  = document.getElementById('m-nasc').value;
    p.cpf   = document.getElementById('m-cpf').value;
    p.email = document.getElementById('m-email').value;
    p.conv  = document.getElementById('m-conv').value;
    p.nconv = document.getElementById('m-nconv').value;
    p.end   = document.getElementById('m-end').value;
    const { data, error } = await db.from('patients').update({ record: p, updated_at: new Date().toISOString() })
      .eq('id', p.id).select('id').single();
    if (error || !data) { alert('Não foi possível salvar no banco. Confira a conexão e tente novamente.'); return; }
    dirty = false;
    closeModal();
    selectPt(curId);
  } else {
    const p  = emptyPt(nextId++);
    p.nome  = nome;
    p.tel   = document.getElementById('m-tel').value;
    p.nasc  = document.getElementById('m-nasc').value;
    p.cpf   = document.getElementById('m-cpf').value;
    p.email = document.getElementById('m-email').value;
    p.conv  = document.getElementById('m-conv').value;
    p.nconv = document.getElementById('m-nconv').value;
    p.end   = document.getElementById('m-end').value;
    const obs = document.getElementById('m-obs').value.trim();
    if (obs) p.alerts.push({ t: 'amber', tx: obs });
    const { id: temporaryId, ...record } = p;
    const { data, error } = await db.from('patients').insert({ record }).select('id').single();
    if (error || !data) { alert('Não foi possível cadastrar no banco. Confira a conexão e tente novamente.'); return; }
    p.id = Number(data.id);
    patients.push(p);
    closeModal();
    selectPt(p.id);
  }
  } catch (error) {
    alert('Não foi possível acessar o banco. Confira a conexão e tente novamente.');
  } finally {
    savingPatient = false;
    document.getElementById('mo-save-btn').disabled = false;
  }
}

// ---- Modal keyboard / backdrop ----
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('mo').addEventListener('click', e => {
    if (e.target === document.getElementById('mo')) closeModal();
  });
  document.getElementById('mo').addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') savePatient();
  });
});

// =====================================================================
// ALERTS
// =====================================================================

function renderAlerts(p) {
  const el = document.getElementById('alert-list');
  if (!p.alerts.length) {
    el.innerHTML = '<div style="font-size:12px;color:var(--text-muted);">Nenhum alerta cadastrado.</div>';
    return;
  }
  el.innerHTML = p.alerts.map((a, i) =>
    `<div class="alert alert-${a.t}">
       <span>${escapeHtml(a.tx)}</span>
       <button class="a-del" onclick="delAlert(${i})">×</button>
     </div>`
  ).join('');
}

function addAlert() {
  if (!curId) return;
  const tx = prompt('Novo alerta clínico:');
  if (!tx) return;
  const isCrit = confirm('Alerta crítico (vermelho)? Cancelar = aviso (amarelo)');
  const p = patients.find(x => x.id === curId);
  p.alerts.push({ t: isCrit ? 'red' : 'amber', tx: (isCrit ? '⚠ ' : '') + tx });
  dirty = true;
  renderAlerts(p);
}

function delAlert(i) {
  const p = patients.find(x => x.id === curId);
  p.alerts.splice(i, 1);
  dirty = true;
  renderAlerts(p);
}

// =====================================================================
// CHECKLIST
// =====================================================================

function renderCL(domId, items, set, key) {
  document.getElementById(domId).innerHTML = items.map((item, i) => `
    <div class="ck-item" onclick="toggleCk('${key}', ${i}, '${domId}')">
      <div class="ck-box${set.has(i) ? ' on' : ''}" id="${domId}-${i}">${set.has(i) ? '✓' : ''}</div>
      <span>${item}</span>
    </div>`
  ).join('');
}

function toggleCk(key, i, domId) {
  const s = _ck[key];
  s.has(i) ? s.delete(i) : s.add(i);
  const cb = document.getElementById(domId + '-' + i);
  cb.classList.toggle('on');
  cb.textContent = s.has(i) ? '✓' : '';
  const p = patients.find(x => x.id === curId);
  if (p) p.an[key] = [...s];
  dirty = true;
}

// =====================================================================
// ODONTOGRAM
// =====================================================================

function buildOdo() {
  document.getElementById('odontogram').innerHTML = `
    <div style="display:flex;gap:4px;align-items:center;justify-content:center;">
      <span class="arch-lbl">Sup.D</span>
      <div class="teeth-row">${UR.map(te).join('')}</div>
      <div style="width:1px;background:var(--border-mid);height:28px;"></div>
      <div class="teeth-row">${UL.map(te).join('')}</div>
      <span class="arch-lbl">Sup.E</span>
    </div>
    <div style="height:4px;"></div>
    <div style="display:flex;gap:4px;align-items:center;justify-content:center;">
      <span class="arch-lbl">Inf.D</span>
      <div class="teeth-row">${LR.map(te).join('')}</div>
      <div style="width:1px;background:var(--border-mid);height:28px;"></div>
      <div class="teeth-row">${LL.map(te).join('')}</div>
      <span class="arch-lbl">Inf.E</span>
    </div>`;
}

function te(n) {
  const st = _ts[n] || '';
  return `<div class="tooth ${st}"
               onclick="clickT(${n})"
               onmouseenter="showTip(event, ${n})"
               onmouseleave="hideTip()">${st === 'extraido' ? '' : n}</div>`;
}

function clickT(n) {
  const s = document.getElementById('toothStatus').value;
  if (s) _ts[n] = s; else delete _ts[n];
  dirty = true;
  buildOdo();
}

function showTip(e, n) {
  const st  = _ts[n];
  const tip = document.getElementById('tooltip');
  tip.innerHTML    = `<strong>Dente ${n}</strong> · ${st ? SL[st] : 'Normal'}`;
  tip.style.display = 'block';
  tip.style.left    = (e.clientX + 10) + 'px';
  tip.style.top     = (e.clientY - 36) + 'px';
}

function hideTip() {
  document.getElementById('tooltip').style.display = 'none';
}

// =====================================================================
// PROCEDURES
// =====================================================================

function renderProcs() {
  const el = document.getElementById('proc-list');
  if (!_procs.length) {
    el.innerHTML = '<div style="font-size:12px;color:var(--text-muted);padding:8px 0;">Nenhum atendimento registrado.</div>';
    return;
  }
  el.innerHTML = _procs.map(p => `
    <div class="proc-item">
      <div>
        <div class="proc-date">${escapeHtml(p.date)}</div>
        ${p.teeth && p.teeth !== '—'
          ? `<span class="proc-tag" style="margin-top:4px;display:inline-block;">Dente ${escapeHtml(p.teeth)}</span>`
          : ''}
      </div>
      <div class="proc-desc">
        <strong>${escapeHtml(p.proc)}</strong><br>
        <span style="color:var(--text-secondary);font-size:12px;">${escapeHtml(p.desc)}</span>
        ${p.orient
          ? `<div style="font-size:11px;color:#3B6D11;background:#EAF3DE;border-radius:4px;padding:4px 8px;margin-top:5px;">📌 ${escapeHtml(p.orient)}</div>`
          : ''}
      </div>
    </div>`
  ).join('');
  document.getElementById('proc-count').textContent =
    _procs.length + ' registro' + (_procs.length !== 1 ? 's' : '');
}

function addProc() {
  const proc = document.getElementById('np-proc').value;
  if (!proc) { alert('Selecione um procedimento.'); return; }

  const raw = document.getElementById('np-date').value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) { alert('Informe a data do atendimento.'); return; }
  const [y, m, d] = raw.split('-');
  const anest = document.getElementById('np-anest').value;

  _procs.unshift({
    date:   `${d}/${m}/${y}`,
    teeth:  document.getElementById('np-teeth').value.trim() || '—',
    proc:   proc + (anest !== 'Sem anestesia' ? ' · ' + anest : ''),
    desc:   document.getElementById('np-desc').value   || '(sem descrição)',
    orient: document.getElementById('np-orient').value || ''
  });
  dirty = true;

  renderProcs();
  document.getElementById('np-desc').value   = '';
  document.getElementById('np-orient').value = '';
  document.getElementById('np-teeth').value  = '';
  document.getElementById('mc-cons').textContent = _procs.length;
  document.getElementById('mc-ult').textContent  = _procs[0].date;
}

// =====================================================================
// ORÇAMENTO
// =====================================================================

function renderOrc() {
  const tot = _orc.reduce((s, i) => s + i.val, 0);
  const el  = document.getElementById('orc-list');

  if (!_orc.length) {
    el.innerHTML = '<div style="font-size:12px;color:var(--text-muted);padding:8px 0;">Nenhum item no orçamento.</div>';
  } else {
    el.innerHTML = _orc.map((o, i) => `
      <div class="proc-item">
        <span class="proc-date">
          <span class="badge ${o.st === 'Concluído' ? 'bg-green' : 'bg-amber'}">${o.st}</span>
        </span>
        <span class="proc-desc">${escapeHtml(o.proc)}</span>
        <div style="display:flex;align-items:center;gap:6px;">
          <span class="proc-tag" style="color:var(--text-primary);background:var(--bg-secondary);">
            R$ ${o.val.toFixed(2).replace('.', ',')}
          </span>
          <button onclick="togOrc(${i})"
                  style="background:none;border:none;cursor:pointer;font-size:12px;color:var(--text-secondary);"
                  title="Alternar status">↻</button>
        </div>
      </div>`
    ).join('');
  }

  document.getElementById('orc-total').textContent = 'R$ ' + tot.toFixed(2).replace('.', ',');
  document.getElementById('mc-pend').textContent   = _orc.filter(o => o.st !== 'Concluído').length;
}

function togOrc(i) {
  _orc[i].st = _orc[i].st === 'Concluído' ? 'Pendente' : 'Concluído';
  dirty = true;
  renderOrc();
}

function addOrc() {
  const proc = prompt('Nome do procedimento:');
  if (!proc) return;
  const vs  = prompt('Valor em R$ (ex: 350):');
  if (vs === null) return;
  const normalized = vs.trim().replace(/^R\$\s*/, '').replace(',', '.');
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) { alert('Informe um valor positivo com até duas casas decimais.'); return; }
  const val = Number(normalized);
  if (!Number.isFinite(val) || val <= 0) { alert('Informe um valor maior que zero.'); return; }
  _orc.push({ proc, val, st: 'Pendente' });
  dirty = true;
  renderOrc();
}

// =====================================================================
// FILES
// =====================================================================

function renderFiles() {
  const el = document.getElementById('file-list');
  if (!_files.length) {
    el.innerHTML = '<div style="font-size:12px;color:var(--text-muted);padding:8px 0;">Nenhum arquivo enviado.</div>';
    return;
  }
  el.innerHTML = _files.map(f => `
    <div class="proc-item">
      <span class="proc-date">${escapeHtml(f.date)}</span>
      <span class="proc-desc">${['RX','IMG'].includes(f.tag) ? '📷' : '📄'} ${escapeHtml(f.name)}</span>
      <span class="proc-tag">${escapeHtml(f.tag)}</span>
    </div>`
  ).join('');
}

// =====================================================================
// TABS
// =====================================================================

function switchTab(tab) {
  document.querySelectorAll('.tab').forEach(t =>
    t.classList.toggle('active', t.dataset.tab === tab)
  );
  document.querySelectorAll('.panel').forEach(p =>
    p.classList.toggle('active', p.id === 'panel-' + tab)
  );
}

// =====================================================================
// INIT
// =====================================================================

async function loadPatients() {
  const rows = [];
  for (let start = 0; ; start += 500) {
    const { data, error } = await db.from('patients').select('id,record').order('id').range(start, start + 499);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 500) break;
  }
  patients = rows.map(row => ({ ...row.record, id: Number(row.id) }));
  dirty = false;
  nextId = Math.max(0, ...patients.map(p => p.id)) + 1;
  curId = null;
  document.getElementById('pron').style.display = 'none';
  document.getElementById('nopt').style.display = 'flex';
  renderList();
}

async function showWorkspace() {
  document.getElementById('load-error-panel').hidden = true;
  try {
    await loadPatients();
    document.getElementById('loading-panel').hidden = true;
    document.getElementById('app').hidden = false;
  } catch (error) {
    document.getElementById('loading-panel').hidden = true;
    document.getElementById('app').hidden = true;
    document.getElementById('load-error').textContent = 'Os registros não foram carregados. Confira a conexão e as permissões do banco antes de tentar novamente.';
    document.getElementById('load-error-panel').hidden = false;
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!configured) {
    document.getElementById('loading-panel').hidden = true;
    document.getElementById('setup-panel').hidden = false;
    return;
  }
  const { data, error } = await db.auth.getSession();
  document.getElementById('loading-panel').hidden = true;
  if (error || !data.session) {
    document.getElementById('login-panel').hidden = false;
  } else {
    await showWorkspace();
  }
  document.getElementById('login-form').addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.currentTarget.querySelector('button');
    button.disabled = true;
    const fields = new FormData(event.currentTarget);
    const { error } = await db.auth.signInWithPassword({
      email: String(fields.get('email')).trim(), password: String(fields.get('password'))
    });
    button.disabled = false;
    if (error) {
      document.getElementById('login-error').textContent = 'Não foi possível entrar. Confira as credenciais.';
      document.getElementById('login-error').hidden = false;
      return;
    }
    event.currentTarget.reset();
    document.getElementById('login-panel').hidden = true;
    document.getElementById('loading-panel').hidden = false;
    await showWorkspace();
  });
  document.getElementById('logout-button').addEventListener('click', async () => {
    if (dirty) { alert('Salve o prontuário atual antes de sair.'); return; }
    const { error } = await db.auth.signOut();
    if (error) { alert('Não foi possível encerrar a sessão.'); return; }
    patients = [];
    curId = null;
    document.getElementById('app').hidden = true;
    document.getElementById('login-panel').hidden = false;
  });
  document.getElementById('retry-load').addEventListener('click', showWorkspace);
  for (const id of ['a-alerg', 'a-med', 'a-obs', 'a-queixa', 'pain-sl', 'odo-obs']) {
    document.getElementById(id).addEventListener('input', () => { dirty = true; });
  }
});

window.addEventListener('beforeunload', event => {
  if (!dirty) return;
  event.preventDefault();
});

Object.assign(window, { openModal, closeModal, savePatient, deletePt, selectPt, renderList,
  savePt, addAlert, delAlert, toggleCk, clickT, showTip, hideTip, addProc, addOrc, togOrc, switchTab });
