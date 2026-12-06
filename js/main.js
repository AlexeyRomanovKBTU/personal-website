(() => {
  const supportedLanguages = ['en', 'ru', 'kk'];
  const page = document.body.dataset.page || 'home';
  const translations = window.I18N;
  const languageStorageKey = 'language';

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
    const savedLanguage = window.localStorage.getItem(languageStorageKey);
    return supportedLanguages.includes(savedLanguage) ? savedLanguage : 'en';
  }

  function setAttributeTranslations(language) {
    document.querySelectorAll('[data-i18n-attr]').forEach((element) => {
      const attributes = element.dataset.i18nAttr.split(',');
      attributes.forEach((attribute) => {
        const [name, key] = attribute.split(':');
        const translation = getValue(translations[language], key);
        if (translation) element.setAttribute(name, translation);
      });
    });
  }

  function renderLanguage(language) {
    const dictionary = translations[language];
    document.documentElement.lang = language;
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const translation = getValue(dictionary, element.dataset.i18n);
      if (translation) element.textContent = translation;
    });
    setAttributeTranslations(language);
    const menuButton = document.querySelector('#menu-toggle');
    if (menuButton && menuButton.getAttribute('aria-expanded') === 'true') {
      menuButton.setAttribute('aria-label', dictionary.menuClose);
    }
    document.title = dictionary.meta[`${page}Title`];
    document.querySelector('meta[name="description"]').setAttribute('content', dictionary.meta[`${page}Description`]);
    document.querySelectorAll('[data-lang]').forEach((button) => {
      const selected = button.dataset.lang === language;
      button.setAttribute('aria-pressed', String(selected));
    });
    window.localStorage.setItem(languageStorageKey, language);
  }

  function selectLanguage(language) {
    if (!supportedLanguages.includes(language)) return;
    const url = new URL(window.location.href);
    url.searchParams.set('lang', language);
    window.history.replaceState({}, '', url);
    currentLanguage = language;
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

    menuButton.addEventListener('click', () => {
      const isOpen = navigation.classList.toggle('is-open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute('aria-label', isOpen ? translations[currentLanguage].menuClose : translations[currentLanguage].menuOpen);
    });

    navigation.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navigation.classList.remove('is-open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', translations[currentLanguage].menuOpen);
      });
    });
  }

  let currentLanguage = getInitialLanguage();
  setupLanguageSelector();
  setupNavigation();
  renderLanguage(currentLanguage);
})();
