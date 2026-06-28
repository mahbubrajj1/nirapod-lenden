import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { translations } from "../i18n/translations";

const LanguageContext = createContext(null);

export const useLang = () => useContext(LanguageContext);

function lookup(obj, path) {
  return path.split(".").reduce((acc, k) => (acc && acc[k] != null ? acc[k] : undefined), obj);
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem("nl_lang") || "en");

  useEffect(() => {
    localStorage.setItem("nl_lang", lang);
    document.documentElement.setAttribute("lang", lang);
  }, [lang]);

  const setLang = (l) => setLangState(l);
  const toggle = () => setLangState((p) => (p === "en" ? "bn" : "en"));

  const t = useCallback(
    (path) => {
      const val = lookup(translations[lang], path);
      if (val != null) return val;
      const fallback = lookup(translations.en, path);
      return fallback != null ? fallback : path;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggle, t }}>
      {children}
    </LanguageContext.Provider>
  );
}
