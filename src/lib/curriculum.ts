import type { Lang } from "@/lib/languages";

export type LevelId = "A0" | "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type TopicKind = "grammar" | "vocabulary" | "skills";

export type Topic = {
  id: string;
  lang: Lang;
  level: LevelId;
  kind: TopicKind;
  title: string;
  summary: string;
};

export type Level = {
  id: LevelId;
  name: string;
  tagline: string;
  description: string;
};

export const LEVELS: Level[] = [
  {
    id: "A0",
    name: "Starter",
    tagline: "First steps",
    description: "The alphabet, sounds, first words and phrases. For complete beginners.",
  },
  {
    id: "A1",
    name: "Beginner",
    tagline: "Simple everyday English",
    description: "Talk about yourself, your family and daily routine with basic grammar.",
  },
  {
    id: "A2",
    name: "Elementary",
    tagline: "Getting around",
    description: "Past and future, comparisons, shopping, travel and short conversations.",
  },
  {
    id: "B1",
    name: "Intermediate",
    tagline: "Independent user",
    description: "Perfect tenses, conditionals, the passive and expressing opinions.",
  },
  {
    id: "B2",
    name: "Upper-Intermediate",
    tagline: "Confident communication",
    description: "Complex tenses, reported speech, nuance and natural phrasing.",
  },
  {
    id: "C1",
    name: "Advanced",
    tagline: "Fluent and flexible",
    description: "Inversion, cleft sentences, academic and professional English.",
  },
  {
    id: "C2",
    name: "Proficient",
    tagline: "Near-native mastery",
    description: "Subtle meaning, style, idiom and register at the highest level.",
  },
];

// Level texts for the Spanish course; the English ones are in LEVELS above.
const LEVEL_TEXT_ES: Record<LevelId, { tagline: string; description: string }> = {
  A0: { tagline: "First steps", description: "Spanish sounds, accents, first words and the verb ser. For complete beginners." },
  A1: { tagline: "Simple everyday Spanish", description: "Ser and estar, the present tense, gustar and talking about your day." },
  A2: { tagline: "Getting around", description: "The past tenses, commands, por and para, shopping, travel and short conversations." },
  B1: { tagline: "Independent user", description: "The subjunctive, the conditional, object pronouns and giving opinions." },
  B2: { tagline: "Confident communication", description: "Imperfect subjunctive, unreal conditionals, reported speech and natural phrasing." },
  C1: { tagline: "Fluent and flexible", description: "Advanced subjunctive, formal style, idioms and the varieties of Spanish." },
  C2: { tagline: "Near-native mastery", description: "Nuance, style, refranes, lunfardo and register at the highest level." },
};

export function levelText(level: Level, lang: Lang) {
  return lang === "es" ? LEVEL_TEXT_ES[level.id] : { tagline: level.tagline, description: level.description };
}

type TopicSeed = [kind: TopicKind, title: string, summary: string];

