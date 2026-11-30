const API = '/api/v1/patients';

const body = document.getElementById('patientBody');
const alertArea = document.getElementById('alertArea');
const patientModal = new bootstrap.Modal(document.getElementById('patientModal'));
const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));
const form = document.getElementById('patientForm');
const formError = document.getElementById('formError');
let deleteId = null;

// ---------- helpers ----------
function esc(v) {
  const d = document.createElement('div');
  d.textContent = v == null ? '' : String(v);
  return d.innerHTML;
}

function showAlert(msg, type = 'success') {
  alertArea.innerHTML =
    `<div class="alert alert-${type} alert-dismissible fade show" role="alert">${esc(msg)}
     <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>`;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (type === 'success') setTimeout(() => (alertArea.innerHTML = ''), 4000);
}

async function request(url, options) {
  const res = await fetch(url, options);
  if (res.status === 204) return null;
  let data = null;
  try { data = await res.json(); } catch (e) { /* empty body */ }
  if (!res.ok) {
    let msg = (data && data.message) || `Request failed (${res.status})`;
    if (data && data.fieldErrors) msg += ': ' + Object.values(data.fieldErrors).join('; ');
    throw new Error(msg);
  }
  return data;
}

// ---------- rendering ----------
function renderTable(list, title) {
  document.getElementById('tableTitle').textContent = title;
  document.getElementById('resultCount').textContent =
    list.length + (list.length === 1 ? ' patient' : ' patients');
  if (!list.length) {
    body.innerHTML = `<tr><td colspan="8" class="empty-state">No patients found. Add a patient or change the report filter.</td></tr>`;
    return;
  }
  body.innerHTML = list.map(p => `
    <tr>
      <td>${esc(p.patientId)}</td>
      <td>${esc(p.patientName)}</td>
      <td>${esc(p.age)}</td>
      <td>${esc(p.gender)}</td>
      <td>${esc(p.admissionDate)}</td>
      <td>${esc(p.ailment)}</td>
      <td>${esc(p.assignedDoctor)}</td>
      <td class="text-end text-nowrap">
        <button class="btn btn-sm btn-outline-secondary me-1" data-action="edit" data-id="${p.patientId}">Edit</button>
        <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${p.patientId}"
                data-name="${esc(p.patientName)}">Delete</button>
      </td>
    </tr>`).join('');
}

async function loadSummary() {
  try {
    const counts = await request(`${API}/reports/doctor-count`);
    const box = document.getElementById('doctorSummary');
    const entries = Object.entries(counts);
    const total = entries.reduce((s, e) => s + e[1], 0);
    document.getElementById('totalCount').textContent = total + ' in total';
    box.innerHTML = entries.length
      ? entries.map(([d, c]) =>
          `<button type="button" class="doctor-chip" data-doctor="${esc(d)}">${esc(d)}<strong>${c}</strong></button>`).join('')
      : '<span class="text-muted small">No doctor assignments yet.</span>';
  } catch (e) { showAlert(e.message, 'danger'); }
}

async function loadAll() {
  try {
    const list = await request(API);
    renderTable(list, 'All patients');
    loadSummary();
  } catch (e) { showAlert(e.message, 'danger'); }
}

// ---------- reports ----------
document.getElementById('btnShowAll').addEventListener('click', loadAll);

document.getElementById('formDates').addEventListener('submit', async e => {
  e.preventDefault();
  const s = document.getElementById('startDate').value;
  const en = document.getElementById('endDate').value;
  if (!s || !en) return showAlert('Choose both a start and an end date.', 'warning');
  if (s > en) return showAlert('The start date must not be after the end date.', 'warning');
  try {
    const list = await request(`${API}/reports/admissions?start=${s}&end=${en}`);
    renderTable(list, `Admitted from ${s} to ${en}`);
  } catch (err) { showAlert(err.message, 'danger'); }
});

document.getElementById('formAilment').addEventListener('submit', async e => {
  e.preventDefault();
  const a = document.getElementById('ailmentSearch').value.trim();
  if (!a) return showAlert('Enter an ailment keyword.', 'warning');
  try {
    const list = await request(`${API}/reports/ailment?ailment=${encodeURIComponent(a)}`);
    renderTable(list, `Ailment contains "${a}"`);
  } catch (err) { showAlert(err.message, 'danger'); }
});

