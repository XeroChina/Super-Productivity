import { ConfigFormSection, LocalizationConfig } from '../global-config.model';
import { LanguageCode, DateTimeLocales } from '../../../core/locale.constants';
import { T } from '../../../t.const';

export const LANGUAGE_SELECTION_FORM_FORM: ConfigFormSection<LocalizationConfig> = {
  title: T.GCF.LANG.TITLE,
  key: 'localization',
  items: [
    {
      key: 'lng',
      type: 'select',
      templateOptions: {
        label: T.GCF.LANG.LABEL,
        options: [
          { label: T.GCF.LANG.TIME_LOCALE_AUTO, value: null },
          { label: T.GCF.LANG.EN, value: LanguageCode.en },
          { label: T.GCF.LANG.ZH, value: LanguageCode.zh },
          { label: T.GCF.LANG.ZH_TW, value: LanguageCode.zh_tw },
        ],
      },
    },
    {
      key: 'firstDayOfWeek',
      type: 'select',
      templateOptions: {
        label: T.GCF.MISC.FIRST_DAY_OF_WEEK,
        options: [
          { label: T.GCF.LANG.TIME_LOCALE_AUTO, value: null },
          { label: T.F.TASK_REPEAT.F.SUNDAY, value: 0 },
          { label: T.F.TASK_REPEAT.F.MONDAY, value: 1 },
          { label: T.F.TASK_REPEAT.F.TUESDAY, value: 2 },
          { label: T.F.TASK_REPEAT.F.WEDNESDAY, value: 3 },
          { label: T.F.TASK_REPEAT.F.THURSDAY, value: 4 },
          { label: T.F.TASK_REPEAT.F.FRIDAY, value: 5 },
          { label: T.F.TASK_REPEAT.F.SATURDAY, value: 6 },
        ],
      },
    },
    {
      key: 'dateTimeLocale',
      type: 'select',
      templateOptions: {
        label: T.GCF.LANG.TIME_LOCALE,
        description: T.GCF.LANG.TIME_LOCALE_DESCRIPTION,
        options: [
          { label: T.GCF.LANG.TIME_LOCALE_AUTO, value: null },
          { label: T.GCF.LANG.TIME_LOCALE_EN_US, value: DateTimeLocales.en_us },
          { label: T.GCF.LANG.TIME_LOCALE_EN_GB, value: DateTimeLocales.en_gb },
          // ISO 8601 (YYYY-MM-DD + 24h) maps to the Swedish locale, which is
          // already in the shipped DateTimeLocale set — so picking it never
          // sends an unknown locale value to older clients on sync (#6484).
          { label: T.GCF.LANG.TIME_LOCALE_ISO, value: DateTimeLocales.sv },
          { label: T.GCF.LANG.TIME_LOCALE_ZH_CN, value: DateTimeLocales.zh_cn },
        ],
      },
    },
  ],
};
