// Base API Endpoint
const API_URL = '/api/patients';

document.addEventListener('DOMContentLoaded', () => {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
  loadPatients();
  setupEventListeners();
  setupAiInsights();
});

// Load patient records from Express + SQLite API
async function loadPatients() {
  const searchVal = document.getElementById('search-patients').value;
  const specFilter = document.getElementById('filter-specialty').value;
  
  // Construct query URL
  let queryUrl = API_URL;
  const params = [];
  if (searchVal) params.push(`search=${encodeURIComponent(searchVal)}`);
  if (specFilter) params.push(`specialty=${encodeURIComponent(specFilter)}`);
  if (params.length > 0) {
    queryUrl += `?${params.join('&')}`;
  }

  try {
    const response = await fetch(queryUrl);
    if (!response.ok) throw new Error('Error al consultar datos del servidor');
    
    const patients = await response.json();
    renderPatientsTable(patients);
    updateStats(patients);
  } catch (error) {
    console.error('API GET error:', error);
    alert('No se pudo conectar con el servidor de la base de datos local. Asegúrate de iniciar el servidor Node.js (server.js) primero.');
  }
}

// Render records inside table body
function renderPatientsTable(patients) {
  const tableBody = document.getElementById('patients-table-body');
  if (!tableBody) return;
  tableBody.innerHTML = '';

  if (patients.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 40px;">
          <i data-lucide="info" style="margin: 0 auto 10px auto; width: 32px; height: 32px; display: block;"></i>
          No hay registros de pacientes disponibles.
        </td>
      </tr>
    `;
    if (typeof lucide !== 'undefined') lucide.createIcons();
    return;
  }

  patients.forEach(patient => {
    const formattedDate = new Date(patient.registrationDate).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>
        <strong>${escapeHTML(patient.fullName)}</strong>
        <span class="sub">${escapeHTML(patient.email)}</span>
      </td>
      <td>
        <span>+57 ${escapeHTML(patient.phone)}</span>
      </td>
      <td>
        <span class="tag-specialty">${escapeHTML(patient.specialty)}</span>
      </td>
      <td>
        <span class="tag-eps">${escapeHTML(patient.eps)}</span>
      </td>
      <td>
        <div style="max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHTML(patient.consultationReason)}">
          ${escapeHTML(patient.consultationReason)}
        </div>
      </td>
      <td>
        <span class="sub">${formattedDate}</span>
      </td>
      <td>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-secondary btn-edit" data-id="${patient.id}" style="padding: 6px 12px; font-size: 0.85rem;" title="Editar Paciente">
            <i data-lucide="edit-3"></i>
          </button>
          <button class="btn btn-outline btn-delete" data-id="${patient.id}" style="padding: 6px 12px; font-size: 0.85rem; border-color: rgba(239, 68, 68, 0.4); color: var(--color-danger);" title="Eliminar Registro">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </td>
    `;
    tableBody.appendChild(row);
  });

  // Bind Actions for dynamic rows
  bindRowActions(patients);

  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
}

// Update admin statistics cards
function updateStats(patients) {
  const totalEl = document.getElementById('stat-total');
  const epsEl = document.getElementById('stat-eps');
  
  if (totalEl) totalEl.textContent = patients.length;
  
  if (epsEl) {
    const uniqueEPS = new Set(patients.map(p => p.eps).filter(eps => eps !== 'Particular (Sin EPS)'));
    epsEl.textContent = uniqueEPS.size;
  }
}

// Bind clicks for edit/delete buttons
function bindRowActions(patients) {
  const editButtons = document.querySelectorAll('.btn-edit');
  const deleteButtons = document.querySelectorAll('.btn-delete');

  editButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = btn.getAttribute('data-id');
      const patient = patients.find(p => p.id === id);
      if (patient) openModal(patient);
    });
  });

  deleteButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = btn.getAttribute('data-id');
      const patient = patients.find(p => p.id === id);
      if (patient) deletePatientRecord(patient);
    });
  });
}

// Delete Patient Record via DELETE API Request
async function deletePatientRecord(patient) {
  const confirmDelete = confirm(`¿Estás seguro de que deseas eliminar permanentemente el registro de "${patient.fullName}" de la base de datos SQLite?`);
  if (!confirmDelete) return;

  try {
    const response = await fetch(`${API_URL}/${patient.id}`, {
      method: 'DELETE'
    });

    if (!response.ok) throw new Error('Error al intentar eliminar el registro');

    loadPatients(); // Reload list
  } catch (error) {
    console.error('API DELETE error:', error);
    alert('Error al intentar eliminar el registro.');
  }
}

// Save/Submit Patient Form (Create or Update)
async function savePatient(e) {
  e.preventDefault();
  if (!validateForm()) return;

  const id = document.getElementById('patient-id').value;
  const patientData = {
    fullName: document.getElementById('modal-fullName').value.trim(),
    email: document.getElementById('modal-email').value.trim(),
    phone: document.getElementById('modal-phone').value.trim(),
    specialty: document.getElementById('modal-specialty').value,
    eps: document.getElementById('modal-eps').value,
    consultationReason: document.getElementById('modal-consultationReason').value.trim()
  };

  const isEdit = id !== '';
  const requestUrl = isEdit ? `${API_URL}/${id}` : API_URL;
  const requestMethod = isEdit ? 'PUT' : 'POST';

  try {
    const response = await fetch(requestUrl, {
      method: requestMethod,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(patientData)
    });

    if (!response.ok) {
      const resErr = await response.json();
      throw new Error(resErr.error || 'Error al guardar el registro en SQLite');
    }

    closeModal();
    loadPatients(); // Reload list
  } catch (error) {
    console.error('API SAVE error:', error);
    alert('Error al intentar guardar el registro: ' + error.message);
  }
}

