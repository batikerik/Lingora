export type Lang = "en" | "es";

export type Language = {
  id: Lang;
  /** English name, used in the (English) interface. */
  name: string;
  /** The language's own name. */
  native: string;
  /** Short code shown in the switcher. */
  code: string;
  /** Voice for read-aloud and the Live API. */
  speech: string;
  /** How the AI should understand "this language". */
  forAi: string;
};

export const LANGUAGES: Record<Lang, Language> = {
  en: {
    id: "en",
    name: "English",
    native: "English",
    code: "EN",
    speech: "en-GB",
    forAi: "English (natural, modern English)",
  },
  es: {
    id: "es",
    name: "Spanish",
    native: "Español",
    code: "ES",
    speech: "es-ES",
    forAi:
      "Spanish. Use the Spanish of Spain (castellano peninsular) as the standard. Where Argentine (Rioplatense) Spanish is different — voseo (vos tenés, vos sos), ustedes instead of vosotros, ll/y pronounced like «ш», the preterite instead of the present perfect, and everyday words like colectivo, auto, celular, pileta, che — point it out",
  },
};

export const LANG_IDS = Object.keys(LANGUAGES) as Lang[];

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && value in LANGUAGES;
}