const EN_SEEDS: Record<LevelId, TopicSeed[]> = {
  A0: [
    ["skills", "The English alphabet", "Letter names, spelling your name, the sounds of letters."],
    ["skills", "Basic sounds and reading", "Vowels, consonants and how simple words are read."],
    ["vocabulary", "Greetings and introductions", "Hello, goodbye, my name is, nice to meet you."],
    ["vocabulary", "Numbers 0–100", "Counting, ages, phone numbers and prices."],
    ["vocabulary", "Colours and common objects", "Everyday things around you and their colours."],
    ["grammar", "Personal pronouns", "I, you, he, she, it, we, they."],
    ["grammar", "The verb to be: am, is, are", "I am, she is, they are — statements and questions."],
    ["grammar", "Articles a and an", "When to say a book and an apple."],
    ["grammar", "This, that, these, those", "Pointing at things near and far."],
    ["vocabulary", "Classroom phrases", "Can you repeat, please? How do you say…?"],
  ],
  A1: [
    ["grammar", "Present Simple", "Habits and facts: I work, she works, do you work?"],
    ["grammar", "Present Continuous", "Actions happening now: I am reading."],
    ["grammar", "Have got and have", "Talking about possessions and family."],
    ["grammar", "Plural nouns", "Regular and irregular plurals: cats, children, men."],
    ["grammar", "Possessives", "My, your, his and the possessive 's."],
    ["grammar", "There is / there are", "Describing what is in a place."],
    ["grammar", "Can and can't", "Ability and permission."],
    ["grammar", "Prepositions of place", "In, on, under, next to, between."],
    ["grammar", "Prepositions of time", "At 5 o'clock, on Monday, in July."],
    ["grammar", "Adverbs of frequency", "Always, usually, sometimes, never."],
    ["grammar", "Question words", "What, where, when, who, why, how."],
    ["vocabulary", "Family and people", "Family members and describing people."],
    ["vocabulary", "Daily routine", "Get up, have breakfast, go to work."],
    ["vocabulary", "Food and drink", "Ordering, likes and dislikes."],
    ["vocabulary", "Time, days and months", "Telling the time and talking about dates."],
  ],
  A2: [
    ["grammar", "Past Simple: regular verbs", "Worked, played, studied — and spelling rules."],
    ["grammar", "Past Simple: irregular verbs", "Went, saw, bought — the most common forms."],
    ["grammar", "Past Simple: was and were", "I was tired. They were at school. Was it good?"],
    ["grammar", "Past Continuous", "I was walking when it started to rain."],
    ["grammar", "Present Simple vs Present Continuous", "I work here vs I'm working now."],
    ["grammar", "Word order in questions", "Where do you live? Do you like tea? Is she at home?"],
    ["grammar", "There was / there were", "Describing places and things in the past."],
    ["grammar", "Future: going to", "Plans and predictions based on evidence."],
    ["grammar", "Future: will", "Decisions, promises and predictions."],
    ["grammar", "Comparatives and superlatives", "Bigger, the biggest, more interesting."],
    ["grammar", "Countable and uncountable nouns", "Some, any, much, many, a lot of."],
    ["grammar", "Articles: a, an, the", "When to use a, an, the or no article."],
    ["grammar", "Object pronouns", "Me, him, her, us, them."],
    ["grammar", "Would like and polite requests", "Would you like…? Can I have…? Could you…?"],
    ["grammar", "Must, have to, should", "Obligation and advice."],
    ["grammar", "Verb + -ing or to-infinitive", "I enjoy swimming, I want to swim."],
    ["grammar", "Infinitive of purpose", "I went to the shop to buy some milk."],
    ["grammar", "Imperatives and let's", "Open the door, please. Let's go to the park."],
    ["grammar", "Adverbs of manner", "Quickly, well, carefully."],
    ["grammar", "Present Perfect: ever and never", "Have you ever been to Paris? I've never tried sushi."],
    ["vocabulary", "House and home", "Rooms, furniture and describing your home."],
    ["vocabulary", "Describing people and clothes", "Tall, curly hair, a blue jacket, smart, casual."],
    ["vocabulary", "Town and country", "Places in a town, things in the countryside."],
    ["vocabulary", "Dates and ordinal numbers", "First, second, the 3rd of May, birthdays."],
    ["vocabulary", "Feelings: -ed and -ing adjectives", "Bored or boring? Interested or interesting?"],
    ["vocabulary", "Shopping and money", "Prices, sizes, paying and returning things."],
    ["vocabulary", "Travel and directions", "Transport, tickets, asking the way."],
    ["vocabulary", "Health and the body", "At the doctor's, common symptoms."],
    ["vocabulary", "Weather and seasons", "Describing the weather and the climate."],
    ["skills", "At a restaurant", "Booking a table, ordering food and asking for the bill."],
    ["skills", "On the phone", "Calling, leaving a message and asking someone to repeat."],
  ],
  B1: [
    ["grammar", "Present Perfect", "Experience and recent events: I have been to London."],
    ["grammar", "Present Perfect vs Past Simple", "Have you ever…? vs When did you…?"],
    ["grammar", "Present Perfect Continuous", "I have been waiting for an hour."],
    ["grammar", "Past Perfect", "The train had left when we arrived."],
    ["grammar", "Used to and would", "Past habits and states."],
    ["grammar", "Zero and first conditional", "If you heat ice, it melts. If it rains, I'll stay."],
    ["grammar", "Second conditional", "If I had more time, I would travel."],
    ["grammar", "The passive: present and past", "It is made in China. It was built in 1900."],
    ["grammar", "Relative clauses", "Who, which, that, where, whose."],
    ["grammar", "Modals of deduction", "It must be, it might be, it can't be."],
    ["grammar", "Phrasal verbs: the basics", "Get up, look for, give up, turn on."],
    ["vocabulary", "Work and jobs", "Workplaces, responsibilities and applying for jobs."],
    ["vocabulary", "Feelings and opinions", "Expressing how you feel and what you think."],
    ["skills", "Agreeing and disagreeing", "Polite ways to share and challenge opinions."],
    ["vocabulary", "Technology and the internet", "Devices, apps and online life."],
  ],
  B2: [
    ["grammar", "Narrative tenses", "Combining past tenses to tell a story."],
    ["grammar", "Future Continuous and Future Perfect", "This time tomorrow I'll be flying. I'll have finished."],
    ["grammar", "Third conditional", "If I had known, I would have come."],
    ["grammar", "Mixed conditionals", "If I had studied, I would be a doctor now."],
    ["grammar", "Wish and if only", "I wish I knew. If only I had listened."],
    ["grammar", "Reported speech", "She said that she was tired."],
    ["grammar", "Reporting verbs", "Suggest, deny, admit, warn, persuade."],
    ["grammar", "The passive: all tenses", "It has been decided, it will be done."],
    ["grammar", "Causative have and get", "I had my hair cut. I got my car repaired."],
    ["grammar", "Modals of past deduction", "He must have left. She can't have known."],
    ["grammar", "Gerunds and infinitives: meaning change", "Stop smoking vs stop to smoke."],
    ["vocabulary", "Linking words and discourse markers", "However, although, despite, whereas."],
    ["vocabulary", "Collocations", "Make a decision, do homework, heavy rain."],
    ["vocabulary", "Phrasal verbs in context", "Common phrasal verbs for everyday situations."],
    ["skills", "Formal and informal writing", "Emails, letters and choosing the right tone."],
  ],
  C1: [
    ["grammar", "Inversion for emphasis", "Never have I seen… Not only did she…"],
    ["grammar", "Cleft sentences", "What I need is… It was John who…"],
    ["grammar", "Advanced conditionals", "Were I to…, Had I known…, But for…"],
    ["grammar", "Participle clauses", "Having finished the work, she left."],
    ["grammar", "Nominalisation", "Turning verbs into nouns for formal style."],
    ["grammar", "Advanced passive structures", "It is said that… He is believed to…"],
    ["grammar", "Subjunctive and unreal past", "I suggest that he be… It's time we left."],
    ["grammar", "Ellipsis and substitution", "Leaving words out naturally: I hope so, so do I."],
    ["vocabulary", "Hedging and softening", "It would appear that, to some extent, arguably."],
    ["vocabulary", "Idioms and fixed expressions", "Common idioms and when to use them."],
    ["vocabulary", "Word formation", "Prefixes, suffixes and building word families."],
    ["vocabulary", "Academic vocabulary", "Words for essays, reports and presentations."],
    ["skills", "Presenting and persuading", "Structuring an argument and convincing an audience."],
  ],
  C2: [
    ["grammar", "Fine distinctions in tense and aspect", "Choosing tenses for subtle shifts in meaning."],
    ["grammar", "Complex sentence structures", "Embedding, fronting and balancing long sentences."],
    ["grammar", "Modality: degrees of certainty", "Fine shades of possibility, obligation and attitude."],
    ["grammar", "Emphasis and focus", "Do-support, fronting and stress for impact."],
    ["vocabulary", "Register and style", "Moving between formal, neutral and colloquial English."],
    ["vocabulary", "Connotation and nuance", "Thin vs slim vs skinny — choosing the precise word."],
    ["vocabulary", "Advanced idioms and figurative language", "Metaphor, understatement and wordplay."],
    ["vocabulary", "Proverbs and cultural references", "Sayings and references native speakers use."],
    ["skills", "Rhetoric and argumentation", "Rhetorical devices and building a strong case."],
    ["skills", "Critical reading", "Detecting tone, bias and implied meaning."],
    ["skills", "Natural spoken English", "Fillers, vague language and conversational flow."],
  ],
};

