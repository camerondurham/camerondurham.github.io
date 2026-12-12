document.addEventListener('DOMContentLoaded', async () => {
  const input = document.getElementById('search-input');
  const results = document.getElementById('search-results');
  const container = document.getElementById('search');
  if (!input || !results || !container) return;

  // The archive remains usable without Pagefind (including in dev mode).
  let pagefind;
  try {
    pagefind = await import('/pagefind/pagefind.js');
    await pagefind.init();
  } catch {
    return;
  }

  const prefix = container.dataset.scopePrefix;
  const limit = Number(container.dataset.resultLimit);
  container.hidden = false;
  input.addEventListener('input', async () => {
    const query = input.value.trim();
    if (!query) {
      results.replaceChildren();
      return;
    }

    try {
      const search = await pagefind.search(query, { filters: { collection: 'notes' } });
      const data = await Promise.all(search.results.slice(0, limit).map(result => result.data()));
      if (input.value.trim() !== query) return;
      const matches = [];
      for (const item of data) {
        if (!item.url?.startsWith(prefix)) continue;
        const url = new URL(item.url, window.location.origin);
        if (url.origin !== window.location.origin) continue;

        const link = document.createElement('a');
        link.href = url.pathname;
        const title = document.createElement('strong');
        title.textContent = item.meta?.title || item.url;
        const excerpt = document.createElement('p');
        const text = item.plain_excerpt || '';
        const heading = title.textContent + '. ';
        const snippet = text.startsWith(heading) ? text.slice(heading.length) : text;
        excerpt.textContent = snippet && !/[.!?]$/.test(snippet) ? snippet + '…' : snippet;
        link.append(title, excerpt);
        matches.push(link);
      }

      results.replaceChildren(...(matches.length ? matches : ['No matching notes.']));
    } catch {
      results.replaceChildren();
      container.hidden = true;
    }
  });
});
