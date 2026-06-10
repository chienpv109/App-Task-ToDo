import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import AsyncStorage from "@react-native-async-storage/async-storage";
import en from "../locales/en/translation.json";
import vi from "../locales/vi/translation.json";

const LANGUAGE_KEY = "APP_LANGUAGE";

const resources = {
  en: { translation: en },
  vi: { translation: vi },
}

const initI18n = async () => {
  let savedLanguage = "en"; 
  try {
    const lang = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (lang) {
      savedLanguage = lang;
    }
  } catch (error) {
    console.error("Failed to load language", error);
  }

  i18n
    .use(initReactI18next)
    .init({
      compatibilityJSON: 'v4',
      resources,
      lng: savedLanguage,
      fallbackLng: "en",
      interpolation: {
        escapeValue: false,
      },
    });
};

initI18n();

export const changeLanguage = async (lng: string) => {
  try {
    await AsyncStorage.setItem(LANGUAGE_KEY, lng);
    i18n.changeLanguage(lng);
  } catch (error) {
    console.error("Failed to save language", error);
  }
};

export default i18n;
