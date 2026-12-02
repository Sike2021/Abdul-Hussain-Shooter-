import { GrammarModule } from '../types/grammar';

export const MODULES_2_TO_6: GrammarModule[] = [
  {
    id: 'mod-2-helping-verbs',
    number: 2,
    title: 'Helping Verbs (Auxiliaries)',
    titleSd: 'مددگار فعل (Helping Verbs)',
    subtitleEn: 'Master Be, Do, Have, Will, and Shall—when they help a main verb and when they act as the main verb.',
    subtitleSd: 'امداد ڪندڙ فعلن (Be, Do, Have, Will, Shall) جو استعمال، فاعل جدول ۽ اصل فعل سان فرق سکو.',
    requiredToUnlockNext: true,
    units: [
      {
        id: 'hv-be-family',
        title: 'Be Family: Am, Is, Are, Was, Were, Be, Being, Been',
        titleSd: 'Be خاندان: Am, Is, Are, Was, Were, Be, Being, Been',
        whenAndWhyEn:
          'The "be" family forms continuous tenses (+ V4), passive voice (+ V3), and works as a linking verb when there is no action verb ("He is happy").',
        whenAndWhySd:
          '"Be" جا فعل جاري زمان (V4 سان)، Passive وائس (V3 سان)، ۽ سادي حالت ڏيکارڻ لاءِ اصلي لنڪنگ فعل طور استعمال ٿين ٿا.',
        formulaEn: 'Subject + am/is/are/was/were + (not) + V4 / V3 / Complement',
        subjectRules: [
          { subjectGroup: 'I', helpingVerb: 'am (Present) / was (Past)', verbForm: 'V4 / Complement', exampleEn: 'I am reading.', exampleSd: 'مان پڙهي رهيو آهيان.' },
          { subjectGroup: 'He, She, It, Singular (Ali)', helpingVerb: 'is (Present) / was (Past)', verbForm: 'V4 / V3 / Complement', exampleEn: 'She is reading. / He was reading.', exampleSd: 'هوءَ پڙهي رهي آهي. / هو پڙهي رهيو هو.' },
          { subjectGroup: 'We, You, They, Plural', helpingVerb: 'are (Present) / were (Past)', verbForm: 'V4 / V3 / Complement', exampleEn: 'They are reading. / We were reading.', exampleSd: 'اهي پڙهي رهيا آهن. / اسين پڙهي رهيا هئاسين.' },
          { subjectGroup: 'Modals & Perfects', helpingVerb: 'be / being / been', verbForm: 'will be · is being V3 · has been V4', exampleEn: 'Work will be done. / It has been raining.', exampleSd: 'ڪم ڪيو ويندو. / برسات پئجي رهي آهي.' },
        ],
        examples: [
          { en: 'I am reading. / She is reading. / They are reading.', sd: 'مان پڙهي رهيو آهيان. / هوءَ پڙهي رهي آهي. / اهي پڙهي رهيا آهن.' },
          { en: 'He was reading. / We were reading.', sd: 'هو پڙهي رهيو هو. / اسين پڙهي رهيا هئاسين.' },
          { en: 'Helping vs Main: In "She is reading", "is" is a helping verb. In "She is a teacher", "is" is the main linking verb.', sd: 'فرق: "She is reading" ۾ "is" مددگار فعل آهي، پر "She is a teacher" ۾ "is" پاڻ اصلي فعل آهي.' },
        ],
        commonMistakes: [
          { wrong: 'We was reading.', right: 'We were reading.', whyEn: 'Plural subjects take "were", never "was".', whySd: 'جمع فاعل "We" سان "were" لڳندو آهي.' },
        ],
        practice: [
          {
            id: 'hv-be-q1',
            questionEn: 'In "Ali is a student", what role does "is" play?',
            questionSd: '"Ali is a student" ۾ "is" ڪهڙو ڪم ڪري ٿو؟',
            options: ['Main linking verb', 'Continuous helping verb', 'Modal verb', 'Main action verb'],
            correctIndex: 0,
            explanationEn: 'Because there is no other verb, "is" acts as the main linking verb.',
            explanationSd: 'جيئن ته ٻيو ڪو فعل ناهي، تنهنڪري "is" هتي اصلي لنڪنگ فعل آهي.',
          },
        ],
      },
      {
        id: 'hv-do-have-will',
        title: 'Do, Does, Did, Have, Has, Had, Will, Shall',
        titleSd: 'Do, Does, Did, Have, Has, Had, Will, Shall جو استعمال',
        whenAndWhyEn:
          'Do/Does/Did build Present and Past Simple negatives, questions, and emphasis. Have/Has/Had build Perfect tenses (+ V3). Will/Shall build Future structures (+ V1).',
        whenAndWhySd:
          'Do/Does/Did سادن زمانن جا سوال ۽ ناڪاري جملا ٺاهيندا آهن، Have/Has/Had مڪمل زمان (V3)، ۽ Will/Shall مستقبل جا جملا ٺاهيندا آهن.',
        formulaEn: 'Do/Does/Did + Subject + V1? | Have/Has/Had + V3 | Will/Shall + V1',
        subjectRules: [
          { subjectGroup: 'I, We, You, They, Plural', helpingVerb: 'do / have', verbForm: 'do + V1 · have + V3', exampleEn: 'I have finished.', exampleSd: 'مون مڪمل ڪري ورتو آهي.' },
          { subjectGroup: 'He, She, It, Singular', helpingVerb: 'does / has', verbForm: 'does + V1 · has + V3', exampleEn: 'Does he play? / She has finished.', exampleSd: 'ڇا هو کيڏي ٿو؟ / هن مڪمل ڪري ورتو آهي.' },
          { subjectGroup: 'All Subjects (Past / Future)', helpingVerb: 'did / had / will / shall', verbForm: 'did + V1 · had + V3 · will + V1', exampleEn: 'Did they go? / They had left. / I will study.', exampleSd: 'ڇا اهي ويا؟ / اهي روانا ٿي چڪا هئا. / مان پڙهندس.' },
        ],
        examples: [
          { en: 'Does he play? — Yes, he does.', sd: 'ڇا هو کيڏي ٿو؟ — ها، هو کيڏي ٿو.' },
          { en: 'Did they go? — No, they did not go.', sd: 'ڇا اهي ويا؟ — نه، اهي نه ويا.' },
          { en: 'I have finished, she has finished, and they had left.', sd: 'مون مڪمل ڪيو آهي، هن مڪمل ڪيو آهي، ۽ اهي روانا ٿي چڪا هئا.' },
          { en: 'I will study tonight.', sd: 'مان اڄ رات پڙهندس.' },
        ],
        commonMistakes: [
          { wrong: 'Did they went home?', right: 'Did they go home?', whyEn: 'Always use V1 after do/does/did.', whySd: 'do/does/did کان پوءِ هميشه V1 ايندي آهي.' },
        ],
        practice: [
          {
            id: 'hv-dhw-q1',
            questionEn: 'Choose the correct helping verb: "___ she finished her work?"',
            questionSd: 'صحيح مددگار فعل چونڊيو: "___ she finished her work?"',
            options: ['Have', 'Has', 'Does', 'Did'],
            correctIndex: 1,
            explanationEn: '"Finished" is V3, and "she" takes "Has" in Present Perfect.',
            explanationSd: '"finished" V3 آهي ۽ "she" سان "Has" لڳندو آهي.',
          },
        ],
      },
    ],
  },
  {
    id: 'mod-3-modals',
    number: 3,
    title: 'Modal & Semi-Modal Verbs',
    titleSd: 'موڊل ۽ نيم موڊل فعل (Modals)',
    subtitleEn: 'Learn all 19 modals and semi-modals, the strict Modal + V1 rule, and key contrasts.',
    subtitleSd: 'سڀ موڊل فعل، V1 جو بنيادي قاعدو ۽ ضروري فرق سکو.',
    requiredToUnlockNext: true,
    units: [
      {
        id: 'modals-core',
        title: 'Central Modals: Can, Could, May, Might, Must, Should, Would, Shall',
        titleSd: 'بنيادي موڊل فعل ۽ V1 جو اهم قاعدو',
        whenAndWhyEn:
          'Central modals express ability, permission, possibility, obligation, advice, and polite requests. Golden rule: central modals are ALWAYS followed by base verb V1—never add -s, -ed, or -ing.',
        whenAndWhySd:
          'موڊل فعل صلاحيت، اجازت، امڪان، فرض ۽ نصيحت ڏيکاريندا آهن. سڀ کان اهم قاعدو: موڊل کان پوءِ هميشه V1 (بنا s يا ed جي) لڳندي آهي.',
        formulaEn: 'Subject + Modal + V1 | Subject + Modal + not + V1 | Modal + Subject + V1?',
        examples: [
          { en: 'He can play. (Correct) vs He can plays. (Incorrect)', sd: 'هو کيڏي سگهي ٿو. (صحيح — "can" کان پوءِ plays غلط آهي)' },
          { en: 'She should study. (Correct) vs She should studies. (Incorrect)', sd: 'هن کي پڙهڻ گهرجي. (صحيح)' },
          { en: 'They must work. / May I come in? / It might rain. / Would you help me? / Shall we start?', sd: 'انهن کي ضرور ڪم ڪرڻ گهرجي. / ڇا مان اندر اچي سگهان ٿو؟ / شايد برسات پوي.' },
        ],
        notesEn: [
          'Can vs Could: "Can" is present ability/informal permission; "Could" is past ability, polite request, or softer possibility.',
          'May vs Might: "May" is formal permission or stronger possibility; "Might" shows smaller/uncertain possibility.',
          'Must vs Have to: "Must" shows speaker’s strong rule/certainty; "Have to" shows an external rule or schedule.',
          'Should vs Ought to: Both give advice; "ought to" uses "to + V1" and sounds slightly more moral/formal.',
        ],
        notesSd: [
          'Can حال جي طاقت/اجازت لاءِ ۽ Could ماضيءَ جي طاقت يا وڌيڪ مهذب گذارش لاءِ استعمال ٿئي ٿو.',
          'May وڌيڪ باقاعده اجازت يا مضبوط امڪان لاءِ ۽ Might گهٽ امڪان لاءِ ايندو آهي.',
          'Must پنهنجي اندروني ضرورت لاءِ ۽ Have to ٻاهرين قاعدي يا مجبوري لاءِ استعمال ٿيندو آهي.',
        ],
        commonMistakes: [
          { wrong: 'He can plays football.', right: 'He can play football.', whyEn: 'Modals never change form and take only V1.', whySd: 'موڊل فعل کان پوءِ V1 لڳندي آهي، s ناهي لڳندو.' },
          { wrong: 'She must to go now.', right: 'She must go now.', whyEn: 'Do not put "to" after central modals like must, can, should.', whySd: 'must/can/should کان پوءِ "to" نه لڳايو.' },
        ],
        practice: [
          {
            id: 'mod-core-q1',
            questionEn: 'Which sentence follows the modal + V1 rule?',
            questionSd: 'موڊل + V1 قاعدي موجب ڪهڙو جملو صحيح آهي؟',
            options: ['She should studies harder.', 'She should to study harder.', 'She should study harder.', 'She should studied harder.'],
            correctIndex: 2,
            explanationEn: 'Central modals like "should" take bare V1 ("study").',
            explanationSd: '"should" کان پوءِ بنا s يا to جي سڌو V1 ("study") لڳندو.',
          },
        ],
      },
      {
        id: 'modals-semi',
        title: 'Semi-Modals: Ought to, Have/Has/Had to, Need to, Need not, Used to, Be able to, Be supposed to, Had better, Would rather',
        titleSd: 'نيم موڊل فعل ۽ خاص ڍانچا',
        whenAndWhyEn:
          'Semi-modals behave partly like modals and partly like main verbs (changing with subject/tense, such as has to, was able to, are supposed to).',
        whenAndWhySd:
          'نيم موڊل فعل فاعل يا زمان موجب بدلجي سگهن ٿا (جيئن has to, had to, is able to) ۽ ضرورت، ماضيءَ جي عادت، توقع يا ترجيح ڏيکاريندا آهن.',
        formulaEn: 'have/has/had to + V1 · need to + V1 · need not + V1 · used to + V1 · be able/supposed to + V1 · had better / would rather + V1',
        examples: [
          { en: 'We ought to respect elders. / She has to wake up early. / They had to wait.', sd: 'اسان کي بزرگن جو احترام ڪرڻ گهرجي. / هن کي سوير اٿڻو پوي ٿو.' },
          { en: 'You need to practice. / You need not worry.', sd: 'توهان کي مشق ڪرڻ جي ضرورت آهي. / توهان کي پريشان ٿيڻ جي ضرورت ناهي.' },
          { en: 'He used to live here. / I will be able to help. / You are supposed to sign here.', sd: 'هو اڳ هتي رهندو هو. / مان مدد ڪري سگهندس. / توهان کان هتي صحيح ڪرڻ جي توقع آهي.' },
          { en: 'You had better leave now. / I would rather stay home.', sd: 'توهان لاءِ بهتر آهي ته هاڻي وڃو. / مان گهر رهڻ کي ترجيح ڏيندس.' },
        ],
        commonMistakes: [
          { wrong: 'You had better to study.', right: 'You had better study.', whyEn: '"Had better" and "would rather" take bare V1 without "to".', whySd: '"had better" ۽ "would rather" کان پوءِ "to" ناهي لڳندو.' },
        ],
        practice: [
          {
            id: 'mod-semi-q1',
            questionEn: 'Choose the right form for a discontinued past habit:',
            questionSd: 'ماضيءَ جي پراڻي عادت لاءِ صحيح جملو چونڊيو:',
            options: ['He use to play here.', 'He used to play here.', 'He using to play here.', 'He was used to play here.'],
            correctIndex: 1,
            explanationEn: '"Used to + V1" expresses a past habit that stopped.',
            explanationSd: 'ماضيءَ جي عادت لاءِ "used to + V1" استعمال ٿئي ٿو.',
          },
        ],
      },
    ],
  },
  {
    id: 'mod-4-verb-forms',
    number: 4,
    title: 'Verb Forms & Verb Types',
    titleSd: 'فعل جون پنج صورتون ۽ قسم',
    subtitleEn: 'Master V1–V5, regular vs irregular verbs, transitive/intransitive, finite/non-finite, and subject–verb agreement.',
    subtitleSd: 'V1 کان V5 تائين سڀ صورتون، باقاعده/بي قاعده فعل ۽ فاعل–فعل مطابقت سکو.',
    requiredToUnlockNext: true,
    units: [
      {
        id: 'vf-five-forms',
        title: 'Five Classroom Forms (V1, V2, V3, V4, V5) & Verb Types',
        titleSd: 'فعل جون پنج صورتون (V1–V5) ۽ فعلن جا قسم',
        whenAndWhyEn:
          'V1 = Base (go), V2 = Past Simple (went), V3 = Past Participle (gone), V4 = -ing form (going), V5 = 3rd-person singular (goes). Regular verbs add -ed for V2/V3 (play → played); irregular verbs change patterns (write → wrote → written).',
        whenAndWhySd:
          'V1 بنيادي صورت، V2 سادو ماضي، V3 مڪمل/Passive صورت، V4 -ing واري صورت، ۽ V5 واحد غائب صورت آهي. باقاعده فعل ed وٺندا آهن، جڏهن ته بي قاعده فعل تبديل ٿيندا آهن.',
        formulaEn: 'Go / Went / Gone / Going / Goes · Eat / Ate / Eaten / Eating / Eats',
        examples: [
          { en: 'Go / Went / Gone / Going / Goes · Write / Wrote / Written / Writing / Writes', sd: 'وڃڻ (go) ۽ لکڻ (write) بي قاعده فعل آهن.' },
          { en: 'Play / Played / Played / Playing / Plays (Regular verb)', sd: 'کيڏڻ (play) باقاعده فعل آهي.' },
          { en: 'Transitive (needs object): Ali wrote a letter. | Intransitive (no object): The baby slept.', sd: 'متعدي فعل کي مفعول گهرجي، جڏهن ته لازمي فعل بنا مفعول جي پورو هوندو آهي.' },
          { en: 'Finite (changes with subject/tense): She works. | Non-finite (does not change): To work / Working is good.', sd: 'محدود فعل (Finite) فاعل ۽ زمان سان بدلجي ٿو؛ غير محدود (Non-finite) ساڳيو رهي ٿو.' },
        ],
        commonMistakes: [
          { wrong: 'Everyone know the answer.', right: 'Everyone knows the answer.', whyEn: 'Indefinite pronouns like everyone/each take singular V5 verbs.', whySd: '"Everyone" واحد سمجهيو ويندو آهي، تنهنڪري "knows" لڳندو.' },
        ],
        practice: [
          {
            id: 'vf-q1',
            questionEn: 'What is the V3 (past participle) of "speak"?',
            questionSd: '"speak" جي ٽئين صورت (V3) ڪهڙي آهي؟',
            options: ['spoke', 'spoken', 'speaking', 'speaks'],
            correctIndex: 1,
            explanationEn: 'Speak (V1) → Spoke (V2) → Spoken (V3).',
            explanationSd: 'Speak جي ٽئين صورت "spoken" آهي.',
          },
        ],
      },
    ],
  },
  {
    id: 'mod-5-narration',
    number: 5,
    title: 'Direct & Indirect Speech (Narration)',
    titleSd: 'سڌو ۽ اڻسڌو بيان (Narration)',
    subtitleEn: 'Convert statements, questions, commands, requests, advice, and exclamations with pronoun, tense, and time shifts.',
    subtitleSd: 'جملا، سوال، حڪم، گذارش ۽ عجب وارا جملا سڌي مان اڻسڌي بيان ۾ تبديل ڪرڻ سکو.',
    requiredToUnlockNext: true,
    units: [
      {
        id: 'narration-rules',
        title: 'Statements, Questions, Commands, Exclamations & Exceptions',
        titleSd: 'بيان، سوال، حڪم، نصيحت ۽ عالمگير سچائيءَ جا قاعدا',
        whenAndWhyEn:
          'Direct speech quotes exact words ("I am happy"). Indirect speech reports the meaning without quotes, updating pronouns (I → he/she), backshifting tenses when the reporting verb is past (am → was), and shifting time/place words (now → then, here → there, today → that day). Exception: universal truths and current facts do NOT backshift.',
        whenAndWhySd:
          'سڌي بيان ۾ اصل لفظ واڪين اندر هوندا آهن، پر اڻسڌي بيان ۾ ضمير، زمان (ماضيءَ ڏانهن) ۽ وقت/جڳهه جا لفظ بدلبا آهن. پر عالمگير حقيقتن ۾ زمان نٿو بدلجي.',
        formulaEn: 'Reporting Verb + Conjunction (that / if / WH / to) + Reported Clause',
        examples: [
          { en: 'Direct: He said, "I am happy." → Indirect: He said that he was happy.', sd: 'هن چيو، "مان خوش آهيان." → هن چيو ته هو خوش هو. (I بدلجي he ۽ am بدلجي was ٿيو)' },
          { en: 'Yes/No Q: She asked, "Are you ready?" → She asked if I was ready.', sd: 'سواليه جملي ۾ "that" بدران "if/whether" لڳندو آهي.' },
          { en: 'WH-Q: He asked, "Where do you live?" → He asked where I lived.', sd: 'WH سوال ۾ سواليه ترتيب بدران سادو فاعل + فعل لڳندو آهي.' },
          { en: 'Command/Request: The teacher said, "Open your books." → The teacher ordered us to open our books.', sd: 'حڪم يا گذارش ۾ ordered / requested + to + V1 لڳندو آهي.' },
          { en: 'Exclamatory: He said, "What a nice day!" → He exclaimed that it was a very nice day.', sd: 'عجب واري جملي ۾ exclaimed with joy/wonder استعمال ٿئي ٿو.' },
          { en: 'Universal Truth (No Backshift): The teacher said, "The earth moves around the sun." → The teacher said that the earth moves around the sun.', sd: 'عالمگير سچائيءَ ۾ زمان نه بدلجي ساڳيو حال سادو رهي ٿو.' },
        ],
        commonMistakes: [
          { wrong: 'He asked where did I live.', right: 'He asked where I lived.', whyEn: 'Indirect questions use statement word order (Subject + Verb), not question inversion.', whySd: 'اڻسڌي سوال ۾ "did" ڪڍي سڌي ترتيب (I lived) رکو.' },
        ],
        practice: [
          {
            id: 'nar-q1',
            questionEn: 'Convert to Indirect: Ali said, "I will study tomorrow."',
            questionSd: 'اڻسڌي بيان ۾ بدليو: Ali said, "I will study tomorrow."',
            options: [
              'Ali said that he will study tomorrow.',
              'Ali said that he would study the next day.',
              'Ali said that I would study the next day.',
              'Ali told that he would study tomorrow.',
            ],
            correctIndex: 1,
            explanationEn: '"I" → "he", "will" → "would", and "tomorrow" → "the next day".',
            explanationSd: '"I" مان "he"، "will" مان "would" ۽ "tomorrow" مان "the next day" ٿيندو.',
          },
        ],
      },
    ],
  },
  {
    id: 'mod-6-voice',
    number: 6,
    title: 'Active & Passive Voice',
    titleSd: 'ايڪٽو ۽ پيسو وائس (Active & Passive)',
    subtitleEn: 'Identify Subject, Verb, Object; convert across tenses and modals; and learn which sentences cannot become passive.',
    subtitleSd: 'فاعل، فعل ۽ مفعول جي سڃاڻپ، زمانن ۽ موڊل جي تبديلي ۽ غير تبديل جوڳا جملا سکو.',
    requiredToUnlockNext: true,
    units: [
      {
        id: 'voice-conversion',
        title: 'Tense & Modal Conversions, Negatives, Questions, and Limits',
        titleSd: 'ايڪٽو مان پيسو وائس ٺاهڻ جا مڪمل قاعدا ۽ حدون',
        whenAndWhyEn:
          'Active voice highlights the doer (Ali writes a letter). Passive voice moves the object to the subject position (A letter is written by Ali) using the matching "be" form + V3. IMPORTANT: Only transitive verbs with an object can form a normal passive—intransitive verbs ("He slept", "She laughed") and linking verbs ("He is happy") do NOT form passive voice!',
        whenAndWhySd:
          'ايڪٽو ۾ فاعل اهم هوندو آهي، جڏهن ته پيسو ۾ مفعول اڳيان اچي ٿو ۽ "be + V3" لڳي ٿو. اهم ڳالهه: جيڪي فعل مفعول نٿا وٺن (جيئن sleep, laugh, arrive) انهن جو پيسو وائس ناهي ٺهندو.',
        formulaEn: 'Object (as Subject) + Be-form (for tense) + V3 + (by + Agent)',
        examples: [
          { en: 'Present Simple: Ali writes a letter. → A letter is written by Ali.', sd: 'علي خط لکي ٿو. → علي طرفان خط لکيو وڃي ٿو.' },
          { en: 'Past Simple: Ali wrote a letter. → A letter was written by Ali.', sd: 'علي خط لکيو. → علي طرفان خط لکيو ويو.' },
          { en: 'Present Continuous: Ali is writing a letter. → A letter is being written by Ali.', sd: 'علي خط لکي رهيو آهي. → علي طرفان خط لکيو پيو وڃي.' },
          { en: 'Future Simple: Ali will write a letter. → A letter will be written by Ali.', sd: 'علي خط لکندو. → علي طرفان خط لکيو ويندو.' },
          { en: 'Modal Passive: You should complete the work. → The work should be completed.', sd: 'توهان کي ڪم مڪمل ڪرڻ گهرجي. → ڪم مڪمل ڪيو وڃڻ گهرجي. (عام فاعل هٽائي سگهجي ٿو)' },
          { en: 'Negative & Interrogative: Did Ali write it? → Was it written by Ali? | Imperative: Open the door. → Let the door be opened.', sd: 'سواليه ۽ حڪميه جملن جا پيسو ڍانچا.' },
        ],
        notesEn: [
          'Agentless Passive: Omit "by people/someone" when the doer is unknown or obvious ("My bag was stolen").',
          'Non-passivizable verbs: Intransitive sentences like "The baby slept" or "Ali arrived early" have no object, so they stay Active.',
        ],
        notesSd: [
          'جڏهن ڪم ڪندڙ عام يا اڻڄاتل هجي ته "by someone" لکڻ ضروري ناهي.',
          'لازمي فعلن (slept, laughed, went) جو پيسو وائس نٿو ٺهي ڇاڪاڻ⁠ته انهن ۾ مفعول ناهي هوندو.',
        ],
        commonMistakes: [
          { wrong: 'A letter is writing by Ali.', right: 'A letter is being written by Ali.', whyEn: 'Passive voice always uses V3 ("written"), never V4 as the main passive verb.', whySd: 'پيسو وائس ۾ هميشه فعل جي ٽئين صورت (V3) لڳندي آهي.' },
        ],
        practice: [
          {
            id: 'voice-q1',
            questionEn: 'Which sentence CANNOT be converted into normal Passive Voice?',
            questionSd: 'هيٺين مان ڪهڙو جملو پيسو وائس ۾ نٿو بدلي سگهجي؟',
            options: [
              'Ali wrote a letter.',
              'She reads a book.',
              'The children laughed loudly.',
              'You should complete the work.',
            ],
            correctIndex: 2,
            explanationEn: '"Laughed" is intransitive—there is no object receiving the action.',
            explanationSd: '"laughed" لازمي فعل آهي، ان ۾ ڪو مفعول ناهي، تنهنڪري پيسو نٿو ٺهي.',
          },
        ],
      },
    ],
  },
];
