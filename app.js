/* =========================================================
   1. INSTELLINGEN EN APP-STATUS
   Alle veranderlijke gegevens staan in `state`, zodat functies
   niet overal losse globale variabelen hoeven te gebruiken.
   ========================================================= */

const STORAGE_KEYS = {
  entries: 'kittyHealthEntries',
  language: 'kittyHealthLanguage',
  theme: 'kittyHealthTheme'
};

const CATEGORY_KEYS = ['sleep', 'movement', 'water', 'food', 'mood'];
const UNIT_KEYS = ['minutes', 'hours', 'kcal', 'milliliters', 'count', 'score'];

const state = {
  entries: readEntries(),
  language: localStorage.getItem(STORAGE_KEYS.language) || 'nl',
  translations: {},
  deferredInstallPrompt: null
};

const elements = {
  navigation: document.querySelector('.main-nav'),
  viewPanels: document.querySelectorAll('[data-view-panel]'),
  healthForm: document.querySelector('#healthForm'),
  dateInput: document.querySelector('#entryDate'),
  categoryInput: document.querySelector('#entryCategory'),
  unitInput: document.querySelector('#entryUnit'),
  entriesList: document.querySelector('#entriesList'),
  periodFilter: document.querySelector('#periodFilter'),
  referenceDate: document.querySelector('#referenceDate'),
  resultCount: document.querySelector('#resultCount'),
  languageSelect: document.querySelector('#languageSelect'),
  themeButton: document.querySelector('#themeButton'),
  clearButton: document.querySelector('#clearButton'),
  installButton: document.querySelector('#installButton'),
  connectionStatus: document.querySelector('#connectionStatus'),
  totalEntries: document.querySelector('#totalEntries'),
  weekEntries: document.querySelector('#weekEntries'),
  averageValue: document.querySelector('#averageValue'),
  categoryChart: document.querySelector('#categoryChart'),
  toast: document.querySelector('#toast')
};

document.addEventListener('DOMContentLoaded', initialiseApp);

/* Startwaarden, events en vertalingen worden één keer bij het laden ingesteld. */
async function initialiseApp() {
  const today = getDateString(new Date());
  elements.dateInput.value = today;
  elements.referenceDate.value = today;
  elements.languageSelect.value = state.language;

  restoreTheme();
  bindEventListeners();
  await changeLanguage(state.language);
  renderApp();
  updateConnectionStatus();
  registerServiceWorker();
}

/* =========================================================
   2. LOCALSTORAGE
   JSON.stringify slaat arrays op als tekst; JSON.parse maakt
   daar bij het openen van de app weer JavaScript-objecten van.
   ========================================================= */

function readEntries() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.entries)) || [];
  } catch (error) {
    console.warn('Opgeslagen gegevens konden niet worden gelezen.', error);
    return [];
  }
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEYS.entries, JSON.stringify(state.entries));
}

/* =========================================================
   3. EVENTS EN NAVIGATIE
   Eén centrale functie koppelt alle gebruikersacties aan functies.
   ========================================================= */

function bindEventListeners() {
  elements.navigation.addEventListener('click', event => {
    const button = event.target.closest('[data-view]');
    if (button) showView(button.dataset.view);
  });

  elements.healthForm.addEventListener('submit', addEntry);
  elements.periodFilter.addEventListener('change', renderEntries);
  elements.referenceDate.addEventListener('change', renderEntries);
  elements.entriesList.addEventListener('click', handleEntryAction);

  elements.languageSelect.addEventListener('change', event => {
    changeLanguage(event.target.value);
  });

  elements.themeButton.addEventListener('click', toggleTheme);
  elements.clearButton.addEventListener('click', clearAllEntries);
  elements.installButton.addEventListener('click', installApp);

  window.addEventListener('online', updateConnectionStatus);
  window.addEventListener('offline', updateConnectionStatus);

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    state.deferredInstallPrompt = event;
    elements.installButton.hidden = false;
  });

  window.addEventListener('appinstalled', () => {
    state.deferredInstallPrompt = null;
    elements.installButton.hidden = true;
  });
}

