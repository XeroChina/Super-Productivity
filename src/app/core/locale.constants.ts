import localeEnGB from '@angular/common/locales/en-GB';

/**
 * All of available app languages
 * ! Should use lowercase
 */
export enum LanguageCode {
  ar = 'ar',
  de = 'de',
  cs = 'cs',
  en = 'en',
  es = 'es',
  fa = 'fa',
  fi = 'fi',
  fr = 'fr',
  he = 'he',
  hr = 'hr',
  id = 'id',
  it = 'it',
  ja = 'ja',
  ko = 'ko',
  nl = 'nl',
  nb = 'nb',
  pl = 'pl',
  pt = 'pt',
  pt_br = 'pt-br', // Portuguese (Brazil)
  ru = 'ru',
  sk = 'sk',
  sv = 'sv',
  tr = 'tr',
  uk = 'uk',
  zh = 'zh', // Chinese (Simplified)
  zh_tw = 'zh-tw', // Chinese (Traditional)
  ro = 'ro',
  ro_md = 'ro-md', // Romanian (Moldova)
  vi = 'vi', // Vietnamese
}

/**
 * Single source of truth for "is this a language code the app knows?".
 * Used to validate and filter plugin `i18n.languages` declarations, which are
 * plain strings from a third-party manifest.
 */
export const SUPPORTED_LANGUAGE_CODES: ReadonlySet<string> = new Set<string>(
  Object.values(LanguageCode),
);

export const RTL_LANGUAGES: LanguageCode[] = [
  LanguageCode.ar,
  LanguageCode.fa,
  LanguageCode.he,
];

/**
 * This is a specification used to date-time localization
 * ! Should use lowercase
 */
export const DateTimeLocales = {
  ...LanguageCode,
  en_gb: `${LanguageCode.en}-gb`,
  en_us: `${LanguageCode.en}-us`,
  tr_tr: `${LanguageCode.tr}-tr`,
  de_de: `${LanguageCode.de}-de`,
  fr_fr: `${LanguageCode.fr}-fr`,
  es_es: `${LanguageCode.es}-es`,
  it_it: `${LanguageCode.it}-it`,
  ru_ru: `${LanguageCode.ru}-ru`,
  zh_cn: `${LanguageCode.zh}-cn`,
  ja_jp: `${LanguageCode.ja}-jp`,
  ko_kr: `${LanguageCode.ko}-kr`,
  cs_cz: `${LanguageCode.cs}-cz`,
  sk_sk: `${LanguageCode.sk}-sk`,
  uk_ua: `${LanguageCode.uk}-ua`,
  ro_ro: `${LanguageCode.ro}-ro`,
  ro_md: `${LanguageCode.ro}-md`,
  pl_pl: `${LanguageCode.pl}-pl`,
} as const;

export type DateTimeLocale = (typeof DateTimeLocales)[keyof typeof DateTimeLocales];

/**
 * Maps locale keys to dynamic import functions for lazy loading.
 * Only the default locale (en-GB) is statically imported; all others
 * are loaded on demand to reduce the initial bundle size.
 */
export const LocaleImportFns: Record<
  keyof typeof DateTimeLocales,
  () => Promise<{ default: unknown }>
