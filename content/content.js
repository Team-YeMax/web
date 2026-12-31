(() => {
  if (globalThis.__YEMENYU_CONTENT_LOADED__) {
    return;
  }
  globalThis.__YEMENYU_CONTENT_LOADED__ = true;

  const USER_AGENT_PRESETS = Object.freeze({
    firefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0',
    chrome:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',
    edge: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36 Edg/159.0.0.0',
  });
  const USER_AGENT_PRESET_KEYS = Object.freeze(['firefox', 'chrome', 'edge']);
  const USER_AGENT_DEFAULT_PRESET = 'firefox';
  const USER_AGENT_MAX_LENGTH = 400;

  const ACCENT_DEFAULT = '#007aff';
  const ACCENT_SWATCHES = Object.freeze([
    Object.freeze({ value: '#007aff', label: 'Синий' }),
    Object.freeze({ value: '#42a5f5', label: 'Голубой' }),
    Object.freeze({ value: '#26c6da', label: 'Бирюзовый' }),
    Object.freeze({ value: '#2ecc71', label: 'Зелёный' }),
    Object.freeze({ value: '#8bc34a', label: 'Лаймовый' }),
    Object.freeze({ value: '#f5c542', label: 'Жёлтый' }),
    Object.freeze({ value: '#f5a03a', label: 'Оранжевый' }),
    Object.freeze({ value: '#f05252', label: 'Красный' }),
    Object.freeze({ value: '#ff5c8a', label: 'Розовый' }),
    Object.freeze({ value: '#d946ef', label: 'Пурпурный' }),
    Object.freeze({ value: '#8b5cf6', label: 'Фиолетовый' }),
    Object.freeze({ value: '#6366f1', label: 'Индиго' }),
  ]);

  const FONT_MODES = Object.freeze(['default', 'system', 'custom']);
  const FONT_CUSTOM_MAX_LENGTH = 120;
  const FONT_FILE_FAMILY = 'YeMaxCustomFont';
  const FONT_FILE_DB_NAME = 'yemax-fonts';
  const FONT_FILE_STORE = 'fonts';
  const FONT_FILE_KEY = 'custom';
  const FONT_FILE_MAX_BYTES = 25 * 1024 * 1024;
  const FONT_FILE_EXTENSIONS = Object.freeze(['ttf', 'otf', 'woff2']);
  const DEFAULT_FONT_STACK =
    '-apple-system, BlinkMacSystemFont, Roboto, system-ui, Avenir, Helvetica, Arial, sans-serif';
  const SYSTEM_FONT_STACK =
    'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif';

  const TELEGRAM_CHANNEL_URL = 'https://t.me/YeMaxMod';
  const TELEGRAM_SUPPORT_URL = 'https://t.me/YeMaxSupportBot';
  const GITHUB_RELEASES_URL = 'https://github.com/Team-YeMax/web/releases';
  const PAY_URL = 'https://pay.cloudtips.ru/p/26052c7e';
  const UPDATE_STORAGE_KEY = 'yemaxUpdate';
  const BADGES_TTL_MS = 5 * 60 * 1000;

  const dockLabels = {
    menu: 'Йеменю',
    contacts: 'Контакты',
    calls: 'Звонки',
    chats: 'Чаты',
    settings: 'Настройки',
  };
  const dockKeys = Object.keys(dockLabels);

  function normalizeDock(raw) {
    const order = Array.isArray(raw?.order) ? raw.order.filter((key) => dockKeys.includes(key)) : [];
    const hidden = dockKeys.filter((key) => Array.isArray(raw?.hidden) && raw.hidden.includes(key));
    return {
      order: [...new Set([...order, ...dockKeys])],
      hidden: hidden.length === dockKeys.length ? [] : hidden,
    };
  }

  const ghostOptions = {
    ghostRead: ['Нечиталка', 'Не отправлять отметки о прочтении'],
    ghostTyping: ['Неписалка', 'Скрывать набор текста'],
    ghostSticker: ['Антистикер', 'Скрывать выбор стикера'],
    ghostAudio: ['Антиголосовое', 'Скрывать запись голосового сообщения'],
    ghostCircle: ['Антикружок', 'Скрывать запись видеокружка'],
    ghostOnline: ['Антионлайн', 'Не сообщать об активности при проверке связи'],
  };

  function privacySwitch(key, label, hint = '') {
    return `<label class="row"><span class="row-title">${label}${hint ? '<small>' + hint + '</small>' : ''}</span>
      <span class="toggle"><input type="checkbox" role="switch" data-setting="${key}"><span class="handle" aria-hidden="true"></span></span>
    </label>`;
  }

  const DEFAULTS = Object.freeze({
    ...Object.fromEntries(Object.keys(ghostOptions).map((key) => [key, false])),
    dock: normalizeDock(),
    antiAnalytics: true,
    noAds: true,
    hideSferumFolder: false,
    showProfileId: true,
    showBanners: true,
    showRegistrationDate: true,
    userAgentPreset: USER_AGENT_DEFAULT_PRESET,
    userAgentCustom: '',
    customAccent: false,
    accentColor: ACCENT_DEFAULT,
    fontMode: 'default',
    fontCustom: '',
    fontFile: '',
    avatarRadius: 50,
    snowEffect: false,
    editHistory: false,
    antiDelete: false,
    deletedOpacity: 0.55,
  });
  const DELETED_TRASH_SVG =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 12.2a1 1 0 0 0 1 .8h7a1 1 0 0 0 1-.8L17.5 7M10 11v5.5M14 11v5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const RU_MONTH_INDEX = Object.freeze({
    янв: 0,
    фев: 1,
    мар: 2,
    апр: 3,
    май: 4,
    мая: 4,
    июн: 5,
    июл: 6,
    авг: 7,
    сен: 8,
    окт: 9,
    ноя: 10,
    дек: 11,
  });
  const BTN_ID = 'yemenyu-dock-button';
  const PANEL_ID = 'yemenyu-panel-host';
  const TOAST_ID = 'yemax-toast-host';
  const NO_ADS_CLASS = 'yemenyu-no-ads';
  const HIDDEN_ATTR = 'data-yemenyu-hidden';
  const HIDE_SFERUM_FOLDER_CLASS = 'yemenyu-hide-sferum-folder';
  const HIDDEN_FOLDER_ATTR = 'data-yemenyu-hidden-folder';
  const DOCK_ICON_MASK_DATA_URL =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAQdSURBVGhD7Zlb6GVjGMbHsWlGuDIjOUyYC3Jhys0MRm6cC0VJJBcuHMaEJDUirgySYyRJoeEChZymRqGMJpPDBcppHEfGoZz1e/Ty7nz/Z39r77X2f+/tZv9qtff+1nqf9117fYf3/daCBTNmzJg3knaWdDRwLfAE8DrwBbCjOD4GXgPuB84FlrjO1AGWS7oeeE8diZuS9DhwkutOHGAf4B7gVw9sFICXgaPcz0QAzge+8iDmC/BnPE33N1aAu93xuAFeBPZ03/MiBIHn3NmkyElgfDchaZM7mTTAq5L28lg6A9zn4tMCeMHj6YSki1x02gDrPK5WAPsDv7hgW4BtwId5bPPzbQF+Bw7x+IYCbHCxYQCfAlcDR0halCt0HIuiLc+943bDAJ7y+AaSAXQCWN9m5pC0C3Al8JtrDCJicq1GgDtcYBDAWtcYBrAK+MS1moiYXKOKpIXA5y7QRHQL12hLpA/Az65ZI2Na6Bp9AMe7cRPAK27fFeAy120iYnP7PoAb3bAJ4Bi374qkndoObOAGt+8D2OiGNYA33XZUgDWuXwN41m37ALa6YQ3gqsIm0utbgcNM6wrgnPy+Jroc8IakC+y6ZcAf7sMBNpd2VYDtbujwL6t7Njnwv4tMstA5PK89EXggdIFLgYuBb4CbC/vdY8FzPw7wdc+mkayUBhJzeKzUZndhnluWv5+Of1zSAWkWlduKPG7LtqWF/Zb/PNQBvi99Vol/0g2dLGjmZIqSdsuncEs8kbzuSGBlfn83j/cz2E3AoYXfNjewo/RZpeUT2OJ2QXQPST8Aj0Wg2RbjI57Yw9FVok3SrsApkvbO32270Hb32UfkM27oNN1AkHl8XHN20XYa8GUeG3PajCfwT+oh6aCWg3jrHGc1YqS7oZNbJIsLm8XAGcCBwIPAR5HzlLqS9pB0FnB5dK3yXLS5jxpx86VdlTbrQOxGAPv2bDLbfD7GRvbzFXNVm8nu0yrdjkXW7fsA7nRDJ/v08ortft42DEnXuH4TbVOJGIhDAU52264AJ0TB4to18ikNT+YkHefGNYDr3LYL8Qd0qQliS9I1quQWyrcu4HgulCvsyrKtRuqvd71hdBlX4eQlF3AynVgVCxpwb9G+ATgTODgGaJaUSyP1iPShzTTtjFJSrnORGrG0N20zAn/ldBtF/Y9+vi1R8HQu6oFjXej/Igoej28oXebmSQI84rG1BnjGBadJpCTlat8Z4CYXnRZj2dyVdLoLTwPg0XkHH0Ql5eKTBPgpkjqPY2Sivo2p0B31yG3EU0fZgizJxDAy2G5T5TDiLaI76wE8GaVice15wNt+3SCAz4C7aknhWMj9mkuyCInXpB9IeihWX782yCorkrPbcwbZHIVPDsi38jNewcar2NVRH7jGjBkzuvM3ozB5ET/m9vEAAAAASUVORK5CYII=';
  const SUPPORTER_IMAGE_URL = (() => {
    try {
      return chrome.runtime.getURL('icons/supporter.gif');
    } catch (error) {
      return '';
    }
  })();
  const SUPPORTER_PRELOAD = (() => {
    if (!SUPPORTER_IMAGE_URL || typeof Image !== 'function') {
      return null;
    }
    const image = new Image();
    image.src = SUPPORTER_IMAGE_URL;
    image.decode?.().catch(() => {});
    return image;
  })();
  const AD_RULES = globalThis.YEMENYU_AD_RULES || { selectors: [] };

  const settings = { ...DEFAULTS };
  const normalizeBoolean = (value, fallback) => (typeof value === 'boolean' ? value : fallback);

  let dockObserver = null;
  let dockFrame = 0;
  let adObserver = null;
  let adSweepTimer = 0;
  let panelHost = null;
  let panelShadow = null;
  let panelReturnFocus = null;
  let themeStyleEl = null;
  let updateState = null;
  let updateChecking = false;
  let profileLookupPending = false;
  let profileLookupRequestId = 0;
  let profileLookupTimer = 0;
  let fontSaveTimer = 0;
  let customFontFace = null;
  let customFontLoaded = false;
  let customFontLoadError = '';
  let customFontLoading = null;
  let accentSaveTimer = 0;
  let finishAccentDrag = null;
  let accentHsv = { h: 211, s: 1, v: 1 };
  let supportUserId = '';
  let supportReturnFocus = null;
  let supportStatusTimer = 0;
  let supportCopyTimer = 0;
  let toastHost = null;
  let toastShadow = null;
  let toastTimer = 0;
  let badges = {};
  let badgesFetchedAt = 0;
  let hasBadges = false;
  let badgeDirectory = new Map();
  let badgeImageDirectory = new Map();
  let badgeAliasDirectory = new Map();
  let badgeAnnotateTimer = 0;
  let badgeDirectoryTimer = 0;
  let badgeRefreshTimer = 0;
  let badgeDirectoryLoaded = false;
  let badgeDirectoryLoading = false;
  let badgeViewerId = '';
  let snowCanvas = null;
  let snowContext = null;
  let snowHost = null;
  let snowParticles = [];
  let snowRaf = 0;
  let snowLastTime = 0;
  let snowEnsureTimer = 0;
  let antiDeleteRecords = [];
  let antiDeleteCount = 0;
  let deletedOpacitySaveTimer = 0;

  function normalizeAccentColor(value) {
    if (typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value.trim())) {
      return value.trim().toLowerCase();
    }
    return ACCENT_DEFAULT;
  }

  function sanitizeFontFamily(value) {
    return String(value || '')
      .replace(/[\u0000-\u001f;{}<>]/g, '')
      .trim()
      .slice(0, FONT_CUSTOM_MAX_LENGTH);
  }

  function normalizeFontMode(value) {
    return FONT_MODES.includes(value) ? value : 'default';
  }

  function normalizeDeletedOpacity(value) {
    const number = typeof value === 'number' ? value : Number.parseFloat(value);
    if (!Number.isFinite(number)) {
      return DEFAULTS.deletedOpacity;
    }
    return Math.min(1, Math.max(0.1, number));
  }

  function normalizeUserAgentSettings(raw) {
    const source = raw && typeof raw === 'object' ? raw : {};
    let preset = source.userAgentPreset;
    if (preset !== 'custom' && !USER_AGENT_PRESET_KEYS.includes(preset)) {
      preset = USER_AGENT_DEFAULT_PRESET;
    }
    const custom =
      typeof source.userAgentCustom === 'string'
        ? source.userAgentCustom.slice(0, USER_AGENT_MAX_LENGTH)
        : '';
    if (preset === 'custom' && custom.trim() === '') {
      preset = USER_AGENT_DEFAULT_PRESET;
    }
    return { userAgentPreset: preset, userAgentCustom: custom };
  }

  function applySettingsObject(raw) {
    const source = raw && typeof raw === 'object' ? raw : {};
    settings.dock = normalizeDock(source.dock);
    if (
      source.dock &&
      (source.dock.order?.length !== settings.dock.order.length ||
        source.dock.hidden?.length !== settings.dock.hidden.length)
    ) {
      saveSettings({ dock: settings.dock });
    }
    settings.avatarRadius = Number.isFinite(source.avatarRadius)
      ? Math.max(0, Math.min(50, Math.round(source.avatarRadius)))
      : DEFAULTS.avatarRadius;
    settings.antiAnalytics = normalizeBoolean(source.antiAnalytics, DEFAULTS.antiAnalytics);
    settings.noAds = normalizeBoolean(source.noAds, DEFAULTS.noAds);
    settings.hideSferumFolder = normalizeBoolean(source.hideSferumFolder, DEFAULTS.hideSferumFolder);
    settings.showProfileId = normalizeBoolean(source.showProfileId, DEFAULTS.showProfileId);
    settings.showBanners = source.showBanners !== false;
    settings.showRegistrationDate = normalizeBoolean(
      source.showRegistrationDate,
      DEFAULTS.showRegistrationDate
    );
    const userAgent = normalizeUserAgentSettings(source);
    settings.userAgentPreset = userAgent.userAgentPreset;
    settings.userAgentCustom = userAgent.userAgentCustom;
    settings.customAccent = normalizeBoolean(source.customAccent, DEFAULTS.customAccent);
    settings.accentColor = normalizeAccentColor(source.accentColor);
    settings.fontMode = normalizeFontMode(source.fontMode);
    settings.fontCustom = sanitizeFontFamily(source.fontCustom);
    settings.fontFile = typeof source.fontFile === 'string' ? source.fontFile.slice(0, 255) : '';
    settings.snowEffect = normalizeBoolean(source.snowEffect, DEFAULTS.snowEffect);
    settings.editHistory = source.editHistory === true;
    settings.antiDelete = normalizeBoolean(source.antiDelete, DEFAULTS.antiDelete);
    for (const key of Object.keys(ghostOptions)) settings[key] = source[key] === true;
    settings.deletedOpacity = normalizeDeletedOpacity(source.deletedOpacity);
  }

  function getEffectiveAccentColor() {
    return settings.customAccent ? normalizeAccentColor(settings.accentColor) : ACCENT_DEFAULT;
  }

  function getEffectiveUserAgent() {
    if (settings.userAgentPreset === 'custom') {
      const custom = (settings.userAgentCustom || '').trim();
      if (custom) {
        return custom;
      }
      return USER_AGENT_PRESETS[USER_AGENT_DEFAULT_PRESET];
    }
    return USER_AGENT_PRESETS[settings.userAgentPreset] || USER_AGENT_PRESETS[USER_AGENT_DEFAULT_PRESET];
  }

  function getEffectiveFontStack() {
    if (settings.fontMode === 'system') {
      return SYSTEM_FONT_STACK;
    }
    if (settings.fontMode === 'custom') {
      if (settings.fontFile) {
        if (customFontLoaded) {
          return `"${FONT_FILE_FAMILY}", ${SYSTEM_FONT_STACK}`;
        }
        return DEFAULT_FONT_STACK;
      }
      const custom = sanitizeFontFamily(settings.fontCustom);
      if (custom) {
        return custom;
      }
    }
    return DEFAULT_FONT_STACK;
  }

  function normalizeHexColor(value) {
    let text = String(value || '')
      .trim()
      .toLowerCase();
    if (!text.startsWith('#')) {
      text = `#${text}`;
    }
    if (/^#[0-9a-f]{3}$/.test(text)) {
      text = `#${text[1]}${text[1]}${text[2]}${text[2]}${text[3]}${text[3]}`;
    }
    return /^#[0-9a-f]{6}$/.test(text) ? text : null;
  }

  function hexToRgb(hex) {
    const match = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
    if (!match) {
      return { r: 0, g: 122, b: 255 };
    }
    return {
      r: Number.parseInt(match[1], 16),
      g: Number.parseInt(match[2], 16),
      b: Number.parseInt(match[3], 16),
    };
  }

  function rgbToHsv(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const delta = max - min;
    let h = 0;
    if (delta !== 0) {
      if (max === rn) h = ((gn - bn) / delta) % 6;
      else if (max === gn) h = (bn - rn) / delta + 2;
      else h = (rn - gn) / delta + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    return { h, s: max === 0 ? 0 : delta / max, v: max };
  }

  function hsvToRgb(h, s, v) {
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r = 0;
    let g = 0;
    let b = 0;
    if (h >= 0 && h < 60) {
      r = c;
      g = x;
      b = 0;
    } else if (h < 120) {
      r = x;
      g = c;
      b = 0;
    } else if (h < 180) {
      r = 0;
      g = c;
      b = x;
    } else if (h < 240) {
      r = 0;
      g = x;
      b = c;
    } else if (h < 300) {
      r = x;
      g = 0;
      b = c;
    } else {
      r = c;
      g = 0;
      b = x;
    }
    return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
  }

  function hsvToHex(h, s, v) {
    const rgb = hsvToRgb(h, s, v);
    return `#${[rgb.r, rgb.g, rgb.b].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
  }

  function applyTheme() {
    const root = document.documentElement;
    if (!root) {
      return;
    }
    const accent = getEffectiveAccentColor();
    const rgb = hexToRgb(accent);
    const fontStack = getEffectiveFontStack();
    root.style.setProperty('--yemax-accent', accent);
    root.style.setProperty('--yemax-accent-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`);
    root.style.setProperty('--yemax-font', fontStack);
    root.style.setProperty(
      '--yemax-deleted-opacity',
      String(normalizeDeletedOpacity(settings.deletedOpacity))
    );

    if (!themeStyleEl || !themeStyleEl.isConnected) {
      themeStyleEl = document.createElement('style');
      themeStyleEl.id = 'yemax-theme-vars';
      (document.head || document.documentElement).appendChild(themeStyleEl);
    }
    const fontOverride = settings.fontMode === 'default' ? '' : `--font: ${fontStack} !important;`;
    const hoverColor = `color-mix(in srgb, ${accent} 72%, white)`;
    const pressedColor = `color-mix(in srgb, ${accent} 85%, black)`;
    themeStyleEl.textContent = `:root, html, body, #app, .app { --controls-active: ${accent} !important; --button-primary: ${accent} !important; --stroke-themed: ${accent} !important; --icon-themed: ${accent} !important; --text-themed: ${accent} !important; --background-themed-fade: ${accent}29 !important; --stroke-snap-guide: ${accent} !important; --bubbles-system-button-themed: ${accent} !important; --states-bubbles-system-button-themed-hover: ${hoverColor} !important; --states-bubbles-system-button-themed-pressed: ${pressedColor} !important; --states-bubbles-system-button-themed-disabled: ${accent}7a !important; --counter-themed: ${accent} !important; --tabbar-active: ${accent} !important; --avatar-themed: ${accent} !important; --states-button-primary-hover: ${hoverColor} !important; --states-button-primary-pressed: ${pressedColor} !important; --states-icon-themed-disabled: ${accent}99 !important; ${fontOverride} }`;
  }

  function compactText(element) {
    return (element?.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function findContactsButton(nav) {
    const buttons = nav.querySelectorAll('button');
    for (const button of buttons) {
      if (button.closest(`#${BTN_ID}`)) {
        continue;
      }
      const title = button.querySelector('.title');
      if ((button.getAttribute('aria-label') || compactText(title || button)) === 'Контакты') {
        return button;
      }
    }
    return null;
  }

  function findSettingsButton(nav) {
    const buttons = nav.querySelectorAll('button');
    for (const button of buttons) {
      if (button.closest(`#${BTN_ID}`)) {
        continue;
      }
      const title = button.querySelector('.title');
      if ((button.getAttribute('aria-label') || compactText(title || button)) === 'Настройки') {
        return button;
      }
    }
    return null;
  }

  function makeDockIconSpan() {
    const span = document.createElement('span');
    span.className = 'yemenyu-dock-icon';
    span.setAttribute('aria-hidden', 'true');
    span.style.cssText = [
      'display:block',
      'width:24px',
      'height:24px',
      'background-color:currentColor',
      `-webkit-mask:url("${DOCK_ICON_MASK_DATA_URL}") center/24px 24px no-repeat`,
      `mask:url("${DOCK_ICON_MASK_DATA_URL}") center/24px 24px no-repeat`,
    ].join(';');
    return span;
  }

  function installDockIcon(dockButton) {
    const holder =
      dockButton.querySelector('.icon div[style*="width"]') ||
      dockButton.querySelector('.icon > div') ||
      dockButton.querySelector('.icon');
    if (!holder) {
      return;
    }
    holder.replaceChildren(makeDockIconSpan());
    dockButton.dataset.yemenyuIcon = 'mask';
  }

  function createDockButton(settingsButton, key) {
    const button = settingsButton.cloneNode(true);
    for (const icon of button.querySelectorAll('[data-ym-picture]')) {
      icon.removeAttribute('data-ym-picture');
      icon.style.removeProperty('--ym-picture');
    }
    button.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
    const label = dockLabels[key];
    button.id = key === 'menu' ? BTN_ID : BTN_ID + '-' + key;
    button.type = 'button';
    button.dataset.yemenyu = '1';
    button.removeAttribute('aria-labelledby');
    button.removeAttribute('aria-haspopup');
    button.removeAttribute('aria-expanded');
    button.removeAttribute('aria-controls');
    button.setAttribute('aria-label', key === 'menu' ? 'Йеменю — настройки расширения' : label);
    button.setAttribute('title', label);
    button.classList.remove('button--active');

    const title = button.querySelector('.title');
    if (title) {
      title.textContent = label;
    } else {
      const textNode = [...button.childNodes].find(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim()
      );
      if (textNode) {
        textNode.textContent = ' ' + label;
      } else {
        const span = document.createElement('span');
        span.className = 'title';
        span.textContent = label;
        button.appendChild(span);
      }
    }

    if (key === 'menu') installDockIcon(button);
    else {
      const icon = button.querySelector('.icon') || button.querySelector('svg');
      if (icon) icon.innerHTML = dockIcon(key);
    }

    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (key === 'menu') return togglePanel(button);
      closePanel();
      const all = [...document.querySelectorAll('.folders .item')].find(
        (item) => normalizeFolderTitle(getFolderItemTitle(item)) === 'все'
      );
      all?.querySelector('button')?.click();
    });

    return button;
  }

  function dockIcon(key) {
    const paths = {
      chats: 'M5 19l-2 2 1-6a9 9 0 1 1 3 4Z M8 12h.2M12 12h.2M16 12h.2',
      contacts: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 20a8 6 0 0 1 16 0',
      calls: 'M4 3h4l2 5-2 2q2 4 6 6l2-2 5 2v4Q6 23 3 5Z',
      settings:
        'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M12 2v2m0 16v2M2 12h2m16 0h2',
      menu: 'M4 5h16M4 12h16M4 19h16',
    };
    return (
      '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      paths[key] +
      '"/></svg>'
    );
  }

  function syncDockEditor() {
    const list = panelShadow?.querySelector('.dock-list');
    if (!list) return;
    const { order, hidden } = settings.dock;
    order.forEach((key, index) => {
      const row = list.querySelector('[data-tab="' + key + '"]');
      row.style.order = index;
      row.classList.toggle('first-tab', index === 0);
      const input = row.querySelector('input');
      input.checked = !hidden.includes(key);
      input.disabled = input.checked && hidden.length === order.length - 1;
      row.querySelector('[data-move="-1"]').disabled = index === 0;
      row.querySelector('[data-move="1"]').disabled = index === order.length - 1;
    });
  }

  function bindDockEditor() {
    const list = panelShadow.querySelector('.dock-list');
    function commit(dock) {
      settings.dock = normalizeDock(dock);
      saveSettings({ dock: settings.dock });
      ensureDockButton();
      syncDockEditor();
    }
    list.addEventListener('change', (event) => {
      const key = event.target.closest('[data-tab]').dataset.tab;
      const { order, hidden } = settings.dock;
      commit({ order, hidden: event.target.checked ? hidden.filter((id) => id !== key) : [...hidden, key] });
    });
    list.addEventListener('click', (event) => {
      const move = event.target.closest('[data-move]');
      if (!move) return;
      const order = [...settings.dock.order];
      const index = order.indexOf(move.closest('[data-tab]').dataset.tab);
      const target = index + Number(move.dataset.move);
      if (!order[target]) return;
      [order[index], order[target]] = [order[target], order[index]];
      commit({ ...settings.dock, order });
    });
    panelShadow.querySelector('.dock-reset').onclick = () => commit(DEFAULTS.dock);
  }

  function getDock() {
    return [...document.querySelectorAll('nav, [role="navigation"]')].find(
      (nav) => nav.getClientRects().length && findContactsButton(nav) && findSettingsButton(nav)
    );
  }

  function ensureDockButton() {
    const nav = getDock();
    if (!nav) {
      return;
    }
    const contacts = findContactsButton(nav);
    if (!contacts || !contacts.parentElement) {
      return;
    }
    const settingsButton = findSettingsButton(nav);
    const compact = nav.getBoundingClientRect().height <= 120;
    const slotFor = (button) => {
      let slot = button;
      while (!slot.parentElement.contains(settingsButton) || !slot.parentElement.contains(contacts)) {
        slot = slot.parentElement;
      }
      return slot;
    };
    const first = slotFor(contacts);
    const group = first.parentElement;
    const slots = new Map([
      ['contacts', first],
      ['settings', slotFor(settingsButton)],
    ]);
    for (const button of group.querySelectorAll('button:not([data-yemenyu])')) {
      const title =
        button.getAttribute('aria-label') || compactText(button.querySelector('.title') || button);
      if (title.startsWith('Звонки')) slots.set('calls', slotFor(button));
      if (title.startsWith('Чаты')) slots.set('chats', slotFor(button));
    }
    for (const key of ['menu', 'chats']) {
      const id = key === 'menu' ? BTN_ID : BTN_ID + '-' + key;
      let button = document.getElementById(id);
      const needed = !slots.has(key) && (key !== 'chats' || compact);
      if (button && (!group.contains(button) || !needed)) {
        (button.closest('.yemenyu-slot') || button).remove();
        button = null;
      }
      if (!needed) continue;
      if (!button) {
        button = createDockButton(settingsButton, key);
        if (first === contacts) first.before(button);
        else {
          const wrapper = first.cloneNode(false);
          wrapper.removeAttribute('id');
          wrapper.classList.add('yemenyu-slot');
          wrapper.append(button);
          first.before(wrapper);
        }
      }
      slots.set(key, slotFor(button));
    }
    group.classList.toggle('yemax-compact-dock', compact);
    settings.dock.order.forEach((key, index) => {
      const slot = slots.get(key);
      if (!slot) return;
      slot.style.order = String(index);
      slot.classList.toggle('yemax-tab-hidden', settings.dock.hidden.includes(key));
    });
    syncScreenBounds();
  }

  function syncNavigation(){
    applyFolderVisibility();
    globalThis.ymDesktop?.syncSettingsLinks?.();
    ensureDockButton();
  }

  function scheduleEnsureDockButton() {
    if (!window.document || document.hidden || dockFrame) return;
    dockFrame=requestAnimationFrame(()=>{
      dockFrame=0;
      if(!document.hidden)syncNavigation();
    });
  }

  function onNavigationChange(records){
    if(!window.document||document.hidden)return;
    const roots='nav,[role="navigation"],.folders,.tabs,[role="tablist"],.settingsTab,aside,[role="complementary"],#aside-header-title';
    for(const record of records){
      const target=record.target.nodeType===1?record.target:record.target.parentElement;
      if(target?.closest('.history,.yemax-profile-details'))continue;
      if(target?.closest('nav,[role="navigation"],.folders,.tabs,[role="tablist"],.settingsTab')||
          (location.pathname.startsWith('/:settings')&&target?.closest('aside,[role="complementary"]'))||
          [...record.addedNodes].some(node=>node.nodeType===1&&(node.matches(roots)||node.querySelector(roots)))){
        syncNavigation();
        if(!document.getElementById(BTN_ID))scheduleEnsureDockButton();
        return;
      }
    }
  }

  function startDockObserver() {
    if (dockObserver || !document.documentElement) {
      return;
    }
    dockObserver = new MutationObserver(onNavigationChange);
    window.addEventListener('resize', scheduleEnsureDockButton);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        dockObserver.disconnect();
        cancelAnimationFrame(dockFrame);
        dockFrame = 0;
        stopAdObserver();
        if (archiveKey) resetDeletedView();
        return;
      }
      dockObserver.observe(document.documentElement, { childList: true, subtree: true, characterData:true });
      scheduleEnsureDockButton();
      applyNoAds();
    });
    dockObserver.observe(document.documentElement, { childList: true, subtree: true, characterData:true });
    syncNavigation();
  }

  function collectAdElements() {
    const found = new Set();
    for (const selector of AD_RULES.selectors || []) {
      try {
        document.querySelectorAll(selector).forEach((element) => found.add(element));
      } catch (error) {}
    }
    if (typeof AD_RULES.findAds === 'function') {
      try {
        const extra = AD_RULES.findAds(document) || [];
        for (const element of extra) {
          if (element instanceof Element) {
            found.add(element);
          }
        }
      } catch (error) {}
    }
    return found;
  }

  function sweepAds() {
    if (!settings.noAds || !document.documentElement) {
      return;
    }
    for (const element of collectAdElements()) {
      if (!element.isConnected || element.closest(`#${PANEL_ID}`)) {
        continue;
      }
      if (!element.hasAttribute(HIDDEN_ATTR)) {
        element.setAttribute(HIDDEN_ATTR, '1');
      }
    }
  }

  function restoreHiddenAds() {
    document.querySelectorAll(`[${HIDDEN_ATTR}]`).forEach((element) => {
      element.removeAttribute(HIDDEN_ATTR);
    });
  }

  function scheduleAdSweep() {
    if (adSweepTimer || !settings.noAds) {
      return;
    }
    adSweepTimer = window.setTimeout(() => {
      adSweepTimer = 0;
      sweepAds();
    }, 80);
  }

  function startAdObserver() {
    if (document.hidden || adObserver || !document.documentElement) {
      return;
    }
    adObserver = new MutationObserver(scheduleAdSweep);
    adObserver.observe(document.documentElement, { childList: true, subtree: true });
  }

  function stopAdObserver() {
    if (adObserver) {
      adObserver.disconnect();
      adObserver = null;
    }
    if (adSweepTimer) {
      window.clearTimeout(adSweepTimer);
      adSweepTimer = 0;
    }
  }

  function applyNoAds() {
    const root = document.documentElement;
    if (!root) {
      return;
    }
    root.classList.toggle(NO_ADS_CLASS, settings.noAds);
    if (settings.noAds) {
      startAdObserver();
      sweepAds();
      scheduleAdSweep();
    } else {
      stopAdObserver();
      restoreHiddenAds();
    }
  }

  function normalizeFolderTitle(value) {
    return String(value || '')
      .replace(/[\u200b-\u200d\ufeff]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase()
      .replace(/ё/g, 'е');
  }

  function getFolderItemTitle(item) {
    if (!item) {
      return '';
    }
    const titled = item.querySelector('[id$="-folder-title"]');
    if (titled) {
      return titled.textContent || '';
    }
    const title = item.querySelector('.title');
    if (!title) {
      return '';
    }
    const clone = title.cloneNode(true);
    clone.querySelectorAll('.counter').forEach((node) => node.remove());
    return clone.textContent || '';
  }


  function applyFolderVisibility() {
    const root = document.documentElement;
    if (!root) return;
    root.classList.toggle(HIDE_SFERUM_FOLDER_CLASS, settings.hideSferumFolder);
    const old = new Set(document.querySelectorAll('[' + HIDDEN_FOLDER_ATTR + ']'));
    if (settings.hideSferumFolder) {
      const selector = '.folders .item, [role="tab"], .tabs .tab, .tabs .item, .tabs button, .tabs [role="button"], .folders button, .folders .tab, [role="tablist"] button, .tab, .folder, .folderTab, [id$="-folder-title"], [class*="folder" i] [role="button"], [class*="tabs" i] button';
      const controls = new Set();
      for (const node of document.querySelectorAll(selector)) {
        const control = node.closest('.folders .item, [role="tab"], .tabs .item, .tab') || node.closest('button, [role="button"], .tab, .folderTab, .folder') || node;
        controls.add(control);
      }
      const names = new Map();
      for (const control of controls) {
        const name = normalizeFolderTitle(getFolderItemTitle(control) || control.textContent || control.getAttribute('aria-label'))
          .replace(/^[^а-яa-z0-9]+/u,'').replace(/\s*\(?[0-9]+\+?\)?$/, '').trim();
        if (name === 'сферум' || name === 'все') names.set(control,name);
      }
      const button = item => item.matches('button,[role="button"],[role="tab"]') ? item : item.querySelector('button,[role="button"]') || item;
      for (const [item,name] of names) {
        if (name !== 'сферум') continue;
        const group = item.closest('.folders,[role="tablist"],.tabs,[class*="folders" i],[class*="tabs" i]') || item.parentElement;
        const all = [...names.keys()].find(other => names.get(other)==='все' && group?.contains(other));
        if (!all && !item.closest('.folders,[class*="folder" i],.tabs,[role="tablist"]') && !item.matches('[role="tab"]')) continue;
        const wrapper = item.closest('[role="listitem"]');
        const target = wrapper && !wrapper.contains(group) && !(all && wrapper.contains(all)) ? wrapper : item;
        if (!old.delete(target)) target.setAttribute(HIDDEN_FOLDER_ATTR, 'sferum');
        const active = '.button--active,.active,.tab--active,[aria-selected="true"],[aria-current="page"]';
        if (all && (item.matches(active) || button(item).matches(active)) && !button(all).matches(active)) button(all).click();
      }
    }
    for (const target of old) target.removeAttribute(HIDDEN_FOLDER_ATTR);
  }

  function applyAll() {
    const root = document.documentElement;
    if (root) {
      root.setAttribute('data-yemenyu-anti-analytics', settings.antiAnalytics ? '1' : '0');
      root.setAttribute('data-yemenyu-user-agent', getEffectiveUserAgent());
      applyTheme();
      syncAvatarRadius();
      try {
        document.dispatchEvent(new Event('yemenyu:user-agent-changed'));
      } catch (error) {}
    }
    applyNoAds();
    applyFolderVisibility();
    ensureDockButton();
    applySnowEffect();
    applyAntiDeleteControl();
    renderProfileDetails();
  }

  function getDockLeft() {
    const nav = getDock();
    if (!nav) {
      return 0;
    }
    const rect = nav.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 120 && rect.left <= 4 && rect.width <= 180) {
      return Math.round(rect.right);
    }
    return 0;
  }

  function syncScreenBounds() {
    if (!panelHost) {
      return;
    }
    panelHost.style.setProperty('--yemenyu-dock-left', `${getDockLeft()}px`);
  }

  const ICONS = {
    palette:
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.2-.3-.4-.5-.8-.5-1.3 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="7.5" cy="11.5" r="1.2" fill="currentColor"/><circle cx="10" cy="8" r="1.2" fill="currentColor"/><circle cx="14.5" cy="8" r="1.2" fill="currentColor"/><circle cx="17" cy="11" r="1.2" fill="currentColor"/></svg>',
    refresh:
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.8-3.5L4 9M4 5v4h4M4 13a8 8 0 0 0 14.8 3.5L20 15M20 19v-4h-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chevron:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="3" stroke="currentColor" stroke-width="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    coins:
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><ellipse cx="12" cy="6" rx="7" ry="3" stroke="currentColor" stroke-width="2"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" stroke="currentColor" stroke-width="2"/></svg>',
    receipt:
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3" stroke="currentColor" stroke-width="2"/><path d="M8 8h8M8 12h8M8 16h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    fontDefault:
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" stroke-width="2"/><path d="M8 8h8M12 8v8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    fontSystem:
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M10 15l2-6 2 6M10.7 13h2.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fontCustom:
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M6 3h9l4 4v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M15 3v4h4M8 13h7M11.5 10v8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    close:
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  };

  function radioIndicatorMarkup() {
    return '<span class="radio-indicator" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"></circle><circle cx="12" cy="12" r="7" class="radio-pin" fill="currentColor"></circle></svg></span>';
  }

  function panelStyles() {
    return `
      :host {
        all: initial;
        --ym-page: var(--background-primary, #0f0f12);
        --ym-card: var(--background-secondary, #25262d);
        --ym-text: var(--text-primary, #fff);
        --ym-muted: color-mix(in srgb, var(--ym-text) 74%, var(--ym-card));
        --ym-header: var(--background-primary, #17181c);
        --ym-field: color-mix(in srgb, var(--ym-card) 45%, var(--ym-page));
        --ym-hover: color-mix(in srgb, var(--ym-text) 9%, var(--ym-card));
      }
      *, *::before, *::after {
        box-sizing: border-box;
      }
      [hidden] {
        display: none !important;
      }
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      .screen {
        position: fixed;
        top: 0;
        right: 0;
        bottom: 0;
        left: var(--yemenyu-dock-left, 77px);
        z-index: 2147483000;
        display: flex;
        flex-direction: column;
        background: var(--ym-page);
        color: var(--ym-text);
        pointer-events: auto;
        font-family: var(--yemax-font, -apple-system, BlinkMacSystemFont, Roboto, system-ui, Avenir, Helvetica, Arial, sans-serif);
        -webkit-font-smoothing: antialiased;
        animation: yemenyu-screen-in 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .topbar {
        position: relative;
        flex: 0 0 65px;
        height: 65px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 12px 16px;
        background: var(--ym-header);
        border-bottom: 1px solid color-mix(in srgb, var(--ym-text) 6%, transparent);
        z-index: 2;
      }
      .title {
        margin: 0;
        font-size: 16px;
        line-height: 20px;
        font-weight: 600;
        letter-spacing: 0.1px;
        color: var(--ym-text);
        text-align: center;
        white-space: nowrap;
      }
      .close {
        position: absolute;
        right: 14px;
        top: 50%;
        transform: translateY(-50%);
        width: 36px;
        height: 36px;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: transparent;
        color: var(--ym-muted);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.15s ease, color 0.15s ease;
      }
      .close:hover {
        background: color-mix(in srgb, var(--ym-text) 8%, transparent);
        color: var(--ym-text);
      }
      .close:focus-visible {
        outline: 2px solid var(--yemax-accent, #007aff);
        outline-offset: 2px;
      }
      .close svg {
        display: block;
        width: 20px;
        height: 20px;
      }
      .scroll {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        overflow-x: hidden;
        padding: 24px 24px 56px;
        scrollbar-width: thin;
        scrollbar-color: color-mix(in srgb, var(--ym-text) 16%, transparent) transparent;
      }
      .scroll::-webkit-scrollbar {
        width: 8px;
      }
      .scroll::-webkit-scrollbar-thumb {
        background: color-mix(in srgb, var(--ym-text) 16%, transparent);
        border-radius: 999px;
      }
      .column {
        width: 100%;
        max-width: 640px;
        margin: 0 auto;
      }
      .card, .accent-card, .ua-field-card, .font-custom-card {
        background: var(--ym-card);
        border-radius: 26px;
        overflow: hidden;
      }
      .profile-id-card {
        padding: 12px 16px;
      }
      .profile-id-form {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .profile-id-input {
        flex: 1 1 auto;
        min-width: 0;
        height: 44px;
        padding: 0 14px;
        margin: 0;
        border: 1px solid color-mix(in srgb, var(--ym-text) 8%, transparent);
        border-radius: 14px;
        outline: none;
        background: var(--ym-field);
        color: var(--ym-text);
        font-family: inherit;
        font-size: 16px;
        line-height: 20px;
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }
      .profile-id-input::placeholder {
        color: var(--ym-muted);
      }
      .profile-id-input:focus-visible {
        border-color: rgba(var(--yemax-accent-rgb, 0, 122, 255), 0.7);
        box-shadow: 0 0 0 2px rgba(var(--yemax-accent-rgb, 0, 122, 255), 0.2);
      }
      .profile-id-input:read-only {
        opacity: 0.65;
        cursor: default;
      }
      .profile-id-button {
        flex: 0 0 44px;
        width: 44px;
        height: 44px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        border: 0;
        border-radius: 14px;
        background: var(--yemax-accent, #007aff);
        color: #ffffff;
        cursor: pointer;
        transition: filter 0.15s ease, opacity 0.15s ease, transform 0.12s ease;
      }
      .profile-id-button:hover:not(:disabled) {
        filter: brightness(1.08);
      }
      .profile-id-button:active:not(:disabled) {
        transform: scale(0.96);
      }
      .profile-id-button:disabled {
        opacity: 0.55;
        cursor: default;
      }
      .profile-id-button:focus-visible {
        outline: 2px solid var(--yemax-accent, #007aff);
        outline-offset: 2px;
      }
      .profile-id-button svg {
        display: block;
        width: 20px;
        height: 20px;
      }
      .profile-id-status {
        min-height: 18px;
        margin-top: 8px;
        font-size: 13px;
        line-height: 18px;
        color: var(--ym-muted);
      }
      .profile-id-status:empty {
        min-height: 0;
        margin-top: 0;
      }
      .profile-id-status[data-error="1"] {
        color: color-mix(in srgb, #ff5757 70%, var(--ym-text));
      }
      .ua-field-card {
        margin-top: 12px;
      }
      .ua-custom-hint {
        margin: 0 0 10px;
        font-size: 13px;
        line-height: 18px;
        font-weight: 400;
        color: var(--ym-muted);
      }
      .snow-card {
        margin-top: 12px;
      }
      .privacy-card small,.privacy-card summary span {display:block;color:var(--ym-muted);font-size:13px;font-weight:400;line-height:18px;margin-top:3px}
      .privacy-card .deleted-control {padding:12px 16px}
      .privacy-card .deleted-control-head,.archive-nav {display:flex;justify-content:space-between;align-items:center}
      .privacy-card output {color:var(--yemax-accent)}
      .deleted-slider {width:100%;margin:12px 0;accent-color:var(--yemax-accent);cursor:pointer}
      .archive summary {padding:14px 16px;cursor:pointer}
      .archive summary span {display:inline;float:right}
      .archive-list {max-height:300px;overflow:auto;padding:0 16px;font-size:14px}
      .privacy-card button {font:inherit;cursor:pointer;color:var(--yemax-accent);background:none;border:0;padding:14px 16px}
      .privacy-card button:disabled {opacity:.45;cursor:default}
      .privacy-card [data-yemenyu-deleted-clear] {width:100%;color:#ff534d;text-align:left;border-top:1px solid #80808033}
      .privacy-card [role=status]:not(:empty) {padding:0 16px 14px;font-size:13px}
      .yemax-deleted-bubble {padding:10px 12px;border-radius:14px;background:#8882;white-space:pre-wrap;overflow-wrap:anywhere;margin:6px 0}
      .yemax-deleted-bubble.preview {opacity:var(--yemax-deleted-opacity,.55);font-size:14px}
      .yemax-deleted-mark {color:#ff3838;vertical-align:middle;display:inline-flex}
      .yemax-deleted-time {text-align:right;font-size:12px}
      .yemax-deleted-time svg {margin-right:5px}
      .row {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        min-height: 60px;
        padding: 4px 16px;
        margin: 0;
        cursor: pointer;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
        transition: background 0.15s ease;
      }
      .row:only-child {
        min-height: 64px;
      }
      .row:hover {
        background: color-mix(in srgb, var(--ym-text) 2.5%, transparent);
      }
      .row + .row::before {
        content: "";
        position: absolute;
        top: 0;
        left: 16px;
        right: 16px;
        height: 1px;
        background: color-mix(in srgb, var(--ym-text) 8%, transparent);
        pointer-events: none;
      }
      .row-title {
        flex: 1 1 auto;
        min-width: 0;
        padding: 8px 0;
        font-size: 16px;
        line-height: 20px;
        font-weight: 500;
        color: var(--ym-text);
      }
      .row-icon {
        flex: 0 0 24px;
        width: 24px;
        height: 24px;
        margin-right: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--ym-muted);
      }
      .row-icon svg {
        display: block;
        width: 24px;
        height: 24px;
      }
      .yemax-supporter {
        display: block;
        width: 24px;
        height: 24px;
        object-fit: contain;
        flex: 0 0 auto;
      }
      .row-chevron {
        flex: 0 0 20px;
        width: 20px;
        height: 20px;
        margin-left: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--ym-muted);
        transition: transform 0.2s ease;
      }
      .link-row {
        width: 100%;
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: left;
        text-decoration: none;
      }
      .link-row:hover {
        background: color-mix(in srgb, var(--ym-text) 3%, transparent);
      }
      .link-row:disabled {
        opacity: 0.55;
        cursor: default;
      }
      .link-row .row-title {
        display: block;
      }
      [data-yeicons] summary {list-style:none}
      [data-yeicons] summary::after {content:"";width:7px;height:7px;border:solid var(--ym-muted);border-width:0 2px 2px 0;transform:rotate(45deg)}
      [data-yeicons] details[open] summary::after {transform:rotate(135deg)}
      [data-yeicons] label {display:flex;align-items:center;justify-content:space-between;flex:1;cursor:pointer}
      [data-yeicons] div>label {padding:12px 16px}
      [data-yeicons] small,.ym-addons small {font-size:13px;color:var(--ym-muted)}
      [data-yeicons] label small {display:flex;gap:8px;margin-top:5px}
      [data-yeicons] i {width:20px;height:20px}
      [data-yeicons] .remove,.ym-addons button:not(.row) {border:none;background:none;cursor:pointer;padding:12px 0;color:var(--yemax-accent)}
      [data-yeicons] .remove,.ym-addon-error {color:#eb5252}
      .ym-addon-error:empty {display:none}
      .ym-addons>details,.ym-addons>div:not(:empty) {padding:12px 16px;overflow-wrap:anywhere}
      .ym-addons summary {cursor:pointer;font-weight:500;line-height:32px}
      .ym-addons details small,.ym-addons h3~small {display:block;margin:6px 0}
      .ym-addons button:not(.row) {margin-right:14px}
      .ym-addons img {max-width:100%;width:64px;border-radius:10px}
      .ym-addons pre {white-space:pre-wrap;max-height:200px;overflow:auto}
      .ym-addons input:not([type]),.ym-addons select,[data-yeicons] select {padding:10px;border:none;border-radius:10px;background:color-mix(in srgb,var(--ym-text) 7%,transparent);color:inherit;max-width:100%}
      .ym-addons .link-row,[data-yeicons] .add {box-shadow:inset 0 1px color-mix(in srgb,var(--ym-text) 8%,transparent)}
      .ym-addons .link-row .row-title,[data-yeicons] .add .row-title {color:var(--yemax-accent)}
      .toggle {
        position: relative;
        flex: 0 0 52px;
        width: 52px;
        height: 32px;
      }
      .toggle input {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        opacity: 0;
        cursor: pointer;
        z-index: 2;
      }
      .handle {
        position: absolute;
        inset: 0;
        width: 52px;
        height: 32px;
        border-radius: 9999px;
        background: color-mix(in srgb, var(--ym-text) 22%, transparent);
        transition: background 0.2s ease;
        pointer-events: none;
      }
      .handle::after {
        content: "";
        position: absolute;
        top: 4px;
        left: 4px;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: #ffffff;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
        transition: transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .toggle input:checked + .handle {
        background: var(--yemax-accent, #007aff);
      }
      .toggle input:checked + .handle::after {
        transform: translateX(20px);
      }
      .toggle input:focus-visible + .handle {
        outline: 2px solid var(--yemax-accent, #4b9bff);
        outline-offset: 3px;
      }
      .section-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-top: 28px;
        padding: 4px 0 4px 16px;
        min-height: 40px;
      }
      .section-title {
        margin: 0;
        padding-right: 16px;
        flex: 1 1 auto;
        min-width: 0;
        font-size: 17px;
        line-height: 24px;
        font-weight: 600;
        color: var(--ym-muted);
      }
      .section-note {
        flex: 0 0 auto;
        padding-right: 16px;
        font-size: 13px;
        line-height: 18px;
        font-weight: 400;
        color: var(--ym-muted);
        white-space: nowrap;
      }
      .section-note--accent {
        color: var(--yemax-accent, #4b9bff);
      }
      .ua-row {
        min-height: 60px;
      }
      .ua-row .row-title {
        padding: 8px 0;
      }
      .ua-row .after, .font-row .after {
        flex: 0 0 24px;
        width: 24px;
        height: 56px;
        margin-left: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--ym-muted);
      }
      .radio-wrap {
        position: relative;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .radio-wrap input {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        opacity: 0;
        cursor: pointer;
        z-index: 2;
      }
      .radio-indicator {
        display: flex;
        flex-shrink: 0;
        color: color-mix(in srgb, var(--ym-text) 45%, transparent);
        transition: color 0.15s;
        pointer-events: none;
      }
      .radio-indicator svg {
        display: block;
        width: 24px;
        height: 24px;
      }
      .radio-pin {
        transform-origin: 50% center;
        transition: transform 0.3s ease-in-out;
        transform: scale(0);
      }
      .radio-wrap input:checked ~ .radio-indicator {
        color: var(--yemax-accent, #007aff);
      }
      .radio-wrap input:checked ~ .radio-indicator .radio-pin {
        transform: none;
      }
      .radio-wrap input:focus-visible ~ .radio-indicator {
        outline: 2px solid var(--yemax-accent, #4b9bff);
        outline-offset: 3px;
        border-radius: 50%;
      }
      .ua-cell {
        padding: 4px 16px;
      }
      .ua-cell-content {
        padding: 8px 0;
        display: flex;
        flex-direction: column;
      }
      .ua-textarea-wrap {
        display: flex;
        gap: 12px;
        width: 100%;
        min-width: 200px;
        border-radius: 16px;
        position: relative;
      }
      .ua-textarea {
        flex: 1 1 0%;
        width: 100%;
        min-width: 0;
        height: 92px;
        min-height: 92px;
        padding: 16px 0;
        margin: 0;
        border: 0;
        outline: none;
        resize: none;
        overflow-y: auto;
        overflow-wrap: break-word;
        background: transparent;
        color: var(--ym-text);
        caret-color: var(--yemax-accent, #007aff);
        font-family: inherit;
        font-size: 16px;
        line-height: 20px;
        font-weight: 400;
        letter-spacing: 0.15px;
        scrollbar-width: thin;
      }
      .ua-textarea::placeholder, .font-custom-input::placeholder {
        color: var(--ym-muted);
      }
      .ua-textarea:focus-visible {
        outline: 2px solid rgba(var(--yemax-accent-rgb, 0, 122, 255), 0.6);
        outline-offset: 2px;
        border-radius: 8px;
      }
      .ua-counter-wrap {
        flex: 0 0 auto;
        align-self: flex-end;
        padding-bottom: 12px;
        pointer-events: none;
      }
      .ua-counter {
        color: var(--ym-muted);
        font-size: 11px;
        line-height: 16px;
        font-weight: 400;
        letter-spacing: 0.3px;
        white-space: nowrap;
      }
      .accent-card {
        padding: 16px 16px 18px;
      }
      .accent-head {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 32px;
      }
      .accent-icon {
        flex: 0 0 24px;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--ym-muted);
      }
      .accent-title {
        flex: 1 1 auto;
        min-width: 0;
        font-size: 17px;
        line-height: 24px;
        font-weight: 600;
        color: var(--ym-text);
      }
      .accent-toggle {
        flex: 0 0 52px;
      }
      .accent-swatches {
        display: grid;
        grid-template-columns: repeat(12, minmax(0, 1fr));
        gap: 8px;
        align-items: center;
        margin-top: 14px;
        transition: opacity 0.15s ease;
      }
      .accent-card.is-disabled .accent-swatches {
        opacity: 0.45;
      }
      .accent-swatch {
        appearance: none;
        width: 100%;
        max-width: 46px;
        aspect-ratio: 1 / 1;
        padding: 3px;
        border: 3px solid transparent;
        border-radius: 50%;
        background: var(--ym-page);
        display: flex;
        align-items: center;
        justify-content: center;
        justify-self: center;
        cursor: pointer;
        transition: border-color 0.15s ease, transform 0.12s ease;
      }
      .accent-swatch:hover {
        transform: scale(1.06);
      }
      .accent-swatch.is-selected {
        border-color: var(--yemax-accent, #007aff);
      }
      .accent-swatch:focus-visible {
        outline: 2px solid var(--yemax-accent, #4b9bff);
        outline-offset: 2px;
      }
      .accent-swatch-circle {
        display: block;
        width: 100%;
        height: 100%;
        border-radius: 50%;
      }
      .accent-picker {
        margin-top: 16px;
        display: flex;
        flex-direction: column;
        gap: 14px;
        transition: opacity 0.15s ease;
      }
      .accent-card.is-disabled .accent-picker {
        opacity: 0.35;
        pointer-events: none;
      }
      .accent-saturation {
        position: relative;
        height: 150px;
        border-radius: 18px;
        cursor: crosshair;
        touch-action: none;
        background:
          linear-gradient(to top, #000 0%, rgba(0, 0, 0, 0) 100%),
          linear-gradient(to right, #fff 0%, rgba(255, 255, 255, 0) 100%),
          hsl(var(--yemax-hue, 211), 100%, 50%);
        box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ym-text) 8%, transparent);
      }
      .accent-sat-thumb {
        position: absolute;
        width: 22px;
        height: 22px;
        margin: -11px 0 0 -11px;
        border-radius: 50%;
        border: 2px solid #ffffff;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
        pointer-events: none;
      }
      .accent-hue {
        position: relative;
        height: 26px;
        border-radius: 999px;
        cursor: pointer;
        touch-action: none;
        background: linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000);
        box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ym-text) 8%, transparent);
      }
      .accent-hue-thumb {
        position: absolute;
        top: 50%;
        width: 30px;
        height: 30px;
        margin: -15px 0 0 -15px;
        border-radius: 50%;
        border: 3px solid #ffffff;
        background: hsl(var(--yemax-hue, 211), 100%, 50%);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
        pointer-events: none;
      }
      .accent-saturation:focus-visible, .accent-hue:focus-visible {
        outline: 2px solid var(--yemax-accent, #4b9bff);
        outline-offset: 3px;
      }
      .accent-preview-row {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .accent-preview {
        flex: 0 0 40px;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: 3px solid color-mix(in srgb, var(--ym-text) 14%, transparent);
        box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ym-text) 12%, transparent);
      }
      .accent-hex-input {
        width: 118px;
        height: 44px;
        padding: 0 14px;
        border: 1px solid color-mix(in srgb, var(--ym-text) 8%, transparent);
        border-radius: 14px;
        background: var(--ym-field);
        color: var(--ym-text);
        font-family: inherit;
        font-size: 15px;
        line-height: 20px;
        letter-spacing: 0.4px;
        outline: none;
      }
      .accent-hex-input:focus {
        border-color: var(--yemax-accent, #007aff);
      }
      .accent-value-note {
        flex: 1 1 auto;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        font-weight: 400;
        color: var(--ym-muted);
      }
      .accent-caption {
        margin: 12px 0 0;
        font-size: 13px;
        line-height: 18px;
        font-weight: 400;
        color: var(--ym-muted);
      }
      .font-row {
        cursor: pointer;
      }
      .font-row--custom {
        width: 100%;
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: left;
      }
      .font-row--custom.is-open .row-chevron {
        transform: rotate(90deg);
      }
      .font-custom-card {
        margin-top: 12px;
        padding: 4px 16px 14px;
        transition: box-shadow 0.15s ease;
      }
      .font-custom-card:focus-within {
        box-shadow: 0 0 0 2px rgba(var(--yemax-accent-rgb, 0, 122, 255), 0.55);
      }
      .font-custom-input {
        display: block;
        width: 100%;
        height: 52px;
        margin: 0;
        padding: 16px 0;
        border: 0;
        outline: none;
        background: transparent;
        color: var(--ym-text);
        caret-color: var(--yemax-accent, #007aff);
        font-family: inherit;
        font-size: 16px;
        line-height: 20px;
        font-weight: 400;
        letter-spacing: 0.15px;
      }
      .font-custom-hint {
        margin: 4px 0 0;
        font-size: 13px;
        line-height: 18px;
        font-weight: 400;
        color: var(--ym-muted);
      }
      .font-file-upload {
        display: flex;
        align-items: center;
        gap: 10px;
        padding-top: 12px;
      }
      .font-file-input {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      .font-file-input:focus-visible + .font-file-button {
        outline: 2px solid var(--yemax-accent, #007aff);
        outline-offset: 2px;
      }
      .font-file-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 38px;
        padding: 0 16px;
        border: 1px solid color-mix(in srgb, var(--ym-text) 8%, transparent);
        border-radius: 999px;
        background: var(--ym-field);
        color: var(--ym-text);
        font-family: inherit;
        font-size: 14px;
        line-height: 18px;
        font-weight: 500;
        cursor: pointer;
        transition: background 0.15s ease;
      }
      .font-file-button:hover {
        background: var(--ym-hover);
      }
      .font-file-accept {
        font-size: 12px;
        line-height: 16px;
        color: var(--ym-muted);
      }
      .font-file-current {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-top: 10px;
        padding: 8px 12px;
        border-radius: 12px;
        background: var(--ym-field);
        font-size: 13px;
        line-height: 18px;
        color: var(--ym-text);
      }
      .font-file-current-name {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .font-file-remove {
        appearance: none;
        border: 0;
        background: transparent;
        padding: 2px 4px;
        color: var(--yemax-accent, #007aff);
        font-family: inherit;
        font-size: 13px;
        line-height: 18px;
        cursor: pointer;
      }
      .font-file-remove:focus-visible {
        outline: 2px solid var(--yemax-accent, #007aff);
        outline-offset: 2px;
        border-radius: 6px;
      }
      .font-file-status {
        margin-top: 8px;
        font-size: 12px;
        line-height: 16px;
        color: var(--yemax-accent, #007aff);
      }
      .font-file-status--error {
        color: color-mix(in srgb, #ff5757 70%, var(--ym-text));
      }
      .font-custom-divider {
        margin: 14px 0 4px;
        padding-top: 12px;
        border-top: 1px solid color-mix(in srgb, var(--ym-text) 8%, transparent);
        font-size: 13px;
        line-height: 18px;
        color: var(--ym-muted);
      }
      .update-banner {
        margin-bottom: 16px;
        padding: 16px;
        border-radius: 26px;
        background: var(--ym-card);
        border: 1px solid rgba(var(--yemax-accent-rgb, 0, 122, 255), 0.5);
      }
      .update-banner-head {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .update-banner-icon {
        flex: 0 0 36px;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: rgba(var(--yemax-accent-rgb, 0, 122, 255), 0.18);
        color: var(--yemax-accent, #007aff);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .update-banner-icon svg {
        display: block;
        width: 20px;
        height: 20px;
      }
      .update-banner-copy {
        flex: 1 1 auto;
        min-width: 0;
      }
      .update-banner-title {
        font-size: 16px;
        line-height: 20px;
        font-weight: 600;
        color: var(--ym-text);
      }
      .update-banner-desc {
        margin-top: 2px;
        font-size: 13px;
        line-height: 18px;
        color: var(--ym-muted);
      }
      .update-banner-actions {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 12px;
        margin-top: 14px;
      }
      .update-banner-notes {
        appearance: none;
        border: 0;
        background: transparent;
        padding: 8px 4px;
        color: var(--yemax-accent, #4b9bff);
        font-family: inherit;
        font-size: 14px;
        line-height: 20px;
        font-weight: 500;
        cursor: pointer;
      }
      .update-banner-btn {
        appearance: none;
        border: 0;
        border-radius: 999px;
        padding: 9px 18px;
        background: var(--yemax-accent, #007aff);
        color: #ffffff;
        font-family: inherit;
        font-size: 14px;
        line-height: 20px;
        font-weight: 600;
        cursor: pointer;
      }
      .update-banner-btn:hover {
        filter: brightness(1.08);
      }
      .update-banner-notes:focus-visible, .update-banner-btn:focus-visible {
        outline: 2px solid var(--yemax-accent, #4b9bff);
        outline-offset: 2px;
      }
      .update-status {
        margin: 8px 16px 0;
        font-size: 14px;
        line-height: 20px;
        font-weight: 400;
        color: var(--ym-muted);
      }
      .update-status--accent {
        color: var(--yemax-accent, #4b9bff);
      }
      .update-status--error {
        color: color-mix(in srgb, #ff5757 70%, var(--ym-text));
      }
      .support-overlay {
        position: absolute;
        inset: 0;
        z-index: 30;
        display: flex;
        align-items: flex-end;
        justify-content: center;
      }
      .support-backdrop {
        position: absolute;
        inset: 0;
        background: rgba(0, 0, 0, 0.58);
      }
      .support-sheet {
        position: relative;
        width: min(480px, 100%);
        max-height: 88%;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        background: var(--ym-header);
        border-radius: 26px 26px 0 0;
        box-shadow: 0 -24px 70px rgba(0, 0, 0, 0.55);
        animation: yemenyu-sheet-in 0.24s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .support-head {
        flex: 0 0 65px;
        height: 65px;
        display: grid;
        grid-template-columns: 44px 1fr 44px;
        align-items: center;
        padding: 0 12px;
      }
      .support-head-title {
        margin: 0;
        font-size: 16px;
        line-height: 20px;
        font-weight: 600;
        text-align: center;
        color: var(--ym-text);
      }
      .support-close {
        appearance: none;
        width: 36px;
        height: 36px;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: transparent;
        color: var(--ym-muted);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        justify-self: end;
      }
      .support-close:hover {
        background: color-mix(in srgb, var(--ym-text) 8%, transparent);
        color: var(--ym-text);
      }
      .support-close:focus-visible {
        outline: 2px solid var(--yemax-accent, #007aff);
        outline-offset: 2px;
      }
      .support-scroll {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        padding: 2px 20px 16px;
        scrollbar-width: thin;
        scrollbar-color: color-mix(in srgb, var(--ym-text) 16%, transparent) transparent;
      }
      .support-heart {
        width: 56px;
        height: 56px;
        margin: 2px auto 10px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .support-heart .yemax-supporter {
        width: 56px;
        height: 56px;
      }
      .support-title {
        margin: 0;
        font-size: 20px;
        line-height: 26px;
        font-weight: 600;
        text-align: center;
        color: var(--ym-text);
      }
      .support-desc {
        max-width: 350px;
        margin: 8px auto 16px;
        font-size: 15px;
        line-height: 20px;
        font-weight: 400;
        text-align: center;
        color: var(--ym-muted);
      }
      .support-copy-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
      }
      .support-copy {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 10px 18px;
        border: 1px solid color-mix(in srgb, var(--ym-text) 6%, transparent);
        border-radius: 999px;
        background: var(--ym-card);
        color: var(--ym-text);
        font-family: inherit;
        font-size: 15px;
        line-height: 20px;
        font-weight: 500;
        cursor: pointer;
        transition: background 0.15s ease;
      }
      .support-copy:hover {
        background: var(--ym-hover);
      }
      .support-copy:focus-visible {
        outline: 2px solid var(--yemax-accent, #007aff);
        outline-offset: 2px;
      }
      .support-copy svg {
        display: block;
        width: 18px;
        height: 18px;
      }
      .support-id {
        min-height: 16px;
        font-size: 12px;
        line-height: 16px;
        color: var(--ym-muted);
        text-align: center;
      }
      .support-status {
        min-height: 18px;
        font-size: 13px;
        line-height: 18px;
        color: var(--yemax-accent, #4b9bff);
        text-align: center;
      }
      .support-status--error {
        color: color-mix(in srgb, #ff5757 70%, var(--ym-text));
      }
      .support-cards {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-top: 14px;
      }
      .support-card {
        display: flex;
        align-items: flex-start;
        gap: 14px;
        padding: 14px 16px;
        background: var(--ym-card);
        border-radius: 18px;
      }
      .support-card-icon {
        flex: 0 0 24px;
        width: 24px;
        height: 24px;
        margin-top: 1px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--ym-muted);
      }
      .support-card-icon svg {
        display: block;
        width: 24px;
        height: 24px;
      }
      .support-card-icon--badge {
        flex: 0 0 24px;
        width: 24px;
        height: 24px;
        margin-top: 1px;
      }
      .support-badge-img {
        width: 24px;
        height: 24px;
      }
      .support-card-title {
        font-size: 16px;
        line-height: 20px;
        font-weight: 600;
        color: var(--ym-text);
      }
      .support-card-desc {
        margin-top: 4px;
        font-size: 14px;
        line-height: 19px;
        font-weight: 400;
        color: var(--ym-muted);
      }
      .support-link {
        appearance: none;
        border: 0;
        padding: 0;
        background: transparent;
        color: var(--yemax-accent, #4b9bff);
        font: inherit;
        cursor: pointer;
        text-decoration: none;
      }
      .support-link:hover {
        text-decoration: underline;
      }
      .support-footer {
        flex: 0 0 auto;
        display: flex;
        gap: 12px;
        padding: 12px 20px 16px;
        border-top: 1px solid color-mix(in srgb, var(--ym-text) 6%, transparent);
        background: var(--ym-header);
      }
      .support-btn {
        appearance: none;
        flex: 1 1 0%;
        height: 50px;
        border: 0;
        border-radius: 999px;
        font-family: inherit;
        font-size: 16px;
        line-height: 20px;
        font-weight: 600;
        cursor: pointer;
        transition: filter 0.15s ease, background 0.15s ease;
      }
      .support-btn--secondary {
        background: var(--ym-card);
        color: var(--ym-text);
      }
      .support-btn--secondary:hover {
        background: var(--ym-hover);
      }
      .support-btn--primary {
        background: var(--yemax-accent, #007aff);
        color: #ffffff;
      }
      .support-btn--primary:hover {
        filter: brightness(1.06);
      }
      .support-btn:focus-visible {
        outline: 2px solid var(--yemax-accent, #007aff);
        outline-offset: 2px;
      }
      @keyframes yemenyu-screen-in {
        from {
          opacity: 0;
          transform: translateX(14px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      @keyframes yemenyu-sheet-in {
        from {
          opacity: 0;
          transform: translateY(24px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @media (max-width: 720px) {
        .scroll {
          padding: 16px 12px 40px;
        }
        .card, .accent-card, .ua-field-card, .font-custom-card, .update-banner {
          border-radius: 22px;
        }
        .close {
          right: 8px;
        }
        .support-sheet {
          width: 100%;
          max-height: 92%;
        }
      }
      .card,.accent-card,.ua-field-card,.font-custom-card {border-radius:16px}
      .row {min-height:56px}
      .section-header {margin-top:20px}
      .section-title {font-size:15px;font-weight:500}
      .link-row .row-icon {color:var(--yemax-accent)}
      .screen { --ym-surface:color-mix(in srgb,var(--ym-page) 85%,var(--ym-card));background:var(--ym-surface) }
      .screen.ym-light {--ym-surface:#edeef2;--ym-card:#fff;--ym-page:#edeef2;--ym-field:#f1f2f5}
      .screen .topbar {background:transparent;border:0;height:56px;flex-basis:56px}
      .screen .close {left:10px;right:auto;color:var(--ym-text)}
      .screen .scroll {padding:4px 14px 24px}
      .screen .column {max-width:560px}
      .ym-options select {max-width:54%;padding:8px;border:0;border-radius:10px;font:inherit;color:var(--ym-text);background:var(--ym-field)}
      .ym-options input[type=range],[data-archive-limit] input {width:40%;accent-color:var(--yemax-accent)}
      .ym-options output,[data-archive-limit] output {font-size:13px;color:var(--ym-muted)}
      .ym-options .link-row .row-title {color:var(--yemax-accent)}
      .ym-preview {isolation:isolate;overflow:hidden;position:relative;margin:0 12px;border-radius:16px;background:var(--ym-page);display:grid;gap:16px;padding:24px 12px}
      .ym-preview .ym-paper {position:absolute;background:center/cover;z-index:-1}
      .ym-preview span {background:var(--ym-card);padding:10px 14px;justify-self:start;border-radius:18px 18px 18px 4px}
      .ym-preview span:last-child {justify-self:end;background:var(--yemax-accent);color:white;border-radius:18px 18px 4px 18px}
      .ym-sticker-preview {display:grid;place-items:center;background:var(--ym-field);width:1.25em;height:1.25em;margin:14px auto}
      .log-view {margin:0;padding:16px;max-height:42vh;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.7 monospace;user-select:text}
      .brand {display:grid;justify-items:center;gap:6px;padding:2px 0 8px}
      .brand img {width:76px;height:76px;border-radius:20px;margin-bottom:5px}
      .brand strong {font-size:23px;line-height:28px;font-weight:650}
      .brand small,.home-links small {display:block;color:var(--ym-muted);font-size:13px;font-weight:400;line-height:16px}
      .screen .section-header {margin-top:14px;min-height:32px;padding:4px 14px 6px}
      .screen .section-title {color:var(--yemax-accent,#007aff);font-size:13px;line-height:18px}
      .home .row {min-height:48px;gap:14px;padding:0 16px}
      .home .row-title {font-size:15px;line-height:19px}
      .home .row-icon {margin:0;flex-basis:22px}
      .home .row-icon svg {width:22px;height:22px}
      .home .row-chevron {opacity:.45;margin:0}
      .home .row-chevron svg {width:16px;height:16px}
      .home .row + .row::before {left:14px;right:14px;opacity:.5}
      @media (max-width:480px) {
        .screen .scroll {padding:2px 14px 14px}
        .home .row-title {font-size:14px}
        .home .row {gap:12px;padding:0 14px}
        .home .section-header {margin-top:10px}
      }
      .home-links .row-chevron {display:none}
      .home [data-category-icon] {width:22px;height:22px}
      @media (prefers-reduced-motion:no-preference) {
        [data-page]:not([hidden]) {animation:ym-navigate .18s ease-out}
        @keyframes ym-navigate {from{opacity:0;transform:translateX(12px)}}
      }
      .radius-card {display:grid;grid-template-columns:48px 1fr auto;align-items:center;gap:8px 14px;padding:16px;margin-bottom:16px;font-size:16px}
      .avatar-demo {grid-row:1/3;display:grid;place-items:center;width:48px;height:48px;background:var(--yemax-accent);color:white}
      #radius-value {font-size:14px;color:var(--ym-muted);font-variant-numeric:tabular-nums}
      #avatar-radius {grid-column:2/-1;min-width:0;width:100%;margin:0;accent-color:var(--yemax-accent);cursor:pointer}
      .radius-reset {grid-column:2/-1;justify-self:start;background:none;border:0;color:var(--yemax-accent);font:inherit;font-size:14px;padding:4px 0;cursor:pointer}
      .dock-list {display:flex;flex-direction:column}
      .dock-list .row {gap:6px;cursor:default}
      .dock-list .row::before {display:none}
      .dock-list .row:not(.first-tab) {box-shadow:inset 0 1px rgba(128,128,128,.18)}
      .dock-list .row>svg {margin-right:8px;color:var(--yemax-accent)}
      .dock-list button,.dock-reset {background:none;border:none;color:var(--yemax-accent);cursor:pointer;padding:0;display:grid;place-items:center;min-height:40px;min-width:34px}
      .dock-list button:disabled {opacity:.22;cursor:default}
      .dock-list button:hover:not(:disabled) {background:#80808022;border-radius:12px}
      [data-move="-1"] svg {transform:rotate(-90deg)}
      [data-move="1"] svg {transform:rotate(90deg)}
      .dock-list .toggle {margin-left:8px;cursor:pointer}
      .dock-help {margin:10px 16px 0;color:var(--ym-muted);font-size:13px;line-height:18px}
      .dock-reset {margin-left:16px;font:inherit;font-size:15px}
      @media (prefers-reduced-motion: reduce) {
        .screen, .row, .handle, .handle::after, .close, .radio-indicator, .radio-pin, .swatch, .row-chevron, .support-sheet {
          animation: none !important;
          transition: none !important;
        }
      }
    `;
  }

  function radioMarkup(preset, label) {
    const id = `yemenyu-ua-${preset}`;
    return `
      <label class="row ua-row" for="${id}">
        <span class="row-title">${label}</span>
        <span class="after">
          <span class="radio-wrap">
            <input id="${id}" type="radio" name="yemenyu-user-agent" value="${preset}" data-ua-preset="${preset}">
            ${radioIndicatorMarkup()}
          </span>
        </span>
      </label>
    `;
  }

  function fontRadioMarkup(mode, label, icon) {
    const id = `yemenyu-font-${mode}`;
    return `
      <label class="row font-row" for="${id}">
        <span class="row-icon" aria-hidden="true">${icon}</span>
        <span class="row-title">${label}</span>
        <span class="after">
          <span class="radio-wrap">
            <input id="${id}" type="radio" name="yemenyu-font-mode" value="${mode}" data-font-mode="${mode}">
            ${radioIndicatorMarkup()}
          </span>
        </span>
      </label>
    `;
  }

  function supporterBadgeMarkup(className) {
    const extra = className ? ` ${className}` : '';
    return `<img class="yemax-supporter${extra}" data-yemax-supporter-img alt="" draggable="false">`;
  }

  function hydrateSupporterImages(root) {
    if (!root || !SUPPORTER_IMAGE_URL) {
      return;
    }
    root.querySelectorAll('img[data-yemax-supporter-img]').forEach((img) => {
      if (img.getAttribute('src') !== SUPPORTER_IMAGE_URL) {
        img.src = SUPPORTER_IMAGE_URL;
      }
    });
  }

  function accentPickerMarkup() {
    const swatches = ACCENT_SWATCHES.map(
      (item) => `
      <button class="accent-swatch" type="button" data-accent-swatch="${item.value}" aria-label="${item.label}" title="${item.label}" aria-pressed="false">
        <span class="accent-swatch-circle" style="background:${item.value}"></span>
      </button>
    `
    ).join('');
    return `
      <div class="accent-swatches" data-yemenyu-accent-swatches role="group" aria-label="Готовые цвета">
        ${swatches}
      </div>
      <div class="accent-picker" data-yemenyu-accent-picker>
        <div class="accent-saturation" data-yemenyu-accent-sat role="slider" aria-label="Насыщенность и яркость" tabindex="0">
          <span class="accent-sat-thumb" data-yemenyu-accent-sat-thumb></span>
        </div>
        <div class="accent-hue" data-yemenyu-accent-hue role="slider" aria-label="Оттенок" tabindex="0">
          <span class="accent-hue-thumb" data-yemenyu-accent-hue-thumb></span>
        </div>
        <div class="accent-preview-row">
          <span class="accent-preview" data-yemenyu-accent-preview></span>
          <input class="accent-hex-input" type="text" maxlength="7" placeholder="#007AFF" spellcheck="false" autocomplete="off" data-yemenyu-accent-hex aria-label="HEX-цвет">
          <span class="accent-value-note" data-yemenyu-accent-note></span>
        </div>
      </div>
    `;
  }

  function supportMarkup() {
    return `
      <div class="support-overlay" data-yemenyu-support hidden>
        <div class="support-backdrop" data-yemenyu-support-close></div>
        <div class="support-sheet" role="dialog" aria-modal="true" aria-labelledby="yemenyu-support-title">
          <div class="support-head">
            <span></span>
            <h2 class="support-head-title" id="yemenyu-support-title">Подробнее</h2>
            <button class="support-close" type="button" data-yemenyu-support-close aria-label="Закрыть">${ICONS.close}</button>
          </div>
          <div class="support-scroll">
            <div class="support-heart" aria-hidden="true">${supporterBadgeMarkup()}</div>
            <h3 class="support-title">Поддержите разработку</h3>
            <p class="support-desc">Станьте спонсором разработки и получите уникальный значок в профиль.</p>
            <div class="support-copy-wrap">
              <button class="support-copy" type="button" data-yemenyu-support-copy>
                ${ICONS.copy}
                <span data-yemenyu-support-copy-label>Скопировать мой ID</span>
              </button>
              <div class="support-id" data-yemenyu-support-id></div>
              <div class="support-status" data-yemenyu-support-status aria-live="polite"></div>
            </div>
            <div class="support-cards">
              <div class="support-card">
                <div class="support-card-icon" aria-hidden="true">${ICONS.coins}</div>
                <div>
                  <div class="support-card-title">Поддержите от 200 ₽</div>
                  <div class="support-card-desc">Переведите сумму от 200 ₽ по ссылке и укажите свой ID в комментарии к донату.</div>
                </div>
              </div>
              <div class="support-card">
                <div class="support-card-icon" aria-hidden="true">${ICONS.receipt}</div>
                <div>
                  <div class="support-card-title">Пришлите чек и ваш ID</div>
                  <div class="support-card-desc">Отправьте чек или скриншот и ваш ID в Telegram <a class="support-link" href="${TELEGRAM_SUPPORT_URL}" target="_blank" rel="noopener noreferrer">@YeMaxSupportBot</a></div>
                </div>
              </div>
              <div class="support-card">
                <div class="support-card-icon support-card-icon--badge" aria-hidden="true">
                  ${supporterBadgeMarkup('support-badge-img')}
                </div>
                <div>
                  <div class="support-card-title">Получите значок</div>
                  <div class="support-card-desc">После проверки значок появится в профиле и будет виден всем.</div>
                </div>
              </div>
            </div>
          </div>
          <div class="support-footer">
            <button class="support-btn support-btn--secondary" type="button" data-yemenyu-support-close>Отмена</button>
            <button class="support-btn support-btn--primary" type="button" data-yemenyu-support-pay>Поддержать</button>
          </div>
        </div>
      </div>
    `;
  }

  const categories = [
    ['main', 'Основные', 'settings'],
    ['appearance', 'Внешний вид', 'paint'],
    ['chats', 'Чаты', 'message'],
    ['plugins', 'Плагины', 'app_squircle'],
    ['other', 'Другое', 'dots_horizontal']
  ];

  function menuIcon(path) {
    return `<span class="row-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg></span>`;
  }

  const logs = [];
  let logging = false;
  function refreshLogs() {
    const view = panelShadow?.querySelector('[data-log-view]');
    if (!view) return;
    panelShadow.querySelector('[data-log-enable]').checked = logging;
    panelShadow.querySelector('[data-log-count]').textContent = logs.length + ' / 200';
    for (const button of panelShadow.querySelectorAll('[data-log-copy],[data-log-clear]')) {
      button.disabled = !logs.length;
    }
    view.textContent = logs.join('\n') || 'Нет записей';
  }
  function recordLog(event) {
    if (!logging) return;
    logs.unshift(new Date().toLocaleTimeString('ru-RU') + '  ' + event);
    if (logs.length > 200) logs.pop();
    refreshLogs();
  }
  globalThis.yeLog = recordLog;
  function syncLogging(enabled) {
    logging = enabled === true;
    if (logging) recordLog('Логирование включено');
    else refreshLogs();
  }
  chrome.storage.local.get('ymLogging', data => {
    if (!chrome.runtime.lastError) syncLogging(data?.ymLogging);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.ymLogging) syncLogging(changes.ymLogging.newValue);
  });
  function bindLogs(root) {
    refreshLogs();
    root.querySelector('[data-log-enable]').onchange = async event => {
      try {
        await chrome.storage.local.set({ymLogging:event.target.checked});
      } catch {
        refreshLogs();
        showToast('Не удалось сохранить настройку', 2000);
      }
    };
    root.querySelector('[data-log-clear]').onclick = () => {
      logs.length = 0;
      refreshLogs();
    };
    root.querySelector('[data-log-copy]').onclick = async () => {
      const copied = await copyTextToClipboard(logs.join('\n'));
      showToast(copied ? 'Логи скопированы' : 'Не удалось скопировать логи', 1800);
    };
  }

  function bindCategories(root) {
    const screen = root.querySelector('.screen');
    const rgb = getComputedStyle(screen).color.match(/\d+/g);
    if (rgb && Number(rgb[1]) < 135) screen.classList.add('ym-light');
    const scroll = root.querySelector('.scroll');
    const title = root.querySelector('#yemenyu-title');
    const back = root.querySelector('[data-yemenyu-close]');
    const pages = root.querySelectorAll('[data-page]');
    let previous, offset = 0;
    function navigate(id, label) {
      for (const page of pages) page.hidden = page.dataset.page !== id;
      title.textContent = label;
      back.setAttribute('aria-label', id === 'home' ? 'Закрыть Йеменю' : 'Назад');
      scroll.scrollTop = id === 'home' ? offset : 0;
    }
    for (const button of root.querySelectorAll('[data-category]')) {
      button.onclick = () => {
        previous = button;
        offset = scroll.scrollTop;
        navigate(button.dataset.category, button.querySelector('.row-title').textContent);
        back.focus({preventScroll:true});
      };
    }
    back.onclick = () => {
      if (!previous) return closePanel();
      navigate('home', 'Йеменю');
      previous.focus({preventScroll:true});
      previous = null;
    };
  }

  function panelMarkup() {
    return `
      <div class="screen" role="dialog" aria-modal="true" aria-labelledby="yemenyu-title" data-yemenyu-screen="1">
        <header class="topbar">
          <h1 class="title" id="yemenyu-title">Йеменю</h1>
          <button class="close" type="button" data-yemenyu-close="1" aria-label="Закрыть настройки Йеменю">
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m7-7-7 7 7 7"/></svg>
          </button>
        </header>
        <div class="scroll">
          <div class="column">
          <div class="home" data-page="home">
            <div class="brand">
              <img src="${chrome.runtime.getURL('icons/icon128.png')}" alt="">
              <strong>YeMax</strong>
              <small>${currentManifestVersion()}</small>
            </div>
            <div class="section-header"><h2 class="section-title">Категории</h2></div>
            <nav class="card" aria-label="Категории">
              ${categories.map(([id,label,icon])=>`<button class="row link-row" type="button" data-category="${id}">
                <span class="row-icon" data-category-icon="${icon}" aria-hidden="true"></span><span class="row-title">${label}</span>
                <span class="row-chevron" aria-hidden="true">${ICONS.chevron}</span>
              </button>`).join('')}
            </nav>
            <div class="section-header"><h2 class="section-title">Ссылки</h2></div>
            <section class="update-banner" data-yemenyu-update-banner hidden>
              <div class="update-banner-head">
                <span class="update-banner-icon" aria-hidden="true">${ICONS.refresh}</span>
                <div class="update-banner-copy">
                  <div class="update-banner-title">Доступно обновление YeMax <span data-yemenyu-update-version></span></div>
                  <div class="update-banner-desc">Установлена версия <span data-yemenyu-update-current></span></div>
                </div>
              </div>
              <div class="update-banner-actions">
                <button class="update-banner-notes" type="button" data-yemenyu-update-notes>Что нового</button>
                <button class="update-banner-btn" type="button" data-yemenyu-update-install>Обновить</button>
              </div>
            </section>

            <section class="card home-links" aria-label="Ссылки и обновления">
              <a class="row link-row" href="${TELEGRAM_CHANNEL_URL}" target="_blank" rel="noopener noreferrer">
                ${menuIcon('M4 9h6l9-5v16l-9-5H4zM6 15l2 6h3l-2-6M10 9v6')}
                <span class="row-title">Канал<small>@YeMaxMod</small></span>
                <span class="row-chevron" aria-hidden="true">${ICONS.chevron}</span>
              </a>
              <button class="row link-row" type="button" data-yemenyu-update-check>
                ${menuIcon('M12 3v12m-5-5 5 5 5-5M4 15v2q0 4 4 4h8q4 0 4-4v-2')}
                <span class="row-title">Проверить обновления</span>
                <span class="row-chevron" aria-hidden="true">${ICONS.chevron}</span>
              </button>
              <button class="row link-row" type="button" data-yemenyu-support-open>
                ${menuIcon('M12 21S2 15 2 9a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-10 12-10 12Z')}
                <span class="row-title">Поддержать проект</span>
                <span class="row-chevron" aria-hidden="true">${ICONS.chevron}</span>
              </button>
            </section>
          </div>
          <div data-page="main" hidden>
            <div class="section-header">
              <h2 class="section-title">Основные</h2>
            </div>
            <section class="card" aria-label="Основные настройки">
              <label class="row" for="yemenyu-opt-anti-analytics">
                <span class="row-title">Антианалитика</span>
                <span class="toggle">
                  <input id="yemenyu-opt-anti-analytics" type="checkbox" role="switch" data-setting="antiAnalytics">
                  <span class="handle" aria-hidden="true"></span>
                </span>
              </label>
              <label class="row" for="yemenyu-opt-no-ads">
                <span class="row-title">Без рекламы</span>
                <span class="toggle">
                  <input id="yemenyu-opt-no-ads" type="checkbox" role="switch" data-setting="noAds">
                  <span class="handle" aria-hidden="true"></span>
                </span>
              </label>
            </section>
            <div class="section-header">
              <h2 class="section-title">Профиль по ID</h2>
            </div>
            <section class="card profile-id-card" aria-label="Открыть профиль по ID">
              <form class="profile-id-form" data-yemenyu-id-form novalidate>
                <label class="sr-only" for="yemenyu-profile-id">ID пользователя</label>
                <input class="profile-id-input" id="yemenyu-profile-id" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="20" placeholder="Введите ID пользователя" autocomplete="off" spellcheck="false" data-yemenyu-id-input>
                <button class="profile-id-button" type="submit" aria-label="Открыть профиль по ID" title="Открыть профиль по ID">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                </button>
              </form>
              <div class="profile-id-status" data-yemenyu-id-status aria-live="polite"></div>
            </section>
            <div class="section-header" id="yemenyu-ua-heading">
              <h2 class="section-title">User-Agent</h2>
            </div>
            <section class="card" role="radiogroup" aria-labelledby="yemenyu-ua-heading">
              ${radioMarkup('firefox', 'Firefox')}
              ${radioMarkup('chrome', 'Chrome')}
              ${radioMarkup('edge', 'Edge')}
              ${radioMarkup('custom', 'Свой')}
            </section>
            <section class="ua-field-card" data-yemenyu-ua-panel aria-label="Свой User-Agent" hidden>
              <div class="ua-cell">
                <div class="ua-cell-content">
                  <label class="sr-only" for="yemenyu-ua-custom">Свой User-Agent</label>
                  <div class="ua-textarea-wrap">
                    <textarea id="yemenyu-ua-custom" class="ua-textarea" rows="3" maxlength="${USER_AGENT_MAX_LENGTH}" placeholder="Введите User-Agent…" aria-describedby="yemenyu-ua-counter" data-yemenyu-ua-input="1" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea>
                    <div class="ua-counter-wrap" aria-live="polite" id="yemenyu-ua-counter">
                      <div class="ua-counter">
                        <span class="sr-only" data-yemenyu-ua-sr="1">Введено 0 из ${USER_AGENT_MAX_LENGTH} символов</span>
                        <span aria-hidden="true" data-yemenyu-ua-count="1">0/${USER_AGENT_MAX_LENGTH}</span>
                      </div>
                    </div>
                  </div>
                  <p class="ua-custom-hint">Подставлен User-Agent, который был активен до переключения на свой</p>
                </div>
              </div>
            </section>
          </div>
          <div data-page="appearance" hidden>
            <div class="section-header">
              <h2 class="section-title">Внешний вид</h2>
            </div>
            <section class="card" style="margin-bottom:12px">
              <label class="row" for="yemenyu-opt-hide-sferum">
                <span class="row-title">Скрыть папку «Сферум»</span>
                <span class="toggle">
                  <input id="yemenyu-opt-hide-sferum" type="checkbox" role="switch" data-setting="hideSferumFolder">
                  <span class="handle" aria-hidden="true"></span>
                </span>
              </label>
            </section>
            <section class="card" data-yeicons style="margin-bottom:12px"></section>
            <section class="card radius-card">
              <span class="avatar-demo" aria-hidden="true">${dockIcon('contacts')}</span>
              <label for="avatar-radius">Скругление аватарок</label>
              <output id="radius-value" for="avatar-radius"></output>
              <input id="avatar-radius" type="range" min="0" max="50" step="1">
              <button type="button" class="radius-reset">По умолчанию</button>
            </section>
            <section class="accent-card" aria-label="Свои цвета" data-yemenyu-accent-card>
              <div class="accent-head">
                <span class="accent-icon" aria-hidden="true">${ICONS.palette}</span>
                <span class="accent-title">Свои цвета</span>
                <label class="toggle accent-toggle" for="yemenyu-custom-accent" title="Включить или отключить свой цвет">
                  <input id="yemenyu-custom-accent" type="checkbox" role="switch" data-yemenyu-custom-accent-toggle aria-label="Свой цвет">
                  <span class="handle" aria-hidden="true"></span>
                </label>
              </div>
              ${accentPickerMarkup()}
              <p class="accent-caption" data-yemenyu-accent-caption>Выберите свой цвет или отключите его, чтобы вернуть синий #007aff</p>
            </section>
            <section class="card snow-card" aria-label="Снег на фоне чатов">
              <label class="row" for="yemenyu-opt-snow">
                <span class="row-title">Снег на фоне чатов</span>
                <span class="toggle">
                  <input id="yemenyu-opt-snow" type="checkbox" role="switch" data-setting="snowEffect">
                  <span class="handle" aria-hidden="true"></span>
                </span>
              </label>
            </section>

            <div class="section-header">
              <h2 class="section-title">Шрифт</h2>
            </div>
            <section class="card" role="radiogroup" aria-label="Шрифт">
              ${fontRadioMarkup('default', 'По умолчанию', ICONS.fontDefault)}
              ${fontRadioMarkup('system', 'Системный', ICONS.fontSystem)}
              <button class="row font-row font-row--custom" type="button" data-yemenyu-font-custom-toggle aria-expanded="false">
                <span class="row-icon" aria-hidden="true">${ICONS.fontCustom}</span>
                <span class="row-title">Свой</span>
                <span class="row-chevron" aria-hidden="true">${ICONS.chevron}</span>
              </button>
            </section>
            <div class="font-custom-card" data-yemenyu-font-custom-panel hidden>
              <div class="font-file-upload">
                <input id="yemenyu-font-file" class="font-file-input" type="file" accept=".ttf,.otf,.woff2,font/ttf,font/otf,font/woff2" data-yemenyu-font-file>
                <label class="font-file-button" for="yemenyu-font-file">Загрузить шрифт</label>
                <span class="font-file-accept">TTF, OTF или WOFF2</span>
              </div>
              <div class="font-file-current" data-yemenyu-font-file-current hidden>
                <span class="font-file-current-name" data-yemenyu-font-file-name></span>
                <button class="font-file-remove" type="button" data-yemenyu-font-file-remove>Убрать</button>
              </div>
              <div class="font-file-status" data-yemenyu-font-file-status aria-live="polite" hidden></div>
              <p class="font-custom-divider">Или укажите системный шрифт</p>
              <label class="sr-only" for="yemenyu-font-custom">Свой шрифт</label>
              <input id="yemenyu-font-custom" class="font-custom-input" type="text" maxlength="${FONT_CUSTOM_MAX_LENGTH}" placeholder="Например: Inter, Roboto, Manrope" data-yemenyu-font-input="1" autocomplete="off" spellcheck="false">
              <p class="font-custom-hint">Название должно совпадать с системным шрифтом устройства</p>
            </div>
            <div class="section-header">
              <h2 class="section-title">Редактирование нижней панели</h2>
            </div>
            <section class="card dock-list" aria-label="Вкладки панели">
              ${dockKeys
                .map(
                  (key) => `<div class="row" data-tab="${key}">
                ${dockIcon(key)}<span class="row-title">${dockLabels[key]}</span>
                <button type="button" data-move="-1" aria-label="${dockLabels[key]} выше">${ICONS.chevron}</button>
                <button type="button" data-move="1" aria-label="${dockLabels[key]} ниже">${ICONS.chevron}</button>
                <label class="toggle"><input type="checkbox" role="switch" aria-label="Показывать ${dockLabels[key]}"><span class="handle"></span></label>
              </div>`
                )
                .join('')}
            </section>
            <div class="dock-help">Порядок общий для нижней и боковой панели. Если скроете Йеменю, нажмите значок YeMax в браузере.</div>
            <button type="button" class="dock-reset">Восстановить панель</button>
            <div class="section-header">
              <h2 class="section-title">В профиле пользователя</h2>
            </div>
            <section class="card" aria-label="В профиле пользователя">
              ${privacySwitch('showBanners','Баннер')}
              <label class="row" for="yemenyu-opt-profile-id">
                <span class="row-title">ID пользователя</span>
                <span class="toggle">
                  <input id="yemenyu-opt-profile-id" type="checkbox" role="switch" data-setting="showProfileId">
                  <span class="handle" aria-hidden="true"></span>
                </span>
              </label>
              <label class="row" for="yemenyu-opt-registration">
                <span class="row-title">Примерная дата регистрации</span>
                <span class="toggle">
                  <input id="yemenyu-opt-registration" type="checkbox" role="switch" data-setting="showRegistrationDate">
                  <span class="handle" aria-hidden="true"></span>
                </span>
              </label>
            </section>

          </div>
          <div data-page="chats" hidden>
            <div class="section-header"><h2 class="section-title">Шифрование</h2></div>
            <section class="card privacy-card" aria-label="Шифрование">
              <label class="row">
                <span class="row-title">Замок в поле сообщения<small>Закройте замок в чате, чтобы шифровать текст перед отправкой.</small></span>
                <span class="toggle"><input type="checkbox" role="switch" data-encryption disabled><span class="handle" aria-hidden="true"></span></span>
              </label>
              <div data-keys hidden></div>
            </section>
            <div class="section-header"><h2 class="section-title">Удаления и правки</h2></div>
            <section class="card privacy-card" aria-label="Удаления и правки">
              ${privacySwitch('editHistory','Сохранять историю правок')}
              ${privacySwitch('antiDelete', 'Сохранять удалённые сообщения')}
              <div class="deleted-control">
                <div class="deleted-control-head">
                  <label for="deleted-opacity">Непрозрачность</label>
                  <output for="deleted-opacity" data-yemenyu-deleted-opacity-value></output>
                </div>
                <input class="deleted-slider" id="deleted-opacity" type="range" min="10" max="100" step="5" data-yemenyu-deleted-opacity>
                <div class="yemax-deleted-bubble preview">Удалённое сообщение <span class="yemax-deleted-mark">${DELETED_TRASH_SVG}</span></div>
              </div>
              <div data-archive-limit></div>
              <details class="archive">
                <summary>Архив <span data-yemenyu-deleted-count></span></summary>
                <div class="archive-list"></div>
                <div class="archive-nav"><button type="button" class="archive-prev">Новее</button><button type="button" class="archive-more">Старее</button></div>
              </details>
              <button type="button" data-yemenyu-deleted-clear>Очистить базу сообщений</button>
              <div role="status" data-yemenyu-deleted-status></div>
            </section>
            <p class="dock-help">В архив попадают текст и тип вложения, полученные до правки или удаления. Когда архив заполнится, новые записи заменят самые старые.</p>
            <div class="section-header"><h2 class="section-title">Призрак</h2></div>
            <section class="card privacy-card" aria-label="Призрак">
              ${Object.entries(ghostOptions)
                .map(([key, [label, hint]]) => privacySwitch(key, label, hint))
                .join('')}
            </section>
            <p class="dock-help">Только в MAX Web. Другие устройства, вход и действия в чате могут выдать активность.</p>
          </div>
          <div data-page="plugins" hidden>
            <div class="section-header">
              <h2 class="section-title">Плагины</h2></div>
            <section class="card" data-addon-panel></section>
          </div>
          <div data-page="other" hidden>
            <div class="section-header"><h2 class="section-title">Логи</h2></div>
            <section class="card">
              <label class="row">
                <span class="row-title">Логирование</span>
                <span class="toggle"><input type="checkbox" role="switch" data-log-enable><span class="handle"></span></span>
              </label>
              <button type="button" class="row link-row" data-log-copy><span class="row-title">Скопировать логи</span></button>
              <button type="button" class="row link-row" data-log-clear><span class="row-title">Очистить логи</span></button>
            </section>
            <p class="dock-help">Последние 200 событий в этой вкладке. При обновлении страницы журнал очищается.</p>
            <div class="section-header"><h2 class="section-title">Журнал событий</h2><span class="section-note" data-log-count></span></div>
            <pre class="card log-view" data-log-view></pre>
          </div>
          </div>
        </div>
        ${supportMarkup()}
      </div>
    `;
  }

  function updateUaCounter(length) {
    if (!panelShadow) {
      return;
    }
    const count = panelShadow.querySelector('[data-yemenyu-ua-count]');
    const sr = panelShadow.querySelector('[data-yemenyu-ua-sr]');
    if (count) {
      count.textContent = `${length}/${USER_AGENT_MAX_LENGTH}`;
    }
    if (sr) {
      sr.textContent = `Введено ${length} из ${USER_AGENT_MAX_LENGTH} символов`;
    }
  }

  function syncUaRadios(preset) {
    if (!panelShadow) {
      return;
    }
    panelShadow.querySelectorAll('input[data-ua-preset]').forEach((input) => {
      input.checked = input.value === preset;
    });
  }

  function updateUaNote() {
    if (!panelShadow) {
      return;
    }
    const note = panelShadow.querySelector('[data-yemenyu-ua-note]');
    if (!note) {
      return;
    }
    const isCustom = settings.userAgentPreset === 'custom';
    note.textContent = isCustom ? 'используется свой вариант' : 'для профессионалов';
    note.classList.toggle('section-note--accent', isCustom);
  }

  function syncUaControls(forceTextarea) {
    if (!panelShadow) {
      return;
    }
    syncUaRadios(settings.userAgentPreset);
    const panel = panelShadow.querySelector('[data-yemenyu-ua-panel]');
    if (panel) {
      panel.hidden = settings.userAgentPreset !== 'custom';
    }
    const textarea = panelShadow.querySelector('[data-yemenyu-ua-input]');
    if (textarea) {
      const customValue = settings.userAgentCustom || '';
      if (forceTextarea || panelShadow.activeElement !== textarea) {
        if (textarea.value !== customValue) {
          textarea.value = customValue;
        }
      }
      updateUaCounter(textarea.value.length);
    }
    updateUaNote();
  }

  function updateAccentPickerVisuals() {
    if (!panelShadow) {
      return;
    }
    const accent = normalizeAccentColor(settings.accentColor);
    const enabled = !!settings.customAccent;
    const card = panelShadow.querySelector('[data-yemenyu-accent-card]');
    const toggle = panelShadow.querySelector('[data-yemenyu-custom-accent-toggle]');
    const picker = panelShadow.querySelector('[data-yemenyu-accent-picker]');
    const sat = panelShadow.querySelector('[data-yemenyu-accent-sat]');
    const satThumb = panelShadow.querySelector('[data-yemenyu-accent-sat-thumb]');
    const hue = panelShadow.querySelector('[data-yemenyu-accent-hue]');
    const hueThumb = panelShadow.querySelector('[data-yemenyu-accent-hue-thumb]');
    const preview = panelShadow.querySelector('[data-yemenyu-accent-preview]');
    const hexInput = panelShadow.querySelector('[data-yemenyu-accent-hex]');
    const note = panelShadow.querySelector('[data-yemenyu-accent-note]');
    if (card) card.classList.toggle('is-disabled', !enabled);
    if (toggle) toggle.checked = enabled;
    panelShadow.querySelectorAll('[data-accent-swatch]').forEach((button) => {
      const selected = enabled && button.dataset.accentSwatch === accent;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
    const hueValue = Math.round(accentHsv.h);
    if (picker) picker.style.setProperty('--yemax-hue', String(hueValue));
    if (satThumb) {
      satThumb.style.left = `${accentHsv.s * 100}%`;
      satThumb.style.top = `${(1 - accentHsv.v) * 100}%`;
    }
    if (hueThumb) {
      hueThumb.style.left = `${(accentHsv.h / 360) * 100}%`;
    }
    if (preview) preview.style.backgroundColor = accent;
    if (hexInput && panelShadow.activeElement !== hexInput) {
      hexInput.value = accent;
    }
    if (note) {
      note.textContent = enabled
        ? `Активный цвет ${accent}`
        : 'Свой цвет выключен — используется синий #007aff';
    }
    if (sat) {
      sat.setAttribute(
        'aria-valuetext',
        `Насыщенность ${Math.round(accentHsv.s * 100)}%, яркость ${Math.round(accentHsv.v * 100)}%`
      );
    }
    if (hue) {
      hue.setAttribute('aria-valuenow', String(hueValue));
      hue.setAttribute('aria-valuetext', `${hueValue}°`);
    }
  }

  function syncAccentControls(preserveHsv) {
    if (!panelShadow) {
      return;
    }
    if (!preserveHsv) {
      const rgb = hexToRgb(normalizeAccentColor(settings.accentColor));
      accentHsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
    }
    updateAccentPickerVisuals();
  }

  function openFontDatabase() {
    return new Promise((resolve, reject) => {
      try {
        if (!window.indexedDB) {
          reject(new Error('IndexedDB unavailable'));
          return;
        }
        const request = indexedDB.open(FONT_FILE_DB_NAME, 1);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(FONT_FILE_STORE)) {
            db.createObjectStore(FONT_FILE_STORE, { keyPath: 'id' });
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('IndexedDB open failed'));
      } catch (error) {
        reject(error);
      }
    });
  }

  async function readStoredFont() {
    const db = await openFontDatabase();
    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(FONT_FILE_STORE, 'readonly');
        const request = tx.objectStore(FONT_FILE_STORE).get(FONT_FILE_KEY);
        request.onsuccess = () => {
          db.close();
          resolve(request.result || null);
        };
        request.onerror = () => {
          db.close();
          reject(request.error);
        };
      } catch (error) {
        try {
          db.close();
        } catch (closeError) {}
        reject(error);
      }
    });
  }

  async function writeStoredFont(entry) {
    const db = await openFontDatabase();
    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(FONT_FILE_STORE, 'readwrite');
        tx.objectStore(FONT_FILE_STORE).put(entry);
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          reject(tx.error);
        };
        tx.onabort = () => {
          db.close();
          reject(tx.error);
        };
      } catch (error) {
        try {
          db.close();
        } catch (closeError) {}
        reject(error);
      }
    });
  }

  async function deleteStoredFont() {
    const db = await openFontDatabase();
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(FONT_FILE_STORE, 'readwrite');
        tx.objectStore(FONT_FILE_STORE).delete(FONT_FILE_KEY);
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          resolve();
        };
        tx.onabort = () => {
          db.close();
          resolve();
        };
      } catch (error) {
        try {
          db.close();
        } catch (closeError) {}
        resolve();
      }
    });
  }

  function detachCustomFont() {
    if (customFontFace) {
      try {
        document.fonts.delete(customFontFace);
      } catch (error) {}
      customFontFace = null;
    }
    customFontLoaded = false;
  }

  async function registerCustomFont(buffer) {
    if (typeof FontFace !== 'function' || !document.fonts) {
      throw new Error('FontFace API unavailable');
    }
    const face = new FontFace(FONT_FILE_FAMILY, buffer, { display: 'swap' });
    await face.load();
    try {
      if (customFontFace) {
        document.fonts.delete(customFontFace);
      }
    } catch (error) {}
    document.fonts.add(face);
    customFontFace = face;
    customFontLoaded = true;
    customFontLoadError = '';
    return face;
  }

  async function loadStoredCustomFont() {
    if (customFontLoading) {
      return customFontLoading;
    }
    customFontLoading = (async () => {
      try {
        const entry = await readStoredFont();
        if (!entry || !entry.buffer) {
          detachCustomFont();
          customFontLoadError = 'Файл шрифта не найден';
          return false;
        }
        await registerCustomFont(entry.buffer);
        return true;
      } catch (error) {
        detachCustomFont();
        customFontLoadError = String(error && error.message ? error.message : error);
        return false;
      } finally {
        customFontLoading = null;
      }
    })();
    return customFontLoading;
  }

  function syncCustomFontWithSettings() {
    if (settings.fontMode === 'custom' && settings.fontFile) {
      if (customFontLoaded) {
        return;
      }
      loadStoredCustomFont().then((loaded) => {
        if (loaded) {
          applyAll();
        }
        syncFontControls(false);
      });
    } else {
      detachCustomFont();
      customFontLoadError = '';
    }
  }

  function setFontFileStatus(text, isError) {
    if (!panelShadow) {
      return;
    }
    const status = panelShadow.querySelector('[data-yemenyu-font-file-status]');
    if (!status) {
      return;
    }
    status.textContent = text || '';
    status.hidden = !text;
    status.classList.toggle('font-file-status--error', !!isError);
  }

  async function onFontFileChange(event) {
    const input = event.currentTarget;
    const file = input.files && input.files[0];
    if (!file) {
      return;
    }
    const extension = (file.name.split('.').pop() || '').toLowerCase();
    if (!FONT_FILE_EXTENSIONS.includes(extension)) {
      setFontFileStatus('Поддерживаются только TTF, OTF и WOFF2', true);
      input.value = '';
      return;
    }
    if (file.size > FONT_FILE_MAX_BYTES) {
      setFontFileStatus('Файл шрифта слишком большой (максимум 25 МБ)', true);
      input.value = '';
      return;
    }
    try {
      setFontFileStatus('Загрузка шрифта…', false);
      const buffer = await file.arrayBuffer();
      await registerCustomFont(buffer);
      await writeStoredFont({
        id: FONT_FILE_KEY,
        fileName: file.name,
        family: FONT_FILE_FAMILY,
        mime: file.type || '',
        size: file.size,
        buffer,
        updatedAt: Date.now(),
      });
      settings.fontMode = 'custom';
      settings.fontFile = file.name;
      saveSettings({ fontMode: 'custom', fontFile: file.name });
      applyAll();
      syncFontControls(true);
      setFontFileStatus(`Шрифт «${file.name}» загружен`, false);
    } catch (error) {
      setFontFileStatus('Не удалось загрузить шрифт: неподдерживаемый или повреждённый файл', true);
    }
    input.value = '';
  }

  async function onFontFileRemove() {
    detachCustomFont();
    await deleteStoredFont();
    settings.fontFile = '';
    const manual = sanitizeFontFamily(settings.fontCustom);
    settings.fontMode = manual ? 'custom' : 'default';
    saveSettings({ fontFile: '', fontMode: settings.fontMode });
    applyAll();
    syncFontControls(true);
    setFontFileStatus('Шрифт удалён', false);
  }

  function syncFontControls(forceInput) {
    if (!panelShadow) {
      return;
    }
    panelShadow.querySelectorAll('input[data-font-mode]').forEach((input) => {
      input.checked = input.value === settings.fontMode;
    });
    const isCustom = settings.fontMode === 'custom';
    const panel = panelShadow.querySelector('[data-yemenyu-font-custom-panel]');
    const toggle = panelShadow.querySelector('[data-yemenyu-font-custom-toggle]');
    const input = panelShadow.querySelector('[data-yemenyu-font-input]');
    const fileRow = panelShadow.querySelector('[data-yemenyu-font-file-current]');
    const fileName = panelShadow.querySelector('[data-yemenyu-font-file-name]');
    if (panel) {
      panel.hidden = !isCustom;
    }
    if (toggle) {
      toggle.classList.toggle('is-open', isCustom);
      toggle.setAttribute('aria-expanded', isCustom ? 'true' : 'false');
    }
    if (fileRow) {
      fileRow.hidden = !settings.fontFile;
    }
    if (fileName) {
      fileName.textContent = settings.fontFile || '';
    }
    if (input) {
      if (forceInput || panelShadow.activeElement !== input) {
        if (input.value !== settings.fontCustom) {
          input.value = settings.fontCustom;
        }
      }
    }
  }

  function syncAvatarRadius() {
    const radius = settings.avatarRadius + '%';
    const root = document.documentElement;
    if (root) {
      root.toggleAttribute('data-yemax-avatar-radius', settings.avatarRadius !== DEFAULTS.avatarRadius);
      root.style.setProperty('--yemax-avatar-radius', radius);
    }
    if (!panelShadow) return;
    const input = panelShadow.querySelector('#avatar-radius');
    input.value = settings.avatarRadius;
    input.setAttribute('aria-valuetext', radius);
    panelShadow.querySelector('.avatar-demo').style.borderRadius = radius;
    panelShadow.querySelector('#radius-value').textContent = radius;
  }

  function syncPanelInputs() {
    syncAvatarRadius();
    syncDockEditor();
    if (!panelShadow) {
      return;
    }
    panelShadow.querySelectorAll('input[data-setting]').forEach((input) => {
      const key = input.dataset.setting;
      if (key in DEFAULTS && typeof DEFAULTS[key] === 'boolean') {
        input.checked = settings[key] !== false;
      }
    });
    syncUaControls(false);
    syncAccentControls();
    syncFontControls(false);
    syncDeletedControls();
  }

  function saveSettings(patch) {
    try {
      chrome.storage.sync.set(patch);
    } catch (error) {}
  }

  function setSetting(key, value) {
    recordLog('Изменение настройки: ' + key);
    if (
      ![
        'editHistory',
        'antiDelete',
        ...Object.keys(ghostOptions),
        'antiAnalytics',
        'noAds',
        'hideSferumFolder',
        'showProfileId',
        'showBanners',
        'showRegistrationDate',
        'snowEffect',
      ].includes(key)
    ) {
      return;
    }
    settings[key] = !!value;
    saveSettings({ [key]: !!value });
    applyAll();
  }

  function clampNumber(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function scheduleAccentSave() {
    if (accentSaveTimer) {
      window.clearTimeout(accentSaveTimer);
    }
    accentSaveTimer = window.setTimeout(() => {
      accentSaveTimer = 0;
      saveSettings({ customAccent: settings.customAccent, accentColor: settings.accentColor });
    }, 140);
  }

  function applyAccentFromHsv() {
    settings.customAccent = true;
    settings.accentColor = hsvToHex(accentHsv.h, accentHsv.s, accentHsv.v);
    applyAll();
    updateAccentPickerVisuals();
    scheduleAccentSave();
  }

  function setAccentColor(value) {
    const color = normalizeHexColor(value);
    if (!color) {
      if (panelShadow) {
        const hexInput = panelShadow.querySelector('[data-yemenyu-accent-hex]');
        if (hexInput) hexInput.value = normalizeAccentColor(settings.accentColor);
      }
      return false;
    }
    settings.customAccent = true;
    settings.accentColor = color;
    const rgb = hexToRgb(color);
    accentHsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
    saveSettings({ customAccent: true, accentColor: color });
    applyAll();
    syncAccentControls(true);
    return true;
  }

  function onCustomAccentToggleChange(event) {
    settings.customAccent = !!event.currentTarget.checked;
    saveSettings({ customAccent: settings.customAccent });
    applyAll();
    updateAccentPickerVisuals();
  }

  function onAccentSwatchClick(event) {
    const value =
      event.currentTarget && event.currentTarget.dataset ? event.currentTarget.dataset.accentSwatch : '';
    if (value) {
      setAccentColor(value);
    }
  }

  function onAccentHexChange(event) {
    const color = normalizeHexColor(event.currentTarget.value);
    if (!color) {
      event.currentTarget.value = normalizeAccentColor(settings.accentColor);
      return;
    }
    setAccentColor(color);
  }

  function onAccentHexKeydown(event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      event.currentTarget.blur();
    }
  }

  function startAccentDrag(mode, event) {
    if (event.button !== undefined && event.button !== 0) {
      return;
    }
    if (!settings.customAccent) {
      return;
    }
    finishAccentDrag?.();
    const target = event.currentTarget;
    event.preventDefault();
    const update = (ev) => {
      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        return;
      }
      const x = clampNumber((ev.clientX - rect.left) / rect.width, 0, 1);
      const y = clampNumber((ev.clientY - rect.top) / rect.height, 0, 1);
      if (mode === 'sat') {
        accentHsv.s = x;
        accentHsv.v = 1 - y;
      } else {
        accentHsv.h = x * 360;
      }
      applyAccentFromHsv();
    };
    update(event);
    const onMove = (ev) => update(ev);
    const onUp = () => {
      finishAccentDrag = null;
      window.removeEventListener('blur', onUp);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (accentSaveTimer) {
        window.clearTimeout(accentSaveTimer);
        accentSaveTimer = 0;
      }
      saveSettings({ customAccent: settings.customAccent, accentColor: settings.accentColor });
    };
    finishAccentDrag = onUp;
    window.addEventListener('blur', onUp);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function onAccentSliderKeydown(mode, event) {
    if (!settings.customAccent) {
      return;
    }
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      return;
    }
    event.preventDefault();
    const step = event.shiftKey ? 10 : 2;
    if (mode === 'sat') {
      if (event.key === 'ArrowLeft') accentHsv.s = clampNumber(accentHsv.s - step / 100, 0, 1);
      if (event.key === 'ArrowRight') accentHsv.s = clampNumber(accentHsv.s + step / 100, 0, 1);
      if (event.key === 'ArrowUp') accentHsv.v = clampNumber(accentHsv.v + step / 100, 0, 1);
      if (event.key === 'ArrowDown') accentHsv.v = clampNumber(accentHsv.v - step / 100, 0, 1);
    } else {
      const delta = event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -step : step;
      accentHsv.h = (accentHsv.h + delta + 360) % 360;
    }
    applyAccentFromHsv();
  }

  function onUaPresetChange(event) {
    const value = event.currentTarget.value;
    if (value !== 'custom' && !USER_AGENT_PRESET_KEYS.includes(value)) {
      return;
    }
    if (value === 'custom') {
      const previousUserAgent = getEffectiveUserAgent();
      settings.userAgentPreset = 'custom';
      settings.userAgentCustom = previousUserAgent;
      saveSettings({ userAgentPreset: 'custom', userAgentCustom: previousUserAgent });
      applyAll();
      syncUaControls(true);
      if (panelShadow) {
        const textarea = panelShadow.querySelector('[data-yemenyu-ua-input]');
        if (textarea) {
          textarea.focus({ preventScroll: true });
        }
      }
      return;
    }
    settings.userAgentPreset = value;
    saveSettings({ userAgentPreset: value });
    applyAll();
    syncUaControls(false);
  }

  function onUaCustomInput() {
    if (!panelShadow) {
      return;
    }
    const textarea = panelShadow.querySelector('[data-yemenyu-ua-input]');
    if (!textarea) {
      return;
    }
    let value = textarea.value;
    if (value.length > USER_AGENT_MAX_LENGTH) {
      value = value.slice(0, USER_AGENT_MAX_LENGTH);
      textarea.value = value;
    }
    updateUaCounter(value.length);
    const trimmed = value.trim();
    if (!trimmed) {
      return;
    }
    settings.userAgentPreset = 'custom';
    settings.userAgentCustom = value;
    syncUaRadios('custom');
    updateUaNote();
    saveSettings({ userAgentPreset: 'custom', userAgentCustom: value });
    applyAll();
  }

  function onUaCustomBlur() {
    if (!panelShadow) {
      return;
    }
    const textarea = panelShadow.querySelector('[data-yemenyu-ua-input]');
    if (!textarea) {
      return;
    }
    if (textarea.value.trim()) {
      return;
    }
    if (settings.userAgentPreset !== 'custom') {
      return;
    }
    const fallback = USER_AGENT_DEFAULT_PRESET;
    settings.userAgentPreset = fallback;
    settings.userAgentCustom = '';
    textarea.value = '';
    updateUaCounter(0);
    syncUaRadios(fallback);
    updateUaNote();
    saveSettings({ userAgentPreset: fallback, userAgentCustom: '' });
    applyAll();
    syncUaControls(true);
  }

  function onFontModeChange(event) {
    const value = event.currentTarget.value;
    if (!FONT_MODES.includes(value)) {
      return;
    }
    settings.fontMode = value;
    saveSettings({ fontMode: value });
    applyAll();
    syncCustomFontWithSettings();
    syncFontControls(false);
  }

  function onFontCustomToggle() {
    if (!panelShadow) {
      return;
    }
    settings.fontMode = 'custom';
    saveSettings({ fontMode: 'custom' });
    applyAll();
    syncCustomFontWithSettings();
    syncFontControls(false);
    const input = panelShadow.querySelector('[data-yemenyu-font-input]');
    if (input) {
      input.focus({ preventScroll: true });
    }
  }

  function onFontCustomInput(event) {
    if (!panelShadow) {
      return;
    }
    const input = event.currentTarget;
    let value = input.value;
    if (value.length > FONT_CUSTOM_MAX_LENGTH) {
      value = value.slice(0, FONT_CUSTOM_MAX_LENGTH);
      input.value = value;
    }
    if (settings.fontFile) {
      detachCustomFont();
      deleteStoredFont();
      customFontLoadError = '';
      settings.fontFile = '';
      setFontFileStatus('', false);
    }
    settings.fontMode = 'custom';
    settings.fontCustom = value;
    syncFontControls(false);
    applyAll();
    if (fontSaveTimer) {
      window.clearTimeout(fontSaveTimer);
    }
    fontSaveTimer = window.setTimeout(() => {
      fontSaveTimer = 0;
      saveSettings({ fontMode: 'custom', fontCustom: settings.fontCustom, fontFile: '' });
    }, 220);
  }

  function currentManifestVersion() {
    try {
      return chrome.runtime.getManifest().version;
    } catch (error) {
      return '';
    }
  }

  function updateResultToast(state) {
    if (!state) {
      showToast('Не удалось проверить обновления');
      return;
    }
    if (state.ok === false) {
      showToast('Не удалось проверить обновления');
    } else if (state.noReleases) {
      showToast('Релизов пока нет');
    } else if (state.newer && state.latestVersion) {
      showToast(`Доступно обновление v${state.latestVersion}`);
    } else if (state.latestVersion) {
      showToast('Установлена последняя версия');
    }
  }

  function renderUpdateUi() {
    if (!panelShadow) {
      return;
    }
    const banner = panelShadow.querySelector('[data-yemenyu-update-banner]');
    if (banner) {
      const hasUpdate = !!(updateState && updateState.ok && updateState.newer && updateState.latestVersion);
      banner.hidden = !hasUpdate;
      if (hasUpdate) {
        const version = banner.querySelector('[data-yemenyu-update-version]');
        const current = banner.querySelector('[data-yemenyu-update-current]');
        const notes = banner.querySelector('[data-yemenyu-update-notes]');
        const install = banner.querySelector('[data-yemenyu-update-install]');
        if (version) {
          version.textContent = `v${updateState.latestVersion}`;
        }
        if (current) {
          current.textContent = `v${updateState.currentVersion || currentManifestVersion()}`;
        }
        if (notes) {
          notes.hidden = !updateState.htmlUrl;
        }
        if (install) {
          install.textContent =
            updateState.runtimeUpdate || updateState.assetUrl ? 'Обновить' : 'Открыть релиз';
        }
      }
    }
  }

  function requestUpdateState(force) {
    if (updateChecking) {
      return;
    }
    updateChecking = true;
    const button = panelShadow ? panelShadow.querySelector('[data-yemenyu-update-check]') : null;
    if (button) {
      button.disabled = true;
    }
    const handleResult = (state) => {
      updateState = state;
      renderUpdateUi();
      if (force) {
        updateResultToast(state);
      }
    };
    try {
      chrome.runtime.sendMessage(
        { type: force ? 'yemax:check-updates' : 'yemax:get-update-state' },
        (response) => {
          updateChecking = false;
          if (button) {
            button.disabled = false;
          }
          if (chrome.runtime.lastError || !response) {
            handleResult({ ok: false, error: 'runtime', currentVersion: currentManifestVersion() });
          } else {
            handleResult(response);
          }
        }
      );
    } catch (error) {
      updateChecking = false;
      if (button) {
        button.disabled = false;
      }
      handleResult({ ok: false, error: String(error), currentVersion: currentManifestVersion() });
    }
  }

  function loadUpdateState() {
    try {
      chrome.storage.local.get(UPDATE_STORAGE_KEY, (result) => {
        if (result && result[UPDATE_STORAGE_KEY]) {
          updateState = result[UPDATE_STORAGE_KEY];
          renderUpdateUi();
        }
        if (panelShadow) {
          requestUpdateState(false);
        }
      });
    } catch (error) {
      if (panelShadow) {
        requestUpdateState(false);
      }
    }
  }

  function openExternal(url) {
    try {
      const opened = window.open(url, '_blank', 'noopener,noreferrer');
      if (opened) {
        opened.opener = null;
      }
    } catch (error) {}
  }

  function onUpdateInstallClick() {
    if (!updateState) {
      return;
    }
    if (updateState.runtimeUpdate) {
      try {
        chrome.runtime.sendMessage({ type: 'yemax:apply-update' }, () => {
          window.setTimeout(() => {
            try {
              window.location.reload();
            } catch (error) {}
          }, 800);
        });
      } catch (error) {
        try {
          window.location.reload();
        } catch (reloadError) {}
      }
      return;
    }
    const url = updateState.assetUrl || updateState.htmlUrl || GITHUB_RELEASES_URL;
    openExternal(url);
  }

  function onUpdateNotesClick() {
    if (!updateState) {
      return;
    }
    openExternal(updateState.htmlUrl || GITHUB_RELEASES_URL);
  }

  function getUserIdSync() {
    try {
      const raw = localStorage.getItem('__oneme_auth');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.viewerId !== undefined && parsed.viewerId !== null) {
          return String(parsed.viewerId);
        }
      }
    } catch (error) {}
    try {
      for (let index = 0; index < localStorage.length; index++) {
        const key = localStorage.key(index);
        if (!key || !/auth/i.test(key)) {
          continue;
        }
        const raw = localStorage.getItem(key) || '';
        try {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.viewerId !== undefined && parsed.viewerId !== null) {
            return String(parsed.viewerId);
          }
        } catch (error) {}
      }
    } catch (error) {}
    return '';
  }

  async function getOwnUserId() {
    const fromStorage = getUserIdSync();
    if (fromStorage) {
      return fromStorage;
    }
    try {
      const databases = await indexedDB.databases();
      for (const database of databases || []) {
        const match = /^max-db-\d+-(\d+)$/.exec(database && database.name ? database.name : '');
        if (match) {
          return match[1];
        }
      }
    } catch (error) {}
    return '';
  }

  async function copyTextToClipboard(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) {}
    try {
      const helper = document.createElement('textarea');
      helper.value = text;
      helper.setAttribute('readonly', '');
      helper.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(helper);
      helper.select();
      const ok = document.execCommand('copy');
      helper.remove();
      return ok;
    } catch (error) {
      return false;
    }
  }

  function setSupportCopyLabel(text) {
    if (!panelShadow) {
      return;
    }
    const label = panelShadow.querySelector('[data-yemenyu-support-copy-label]');
    if (label) {
      label.textContent = text;
    }
  }

  function setSupportStatus(text, isError) {
    if (!panelShadow) {
      return;
    }
    const status = panelShadow.querySelector('[data-yemenyu-support-status]');
    if (!status) {
      return;
    }
    status.textContent = text || '';
    status.classList.toggle('support-status--error', !!isError);
    if (supportStatusTimer) {
      window.clearTimeout(supportStatusTimer);
      supportStatusTimer = 0;
    }
    if (text) {
      supportStatusTimer = window.setTimeout(() => {
        supportStatusTimer = 0;
        if (panelShadow) {
          const current = panelShadow.querySelector('[data-yemenyu-support-status]');
          if (current) {
            current.textContent = '';
          }
        }
      }, 3000);
    }
  }

  async function prepareSupportSheet() {
    if (!panelShadow) {
      return;
    }
    supportUserId = await getOwnUserId();
    const idElement = panelShadow.querySelector('[data-yemenyu-support-id]');
    const copyButton = panelShadow.querySelector('[data-yemenyu-support-copy]');
    if (idElement) {
      idElement.textContent = supportUserId
        ? `Ваш ID: ${supportUserId}`
        : 'ID не найден — откройте профиль MAX';
    }
    if (copyButton) {
      copyButton.dataset.userId = supportUserId;
      copyButton.title = supportUserId ? `Скопировать ID ${supportUserId}` : 'ID не найден';
    }
  }

  function openSupportSheet() {
    if (!panelShadow) {
      return;
    }
    const overlay = panelShadow.querySelector('[data-yemenyu-support]');
    if (!overlay) {
      return;
    }
    supportReturnFocus = panelShadow.activeElement;
    overlay.hidden = false;
    setSupportStatus('');
    setSupportCopyLabel('Скопировать мой ID');
    prepareSupportSheet();
    const copyButton = panelShadow.querySelector('[data-yemenyu-support-copy]');
    if (copyButton) {
      copyButton.focus({ preventScroll: true });
    }
  }

  function closeSupportSheet() {
    if (!panelShadow) {
      return;
    }
    const overlay = panelShadow.querySelector('[data-yemenyu-support]');
    if (!overlay || overlay.hidden) {
      return;
    }
    overlay.hidden = true;
    setSupportStatus('');
    if (supportCopyTimer) {
      window.clearTimeout(supportCopyTimer);
      supportCopyTimer = 0;
    }
    setSupportCopyLabel('Скопировать мой ID');
    if (supportReturnFocus && supportReturnFocus.isConnected) {
      supportReturnFocus.focus({ preventScroll: true });
    }
    supportReturnFocus = null;
  }

  async function onSupportCopyClick() {
    const id = supportUserId || (await getOwnUserId());
    if (!id) {
      setSupportStatus('ID не найден — откройте профиль MAX', true);
      setSupportCopyLabel('ID не найден');
      return;
    }
    supportUserId = id;
    const ok = await copyTextToClipboard(id);
    if (ok) {
      setSupportCopyLabel('ID скопирован');
      setSupportStatus(`ID ${id} скопирован`);
      if (supportCopyTimer) {
        window.clearTimeout(supportCopyTimer);
      }
      supportCopyTimer = window.setTimeout(() => {
        supportCopyTimer = 0;
        if (panelShadow) {
          setSupportCopyLabel('Скопировать мой ID');
        }
      }, 2400);
    } else {
      setSupportStatus('Не удалось скопировать ID', true);
    }
  }

  function ensureToastHost() {
    if (toastHost && toastHost.isConnected) {
      return;
    }
    toastHost = document.createElement('div');
    toastHost.id = TOAST_ID;
    toastHost.style.cssText =
      'all: initial; position: fixed; left: 20px; bottom: 20px; z-index: 2147483646; pointer-events: none;';
    toastShadow = toastHost.attachShadow({ mode: 'open' });
    toastShadow.innerHTML = `<style>
      :host { all: initial; }
      .toast {
        display: flex;
        align-items: center;
        gap: 12px;
        max-width: min(430px, calc(100vw - 40px));
        padding: 12px 18px 12px 12px;
        border-radius: 16px;
        background: #303136;
        border: 1px solid rgba(255, 255, 255, 0.07);
        color: #ffffff;
        font-family: -apple-system, BlinkMacSystemFont, Roboto, system-ui, Avenir, Helvetica, Arial, sans-serif;
        font-size: 15px;
        line-height: 20px;
        font-weight: 400;
        box-shadow: 0 12px 34px rgba(0, 0, 0, 0.48);
        opacity: 0;
        transform: translateY(12px);
        transition: opacity 0.2s ease, transform 0.2s ease;
        pointer-events: none;
      }
      .toast.is-visible {
        opacity: 1;
        transform: translateY(0);
      }
      .toast-icon {
        flex: 0 0 24px;
        width: 24px;
        height: 24px;
        display: flex;
      }
      .toast-icon svg {
        display: block;
        width: 24px;
        height: 24px;
      }
      .toast-text {
        min-width: 0;
      }
    </style><div class="toast" role="status" aria-live="polite"><span class="toast-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="11" fill="#ffffff"/><path d="M7 12.4l3.2 3.2L17 8.8" fill="none" stroke="#303136" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="toast-text"></span></div>`;
    (document.body || document.documentElement).appendChild(toastHost);
  }

  function showToast(text, duration) {
    if (!text) {
      return;
    }
    ensureToastHost();
    const toast = toastShadow.querySelector('.toast');
    const textEl = toastShadow.querySelector('.toast-text');
    if (!toast || !textEl) {
      return;
    }
    textEl.textContent = text;
    toast.classList.add('is-visible');
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(
      () => {
        toastTimer = 0;
        toast.classList.remove('is-visible');
      },
      typeof duration === 'number' ? duration : 3800
    );
  }

  function normalizeLabel(value) {
    return String(value == null ? '' : value)
      .replace(/\u00a0/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeKey(value) {
    return normalizeLabel(value).toLowerCase().replace(/:$/, '').trim();
  }

  function extractAvatarToken(url) {
    try {
      const parsed = new URL(String(url || ''), location.href);
      if (!/(^|\.)i\.oneme\.ru$/i.test(parsed.hostname)) {
        return '';
      }
      return parsed.searchParams.get('r') || '';
    } catch (error) {
      return '';
    }
  }

  function openBadgeDatabase() {
    return new Promise((resolve) => {
      try {
        if (!window.indexedDB || typeof indexedDB.databases !== 'function') {
          resolve(null);
          return;
        }
        indexedDB
          .databases()
          .then((databases) => {
            const names = (databases || [])
              .map((item) => item.name)
              .filter((name) => /^max-db-\d+-\d+$/.test(name));
            const viewer = names.length > 1 ? getUserIdSync() : '';
            const name = names.length === 1 ? names[0] : names.find((item) => item.endsWith('-' + viewer));
            if (!name) {
              resolve(null);
              return;
            }
            const request = indexedDB.open(name);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => resolve(null);
          })
          .catch(() => resolve(null));
      } catch (error) {
        resolve(null);
      }
    });
  }

  function readStore(db, storeName) {
    return new Promise((resolve) => {
      try {
        if (!db.objectStoreNames.contains(storeName)) {
          resolve([]);
          return;
        }
        const tx = db.transaction(storeName, 'readonly');
        const request = tx.objectStore(storeName).getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => resolve([]);
      } catch (error) {
        resolve([]);
      }
    });
  }

  function buildProfileDisplayName(names) {
    const list = Array.isArray(names) ? names : [];
    let fallback = '';
    for (const item of list) {
      if (!item || typeof item !== 'object') {
        continue;
      }
      const full = [item.firstName, item.lastName].filter(Boolean).join(' ').trim();
      const name = normalizeLabel(item.name);
      if (full && item.firstName && item.lastName) {
        return full;
      }
      if (!fallback) {
        fallback = full || name;
      }
    }
    return fallback;
  }

  async function loadBadgeDirectory() {
    if (badgeDirectoryLoading) {
      return;
    }
    badgeDirectoryLoading = true;
    try {
      const db = await openBadgeDatabase();
      if (!db) {
        return;
      }
      const [contactRows, viewerRows] = await Promise.all([
        readStore(db, 'contacts'),
        readStore(db, 'viewer'),
      ]).finally(() => db.close());
      const models = new Map();
      for (const row of contactRows) {
        const model = row && row.model ? row.model : row;
        if (model && model.id !== undefined && model.id !== null) {
          models.set(String(model.id), model);
        }
      }
      badgeViewerId = '';
      for (const row of viewerRows) {
        const contact = row && row.model && row.model.contact;
        if (contact && contact.id !== undefined && contact.id !== null) {
          badgeViewerId = String(contact.id);
          const cached = models.get(badgeViewerId);
          models.set(badgeViewerId, {
            ...cached,
            ...contact,
            registrationTime:
              contact.registrationTime || cached?.registrationTime || row.model.registrationTime,
          });
        }
      }
      const profiles = new Map();
      const images = new Map();
      const aliases = new Map();
      for (const [id, model] of models.entries()) {
        const displayName = buildProfileDisplayName(model.names);
        const nameSet = new Set();
        const names = Array.isArray(model.names) ? model.names : [];
        for (const item of names) {
          if (!item || typeof item !== 'object') {
            continue;
          }
          const full = [item.firstName, item.lastName].filter(Boolean).join(' ');
          [full, item.name, item.firstName].forEach((alias) => {
            const key = normalizeKey(alias);
            if (key) {
              nameSet.add(key);
            }
          });
        }
        const registered = registrationTimestamp(model.registrationTime);
        profiles.set(id, { displayName: displayName || 'Пользователь', aliases: nameSet, registered });
        for (const url of [model.baseUrl, model.baseRawUrl]) {
          const token = extractAvatarToken(url);
          if (token) {
            images.set(token, images.has(token) && images.get(token) !== id ? '' : id);
          }
        }
        for (const key of nameSet) {
          aliases.set(key, aliases.has(key) && aliases.get(key) !== id ? '' : id);
        }
      }
      badgeDirectory = profiles;
      badgeImageDirectory = images;
      badgeAliasDirectory = aliases;
      badgeDirectoryLoaded = true;
    } finally {
      badgeDirectoryLoading = false;
    }
  }

  function findUserIdNear(element) {
    if (!element) {
      return '';
    }
    if (element.id === PANEL_ID || element.id === TOAST_ID) {
      return '';
    }
    if (element.closest && (element.closest(`#${PANEL_ID}`) || element.closest(`#${TOAST_ID}`))) {
      return '';
    }
    const key = normalizeKey(element.textContent);
    let node = element;
    for (let depth = 0; node && depth < 7; depth++, node = node.parentElement) {
      if (node.id === PANEL_ID || node.id === TOAST_ID) {
        return '';
      }
      const images = node.querySelectorAll
        ? node.querySelectorAll('img.avatarImage, img[src*="i.oneme.ru/i?"]')
        : [];
      if (images.length > 0) {
        const ids = [];
        for (const image of images) {
          const id = badgeImageDirectory.get(extractAvatarToken(image.currentSrc || image.src));
          if (!id) {
            continue;
          }
          ids.push(id);
        }
        if (ids.length && new Set(ids).size !== 1) return '';
        if (ids.length === images.length) return ids[0] || '';
        if (images.length !== 1 || ids.length) return '';
        break;
      }
      if (node.getAttribute && node.getAttribute('data-yemax-badge-user')) {
        return '';
      }
    }
    if (key && badgeAliasDirectory.has(key)) {
      return badgeAliasDirectory.get(key);
    }
    return '';
  }

  function createUserBadge(userId, component, displayName) {
    const badge = document.createElement('span');
    badge.className = 'yemax-user-badge';
    badge.dataset.yemaxBadgeUser = userId;
    badge.dataset.yemaxBadgeComponent = component;
    badge.dataset.yemaxBadgeName = displayName;
    const explanation = `${displayName} поддержал(а) разработку ${component} и получил(а) уникальный значок.`;
    badge.setAttribute('role', 'button');
    badge.setAttribute('tabindex', '0');
    badge.setAttribute('title', explanation);
    badge.setAttribute('aria-label', explanation);
    const img = document.createElement('img');
    img.className = 'yemax-supporter yemax-supporter--badge';
    img.src = SUPPORTER_IMAGE_URL;
    img.alt = '';
    img.draggable = false;
    img.decoding = 'sync';
    badge.appendChild(img);
    return badge;
  }

  function insertBadgeInName(nameEl, badge) {
    const textEl = nameEl.querySelector(':scope > .text') || nameEl.querySelector('.text');
    if (textEl && textEl.parentElement === nameEl) {
      textEl.insertAdjacentElement('afterend', badge);
    } else {
      nameEl.appendChild(badge);
    }
  }

  function annotateNameElement(nameEl) {
    if (!nameEl || nameEl.closest(`#${PANEL_ID}`) || nameEl.closest(`#${TOAST_ID}`)) {
      return;
    }
    if (nameEl.querySelector('.name')) {
      nameEl.querySelectorAll(':scope > .yemax-user-badge').forEach((node) => node.remove());
      return;
    }
    if (nameEl.querySelector('.yemax-user-badge')) {
      return;
    }
    if (!normalizeLabel(nameEl.textContent)) {
      return;
    }
    const userId = findUserIdNear(nameEl);
    if (!userId || !badges[userId]) {
      return;
    }
    const profile = badgeDirectory.get(userId);
    if (!profile) {
      return;
    }
    const badge = createUserBadge(userId, badges[userId], profile.displayName);
    const fontSize = Number.parseFloat(window.getComputedStyle(nameEl).fontSize) || 0;
    if (nameEl.closest('header .titleWrapper') || fontSize >= 19) {
      badge.classList.add('yemax-user-badge--profile');
    }
    insertBadgeInName(nameEl, badge);
  }

  const settingsProfile = '.settingsTab :is(.cell,.cell--highlighted,.profileHeader,[data-testid="profile"]):has(.avatarImage,.avatar,.avatarWrapper,.avatarContainer,[data-testid="avatar"],img[src*="i.oneme.ru/i?"])';

  function annotateProfileNameElement(el) {
    if (!el || el.closest(`#${PANEL_ID}`) || el.closest(`#${TOAST_ID}`)) {
      return;
    }
    if (el.querySelector('.yemax-user-badge')) {
      return;
    }
    if (!normalizeLabel(el.textContent)) {
      return;
    }
    const userId = findUserIdNear(el);
    if (!userId || !badges[userId]) {
      return;
    }
    const profile = badgeDirectory.get(userId);
    if (!profile) {
      return;
    }
    el.appendChild(createUserBadge(userId, badges[userId], profile.displayName));
  }

  function annotateAuthorElement(authorEl) {
    if (!authorEl || authorEl.closest(`#${PANEL_ID}`) || authorEl.closest(`#${TOAST_ID}`)) {
      return;
    }
    if (authorEl.querySelector('.yemax-user-badge') || authorEl.querySelector('.name')) {
      return;
    }
    if (!normalizeLabel(authorEl.textContent)) {
      return;
    }
    const userId = findUserIdNear(authorEl);
    if (!userId || !badges[userId]) {
      return;
    }
    const profile = badgeDirectory.get(userId);
    if (!profile) {
      return;
    }
    authorEl.appendChild(createUserBadge(userId, badges[userId], profile.displayName));
  }

  function registrationTimestamp(value) {
    if (!['number', 'string', 'bigint'].includes(typeof value)) return 0;
    const digits = String(value);
    if (!/^\d{10}(?:\d{3})?$/.test(digits)) return 0;
    const time = Number(value) * (digits.length === 10 ? 1000 : 1);
    return time >= Date.UTC(2025, 0) && time <= Date.now() ? time : 0;
  }

  const registrationMonth = new Intl.DateTimeFormat('ru-RU', {
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Moscow',
  });

  function resolveProfileId(header, name) {
    const key = normalizeKey(name.textContent);
    const avatar = header.querySelector('img.avatarImage, img[src*="i.oneme.ru/i?"]');
    const token = avatar && extractAvatarToken(avatar.src);
    const byPhoto = badgeImageDirectory.get(token);
    if (byPhoto) return badgeDirectory.get(byPhoto)?.aliases.has(key) ? byPhoto : '';

    const chat = /^\/([1-9]\d{0,19})\/?$/.exec(location.pathname);
    if (chat && /^\d+$/.test(badgeViewerId)) {
      const peer = String(BigInt(chat[1]) ^ BigInt(badgeViewerId));
      if (badgeDirectory.get(peer)?.aliases.has(key)) return peer;
    }
    return badgeAliasDirectory.get(key) || '';
  }

  function profileCard(label, value, copyId = false) {
    const card = document.createElement(copyId ? 'button' : 'div');
    card.className = 'yemax-profile-card';
    const caption = document.createElement('span');
    caption.textContent = label;
    const content = document.createElement('span');
    content.textContent = value;
    card.append(caption, content);
    if (copyId) {
      card.type = 'button';
      card.title = 'Скопировать ID';
      card.setAttribute('aria-label', 'Скопировать ID пользователя ' + value);
      const copy=document.createElement('span');
      copy.dataset.ymCopy='';
      copy.setAttribute('aria-hidden','true');
      card.append(copy);
      card.addEventListener('click', async (event) => {
        event.stopPropagation();
        const copied = await copyTextToClipboard(value);
        showToast(copied ? 'ID скопирован' : 'Не удалось скопировать ID', 1800);
      });
    }
    return card;
  }

  function profileCardAnchor(header) {
    for (let node = header; node && node !== document.body; node = node.parentElement) {
      let previous = node;
      for (let next = node.nextElementSibling; next; next = next.nextElementSibling) {
        if (next.classList.contains('yemax-profile-details')) continue;
        if (/^(Номер телефона|Phone number)/i.test(next.textContent.trim())) return next;
        if (next.matches('[role="tablist"]') || next.querySelector('[role="tablist"]')) {
          return previous;
        }
        previous = next;
      }
      if (node.parentElement?.matches('main, aside, [role="dialog"], .scrollable')) break;
    }
    return header;
  }

  function renderProfileDetails() {
    const stale = new Set(document.querySelectorAll('.yemax-profile-details'));
    const profiles = new Map();
    const editingProfile = location.pathname === '/:settings/profile';
    const settingsCells = settings.showBanners ? document.querySelectorAll(settingsProfile) : [];
    const owner = editingProfile || settingsCells.length ? getUserIdSync() || badgeViewerId : '';
    function render(anchor, id, editing = false) {
      if (!anchor || (!editing && (!/^[1-9]\d{0,19}$/.test(id) || !(settings.showProfileId || settings.showRegistrationDate)))) return;
      const registered = badgeDirectory.get(id)?.registered;
      const date = registered ? registrationMonth.format(registered) : 'Неизвестна';
      const key = [editing,settings.showProfileId ? id : '', settings.showRegistrationDate ? date : ''].join('|');
      let details = anchor.nextElementSibling;
      if (!details?.classList.contains('yemax-profile-details')) {
        details = document.createElement('div');
        details.className = 'yemax-profile-details';
        anchor.after(details);
      }
      stale.delete(details);
      if (details.dataset.profile === key) return;
      details.dataset.profile = key;
      const cards = [];
      if (editing) {
        const link = document.createElement('a');
        link.className = 'ym-banner-edit';
        link.textContent = 'Баннер';
        link.href = 'https://max.ru/SimpleMaxBot?startapp';
        link.rel = 'noreferrer';
        cards.push(link);
      }
      if (id && settings.showProfileId) cards.push(profileCard('ID пользователя', id, true));
      if (id && settings.showRegistrationDate) cards.push(profileCard('Примерная дата регистрации', date));
      details.replaceChildren(...cards);
    }
    if (settings.showBanners || settings.showProfileId || settings.showRegistrationDate || editingProfile) {
      for (const name of document.querySelectorAll('header .titleWrapper .name, .profileHeader .titleWrapper .name')) {
        const header = name.closest('header, .profileHeader');
        if (header.querySelector('#main-header-title, [aria-label^="Открыть профиль"]')) continue;
        const title = name.closest('.titleWrapper').textContent;
        if (/\d\s*(?:участник|подписчик|members?\b|subscribers?\b)/i.test(title)) continue;
        const explicit = header.dataset.userId || header.querySelector('.avatar[data-user-id]')?.dataset.userId;
        const id = /^[1-9]\d{0,19}$/.test(explicit) ? explicit : resolveProfileId(header, name);
        if (settings.showBanners && id) profiles.set(header,id);
        const anchor=profileCardAnchor(header);
        if(/^(Номер телефона|Phone number)/i.test(anchor.textContent.trim())){
          const icon=anchor.querySelector('svg,.icon,[data-icon],canvas');
          if(icon){
            let holder=icon.matches('svg,canvas')?icon.parentElement:icon;
            while(holder!==anchor && !holder.parentElement.textContent.trim()){
              holder=holder.parentElement;
            }
            if(holder.textContent.trim())holder=anchor;
            if(holder.hasAttribute('data-ym-picture')){
              holder.removeAttribute('data-ym-picture');
              holder.style.removeProperty('--ym-picture');
            }
            if(!holder.hasAttribute('data-ym-phone-copy')){
              anchor.querySelectorAll('[data-ym-phone-copy]').forEach(node=>node.removeAttribute('data-ym-phone-copy'));
              holder.dataset.ymPhoneCopy=holder===anchor?'row':'icon';
            }
          }
        }
        render(anchor, id);
      }
      if (editingProfile) {
        const fields = document.querySelectorAll('main input:not([type="file"]):not([type="hidden"])');
        if (fields.length >= 2) {
          let row = fields[1];
          while (!row.parentElement.contains(fields[0])) row = row.parentElement;
          render(row, owner, true);
        }
      }
    }
    if (settings.showBanners && owner) {
      for (const cell of settingsCells) profiles.set(cell,owner);
      if (editingProfile) {
        const avatar = document.querySelector('main .avatarImage, main .avatarWrapper, main .avatar');
        const head = avatar?.closest('header, .cell, .profileHeader') || avatar?.parentElement;
        if (head) profiles.set(head,owner);
      }
    }
    globalThis.syncYeMaxBanners?.(profiles, renderProfileDetails);
    stale.forEach((element) => element.remove());
  }

  function annotateBadges() {
    syncDeletedGhostsForCurrentChat();
    renderProfileDetails();
    globalThis.ymDesktop?.sync();
    if (!badgeDirectoryLoaded || !hasBadges) {
      return;
    }
    document.querySelectorAll('.settingsTab .yemax-user-badge').forEach(badge=>{
      if(!badge.closest(settingsProfile))badge.remove();
    });
    document.querySelectorAll('.name').forEach(name=>{
      if(!name.closest('.settingsTab')||name.closest(settingsProfile))annotateNameElement(name);
    });
    document.querySelectorAll('span.author').forEach(annotateAuthorElement);
    for(const cell of document.querySelectorAll(settingsProfile)){
      annotateProfileNameElement(cell.querySelector('.body-strong'));
    }
  }

  function annotateMutatedBadges(records) {
    if (!window.document || document.hidden || !badgeDirectoryLoaded || !hasBadges) {
      return;
    }
    const names = new Set();
    const authors = new Set();
    const cells = new Set();
    const collect = (node) => {
      if (!node || node.nodeType !== 1 || node.classList.contains('yemax-user-badge')) {
        return;
      }
      if (node.closest('.settingsTab')) {
        const cell = node.closest(settingsProfile);
        if (cell) {
          const label = cell.querySelector('.body-strong');
          if (label) cells.add(label);
        }
        for (const el of node.querySelectorAll(settingsProfile)) {
          const label = el.querySelector('.body-strong');
          if (label) cells.add(label);
        }
      }
      const name = node.matches('.name') ? node : node.closest('.name');
      if (name) names.add(name);
      const author = node.matches('span.author') ? node : node.closest('span.author');
      if (author) authors.add(author);
      for (const el of node.querySelectorAll('.name')) names.add(el);
      for (const el of node.querySelectorAll('span.author')) authors.add(el);
    };
    for (const record of records) {
      const target = record.target.nodeType === 1 ? record.target : record.target.parentElement;
      if (record.type === 'attributes') {
        if (record.attributeName === 'src' && target) {
          const scope = target.closest('header, .profileHeader, .settingsTab');
          if (scope) collect(scope);
        }
        continue;
      }
      if (target && (record.type === 'characterData' || target.matches('.text, .body-strong'))) {
        const host = target.closest('.name, span.author, .body-strong');
        if (host) collect(host);
      }
      for (const node of record.addedNodes) {
        if (node.nodeType === 1) collect(node);
      }
    }
    names.forEach((name) => {
      if (!name.closest('.settingsTab') || name.closest(settingsProfile)) {
        annotateNameElement(name);
      }
    });
    authors.forEach(annotateAuthorElement);
    cells.forEach(annotateProfileNameElement);
  }

  function scheduleBadgeAnnotation() {
    if (!window.document || document.hidden || badgeAnnotateTimer) {
      return;
    }
    badgeAnnotateTimer = window.setTimeout(() => {
      badgeAnnotateTimer = 0;
      annotateBadges();
    }, 90);
  }

  function applyBadgeList(response) {
    const cutoff = Date.now() - 30 * 86400000;
    if (!response?.fetchedAt || response.fetchedAt <= cutoff) {
      if (!badgesFetchedAt || badgesFetchedAt > cutoff) return;
      response = { badges: {}, fetchedAt: 0 };
    } else if (response.fetchedAt <= badgesFetchedAt) return;
    if (response.badges && typeof response.badges === 'object') {
      const timestamp = response.fetchedAt || 0;
      badgesFetchedAt = timestamp;
      badges = response.badges;
      hasBadges = Object.keys(badges).length > 0;
      for (const badge of document.querySelectorAll('.yemax-user-badge[data-yemax-badge-user]')) {
        if (badges[badge.dataset.yemaxBadgeUser] !== badge.dataset.yemaxBadgeComponent) badge.remove();
      }
      annotateBadges();
    }
  }

  function requestBadges(force) {
    try {
      if (!badgesFetchedAt) {
        chrome.storage.local.get('yemaxBadges').then(data => applyBadgeList(data.yemaxBadges)).catch(() => {});
      }
      chrome.runtime.sendMessage({ type: 'yemax:get-badges', force: !!force }, (response) => {
        if (chrome.runtime.lastError || !response) {
          return;
        }
        applyBadgeList(response);
      });
    } catch (error) {}
  }

  function showBadgeExplanation(badgeEl) {
    if (!badgeEl) {
      return;
    }
    const name = badgeEl.dataset.yemaxBadgeName || 'Пользователь';
    const component = badgeEl.dataset.yemaxBadgeComponent || '';
    showToast(`${name} поддержал(а) разработку ${component} и получил(а) уникальный значок.`);
  }

  function findPageBadge(target) {
    if (!(target instanceof Element)) {
      return null;
    }
    return target.closest('.yemax-user-badge');
  }

  function onPageBadgeClick(event) {
    const badge = findPageBadge(event.target);
    if (!badge) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    showBadgeExplanation(badge);
  }

  function onPageBadgeKeydown(event) {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }
    const badge = findPageBadge(event.target);
    if (!badge) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    showBadgeExplanation(badge);
  }

  function startBadgeSystem() {
    if (globalThis.__YEMAX_BADGES_STARTED__) {
      return;
    }
    globalThis.__YEMAX_BADGES_STARTED__ = true;
    function refreshDirectory() {
      loadBadgeDirectory()
        .then(annotateBadges)
        .catch((error) => {
          recordLog('Ошибка загрузки контактов');
          console.error('[YeMax] Failed to load contacts', error);
        });
    }
    document.addEventListener('click',event=>{
      if(!settings.showBanners||!event.isTrusted)return;
      const button=event.target.closest?.('button,[role="button"],a');
      if(!button)return;
      if(button.closest(settingsProfile)||(button.closest('nav,[role="navigation"]')&&
          (button.getAttribute('aria-label')||compactText(button))==='Настройки')){
        globalThis.prepareYeMaxBanner?.(getUserIdSync()||badgeViewerId);
        return;
      }
      const header=button.closest('header,.header');
      if(!header||!button.matches('[aria-label^="Открыть профиль"]'))return;
      const name=header.querySelector('.titleWrapper .name,.name');
      if(name&&!/участник|подписчик|members?\b|subscribers?\b/i.test(header.textContent)){
        globalThis.prepareYeMaxBanner?.(resolveProfileId(header,name));
      }
    },true);
    let lastPath='', imageFrame=0;
    const imageRoots='.history, .profileHeader, header .titleWrapper, .settingsTab, .settingsTab .cell, #main-header-title, main .avatarWrapper, main .avatarImage, main .avatar';
    function scheduleImages(records){
      if(!window.document||document.hidden)return;
      let changed=lastPath!==location.pathname;
      if(!changed)for(const record of records){
        if(record.type==='attributes'&&record.attributeName!=='src')continue;
        const target=record.target.nodeType===1?record.target:record.target.parentElement;
        if(target?.closest('.scrollListContent, .history[data-scale] .scrollable'))continue;
        if(target?.closest('.profileHeader,.settingsTab .cell,header .titleWrapper')){
          changed=true;
          break;
        }
        for(const node of record.addedNodes){
          if(node.nodeType===1&&(node.matches(imageRoots)||node.querySelector(imageRoots))){
            changed=true;
            break;
          }
        }
        if(changed)break;
      }
      if(!changed)return;
      lastPath=location.pathname;
      if(settings.showBanners)renderProfileDetails();
      if(imageFrame)return;
      imageFrame=requestAnimationFrame(()=>{
        imageFrame=0;
        if(document.hidden)return;
        globalThis.ymDesktop?.syncWall?.();
      });
    }
    const badgeObserver = new MutationObserver(records=>{
      scheduleImages(records);
      annotateMutatedBadges(records);
      scheduleBadgeAnnotation();
    });
    function syncBadgeTimers() {
      window.clearInterval(badgeDirectoryTimer);
      window.clearInterval(badgeRefreshTimer);
      window.clearTimeout(badgeAnnotateTimer);
      badgeAnnotateTimer = 0;
      badgeObserver.disconnect();
      cancelAnimationFrame(imageFrame);
      imageFrame=0;
      if (document.hidden) return;
      lastPath='';
      scheduleImages([]);
      badgeObserver.observe(document, {
        childList: true, subtree: true, characterData: true,
        attributes: true, attributeFilter: ['src','data-online','data-timestamp','data-count','datetime']
      });
      scheduleBadgeAnnotation();
      refreshDirectory();
      requestBadges(false);
      badgeDirectoryTimer = window.setInterval(refreshDirectory, 15000);
      badgeRefreshTimer = window.setInterval(() => requestBadges(false), BADGES_TTL_MS);
    }
    syncBadgeTimers();
    document.addEventListener('visibilitychange', syncBadgeTimers);
    document.addEventListener('click', onPageBadgeClick, true);
    document.addEventListener('keydown', onPageBadgeKeydown, true);
  }

  function getCurrentChatKey() {
    try {
      return location.pathname.replace(/^\/+|\/+$/g, '');
    } catch (error) {
      return '';
    }
  }

  function makeDeletedMark() {
    const mark = document.createElement('span');
    mark.className = 'yemax-deleted-mark';
    mark.setAttribute('role', 'img');
    mark.setAttribute('aria-label', 'Сообщение удалено');
    mark.title = 'Сообщение удалено';
    mark.innerHTML = DELETED_TRASH_SVG;
    return mark;
  }

  function parseMessageClock(text) {
    const match = /(\d{1,2}):(\d{2})/.exec(normalizeLabel(text));
    if (!match) {
      return null;
    }
    const hours = Number.parseInt(match[1], 10);
    const minutes = Number.parseInt(match[2], 10);
    if (hours > 23 || minutes > 59) {
      return null;
    }
    return {
      hours,
      minutes,
      minutesOfDay: hours * 60 + minutes,
      label: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
    };
  }

  function getItemMessageClock(item) {
    if (!item) {
      return null;
    }
    const metaTime = item.querySelector('.meta.meta--text .text') || item.querySelector('.meta .text');
    return metaTime ? parseMessageClock(metaTime.textContent) : null;
  }

  function startOfLocalDay(timestamp) {
    const date = new Date(timestamp);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  }

  function parseDateLabelToDayStart(label, nowMs) {
    const text = normalizeLabel(label).toLowerCase().replace(/ё/g, 'е');
    if (!text) {
      return null;
    }
    const todayStart = startOfLocalDay(nowMs);
    if (text.includes('сегодня')) {
      return todayStart;
    }
    if (text.includes('вчера') && !text.includes('позавчера')) {
      return todayStart - 86400000;
    }
    if (text.includes('позавчера')) {
      return todayStart - 2 * 86400000;
    }
    const match = /(\d{1,2})\s+([а-яa-z]+)(?:\s+(\d{4}))?/.exec(text);
    if (!match) {
      return null;
    }
    const day = Number.parseInt(match[1], 10);
    const monthKey = match[2].slice(0, 3);
    const month = RU_MONTH_INDEX[monthKey];
    if (month === undefined || day < 1 || day > 31) {
      return null;
    }
    const now = new Date(nowMs);
    const year = match[3] ? Number.parseInt(match[3], 10) : now.getFullYear();
    let result = new Date(year, month, day).getTime();
    if (!match[3] && result > todayStart + 86400000) {
      result = new Date(year - 1, month, day).getTime();
    }
    return result;
  }

  function getItemDateLabel(item) {
    if (!item) {
      return '';
    }
    const capsule = item.querySelector('.capsuleSeparator .systemCapsule, .capsuleSeparator, .systemCapsule');
    return capsule ? normalizeLabel(capsule.textContent) : '';
  }

  function getLiveItemTimestamps(liveItems, nowMs) {
    let currentDayStart = null;
    const result = [];
    for (const item of liveItems) {
      const label = getItemDateLabel(item);
      if (label) {
        const parsedDay = parseDateLabelToDayStart(label, nowMs);
        if (parsedDay !== null) {
          currentDayStart = parsedDay;
        }
      }
      const clock = getItemMessageClock(item);
      if (!clock) {
        continue;
      }
      const dayStart = currentDayStart !== null ? currentDayStart : startOfLocalDay(nowMs);
      let timestamp = dayStart + clock.minutesOfDay * 60000;
      if (!label && currentDayStart === null && timestamp > nowMs + 5 * 60000) {
        timestamp -= 86400000;
      }
      result.push({ item, timestamp, clock });
    }
    return result;
  }

  function archiveOwner() {
    return getUserIdSync();
  }

  async function archive(action, params = {}) {
    const owner = archiveOwner();
    if (!owner) throw new Error('No active account');
    const result = await chrome.runtime.sendMessage({ type: 'yemax:archive', action, owner, ...params });
    if (!result?.ok || owner !== archiveOwner()) throw new Error('Archive unavailable');
    return result.value;
  }

  const attachmentNames = {
    PHOTO: 'Фото',
    VIDEO: 'Видео',
    AUDIO: 'Аудио',
    VOICE: 'Голосовое',
    FILE: 'Файл',
    STICKER: 'Стикер',
    CONTACT: 'Контакт',
    SHARE: 'Ссылка',
    FORWARD: 'Пересланное сообщение',
    LOCATION: 'Геопозиция',
    POLL: 'Опрос',
    VIDEO_NOTE: 'Кружок',
  };

  function visibleSnapshot(mid, chat) {
    if (getCurrentChatKey() !== chat) return null;
    const message = document.querySelector(
      '.history [data-message-id="' + mid + '"], .history [data-mid="' + mid + '"]'
    );
    const bubble = message?.closest('.item')?.querySelector('.bubbleContent');
    if (!bubble) return null;
    const copy = bubble.cloneNode(true);
    copy.querySelectorAll('.meta, .author, button').forEach((element) => element.remove());
    return { text: copy.textContent.trim() };
  }

  document.addEventListener(
    'yemax:removed',
    (event) => {
      let data;
      try {
        data = JSON.parse(event.detail);
      } catch {
        return;
      }
      if (!/^-?\d{1,20}$/.test(data?.chat) || !/^\d{1,20}$/.test(data.mid)) return;
      if (data.edited ? !settings.editHistory : !settings.antiDelete) return;
      const { chat, mid } = data;
      const snapshot = data.record || visibleSnapshot(mid, chat);
      if (!snapshot) return;
      const text = typeof snapshot.text === 'string' ? snapshot.text : '';
      const attachments = Array.isArray(snapshot.attachments)
        ? snapshot.attachments.map((type) =>
            Object.hasOwn(attachmentNames, type) ? attachmentNames[type] : 'Вложение'
          )
        : [];
      const body = [text, ...attachments.map((label) => '[' + label + ']')].filter(Boolean).join('\n');
      if (!body) return;
      const now = Date.now();
      const record = {
        mid: data.edited ? mid + ':' + now + ':' + crypto.randomUUID() : mid,
        edited: !!data.edited,
        originalId: mid,
        body,
        deletedAt: now,
        sender: /^\d{1,20}$/.test(snapshot.sender) ? snapshot.sender : '',
        time: Number.isSafeInteger(snapshot.time) && snapshot.time > 1e12 ? snapshot.time : now,
      };
      archive('put', { chat, record, limit:globalThis.ymDesktop?.limit() }).catch(() => showToast('Не удалось сохранить удалённое сообщение'));
    },
    true
  );

  function deletedBubble(record, inArchive = false) {
    const bubble = document.createElement('div');
    bubble.className = 'yemax-deleted-bubble';
    const author = document.createElement('strong');
    const name = record.sender === record.owner ? 'Вы' : badgeDirectory.get(record.sender)?.displayName;
    author.textContent = [inArchive ? 'Чат ' + record.chat : '', name || record.sender]
      .filter(Boolean)
      .join(' · ');
    const text = document.createElement('div');
    text.textContent = record.body;
    const meta = document.createElement('div');
    meta.className = 'yemax-deleted-time';
    const sent = new Date(record.edited ? record.deletedAt : record.time);
    meta.append(
      record.edited ? 'До правки · ' : makeDeletedMark(),
      sent.toLocaleString('ru-RU', {
        ...(inArchive ? { day: '2-digit', month: '2-digit', year: 'numeric' } : {}),
        hour: '2-digit',
        minute: '2-digit',
      })
    );
    bubble.append(author, text, meta);
    return bubble;
  }

  let archiveKey = '';
  let archiveGeneration = 0;
  let archivePage = 0;
  let archiveRender = 0;
  let archiveTimer = 0;
  function refreshArchive(){
    if (archiveTimer) return;
    archiveTimer = window.setTimeout(() => {
      archiveTimer = 0;
      if (document.hidden) return;
      syncDeletedGhostsForCurrentChat();
      updateDeletedCount();
    }, 40);
  }

  function resetDeletedView() {
    archiveGeneration++;
    archiveKey = '';
    antiDeleteRecords = [];
    document.querySelectorAll('[data-yemax-deleted-id]').forEach((node) => node.remove());
  }

  function syncDeletedGhostsForCurrentChat() {
    if (document.hidden || !settings.antiDelete) return;
    const chat = getCurrentChatKey();
    const content = document.querySelector('.history .scrollListContent');
    const owner = content && archiveOwner();
    if (!owner || !/^-?\d+$/.test(chat)) {
      if (archiveKey) resetDeletedView();
      return;
    }
    const key = owner + '/' + chat;
    if (archiveKey !== key) {
      resetDeletedView();
      archiveKey = key;
      const generation = archiveGeneration;
      archive('chat', { chat })
        .then((records) => {
          if (generation !== archiveGeneration) return;
          antiDeleteRecords = records;
          syncDeletedGhostsForCurrentChat();
        })
        .catch(() => {
          if (generation === archiveGeneration) archiveKey = '';
        });
      return;
    }
    if (!antiDeleteRecords.length) return;
    const items = [...content.children].filter((item) => item.matches('.item:not([data-yemax-deleted-id])'));
    const times = getLiveItemTimestamps(items, Date.now());
    const existing = new Map(
      [...content.querySelectorAll('[data-yemax-deleted-id]')].map((node) => [
        node.dataset.yemaxDeletedId,
        node,
      ])
    );
    for (const record of antiDeleteRecords) {
      const minute = Math.floor(record.time / 60000) * 60000;
      if (times.length) {
        const first = times[0].timestamp;
        const last = times.at(-1).timestamp;
        if (minute < first - 60000 || (minute > last + 60000 && Date.now() - record.deletedAt > 60000))
          continue;
      }
      if (!times.length && items.length) continue;
      const anchor = times.find((entry) => entry.timestamp > minute)?.item || null;
      let node = existing.get(record.mid);
      existing.delete(record.mid);
      if (!node) {
        node = document.createElement('div');
        node.className = 'item yemax-deleted-item';
        node.dataset.yemaxDeletedId = record.mid;
        node.dataset.own = String(record.sender === record.owner);
        node.append(deletedBubble(record));
        content.insertBefore(node, anchor);
      } else {
        let next = node.nextElementSibling;
        while (next?.hasAttribute('data-yemax-deleted-id')) next = next.nextElementSibling;
        if (next !== anchor && (anchor || next?.matches('.item'))) content.insertBefore(node, anchor);
      }
    }
    existing.forEach((node) => node.remove());
  }

  function applyAntiDeleteControl() {
    const active = ['editHistory', 'antiDelete', ...Object.keys(ghostOptions)].filter((key) => settings[key]);
    document.documentElement?.setAttribute('data-yemax-privacy', active.join(' '));
    document.dispatchEvent(new Event('yemax:privacy'));
    if (settings.antiDelete) syncDeletedGhostsForCurrentChat();
    else resetDeletedView();
  }

  async function updateDeletedCount() {
    if (!panelShadow) return;
    const panel = panelShadow;
    const render = ++archiveRender;
    const status = panel.querySelector('[data-yemenyu-deleted-status]');
    try {
      const count = await archive('count');
      if (panelShadow !== panel || render !== archiveRender) return;
      antiDeleteCount = count;
      syncDeletedControls();
      const list = panel.querySelector('.archive-list');
      const more = panel.querySelector('.archive-more');
      if (!panel.querySelector('.archive').open) {
        list.replaceChildren();
        return;
      }
      const offset = archivePage * 50;
      const rows = await archive('page', { offset });
      if (panelShadow !== panel || render !== archiveRender) return;
      list.replaceChildren(...rows.map((row) => deletedBubble(row, true)));
      if (!rows.length) list.textContent = 'Архив пуст';
      panel.querySelector('.archive-prev').disabled = offset === 0;
      more.disabled = offset + rows.length >= count;
      list.scrollTop = 0;
    } catch {
      status.textContent = 'Архив недоступен';
    }
  }

  async function onDeletedClearClick() {
    if (
      !panelShadow ||
      !window.confirm('Очистить архив удалений и правок этого аккаунта на устройстве? Действие необратимо.')
    )
      return;
    const status = panelShadow.querySelector('[data-yemenyu-deleted-status]');
    status.textContent = 'Очищаю…';
    document.dispatchEvent(new Event('yemax:clear-cache'));
    try {
      await archive('clear');
      archivePage = 0;
      resetDeletedView();
      await updateDeletedCount();
      status.textContent = 'Архив очищен';
    } catch {
      status.textContent = 'Ошибка очистки';
    }
  }

  function syncDeletedControls() {
    if (!panelShadow) {
      return;
    }
    const opacity = normalizeDeletedOpacity(settings.deletedOpacity);
    const percent = Math.round(opacity * 100);
    const slider = panelShadow.querySelector('[data-yemenyu-deleted-opacity]');
    if (slider && Number(slider.value) !== percent) {
      slider.value = String(percent);
    }
    const opacityValue = panelShadow.querySelector('[data-yemenyu-deleted-opacity-value]');
    if (opacityValue) {
      opacityValue.textContent = `${percent}%`;
    }
    panelShadow.host.style.setProperty('--yemax-deleted-opacity', String(opacity));
    const count = panelShadow.querySelector('[data-yemenyu-deleted-count]');
    if (count) {
      count.textContent = `В памяти: ${antiDeleteCount}`;
    }
    const clearButton = panelShadow.querySelector('[data-yemenyu-deleted-clear]');
    if (clearButton) {
      clearButton.disabled = antiDeleteCount === 0;
    }
  }

  function onDeletedOpacityInput(event) {
    const percent = clampNumber(Number(event.currentTarget.value) || 0, 0, 100);
    settings.deletedOpacity = percent / 100;
    applyTheme();
    syncDeletedControls();
    if (deletedOpacitySaveTimer) {
      window.clearTimeout(deletedOpacitySaveTimer);
    }
    deletedOpacitySaveTimer = window.setTimeout(() => {
      deletedOpacitySaveTimer = 0;
      saveSettings({ deletedOpacity: settings.deletedOpacity });
    }, 140);
  }

  function createSnowParticles(width, height) {
    const count = Math.max(42, Math.min(160, Math.round((width * height) / 12000)));
    const particles = [];
    for (let i = 0; i < count; i++) {
      const p = {};
      resetSnowParticle(p, width, height, true);
      particles.push(p);
    }
    return particles;
  }

  function resetSnowParticle(p, width, height, initial) {
    p.x = Math.random() * width;
    p.y = initial ? Math.random() * height : -10 - Math.random() * 14;
    p.r = 0.8 + Math.random() * 2.1;
    p.vy = 16 + Math.random() * 30;
    p.drift = (Math.random() - 0.5) * 10;
    p.sway = 3 + Math.random() * 9;
    p.swaySpeed = 0.4 + Math.random() * 1.1;
    p.phase = Math.random() * Math.PI * 2;
    p.pulseSpeed = 0.7 + Math.random() * 1.5;
    p.life = initial ? Math.random() * 10 : 0;
    p.alpha = 0.45 + Math.random() * 0.55;
    return p;
  }

  function resizeSnowCanvas(forceReset) {
    if (!snowCanvas || !snowContext || !snowHost || !snowHost.isConnected) {
      return false;
    }
    const rect = snowHost.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pixelWidth = Math.round(width * dpr);
    const pixelHeight = Math.round(height * dpr);
    const changed = snowCanvas.width !== pixelWidth || snowCanvas.height !== pixelHeight;
    if (changed || forceReset) {
      snowCanvas.width = pixelWidth;
      snowCanvas.height = pixelHeight;
      snowCanvas.style.width = `${width}px`;
      snowCanvas.style.height = `${height}px`;
      snowContext.setTransform(dpr, 0, 0, dpr, 0, 0);
      snowParticles = createSnowParticles(width, height);
    }
    return true;
  }

  function ensureSnowLayer() {
    if (!settings.snowEffect) {
      return null;
    }
    const host = snowHost && snowHost.isConnected ? snowHost : document.querySelector('.history');
    if (!host) {
      return null;
    }
    if (!snowCanvas) {
      snowCanvas = document.createElement('canvas');
      snowCanvas.className = 'yemax-snow-canvas';
      snowCanvas.setAttribute('aria-hidden', 'true');
      snowCanvas.style.cssText =
        'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;display:block;';
      snowContext = snowCanvas.getContext('2d');
    }
    if (snowHost !== host || snowCanvas.parentElement !== host || host.firstElementChild !== snowCanvas) {
      snowHost = host;
      host.insertBefore(snowCanvas, host.firstChild);
      resizeSnowCanvas(true);
    }
    return host;
  }

  function drawSnowFrame(now, dt) {
    if (!snowCanvas || !snowContext || !snowParticles.length) {
      return;
    }
    const width = snowCanvas.clientWidth;
    const height = snowCanvas.clientHeight;
    const ctx = snowContext;
    ctx.clearRect(0, 0, width, height);
    for (const p of snowParticles) {
      if (dt > 0) {
        p.life += dt;
        p.y += p.vy * dt;
        p.x += (p.drift + Math.sin(now * 0.001 * p.swaySpeed + p.phase) * p.sway) * dt;
        if (p.x < -8) {
          p.x = width + 8;
        } else if (p.x > width + 8) {
          p.x = -8;
        }
        if (p.y > height + 10) {
          resetSnowParticle(p, width, height, false);
          continue;
        }
      }
      if (p.y < -12 || p.y > height + 12) {
        continue;
      }
      const progress = Math.min(1, Math.max(0, (p.y + 10) / (height + 20)));
      const edgeFade = Math.min(1, progress / 0.12, (1 - progress) / 0.16);
      const pulse = 0.36 + 0.64 * (0.5 + 0.5 * Math.sin(now * 0.001 * p.pulseSpeed + p.phase));
      ctx.globalAlpha = Math.max(0, p.alpha * edgeFade * pulse);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function snowTick(now) {
    snowRaf = 0;
    if (!settings.snowEffect || document.hidden) return;
    if (!ensureSnowLayer() || !resizeSnowCanvas(false)) {
      stopSnowEffect();
      snowEnsureTimer = window.setTimeout(startSnowEffect, 900);
      return;
    }
    const dt = Math.min(0.05, snowLastTime ? (now - snowLastTime) / 1000 : 0.016);
    snowLastTime = now;
    drawSnowFrame(now, dt);
    snowRaf = window.requestAnimationFrame(snowTick);
  }

  function startSnowEffect() {
    window.clearTimeout(snowEnsureTimer);
    snowEnsureTimer = 0;
    if (!settings.snowEffect || document.hidden || snowRaf) return;
    snowLastTime = 0;
    snowRaf = window.requestAnimationFrame(snowTick);
  }

  function stopSnowEffect() {
    if (snowRaf) {
      window.cancelAnimationFrame(snowRaf);
      snowRaf = 0;
    }
    if (snowEnsureTimer) {
      window.clearTimeout(snowEnsureTimer);
      snowEnsureTimer = 0;
    }
    if (snowCanvas && snowCanvas.parentElement) {
      snowCanvas.remove();
    }
    snowCanvas = null;
    snowContext = null;
    snowHost = null;
    snowParticles = [];
    snowLastTime = 0;
  }

  document.addEventListener('visibilitychange', applySnowEffect);

  function applySnowEffect() {
    if (settings.snowEffect && !document.hidden) {
      startSnowEffect();
    } else {
      stopSnowEffect();
    }
  }

  function onWindowResize() {
    syncScreenBounds();
  }

  function onDocumentPointerDown(event) {
    if (!panelHost || !panelHost.isConnected) {
      return;
    }
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }
    const dockButton = document.getElementById(BTN_ID);
    if (dockButton && dockButton.contains(target)) {
      return;
    }
    if (target.closest('nav.navigation')) {
      closePanel();
    }
  }

  function onPanelKeyDown(event) {
    if (!panelHost || !panelHost.isConnected) {
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (panelShadow) {
        const support = panelShadow.querySelector('[data-yemenyu-support]');
        if (support && !support.hidden) {
          closeSupportSheet();
          return;
        }
      }
      panelShadow?.querySelector('[data-yemenyu-close]').click();
      return;
    }
    if (event.key !== 'Tab' || !panelShadow) {
      return;
    }
    const support = panelShadow.querySelector('[data-yemenyu-support]');
    const searchRoot = support && !support.hidden ? support : panelShadow;
    const focusables = [...searchRoot.querySelectorAll('button, input, textarea, a[href]')].filter(
      (element) => !element.disabled && element.getClientRects().length > 0
    );
    if (focusables.length === 0) {
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = panelShadow.activeElement;
    if (event.shiftKey && (active === first || !active || active === panelShadow.host)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function setProfileLookupStatus(message, isError) {
    if (!panelShadow) {
      return;
    }
    const status = panelShadow.querySelector('[data-yemenyu-id-status]');
    if (!status) {
      return;
    }
    status.textContent = message || '';
    if (isError) {
      status.setAttribute('data-error', '1');
    } else {
      status.removeAttribute('data-error');
    }
  }

  function setProfileLookupBusy(busy) {
    if (!panelShadow) {
      return;
    }
    const input = panelShadow.querySelector('[data-yemenyu-id-input]');
    const button = panelShadow.querySelector('.profile-id-button');
    if (input) {
      input.readOnly = busy;
      if (busy) {
        input.setAttribute('aria-busy', 'true');
      } else {
        input.removeAttribute('aria-busy');
      }
    }
    if (button) {
      button.disabled = busy;
    }
  }

  function resetProfileLookup(message) {
    profileLookupPending = false;
    if (profileLookupTimer) {
      window.clearTimeout(profileLookupTimer);
      profileLookupTimer = 0;
    }
    setProfileLookupBusy(false);
    setProfileLookupStatus(message || '', !!message);
  }

  function openProfileById(rawValue) {
    if (profileLookupPending || !panelShadow) {
      return;
    }
    const input = panelShadow.querySelector('[data-yemenyu-id-input]');
    const value = String(rawValue !== undefined ? rawValue : input ? input.value : '').trim();
    if (!value) {
      setProfileLookupStatus('Введите ID пользователя', true);
      if (input) {
        input.focus({ preventScroll: true });
      }
      return;
    }
    if (!/^\d{1,20}$/.test(value)) {
      setProfileLookupStatus('ID должен состоять из цифр', true);
      if (input) {
        input.focus({ preventScroll: true });
      }
      return;
    }
    profileLookupPending = true;
    profileLookupRequestId += 1;
    const requestId = String(profileLookupRequestId);
    if (input) {
      input.value = value;
    }
    setProfileLookupBusy(true);
    setProfileLookupStatus('Открываю профиль…', false);
    document.dispatchEvent(
      new CustomEvent('yemenyu:open-profile', {
        detail: JSON.stringify({ userId: value, requestId }),
      })
    );
    profileLookupTimer = window.setTimeout(() => {
      if (profileLookupPending && String(profileLookupRequestId) === requestId) {
        resetProfileLookup('Не удалось открыть профиль');
      }
    }, 10000);
  }

  function onProfileLookupResult(event) {
    let data = null;
    try {
      data = JSON.parse(String((event && event.detail) || ''));
    } catch (error) {
      return;
    }
    if (!data || String(data.requestId) !== String(profileLookupRequestId)) {
      return;
    }
    if (data.ok) {
      profileLookupPending = false;
      if (profileLookupTimer) {
        window.clearTimeout(profileLookupTimer);
        profileLookupTimer = 0;
      }
      if (panelHost) {
        closePanel();
      }
      return;
    }
    resetProfileLookup(data.error || 'Не удалось открыть профиль');
  }

  function closePanel() {
    if (!panelHost) {
      return;
    }
    profileLookupPending = false;
    if (profileLookupTimer) {
      window.clearTimeout(profileLookupTimer);
      profileLookupTimer = 0;
    }
    document.removeEventListener('keydown', onPanelKeyDown, true);
    document.removeEventListener('pointerdown', onDocumentPointerDown, true);
    window.removeEventListener('resize', onWindowResize);
    finishAccentDrag?.();
    closeSupportSheet();
    const closingPanel = panelShadow;
    globalThis.ymDesktop?.close();
    globalThis.yeAddons?.close();
    panelHost.remove();
    panelHost = null;
    panelShadow = null;
    const dockButton = document.getElementById(BTN_ID);
    if (dockButton) {
      dockButton.classList.remove('button--active');
      if (panelReturnFocus === dockButton || panelReturnFocus === null) {
        dockButton.focus({ preventScroll: true });
      }
    }
    panelReturnFocus = null;
    Promise.resolve()
      .then(() => globalThis.yeMaxEncryption?.save(closingPanel))
      .catch(() => showToast('Не удалось сохранить настройки шифрования'));
  }

  function openPanel(triggerButton) {
    if (panelHost && !panelHost.isConnected) closePanel();
    if (panelHost && panelHost.isConnected) {
      syncScreenBounds();
      syncPanelInputs();
      return;
    }
    panelReturnFocus = triggerButton || document.getElementById(BTN_ID);
    panelHost = document.createElement('div');
    panelHost.id = PANEL_ID;
    panelHost.style.cssText =
      'all: initial; position: fixed; inset: 0; z-index: 2147483000; pointer-events: none;';
    panelShadow = panelHost.attachShadow({ mode: 'open' });
    panelShadow.innerHTML = `<style>${panelStyles()}</style>${panelMarkup()}`;
    globalThis.yeMaxEncryption?.bind(panelShadow);
    hydrateSupporterImages(panelShadow);
    syncScreenBounds();
    (document.body || document.documentElement).appendChild(panelHost);
    bindDockEditor();
    globalThis.yeAddons?.bind(panelShadow.querySelector('[data-addon-panel]'));
    globalThis.yeIcons?.bind(panelShadow.querySelector('[data-yeicons]'),radioIndicatorMarkup);
    const radiusInput = panelShadow.querySelector('#avatar-radius');
    radiusInput.oninput = () => {
      settings.avatarRadius = radiusInput.valueAsNumber;
      syncAvatarRadius();
    };
    radiusInput.onchange = () => saveSettings({ avatarRadius: settings.avatarRadius });
    panelShadow.querySelector('.radius-reset').onclick = () => {
      settings.avatarRadius = DEFAULTS.avatarRadius;
      syncAvatarRadius();
      saveSettings({ avatarRadius: settings.avatarRadius });
    };
    syncPanelInputs();
    syncUaControls(true);
    syncAccentControls();
    syncFontControls(true);
    updateDeletedCount();

    const closeButton = panelShadow.querySelector('[data-yemenyu-close]');
    bindCategories(panelShadow);
    globalThis.ymDesktop?.bind(panelShadow);
    bindLogs(panelShadow);
    recordLog('Открыто Йеменю');
    panelShadow.querySelectorAll('input[data-setting]').forEach((input) => {
      input.addEventListener('change', () => {
        setSetting(input.dataset.setting, input.checked);
      });
    });
    panelShadow.querySelectorAll('input[data-ua-preset]').forEach((input) => {
      input.addEventListener('change', onUaPresetChange);
    });
    panelShadow.querySelectorAll('input[data-font-mode]').forEach((input) => {
      input.addEventListener('change', onFontModeChange);
    });
    const customAccentToggle = panelShadow.querySelector('[data-yemenyu-custom-accent-toggle]');
    if (customAccentToggle) {
      customAccentToggle.addEventListener('change', onCustomAccentToggleChange);
    }
    const accentHexInput = panelShadow.querySelector('[data-yemenyu-accent-hex]');
    if (accentHexInput) {
      accentHexInput.addEventListener('change', onAccentHexChange);
      accentHexInput.addEventListener('blur', onAccentHexChange);
      accentHexInput.addEventListener('keydown', onAccentHexKeydown);
    }
    const accentSat = panelShadow.querySelector('[data-yemenyu-accent-sat]');
    if (accentSat) {
      accentSat.addEventListener('pointerdown', (event) => startAccentDrag('sat', event));
      accentSat.addEventListener('keydown', (event) => onAccentSliderKeydown('sat', event));
    }
    const accentHue = panelShadow.querySelector('[data-yemenyu-accent-hue]');
    if (accentHue) {
      accentHue.addEventListener('pointerdown', (event) => startAccentDrag('hue', event));
      accentHue.addEventListener('keydown', (event) => onAccentSliderKeydown('hue', event));
    }
    panelShadow.querySelectorAll('[data-accent-swatch]').forEach((button) => {
      button.addEventListener('click', onAccentSwatchClick);
    });
    const fontCustomToggle = panelShadow.querySelector('[data-yemenyu-font-custom-toggle]');
    if (fontCustomToggle) {
      fontCustomToggle.addEventListener('click', onFontCustomToggle);
    }
    const fontCustomInput = panelShadow.querySelector('[data-yemenyu-font-input]');
    if (fontCustomInput) {
      fontCustomInput.addEventListener('input', onFontCustomInput);
    }
    const fontFileInput = panelShadow.querySelector('[data-yemenyu-font-file]');
    if (fontFileInput) {
      fontFileInput.addEventListener('change', onFontFileChange);
    }
    const fontFileRemove = panelShadow.querySelector('[data-yemenyu-font-file-remove]');
    if (fontFileRemove) {
      fontFileRemove.addEventListener('click', onFontFileRemove);
    }
    const deletedOpacityInput = panelShadow.querySelector('[data-yemenyu-deleted-opacity]');
    if (deletedOpacityInput) {
      deletedOpacityInput.addEventListener('input', onDeletedOpacityInput);
      deletedOpacityInput.addEventListener('change', onDeletedOpacityInput);
    }
    archivePage = 0;
    panelShadow.querySelector('.archive').ontoggle = () => {
      archivePage = 0;
      updateDeletedCount();
    };
    panelShadow.querySelector('.archive-prev').onclick = () => {
      archivePage = Math.max(0, archivePage - 1);
      updateDeletedCount();
    };
    panelShadow.querySelector('.archive-more').onclick = () => {
      archivePage++;
      updateDeletedCount();
    };
    const deletedClearButton = panelShadow.querySelector('[data-yemenyu-deleted-clear]');
    if (deletedClearButton) {
      deletedClearButton.addEventListener('click', onDeletedClearClick);
    }
    const profileIdForm = panelShadow.querySelector('[data-yemenyu-id-form]');
    if (profileIdForm) {
      const profileIdInput = profileIdForm.querySelector('[data-yemenyu-id-input]');
      profileIdForm.addEventListener('submit', (event) => {
        event.preventDefault();
        openProfileById(profileIdInput ? profileIdInput.value : '');
      });
      if (profileIdInput) {
        profileIdInput.addEventListener('input', () => {
          if (!profileLookupPending) {
            setProfileLookupStatus('', false);
          }
        });
      }
    }
    const textarea = panelShadow.querySelector('[data-yemenyu-ua-input]');
    if (textarea) {
      textarea.addEventListener('input', onUaCustomInput);
      textarea.addEventListener('blur', onUaCustomBlur);
    }
    const updateCheckButton = panelShadow.querySelector('[data-yemenyu-update-check]');
    if (updateCheckButton) {
      updateCheckButton.addEventListener('click', () => requestUpdateState(true));
    }
    const updateInstallButton = panelShadow.querySelector('[data-yemenyu-update-install]');
    if (updateInstallButton) {
      updateInstallButton.addEventListener('click', onUpdateInstallClick);
    }
    const updateNotesButton = panelShadow.querySelector('[data-yemenyu-update-notes]');
    if (updateNotesButton) {
      updateNotesButton.addEventListener('click', onUpdateNotesClick);
    }
    const supportOpenButton = panelShadow.querySelector('[data-yemenyu-support-open]');
    if (supportOpenButton) {
      supportOpenButton.addEventListener('click', openSupportSheet);
    }
    panelShadow.querySelectorAll('[data-yemenyu-support-close]').forEach((element) => {
      element.addEventListener('click', closeSupportSheet);
    });
    const supportCopyButton = panelShadow.querySelector('[data-yemenyu-support-copy]');
    if (supportCopyButton) {
      supportCopyButton.addEventListener('click', onSupportCopyClick);
    }
    const supportPayButton = panelShadow.querySelector('[data-yemenyu-support-pay]');
    if (supportPayButton) {
      supportPayButton.addEventListener('click', () => openExternal(PAY_URL));
    }
    document.addEventListener('keydown', onPanelKeyDown, true);
    document.addEventListener('pointerdown', onDocumentPointerDown, true);
    window.addEventListener('resize', onWindowResize);

    const activeDockButton = document.getElementById(BTN_ID);
    if (activeDockButton) {
      activeDockButton.classList.add('button--active');
    }
    closeButton.focus({ preventScroll: true });

    try {
      chrome.storage.sync.get(DEFAULTS, (result) => {
        if (!result) {
          return;
        }
        applySettingsObject(result);
        applyAll();
        syncPanelInputs();
        syncCustomFontWithSettings();
      });
    } catch (error) {}
    loadUpdateState();
  }

  function togglePanel(triggerButton) {
    if (panelHost && panelHost.isConnected) {
      closePanel();
    } else {
      openPanel(triggerButton);
    }
  }

  function loadSettings() {
    try {
      chrome.storage.sync.get(DEFAULTS, (result) => {
        if (result) {
          applySettingsObject(result);
        }
        applyAll();
        syncPanelInputs();
        syncCustomFontWithSettings();
      });
    } catch (error) {
      applyAll();
      syncCustomFontWithSettings();
    }
  }

  try {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName === 'sync') {
        const relevant = Object.keys(DEFAULTS).some((key) => changes[key]);
        if (!relevant) {
          return;
        }
        const next = { ...settings };
        for (const key of Object.keys(DEFAULTS)) {
          if (changes[key]) next[key] = changes[key].newValue ?? DEFAULTS[key];
        }
        applySettingsObject(next);
        applyAll();
        syncPanelInputs();
        syncCustomFontWithSettings();
        return;
      }
      if (areaName === 'local' && changes.archiveRevision) {
        const revision = changes.archiveRevision.newValue;
        if (revision?.owner && revision.owner !== archiveOwner()) return;
        if (archiveKey && (!revision?.chat || (!revision.edited && revision.chat === getCurrentChatKey()))) resetDeletedView();
        if (panelShadow || settings.antiDelete) refreshArchive();
      }
      if (areaName === 'local' && changes[UPDATE_STORAGE_KEY]) {
        updateState = changes[UPDATE_STORAGE_KEY].newValue || null;
        renderUpdateUi();
      }
    });
  } catch (error) {}

  document.addEventListener('yemenyu:open-profile-result', onProfileLookupResult);
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'yemax:toggle-panel') togglePanel(null);
  });
  globalThis.ymDesktop?.start({
    owner:()=>getUserIdSync()||badgeViewerId,
    name:()=>badgeDirectory.get(getUserIdSync()||badgeViewerId)?.displayName,
    openDatabase:openBadgeDatabase,chat:getCurrentChatKey,folder:getFolderItemTitle,toast:showToast,archive,
    open:()=>{openPanel(null);panelShadow.querySelector('[data-category="chats"]').click()}
  });
  startDockObserver();
  loadSettings();
  startBadgeSystem();
  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      () => {
        ensureDockButton();
        applyAll();
      },
      { once: true }
    );
  } else {
    ensureDockButton();
    applyAll();
  }
})();
