(() => {
  const SUPPORTED_LANGUAGES = ['en', 'ru', 'kk'];
  const PAGE = document.body.dataset.page || 'home';
  const TRANSLATIONS = window.I18N || {};
  const LANGUAGE_STORAGE_KEY = 'language';

  function createSafeStorage() {
    return {
      get(key) {
        try {
          return window.localStorage.getItem(key);
        } catch {
          return null;
        }
      },

      set(key, value) {
        try {
          window.localStorage.setItem(key, value);
        } catch {
          // The language still works for the current page.
        }
      }
    };
  }

  const storage = createSafeStorage();

  function getValue(object, path) {
    return path
      .split('.')
      .reduce((value, key) => value && value[key], object);
  }

  function getLanguageFromSearch(search) {
    const language = new URLSearchParams(search).get('lang');

    return SUPPORTED_LANGUAGES.includes(language)
      ? language
      : null;
  }

  function getInitialLanguage() {
    const urlLanguage = getLanguageFromSearch(window.location.search);

    if (urlLanguage) {
      return urlLanguage;
    }

    const savedLanguage = storage.get(LANGUAGE_STORAGE_KEY);

    return SUPPORTED_LANGUAGES.includes(savedLanguage)
      ? savedLanguage
      : 'en';
  }

  function applyTextTranslations(dictionary) {
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const translation = getValue(dictionary, element.dataset.i18n);

      if (translation) {
        element.textContent = translation;
      }
    });
  }

  function applyAttributeTranslations(dictionary) {
    document.querySelectorAll('[data-i18n-attr]').forEach((element) => {
      element.dataset.i18nAttr
        .split(',')
        .forEach((attribute) => {
          const [name, key] = attribute.split(':');
          const translation = getValue(dictionary, key);

          if (translation) {
            element.setAttribute(name, translation);
          }
        });
    });
  }

  function updatePageMetadata(dictionary) {
    const title = dictionary.meta && dictionary.meta[`${PAGE}Title`];
    const description =
      dictionary.meta && dictionary.meta[`${PAGE}Description`];

    if (title) {
      document.title = title;
    }

    const metaDescription = document.querySelector(
      'meta[name="description"]'
    );

    if (metaDescription && description) {
      metaDescription.setAttribute('content', description);
    }
  }

  function updateLanguageButtons(language) {
    document.querySelectorAll('[data-lang]').forEach((button) => {
      const isSelected = button.dataset.lang === language;

      button.setAttribute('aria-pressed', String(isSelected));
    });
  }

  function renderLanguage(language) {
    const dictionary = TRANSLATIONS[language];

    if (!dictionary) {
      return;
    }

    document.documentElement.lang = language;
    applyTextTranslations(dictionary);
    applyAttributeTranslations(dictionary);
    updatePageMetadata(dictionary);
    updateLanguageButtons(language);
    storage.set(LANGUAGE_STORAGE_KEY, language);
  }

  function selectLanguage(language) {
    if (!SUPPORTED_LANGUAGES.includes(language)) {
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.set('lang', language);

    window.history.replaceState({}, '', url);
    renderLanguage(language);
  }

  function setupLanguageSelector() {
    document.querySelectorAll('[data-lang]').forEach((button) => {
      button.addEventListener('click', () => {
        selectLanguage(button.dataset.lang);
      });
    });
  }

  function setupNavigation() {
    const currentLink = document.querySelector(`[data-nav="${PAGE}"]`);

    if (currentLink) {
      currentLink.setAttribute('aria-current', 'page');
    }

    const menuButton = document.querySelector('#menu-toggle');
    const navigation = document.querySelector('#site-nav');

    if (!menuButton || !navigation) {
      return;
    }

    function setMenuOpen(isOpen) {
      navigation.classList.toggle('is-open', isOpen);
      menuButton.setAttribute('aria-expanded', String(isOpen));
    }

    function closeMenu() {
      setMenuOpen(false);
    }

    menuButton.addEventListener('click', () => {
      const isOpen = navigation.classList.contains('is-open');
      setMenuOpen(!isOpen);
    });

    navigation.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (
        event.key === 'Escape' &&
        navigation.classList.contains('is-open')
      ) {
        closeMenu();
        menuButton.focus();
      }
    });
  }

  function initialize() {
    setupLanguageSelector();
    setupNavigation();
    renderLanguage(getInitialLanguage());
  }

  initialize();
})();
