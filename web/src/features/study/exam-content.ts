/**
 * Extra exam material for the higher levels (kept out of the placement test):
 * reading passages for C1 and JLPT N3–N1, and N3–N1 vocabulary.
 */

export interface ReadingSet {
  band: string;
  passage: string;
  qs: { q: string; options: string[]; answer: number; why: string }[];
}

export const EXAM_READING: { english: ReadingSet[]; japanese: ReadingSet[] } = {
  english: [
    {
      band: 'C1',
      passage:
        'Remote work was once framed as a perk; it is now, for many firms, a matter of strategy. Advocates point to lower overheads and access to a wider pool of talent, yet critics argue that the gains are unevenly distributed. Junior employees, in particular, may lose the informal mentoring that happens almost by accident in a shared office. The question, then, is not whether remote work "works", but for whom, and under what conditions.',
      qs: [
        {
          q: 'What is the writer’s main point?',
          options: [
            'The benefits of remote work depend on who is affected and how it is organised.',
            'Remote work has clearly failed for most companies.',
            'Offices are always better for productivity.',
            'Remote work is mainly a perk for senior staff.',
          ],
          answer: 0,
          why: 'Төгсгөлийн өгүүлбэр: "not whether remote work works, but for whom, and under what conditions" — гол санаа нь нөхцөлөөс хамаарна гэдэг.',
        },
        {
          q: 'According to the text, why might junior employees lose out?',
          options: ['They miss informal mentoring that happens in offices.', 'They are paid less when working remotely.', 'They cannot access company systems.', 'They are rarely hired for remote jobs.'],
          answer: 0,
          why: '"may lose the informal mentoring that happens almost by accident in a shared office".',
        },
        {
          q: '"unevenly distributed" is closest in meaning to…',
          options: ['not shared equally', 'not yet measured', 'completely lost', 'shared by everyone'],
          answer: 0,
          why: 'unevenly = тэгш бусаар; distributed = хуваарилагдсан.',
        },
      ],
    },
  ],
  japanese: [
    {
      band: 'N3',
      passage:
        '最近（さいきん）、駅（えき）の近くに新しい図書館（としょかん）ができた。前の図書館より広くて、夜九時まで開いているので、仕事が終わってからでも利用できる。ただ、人気があるため、週末は席を見つけるのが難しいそうだ。',
      qs: [
        { q: '新しい図書館について、正しいものはどれか。', options: ['夜も利用できる', '前の図書館より狭い', '週末はすいている', '駅から遠い'], answer: 0, why: '「夜九時まで開いているので、仕事が終わってからでも利用できる」.' },
        { q: '週末に席を見つけるのが難しいのはなぜか。', options: ['人気があるから', '席が少ないから', '早く閉まるから', '工事中だから'], answer: 0, why: '「人気があるため」— ため нь шалтгаан заана.' },
      ],
    },
    {
      band: 'N2',
      passage:
        '日本では、食品ロスを減らす取り組みが広がっている。賞味期限が近い商品を値下げして売るスーパーが増える一方で、消費者の側にも「必要な分だけ買う」という意識が求められている。とはいえ、まとめ買いのほうが安い場合も多く、個人の努力だけで解決できる問題とは限らない。',
      qs: [
        { q: '筆者の考えに最も近いものはどれか。', options: ['食品ロスは個人の努力だけでは解決しにくい', '消費者はまとめ買いをやめるべきだ', 'スーパーの値下げは効果がない', '食品ロスはすでに解決した'], answer: 0, why: '「個人の努力だけで解決できる問題とは限らない」— «зөвхөн хувь хүний хүчин чармайлтаар шийдэгдэх асуудал гэж хэлж болохгүй».' },
        { q: '「一方で」の意味に最も近いものはどれか。', options: ['それと同時に別の面では', 'その結果として', 'それにもかかわらず全く同じく', 'その前に'], answer: 0, why: '～一方で — нэг талаас … нөгөө талаас.' },
        { q: 'スーパーが増やしていることは何か。', options: ['期限が近い商品の値下げ', 'まとめ買いの割引', '商品の種類', '営業時間'], answer: 0, why: '「賞味期限が近い商品を値下げして売るスーパーが増える」.' },
      ],
    },
    {
      band: 'N1',
      passage:
        '情報が瞬時に手に入る時代にあって、「知っている」ことの価値は相対的に下がりつつある。むしろ問われるのは、膨大な情報の中から何を選び、いかに結びつけるかという力であろう。とはいえ、基礎的な知識を欠いたままでは、情報の真偽を見極めることすらおぼつかない。知識と判断力は対立するものではなく、互いを前提とするものなのである。',
      qs: [
        { q: '筆者が最も言いたいことはどれか。', options: ['知識と判断力はどちらも必要で、支え合っている', '知識はもう必要ない', '情報は少ないほうがよい', '判断力より記憶力が重要だ'], answer: 0, why: '「対立するものではなく、互いを前提とするもの」— бие биеэ шаарддаг.' },
        { q: '「おぼつかない」の意味に最も近いものはどれか。', options: ['うまくできるか疑わしい', '簡単にできる', '必要がない', '禁止されている'], answer: 0, why: 'おぼつかない — найдвартай биш, чадах эсэх эргэлзээтэй.' },
        { q: '「〜つつある」が表すのはどれか。', options: ['変化が進行中であること', '過去に終わったこと', '強い希望', '禁止'], answer: 0, why: '～つつある — аажмаар …-ж байна (өөрчлөлт үргэлжилж буй).' },
      ],
    },
  ],
};

