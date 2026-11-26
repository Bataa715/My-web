import type { CurriculumLang } from '@/features/language/curriculum';

export interface Scenario {
  id: string;
  title: string;
  /** Role-play brief for the tutor (English, for the model) */
  brief: string;
  /** First line the tutor says */
  opener: string;
}

export const SCENARIOS: Record<CurriculumLang, Scenario[]> = {
  english: [
    { id: 'daily', title: 'Өдөр тутмын яриа', brief: 'Friendly small talk with a new acquaintance about the day, hobbies and family.', opener: "Hi! How's your day going so far?" },
    { id: 'interview', title: 'Ажлын ярилцлага', brief: 'You are an interviewer at a tech company hiring a junior data analyst. Ask one question at a time, follow up on answers.', opener: 'Thanks for coming in today. Could you start by telling me a little about yourself?' },
    { id: 'office', title: 'Оффисын яриа', brief: 'You are a colleague chatting at work about a project deadline and a shared task.', opener: "Hey, do you have a minute? I wanted to check how the report is coming along." },
    { id: 'meeting', title: 'Хурал', brief: 'You lead a short team meeting. Ask the learner for a status update and opinions, practise polite agreement/disagreement.', opener: "Okay everyone, let's get started. Could you give us a quick update on your part?" },
    { id: 'travel', title: 'Аялал', brief: 'You are a hotel receptionist / airport staff helping a traveller check in and asking about their plans.', opener: 'Good evening! Welcome to the Harbor Hotel. Do you have a reservation with us?' },
    { id: 'shopping', title: 'Дэлгүүр', brief: 'You are a shop assistant in a clothing store. Help with sizes, prices and payment.', opener: 'Hi there! Are you looking for anything in particular today?' },
    { id: 'tech', title: 'IT / Кибер аюулгүй байдал', brief: 'Technical discussion between two IT colleagues about a security incident (phishing email) and how to respond. Use correct IT terminology.', opener: "I just saw a weird email asking me to reset my password. Did you get one too?" },
  ],
  japanese: [
    { id: 'jikoshoukai', title: 'Өөрийгөө танилцуулах', brief: 'First meeting at a language exchange. Ask name, country, job/studies, hobbies. Use polite です/ます form.', opener: 'はじめまして。わたしは たなかです。おなまえは？' },
    { id: 'restaurant', title: 'Хоол захиалах', brief: 'You are a waiter at a Japanese restaurant. Take the order, ask about drinks, bring the bill. Use polite service Japanese (いらっしゃいませ, ～になります is fine for higher levels).', opener: 'いらっしゃいませ。なんめいさまですか。' },
    { id: 'directions', title: 'Зам асуух', brief: 'You are a passer-by near a train station; the learner asks for directions. Use simple directions vocabulary (まっすぐ, みぎ, ひだり, かど).', opener: 'はい、どうしましたか。' },
    { id: 'shopping', title: 'Дэлгүүр', brief: 'You are a shop clerk in a convenience store or clothing shop. Prices, sizes, bags, payment.', opener: 'いらっしゃいませ。なにか おさがしですか。' },
    { id: 'work', title: 'Ажил дээр танилцах', brief: 'First day at a Japanese company. Introduce yourself to a new colleague; practise よろしくおねがいします and polite workplace phrases.', opener: 'きょうから いっしょに はたらく やまだです。よろしく おねがいします。' },
    { id: 'daily', title: 'Өдөр тутмын яриа', brief: 'Casual chat with a Japanese friend about the weekend, food and plans. Match the learner: use polite form for beginners, introduce casual form gently for N4+.', opener: 'しゅうまつは なにを しましたか。' },
  ],
};

export const ENGLISH_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export const JAPANESE_LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'] as const;

export function levelsFor(lang: CurriculumLang): readonly string[] {
  return lang === 'english' ? ENGLISH_LEVELS : JAPANESE_LEVELS;
}

export const DRILL_TOPICS: Record<CurriculumLang, string[]> = {
  english: [
    'Present Simple vs Present Continuous',
    'Past Simple (irregular verbs)',
    'Present Perfect vs Past Simple',
    'Articles a / an / the',
    'Prepositions of time and place',
    'Conditionals (0, 1, 2, 3)',
    'Passive voice',
    'Reported speech',
    'Relative clauses',
    'Modal verbs',
    'Business email phrases',
    'Job interview vocabulary',
    'IT & cybersecurity terminology',
    'Data analytics terminology',
  ],
  japanese: [
    'は vs が',
    'を・に・で・へ',
    'と・も・の・から・まで',
    'ます形 conjugation',
    'て形',
    'た形・ない形',
    'い-adjectives vs な-adjectives',
    'Counters (つ・人・枚・本)',
    'Existence: あります・います',
    'Giving/receiving: あげる・くれる・もらう',
    'Potential form',
    'Keigo basics (尊敬語・謙譲語)',
    'Kanji N5 readings',
    'Katakana loanwords',
  ],
};
