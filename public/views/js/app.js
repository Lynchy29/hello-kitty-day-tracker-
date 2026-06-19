const formSection = document.getElementById('formSection');
const overviewSection = document.getElementById('overviewSection');
const settingsSection = document.getElementById('settingsSection');
const historySection = document.getElementById('historySection');

const subtitle = document.getElementById('subtitle');
const btnForm = document.getElementById('btnForm');
const btnOverview = document.getElementById('btnOverview');
const btnSettings = document.getElementById('btnSettings');
const btnHistory = document.getElementById('btnHistory');

const form = document.getElementById('dayForm');
const overview = document.getElementById('overview');
const resetBtn = document.getElementById('resetBtn');

const languageSelect = document.getElementById('languageSelect');
const themeToggle = document.getElementById('themeToggle');
const title = document.getElementById('title');

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(error => {
      console.warn('Service worker kon niet worden geregistreerd:', error);
    });
  });
}

/* inputs */
const date = document.getElementById('date');
const mood = document.getElementById('mood');
const activity = document.getElementById('activity');
const note = document.getElementById('note');
const score = document.getElementById('score');

let days = JSON.parse(localStorage.getItem('days')) || [];

/* 🔤 UI teksten */
const uiText = {
  nl: { delete: "Verwijder" },
  en: { delete: "Delete" },
  jp: { delete: "削除" }
};

/* navigatie */
function showSection(section) {
  formSection.hidden = true;
  overviewSection.hidden = true;
  settingsSection.hidden = true;
  historySection.hidden = true;

  section.hidden = false;
}

/* buttons */
btnForm.addEventListener('click', () => showSection(formSection));

btnOverview.addEventListener('click', () => {
  showSection(overviewSection);
  renderOverview();
});

btnSettings.addEventListener('click', () => showSection(settingsSection));

btnHistory.addEventListener('click', () => {
  showSection(historySection);
});

/* opslaan */
form.addEventListener('submit', e => {
  e.preventDefault();

  const day = {
    date: date.value,
    mood: mood.value,
    activity: activity.value,
    note: note.value,
    score: score.value
  };

  days.push(day);
  localStorage.setItem('days', JSON.stringify(days));
  form.reset();

  alert('Dag opgeslagen!');
});

/* OVERVIEW */
function renderOverview() {
  overview.innerHTML = '';

  const lang = languageSelect.value;

  days.forEach((d, index) => {
    overview.innerHTML += `
      <div class="day-card">
        <p>
          📅 ${d.date}<br>
          😊 ${d.mood}<br>
          🎯 ${d.activity}<br>
          ⭐ ${d.score}
        </p>

        <button onclick="deleteDay(${index})">
          ${uiText[lang].delete}
        </button>
      </div>
    `;
  });
}

/* delete 1 item */
function deleteDay(index) {
  days.splice(index, 1);
  localStorage.setItem('days', JSON.stringify(days));
  renderOverview();
}

/* reset alles */
resetBtn.addEventListener('click', () => {
  localStorage.clear();
  days = [];
  overview.innerHTML = '';
});

/* dark mode */
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');

  localStorage.setItem(
    'theme',
    document.body.classList.contains('dark') ? 'dark' : 'light'
  );
});

/* taal change */
languageSelect.addEventListener('change', () => {
  localStorage.setItem('language', languageSelect.value);
  applyLanguage(languageSelect.value);
});