function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[–—]/g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const ES_SEEDS: Record<LevelId, TopicSeed[]> = {
  A0: [
    ["skills", "The Spanish alphabet and sounds", "Letters, ñ, ll, rr, j and how Spanish words are read."],
    ["skills", "Stress and written accents", "Where the stress falls and why some words have á, é, í."],
    ["vocabulary", "Greetings and introductions", "Hola, buenos días, me llamo…, mucho gusto."],
    ["vocabulary", "Numbers 0–100", "Counting, ages, phone numbers and prices."],
    ["vocabulary", "Colours and everyday objects", "Rojo, azul, la mesa, el libro."],
    ["grammar", "Subject pronouns", "Yo, tú, vos, él, ella, usted, nosotros, vosotros, ustedes."],
    ["grammar", "The verb ser", "Soy, eres, es — who you are and where you are from."],
    ["grammar", "Articles and noun gender", "El, la, un, una — masculine and feminine nouns."],
    ["grammar", "Plural nouns", "Casa → casas, ciudad → ciudades."],
    ["vocabulary", "Classroom phrases", "¿Cómo se dice…? Más despacio, por favor."],
  ],
  A1: [
    ["grammar", "Ser vs estar: the basics", "Es alto vs está cansado."],
    ["grammar", "Present tense: regular verbs", "-ar, -er, -ir verbs: hablo, como, vivo."],
    ["grammar", "Present tense: common irregular verbs", "Tener, ir, hacer, poder, querer."],
    ["grammar", "Stem-changing verbs", "Quiero, puedo, pido — e→ie, o→ue, e→i."],
    ["grammar", "Hay vs estar", "Hay un banco cerca. El banco está en la plaza."],
    ["grammar", "Adjective agreement", "Un chico alto, una chica alta, unos libros nuevos."],
    ["grammar", "Possessives", "Mi, tu, su, nuestro."],
    ["grammar", "Demonstratives", "Este, ese, aquel."],
    ["grammar", "Question words", "Qué, dónde, cuándo, cómo, por qué, cuánto."],
    ["grammar", "Gustar and similar verbs", "Me gusta, me encanta, me interesa."],
    ["grammar", "Reflexive verbs", "Me levanto, te llamas, se ducha."],
    ["grammar", "Ir a + infinitive", "Voy a viajar — plans for the future."],
    ["vocabulary", "Family and people", "Family members and describing people."],
    ["vocabulary", "Daily routine", "Levantarse, desayunar, ir al trabajo."],
    ["vocabulary", "Food and drink", "Ordering, likes and dislikes."],
    ["vocabulary", "Time, days and months", "¿Qué hora es? Days, months and dates."],
  ],
  A2: [
    ["grammar", "Present perfect (pretérito perfecto)", "He comido, has viajado — and why Argentina uses it less."],
    ["grammar", "Preterite: regular verbs", "Hablé, comí, viví — finished past actions."],
    ["grammar", "Preterite: irregular verbs", "Fui, tuve, hice, estuve."],
    ["grammar", "Imperfect tense", "Era, tenía, hablaba — descriptions and habits in the past."],
    ["grammar", "Preterite vs imperfect", "Llovía cuando salí."],
    ["grammar", "Estar + gerund", "Estoy comiendo — actions in progress."],
    ["grammar", "Direct and indirect object pronouns", "Lo, la, le, les."],
    ["grammar", "Comparatives and superlatives", "Más alto que, el más alto, mejor, peor."],
    ["grammar", "Muy, mucho, poco, bastante", "Words for quantity and intensity."],
    ["grammar", "Por vs para: the basics", "Gracias por…, un regalo para ti."],
    ["grammar", "Affirmative commands", "Habla, come, ven — with tú and vos."],
    ["grammar", "Simple future", "Hablaré, tendré — predictions and promises."],
    ["grammar", "Obligation: tener que, hay que, deber", "Tengo que estudiar. Hay que esperar."],
    ["vocabulary", "Shopping and money", "Prices, sizes, paying and returning things."],
    ["vocabulary", "Travel and directions", "Transport, tickets, asking the way."],
    ["vocabulary", "Health and the body", "At the doctor's, common symptoms."],
    ["vocabulary", "Weather and seasons", "Hace calor, llueve, está nublado."],
    ["vocabulary", "House and home", "Rooms, furniture and describing your home."],
    ["vocabulary", "Clothes and appearance", "Pelo rizado, una chaqueta azul, ser alto."],
    ["vocabulary", "Town and city", "Places in town and getting around."],
    ["skills", "At a restaurant", "Booking a table, ordering and asking for the bill."],
    ["skills", "On the phone", "Calling, leaving a message and asking someone to repeat."],
  ],
  B1: [
    ["grammar", "Present subjunctive: forms", "Hable, coma, viva and the common irregulars."],
    ["grammar", "Subjunctive for wishes and feelings", "Quiero que vengas. Me alegra que estés aquí."],
    ["grammar", "Subjunctive for doubt and opinion", "No creo que sea verdad. Es posible que llueva."],
    ["grammar", "Pluperfect", "Había salido cuando llegaste."],
    ["grammar", "Negative commands", "No hables, no comas, no vengas."],
    ["grammar", "Conditional tense", "Me gustaría, podría, sería."],
    ["grammar", "Real conditionals", "Si tengo tiempo, iré."],
    ["grammar", "Double object pronouns", "Se lo doy, te la presto."],
    ["grammar", "Relative pronouns", "Que, quien, donde, lo que."],
    ["grammar", "Impersonal and passive se", "Se habla español. Se venden pisos."],
    ["grammar", "Verbs of change", "Ponerse, volverse, hacerse, quedarse."],
    ["vocabulary", "Work and jobs", "Workplaces, responsibilities and job interviews."],
    ["vocabulary", "Feelings and opinions", "Expressing how you feel and what you think."],
    ["vocabulary", "Technology and the internet", "Devices, apps and online life."],
    ["skills", "Agreeing and disagreeing", "Polite ways to share and challenge opinions."],
  ],
  B2: [
    ["grammar", "Imperfect subjunctive", "Quería que vinieras. Ojalá tuviera tiempo."],
    ["grammar", "Unreal conditionals", "Si tuviera dinero, viajaría."],
    ["grammar", "Past unreal conditionals", "Si hubiera sabido, habría venido."],
    ["grammar", "Reported speech", "Dijo que estaba cansada."],
    ["grammar", "Subjunctive in time clauses", "Cuando llegues, llámame."],
    ["grammar", "Subjunctive for purpose and concession", "Para que, aunque, a pesar de que."],
    ["grammar", "Passive voice with ser", "La casa fue construida en 1900."],
    ["grammar", "Verbal periphrases", "Acabar de, volver a, seguir + gerund, llevar + time."],
    ["grammar", "Future and conditional of probability", "Serán las diez. Estaría cansado."],
    ["vocabulary", "Discourse connectors", "Sin embargo, por lo tanto, en cambio."],
    ["vocabulary", "Collocations", "Tomar una decisión, hacer cola, dar un paseo."],
    ["vocabulary", "Expressions with common verbs", "Dar, echar, poner, quedar."],
    ["skills", "Formal and informal writing", "Emails, letters and choosing the right tone."],
  ],
  C1: [
    ["grammar", "Advanced uses of the subjunctive", "El hecho de que, como si, relative clauses."],
    ["grammar", "Complex relative clauses", "El cual, cuyo, lo cual."],
    ["grammar", "Nominalisation and formal style", "Turning verbs into nouns for formal Spanish."],
    ["grammar", "Emphatic structures", "Lo que necesito es…, es que…, sí que."],
    ["grammar", "All the uses of se", "Reflexive, reciprocal, accidental and impersonal se."],
    ["vocabulary", "Hedging and softening", "Al parecer, en cierta medida, quizá."],
    ["vocabulary", "Idioms and fixed expressions", "Common idioms and when to use them."],
    ["vocabulary", "Word formation", "Prefixes, suffixes, diminutives and augmentatives."],
    ["vocabulary", "Academic vocabulary", "Words for essays, reports and presentations."],
    ["skills", "Presenting and persuading", "Structuring an argument and convincing an audience."],
    ["skills", "Varieties of Spanish", "Spain, Argentina, Mexico: sounds, words and grammar."],
  ],
  C2: [
    ["grammar", "Fine distinctions of mood and tense", "Choosing tense and mood for subtle meaning."],
    ["grammar", "Complex sentence structures", "Long sentences, fronting and balance."],
    ["grammar", "Emphasis and word order", "Moving words for focus and style."],
    ["vocabulary", "Register and style", "Moving between formal, neutral and colloquial Spanish."],
    ["vocabulary", "Connotation and nuance", "Choosing the precise word."],
    ["vocabulary", "Figurative language and proverbs", "Metaphors, refranes and wordplay."],
    ["vocabulary", "Lunfardo and Rioplatense Spanish", "Argentine slang: laburo, bondi, mina, che."],
    ["skills", "Rhetoric and argumentation", "Rhetorical devices and building a strong case."],
    ["skills", "Critical reading", "Detecting tone, bias and implied meaning."],
    ["skills", "Natural spoken Spanish", "Fillers, vague language and conversational flow."],
  ],
};

