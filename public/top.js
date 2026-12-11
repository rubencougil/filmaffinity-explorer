(function () {
  const { initializeUserSelector, updateUserNavigation, normalizeSearch, getImageProxyUrl, showError } = window.siteUtils;
  const element = (id) => document.getElementById(`top-${id}`);
  const userSelector = document.getElementById('global-user-selector');
  const year = element('year');
  const size = element('size');
  const author = element('author');
  const search = element('search');
  const format = element('format');
  const canvas = element('canvas');
  const download = element('download');
  const share = element('share');
  const retryImages = element('retry-images');
  const imageCache = new Map();
  let userName = '';
  let library = [];
  let selection = [];
  let blob = null;
  let revision = 0;
  let loadRequest = 0;
  let busy = false;
  let storageUnavailable = false;

  function draftKey() {
    return `fa-annual-top:${JSON.stringify([userName, year.value, size.value])}`;
  }

  function storage(operation) {
    try {
      return operation(window.localStorage);
    } catch (error) {
      if (!storageUnavailable) console.warn('No se puede guardar el top en este navegador.', error);
      storageUnavailable = true;
      return null;
    }
  }

  function save() {
    storage((local) => local.setItem(draftKey(), JSON.stringify({ selection, author: author.value })));
    element('draft-status').textContent = storageUnavailable
      ? 'No se puede guardar el borrador. Descarga tu imagen antes de salir.'
      : 'Borrador guardado en este navegador para este usuario, año y tamaño.';
  }

  function restore() {
    let draft;
    const saved = storage((local) => local.getItem(draftKey()));
    try { draft = JSON.parse(saved); } catch { /* Ignore an invalid local draft. */ }
    const available = new Set(annualFilms().map((film) => film.key));
    selection = Array.isArray(draft?.selection)
      ? [...new Set(draft.selection)].filter((key) => available.has(key)).slice(0, Number(size.value)) : [];
    author.value = typeof draft?.author === 'string' ? draft.author.slice(0, 50) : userName.slice(0, 50);
    search.value = '';
    render();
  }

  function annualFilms() {
    const topYear = Number(year.value);
    return library.filter((film) => Number(film.year) === topYear || Number(film.year) === topYear - 1);
  }

  function selectedFilms() {
    const byKey = new Map(library.map((film) => [film.key, film]));
    return selection.map((key) => byKey.get(key)).filter(Boolean);
  }

  function makeButton(text, label, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ghost-button';
    button.textContent = text;
    button.setAttribute('aria-label', label);
    button.addEventListener('click', action);
    return button;
  }

  function renderCandidates() {
    const container = element('candidates');
    const scrollTop = container.scrollTop;
    container.replaceChildren();
    const films = annualFilms().filter((film) => normalizeSearch(film.title).includes(normalizeSearch(search.value)));
    if (!films.length) {
      const empty = document.createElement('p');
      empty.className = 'status-text';
      empty.textContent = library.length && year.value
        ? 'No hay películas que coincidan. Prueba otro título o año.'
        : 'No hay películas con año de estreno en esta biblioteca.';
      container.append(empty);
    }
    films.forEach((film, index) => {
      const row = document.createElement('div');
      row.className = 'top-candidate';
      const title = document.createElement('span');
      title.textContent = `${film.title} (${film.year})`;
      const added = selection.includes(film.key);
      const button = makeButton(added ? 'Añadida' : 'Añadir', `Añadir ${film.title}`, () => {
        if (selection.length >= Number(size.value) || selection.includes(film.key)) return;
        selection.push(film.key);
        render();
        const buttons = [...container.querySelectorAll('button')];
        const next = [...buttons.slice(index + 1), ...buttons.slice(0, index)].find((button) => !button.disabled);
        (next || search).focus({ preventScroll: true });
      });
      button.disabled = added || selection.length >= Number(size.value);
      row.append(title, button);
      container.append(row);
    });
    container.scrollTop = scrollTop;
  }

  function renderSelection(focus) {
    const list = element('selection');
    list.replaceChildren();
    selectedFilms().forEach((film, index) => {
      const row = document.createElement('li');
      const title = document.createElement('span');
      title.className = 'top-selected-title';
      title.textContent = `${String(index + 1).padStart(2, '0')} / ${film.title}`;
      const actions = document.createElement('div');
      actions.className = 'top-order-actions';
      for (const [direction, text, label] of [[-1, '↑', 'Subir'], [1, '↓', 'Bajar']]) {
        const button = makeButton(text, `${label} ${film.title}`, () => {
          const target = index + direction;
          [selection[index], selection[target]] = [selection[target], selection[index]];
          render({ key: film.key, direction: target === 0 ? 1 : target === selection.length - 1 ? -1 : direction });
        });
        button.disabled = index + direction < 0 || index + direction >= selection.length;
        button.dataset.key = film.key;
        button.dataset.direction = direction;
        actions.append(button);
      }
      actions.append(makeButton('Quitar', `Quitar ${film.title}`, () => {
        selection.splice(index, 1);
        render();
        const remaining = list.querySelectorAll('button:not(:disabled)');
        (remaining[Math.min(index * 3, remaining.length - 1)] || search).focus();
      }));
      row.append(title, actions);
      list.append(row);
    });
    if (focus) {
      [...list.querySelectorAll('button')].find((button) =>
        button.dataset.key === focus.key && Number(button.dataset.direction) === focus.direction)?.focus();
    }
  }

  function imageFrom(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      const timer = setTimeout(() => {
        image.onload = image.onerror = null;
        image.src = '';
        reject(new Error('Tiempo de espera agotado'));
      }, 10000);
      image.crossOrigin = 'anonymous';
      image.onload = () => { clearTimeout(timer); resolve(image); };
      image.onerror = () => { clearTimeout(timer); reject(new Error('Cartel no disponible')); };
      image.src = url;
    });
  }

  function loadPoster(film) {
    if (!film.posterUrl) return Promise.resolve(null);
    if (!imageCache.has(film.posterUrl)) {
      imageCache.set(film.posterUrl, (async () => {
        const sources = [...new Set([
          getImageProxyUrl(film.posterUrl.replace('-msmall.', '-large.'), 600),
          getImageProxyUrl(film.posterUrl, 600),
          film.posterUrl
        ])];
        let lastError;
        for (const source of sources) {
          try {
            return await imageFrom(source);
          } catch (error) {
            lastError = error;
          }
        }
        throw lastError;
      })().catch((error) => {
        imageCache.delete(film.posterUrl);
        throw error;
      }));
    }
    return imageCache.get(film.posterUrl);
  }

  function updateExportButtons() {
    download.disabled = !blob || busy;
    share.disabled = !blob || busy;
  }

  async function paint() {
    const current = ++revision;
    blob = null;
    retryImages.hidden = true;
    updateExportButtons();
    const films = selectedFilms();
    const options = { format: format.value, size: Number(size.value), year: year.value, author: author.value, films, images: new Map() };
    const story = format.value === 'story';
    element('dimensions').textContent = story ? '1080 × 1920 px · Vertical 9:16' : '1600 × 1000 px · Horizontal 8:5';
    canvas.setAttribute('aria-label', `Top ${size.value} de ${year.value}: ${films.map((film, index) => `${index + 1}. ${film.title}`).join('; ') || 'sin películas seleccionadas'}`);
    window.topArtwork.draw(canvas, options);
    element('export-status').textContent = films.length === options.size
      ? 'Preparando los carteles...' : `Selecciona ${options.size} películas para descargar la imagen.`;
    const posters = await Promise.allSettled(films.map(loadPoster));
    if (current !== revision) return;
    posters.forEach((result, index) => {
      if (result.status === 'fulfilled' && result.value) options.images.set(films[index].key, result.value);
    });
    window.topArtwork.draw(canvas, options);
    if (films.length !== options.size) return;
    if (posters.some((result) => result.status === 'rejected')) {
      element('export-status').textContent = 'No se han podido cargar todos los carteles. Reintenta para descargar la imagen completa.';
      retryImages.hidden = false;
      return;
    }
    try {
      const result = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.95));
      if (current !== revision) return;
      if (!result) throw new Error('No se pudo generar la imagen.');
      blob = result;
      const file = new File([blob], 'mi-top.jpg', { type: blob.type });
      share.hidden = !(typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] }));
      const missing = films.filter((film) => !film.posterUrl).length;
      element('export-status').textContent = missing
        ? `Imagen lista. ${missing} película(s) sin cartel en la biblioteca se mostrarán con un marcador «Sin cartel».`
        : 'Tu selección está lista para compartir.';
      updateExportButtons();
    } catch (error) {
      if (current !== revision) return;
      element('export-status').textContent = `No se pudo preparar la descarga: ${error.message}`;
      retryImages.hidden = false;
    }
  }

  function render(focus) {
    element('count').textContent = `${selection.length} de ${size.value} seleccionadas`;
    renderCandidates();
    renderSelection(focus);
    save();
    paint();
  }

  async function loadLibrary() {
    const request = ++loadRequest;
    element('editor').setAttribute('aria-busy', 'true');
    ++revision;
    blob = null;
    library = [];
    selection = [];
    year.replaceChildren();
    element('settings').disabled = true;
    search.disabled = true;
    renderCandidates();
    renderSelection();
    element('count').textContent = `0 de ${size.value} seleccionadas`;
    element('draft-status').textContent = '';
    paint();
    const status = element('load-status');
    status.removeAttribute('role');
    status.style.color = '';
    status.textContent = 'Cargando biblioteca...';
    try {
      const response = await fetch(`/api/library?userName=${encodeURIComponent(userName)}&otherVotes=false`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo cargar la biblioteca.');
      if (request !== loadRequest) return;
      const seen = new Set();
      library = (data.ratings || []).flatMap((record) => {
        const title = String(record.title || '').trim();
        const filmYear = String(record.year || '').trim();
        const key = String(record.url || `${title}|${filmYear}`);
        if (!title || !/^\d{4}$/.test(filmYear) || seen.has(key)) return [];
        seen.add(key);
        return [{ key, title, year: filmYear, posterUrl: String(record.posterUrl || '').trim() }];
      }).sort((a, b) => a.title.localeCompare(b.title, 'es'));
      const currentYear = new Date().getFullYear();
      const years = [...new Set(library.flatMap((film) => [
        film.year, ...(Number(film.year) < currentYear ? [String(Number(film.year) + 1)] : [])
      ]))].sort((a, b) => Number(b) - Number(a));
      year.replaceChildren(...years.map((value) => new Option(value, value)));
      const requestedYear = new URLSearchParams(location.search).get('year');
      if (years.includes(requestedYear)) year.value = requestedYear;
      element('settings').disabled = !years.length;
      search.disabled = !years.length;
      status.textContent = years.length ? `Biblioteca de ${userName}. Selecciona tus favoritas para el top anual.` : 'Esta biblioteca no tiene películas con año de estreno.';
      restore();
    } catch (error) {
      if (request !== loadRequest) return;
      showError(error, status, [], loadLibrary);
    } finally {
      if (request === loadRequest) element('editor').setAttribute('aria-busy', 'false');
    }
  }

  year.addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.set('year', year.value);
    history.replaceState(history.state, '', url);
    restore();
  });
  size.addEventListener('change', restore);
  search.addEventListener('input', renderCandidates);
  author.addEventListener('input', () => { save(); paint(); });
  format.addEventListener('change', () => { paint(); });
  retryImages.addEventListener('click', () => { paint(); });
  userSelector.addEventListener('change', () => {
    userName = userSelector.value;
    updateUserNavigation(userName);
    loadLibrary();
  });
  download.addEventListener('click', () => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mi-top-${size.value}-${year.value}-${format.value}.jpg`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  });
  share.addEventListener('click', async () => {
    if (!blob || busy) return;
    const current = revision;
    const file = new File([blob], `mi-top-${size.value}-${year.value}-${format.value}.jpg`, { type: blob.type });
    busy = true;
    updateExportButtons();
    try {
      await navigator.share({ files: [file] });
      if (current === revision) element('export-status').textContent = 'Imagen entregada al menú de compartir. Termina la publicación en la aplicación elegida.';
    } catch (error) {
      if (current === revision) element('export-status').textContent = error.name === 'AbortError'
        ? 'Has cancelado el envío. Tu imagen sigue lista para descargar o compartir.'
        : 'No se ha podido compartir desde este navegador. Descarga la imagen y súbela a la aplicación.';
    } finally {
      busy = false;
      updateExportButtons();
    }
  });

  async function initialize() {
    element('editor').setAttribute('aria-busy', 'true');
    try {
      const config = await initializeUserSelector(userSelector);
      userName = config.userName;
      await loadLibrary();
    } catch (error) {
      element('editor').setAttribute('aria-busy', 'false');
      showError(error, element('load-status'), [], initialize);
    }
  }
  paint();
  initialize();
}());
