(() => {
  // 웹에서는 주소에 .html을 보이지 않는다. 내려받은 파일을 열 때는 파일 이름이 필요해 그대로 둔다.
  if (location.protocol !== 'file:') {
    for (const link of document.querySelectorAll('a[href^="resume.html"], a[href^="portfolio.html"]'))
      link.setAttribute('href', link.getAttribute('href').replace('.html', ''));
    if (location.pathname.endsWith('.html'))
      history.replaceState(history.state, '', location.pathname.slice(0, -5) + location.search + location.hash);
  }
  for (const project of document.querySelectorAll('.resume .project')) {
    const link = project.querySelector('.case-link');
    project.addEventListener('click', e => {
      if (!link || e.defaultPrevented || e.target.closest('a, button') || e.button !== 0) return;
      if (window.getSelection()?.toString()) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey) window.open(link.href, '_blank', 'noopener');
      else link.click();
    });
  }
  for (const figure of document.querySelectorAll('.example:has(.toggle)')) {
    const tabs = [...figure.querySelectorAll('.toggle button')];
    const modes = [...figure.querySelectorAll('.mode')];
    const show = index => {
      modes.forEach((panel,n) => { panel.hidden = n !== index; });
      tabs.forEach((tab,n) => tab.setAttribute('aria-pressed', String(n === index)));
    };
    tabs.forEach((tab,n) => tab.addEventListener('click',() => show(n)));
    show(1);
  }
  const links = [...document.querySelectorAll('[data-toc]')];
  if (!links.length) return;
  const toggle = document.querySelector('.toc-toggle');
  const list = document.getElementById(toggle.getAttribute('aria-controls'));
  const compact = matchMedia('(max-width:850px)');
  const expand = open => toggle.setAttribute('aria-expanded', String(open));
  toggle.addEventListener('click',() => expand(toggle.getAttribute('aria-expanded') !== 'true'));
  compact.addEventListener('change',() => expand(!compact.matches));
  expand(!compact.matches);

  const chapters = links.map(a => document.getElementById(a.dataset.toc));
  // 직접 고른 항목은 다시 스크롤하기 전까지 강조한다. 하단의 Activities와 Education은 나란히 있어 위치만으로 구분할 수 없다.
  const fromHash = () => chapters.find(e => '#' + e.id === location.hash)?.id;
  let picked = fromHash(), current, frame;
  const byPosition = () => {
    const left = document.documentElement.scrollHeight - scrollY - innerHeight;
    if (left <= 2) return chapters.at(-1).id;
    // 페이지 끝에 가까워지면 기준선을 화면 아래로 내려 짧은 마지막 구역도 표시한다.
    const line = 128 + Math.max(0, innerHeight - 128 - left);
    const tops = chapters.map(e => e.getBoundingClientRect().top);
    const last = Math.max(0, tops.findLastIndex(top => top <= line));
    return chapters[tops.findIndex(top => Math.abs(top - tops[last]) < 2)].id;
  };
  const mark = () => {
    frame = 0;
    const id = picked || byPosition();
    if (current === id) return;
    current = id;
    for (const link of links) {
      if (link.dataset.toc === id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    toggle.toggleAttribute('data-current', links.some(link => link.dataset.toc === id && list.contains(link)));
  };
  const update = () => { if (!frame) frame = requestAnimationFrame(mark); };
  ['wheel','touchmove','keydown','pointerdown'].forEach(e => window.addEventListener(e,() => { picked = undefined; },{passive:true}));
  links.forEach(link => link.addEventListener('click',() => { picked = link.dataset.toc; update(); }));
  window.addEventListener('hashchange',() => { picked = fromHash(); update(); });
  ['resize','scroll','pageshow'].forEach(e => window.addEventListener(e,update,{passive:true}));
  mark();
})();