async function reportByDoctor(d) {
  try {
    const list = await request(`${API}/reports/doctor?doctor=${encodeURIComponent(d)}`);
    renderTable(list, `Patients of ${d}`);
  } catch (err) { showAlert(err.message, 'danger'); }
}

document.getElementById('formDoctor').addEventListener('submit', e => {
  e.preventDefault();
  const d = document.getElementById('doctorSearch').value.trim();
  if (!d) return showAlert('Enter a doctor name.', 'warning');
  reportByDoctor(d);
});

document.getElementById('doctorSummary').addEventListener('click', e => {
  const chip = e.target.closest('[data-doctor]');
  if (chip) reportByDoctor(chip.dataset.doctor);
});

// ---------- add / edit ----------
function clearForm() {
  form.reset();
  form.classList.remove('was-validated');
  formError.classList.add('d-none');
  document.getElementById('patientId').value = '';
}

document.getElementById('btnAdd').addEventListener('click', () => {
  clearForm();
  document.getElementById('modalTitle').textContent = 'Add patient';
  document.getElementById('admissionDate').value = new Date().toISOString().slice(0, 10);
  patientModal.show();
});

async function openEdit(id) {
  try {
    const p = await request(`${API}/${id}`);
    clearForm();
    document.getElementById('modalTitle').textContent = 'Edit patient';
    document.getElementById('patientId').value = p.patientId;
    document.getElementById('patientName').value = p.patientName;
    document.getElementById('age').value = p.age;
    document.getElementById('gender').value = p.gender;
    document.getElementById('admissionDate').value = p.admissionDate;
    document.getElementById('ailment').value = p.ailment;
    document.getElementById('assignedDoctor').value = p.assignedDoctor;
    patientModal.show();
  } catch (e) { showAlert(e.message, 'danger'); }
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  const age = Number(document.getElementById('age').value);
  const ageOk = document.getElementById('age').value !== '' && age >= 0 && age <= 120;
  const ailmentOk = document.getElementById('ailment').value.trim() !== '';
  const doctorOk = document.getElementById('assignedDoctor').value.trim() !== '';
  document.getElementById('ailment').setCustomValidity(ailmentOk ? '' : 'required');
  document.getElementById('assignedDoctor').setCustomValidity(doctorOk ? '' : 'required');
  document.getElementById('age').setCustomValidity(ageOk ? '' : 'range');
  form.classList.add('was-validated');
  if (!form.checkValidity()) return;

  const id = document.getElementById('patientId').value;
  const payload = {
    patientName: document.getElementById('patientName').value.trim(),
    age: age,
    gender: document.getElementById('gender').value,
    admissionDate: document.getElementById('admissionDate').value,
    ailment: document.getElementById('ailment').value.trim(),
    assignedDoctor: document.getElementById('assignedDoctor').value.trim()
  };

  const btn = document.getElementById('btnSave');
  btn.disabled = true;
  try {
    await request(id ? `${API}/${id}` : API, {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    patientModal.hide();
    showAlert(id ? 'Patient updated.' : 'Patient added.');
    loadAll();
  } catch (err) {
    formError.textContent = err.message;
    formError.classList.remove('d-none');
  } finally {
    btn.disabled = false;
  }
});

// ---------- table actions / delete ----------
body.addEventListener('click', e => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  if (btn.dataset.action === 'edit') openEdit(btn.dataset.id);
  if (btn.dataset.action === 'delete') {
    deleteId = btn.dataset.id;
    document.getElementById('deleteText').textContent =
      `This permanently removes ${btn.dataset.name} (ID ${deleteId}).`;
    deleteModal.show();
  }
});

document.getElementById('btnConfirmDelete').addEventListener('click', async () => {
  try {
    await request(`${API}/${deleteId}`, { method: 'DELETE' });
    deleteModal.hide();
    showAlert('Patient deleted.');
    loadAll();
  } catch (e) {
    deleteModal.hide();
    showAlert(e.message, 'danger');
  }
});

loadAll();
