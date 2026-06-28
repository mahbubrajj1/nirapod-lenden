import { useLang } from "../context/LanguageContext";
import { Globe } from "lucide-react";

export default function LanguageSwitcher({ compact }) {
  const { lang, setLang } = useLang();
  return (
    <div
      data-testid="language-switcher"
      className="inline-flex items-center rounded-full border border-nl-border bg-white/60 p-0.5 backdrop-blur"
    >
      <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-nl-textMuted" />
      <button
        data-testid="lang-switch-en"
        onClick={() => setLang("en")}
        className={`rounded-full px-3 py-1 text-xs font-bold transition-all ${
          lang === "en" ? "bg-nl-primary text-white shadow-sm" : "text-nl-textSecondary hover:text-nl-primary"
        }`}
      >
        EN
      </button>
      <button
        data-testid="lang-switch-bn"
        onClick={() => setLang("bn")}
        className={`rounded-full px-3 py-1 text-xs font-bold transition-all ${
          lang === "bn" ? "bg-nl-primary text-white shadow-sm" : "text-nl-textSecondary hover:text-nl-primary"
        }`}
      >
        বাংলা
      </button>
    </div>
  );
}