function buildTopics(lang: Lang, seeds: Record<LevelId, TopicSeed[]>): Topic[] {
  // English ids have no prefix so progress saved before Spanish existed keeps working.
  const prefix = lang === "en" ? "" : `${lang}-`;
  return LEVELS.flatMap((level) =>
    seeds[level.id].map(([kind, title, summary]) => ({
      id: `${prefix}${level.id.toLowerCase()}-${slugify(title)}`,
      lang,
      level: level.id,
      kind,
      title,
      summary,
    })),
  );
}

export const TOPICS: Topic[] = [...buildTopics("en", EN_SEEDS), ...buildTopics("es", ES_SEEDS)];

export function getLevel(id: string): Level | undefined {
  return LEVELS.find((l) => l.id.toLowerCase() === id.toLowerCase());
}

export function getTopic(id: string): Topic | undefined {
  return TOPICS.find((t) => t.id === id);
}

export function topicsForLevel(level: LevelId, lang: Lang = "en"): Topic[] {
  return TOPICS.filter((t) => t.level === level && t.lang === lang);
}

export function topicsForLang(lang: Lang): Topic[] {
  return TOPICS.filter((t) => t.lang === lang);
}

export const KIND_LABEL: Record<TopicKind, string> = {
  grammar: "Grammar",
  vocabulary: "Vocabulary",
  skills: "Skills",
};
