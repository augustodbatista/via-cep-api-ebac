const STORAGE_KEY = 'cadastroFormData';

const form = document.querySelector('#registration-form');
const feedback = document.querySelector('#feedback');
const clearButton = document.querySelector('#limpar-storage');
const cepInput = document.querySelector('#cep');

const addressMap = {
  logradouro: document.querySelector('#logradouro'),
  bairro: document.querySelector('#bairro'),
  localidade: document.querySelector('#cidade'),
  uf: document.querySelector('#estado'),
};

function showMessage(message, type = 'info') {
  feedback.textContent = message;
  feedback.dataset.type = type;
}

function clearMessage() {
  feedback.textContent = '';
  delete feedback.dataset.type;
}

function serializeForm(formElement) {
  const data = {};
  const inputs = formElement.querySelectorAll('input');
  inputs.forEach((input) => {
    data[input.name] = input.value;
  });
  return data;
}

function populateForm(data) {
  Object.entries(data).forEach(([name, value]) => {
    const input = form.elements.namedItem(name);
    if (input instanceof HTMLInputElement) {
      input.value = value;
    }
  });
}

function saveToStorage() {
  const data = serializeForm(form);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Erro ao salvar no Local Storage:', error);
    showMessage('Não foi possível salvar os dados localmente.', 'error');
  }
}

function restoreFromStorage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      populateForm(JSON.parse(stored));
    }
  } catch (error) {
    console.error('Erro ao recuperar dados do Local Storage:', error);
  }
}

async function fetchAddress(cep) {
  if (!cep) {
    return;
  }

  const sanitizedCep = cep.replace(/\D/g, '');
  if (sanitizedCep.length !== 8) {
    showMessage('Informe um CEP válido com 8 dígitos.', 'warning');
    return;
  }

  showMessage('Buscando endereço...', 'info');

  try {
    const response = await fetch(`https://viacep.com.br/ws/${sanitizedCep}/json/`);
    if (!response.ok) {
      throw new Error('Falha na consulta do CEP');
    }

    const data = await response.json();
    if (data.erro) {
      showMessage('CEP não encontrado.', 'warning');
      return;
    }

    addressMap.logradouro.value = data.logradouro ?? '';
    addressMap.bairro.value = data.bairro ?? '';
    addressMap.localidade.value = data.localidade ?? '';
    addressMap.uf.value = data.uf ?? '';
    showMessage('Endereço preenchido automaticamente!', 'success');
    saveToStorage();
  } catch (error) {
    console.error('Erro ao buscar CEP:', error);
    showMessage('Não foi possível buscar o CEP. Tente novamente mais tarde.', 'error');
  }
}

function handleFormInput(event) {
  if (event.target instanceof HTMLInputElement) {
    clearMessage();
    saveToStorage();
    if (event.target === cepInput && event.target.value.length >= 8) {
      fetchAddress(event.target.value);
    }
  }
}

function handleFormSubmit(event) {
  event.preventDefault();
  saveToStorage();
  showMessage('Dados salvos com sucesso!', 'success');
}

function handleClearStorage() {
  localStorage.removeItem(STORAGE_KEY);
  form.reset();
  clearMessage();
}

function init() {
  restoreFromStorage();
  form.addEventListener('input', handleFormInput);
  form.addEventListener('submit', handleFormSubmit);
  clearButton.addEventListener('click', handleClearStorage);
  cepInput.addEventListener('blur', (event) => fetchAddress(event.target.value));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