// Modal Controllers
function openModal(patient = null) {
  const modal = document.getElementById('patient-modal');
  const modalTitle = document.getElementById('modal-title');
  const form = document.getElementById('modal-patient-form');
  
  if (!modal) return;
  form.reset();
  
  // Clear error messages
  const errorWrappers = form.querySelectorAll('.input-wrapper');
  errorWrappers.forEach(el => el.classList.remove('error'));
  const errorSpans = form.querySelectorAll('.error-message');
  errorSpans.forEach(span => span.style.display = 'none');

  if (patient) {
    // Edit Mode
    modalTitle.innerHTML = `<i data-lucide="edit-3"></i> Editar Datos de Paciente`;
    document.getElementById('patient-id').value = patient.id;
    document.getElementById('modal-fullName').value = patient.fullName;
    document.getElementById('modal-email').value = patient.email;
    document.getElementById('modal-phone').value = patient.phone;
    document.getElementById('modal-specialty').value = patient.specialty;
    document.getElementById('modal-eps').value = patient.eps;
    document.getElementById('modal-consultationReason').value = patient.consultationReason;
  } else {
    // Create Mode
    modalTitle.innerHTML = `<i data-lucide="user-plus"></i> Registrar Nuevo Paciente`;
    document.getElementById('patient-id').value = '';
  }

  if (typeof lucide !== 'undefined') lucide.createIcons();
  modal.classList.add('show');
}

function closeModal() {
  const modal = document.getElementById('patient-modal');
  if (modal) modal.classList.remove('show');
}

// Client-side validations
function validateForm() {
  let isValid = true;

  const fields = [
    { id: 'modal-fullName', validate: val => val.trim().length >= 3 },
    { id: 'modal-email', validate: val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) },
    { id: 'modal-phone', validate: val => /^[3][0-9]{9}$/.test(val) }, // 10 digits starting with 3
    { id: 'modal-specialty', validate: val => val !== '' },
    { id: 'modal-eps', validate: val => val !== '' },
    { id: 'modal-consultationReason', validate: val => val.trim().length >= 10 }
  ];

  fields.forEach(field => {
    const input = document.getElementById(field.id);
    const errorSpan = document.getElementById(`error-${field.id}`);
    const inputWrapper = input.parentElement;

    if (!input || !errorSpan) return;

    if (!field.validate(input.value)) {
      inputWrapper.classList.add('error');
      errorSpan.style.display = 'block';
      isValid = false;
    } else {
      inputWrapper.classList.remove('error');
      errorSpan.style.display = 'none';
    }
  });

  return isValid;
}

// Event Listeners binding
function setupEventListeners() {
  const searchInput = document.getElementById('search-patients');
  const specialtySelect = document.getElementById('filter-specialty');
  const addBtn = document.getElementById('add-patient-btn');
  const closeModalBtn = document.getElementById('close-modal');
  const cancelModalBtn = document.getElementById('cancel-modal-btn');
  const modal = document.getElementById('patient-modal');
  const form = document.getElementById('modal-patient-form');

  if (searchInput) {
    searchInput.addEventListener('input', debounce(() => loadPatients(), 300));
  }

  if (specialtySelect) {
    specialtySelect.addEventListener('change', () => loadPatients());
  }

  if (addBtn) {
    addBtn.addEventListener('click', () => openModal());
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => closeModal());
  }

  if (cancelModalBtn) {
    cancelModalBtn.addEventListener('click', () => closeModal());
  }

  if (modal) {
    window.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  if (form) {
    form.addEventListener('submit', savePatient);
  }
}

// AI Insights Engine Setup
function setupAiInsights() {
  const form = document.getElementById('ai-insights-form');
  const input = document.getElementById('ai-insights-input');
  const loading = document.getElementById('ai-insights-loading');
  const resultDiv = document.getElementById('ai-insights-result');
  const textContainer = document.getElementById('ai-insights-text');
  const strategyBtns = document.querySelectorAll('.strategy-btn');

  if (!form) return;

  let activeStrategy = 'VIP';

  // Toggle active strategy tab
  strategyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      strategyBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeStrategy = btn.getAttribute('data-strategy');
      
      // Auto run analysis if input has content
      if (input.value.trim()) {
        runAnalysis(input.value.trim(), activeStrategy);
      }
    });
  });

  const runAnalysis = async (promptText, mode) => {
    loading.classList.remove('hide');
    resultDiv.classList.add('hide');

    try {
      const response = await fetch('/api/leads/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prompt: promptText, mode: mode })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Error al analizar el lead');
      }

      const data = await response.json();
      textContainer.textContent = `"${data.analysis}"`;
      resultDiv.classList.remove('hide');
    } catch (error) {
      console.error('Insights Engine Error:', error);
      textContainer.textContent = `Error: ${error.message}`;
      resultDiv.classList.remove('hide');
    } finally {
      loading.classList.add('hide');
    }
  };

  // Form submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    runAnalysis(input.value.trim(), activeStrategy);
  });
}

// Debounce helper to avoid flooding API requests on keystroke
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Utility to escape HTML and prevent XSS
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
