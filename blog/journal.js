const journal = document.querySelector('[data-journal]');
const toolbar = journal.querySelector('.journal-toolbar');
const searchField = toolbar.querySelector('input[type="search"]');
const clearSearch = toolbar.querySelector('[data-clear-search]');
const filters = toolbar.querySelector('.journal-filters');
const buttons = [...filters.querySelectorAll('button[data-category]')];
const stories = [...journal.querySelectorAll('[data-story]')];
const count = journal.querySelector('[data-result-count]');
const noResults = journal.querySelector('.no-results');
const grid = journal.querySelector('.stories-grid');
const searchable = stories.map(story => story.querySelector('.story-copy').textContent.toLocaleLowerCase());
let topic = '';

function applyFilters(updateURL = false) {
  const query = searchField.value.trim();
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  let visible = 0;

  for (const [index, story] of stories.entries()) {
    const matches = (!topic || story.dataset.category.split('|').includes(topic)) &&
      words.every(word => searchable[index].includes(word));
    story.hidden = !matches;
    if (matches) visible += 1;
  }
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.category === topic));
  }

  clearSearch.hidden = !searchField.value;
  count.textContent = `${visible} ${visible === 1 ? 'article' : 'articles'} found`;
  noResults.hidden = visible !== 0;
  grid.classList.toggle('is-filtered', Boolean(topic || query));

  if (updateURL) {
    const url = new URL(location.href);
    url.searchParams.delete('topic');
    url.searchParams.delete('q');
    if (topic) url.searchParams.set('topic', topic);
    if (query) url.searchParams.set('q', query);
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }
}

function restoreFilters() {
  const params = new URLSearchParams(location.search);
  const requestedTopic = params.get('topic');
  topic = buttons.some(button => button.dataset.category === requestedTopic) ? requestedTopic : '';
  searchField.value = params.get('q') || '';
  applyFilters();
}

function clearQuery() {
  searchField.value = '';
  searchField.focus();
  applyFilters(true);
}

restoreFilters();
toolbar.hidden = false;
searchField.addEventListener('input', () => applyFilters(true));
searchField.addEventListener('keydown', event => {
  if (event.key === 'Escape' && searchField.value && !event.isComposing) {
    event.preventDefault();
    clearQuery();
  }
});
clearSearch.addEventListener('click', clearQuery);
filters.addEventListener('click', event => {
  const button = event.target.closest('button[data-category]');
  if (!button) return;
  topic = button.dataset.category;
  applyFilters(true);
});
journal.querySelector('[data-reset]').addEventListener('click', () => {
  topic = '';
  clearQuery();
});
window.addEventListener('pageshow', restoreFilters);
window.addEventListener('popstate', restoreFilters);
