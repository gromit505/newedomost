const btn = document.querySelector('.menu-btn');
const links = document.querySelector('.nav-links');
if (btn && links) btn.addEventListener('click', () => links.classList.toggle('open'));

const sectionInfo = {
  chronicle: {
    title: 'Хроника дня',
    description: 'Оперативные материалы и короткие события дня. Всё новое из этого раздела автоматически появляется и на главной.'
  },
  articles: {
    title: 'Статьи',
    description: 'Большие тексты, разборы, колонки и материалы с контекстом.'
  },
  media: {
    title: 'Медиа',
    description: 'Фотографии, визуальные истории, видео и редакционные архивы.'
  }
};

function getArticles() {
  return [...(window.NEVEDOMOST_ARTICLES || [])]
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

function articleUrl(article) {
  return `article.html?slug=${encodeURIComponent(article.slug)}`;
}

function photoMarkup(article) {
  return `
    <div class="photo-placeholder dark-photo"><span>${article.sectionTitle}</span></div>
    <figcaption>${article.imageCaption || article.subtitle || ''}</figcaption>
  `;
}

function renderHome() {
  const articles = getArticles();
  const featured = articles[0];
  if (!featured) return;

  document.querySelector('#home-featured').innerHTML = `
    <div class="red-label">${featured.label || featured.sectionTitle}</div>
    <h1>${featured.title}</h1>
    <p class="lead">${featured.subtitle}</p>
    <div class="story-meta">
      <span>${featured.sectionTitle}</span>
      <span>${featured.displayDate}</span>
      <span>Свежий материал</span>
    </div>
    <p class="dropcap">${featured.excerpt}</p>
    <a href="${articleUrl(featured)}" class="read-more">Читать материал →</a>
  `;

  document.querySelector('#home-photo').innerHTML = photoMarkup(featured);

  document.querySelector('#latest-list').innerHTML = articles.slice(0, 8).map((article, index) => `
    <a href="${articleUrl(article)}">
      <span>${String(index + 1).padStart(2, '0')}</span>
      <strong>${article.title}</strong>
      <em>${article.sectionTitle}</em>
    </a>
  `).join('');

  const quotes = featured.quotes || [];
  document.querySelector('#home-quotes').innerHTML = quotes.length ? `
    <h2>Свидетели чуда</h2>
    ${quotes.map(q => `<blockquote><p>«${q.text}»</p><cite>— ${q.author}</cite></blockquote>`).join('')}
  ` : `
    <h2>Сноска редакции</h2>
    <blockquote><p>«У этого материала пока нет свидетелей, но есть контекст».</p><cite>— редакция</cite></blockquote>
  `;
}

function renderCategory() {
  const params = new URLSearchParams(location.search);
  const section = params.get('section') || 'chronicle';
  const info = sectionInfo[section] || sectionInfo.chronicle;
  const articles = getArticles().filter(article => article.section === section);

  document.title = `${info.title} — НеВедомость`;
  document.querySelector('#section-label').textContent = info.title;
  document.querySelector('#category-title').textContent = info.title;
  document.querySelector('#category-description').textContent = info.description;

  const list = document.querySelector('#category-list');
  list.innerHTML = articles.length ? articles.map(article => `
    <a href="${articleUrl(article)}">
      <span>${article.displayDate}</span>
      <strong>${article.title}</strong>
      <em>${article.label || article.sectionTitle}</em>
    </a>
  `).join('') : '<p class="empty-state">В этом разделе пока нет опубликованных материалов.</p>';
}

function renderArticle() {
  const params = new URLSearchParams(location.search);
  const slug = params.get('slug');
  const articles = getArticles();
  const article = articles.find(item => item.slug === slug) || articles[0];
  if (!article) return;

  document.title = `${article.title} — НеВедомость`;
  document.querySelector('#article-section-label').textContent = article.sectionTitle;
  document.querySelector('#article-photo').innerHTML = photoMarkup(article);

  const quotesMarkup = article.quotes && article.quotes.length ? `
    <section class="witness-box article-witness">
      <h2>Свидетели чуда</h2>
      ${article.quotes.map(q => `<blockquote><p>«${q.text}»</p><cite>— ${q.author}</cite></blockquote>`).join('')}
    </section>
  ` : '';

  document.querySelector('#article-content').innerHTML = `
    <div class="red-label">${article.label || article.sectionTitle}</div>
    <h1>${article.title}</h1>
    <p class="lead">${article.subtitle}</p>
    <div class="story-meta"><span>${article.sectionTitle}</span><span>${article.displayDate}</span><span>Материал</span></div>
    ${article.body.map((paragraph, index) => `<p class="${index === 0 ? 'dropcap' : ''}">${paragraph}</p>`).join('')}
    ${quotesMarkup}
    <hr>
    <p class="footnote">Материал опубликован в разделе «${article.sectionTitle}» и автоматически доступен на главной странице.</p>
  `;
}

const page = document.body.dataset.page;
if (page === 'home') renderHome();
if (page === 'category') renderCategory();
if (page === 'article') renderArticle();
