import type { LevelId } from "@/lib/curriculum";

export type BookUnit = {
  unit: number;
  /** What the unit covers, in our own words. */
  covers: string;
  topics: string[];
  readings: string[];
};

export type Textbook = { id: string; name: string; level: LevelId; units: BookUnit[] };

// Unit-by-unit study guide for learners who use these coursebooks in class.
// Only unit numbers and the language points are referenced; the books' content is not reproduced.
export const TEXTBOOKS: Textbook[] = [
  {
    id: "english-file-elementary",
    name: "English File Elementary",
    level: "A2",
    units: [
      {
        unit: 1,
        covers: "to be, subject pronouns, possessive adjectives, numbers, the alphabet",
        topics: ["a0-the-verb-to-be-am-is-are", "a0-personal-pronouns", "a1-possessives", "a0-numbers-0-100", "a0-the-english-alphabet"],
        readings: ["a2-hello-from-edinburgh"],
      },
      {
        unit: 2,
        covers: "a / an, plurals, this / that / these / those, adjectives, colours",
        topics: ["a0-articles-a-and-an", "a1-plural-nouns", "a0-this-that-these-those", "a0-colours-and-common-objects"],
        readings: ["a2-whats-on-my-desk"],
      },
      {
        unit: 3,
        covers: "Present Simple, word order in questions, jobs",
        topics: ["a1-present-simple", "a1-question-words", "a1-daily-routine"],
        readings: ["a2-a-night-nurse"],
      },
      {
        unit: 4,
        covers: "Whose…?, possessive 's, prepositions of time, adverbs of frequency, family",
        topics: ["a1-possessives", "a1-prepositions-of-time", "a1-adverbs-of-frequency", "a1-family-and-people"],
        readings: ["a2-sunday-at-grandmas"],
      },
      {
        unit: 5,
        covers: "can / can't, Present Continuous, Present Simple or Continuous, weather",
        topics: ["a1-can-and-can-t", "a1-present-continuous", "a2-present-simple-vs-present-continuous", "a2-weather-and-seasons"],
        readings: ["a2-the-talent-show", "a2-postcard-from-vancouver"],
      },
      {
        unit: 6,
        covers: "object pronouns, like + -ing, dates and ordinal numbers, phone language",
        topics: ["a2-object-pronouns", "a2-verb-ing-or-to-infinitive", "a2-dates-and-ordinal-numbers", "a2-on-the-phone"],
        readings: ["a2-music-in-my-life"],
      },
      {
        unit: 7,
        covers: "was / were, Past Simple regular and irregular verbs",
        topics: ["a2-past-simple-regular-verbs", "a2-past-simple-irregular-verbs", "a2-travel-and-directions"],
        readings: ["a2-a-night-to-remember"],
      },
      {
        unit: 8,
        covers: "there is / there are, there was / there were, some / any, the house, prepositions",
        topics: ["a1-there-is-there-are", "a2-there-was-there-were", "a2-house-and-home", "a1-prepositions-of-place"],
        readings: ["a2-the-house-on-hill-street"],
      },
      {
        unit: 9,
        covers: "countable and uncountable nouns, how much / how many, comparatives, food",
        topics: ["a2-countable-and-uncountable-nouns", "a2-comparatives-and-superlatives", "a1-food-and-drink", "a2-at-a-restaurant"],
        readings: ["a2-whats-in-your-fridge"],
      },
      {
        unit: 10,
        covers: "superlatives, be going to for plans and predictions, places and holidays",
        topics: ["a2-comparatives-and-superlatives", "a2-future-going-to", "a2-town-and-country"],
        readings: ["a2-two-cities", "a2-our-big-plan"],
      },
      {
        unit: 11,
        covers: "adverbs, verbs + to-infinitive, articles, the internet",
        topics: ["a2-adverbs-of-manner", "a2-verb-ing-or-to-infinitive", "a2-articles-a-an-the"],
        readings: ["a2-learning-online"],
      },
      {
        unit: 12,
        covers: "Present Perfect, Present Perfect or Past Simple",
        topics: ["a2-present-perfect-ever-and-never", "b1-present-perfect-vs-past-simple"],
        readings: ["a2-have-you-ever"],
      },
    ],
  },
  {
    id: "headway-elementary",
    name: "Headway Elementary",
    level: "A2",
    units: [
      {
        unit: 1,
        covers: "to be, possessive adjectives, family, opposite adjectives",
        topics: ["a0-the-verb-to-be-am-is-are", "a1-possessives", "a1-family-and-people"],
        readings: ["a2-hello-from-edinburgh"],
      },
      {
        unit: 2,
        covers: "Present Simple with he / she / it, questions and negatives, jobs",
        topics: ["a1-present-simple", "a1-question-words", "a1-daily-routine"],
        readings: ["a2-a-night-nurse"],
      },
      {
        unit: 3,
        covers: "Present Simple with I / you / we / they, seasons, months, free time",
        topics: ["a1-present-simple", "a2-weather-and-seasons", "a1-time-days-and-months", "a1-adverbs-of-frequency"],
        readings: ["a2-sunday-at-grandmas"],
      },
      {
        unit: 4,
        covers: "there is / are, some / any / a lot of, this / that / these / those, prepositions of place",
        topics: ["a1-there-is-there-are", "a2-countable-and-uncountable-nouns", "a0-this-that-these-those", "a1-prepositions-of-place", "a2-house-and-home"],
        readings: ["a2-the-house-on-hill-street", "a2-whats-on-my-desk"],
      },
      {
        unit: 5,
        covers: "can / can't, was / were / could, words that go together",
        topics: ["a1-can-and-can-t", "a2-past-simple-irregular-verbs"],
        readings: ["a2-the-talent-show"],
      },
      {
        unit: 6,
        covers: "Past Simple regular and irregular verbs, time expressions, -ed / -ing adjectives",
        topics: ["a2-past-simple-regular-verbs", "a2-past-simple-irregular-verbs", "a2-feelings-ed-and-ing-adjectives"],
        readings: ["a2-a-night-to-remember"],
      },
      {
        unit: 7,
        covers: "Past Simple questions and negatives, prepositions in / at / on, adverbs",
        topics: ["a2-past-simple-irregular-verbs", "a1-prepositions-of-time", "a2-adverbs-of-manner", "a2-dates-and-ordinal-numbers"],
        readings: ["a2-music-in-my-life"],
      },
      {
        unit: 8,
        covers: "countable and uncountable nouns, would like, much / many, food and daily needs",
        topics: ["a2-countable-and-uncountable-nouns", "a2-would-like-and-polite-requests", "a1-food-and-drink", "a2-shopping-and-money", "a2-articles-a-an-the"],
        readings: ["a2-whats-in-your-fridge"],
      },
      {
        unit: 9,
        covers: "comparatives, have got, superlatives, town and country, prepositions of movement",
        topics: ["a2-comparatives-and-superlatives", "a1-have-got-and-have", "a2-town-and-country", "a2-travel-and-directions"],
        readings: ["a2-two-cities"],
      },
      {
        unit: 10,
        covers: "Present Continuous, Present Simple or Continuous, whose / who's, describing people, clothes",
        topics: ["a1-present-continuous", "a2-present-simple-vs-present-continuous", "a2-describing-people-and-clothes"],
        readings: ["a2-postcard-from-vancouver"],
      },
      {
        unit: 11,
        covers: "going to for the future, infinitive of purpose, the weather",
        topics: ["a2-future-going-to", "a2-infinitive-of-purpose", "a2-weather-and-seasons"],
        readings: ["a2-our-big-plan", "a2-learning-online"],
      },
      {
        unit: 12,
        covers: "Present Perfect with ever / never / yet / already / just, transport",
        topics: ["a2-present-perfect-ever-and-never", "b1-present-perfect", "a2-travel-and-directions"],
        readings: ["a2-have-you-ever"],
      },
    ],
  },
];

export function textbooksForLevel(level: LevelId) {
  return TEXTBOOKS.filter((b) => b.level === level);
}
