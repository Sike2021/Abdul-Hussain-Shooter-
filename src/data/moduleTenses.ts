import { GrammarModule } from '../types/grammar';

export const MODULE_1_TENSES: GrammarModule = {
  id: 'mod-1-tenses',
  number: 1,
  title: 'All 12 English Tenses',
  titleSd: 'انگريزيءَ جا سڀ ٻارهن زمان',
  subtitleEn: 'Understand when and why each tense is used, with 5 sentence forms, subject rules, and natural Sindhi translations.',
  subtitleSd: 'هر زمان جو استعمال، جملي جا پنج قسم، فاعل جا قاعدا ۽ سنڌي ترجمو سمجھي سکو.',
  requiredToUnlockNext: true,
  units: [
    {
      id: 'tense-present-simple',
      title: '1. Present Simple Tense',
      titleSd: 'فعل حال سادو (Present Simple)',
      whenAndWhyEn:
        'Use Present Simple for daily habits, routines, permanent facts, general truths, and fixed schedules—not for actions happening only at this exact second.',
      whenAndWhySd:
        'روزاني عادتن، معمول جي ڪمن، عالمگير حقيقتن، مستقل حالتن ۽ مقرر وقتي پروگرامن لاءِ استعمال ٿئي ٿو، نه رڳو هن وقت جاري ڪم لاءِ.',
      formulaEn: 'Subject + V1 / V5 (-s/-es) + Object',
      formulaDetails: {
        affirmative: 'Subject + V1 (I/We/You/They/Plural) or V5 (He/She/It/Singular) + Object',
        negative: 'Subject + do not / does not + V1 + Object',
        interrogative: 'Do / Does + Subject + V1 + Object?',
        negativeInterrogative: 'Do / Does + Subject + not + V1 + Object? (or Don’t / Doesn’t...)',
        whQuestion: 'WH-word + do / does + Subject + V1 + Object?',
      },
      subjectRules: [
        {
          subjectGroup: 'I, We, You, They, Plural Names',
          helpingVerb: 'do (in negative & questions)',
          verbForm: 'V1 (base form)',
          exampleEn: 'They go to school every day.',
          exampleSd: 'اهي روز اسڪول وڃن ٿا.',
        },
        {
          subjectGroup: 'He, She, It, Singular Names (Ali)',
          helpingVerb: 'does (in negative & questions)',
          verbForm: 'V5 (-s / -es) in affirmative; V1 after does',
          exampleEn: 'Ali writes a letter.',
          exampleSd: 'علي خط لکي ٿو.',
        },
      ],
      examples: {
        affirmative: { en: 'Ali writes a letter every week.', sd: 'علي هر هفتي هڪ خط لکي ٿو.' },
        negative: { en: 'Ali does not write a letter every week.', sd: 'علي هر هفتي خط نٿو لکي.' },
        interrogative: { en: 'Does Ali write a letter every week?', sd: 'ڇا علي هر هفتي خط لکي ٿو؟' },
        negativeInterrogative: {
          en: 'Does Ali not write a letter every week?',
          sd: 'ڇا علي هر هفتي خط نٿو لکي؟',
        },
        whQuestion: { en: 'Why does Ali write a letter?', sd: 'علي خط ڇو لکي ٿو؟' },
      },
      commonMistakes: [
        {
          wrong: 'Does he plays cricket?',
          right: 'Does he play cricket?',
          whyEn: 'After "does", always return the main verb to base form V1.',
          whySd: '"does" کان پوءِ هميشه فعل جي پهرين صورت (V1) لڳندي آهي، ٻيهر s نه لڳايو.',
        },
        {
          wrong: 'She go to school daily.',
          right: 'She goes to school daily.',
          whyEn: 'Singular third-person subjects require V5 (-s/-es) in affirmative sentences.',
          whySd: 'واحد غائب فاعل (He/She/It/نالو) سان هاڪاري جملي ۾ فعل سان s/es لڳندو آهي.',
        },
      ],
      practice: [
        {
          id: 'ps-q1',
          questionEn: 'Choose the correct sentence for a daily habit:',
          questionSd: 'روزاني عادت لاءِ صحيح جملو چونڊيو:',
          options: ['She study every evening.', 'She studies every evening.', 'She is study every evening.', 'She studying every evening.'],
          correctIndex: 1,
          explanationEn: '"She" is third-person singular, so affirmative Present Simple takes V5 ("studies").',
          explanationSd: '"She" واحد غائب آهي، تنهنڪري هاڪاري جملي ۾ "studies" (V5) استعمال ٿيندو.',
        },
        {
          id: 'ps-q2',
          questionEn: 'Select the correct question form:',
          questionSd: 'صحيح سواليه جملو چونڊيو:',
          options: ['Does Ali goes to school?', 'Do Ali go to school?', 'Does Ali go to school?', 'Is Ali go to school?'],
          correctIndex: 2,
          explanationEn: 'Use "Does" with singular "Ali" and keep the main verb in V1 ("go").',
          explanationSd: 'واحد نالي سان "Does" لڳايو ۽ اصل فعل کي پهرين صورت "go" ۾ رکو.',
        },
      ],
    },
    {
      id: 'tense-present-continuous',
      title: '2. Present Continuous Tense',
      titleSd: 'فعل حال جاري (Present Continuous)',
      whenAndWhyEn:
        'Use Present Continuous for actions happening right now at the moment of speaking, temporary ongoing situations, or confirmed near-future arrangements.',
      whenAndWhySd:
        'اهڙن ڪمن لاءِ جيڪي هن وقت جاري آهن، عارضي حالتن لاءِ، يا ويجهي مستقبل جي پڪي پروگرام لاءِ استعمال ٿئي ٿو.',
      formulaEn: 'Subject + am / is / are + V4 (-ing) + Object',
      formulaDetails: {
        affirmative: 'Subject + am / is / are + V4 + Object',
        negative: 'Subject + am / is / are + not + V4 + Object',
        interrogative: 'Am / Is / Are + Subject + V4 + Object?',
        negativeInterrogative: 'Am / Is / Are + Subject + not + V4 + Object?',
        whQuestion: 'WH-word + am / is / are + Subject + V4 + Object?',
      },
      subjectRules: [
        { subjectGroup: 'I', helpingVerb: 'am', verbForm: 'V4 (-ing)', exampleEn: 'I am reading.', exampleSd: 'مان پڙهي رهيو آهيان.' },
        { subjectGroup: 'He, She, It, Singular Names', helpingVerb: 'is', verbForm: 'V4 (-ing)', exampleEn: 'She is reading.', exampleSd: 'هوءَ پڙهي رهي آهي.' },
        { subjectGroup: 'We, You, They, Plural Names', helpingVerb: 'are', verbForm: 'V4 (-ing)', exampleEn: 'They are reading.', exampleSd: 'اهي پڙهي رهيا آهن.' },
      ],
      examples: {
        affirmative: { en: 'They are learning English grammar.', sd: 'اهي انگريزي گرامر سکي رهيا آهن.' },
        negative: { en: 'They are not learning English grammar.', sd: 'اهي انگريزي گرامر نٿا سکن / نه سکي رهيا آهن.' },
        interrogative: { en: 'Are they learning English grammar?', sd: 'ڇا اهي انگريزي گرامر سکي رهيا آهن؟' },
        negativeInterrogative: { en: 'Are they not learning English grammar?', sd: 'ڇا اهي انگريزي گرامر نه سکي رهيا آهن؟' },
        whQuestion: { en: 'What are they learning now?', sd: 'اهي هن وقت ڇا سکي رهيا آهن؟' },
      },
      commonMistakes: [
        {
          wrong: 'I reading a book now.',
          right: 'I am reading a book now.',
          whyEn: 'Never omit the helping verb (am/is/are) before V4.',
          whySd: 'فعل حال جاري ۾ مددگار فعل (am/is/are) ڇڏڻ غلط آهي.',
        },
      ],
      practice: [
        {
          id: 'pc-q1',
          questionEn: 'Complete: "We ___ preparing for the daily test right now."',
          questionSd: 'خال ڀريو: "We ___ preparing for the daily test right now."',
          options: ['is', 'am', 'are', 'was'],
          correctIndex: 2,
          explanationEn: '"We" takes "are" in Present Continuous.',
          explanationSd: '"We" سان حال جاري ۾ "are" لڳندو آهي.',
        },
      ],
    },
    {
      id: 'tense-present-perfect',
      title: '3. Present Perfect Tense',
      titleSd: 'فعل حال مڪمل (Present Perfect)',
      whenAndWhyEn:
        'Use Present Perfect for actions completed recently or at an unspecified past time that have a visible result or connection to the present.',
      whenAndWhySd:
        'اهڙن ڪمن لاءِ جيڪي مڪمل ٿي چڪا آهن ۽ جن جو اثر يا نتيجو حال ۾ موجود آهي (بنا مقرر ماضيءَ جي وقت جي).',
      formulaEn: 'Subject + have / has + V3 + Object',
      formulaDetails: {
        affirmative: 'Subject + have / has + V3 + Object',
        negative: 'Subject + have / has + not + V3 + Object',
        interrogative: 'Have / Has + Subject + V3 + Object?',
        negativeInterrogative: 'Have / Has + Subject + not + V3 + Object?',
        whQuestion: 'WH-word + have / has + Subject + V3 + Object?',
      },
      subjectRules: [
        { subjectGroup: 'I, We, You, They, Plural Names', helpingVerb: 'have', verbForm: 'V3', exampleEn: 'I have finished.', exampleSd: 'مون مڪمل ڪري ورتو آهي.' },
        { subjectGroup: 'He, She, It, Singular Names', helpingVerb: 'has', verbForm: 'V3', exampleEn: 'She has finished.', exampleSd: 'هن مڪمل ڪري ورتو آهي.' },
      ],
      examples: {
        affirmative: { en: 'She has written a neat letter.', sd: 'هن هڪ صاف خط لکي ورتو آهي.' },
        negative: { en: 'She has not written a neat letter.', sd: 'هن صاف خط نه لکيو آهي.' },
        interrogative: { en: 'Has she written a neat letter?', sd: 'ڇا هن صاف خط لکيو آهي؟' },
        negativeInterrogative: { en: 'Has she not written a neat letter?', sd: 'ڇا هن صاف خط نه لکيو آهي؟' },
        whQuestion: { en: 'What has she written?', sd: 'هن ڇا لکيو آهي؟' },
      },
      commonMistakes: [
        {
          wrong: 'I have saw the film yesterday.',
          right: 'I saw the film yesterday. / I have seen the film.',
          whyEn: 'Use V3 ("seen") after "have", and do not mix Present Perfect with finished past time words like "yesterday".',
          whySd: '"have" کان پوءِ V3 ("seen") لڳندو آهي، ۽ "yesterday" جهڙن ماضيءَ جي لفظن سان حال مڪمل نٿو اچي.',
        },
      ],
      practice: [
        {
          id: 'ppf-q1',
          questionEn: 'Choose the right verb form: "Has Ali ___ his homework?"',
          questionSd: 'صحيح فعل چونڊيو: "Has Ali ___ his homework?"',
          options: ['finish', 'finished', 'finishes', 'finishing'],
          correctIndex: 1,
          explanationEn: 'Present Perfect always uses V3 ("finished") after has/have.',
          explanationSd: 'حال مڪمل ۾ has/have کان پوءِ هميشه V3 ("finished") استعمال ٿئي ٿو.',
        },
      ],
    },
    {
      id: 'tense-present-perfect-continuous',
      title: '4. Present Perfect Continuous Tense',
      titleSd: 'فعل حال مڪمل جاري (Present Perfect Continuous)',
      whenAndWhyEn:
        'Use this tense for an action that began in the past and is still continuing now, often with "since" (start point) or "for" (duration).',
      whenAndWhySd:
        'اهڙي ڪم لاءِ جيڪو ماضيءَ ۾ شروع ٿيو ۽ اڃا تائين جاري آهي، گهڻو ڪري "since" (شروعاتي وقت) يا "for" (مدت) سان گڏ.',
      formulaEn: 'Subject + have / has + been + V4 (-ing) + since/for + time',
      formulaDetails: {
        affirmative: 'Subject + have / has + been + V4 + Object + since/for...',
        negative: 'Subject + have / has + not + been + V4 + Object + since/for...',
        interrogative: 'Have / Has + Subject + been + V4 + Object + since/for...?',
        negativeInterrogative: 'Have / Has + Subject + not + been + V4 + ...?',
        whQuestion: 'How long / WH + have / has + Subject + been + V4...?',
      },
      subjectRules: [
        { subjectGroup: 'I, We, You, They, Plural', helpingVerb: 'have been', verbForm: 'V4', exampleEn: 'We have been studying for two hours.', exampleSd: 'اسين ٻن ڪلاڪن کان پڙهي رهيا آهيون.' },
        { subjectGroup: 'He, She, It, Singular', helpingVerb: 'has been', verbForm: 'V4', exampleEn: 'He has been working since morning.', exampleSd: 'هو صبح کان ڪم ڪري رهيو آهي.' },
      ],
      examples: {
        affirmative: { en: 'He has been studying since morning.', sd: 'هو صبح کان پڙهي رهيو آهي.' },
        negative: { en: 'He has not been studying since morning.', sd: 'هو صبح کان پڙهي نه رهيو آهي.' },
        interrogative: { en: 'Has he been studying since morning?', sd: 'ڇا هو صبح کان پڙهي رهيو آهي؟' },
        negativeInterrogative: { en: 'Has he not been studying since morning?', sd: 'ڇا هو صبح کان پڙهي نه رهيو آهي؟' },
        whQuestion: { en: 'How long has he been studying?', sd: 'هو ڪيتري وقت کان پڙهي رهيو آهي؟' },
      },
      commonMistakes: [
        {
          wrong: 'She is living here since 2020.',
          right: 'She has been living here since 2020.',
          whyEn: 'When duration from the past to now is stated ("since/for"), use Perfect Continuous instead of simple Continuous.',
          whySd: 'جڏهن ماضيءَ کان وٺي هاڻي تائين وقت (since/for) ڏنل هجي ته has/have been استعمال ڪريو.',
        },
      ],
      practice: [
        {
          id: 'ppfc-q1',
          questionEn: 'Choose "since" or "for": "They have been waiting ___ three hours."',
          questionSd: '"since" يا "for" چونڊيو: "They have been waiting ___ three hours."',
          options: ['since', 'for', 'from', 'by'],
          correctIndex: 1,
          explanationEn: '"Three hours" is a duration of time, so use "for".',
          explanationSd: '"Three hours" وقت جي مدت آهي، تنهنڪري "for" لڳندو.',
        },
      ],
    },
    {
      id: 'tense-past-simple',
      title: '5. Past Simple Tense',
      titleSd: 'فعل ماضي سادو (Past Simple)',
      whenAndWhyEn:
        'Use Past Simple for actions that started and finished completely in the past, often with past time markers (yesterday, last week, in 2022).',
      whenAndWhySd:
        'اهڙن ڪمن لاءِ جيڪي ماضيءَ ۾ مڪمل ٿي ويا (جهڙوڪ ڪالهه، گذريل هفتي، اڳ).',
      formulaEn: 'Subject + V2 + Object (Neg/Q: did + V1)',
      formulaDetails: {
        affirmative: 'Subject + V2 + Object',
        negative: 'Subject + did not + V1 + Object',
        interrogative: 'Did + Subject + V1 + Object?',
        negativeInterrogative: 'Did + Subject + not + V1 + Object?',
        whQuestion: 'WH-word + did + Subject + V1 + Object?',
      },
      subjectRules: [
        { subjectGroup: 'All Subjects (I, We, You, They, He, She, It, Singular, Plural)', helpingVerb: 'did (in negative & questions)', verbForm: 'V2 in affirmative; V1 after did', exampleEn: 'Ali wrote a letter yesterday.', exampleSd: 'علي ڪالهه خط لکيو.' },
      ],
      examples: {
        affirmative: { en: 'They went to Hyderabad yesterday.', sd: 'اهي ڪالهه حيدرآباد ويا.' },
        negative: { en: 'They did not go to Hyderabad yesterday.', sd: 'اهي ڪالهه حيدرآباد نه ويا.' },
        interrogative: { en: 'Did they go to Hyderabad yesterday?', sd: 'ڇا اهي ڪالهه حيدرآباد ويا؟' },
        negativeInterrogative: { en: 'Did they not go to Hyderabad yesterday?', sd: 'ڇا اهي ڪالهه حيدرآباد نه ويا؟' },
        whQuestion: { en: 'When did they go to Hyderabad?', sd: 'اهي حيدرآباد ڪڏهن ويا؟' },
      },
      commonMistakes: [
        {
          wrong: 'Did they went to school?',
          right: 'Did they go to school?',
          whyEn: 'Never use V2 after "did". Always use base V1.',
          whySd: '"did" کان پوءِ هميشه V1 ايندي آهي، V2 نه.',
        },
      ],
      practice: [
        {
          id: 'past-s-q1',
          questionEn: 'Convert to negative: "She ate an apple."',
          questionSd: 'ناڪاري جملي ۾ بدليو: "She ate an apple."',
          options: ['She did not ate an apple.', 'She does not eat an apple.', 'She did not eat an apple.', 'She not ate an apple.'],
          correctIndex: 2,
          explanationEn: 'Use "did not" + V1 ("eat").',
          explanationSd: 'ماضي سادي جي ناڪاري جملي ۾ "did not" کان پوءِ V1 ("eat") لڳندو آهي.',
        },
      ],
    },
    {
      id: 'tense-past-continuous',
      title: '6. Past Continuous Tense',
      titleSd: 'فعل ماضي جاري (Past Continuous)',
      whenAndWhyEn:
        'Use Past Continuous for an action that was in progress at a specific time in the past, or as background when another shorter event interrupted it.',
      whenAndWhySd:
        'ماضيءَ ۾ ڪنهن خاص وقت تي جاري رهندڙ ڪم لاءِ (جيئن "علي سائيڪل هلائي رهيو هو") استعمال ٿئي ٿو.',
      formulaEn: 'Subject + was / were + V4 (-ing) + Object',
      formulaDetails: {
        affirmative: 'Subject + was / were + V4 + Object',
        negative: 'Subject + was / were + not + V4 + Object',
        interrogative: 'Was / Were + Subject + V4 + Object?',
        negativeInterrogative: 'Was / Were + Subject + not + V4 + Object?',
        whQuestion: 'WH-word + was / were + Subject + V4 + Object?',
      },
      subjectRules: [
        { subjectGroup: 'I, He, She, It, Singular Names', helpingVerb: 'was', verbForm: 'V4', exampleEn: 'Ali was riding a bicycle.', exampleSd: 'علي سائيڪل هلائي رهيو هو.' },
        { subjectGroup: 'We, You, They, Plural Names', helpingVerb: 'were', verbForm: 'V4', exampleEn: 'We were reading.', exampleSd: 'اسين پڙهي رهيا هئاسين.' },
      ],
      examples: {
        affirmative: { en: 'Ali was riding a bicycle.', sd: 'علي سائيڪل هلائي رهيو هو.' },
        negative: { en: 'Ali was not riding a bicycle.', sd: 'علي سائيڪل نه هلائي رهيو هو.' },
        interrogative: { en: 'Was Ali riding a bicycle?', sd: 'ڇا علي سائيڪل هلائي رهيو هو؟' },
        negativeInterrogative: { en: 'Was Ali not riding a bicycle?', sd: 'ڇا علي سائيڪل نه هلائي رهيو هو؟' },
        whQuestion: { en: 'Where was Ali riding?', sd: 'علي ڪٿي سواري ڪري رهيو هو؟' },
      },
      commonMistakes: [
        {
          wrong: 'They was playing football.',
          right: 'They were playing football.',
          whyEn: 'Plural subjects (We, You, They) require "were", not "was".',
          whySd: 'جمع فاعلن سان "were" لڳندو آهي، "was" نه.',
        },
      ],
      practice: [
        {
          id: 'past-c-q1',
          questionEn: 'Choose the correct form: "While we ___ studying, the bell rang."',
          questionSd: 'صحيح لفظ چونڊيو: "While we ___ studying, the bell rang."',
          options: ['was', 'were', 'are', 'had'],
          correctIndex: 1,
          explanationEn: 'Subject "we" takes "were" in Past Continuous.',
          explanationSd: '"we" سان ماضي جاري ۾ "were" لڳندو آهي.',
        },
      ],
    },
    {
      id: 'tense-past-perfect',
      title: '7. Past Perfect Tense',
      titleSd: 'فعل ماضي مڪمل (Past Perfect)',
      whenAndWhyEn:
        'Use Past Perfect to show that one past action happened BEFORE another past action ("the past of the past").',
      whenAndWhySd:
        'اهو ڏيکارڻ لاءِ ته ماضيءَ ۾ هڪ ڪم ٻئي ڪم کان اڳ مڪمل ٿي چڪو هو.',
      formulaEn: 'Subject + had + V3 + Object',
      formulaDetails: {
        affirmative: 'Subject + had + V3 + Object',
        negative: 'Subject + had not + V3 + Object',
        interrogative: 'Had + Subject + V3 + Object?',
        negativeInterrogative: 'Had + Subject + not + V3 + Object?',
        whQuestion: 'WH-word + had + Subject + V3 + Object?',
      },
      subjectRules: [
        { subjectGroup: 'All Subjects (I, We, You, They, He, She, It, Singular, Plural)', helpingVerb: 'had', verbForm: 'V3', exampleEn: 'They had left before the rain started.', exampleSd: 'برسات شروع ٿيڻ کان اڳ اهي روانا ٿي چڪا هئا.' },
      ],
      examples: {
        affirmative: { en: 'They had left before we arrived.', sd: 'اسان جي پهچڻ کان اڳ اهي روانا ٿي چڪا هئا.' },
        negative: { en: 'They had not left before we arrived.', sd: 'اسان جي پهچڻ کان اڳ اهي روانا نه ٿيا هئا.' },
        interrogative: { en: 'Had they left before we arrived?', sd: 'ڇا اسان جي پهچڻ کان اڳ اهي روانا ٿي چڪا هئا؟' },
        negativeInterrogative: { en: 'Had they not left before we arrived?', sd: 'ڇا اسان جي پهچڻ کان اڳ اهي روانا نه ٿيا هئا؟' },
        whQuestion: { en: 'Why had they left early?', sd: 'اهي سوير ڇو روانا ٿي چڪا هئا؟' },
      },
      commonMistakes: [
        {
          wrong: 'She had wrote the letter.',
          right: 'She had written the letter.',
          whyEn: 'Use V3 ("written") after "had", never V2 ("wrote").',
          whySd: '"had" کان پوءِ هميشه فعل جي ٽئين صورت (V3) استعمال ڪريو.',
        },
      ],
      practice: [
        {
          id: 'past-pf-q1',
          questionEn: 'Fill in: "The train ___ already left when we reached the station."',
          questionSd: 'خال ڀريو: "The train ___ already left when we reached the station."',
          options: ['has', 'was', 'had', 'did'],
          correctIndex: 2,
          explanationEn: 'Earlier of two past events uses Past Perfect: "had left".',
          explanationSd: 'ماضيءَ جي ٻن واقعن مان اڳئين واقعي لاءِ "had" + V3 استعمال ٿئي ٿو.',
        },
      ],
    },
    {
      id: 'tense-past-perfect-continuous',
      title: '8. Past Perfect Continuous Tense',
      titleSd: 'فعل ماضي مڪمل جاري (Past Perfect Continuous)',
      whenAndWhyEn:
        'Use Past Perfect Continuous to show how long an action had been continuing up until another moment in the past.',
      whenAndWhySd:
        'اهو ڏيکارڻ لاءِ ته ماضيءَ ۾ ڪنهن ٻئي واقعي کان اڳ ڪو ڪم ڪيتري وقت کان جاري هو.',
      formulaEn: 'Subject + had been + V4 (-ing) + since/for + time',
      formulaDetails: {
        affirmative: 'Subject + had been + V4 + Object + since/for...',
        negative: 'Subject + had not been + V4 + Object + since/for...',
        interrogative: 'Had + Subject + been + V4 + Object + since/for...?',
        negativeInterrogative: 'Had + Subject + not + been + V4 + ...?',
        whQuestion: 'How long / WH + had + Subject + been + V4...?',
      },
      subjectRules: [
        { subjectGroup: 'All Subjects', helpingVerb: 'had been', verbForm: 'V4', exampleEn: 'She had been reading for an hour before dinner.', exampleSd: 'رات جي ماني کان اڳ هوءَ هڪ ڪلاڪ کان پڙهي رهي هئي.' },
      ],
      examples: {
        affirmative: { en: 'It had been raining for two hours before noon.', sd: 'منجهند کان اڳ ٻن ڪلاڪن تائين برسات پئجي رهي هئي.' },
        negative: { en: 'It had not been raining for two hours.', sd: 'ٻن ڪلاڪن کان برسات نه پئجي رهي هئي.' },
        interrogative: { en: 'Had it been raining for two hours?', sd: 'ڇا ٻن ڪلاڪن کان برسات پئجي رهي هئي؟' },
        negativeInterrogative: { en: 'Had it not been raining for two hours?', sd: 'ڇا ٻن ڪلاڪن کان برسات نه پئجي رهي هئي؟' },
        whQuestion: { en: 'How long had they been waiting?', sd: 'اهي ڪيتري وقت کان انتظار ڪري رهيا هئا؟' },
      },
      commonMistakes: [
        {
          wrong: 'He had been study since morning.',
          right: 'He had been studying since morning.',
          whyEn: 'Always use V4 (-ing) after "had been".',
          whySd: '"had been" کان پوءِ هميشه V4 (-ing) لڳندي آهي.',
        },
      ],
      practice: [
        {
          id: 'past-pfc-q1',
          questionEn: 'Complete: "They had ___ playing for an hour before sunset."',
          questionSd: 'خال ڀريو: "They had ___ playing for an hour before sunset."',
          options: ['be', 'being', 'been', 'were'],
          correctIndex: 2,
          explanationEn: 'Past Perfect Continuous uses "had + been + V4".',
          explanationSd: 'ماضي مڪمل جاري جو ڍانچو "had + been + V4" آهي.',
        },
      ],
    },
    {
      id: 'tense-future-simple',
      title: '9. Future Simple Tense',
      titleSd: 'فعل مستقبل سادو (Future Simple)',
      whenAndWhyEn:
        'Use Future Simple for predictions, promises, spontaneous decisions, and future plans using "will" (or formal "shall" with I/We).',
      whenAndWhySd:
        'اڳڪٿين، واعدن، فوري فيصلن ۽ ايندڙ وقت جي منصوبن لاءِ استعمال ٿئي ٿو.',
      formulaEn: 'Subject + will / shall + V1 + Object',
      formulaDetails: {
        affirmative: 'Subject + will / shall + V1 + Object',
        negative: 'Subject + will / shall + not + V1 + Object',
        interrogative: 'Will / Shall + Subject + V1 + Object?',
        negativeInterrogative: 'Will / Shall + Subject + not + V1 + Object?',
        whQuestion: 'WH-word + will / shall + Subject + V1 + Object?',
      },
      subjectRules: [
        { subjectGroup: 'All Subjects (I, We, You, They, He, She, It, Names)', helpingVerb: 'will (or formal shall with I/We)', verbForm: 'V1 (base form)', exampleEn: 'I will study tomorrow.', exampleSd: 'مان سڀاڻي پڙهندس.' },
      ],
      examples: {
        affirmative: { en: 'Ali will write a letter tomorrow.', sd: 'علي سڀاڻي خط لکندو.' },
        negative: { en: 'Ali will not write a letter tomorrow.', sd: 'علي سڀاڻي خط نه لکندو.' },
        interrogative: { en: 'Will Ali write a letter tomorrow?', sd: 'ڇا علي سڀاڻي خط لکندو؟' },
        negativeInterrogative: { en: 'Will Ali not write a letter tomorrow?', sd: 'ڇا علي سڀاڻي خط نه لکندو؟' },
        whQuestion: { en: 'What will Ali write tomorrow?', sd: 'علي سڀاڻي ڇا لکندو؟' },
      },
      commonMistakes: [
        {
          wrong: 'She will studies tonight.',
          right: 'She will study tonight.',
          whyEn: 'Never add -s after "will". Always use base V1.',
          whySd: '"will" کان پوءِ هميشه V1 لڳندي آهي.',
        },
      ],
      practice: [
        {
          id: 'fut-s-q1',
          questionEn: 'Select the correct future sentence:',
          questionSd: 'مستقبل سادي جو صحيح جملو چونڊيو:',
          options: ['He will goes home.', 'He will go home.', 'He going home.', 'He will went home.'],
          correctIndex: 1,
          explanationEn: '"Will" is always followed by V1 ("go").',
          explanationSd: '"Will" کان پوءِ هميشه V1 ("go") اچي ٿي.',
        },
      ],
    },
    {
      id: 'tense-future-continuous',
      title: '10. Future Continuous Tense',
      titleSd: 'فعل مستقبل جاري (Future Continuous)',
      whenAndWhyEn:
        'Use Future Continuous for an action that will be in progress at a particular moment in the future.',
      whenAndWhySd:
        'مستقبل ۾ ڪنهن مقرر وقت تي جاري رهندڙ ڪم لاءِ استعمال ٿئي ٿو.',
      formulaEn: 'Subject + will be + V4 (-ing) + Object',
      formulaDetails: {
        affirmative: 'Subject + will be + V4 + Object',
        negative: 'Subject + will not be + V4 + Object',
        interrogative: 'Will + Subject + be + V4 + Object?',
        negativeInterrogative: 'Will + Subject + not + be + V4 + Object?',
        whQuestion: 'WH-word + will + Subject + be + V4 + Object?',
      },
      subjectRules: [
        { subjectGroup: 'All Subjects', helpingVerb: 'will be', verbForm: 'V4', exampleEn: 'At 8 PM, we will be studying.', exampleSd: 'رات 8 وڳي اسين پڙهي رهيا هونداسين.' },
      ],
      examples: {
        affirmative: { en: 'She will be reading at 9 PM.', sd: 'رات 9 وڳي هوءَ پڙهي رهي هوندي.' },
        negative: { en: 'She will not be reading at 9 PM.', sd: 'رات 9 وڳي هوءَ نه پڙهي رهي هوندي.' },
        interrogative: { en: 'Will she be reading at 9 PM?', sd: 'ڇا رات 9 وڳي هوءَ پڙهي رهي هوندي؟' },
        negativeInterrogative: { en: 'Will she not be reading at 9 PM?', sd: 'ڇا رات 9 وڳي هوءَ نه پڙهي رهي هوندي؟' },
        whQuestion: { en: 'What will she be doing at 9 PM?', sd: 'رات 9 وڳي هوءَ ڇا ڪري رهي هوندي؟' },
      },
      commonMistakes: [
        {
          wrong: 'They will studying tomorrow morning.',
          right: 'They will be studying tomorrow morning.',
          whyEn: 'Always include "be" between "will" and V4.',
          whySd: '"will" ۽ V4 جي وچ ۾ "be" ضرور لڳايو.',
        },
      ],
      practice: [
        {
          id: 'fut-c-q1',
          questionEn: 'Complete: "This time tomorrow, I will ___ travelling."',
          questionSd: 'خال ڀريو: "This time tomorrow, I will ___ travelling."',
          options: ['being', 'been', 'be', 'am'],
          correctIndex: 2,
          explanationEn: 'Future Continuous requires "will + be + V4".',
          explanationSd: 'مستقبل جاري ۾ "will + be + V4" استعمال ٿئي ٿو.',
        },
      ],
    },
    {
      id: 'tense-future-perfect',
      title: '11. Future Perfect Tense',
      titleSd: 'فعل مستقبل مڪمل (Future Perfect)',
      whenAndWhyEn:
        'Use Future Perfect for an action that will already be completed before a specific deadline or time in the future ("by tomorrow", "by 5 PM").',
      whenAndWhySd:
        'اهڙي ڪم لاءِ جيڪو مستقبل جي ڪنهن مقرر وقت کان اڳ مڪمل ٿي چڪو هوندو.',
      formulaEn: 'Subject + will have + V3 + Object',
      formulaDetails: {
        affirmative: 'Subject + will have + V3 + Object',
        negative: 'Subject + will not have + V3 + Object',
        interrogative: 'Will + Subject + have + V3 + Object?',
        negativeInterrogative: 'Will + Subject + not + have + V3 + Object?',
        whQuestion: 'WH-word + will + Subject + have + V3 + Object?',
      },
      subjectRules: [
        { subjectGroup: 'All Subjects', helpingVerb: 'will have', verbForm: 'V3', exampleEn: 'She will have finished by 5 PM.', exampleSd: 'هوءَ شام 5 وڳي تائين مڪمل ڪري چڪي هوندي.' },
      ],
      examples: {
        affirmative: { en: 'I will have finished the lesson by evening.', sd: 'شام تائين مان سبق مڪمل ڪري چڪو هوندس.' },
        negative: { en: 'I will not have finished the lesson by evening.', sd: 'شام تائين مان سبق مڪمل نه ڪري چڪو هوندس.' },
        interrogative: { en: 'Will you have finished the lesson by evening?', sd: 'ڇا توهان شام تائين سبق مڪمل ڪري چڪا هوندؤ؟' },
        negativeInterrogative: { en: 'Will you not have finished the lesson by evening?', sd: 'ڇا توهان شام تائين سبق مڪمل نه ڪيو هوندو؟' },
        whQuestion: { en: 'By when will you have finished?', sd: 'توهان ڪڏهن تائين مڪمل ڪري چڪا هوندؤ؟' },
      },
      commonMistakes: [
        {
          wrong: 'He will has arrived by noon.',
          right: 'He will have arrived by noon.',
          whyEn: 'Always use "have" (never "has") after "will", even with He/She/It.',
          whySd: '"will" کان پوءِ سڀني فاعلن سان "have" ايندو آهي، "has" نه.',
        },
      ],
      practice: [
        {
          id: 'fut-pf-q1',
          questionEn: 'Choose the correct sentence:',
          questionSd: 'صحيح جملو چونڊيو:',
          options: ['She will has finished by noon.', 'She will have finish by noon.', 'She will have finished by noon.', 'She will had finished by noon.'],
          correctIndex: 2,
          explanationEn: 'Formula is "will + have + V3".',
          explanationSd: 'مستقبل مڪمل جو فارمولو "will + have + V3" آهي.',
        },
      ],
    },
    {
      id: 'tense-future-perfect-continuous',
      title: '12. Future Perfect Continuous Tense',
      titleSd: 'فعل مستقبل مڪمل جاري (Future Perfect Continuous)',
      whenAndWhyEn:
        'Use this tense to emphasize the duration of an ongoing action leading up to a future point ("by next month, I will have been learning for a year").',
      whenAndWhySd:
        'مستقبل جي ڪنهن وقت تائين ڪنهن ڪم جي جاري رهڻ جي مدت ڏيکارڻ لاءِ استعمال ٿئي ٿو.',
      formulaEn: 'Subject + will have been + V4 (-ing) + for + duration',
      formulaDetails: {
        affirmative: 'Subject + will have been + V4 + Object + for...',
        negative: 'Subject + will not have been + V4 + Object + for...',
        interrogative: 'Will + Subject + have been + V4 + Object + for...?',
        negativeInterrogative: 'Will + Subject + not + have been + V4 + ...?',
        whQuestion: 'How long + will + Subject + have been + V4...?',
      },
      subjectRules: [
        { subjectGroup: 'All Subjects', helpingVerb: 'will have been', verbForm: 'V4', exampleEn: 'By June, they will have been living here for five years.', exampleSd: 'جون تائين اهي پنجن سالن کان هتي رهي رهيا هوندا.' },
      ],
      examples: {
        affirmative: { en: 'By Friday, we will have been practicing for two weeks.', sd: 'جمعي تائين اسين ٻن هفتن کان مشق ڪري رهيا هونداسين.' },
        negative: { en: 'We will not have been practicing for two weeks.', sd: 'اسين ٻن هفتن کان مشق نه ڪري رهيا هونداسين.' },
        interrogative: { en: 'Will we have been practicing for two weeks?', sd: 'ڇا اسين ٻن هفتن کان مشق ڪري رهيا هونداسين؟' },
        negativeInterrogative: { en: 'Will we not have been practicing for two weeks?', sd: 'ڇا اسين ٻن هفتن کان مشق نه ڪري رهيا هونداسين؟' },
        whQuestion: { en: 'How long will you have been studying by June?', sd: 'جون تائين توهان ڪيتري وقت کان پڙهي رهيا هوندؤ؟' },
      },
      commonMistakes: [
        {
          wrong: 'I will have being working for three hours.',
          right: 'I will have been working for three hours.',
          whyEn: 'Use "been" (V3), not "being" (V4), after "have".',
          whySd: '"have" کان پوءِ هميشه "been" لڳندي آهي، "being" نه.',
        },
      ],
      practice: [
        {
          id: 'fut-pfc-q1',
          questionEn: 'Complete: "By 6 PM, Ali ___ have been reading for three hours."',
          questionSd: 'خال ڀريو: "By 6 PM, Ali ___ have been reading for three hours."',
          options: ['is', 'will', 'was', 'has'],
          correctIndex: 1,
          explanationEn: 'Future Perfect Continuous uses "will have been + V4".',
          explanationSd: 'مستقبل مڪمل جاري ۾ "will have been + V4" استعمال ٿيندو آهي.',
        },
      ],
    },
  ],
};
