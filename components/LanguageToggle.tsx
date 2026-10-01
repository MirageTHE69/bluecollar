import { setLocale } from "@/app/actions/auth";
import type { Locale } from "@/lib/i18n";

const LANGUAGES: { locale: Locale; label: string }[] = [
  { locale: "en", label: "English" },
  { locale: "hi", label: "हिन्दी" },
];

/** Language switch for worker screens. Works without JavaScript. */
export default function LanguageToggle({ current }: { current: Locale }) {
  return (
    <form action={setLocale} className="lang-toggle" aria-label="Language">
      {LANGUAGES.map((l) => (
        <button
          key={l.locale}
          name="locale"
          value={l.locale}
          lang={l.locale}
          aria-pressed={l.locale === current}
          className={`lang-btn${l.locale === current ? " is-on" : ""}`}
        >
          {l.label}
        </button>
      ))}
    </form>
  );
}
