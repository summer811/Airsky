const $ = (selector) => document.querySelector(selector);

const clock = $('#clock');
const seconds = $('#seconds');
const date = $('#date');
const greeting = $('#greeting');

function updateTime() {
  const now = new Date();
  if (clock?.firstChild) {
    clock.firstChild.textContent = new Intl.DateTimeFormat('zh-CN', {
      hour: '2-digit', minute: '2-digit', hour12: false
    }).format(now);
  }
  if (seconds) {
    seconds.textContent = new Intl.DateTimeFormat('zh-CN', {
      second: '2-digit'
    }).format(now);
  }
  if (date) {
    date.textContent = new Intl.DateTimeFormat('zh-CN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    }).format(now);
  }
  if (greeting) {
    const hour = now.getHours();
    greeting.textContent = hour < 6 ? 'THE NIGHT IS STILL YOURS'
      : hour < 12 ? 'GOOD MORNING, TAKE IT SLOW'
      : hour < 18 ? 'A LITTLE SPACE FOR YOU'
      : 'GOOD EVENING, YOU MADE IT';
  }
}

updateTime();
// Align updates to the next second rather than drifting from page-load time.
setTimeout(() => {
  updateTime();
  setInterval(updateTime, 1000);
}, 1000 - (Date.now() % 1000));

async function fetchJson(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('服务返回了无法识别的数据。');
    }
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || '服务暂时不可用，请稍后重试。');
    }
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

// Hitokoto is optional content: its failure must never affect the rest of the page.
const hitokoto = $('#hitokoto');
if (hitokoto) {
  fetchJson('/api/hitokoto', { headers: { Accept: 'application/json' } })
    .then((data) => {
      hitokoto.textContent = data.hitokoto
        ? '「' + data.hitokoto + '」' + (data.from ? '  — ' + data.from : '')
        : '愿你今天也有好心情。';
    })
    .catch(() => { hitokoto.textContent = '愿你今天也有好心情。'; });
}

// Follow the operating system's light/dark appearance automatically.
const colorScheme = window.matchMedia?.('(prefers-color-scheme: light)');
if (colorScheme) {
  const applyColorScheme = (event) => {
    document.documentElement.classList.toggle('light', event.matches);
  };
  applyColorScheme(colorScheme);
  if (colorScheme.addEventListener) colorScheme.addEventListener('change', applyColorScheme);
  else colorScheme.addListener?.(applyColorScheme);
}

// Wallpaper is decorative. A failed request leaves the CSS fallback background visible.
const backgroundImage = $('#backgroundImage');
if (backgroundImage) {
  backgroundImage.addEventListener('error', () => backgroundImage.remove(), { once: true });
  backgroundImage.src = '/api/background';
}

// Search engine selection; Google uses the same-origin Serper proxy.
let selectedEngine = 'google';
const searchCard = $('.search-card');
const searchInput = $('#searchInput');
const searchHint = $('#searchHint');
const engineNames = { google: 'Google', bing: 'Bing', yahoo: 'Yahoo' };

function updateSearchHint() {
  if (searchHint) searchHint.textContent = 'Enter · 使用' + (engineNames[selectedEngine] || 'Google') + '搜索';
}

if (searchInput && searchCard) {
  searchInput.addEventListener('focus', () => searchCard.classList.add('is-focused'));
  searchCard.addEventListener('focusout', (event) => {
    if (!searchCard.contains(event.relatedTarget)) searchCard.classList.remove('is-focused');
  });
}

document.querySelectorAll('.engine-button').forEach((button) => {
  button.addEventListener('click', () => {
    const engine = button.dataset.engine;
    if (!engineNames[engine]) return;
    selectedEngine = engine;
    updateSearchHint();
    document.querySelectorAll('.engine-button').forEach((item) => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
  });
});

const searchForm = $('#searchForm');
const searchResults = $('#searchResults');
const resultsList = $('#resultsList');
const resultsQuery = $('#resultsQuery');
const clearResultsButton = $('#clearResultsButton');
let activeSearch = 0;

function clearSearchResults() {
  activeSearch++;
  resultsList?.replaceChildren();
  if (resultsQuery) resultsQuery.textContent = '';
  if (searchResults) searchResults.hidden = true;
  if (clearResultsButton) clearResultsButton.hidden = true;
}
clearResultsButton?.addEventListener('click', clearSearchResults);

function appendResult(item) {
  if (!item || !item.link || !item.title || !resultsList) return false;
  let url;
  try {
    url = new URL(item.link);
    if (!['http:', 'https:'].includes(url.protocol)) return false;
  } catch { return false; }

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
  return true;
}

if (searchForm && searchInput && searchResults && resultsList && resultsQuery) {
  searchForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const query = searchInput.value.trim();
    if (!query) { searchInput.focus(); return; }

    if (/^(https?:\/\/|www\.)/i.test(query)) {
      try {
        const destination = new URL(/^https?:\/\//i.test(query) ? query : 'https://' + query);
        if (['http:', 'https:'].includes(destination.protocol)) window.location.assign(destination.href);
      } catch {
        searchInput.setCustomValidity('请输入有效的网址。');
        searchInput.reportValidity();
        searchInput.setCustomValidity('');
      }
      return;
    }

    const engines = {
      bing: 'https://www.bing.com/search?q=',
      yahoo: 'https://search.yahoo.com/search?p='
    };
    if (selectedEngine !== 'google') {
      window.location.assign((engines[selectedEngine] || engines.bing) + encodeURIComponent(query));
      return;
    }

    const searchId = ++activeSearch;
    searchResults.hidden = false;
    if (clearResultsButton) clearResultsButton.hidden = false;
    resultsList.replaceChildren();
    resultsQuery.textContent = query;
    searchResults.setAttribute('aria-busy', 'true');

    const loading = document.createElement('p');
    loading.className = 'results-message';
    loading.textContent = '正在搜索…';
    resultsList.append(loading);

    try {
      const data = await fetchJson('/api/search?q=' + encodeURIComponent(query), {
        headers: { Accept: 'application/json' }
      });
      if (searchId !== activeSearch) return;

      resultsList.replaceChildren();
      const organic = Array.isArray(data.organic) ? data.organic : [];
      const renderedCount = organic.reduce((count, item) => count + (appendResult(item) ? 1 : 0), 0);
      if (!renderedCount) {
        const empty = document.createElement('p');
        empty.className = 'results-message';
        empty.textContent = '没有找到可显示的结果，试试换一种关键词。';
        resultsList.append(empty);
      } else {
        searchResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch (error) {
      if (searchId !== activeSearch) return;
      resultsList.replaceChildren();
      const message = document.createElement('p');
      message.className = 'results-message error';
      message.textContent = error.name === 'AbortError'
        ? '搜索响应超时，请稍后重试。'
        : (error.message || '搜索失败，请稍后重试。');
      resultsList.append(message);
    } finally {
      if (searchId === activeSearch) searchResults.setAttribute('aria-busy', 'false');
    }
  });
}

const initialQuery = new URLSearchParams(window.location.search).get('q');
if (initialQuery && searchInput && searchForm) {
  searchInput.value = initialQuery;
  if (typeof searchForm.requestSubmit === 'function') searchForm.requestSubmit();
  else searchForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}