function showView(viewName) {
  elements.viewPanels.forEach(panel => {
    panel.hidden = panel.dataset.viewPanel !== viewName;
  });

  document.querySelectorAll('.nav-button').forEach(button => {
    const isActive = button.dataset.view === viewName;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-selected', String(isActive));
  });

  if (viewName === 'overview') renderEntries();
  if (viewName === 'dashboard') renderDashboard();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* =========================================================
   4. CREATE EN DELETE
   Elke invoer krijgt een uniek id. Daardoor kan precies één item
   uit de array en uit LocalStorage worden verwijderd.
   ========================================================= */

function addEntry(event) {
  event.preventDefault();

  const formData = new FormData(elements.healthForm);
  const entry = {
    id: crypto.randomUUID?.() || String(Date.now()),
    date: formData.get('date'),
    category: formData.get('category'),
    description: formData.get('description').trim(),
    value: Number(formData.get('value')),
    unit: formData.get('unit'),
    createdAt: new Date().toISOString()
  };

  state.entries.unshift(entry);
  saveEntries();

  elements.healthForm.reset();
  elements.dateInput.value = getDateString(new Date());
  fillTranslatedSelects();
  renderApp();
  showToast(translate('savedMessage'));
  showView('overview');
}

function handleEntryAction(event) {
  const deleteButton = event.target.closest('[data-delete-id]');
  if (!deleteButton) return;

  const shouldDelete = window.confirm(translate('deleteConfirm'));
  if (!shouldDelete) return;

  state.entries = state.entries.filter(entry => entry.id !== deleteButton.dataset.deleteId);
  saveEntries();
  renderApp();
  showToast(translate('deletedMessage'));
}

function clearAllEntries() {
  if (!state.entries.length) return;
  if (!window.confirm(translate('clearConfirm'))) return;

  state.entries = [];
  localStorage.removeItem(STORAGE_KEYS.entries);
  renderApp();
  showToast(translate('clearedMessage'));
}

/* =========================================================
   5. READ, FILTERS EN DATUMBEREKENINGEN
   De peildatum bepaalt welke dag, week of maand zichtbaar is.
   ========================================================= */

function renderApp() {
  renderEntries();
  renderDashboard();
}

function renderEntries() {
  const visibleEntries = getFilteredEntries(
    state.entries,
    elements.periodFilter.value,
    elements.referenceDate.value
  );

  elements.entriesList.replaceChildren();
  elements.resultCount.textContent = translate('resultCount', { count: visibleEntries.length });

  if (!visibleEntries.length) {
    const emptyState = document.createElement('p');
    emptyState.className = 'empty-state';
    emptyState.textContent = translate('noEntries');
    elements.entriesList.append(emptyState);
    return;
  }

  visibleEntries.forEach(entry => {
    elements.entriesList.append(createEntryCard(entry));
  });
}

function getFilteredEntries(entries, period, referenceDate) {
  if (period === 'all' || !referenceDate) return entries;

  const reference = parseDate(referenceDate);
  const start = new Date(reference);
  const end = new Date(reference);

  if (period === 'week') {
    const mondayOffset = (reference.getDay() + 6) % 7;
    start.setDate(reference.getDate() - mondayOffset);
    end.setDate(start.getDate() + 6);
  }

  if (period === 'month') {
    start.setDate(1);
    end.setMonth(reference.getMonth() + 1, 0);
  }

  return entries.filter(entry => {
    const entryDate = parseDate(entry.date);
    return entryDate >= start && entryDate <= end;
  });
}

function createEntryCard(entry) {
  const card = document.createElement('article');
  card.className = 'entry-card';

  const top = document.createElement('div');
  top.className = 'entry-card__top';

  const category = document.createElement('span');
  category.className = 'entry-card__category';
  category.textContent = translate(`categories.${entry.category}`);

  const date = document.createElement('time');
  date.dateTime = entry.date;
  date.textContent = formatDate(entry.date);

  const description = document.createElement('p');
  description.className = 'entry-card__description';
  description.textContent = entry.description;

  const bottom = document.createElement('div');
  bottom.className = 'entry-card__bottom';

  const value = document.createElement('p');
  value.className = 'entry-card__value';
  value.textContent = `${formatNumber(entry.value)} ${translate(`units.${entry.unit}`)}`;

  const deleteButton = document.createElement('button');
  deleteButton.className = 'entry-card__delete';
  deleteButton.type = 'button';
  deleteButton.dataset.deleteId = entry.id;
  deleteButton.textContent = translate('delete');
  deleteButton.setAttribute('aria-label', `${translate('delete')}: ${entry.description}`);

  top.append(category, date);
  bottom.append(value, deleteButton);
  card.append(top, description, bottom);
  return card;
}

/* =========================================================
   6. DASHBOARD EN AGGREGATIE
   reduce telt de categorieën en berekent de gemiddelde invoerwaarde.
   ========================================================= */

function renderDashboard() {
  const today = getDateString(new Date());
  const weekEntries = getFilteredEntries(state.entries, 'week', today);
  const average = state.entries.length
    ? state.entries.reduce((sum, entry) => sum + Number(entry.value), 0) / state.entries.length
    : 0;

  elements.totalEntries.textContent = state.entries.length;
  elements.weekEntries.textContent = weekEntries.length;
  elements.averageValue.textContent = formatNumber(average);

  renderCategoryChart();
}

function renderCategoryChart() {
  const categoryTotals = state.entries.reduce((totals, entry) => {
    totals[entry.category] = (totals[entry.category] || 0) + 1;
    return totals;
  }, {});

  elements.categoryChart.replaceChildren();

  if (!state.entries.length) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'empty-chart';
    emptyMessage.textContent = translate('noChartData');
    elements.categoryChart.append(emptyMessage);
    return;
  }

  const maximum = Math.max(...Object.values(categoryTotals));

  CATEGORY_KEYS.forEach(categoryKey => {
    const count = categoryTotals[categoryKey] || 0;
    const row = document.createElement('div');
    row.className = 'chart-row';

    const label = document.createElement('span');
    label.textContent = translate(`categories.${categoryKey}`);

    const track = document.createElement('div');
    track.className = 'chart-track';
    track.setAttribute('aria-hidden', 'true');

    const bar = document.createElement('div');
    bar.className = 'chart-bar';
    bar.style.width = `${(count / maximum) * 100}%`;

    const amount = document.createElement('strong');
    amount.textContent = count;

    track.append(bar);
    row.append(label, track, amount);
    elements.categoryChart.append(row);
  });
}

