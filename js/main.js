(() => {
  const supportedLanguages = ['en', 'ru', 'kk'];
  const page = document.body.dataset.page || 'home';
  const translations = window.I18N || {};
  const languageStorageKey = 'language';

  // localStorage can throw (blocked storage, some private modes); never let it stop the page.
  const storage = {
    get(key) {
      try { return window.localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, value); } catch { /* language just won't be remembered */ }
    }
  };

  function getValue(object, path) {
    return path.split('.').reduce((value, key) => value && value[key], object);
  }

  function getLanguageFromUrl() {
    const language = new URLSearchParams(window.location.search).get('lang');
    return supportedLanguages.includes(language) ? language : null;
  }

  function getInitialLanguage() {
    const urlLanguage = getLanguageFromUrl();
    if (urlLanguage) return urlLanguage;
    const savedLanguage = storage.get(languageStorageKey);
    return supportedLanguages.includes(savedLanguage) ? savedLanguage : 'en';
  }

  function setAttributeTranslations(dictionary) {
    document.querySelectorAll('[data-i18n-attr]').forEach((element) => {
      element.dataset.i18nAttr.split(',').forEach((attribute) => {
        const [name, key] = attribute.split(':');
        const translation = getValue(dictionary, key);
        if (translation) element.setAttribute(name, translation);
      });
    });
  }

  function renderLanguage(language) {
    const dictionary = translations[language];
    if (!dictionary) return;
    document.documentElement.lang = language;
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const translation = getValue(dictionary, element.dataset.i18n);
      if (translation) element.textContent = translation;
    });
    setAttributeTranslations(dictionary);
    const title = dictionary.meta && dictionary.meta[`${page}Title`];
    const description = dictionary.meta && dictionary.meta[`${page}Description`];
    if (title) document.title = title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta && description) meta.setAttribute('content', description);
    document.querySelectorAll('[data-lang]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === language));
    });
    storage.set(languageStorageKey, language);
  }

  function selectLanguage(language) {
    if (!supportedLanguages.includes(language)) return;
    const url = new URL(window.location.href);
    url.searchParams.set('lang', language);
    window.history.replaceState({}, '', url);
    renderLanguage(language);
  }

  function setupLanguageSelector() {
    document.querySelectorAll('[data-lang]').forEach((button) => {
      button.addEventListener('click', () => selectLanguage(button.dataset.lang));
    });
  }

  function setupNavigation() {
    const currentLink = document.querySelector(`[data-nav="${page}"]`);
    if (currentLink) currentLink.setAttribute('aria-current', 'page');

    const menuButton = document.querySelector('#menu-toggle');
    const navigation = document.querySelector('#site-nav');
    if (!menuButton || !navigation) return;

    const setOpen = (open) => {
      navigation.classList.toggle('is-open', open);
      menuButton.setAttribute('aria-expanded', String(open));
    };

    menuButton.addEventListener('click', () => setOpen(!navigation.classList.contains('is-open')));
    navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
        setOpen(false);
        menuButton.focus();
      }
    });
  }

  setupLanguageSelector();
  setupNavigation();
  renderLanguage(getInitialLanguage());
})();
