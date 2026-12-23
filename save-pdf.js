/* Local HTML cannot reliably download sibling file URLs. Load only the
   requested PDF as a blob. A hosted copy uses the normal download link. */
(() => {
  if (location.protocol !== 'file:') return;
  const link = document.querySelector('a[download][href$=".pdf"]');
  if (!link) return;
  const filename = link.getAttribute('href');
  if (!/^(resume|portfolio)\.pdf$/.test(filename)) return;
  let url;
  link.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    if (link.hasAttribute('aria-busy')) return;
    function download() {
      const save = document.createElement('a');
      save.href = url;
      save.download = link.download;
      save.hidden = true;
      document.body.appendChild(save);
      save.click();
      save.remove();
    }
    if (url) return download();
    link.setAttribute('aria-busy', 'true');
    const source = document.createElement('script');
    source.src = 'offline/' + filename + '.js';
    function cleanup() {
      source.remove();
      link.removeAttribute('aria-busy');
      delete window.loadLocalPDF;
    }
    function fallback() { cleanup(); location.assign(link.href); }
    window.loadLocalPDF = base64 => {
      try {
        const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(base64) :
          Uint8Array.from(atob(base64), c => c.charCodeAt(0));
        url = URL.createObjectURL(new Blob([bytes], {type:'application/pdf'}));
        cleanup();
        download();
      } catch { fallback(); }
    };
    source.onerror = fallback;
    document.head.appendChild(source);
  });
})();
