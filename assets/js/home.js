(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const html = document.documentElement;
  const chinese = () => html.lang === 'zh-CN';
  const save = (key, value) => {
    try { localStorage.setItem(key, value); } catch { /* Private browsing */ }
  };

  const menu = $('#menu');
  const nav = $('#navigation');
  const anchors = all('#navigation a');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
  }
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  const sections = anchors.map(link => $(link.hash));
  function markLocation() {
    const threshold = $('.site-header').offsetHeight + 35;
    const atBottom = window.scrollY + window.innerHeight >= html.scrollHeight - 2;
    const index = atBottom ? sections.length - 1 :
      Math.max(0, sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold));
    if (anchors[index].hasAttribute('aria-current')) return;
    anchors.forEach(link => link.removeAttribute('aria-current'));
    anchors[index].setAttribute('aria-current', 'location');
  }
  window.addEventListener('scroll', markLocation, {passive: true});
  window.addEventListener('resize', markLocation);

  const newsButton = $('#show-news');
  function expandNews(open) {
    newsButton.setAttribute('aria-expanded', open);
    $('#news-list').classList.toggle('open', open);
  }
  newsButton.onclick = () => expandNews(newsButton.getAttribute('aria-expanded') !== 'true');

  const query = $('#query');
  const filters = all('[data-filter]');
  const papers = all('.paper').map(article => ({
    row: article.closest('li'),
    ...article.dataset,
    text: ['h3', '.authors', '.venue'].map(selector => article.querySelector(selector)?.textContent || '')
      .concat(article.dataset.alias, article.dataset.venue).join(' ').toLowerCase()
  }));
  $('#total').textContent = papers.length;
  let filter = 'selected';
  function renderPapers() {
    const search = query.value.toLowerCase().trim();
    const terms = search.split(/\s+/).filter(Boolean);
    const mode = terms.length && filter === 'selected' ? 'all' : filter;
    let count = 0;
    for (const paper of papers) {
      const show = (mode === 'all' || paper[mode] === 'true') && terms.every(term => paper.text.includes(term));
      paper.row.hidden = !show;
      if (show) count++;
    }
    $('#publications').classList.toggle('selected', mode === 'selected');
    filters.forEach(button => button.setAttribute('aria-pressed', button.dataset.filter === mode));
    $('#show-papers').hidden = mode !== 'selected';
    $('#search-status').textContent = !terms.length ? '' : chinese() ? '找到 ' + count + ' 条记录' :
      count === 0 ? 'No matches. Try a different title, author or year.' : count + (count === 1 ? ' result' : ' results');
  }
  function changeFilter(next) {
    filter = next;
    query.value = '';
    renderPapers();
  }
  filters.forEach(button => button.onclick = () => changeFilter(button.dataset.filter));
  query.oninput = renderPapers;
  $('#show-papers').onclick = () => {
    changeFilter('all');
    $('#publications').scrollIntoView();
    $('[data-filter="all"]').focus({preventScroll: true});
  };

  for (const toggle of all('.bib-toggle')) {
    const citation = document.getElementById(toggle.getAttribute('aria-controls'));
    toggle.onclick = () => {
      citation.hidden = !citation.hidden;
      toggle.setAttribute('aria-expanded', !citation.hidden);
    };
    const copy = citation.querySelector('.copy');
    const entry = citation.querySelector('pre');
    const initial = copy.innerHTML;
    let timeout;
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(entry.textContent.trim());
        copy.textContent = chinese() ? '已复制' : 'Copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(entry);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copy.textContent = chinese() ? '请手动复制所选内容' : 'Copy selected text';
      }
      clearTimeout(timeout);
      timeout = setTimeout(() => { copy.innerHTML = initial; }, 2300);
    };
  }

  const figure = $('#figure');
  if (figure.showModal) {
    all('.figure-link').forEach(link => {
      link.onclick = event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        $('#figure-title').textContent = link.closest('article').querySelector('h3').textContent;
        const image = figure.querySelector('img');
        image.src = link.href;
        image.alt = $('#figure-title').textContent;
        figure.showModal();
      };
    });
    figure.onclick = event => {
      if (event.target === figure) figure.close();
    };
  }

  function translate() {
    query.placeholder = chinese() ? '搜索论文…' : 'Search papers…';
    for (const elem of all('[data-zh]')) {
      elem.dataset.en ||= elem.getAttribute('aria-label');
      elem.setAttribute('aria-label', chinese() ? elem.dataset.zh : elem.dataset.en);
    }
    renderPapers();
  }
  $('#language').onclick = () => {
    html.lang = chinese() ? 'en' : 'zh-CN';
    save('jw-language', html.lang);
    translate();
  };
  const theme = $('#theme');
  theme.setAttribute('aria-pressed', html.dataset.theme === 'dark');
  theme.onclick = () => {
    html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
    save('jw-theme', html.dataset.theme);
    theme.setAttribute('aria-pressed', html.dataset.theme === 'dark');
  };

  // Support previous /news/ and /publications/ URLs with their full lists.
  function openArchive() {
    if (location.hash === '#all-publications') {
      changeFilter('all');
      $('#publications').scrollIntoView({behavior: 'instant'});
    } else if (location.hash === '#all-news') {
      expandNews(true);
      $('#news').scrollIntoView({behavior: 'instant'});
    }
  }
  translate();
  openArchive();
  window.addEventListener('hashchange', openArchive);
  markLocation();
})();
