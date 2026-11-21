import type { LevelId } from "@/lib/curriculum";
import type { Lang } from "@/lib/languages";

export type ReadingQuestion = {
  type: "choice" | "truefalse" | "gap";
  prompt: string;
  options?: string[];
  answer: string;
  /** Other answers that also count as correct (gaps only). */
  accept?: string[];
  /** Why the answer is right, in Russian. */
  explain: string;
};

export type Reading = {
  id: string;
  /** Language of the text; English when missing. */
  lang?: Lang;
  level: LevelId;
  title: string;
  summary: string;
  /** Grammar and vocabulary the text practises. */
  focus: string[];
  text: string;
  glossary: { word: string; ru: string }[];
  questions: ReadingQuestion[];
};

const tf = (prompt: string, answer: boolean, explain: string): ReadingQuestion => ({
  type: "truefalse",
  prompt,
  options: ["True", "False"],
  answer: answer ? "True" : "False",
  explain,
});

// Original texts written for Lingora. They follow the syllabus of popular Elementary courses
// (English File Elementary, Headway Elementary), but none of the books' own texts are used.
export const READINGS: Reading[] = [
  {
    id: "a2-hello-from-edinburgh",
    level: "A2",
    title: "Hello from Edinburgh",
    summary: "A student writes a blog about her English school, her class and her host family.",
    focus: ["Verb to be", "Possessive adjectives", "Countries"],
    text: `Hi everyone! My name's Lucía and I'm from Valencia, in Spain. I'm twenty-three years old and I'm a student. This month I'm in Edinburgh, in Scotland, at an English language school. My school is in the city centre and it's very old and beautiful.

My class is small. There are eight students and we are from six different countries. Kenji is from Japan. He's very funny. Amira and her sister, Leila, are from Egypt. Their English is very good! My teacher's name is Mr Grant. He's Scottish and he's very patient.

My host family are the Wilsons. Mrs Wilson is a doctor and her husband is a cook in a restaurant, so the food at home is great! Their house is small, but it's warm and friendly. Their dog's name is Biscuit.

Edinburgh is cold and it's often windy, but I'm very happy here. Are you a student too? Where are you from? Write to me!`,
    glossary: [
      { word: "host family", ru: "семья, у которой живёт студент" },
      { word: "city centre", ru: "центр города" },
      { word: "funny", ru: "весёлый, смешной" },
      { word: "patient", ru: "терпеливый" },
      { word: "cook", ru: "повар" },
      { word: "friendly", ru: "дружелюбный, уютный" },
      { word: "windy", ru: "ветреный" },
    ],
    questions: [
      {
        type: "choice",
        prompt: "Where is Lucía from?",
        options: ["Scotland", "Spain", "Japan", "Egypt"],
        answer: "Spain",
        explain: "«I'm from Valencia, in Spain». В Эдинбурге (Шотландия) она только учится в этом месяце.",
      },
      {
        type: "choice",
        prompt: "How many students are in her class?",
        options: ["Six", "Eight", "Twenty-three"],
        answer: "Eight",
        explain: "«There are eight students». Шесть — это число стран, а 23 — возраст Лусии.",
      },
      {
        type: "choice",
        prompt: "What is Mr Wilson's job?",
        options: ["He's a doctor.", "He's a teacher.", "He's a cook."],
        answer: "He's a cook.",
        explain: "«Mrs Wilson is a doctor and her husband is a cook». Врач — миссис Уилсон, её муж — повар.",
      },
      tf("Amira and Leila are sisters.", true, "«Amira and her sister, Leila» — они сёстры."),
      tf("Lucía's school is new.", false, "В тексте: «it's very old and beautiful» — школа старая."),
      tf("The Wilsons have got a cat.", false, "Biscuit — это собака: «Their dog's name is Biscuit»."),
      {
        type: "gap",
        prompt: "Amira and Leila are from Egypt. ___ English is very good.",
        answer: "Their",
        explain: "Their — «их», притяжательное слово для they. They're = they are, а there — «там».",
      },
      {
        type: "gap",
        prompt: "Mr Grant is Scottish and ___ is very patient.",
        answer: "he",
        explain: "Нужен he — «он» (подлежащее). His — «его» и ставится перед существительным: his class.",
      },
    ],
  },
  {
    id: "a2-whats-on-my-desk",
    level: "A2",
    title: "What's on my desk?",
    summary: "A designer who works from home describes the things on his desk.",
    focus: ["a / an, plurals", "this / that / these / those", "Colours and adjectives"],
    text: `I'm Tom and I'm a graphic designer. I work at home, so my desk is very important to me. Let me show you!

On my desk there's a big computer and an old lamp. The lamp is green and it's from my grandmother's house. Next to the computer, there are two photos. This photo is of my wife, Sara, and that photo is of our children, Max and Ellie. They're five and seven.

I've got a lot of pens and pencils. They're in a blue cup with the words "World's Best Dad". It's a present from the children. There's also a small plant — it's a cactus, because I always forget to water plants!

These notebooks are for my ideas. I write and draw in them every day. And those boxes? They're full of letters, cables and old phones. My desk isn't very tidy, but I love it. It's my favourite place in the house.`,
    glossary: [
      { word: "graphic designer", ru: "графический дизайнер" },
      { word: "lamp", ru: "лампа" },
      { word: "present", ru: "подарок" },
      { word: "plant", ru: "растение" },
      { word: "water", ru: "поливать (о растениях)" },
      { word: "notebooks", ru: "блокноты, тетради" },
      { word: "cables", ru: "провода" },
      { word: "tidy", ru: "аккуратный, прибранный" },
    ],
    questions: [
      {
        type: "choice",
        prompt: "Where does Tom work?",
        options: ["In an office", "At home", "At a school"],
        answer: "At home",
        explain: "«I work at home» — поэтому стол для него так важен.",
      },
      {
        type: "choice",
        prompt: "What colour is the lamp?",
        options: ["Blue", "Green", "Red"],
        answer: "Green",
        explain: "«The lamp is green». Синяя (blue) — это кружка с ручками.",
      },
      {
        type: "choice",
        prompt: "Why has Tom got a cactus?",
        options: ["He loves cacti.", "He always forgets to water plants.", "It's a present from his wife."],
        answer: "He always forgets to water plants.",
        explain: "«it's a cactus, because I always forget to water plants» — кактус можно редко поливать.",
      },
      tf("The cup is a present from Tom's wife.", false, "«It's a present from the children» — подарок от детей."),
      tf("Tom's children are five and seven.", true, "«They're five and seven» — Максу и Элли пять и семь."),
      tf("Tom's desk is very tidy.", false, "«My desk isn't very tidy» — стол не очень аккуратный."),
      {
        type: "gap",
        prompt: "On my desk there's a big computer and ___ old lamp.",
        answer: "an",
        explain: "Перед словом, которое начинается с гласного звука (old), ставим an, а не a.",
      },
      {
        type: "gap",
        prompt: "___ notebooks are for my ideas. (они рядом)",
        answer: "These",
        explain: "These — «эти» (рядом, множественное число). This — для одного предмета, those — для далёких.",
      },
    ],
  },
  {
    id: "a2-a-night-nurse",
    level: "A2",
    title: "A day in the life of a night nurse",
    summary: "Grace works nights in a big hospital. What does her day look like?",
    focus: ["Present Simple: he / she / it", "Jobs", "Daily routine"],
    text: `Grace Okafor is a nurse at a big hospital in Manchester. She works at night, from eight in the evening to eight in the morning, four nights a week.

Grace gets up at four o'clock in the afternoon. She has a shower and makes a big breakfast — or is it dinner? Then she takes the bus to the hospital. The journey takes forty minutes. At work, she checks on her patients, gives them their medicine and talks to the doctors. She doesn't sit down very often!

"The night is quiet, but it isn't easy," she says. "Patients sometimes feel scared at night, so I talk to them and help them relax."

Grace finishes work at eight in the morning. She goes home, reads for half an hour and goes to bed at about ten. She doesn't see her friends very often during the week, but on her free days she meets them for lunch and they go to the cinema.

Does she like her job? "Yes, I love it," she says. "Every night is different."`,
    glossary: [
      { word: "nurse", ru: "медсестра" },
      { word: "hospital", ru: "больница" },
      { word: "journey", ru: "поездка, дорога" },
      { word: "checks on", ru: "проверяет, как дела у…" },
      { word: "patients", ru: "пациенты" },
      { word: "medicine", ru: "лекарство" },
      { word: "scared", ru: "испуганный" },
      { word: "free days", ru: "выходные дни" },
    ],
    questions: [
      {
        type: "choice",
        prompt: "When does Grace get up?",
        options: ["At 8 in the morning", "At 4 in the afternoon", "At 10 in the morning"],
        answer: "At 4 in the afternoon",
        explain: "«Grace gets up at four o'clock in the afternoon». В 10 утра она ложится спать.",
      },
      {
        type: "choice",
        prompt: "How does she get to work?",
        options: ["By car", "By bus", "On foot"],
        answer: "By bus",
        explain: "«she takes the bus to the hospital».",
      },
      {
        type: "choice",
        prompt: "What does Grace do on her free days?",
        options: ["She sleeps all day.", "She meets her friends.", "She works at another hospital."],
        answer: "She meets her friends.",
        explain: "«on her free days she meets them for lunch and they go to the cinema».",
      },
      tf("Grace works five nights a week.", false, "«four nights a week» — четыре ночи, не пять."),
      tf("The journey to the hospital takes forty minutes.", true, "«The journey takes forty minutes»."),
      tf("Grace doesn't like her job.", false, "«Yes, I love it» — она любит свою работу."),
      {
        type: "gap",
        prompt: "Grace ___ (finish) work at eight in the morning.",
        answer: "finishes",
        explain: "В Present Simple с he/she/it добавляем окончание. После -sh пишем -es: finish → finishes.",
      },
      {
        type: "gap",
        prompt: "She ___ see her friends very often during the week.",
        answer: "doesn't",
        accept: ["does not"],
        explain: "Отрицание с she: doesn't + глагол без -s (doesn't see, а не doesn't sees).",
      },
    ],
  },
  {
    id: "a2-sunday-at-grandmas",
    level: "A2",
    title: "Sunday at Grandma's",
    summary: "Every Sunday, Daniel's big family has lunch together. Meet them all.",
    focus: ["Possessive 's", "Family", "Adverbs of frequency"],
    text: `My name's Daniel and I've got a big family. Every Sunday we have lunch at my grandma's house. It's a family tradition.

My grandma's name is Rosa. She's seventy-eight and she's a fantastic cook. My dad's sister, Aunt Maria, always helps her in the kitchen. Maria's husband, Uncle Pedro, usually arrives late — he never remembers the time! Their twins, Lucas and Leo, are my cousins. They're ten and they're always noisy.

Lunch starts at two o'clock. In summer we eat in the garden, and in winter we eat in the dining room. We often talk for hours. My grandpa sometimes tells old stories about his life in Portugal. We hardly ever watch TV on Sundays.

After lunch, my mum and Aunt Maria wash the dishes, and my dad and Uncle Pedro sleep on the sofa! I usually play football with my cousins in the park.

I love Sundays. Is your family like mine?`,
    glossary: [
      { word: "tradition", ru: "традиция" },
      { word: "twins", ru: "близнецы" },
      { word: "cousins", ru: "двоюродные братья или сёстры" },
      { word: "noisy", ru: "шумный" },
      { word: "dining room", ru: "столовая (комната)" },
      { word: "hardly ever", ru: "почти никогда" },
      { word: "wash the dishes", ru: "мыть посуду" },
    ],
    questions: [
      {
        type: "choice",
        prompt: "Who is Maria?",
        options: ["Daniel's mum", "Daniel's dad's sister", "Daniel's grandma"],
        answer: "Daniel's dad's sister",
        explain: "«My dad's sister, Aunt Maria» — сестра папы, то есть тётя.",
      },
      {
        type: "choice",
        prompt: "How old are Lucas and Leo?",
        options: ["Eight", "Ten", "Twelve"],
        answer: "Ten",
        explain: "«They're ten and they're always noisy».",
      },
      {
        type: "choice",
        prompt: "Where does the family eat in winter?",
        options: ["In the garden", "In the kitchen", "In the dining room"],
        answer: "In the dining room",
        explain: "«in winter we eat in the dining room». В саду — летом.",
      },
      tf("Uncle Pedro is usually on time.", false, "«Uncle Pedro usually arrives late» — обычно опаздывает."),
      tf("Daniel's grandpa tells stories about Portugal.", true, "«My grandpa sometimes tells old stories about his life in Portugal»."),
      tf("The family often watch TV on Sundays.", false, "«We hardly ever watch TV» — почти никогда."),
      {
        type: "gap",
        prompt: "My ___ name is Rosa. (бабушка)",
        answer: "grandma's",
        accept: ["grandmas"],
        explain: "Принадлежность показываем через 's: grandma's name — имя бабушки.",
      },
      {
        type: "gap",
        prompt: "Uncle Pedro ___ remembers the time. (никогда)",
        answer: "never",
        explain: "Never — «никогда». Наречия частоты ставятся перед основным глаголом: never remembers.",
      },
    ],
  },
  {
    id: "a2-the-talent-show",
    level: "A2",
    title: "The talent show",
    summary: "Tonight is the big night at the town talent show. What's happening on and behind the stage?",
    focus: ["can / can't", "Present Continuous"],
    text: `Every year, the town of Bridgewell has a talent show in the old theatre. Tonight is the big night, and the theatre is full.

Right now, a teenager called Mia is standing on the stage. She's playing the violin and the audience is listening in silence. Mia can play three instruments: the violin, the piano and the guitar. She can't sing very well, she says, so she doesn't sing in the show!

Behind the stage, the other people are getting ready. An old man, Mr Harris, is practising a magic trick with a white rabbit. Two brothers are putting on their dancing shoes. They can dance hip-hop and they can do amazing jumps. A little girl is crying because she's nervous. Her mum is holding her hand.

Who is going to win? Nobody knows. The judges are writing notes and smiling. But for most of the people here, winning isn't important. They're having a wonderful evening together.`,
    glossary: [
      { word: "talent show", ru: "конкурс талантов" },
      { word: "stage", ru: "сцена" },
      { word: "audience", ru: "зрители" },
      { word: "instruments", ru: "музыкальные инструменты" },
      { word: "getting ready", ru: "готовятся" },
      { word: "magic trick", ru: "фокус" },
      { word: "nervous", ru: "волнуется, нервничает" },
      { word: "judges", ru: "члены жюри" },
    ],
    questions: [
      {
        type: "choice",
        prompt: "What is Mia doing right now?",
        options: ["Singing", "Playing the violin", "Dancing"],
        answer: "Playing the violin",
        explain: "«She's playing the violin» — это действие происходит прямо сейчас.",
      },
      {
        type: "choice",
        prompt: "How many instruments can Mia play?",
        options: ["Two", "Three", "Four"],
        answer: "Three",
        explain: "«Mia can play three instruments: the violin, the piano and the guitar».",
      },
      {
        type: "choice",
        prompt: "Why is the little girl crying?",
        options: ["She's nervous.", "She's hurt.", "She can't find her mum."],
        answer: "She's nervous.",
        explain: "«A little girl is crying because she's nervous». Мама держит её за руку.",
      },
      tf("Mia sings in the show.", false, "«She can't sing very well… so she doesn't sing in the show»."),
      tf("Mr Harris is practising a trick with a rabbit.", true, "«practising a magic trick with a white rabbit»."),
      tf("The two brothers can dance.", true, "«They can dance hip-hop and they can do amazing jumps»."),
      {
        type: "gap",
        prompt: "The audience ___ listening in silence.",
        answer: "is",
        explain: "Present Continuous: am/is/are + глагол с -ing. Audience — одна группа, поэтому is.",
      },
      {
        type: "gap",
        prompt: "Mia ___ sing very well. (не умеет)",
        answer: "can't",
        accept: ["cannot", "can not"],
        explain: "Can't — «не умеет, не может». После can/can't глагол идёт без to: can't sing.",
      },
    ],
  },
  {
    id: "a2-postcard-from-vancouver",
    level: "A2",
    title: "A postcard from Vancouver",
    summary: "Hannah is visiting a friend in Canada and writes to her grandpa about the city and the weather.",
    focus: ["Present Simple vs Present Continuous", "Weather and seasons"],
    text: `Dear Grandpa,

Greetings from Vancouver! I'm sitting in a café near the sea and I'm writing this postcard. It's raining again — it rains a lot here in autumn — but I don't mind.

I'm staying with my friend Chloe for two weeks. Chloe works for a TV company and she usually leaves home at seven, so in the mornings I explore the city on my own. Today I'm wearing my new waterproof jacket and boots. People here always carry an umbrella!

Vancouver is beautiful. You can see mountains and the ocean from the city centre. In winter, people go skiing in the mountains, and in summer they swim and sail. At the moment the leaves on the trees are red and orange.

Chloe's brother is visiting this weekend. He lives in Toronto and he's a chef, so he's cooking dinner for us on Saturday. I can't wait!

How's the weather in Leeds? I hope you're well.

Love,
Hannah`,
    glossary: [
      { word: "postcard", ru: "открытка" },
      { word: "I don't mind", ru: "я не против" },
      { word: "explore", ru: "исследовать, гулять по…" },
      { word: "on my own", ru: "сама, в одиночку" },
      { word: "waterproof", ru: "непромокаемый" },
      { word: "sail", ru: "ходить под парусом" },
      { word: "leaves", ru: "листья" },
      { word: "chef", ru: "шеф-повар" },
    ],
    questions: [
      {
        type: "choice",
        prompt: "What season is it in Vancouver?",
        options: ["Summer", "Autumn", "Winter"],
        answer: "Autumn",
        explain: "«it rains a lot here in autumn» и листья красные и оранжевые — это осень.",
      },
      {
        type: "choice",
        prompt: "Why does Hannah explore the city alone in the mornings?",
        options: ["Chloe is ill.", "Chloe leaves for work early.", "Chloe doesn't like walking."],
        answer: "Chloe leaves for work early.",
        explain: "«she usually leaves home at seven, so in the mornings I explore the city on my own».",
      },
      {
        type: "choice",
        prompt: "What is Chloe's brother's job?",
        options: ["TV presenter", "Chef", "Ski instructor"],
        answer: "Chef",
        explain: "«he's a chef, so he's cooking dinner for us». На телевидении работает сама Хлоя.",
      },
      tf("Hannah is staying in a hotel.", false, "«I'm staying with my friend Chloe» — она живёт у подруги."),
      tf("It often rains in Vancouver in autumn.", true, "«it rains a lot here in autumn»."),
      tf("Chloe's brother lives in Vancouver.", false, "«He lives in Toronto» — он только приезжает в гости."),
      {
        type: "gap",
        prompt: "Today I ___ wearing my new waterproof jacket.",
        answer: "am",
        accept: ["'m"],
        explain: "Сегодня, сейчас — Present Continuous: I am + глагол с -ing.",
      },
      {
        type: "gap",
        prompt: "Chloe usually ___ (leave) home at seven.",
        answer: "leaves",
        explain: "Usually — привычка, поэтому Present Simple. С she добавляем -s: leaves.",
      },
    ],
  },
  {
    id: "a2-music-in-my-life",
    level: "A2",
    title: "The music in my life",
    summary: "A teenager talks about piano lessons, his band, a concert and the music he can't stand.",
    focus: ["like / love / hate + -ing", "Object pronouns", "Dates"],
    text: `Music is very important to me. I love listening to it, and I really enjoy playing it too.

I started piano lessons on the 3rd of September, 2015 — my seventh birthday. My teacher was my aunt. I liked her a lot, but I hated practising scales! Now I play the piano and the guitar, and I'm in a band with three friends from school. We practise in Jake's garage every Friday. His neighbours don't love us very much...

My favourite singer is Adele. I think her voice is amazing. I saw her in concert on the 21st of June last year. It was the best night of my life. My mum came with me, and she cried during the last song!

What kind of music don't I like? I can't stand very loud electronic music. My brother loves it and he plays it in his room all the time. I ask him to turn it down, but he never listens to me.

What about you? Do you like singing? Who's your favourite band?`,
    glossary: [
      { word: "scales", ru: "гаммы (упражнения на инструменте)" },
      { word: "band", ru: "музыкальная группа" },
      { word: "garage", ru: "гараж" },
      { word: "neighbours", ru: "соседи" },
      { word: "voice", ru: "голос" },
      { word: "can't stand", ru: "терпеть не могу" },
      { word: "turn it down", ru: "сделать потише" },
    ],
    questions: [
      {
        type: "choice",
        prompt: "When did the writer start piano lessons?",
        options: ["On the 3rd of September, 2015", "On the 21st of June", "When he was ten"],
        answer: "On the 3rd of September, 2015",
        explain: "«I started piano lessons on the 3rd of September, 2015 — my seventh birthday». 21 июня — дата концерта.",
      },
      {
        type: "choice",
        prompt: "Where does the band practise?",
        options: ["At school", "In Jake's garage", "In a music studio"],
        answer: "In Jake's garage",
        explain: "«We practise in Jake's garage every Friday».",
      },
      {
        type: "choice",
        prompt: "What music doesn't the writer like?",
        options: ["Piano music", "Adele's songs", "Loud electronic music"],
        answer: "Loud electronic music",
        explain: "«I can't stand very loud electronic music».",
      },
      tf("The writer's first piano teacher was his aunt.", true, "«My teacher was my aunt»."),
      tf("The writer's dad went to the Adele concert.", false, "«My mum came with me» — на концерт ходила мама."),
      tf("The writer's brother turns the music down when he asks.", false, "«he never listens to me» — брат не делает тише."),
      {
        type: "gap",
        prompt: "I really enjoy ___ (play) music too.",
        answer: "playing",
        explain: "После enjoy глагол всегда с -ing: enjoy playing, а не enjoy to play.",
      },
      {
        type: "gap",
        prompt: "My brother never listens to ___. (меня)",
        answer: "me",
        explain: "После предлога (to) нужно объектное местоимение: me, а не I.",
      },
    ],
  },
  {
    id: "a2-a-night-to-remember",
    level: "A2",
    title: "A night to remember",
    summary: "Two friends get lost in Prague on a cold winter night — and a stranger helps them.",
    focus: ["Past Simple: regular and irregular verbs", "was / were"],
    text: `Last December, my friend Ana and I went to Prague for the weekend. It was our first trip abroad together.

On Saturday evening we wanted to see the old town at night. We walked across the famous Charles Bridge and took lots of photos. It was very cold, so we stopped in a small café and had hot chocolate. Then we decided to walk back to our hotel. That was a mistake!

We didn't have a map and my phone battery was dead. After half an hour, we were completely lost. The streets were dark and empty, and it started to snow. Ana was a bit scared, but I tried to stay calm.

Suddenly, an old man opened a door and asked, "Are you OK?" He spoke a little English. We told him the name of our hotel and he laughed. "It's very near!" he said, and he walked with us to the end of the street. There was our hotel!

We never saw him again, but we often talk about that night. It was cold and scary, but it was also wonderful.`,
    glossary: [
      { word: "abroad", ru: "за границу, за границей" },
      { word: "mistake", ru: "ошибка" },
      { word: "battery was dead", ru: "батарея села" },
      { word: "lost", ru: "заблудившийся" },
      { word: "empty", ru: "пустой" },
      { word: "calm", ru: "спокойный" },
      { word: "Suddenly", ru: "вдруг, внезапно" },
      { word: "scary", ru: "страшный" },
    ],
    questions: [
      {
        type: "choice",
        prompt: "When did they go to Prague?",
        options: ["Last summer", "Last December", "Last weekend"],
        answer: "Last December",
        explain: "Текст начинается с «Last December…».",
      },
      {
        type: "choice",
        prompt: "Why did they stop in a café?",
        options: ["They were hungry.", "It was very cold.", "It started to rain."],
        answer: "It was very cold.",
        explain: "«It was very cold, so we stopped in a small café».",
      },
      {
        type: "choice",
        prompt: "Why couldn't they find the hotel?",
        options: ["They had no map and the phone was dead.", "The hotel was closed.", "They forgot its name."],
        answer: "They had no map and the phone was dead.",
        explain: "«We didn't have a map and my phone battery was dead».",
      },
      tf("Ana was a bit scared.", true, "«Ana was a bit scared»."),
      tf("The old man didn't speak any English.", false, "«He spoke a little English» — немного говорил."),
      tf("The hotel was very far away.", false, "«It's very near!» — отель был совсем рядом."),
      {
        type: "gap",
        prompt: "We ___ (take) lots of photos.",
        answer: "took",
        explain: "Take — неправильный глагол, в прошедшем времени took.",
      },
      {
        type: "gap",
        prompt: "We ___ have a map. (отрицание, прошлое)",
        answer: "didn't",
        accept: ["did not"],
        explain: "Отрицание в Past Simple: didn't + глагол в начальной форме (didn't have, а не didn't had).",
      },
    ],
  },
  {
    id: "a2-the-house-on-hill-street",
    level: "A2",
    title: "The house on Hill Street",
    summary: "A family moves into an old empty house. It has a beautiful garden — and a strange old piano.",
    focus: ["there is / there are", "there was / there were", "some / any", "House and home"],
    text: `When we moved to Hill Street ten years ago, the house was very old and nobody lived there. There were no curtains on the windows and there wasn't any furniture — just an old piano in the living room.

Downstairs, there's now a big kitchen with a wooden table in the middle, a living room and a small bathroom. Upstairs, there are three bedrooms and another bathroom. My bedroom is at the top of the house, under the roof. There's a window above my bed, and at night I can see the stars.

The garden is my favourite place. There are some apple trees and there's a little pond with fish in it. Behind the garden there's a field, and in spring there are some sheep in it.

The house has one strange thing: the old piano. It's still in the living room, next to the fireplace. Nobody in my family can play it, but sometimes, late at night, my sister says she can hear music... I think she's joking. Are there any ghosts in your house?`,
    glossary: [
      { word: "moved", ru: "переехали" },
      { word: "curtains", ru: "шторы" },
      { word: "furniture", ru: "мебель" },
      { word: "Downstairs", ru: "внизу (на первом этаже)" },
      { word: "Upstairs", ru: "наверху" },
      { word: "roof", ru: "крыша" },
      { word: "pond", ru: "пруд" },
      { word: "fireplace", ru: "камин" },
      { word: "ghosts", ru: "призраки" },
    ],
    questions: [
      {
        type: "choice",
        prompt: "What was in the house when the family moved in?",
        options: ["Some furniture", "An old piano", "Nothing at all"],
        answer: "An old piano",
        explain: "«there wasn't any furniture — just an old piano in the living room».",
      },
      {
        type: "choice",
        prompt: "How many bedrooms are there?",
        options: ["Two", "Three", "Four"],
        answer: "Three",
        explain: "«Upstairs, there are three bedrooms».",
      },
      {
        type: "choice",
        prompt: "Where is the writer's bedroom?",
        options: ["Downstairs", "Next to the kitchen", "Under the roof"],
        answer: "Under the roof",
        explain: "«My bedroom is at the top of the house, under the roof».",
      },
      tf("There are some apple trees in the garden.", true, "«There are some apple trees»."),
      tf("The writer's father plays the piano.", false, "«Nobody in my family can play it»."),
      tf("There are sheep in the field in spring.", true, "«in spring there are some sheep in it»."),
      {
        type: "gap",
        prompt: "When we moved, there ___ no curtains on the windows.",
        answer: "were",
        explain: "Прошлое и множественное число (curtains) — there were. Для единственного — there was.",
      },
      {
        type: "gap",
        prompt: "Are there ___ ghosts in your house?",
        answer: "any",
        explain: "В вопросах и отрицаниях используем any, в утверждениях — some.",
      },
    ],
  },
  {
    id: "a2-whats-in-your-fridge",
    level: "A2",
    title: "What's in your fridge?",
    summary: "A magazine looks inside a student's fridge. What does he really eat?",
    focus: ["Countable and uncountable nouns", "some / any, much / many", "Food"],
    text: `This week, our magazine opened the fridge of Ben Carter, a twenty-year-old university student who lives with three friends.

"There isn't much food in it at the moment," Ben says, a little embarrassed. Inside there's some milk, a lot of eggs and half a pizza from last night. There are some tomatoes, but there aren't any other vegetables. "We don't eat many vegetables," Ben admits. "We're students — we usually eat pasta!"

How much money does he spend on food? "About forty pounds a week. I go to the supermarket on Sundays. I always buy bread, cheese, pasta and a big bottle of orange juice."

Is there anything healthy in the fridge? Ben laughs and finds a bag of apples at the back. "My mum gave me these. She says I need to eat some fruit!"

What would he like to learn to cook? "I'd like to make a real curry. My friend Raj makes an amazing one."`,
    glossary: [
      { word: "fridge", ru: "холодильник" },
      { word: "embarrassed", ru: "смущённый" },
      { word: "admits", ru: "признаётся" },
      { word: "spend", ru: "тратить" },
      { word: "healthy", ru: "полезный для здоровья" },
      { word: "at the back", ru: "в глубине, сзади" },
      { word: "I'd like", ru: "я бы хотел" },
    ],
    questions: [
      {
        type: "choice",
        prompt: "How many people does Ben live with?",
        options: ["Two", "Three", "Four"],
        answer: "Three",
        explain: "«lives with three friends».",
      },
      {
        type: "choice",
        prompt: "What do Ben and his friends usually eat?",
        options: ["Vegetables", "Pasta", "Curry"],
        answer: "Pasta",
        explain: "«We're students — we usually eat pasta!»",
      },
      {
        type: "choice",
        prompt: "How much does Ben spend on food a week?",
        options: ["About £14", "About £40", "About £400"],
        answer: "About £40",
        explain: "«About forty pounds a week». Forty — 40, fourteen — 14.",
      },
      tf("There are a lot of vegetables in the fridge.", false, "«there aren't any other vegetables» — кроме помидоров овощей нет."),
      tf("The apples are from Ben's mum.", true, "«My mum gave me these»."),
      tf("Ben can make a great curry.", false, "Отличное карри готовит его друг Радж, а Бен только хотел бы научиться."),
      {
        type: "gap",
        prompt: "There isn't ___ food in the fridge.",
        answer: "much",
        explain: "Food — неисчисляемое, поэтому much. Many — для исчисляемых (many eggs).",
      },
      {
        type: "gap",
        prompt: "There aren't ___ other vegetables.",
        answer: "any",
        explain: "В отрицаниях используем any: there aren't any vegetables.",
      },
    ],
  },
  {
    id: "a2-two-cities",
    level: "A2",
    title: "Two cities, one weekend",
    summary: "Rome or Florence? A traveller compares two famous Italian cities.",
    focus: ["Comparative adjectives", "Superlative adjectives", "Town and country"],
    text: `Last month I spent a weekend in two very different cities: Rome and Florence.

Rome is bigger, louder and busier than Florence. It's the capital of Italy and it has almost three million people. The streets are full of cars, scooters and tourists. But it's also one of the most exciting cities in the world. I visited the Colosseum, the oldest building I've ever seen, and I ate the best pizza of my life in a tiny restaurant near my hotel.

Florence is smaller and quieter, and I think it's more beautiful. You can walk everywhere, so it's easier to explore than Rome. The museums are amazing — the Uffizi Gallery has some of the most famous paintings in Europe. The only problem? Florence was more expensive than Rome, especially the hotels.

So, which city is better? It's a difficult question. For history and energy, I choose Rome. For art and a relaxing weekend, Florence is the winner.`,
    glossary: [
      { word: "capital", ru: "столица" },
      { word: "scooters", ru: "скутеры" },
      { word: "tiny", ru: "крошечный" },
      { word: "explore", ru: "исследовать, осматривать" },
      { word: "paintings", ru: "картины" },
      { word: "expensive", ru: "дорогой" },
      { word: "especially", ru: "особенно" },
      { word: "winner", ru: "победитель" },
    ],
    questions: [
      {
        type: "choice",
        prompt: "Which city is bigger?",
        options: ["Rome", "Florence", "They are the same size."],
        answer: "Rome",
        explain: "«Rome is bigger, louder and busier than Florence».",
      },
      {
        type: "choice",
        prompt: "Why is Florence easier to explore?",
        options: ["It has more buses.", "You can walk everywhere.", "There are no tourists."],
        answer: "You can walk everywhere.",
        explain: "«You can walk everywhere, so it's easier to explore than Rome».",
      },
      {
        type: "choice",
        prompt: "What was the problem with Florence?",
        options: ["It was too noisy.", "It was more expensive.", "The museums were closed."],
        answer: "It was more expensive.",
        explain: "«Florence was more expensive than Rome, especially the hotels».",
      },
      tf("The writer ate an excellent pizza in Rome.", true, "«I ate the best pizza of my life in a tiny restaurant near my hotel»."),
      tf("The writer thinks Rome is more beautiful than Florence.", false, "Про Флоренцию: «I think it's more beautiful»."),
      tf("The Uffizi Gallery is in Rome.", false, "Галерея Уффици — во Флоренции."),
      {
        type: "gap",
        prompt: "Florence is smaller and ___ (quiet) than Rome.",
        answer: "quieter",
        explain: "Короткое прилагательное: добавляем -er. quiet → quieter (than — «чем»).",
      },
      {
        type: "gap",
        prompt: "It's one of the ___ exciting cities in the world.",
        answer: "most",
        explain: "Длинные прилагательные в превосходной степени: the most + прилагательное (the most exciting).",
      },
    ],
  },
  {
    id: "a2-our-big-plan",
    level: "A2",
    title: "Our big plan",
    summary: "A couple in their fifties are going to cycle from London to Barcelona. Are they crazy?",
    focus: ["be going to: plans and predictions", "Holidays and travel"],
    text: `Next summer, my husband Tom and I are going to do something crazy: we're going to cycle from London to Barcelona!

We aren't professional cyclists. We work in an office and we usually go to the gym twice a week. But we love adventures, and our children are at university now, so it's the perfect time.

The trip is about 1,500 kilometres. We're going to cycle about eighty kilometres a day and we're going to stay in small hotels and campsites. We're going to cross the sea by ferry to France, and then cycle south through the countryside.

Are we going to be tired? Definitely! Look at the map — there are mountains near the border with Spain. I think it's going to be very hard. But Tom says the views are going to be fantastic.

Next month we're going to buy new bikes and start training. Tomorrow I'm going to tell my mum about the plan. I don't think she's going to like it!`,
    glossary: [
      { word: "crazy", ru: "безумный" },
      { word: "cycle", ru: "ехать на велосипеде" },
      { word: "adventures", ru: "приключения" },
      { word: "campsites", ru: "кемпинги" },
      { word: "ferry", ru: "паром" },
      { word: "countryside", ru: "сельская местность" },
      { word: "border", ru: "граница" },
      { word: "training", ru: "тренировки" },
    ],
    questions: [
      {
        type: "choice",
        prompt: "How are they going to travel?",
        options: ["By car", "By bike", "On foot"],
        answer: "By bike",
        explain: "«we're going to cycle from London to Barcelona» — на велосипедах.",
      },
      {
        type: "choice",
        prompt: "How far are they going to cycle each day?",
        options: ["About 15 km", "About 80 km", "About 1,500 km"],
        answer: "About 80 km",
        explain: "«about eighty kilometres a day». 1500 км — это весь маршрут.",
      },
      {
        type: "choice",
        prompt: "How are they going to get to France?",
        options: ["By plane", "By ferry", "By train"],
        answer: "By ferry",
        explain: "«We're going to cross the sea by ferry to France».",
      },
      tf("The writer and Tom are professional cyclists.", false, "«We aren't professional cyclists. We work in an office»."),
      tf("Their children live with them.", false, "«our children are at university now» — дети учатся в университете."),
      tf("The writer thinks the trip is going to be easy.", false, "«I think it's going to be very hard»."),
      {
        type: "gap",
        prompt: "We ___ going to stay in small hotels and campsites.",
        answer: "are",
        accept: ["'re"],
        explain: "Планы: am/is/are + going to + глагол. С we — are.",
      },
      {
        type: "gap",
        prompt: "I don't think she's going to ___ it. (нравиться)",
        answer: "like",
        explain: "После going to глагол стоит в начальной форме: going to like.",
      },
    ],
  },
  {
    id: "a2-learning-online",
    level: "A2",
    title: "Learning Japanese online",
    summary: "Marta is learning Japanese with an app, video lessons and cartoons. Is it working?",
    focus: ["Verbs + to-infinitive", "Adverbs of manner", "The internet"],
    text: `Six months ago, Marta decided to learn Japanese. She didn't want to go to evening classes, so she started to study online.

"I use an app every morning on the bus," she says. "It's a good way to learn new words quickly." Twice a week she also has a video lesson with a teacher in Osaka. "My teacher speaks very slowly and clearly, and she's really patient. I'm learning a lot."

Marta also watches Japanese cartoons with subtitles. "At first, I understood almost nothing. Now I can follow the story easily."

But learning online isn't always perfect. "Sometimes the internet is slow and the video stops. And it's easy to stay in bed and forget to practise!" she laughs.

Marta hopes to visit Japan next year. "I'd love to travel around the country and talk to people. I need to work hard, but I think I can do it."`,
    glossary: [
      { word: "decided", ru: "решила" },
      { word: "app", ru: "приложение" },
      { word: "way", ru: "способ" },
      { word: "clearly", ru: "чётко, ясно" },
      { word: "subtitles", ru: "субтитры" },
      { word: "follow the story", ru: "следить за сюжетом" },
      { word: "hopes", ru: "надеется" },
    ],
    questions: [
      {
        type: "choice",
        prompt: "When does Marta use the app?",
        options: ["In the evening", "On the bus in the morning", "At work"],
        answer: "On the bus in the morning",
        explain: "«I use an app every morning on the bus».",
      },
      {
        type: "choice",
        prompt: "Where is Marta's teacher?",
        options: ["In Tokyo", "In Osaka", "In Marta's town"],
        answer: "In Osaka",
        explain: "«a video lesson with a teacher in Osaka».",
      },
      {
        type: "choice",
        prompt: "What is one problem with learning online?",
        options: ["The teacher is impatient.", "The internet is sometimes slow.", "The app is expensive."],
        answer: "The internet is sometimes slow.",
        explain: "«Sometimes the internet is slow and the video stops».",
      },
      tf("Marta goes to evening classes.", false, "«She didn't want to go to evening classes» — она учится онлайн."),
      tf("Now Marta understands Japanese cartoons better.", true, "«Now I can follow the story easily»."),
      tf("Marta lives in Japan.", false, "Она только надеется поехать в Японию: «Marta hopes to visit Japan next year»."),
      {
        type: "gap",
        prompt: "Six months ago, Marta decided ___ learn Japanese.",
        answer: "to",
        explain: "После decide, want, hope, need ставим to + глагол: decided to learn.",
      },
      {
        type: "gap",
        prompt: "My teacher speaks very ___ (slow) and clearly.",
        answer: "slowly",
        explain: "Как говорит? Нужно наречие: slow → slowly (прилагательное + -ly).",
      },
    ],
  },
  {
    id: "a2-have-you-ever",
    level: "A2",
    title: "Have you ever...?",
    summary: "Three travellers at an airport talk about the most exciting things they've done.",
    focus: ["Present Perfect: ever and never", "Present Perfect or Past Simple", "Travel"],
    text: `Our reporter asked three people at the airport: "What's the most exciting thing you've ever done?"

Olivia, 34: "I've been to forty countries, but the most exciting thing I've done is swim with dolphins in New Zealand. I did it in 2019. I've never felt so happy!"

Mark, 61: "I've never been on a plane before today! I'm going to visit my daughter in Canada. I'm a bit nervous, but I'm excited too. Have I ever done anything exciting? Well, I ran a marathon when I was fifty."

Priya, 22: "I've just finished university, so this is my first big trip. I've already visited Paris and Rome this month. The most exciting thing? Last week I climbed a volcano in Italy. It was hard, but the view was incredible."

What about you? Have you ever done something really exciting?`,
    glossary: [
      { word: "reporter", ru: "репортёр, журналист" },
      { word: "dolphins", ru: "дельфины" },
      { word: "nervous", ru: "волнуется" },
      { word: "excited", ru: "в предвкушении, радостно взволнован" },
      { word: "marathon", ru: "марафон" },
      { word: "climbed", ru: "поднялась, взобралась" },
      { word: "volcano", ru: "вулкан" },
      { word: "incredible", ru: "невероятный" },
    ],
    questions: [
      {
        type: "choice",
        prompt: "How many countries has Olivia been to?",
        options: ["Four", "Fourteen", "Forty"],
        answer: "Forty",
        explain: "«I've been to forty countries». Forty — 40.",
      },
      {
        type: "choice",
        prompt: "Why is Mark nervous?",
        options: ["He's never been on a plane.", "He's lost his ticket.", "He doesn't like Canada."],
        answer: "He's never been on a plane.",
        explain: "«I've never been on a plane before today!»",
      },
      {
        type: "choice",
        prompt: "What did Priya do last week?",
        options: ["She finished university.", "She climbed a volcano.", "She visited Paris."],
        answer: "She climbed a volcano.",
        explain: "«Last week I climbed a volcano in Italy».",
      },
      tf("Olivia swam with dolphins in 2019.", true, "«I did it in 2019»."),
      tf("Mark ran a marathon when he was fifty.", true, "«I ran a marathon when I was fifty»."),
      tf("Priya has never been to Rome.", false, "«I've already visited Paris and Rome this month»."),
      {
        type: "gap",
        prompt: "I've never ___ (be) on a plane before today.",
        answer: "been",
        explain: "Present Perfect: have + третья форма глагола. Be → was/were → been.",
      },
      {
        type: "gap",
        prompt: "Last week I ___ (climb) a volcano.",
        answer: "climbed",
        explain: "Есть точное время в прошлом (last week), поэтому Past Simple: climbed, а не have climbed.",
      },
    ],
  },
];

export function readingsForLevel(level: LevelId, lang: Lang = "en") {
  return READINGS.filter((r) => r.level === level && (r.lang ?? "en") === lang);
}

export function getReading(id: string) {
  return READINGS.find((r) => r.id === id);
}

export function wordCount(text: string) {
  return text.split(/\s+/).filter(Boolean).length;
}

/** Normalises a typed answer for comparison: case, spaces, final punctuation, curly quotes. */
export function sameAnswer(given: string, q: ReadingQuestion) {
  const norm = (s: string) =>
    s.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/[.!?]+$/, "").replace(/\s+/g, " ");
  return [q.answer, ...(q.accept ?? [])].some((a) => norm(a) === norm(given));
}
