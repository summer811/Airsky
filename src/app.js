const $ = (selector) => document.querySelector(selector);

const clock = $('#clock');
const seconds = $('#seconds');
const date = $('#date');
const greeting = $('#greeting');

function updateTime() {
  const now = new Date();
  clock.firstChild.textContent = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
  seconds.textContent = now.toLocaleTimeString('zh-CN', { second: '2-digit' });
  date.textContent = new Intl.DateTimeFormat('zh-CN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  }).format(now);
  const hour = now.getHours();
  greeting.textContent = hour < 6 ? 'THE NIGHT IS STILL YOURS'
    : hour < 12 ? 'GOOD MORNING, TAKE IT SLOW'
    : hour < 18 ? 'A LITTLE SPACE FOR YOU'
    : 'GOOD EVENING, YOU MADE IT';
}
updateTime();
setInterval(updateTime, 1000);
$('#year').textContent = new Date().getFullYear();

// Fetch one daily-style sentence from Hitokoto through the same-origin API.
const hitokoto = $('#hitokoto');
fetch('/api/hitokoto', { headers: { Accept: 'application/json' } })
  .then((response) => {
    if (!response.ok) throw new Error('Hitokoto unavailable');
    return response.json();
  })
  .then((data) => {
    if (data.hitokoto) {
      hitokoto.textContent = data.from ? '「' + data.hitokoto + '」  — ' + data.from : '「' + data.hitokoto + '」';
    } else {
      hitokoto.textContent = '愿你今天也有好心情。';
    }
  })
  .catch(() => { hitokoto.textContent = '愿你今天也有好心情。'; });

// Follow the operating system's light/dark appearance automatically.
const colorScheme = window.matchMedia('(prefers-color-scheme: light)');
function applyColorScheme(event) {
  document.documentElement.classList.toggle('light', event.matches);
}
applyColorScheme(colorScheme);
colorScheme.addEventListener?.('change', applyColorScheme);

// Load the random wallpaper through our same-origin Pages Function.
// This avoids browser-side failures on LoliAPI's cross-domain redirect.
const backgroundImage = $('#backgroundImage');
backgroundImage.src = '/api/background?t=' + Date.now();
backgroundImage.addEventListener('error', () => backgroundImage.remove(), { once: true });

// Search engine selection; Google uses the private Serper proxy.
let selectedEngine = 'google';
const searchCard = $('.search-card');
const searchHint = $('#searchHint');
const engineNames = { google: 'Google', bing: 'Bing', yahoo: 'Yahoo' };
function updateSearchHint() {
  searchHint.innerHTML = 'Enter <span>·</span> 使用' + engineNames[selectedEngine] + '搜索';
}
searchInput.addEventListener('focus', () => searchCard.classList.add('is-focused'));
searchCard.addEventListener('focusout', (event) => {
  if (!searchCard.contains(event.relatedTarget)) searchCard.classList.remove('is-focused');
});
document.querySelectorAll('.engine-button').forEach((button) => {
  button.addEventListener('click', () => {
    selectedEngine = button.dataset.engine;
    updateSearchHint();
    document.querySelectorAll('.engine-button').forEach((item) => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
  });
});

const searchForm = $('#searchForm');
const searchInput = $('#searchInput');
const searchResults = $('#searchResults');
const resultsList = $('#resultsList');
const resultsQuery = $('#resultsQuery');
const clearResultsButton = $('#clearResultsButton');
let activeSearch = 0;

function clearSearchResults() {
  activeSearch++;
  resultsList.replaceChildren();
  resultsQuery.textContent = '';
  searchResults.hidden = true;
  clearResultsButton.hidden = true;
}
clearResultsButton.addEventListener('click', clearSearchResults);

function appendResult(item) {
  if (!item || !item.link || !item.title) return;
  let url;
  try {
    url = new URL(item.link);
    if (!['http:', 'https:'].includes(url.protocol)) return;
  } catch { return; }

  const article = document.createElement('article');
  article.className = 'result-item';
  const title = document.createElement('a');
  title.className = 'result-title';
  title.href = url.href;
  title.target = '_blank';
  title.rel = 'noopener noreferrer';
  title.textContent = item.title;
  const address = document.createElement('p');
  address.className = 'result-url';
  address.textContent = url.hostname + url.pathname;
  const snippet = document.createElement('p');
  snippet.className = 'result-snippet';
  snippet.textContent = item.snippet || '';
  article.append(title, address, snippet);
  resultsList.append(article);
}

searchForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) { searchInput.focus(); return; }

  if (/^(https?:\/\/|www\.)/i.test(query)) {
    window.location.href = query.startsWith('http') ? query : 'https://' + query;
    return;
  }

  const engines = {
    bing: 'https://www.bing.com/search?q=',
    yahoo: 'https://search.yahoo.com/search?p='
  };
  if (selectedEngine !== 'google') {
    window.location.href = engines[selectedEngine] + encodeURIComponent(query);
    return;
  }

  const searchId = ++activeSearch;
  searchResults.hidden = false;
  clearResultsButton.hidden = false;
  resultsList.replaceChildren();
  resultsQuery.textContent = query;
  const loading = document.createElement('p');
  loading.className = 'results-message';
  loading.textContent = '正在搜索…';
  resultsList.append(loading);

  try {
    const response = await fetch('/api/search?q=' + encodeURIComponent(query), {
      headers: { Accept: 'application/json' }
    });
    const data = await response.json();
    if (searchId !== activeSearch) return;
    resultsList.replaceChildren();
    if (!response.ok) throw new Error(data.error || '搜索暂时不可用，请稍后重试。');
    const organic = Array.isArray(data.organic) ? data.organic : [];
    if (!organic.length) {
      const empty = document.createElement('p');
      empty.className = 'results-message';
      empty.textContent = '没有找到结果，试试换一种关键词。';
      resultsList.append(empty);
    } else {
      organic.forEach(appendResult);
    }
    searchResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    if (searchId !== activeSearch) return;
    resultsList.replaceChildren();
    const message = document.createElement('p');
    message.className = 'results-message error';
    message.textContent = error.message || '搜索失败，请稍后重试。';
    resultsList.append(message);
  }
});

const initialQuery = new URLSearchParams(window.location.search).get('q');
if (initialQuery) {
  searchInput.value = initialQuery;
  searchForm.requestSubmit();
}