/* =========================================================
   7. VERTALINGEN
   De zichtbare teksten komen uit nl.json of en.json, zoals de
   modulewijzer voorschrijft. Puntnotatie leest geneste waarden.
   ========================================================= */

async function changeLanguage(language) {
  try {
    const response = await fetch(`./languages/${language}.json`);
    if (!response.ok) throw new Error(`Taalbestand gaf status ${response.status}.`);

    state.language = language;
    state.translations = await response.json();
    localStorage.setItem(STORAGE_KEYS.language, language);
    document.documentElement.lang = language;
    elements.languageSelect.value = language;

    applyTranslations();
    fillTranslatedSelects();
    renderApp();
    updateConnectionStatus();
  } catch (error) {
    console.error('Vertalingen konden niet worden geladen.', error);
  }
}

function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const translatedText = translate(element.dataset.i18n);
    if (translatedText) element.textContent = translatedText;
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
    element.placeholder = translate(element.dataset.i18nPlaceholder);
  });
}

function fillTranslatedSelects() {
  fillSelect(elements.categoryInput, CATEGORY_KEYS, 'categories');
  fillSelect(elements.unitInput, UNIT_KEYS, 'units');
}

function fillSelect(select, keys, translationGroup) {
  const previousValue = select.value;
  select.replaceChildren();

  keys.forEach(key => {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = translate(`${translationGroup}.${key}`);
    select.append(option);
  });

  if (keys.includes(previousValue)) select.value = previousValue;
}

function translate(key, variables = {}) {
  const value = key.split('.').reduce((current, part) => current?.[part], state.translations);
  if (typeof value !== 'string') return key;

  return Object.entries(variables).reduce(
    (text, [name, replacement]) => text.replace(`{${name}}`, replacement),
    value
  );
}

/* =========================================================
   8. THEMA, PWA EN HULPFUNCTIES
   Deze functies regelen presentatie en browserfuncties, niet de data.
   ========================================================= */

function restoreTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.body.classList.toggle('dark-theme', savedTheme === 'dark' || (!savedTheme && prefersDark));
}

function toggleTheme() {
  document.body.classList.toggle('dark-theme');
  localStorage.setItem(
    STORAGE_KEYS.theme,
    document.body.classList.contains('dark-theme') ? 'dark' : 'light'
  );
}

function updateConnectionStatus() {
  const isOnline = navigator.onLine;
  elements.connectionStatus.textContent = translate(isOnline ? 'online' : 'offline');
  elements.connectionStatus.classList.toggle('is-offline', !isOnline);
}

async function installApp() {
  if (!state.deferredInstallPrompt) return;

  state.deferredInstallPrompt.prompt();
  await state.deferredInstallPrompt.userChoice;
  state.deferredInstallPrompt = null;
  elements.installButton.hidden = true;
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;

  const register = () => {
    navigator.serviceWorker.register('./service-worker.js').catch(error => {
      console.error('Service worker registreren is mislukt.', error);
    });
  };

  /* Bij een langzame taal-fetch kan `load` al voorbij zijn; registreer dan direct. */
  if (document.readyState === 'complete') {
    register();
  } else {
    window.addEventListener('load', register, { once: true });
  }
}

function parseDate(dateString) {
  return new Date(`${dateString}T12:00:00`);
}

function getDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat(state.language, {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(parseDate(dateString));
}

function formatNumber(number) {
  return new Intl.NumberFormat(state.language, {
    maximumFractionDigits: 1
  }).format(number);
}

let toastTimer;

function showToast(message) {
  window.clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.hidden = false;

  toastTimer = window.setTimeout(() => {
    elements.toast.hidden = true;
  }, 2800);
}
