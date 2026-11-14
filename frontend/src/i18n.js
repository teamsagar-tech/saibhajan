import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en';
import mr from './locales/mr';
import hi from './locales/hi';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      mr: { translation: mr },
      en: { translation: en },
      hi: { translation: hi }
    },
    // Default language is Marathi (mr) unless the user explicitly selected another language stored in localStorage
    lng: (typeof window !== 'undefined' && localStorage.getItem('i18nextLng')) || 'mr',
    fallbackLng: 'mr',
    detection: {
      order: ['localStorage', 'htmlTag'],
      lookupLocalStorage: 'i18nextLng',
      caches: ['localStorage']
    },
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    }
  });

export default i18n;
