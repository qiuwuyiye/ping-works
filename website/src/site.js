const theme = document.querySelector('#theme');
function setDark(on) {
  document.documentElement.classList.toggle('dark', on);
  theme.setAttribute('aria-pressed', String(on));
}
try { setDark(localStorage.getItem('abra:theme') === 'dark'); } catch {}
theme.onclick = () => {
  const dark = !document.documentElement.classList.contains('dark');
  setDark(dark);
  try { localStorage.setItem('abra:theme', dark ? 'dark' : 'light'); } catch {}
};

const about = document.querySelector('dialog');
document.querySelector('#info').onclick = () => about.showModal();
about.onclick = event => {
  if (event.target === about && !about.matches(':hover')) about.close();
};

const views = document.querySelectorAll('[data-view]');
for (const view of views) {
  view.onclick = () => {
    document.querySelector('#gallery').classList.toggle('list', view.dataset.view === 'list');
    for (const button of views) button.setAttribute('aria-pressed', String(view === button));
  };
}

const pages = document.querySelectorAll('[data-page]');
function select(id) {
  for (const page of pages) {
    const active = page.dataset.page === id;
    page.setAttribute('aria-pressed', String(active));
    document.getElementById(page.dataset.page).hidden = !active;
  }
}
for (const page of pages) page.onclick = () => select(page.dataset.page);

// Public samples only: no API calls or persistence of visitors' reading choices.
const saved = new Map();
for (const button of document.querySelectorAll('[data-save]')) {
  button.onclick = () => {
    const article = button.closest('article');
    if (saved.has(article.id)) saved.delete(article.id);
    else saved.set(article.id, article.querySelector('h2').textContent);
    button.setAttribute('aria-pressed', String(saved.has(article.id)));
    button.textContent = saved.has(article.id) ? '✓ 已加入 · 移除' : '＋ 加入待读';
    const queue = document.querySelector('#queue');
    queue.textContent = saved.size ? '' : '还没有标记的论文。';
    for (const [id, title] of saved) {
      const entry = document.createElement('button');
      entry.textContent = title;
      entry.onclick = () => {
        select(id);
        document.getElementById(id).scrollIntoView({ block: 'nearest' });
      };
      queue.append(entry);
    }
  };
}
