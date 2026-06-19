const formSection = document.getElementById('formSection');
const overviewSection = document.getElementById('overviewSection');
const overview = document.getElementById('overview');
const form = document.getElementById('dayForm');

const showFormBtn = document.getElementById('showForm');
const showOverviewBtn = document.getElementById('showOverview');
const resetBtn = document.getElementById('reset');

let days = JSON.parse(localStorage.getItem('days')) || [];

showFormBtn.addEventListener('click', () => {
  formSection.hidden = false;
  overviewSection.hidden = true;
});

showOverviewBtn.addEventListener('click', () => {
  formSection.hidden = true;
  overviewSection.hidden = false;
  renderOverview();
});

form.addEventListener('submit', e => {
  e.preventDefault();

  const day = {
    date: date.value,
    mood: mood.value,
    activity: activity.value,
    note: note.value,
    score: Number(score.value)
  };

  days.push(day);
  localStorage.setItem('days', JSON.stringify(days));
  form.reset();
  alert('Dag opgeslagen!');
});

function renderOverview() {
  overview.innerHTML = '';
  days.forEach(d => {
    overview.innerHTML += `
      <p>
        📅 ${d.date}<br>
        😊 ${d.mood}<br>
        🎯 ${d.activity}<br>
        ⭐ Score: ${d.score}
      </p>
    `;
  });
}

resetBtn.addEventListener('click', () => {
  localStorage.clear();
  days = [];
  overview.innerHTML = '';
});