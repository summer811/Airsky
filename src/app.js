const $ = (selector) => document.querySelector(selector);
const clock = $('#clock');
const seconds = $('#seconds');
const date = $('#date');
const greeting = $('#greeting');

function updateTime() {
  const now = new Date();
  clock.firstChild.textContent = now.toLocaleTimeString('zh-CN', {hour:'2-digit', minute:'2-digit', hour12:false});
  seconds.textContent = now.toLocaleTimeString('zh-CN', {second:'2-digit'});
  date.textContent = new Intl.DateTimeFormat('zh-CN', {weekday:'long', year:'numeric', month:'long', day:'numeric'}).format(now);
  const hour = now.getHours();
  greeting.textContent = hour < 6 ? 'THE NIGHT IS STILL YOURS' : hour < 12 ? 'GOOD MORNING, TAKE IT SLOW' : hour < 18 ? 'A LITTLE SPACE FOR YOU' : 'GOOD EVENING, YOU MADE IT';
}
updateTime();
setInterval(updateTime, 1000);
$('#year').textContent = new Date().getFullYear();

const root = document.documentElement;
const savedTheme = localStorage.getItem('airsky-theme');
if (savedTheme === 'light') root.classList.add('light');
$('#themeToggle').addEventListener('click', () => {
  root.classList.toggle('light');
  localStorage.setItem('airsky-theme', root.classList.contains('light') ? 'light' : 'dark');
});

$('#searchForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const query = $('#searchInput').value.trim();
  if (!query) { $('#searchInput').focus(); return; }
  if (/^(https?:\/\/|www\.)/i.test(query)) {
    window.location.href = query.startsWith('http') ? query : 'https://' + query;
    return;
  }
  const engines = {
    google: 'https://www.google.com/search?q=',
    bing: 'https://www.bing.com/search?q=',
    duck: 'https://duckduckgo.com/?q=',
    yandex: 'https://yandex.com/search/?text='
  };
  window.location.href = engines[$('#engine').value] + encodeURIComponent(query);
});
