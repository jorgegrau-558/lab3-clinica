// Base API Endpoint
const API_URL = '/api/patients';

// Initialize Lucide Icons & Event Listeners
document.addEventListener('DOMContentLoaded', () => {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
  setupEventListeners();
  setupPromptListeners();
});

// Setup Event Listeners
function setupEventListeners() {
  const form = document.getElementById('patient-registration-form');
  const successResetBtn = document.getElementById('success-reset-btn');

  // Form submission
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (validateForm()) {
        const formData = new FormData(form);
        const patientData = {
          fullName: formData.get('fullName').trim(),
          email: formData.get('email').trim(),
          phone: formData.get('phone').trim(),
          specialty: formData.get('specialty'),
          eps: formData.get('eps'),
          consultationReason: formData.get('consultationReason').trim()
        };

        try {
          const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(patientData)
          });

          if (!response.ok) {
            const errRes = await response.json();
            throw new Error(errRes.error || 'Error al guardar el registro en SQLite');
          }

          const resData = await response.json();
          const registeredPatient = resData.patient;

          // Show Success card
          document.getElementById('success-patient-name').textContent = registeredPatient.fullName;
          document.getElementById('success-specialty').textContent = registeredPatient.specialty;
          document.getElementById('success-eps').textContent = registeredPatient.eps;
          document.getElementById('success-patient-phone').textContent = `+57 ${registeredPatient.phone}`;

          form.classList.add('hide');
          document.getElementById('form-success-card').classList.remove('hide');
        } catch (error) {
          console.error('API POST error:', error);
          alert('Hubo un error al conectar con el servidor de la clínica: ' + error.message);
        }
      }
    });
  }

  // Reset form after successful registration
  if (successResetBtn && form) {
    successResetBtn.addEventListener('click', () => {
      form.reset();
      // Remove visual error classes
      const inputs = form.querySelectorAll('.input-wrapper');
      inputs.forEach(el => el.classList.remove('error'));
      
      document.getElementById('form-success-card').classList.add('hide');
      form.classList.remove('hide');
    });
  }

  // Smooth scroll links behavior
  const scrollLinks = document.querySelectorAll('.scroll-to');
  scrollLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

// Form validation logic
function validateForm() {
  let isValid = true;

  const fields = [
    { id: 'fullName', validate: val => val.trim().length >= 3 },
    { id: 'email', validate: val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) },
    { id: 'phone', validate: val => /^[3][0-9]{9}$/.test(val) }, // 10 digits starting with 3
    { id: 'specialty', validate: val => val !== '' && val !== null },
    { id: 'eps', validate: val => val !== '' && val !== null },
    { id: 'consultationReason', validate: val => val.trim().length >= 10 }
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

  // Terms and conditions checkbox
  const termsCheckbox = document.getElementById('terms');
  const termsError = document.getElementById('error-terms');
  if (termsCheckbox && termsError) {
    if (!termsCheckbox.checked) {
      termsError.style.display = 'block';
      isValid = false;
    } else {
      termsError.style.display = 'none';
    }
  }

  return isValid;
}

// Intelligent Query Prompt Event Listeners
function setupPromptListeners() {
  const promptForm = document.getElementById('intelligent-prompt-form');
  const promptInput = document.getElementById('prompt-input');
  const promptLoading = document.getElementById('prompt-loading');
  const promptOutputBox = document.getElementById('prompt-output-box');
  const promptAiAnswer = document.getElementById('prompt-ai-answer');
  const promptResultsWrapper = document.getElementById('prompt-results-wrapper');
  const promptResultsTbody = document.getElementById('prompt-results-tbody');
  const suggestionTags = document.querySelectorAll('.suggestion-tag');

  if (!promptForm) return;

  // Handler for executing query
  const executeQuery = async (queryText) => {
    if (!queryText.trim()) return;
    
    // UI states: Show loader, hide old answers
    promptLoading.classList.remove('hide');
    promptOutputBox.classList.add('hide');
    promptResultsWrapper.classList.add('hide');

    try {
      const response = await fetch(`${API_URL}/query?q=${encodeURIComponent(queryText)}`);
      if (!response.ok) throw new Error('Error en el servidor al procesar la consulta inteligente');

      const data = await response.json();
      
      // Update Conversational Answer
      promptAiAnswer.innerHTML = formatMarkdownBold(escapeHTML(data.answer));

      // Populate Mini Table
      if (data.results && data.results.length > 0) {
        promptResultsTbody.innerHTML = '';
        data.results.forEach(patient => {
          const row = document.createElement('tr');
          row.innerHTML = `
            <td>
              <strong>${escapeHTML(patient.fullName)}</strong>
              <span class="sub">${escapeHTML(patient.email)}</span>
            </td>
            <td><span class="tag-specialty">${escapeHTML(patient.specialty)}</span></td>
            <td><span class="tag-eps">${escapeHTML(patient.eps)}</span></td>
            <td>
              <div style="max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHTML(patient.consultationReason)}">
                ${escapeHTML(patient.consultationReason)}
              </div>
            </td>
          `;
          promptResultsTbody.appendChild(row);
        });
        promptResultsWrapper.classList.remove('hide');
      } else {
        promptResultsWrapper.classList.add('hide');
      }

      // Show output box
      promptOutputBox.classList.remove('hide');
    } catch (error) {
      console.error('Prompt query error:', error);
      alert('Error al realizar la consulta inteligente. Verifica que el servidor Express esté corriendo.');
    } finally {
      promptLoading.classList.add('hide');
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }
  };

  // Form submit event
  promptForm.addEventListener('submit', (e) => {
    e.preventDefault();
    executeQuery(promptInput.value);
  });

  // Click suggestions tags event
  suggestionTags.forEach(tag => {
    tag.addEventListener('click', () => {
      const query = tag.getAttribute('data-query');
      promptInput.value = query;
      executeQuery(query);
    });
  });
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

// Simple parser to format **text** as <strong>text</strong> for the AI bubble
function formatMarkdownBold(str) {
  return str.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
}