> = {
  en: () => Promise.resolve({ default: localeEnGB }),
  en_gb: () => Promise.resolve({ default: localeEnGB }),
  en_us: () => import('@angular/common/locales/en'),
  tr_tr: () => Promise.resolve({ default: localeEnGB }),
  de_de: () => Promise.resolve({ default: localeEnGB }),
  de: () => Promise.resolve({ default: localeEnGB }),
  fr_fr: () => Promise.resolve({ default: localeEnGB }),
  es_es: () => Promise.resolve({ default: localeEnGB }),
  es: () => Promise.resolve({ default: localeEnGB }),
  it_it: () => Promise.resolve({ default: localeEnGB }),
  pt_br: () => Promise.resolve({ default: localeEnGB }),
  ru_ru: () => Promise.resolve({ default: localeEnGB }),
  ru: () => Promise.resolve({ default: localeEnGB }),
  zh_cn: () => import('@angular/common/locales/zh'),
  ja_jp: () => Promise.resolve({ default: localeEnGB }),
  ja: () => Promise.resolve({ default: localeEnGB }),
  ko_kr: () => Promise.resolve({ default: localeEnGB }),
  ko: () => Promise.resolve({ default: localeEnGB }),
  zh_tw: () => import('@angular/common/locales/zh'),
  ar: () => Promise.resolve({ default: localeEnGB }),
  cs_cz: () => Promise.resolve({ default: localeEnGB }),
  cs: () => Promise.resolve({ default: localeEnGB }),
  fa: () => Promise.resolve({ default: localeEnGB }),
  fi: () => Promise.resolve({ default: localeEnGB }),
  fr: () => Promise.resolve({ default: localeEnGB }),
  he: () => Promise.resolve({ default: localeEnGB }),
  id: () => Promise.resolve({ default: localeEnGB }),
  it: () => Promise.resolve({ default: localeEnGB }),
  pl_pl: () => Promise.resolve({ default: localeEnGB }),
  pl: () => Promise.resolve({ default: localeEnGB }),
  pt: () => Promise.resolve({ default: localeEnGB }),
  nl: () => Promise.resolve({ default: localeEnGB }),
  nb: () => Promise.resolve({ default: localeEnGB }),
  hr: () => Promise.resolve({ default: localeEnGB }),
  uk_ua: () => Promise.resolve({ default: localeEnGB }),
  uk: () => Promise.resolve({ default: localeEnGB }),
  sk_sk: () => Promise.resolve({ default: localeEnGB }),
  sk: () => Promise.resolve({ default: localeEnGB }),
  sv: () => import('@angular/common/locales/sv'),
  tr: () => Promise.resolve({ default: localeEnGB }),
  zh: () => import('@angular/common/locales/zh'),
  ro: () => Promise.resolve({ default: localeEnGB }),
  ro_ro: () => Promise.resolve({ default: localeEnGB }),
  ro_md: () => Promise.resolve({ default: localeEnGB }),
  vi: () => Promise.resolve({ default: localeEnGB }),
};

/**
 * Angular locale data for common browser-culture region variants that
 * are NOT user-selectable in the dropdown — they back the "System default"
 * option, which follows the browser's regional locale (see
 * `DateTimeFormatService`). English regions need their own data because
 * Angular's `DatePipe` would otherwise fall back through `en` (registered as
 * en-GB) and render 24h time for en-AU/en-CA/en-NZ users, while the
 * `Intl`-based code paths already render 12h for the same locale.
 *
 * Kept separate from {@link DateTimeLocales} so the `DateTimeLocale` union
 * stays limited to genuinely selectable locales. Scope is English regions
 * only: English is the most common navigator.language and the one language
 * whose bare code is pinned to en-GB. Other regional variants (es-MX,
 * fr-CA, …) still fall back to their bare language code — not always
 * region-correct, but out of scope here.
 *
 * Keys are snake_case forms of the browser culture tag (`en-AU` -> `en_au`);
 * `registerNavigatorLocale` (locale-registration.ts, awaited by an app
 * initializer before first render) matches the browser culture language against
 * them — the same `getBrowserCultureLang()` value the pipe's locale resolves to.
 * Registration itself passes no id — each data file self-reports its BCP-47
 * id, which `registerLocaleData` normalizes to lowercase.
 */
export const NAVIGATOR_FALLBACK_LOCALE_IMPORT_FNS: Record<
  string,
  () => Promise<{ default: unknown }>
> = {
  en_au: () => import('@angular/common/locales/en-AU'),
  en_ca: () => import('@angular/common/locales/en-CA'),
  en_ie: () => import('@angular/common/locales/en-IE'),
  en_in: () => import('@angular/common/locales/en-IN'),
  en_nz: () => import('@angular/common/locales/en-NZ'),
  en_ph: () => import('@angular/common/locales/en-PH'),
  en_sg: () => import('@angular/common/locales/en-SG'),
  en_za: () => import('@angular/common/locales/en-ZA'),
};

/** Default locale data, statically imported for instant availability */
export const DEFAULT_LOCALE_DATA = localeEnGB;

export const DEFAULT_LANGUAGE = LanguageCode.en;
export const DEFAULT_LOCALE = DateTimeLocales.en_gb;
export const DEFAULT_FIRST_DAY_OF_WEEK = 1; // monday
