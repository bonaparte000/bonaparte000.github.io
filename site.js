const theme = document.querySelector('#theme');
let savedTheme;
try { savedTheme = localStorage.getItem('notes-theme'); } catch {}
if (savedTheme) document.documentElement.dataset.theme = savedTheme;

theme.addEventListener('click', () => {
  const dark = getComputedStyle(document.documentElement).colorScheme === 'dark';
  const nextTheme = dark ? 'light' : 'dark';
  document.documentElement.dataset.theme = nextTheme;
  try { localStorage.setItem('notes-theme', nextTheme); } catch {}
});

const search = document.querySelector('#search');
const category = document.querySelector('#category');
if (search && category) {
  const entries = [...document.querySelectorAll('.entry')];
  const empty = document.querySelector('#empty');
  function filterPosts() {
    const terms = search.value.trim().toLocaleLowerCase().split(/\s+/);
    for (const entry of entries) {
      const matchesCategory = !category.value || entry.dataset.category === category.value;
      const matchesTerms = terms.every(term => entry.dataset.search.toLocaleLowerCase().includes(term));
      entry.hidden = !(matchesCategory && matchesTerms);
    }
    empty.hidden = entries.some(entry => !entry.hidden);
  }
  search.addEventListener('input', filterPosts);
  category.addEventListener('change', filterPosts);
  filterPosts();
}
