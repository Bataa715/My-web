export interface TSection {
  icon: string;
  h: string;
  body: string;
  bullets?: string[];
  /** a worked example with numbers */
  example?: string;
}

export interface TQuestion {
  id: string;
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

/** Hands-on practice on the MT5 demo account. */
export interface TLab {
  goal: string;
  steps: string[];
  /** what to check that it worked */
  check: string;
}

export interface TLesson {
  id: string;
  icon: string;
  title: string;
  en: string;
  minutes: number;
  intro: string;
  analogy?: string;
  sections: TSection[];
  lab: TLab;
  summary: string[];
  quiz: TQuestion[];
}

/** Where the learner practises (MOT Capital MT5 demo, web terminal). */
export const DEMO = {
  url: 'https://mt5-demo.motcapital.com/terminal',
  server: 'MOTCapital-Demo-1',
} as const;