/** [word, reading, Mongolian meaning] */
type W = [string, string, string];

export const EXAM_WORDS: Record<'N3' | 'N2' | 'N1', W[]> = {
  N3: [
    ['経験', 'けいけん', 'туршлага'], ['準備', 'じゅんび', 'бэлтгэл'], ['説明', 'せつめい', 'тайлбар'], ['連絡', 'れんらく', 'холбоо барих'],
    ['予定', 'よてい', 'төлөвлөгөө'], ['必要', 'ひつよう', 'шаардлагатай'], ['結果', 'けっか', 'үр дүн'], ['原因', 'げんいん', 'шалтгаан'],
    ['機会', 'きかい', 'боломж'], ['関係', 'かんけい', 'харилцаа, хамаарал'], ['比べる', 'くらべる', 'харьцуулах'], ['増える', 'ふえる', 'нэмэгдэх'],
    ['減る', 'へる', 'багасах'], ['届ける', 'とどける', 'хүргэх'], ['断る', 'ことわる', 'татгалзах'], ['決める', 'きめる', 'шийдэх'],
  ],
  N2: [
    ['影響', 'えいきょう', 'нөлөө'], ['環境', 'かんきょう', 'орчин'], ['状況', 'じょうきょう', 'нөхцөл байдал'], ['解決', 'かいけつ', 'шийдвэрлэх'],
    ['検討', 'けんとう', 'судалж үзэх'], ['対策', 'たいさく', 'арга хэмжээ'], ['傾向', 'けいこう', 'хандлага'], ['維持', 'いじ', 'хадгалах, тогтоон барих'],
    ['補う', 'おぎなう', 'нөхөх'], ['省く', 'はぶく', 'хасах, товчлох'], ['慌てる', 'あわてる', 'сандрах'], ['述べる', 'のべる', 'илэрхийлэх, өгүүлэх'],
    ['妥当', 'だとう', 'зохистой'], ['頻繁', 'ひんぱん', 'байнга'], ['著しい', 'いちじるしい', 'мэдэгдэхүйц'], ['曖昧', 'あいまい', 'бүрхэг, тодорхойгүй'],
  ],
  N1: [
    ['懸念', 'けねん', 'санаа зовнил'], ['措置', 'そち', 'арга хэмжээ'], ['顕著', 'けんちょ', 'тод, илэрхий'], ['該当', 'がいとう', 'хамаарах, тохирох'],
    ['把握', 'はあく', 'бүрэн ойлгох'], ['促進', 'そくしん', 'дэмжих, түргэсгэх'], ['妥協', 'だきょう', 'буулт хийх'], ['見極める', 'みきわめる', 'нягтлан тогтоох'],
    ['損なう', 'そこなう', 'гэмтээх, бууруулах'], ['覆す', 'くつがえす', 'эргүүлэх, хүчингүй болгох'], ['委ねる', 'ゆだねる', 'даатгах'], ['培う', 'つちかう', 'хөгжүүлэх, төлөвшүүлэх'],
    ['おぼつかない', 'おぼつかない', 'найдваргүй, эргэлзээтэй'], ['否めない', 'いなめない', 'үгүйсгэх аргагүй'], ['緩和', 'かんわ', 'зөөлрүүлэх'], ['逸脱', 'いつだつ', 'хазайх, гажих'],
  ],
};