/* 🌍 LANGUAGE SYSTEM */
function applyLanguage(lang) {

  const historyText = {
    nl: `
      <h2>📖 Geschiedenis van Hello Kitty</h2>
      <p>Hello Kitty is in 1974 gemaakt door Sanrio en ontworpen door Yuko Shimizu.</p>
      <p>Ze werd wereldwijd populair via schoolspullen, kleding en accessoires.</p>
      <p>Volgens Sanrio komt ze uit Londen en heet ze Kitty White.</p>
      <p>Ze is een icoon van kawaii-cultuur.</p>
    `,
    en: `
      <h2>📖 History of Hello Kitty</h2>
      <p>Hello Kitty was created in 1974 by Sanrio and designed by Yuko Shimizu.</p>
      <p>She became globally popular through school supplies, fashion and accessories.</p>
      <p>According to Sanrio, she comes from London and her real name is Kitty White.</p>
      <p>She is an icon of kawaii culture.</p>
    `,
    jp: `
      <h2>📖 ハローキティの歴史</h2>
      <p>ハローキティは1974年にサンリオによって作られました。</p>
      <p>世界中で文房具やファッションで人気になりました。</p>
      <p>ロンドン出身で、本名はキティ・ホワイトです。</p>
      <p>かわいい文化の象徴です。</p>
    `
  };

  if (lang === 'en') {

    title.innerText = 'Hello Kitty';
    subtitle.innerText = '♡ day tracker ♡';

    btnForm.innerText = 'New day';
    btnOverview.innerText = 'Overview';
    btnSettings.innerText = 'Settings';
    btnHistory.innerText = 'History';

    document.getElementById('formTitle').innerText = 'New day';
    document.getElementById('lblDate').innerText = 'Date';
    document.getElementById('lblMood').innerText = 'Mood';
    document.getElementById('lblActivity').innerText = 'Activity';
    document.getElementById('lblNote').innerText = 'Note';
    document.getElementById('lblScore').innerText = 'Score (1–5)';
    document.getElementById('btnSave').innerText = 'Save';

    document.getElementById('overviewTitle').innerText = 'Overview';
    document.getElementById('resetBtn').innerText = 'Reset all';

    document.getElementById('settingsTitle').innerText = 'Settings';
    document.getElementById('lblLanguage').innerText = '🌍 Language';
    document.getElementById('lblTheme').innerText = '🌙 Theme';
    document.getElementById('themeToggle').innerText = 'Dark / Light';

    historySection.innerHTML = historyText.en;
  }

  else if (lang === 'jp') {

    title.innerText = 'ハローキティ';
    subtitle.innerText = '♡ デイトラッカー ♡';

    btnForm.innerText = '新しい日';
    btnOverview.innerText = '概要';
    btnSettings.innerText = '設定';
    btnHistory.innerText = '歴史';

    document.getElementById('formTitle').innerText = '新しい日';
    document.getElementById('lblDate').innerText = '日付';
    document.getElementById('lblMood').innerText = '気分';
    document.getElementById('lblActivity').innerText = '活動';
    document.getElementById('lblNote').innerText = 'メモ';
    document.getElementById('lblScore').innerText = 'スコア (1–5)';
    document.getElementById('btnSave').innerText = '保存';

    document.getElementById('overviewTitle').innerText = '概要';
    document.getElementById('resetBtn').innerText = 'すべてリセット';

    document.getElementById('settingsTitle').innerText = '設定';
    document.getElementById('lblLanguage').innerText = '🌍 言語';
    document.getElementById('lblTheme').innerText = '🌙 テーマ';
    document.getElementById('themeToggle').innerText = 'ダーク / ライト';

    historySection.innerHTML = historyText.jp;
  }

  else {

    title.innerText = '𝓗𝓮𝓵𝓵𝓸 𝓚𝓲𝓽𝓽𝔂';
    subtitle.innerText = '♡ day tracker ♡';

    btnForm.innerText = 'Nieuwe dag';
    btnOverview.innerText = 'Overzicht';
    btnSettings.innerText = 'Instellingen';
    btnHistory.innerText = 'Geschiedenis';

    document.getElementById('formTitle').innerText = 'Nieuwe dag';
    document.getElementById('lblDate').innerText = 'Datum';
    document.getElementById('lblMood').innerText = 'Mood';
    document.getElementById('lblActivity').innerText = 'Activiteit';
    document.getElementById('lblNote').innerText = 'Notitie';
    document.getElementById('lblScore').innerText = 'Score (1–5)';
    document.getElementById('btnSave').innerText = 'Opslaan';

    document.getElementById('overviewTitle').innerText = 'Overzicht';
    document.getElementById('resetBtn').innerText = 'Reset alles';

    document.getElementById('settingsTitle').innerText = '⚙️ Instellingen';
    document.getElementById('lblLanguage').innerText = '🌍 Taal';
    document.getElementById('lblTheme').innerText = '🌙 Thema';
    document.getElementById('themeToggle').innerText = 'Dark / Light';

    historySection.innerHTML = historyText.nl;
  }

  /* 🔥 BELANGRIJK: overview opnieuw renderen zodat delete knop vertaalt */
  renderOverview();
}
