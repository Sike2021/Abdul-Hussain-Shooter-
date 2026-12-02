import { GrammarModule } from '../types/grammar';
import { MODULE_1_TENSES } from './moduleTenses';
import { MODULES_2_TO_6 } from './curriculumModulesPartA';

export const MODULES_7_TO_12: GrammarModule[] = [
  {
    id: 'mod-7-sentences',
    number: 7,
    title: 'Sentence Structures',
    titleSd: 'جملن جي بناوت (Sentence Structures)',
    subtitleEn: 'Understand S/V/O/C/A, sentence types, simple/compound/complex sentences, clauses, question tags, and There is/are.',
    subtitleSd: 'جملي جا حصا، قسم، سادا/مرڪب/پيچيده جملا، سواليه پڇاڙيون ۽ There is/are سکو.',
    units: [
      {
        id: 'sent-core',
        title: 'Elements, Types, Clauses, Tags & There is / There are',
        titleSd: 'جملي جا جزا، جملي جا قسم ۽ خاص بناوتون',
        whenAndWhyEn:
          'English sentences follow Subject + Verb + (Object / Complement / Adverbial). Sentences can be Simple (1 independent clause), Compound (joined by FANBOYS: for, and, nor, but, or, yet, so), or Complex (independent + dependent clause with because, although, when, if).',
        whenAndWhySd:
          'انگريزي جملي جي بنيادي ترتيب فاعل + فعل + مفعول هوندي آهي. جملا سادا، مرڪب ۽ پيچيده ٿيندا آهن.',
        formulaEn: 'S + V + O / C / A · Question Tag: Positive statement, negative tag? (Ali is here, isn’t he?)',
        examples: [
          { en: 'Affirmative: She reads books. | Negative: She does not read books. | Imperative: Read carefully! | Exclamatory: How clear this lesson is!', sd: 'هاڪاري، ناڪاري، حڪميه ۽ تعجبي جملا.' },
          { en: 'Compound: I studied hard, and I passed. | Complex: Because I studied hard, I passed.', sd: 'مرڪب (and سان) ۽ پيچيده (because سان) جملا.' },
          { en: 'Question Tags: You are ready, aren’t you? | She doesn’t play, does she?', sd: 'هاڪاري جملي جي پڇاڙي منفي، ۽ منفي جملي جي پڇاڙي هاڪاري هوندي آهي.' },
          { en: 'There is a book on the desk. / There are twelve tenses in English.', sd: 'ميز تي هڪ ڪتاب آهي. / انگريزيءَ ۾ ٻارهن زمان آهن.' },
        ],
        commonMistakes: [
          { wrong: 'There is many books on the table.', right: 'There are many books on the table.', whyEn: 'Agree "is/are" with the noun that follows ("many books" → plural → "are").', whySd: 'جمع اسم "many books" سان "There are" لڳندو آهي.' },
        ],
        practice: [
          {
            id: 'sent-q1',
            questionEn: 'Choose the right question tag: "Ali plays cricket, ___?"',
            questionSd: 'صحيح سواليه پڇاڙي چونڊيو: "Ali plays cricket, ___?"',
            options: ['isn’t he', 'doesn’t he', 'does he', 'didn’t he'],
            correctIndex: 1,
            explanationEn: 'Present Simple positive with "plays" takes negative Present Simple tag "doesn’t he".',
            explanationSd: 'حال سادي جي هاڪاري جملي لاءِ "doesn’t he" لڳندي.',
          },
        ],
      },
    ],
  },
  {
    id: 'mod-8-conditionals',
    number: 8,
    title: 'Conditional Sentences',
    titleSd: 'شرطيه جملا (Conditionals)',
    subtitleEn: 'Real and unreal conditions: Zero, First, Second, Third, and Mixed conditionals.',
    subtitleSd: 'حقيقي ۽ خيالي شرطن جا سڀ پنج قسم انگريزي ۽ سنڌيءَ ۾ سکو.',
    units: [
      {
        id: 'cond-all',
        title: 'Zero, First, Second, Third & Mixed Conditionals',
        titleSd: 'سڀ شرطيه جملا (Zero کان Mixed تائين)',
        whenAndWhyEn:
          'Zero = always true facts. First = real likely future. Second = unreal/imaginary present or future. Third = unreal past regrets. Mixed = past condition affecting present result (or vice versa).',
        whenAndWhySd:
          'Zero هميشه سچين حقيقتن، First ممڪن مستقبل، Second هاڻوڪي خيالي شرط، Third ماضيءَ جي ناٿيل شرط، ۽ Mixed مختلف وقتن جي شرط لاءِ ايندو آهي.',
        formulaEn: '0: If+V1, V1 | 1st: If+V1, will+V1 | 2nd: If+V2, would+V1 | 3rd: If+had+V3, would have+V3',
        examples: [
          { en: 'Zero (Fact): If you heat ice, it melts.', sd: 'جيڪڏهن توهان برف گرم ڪريو ته اها ڳري وڃي ٿي.' },
          { en: 'First (Real Future): If it rains, we will stay home.', sd: 'جيڪڏهن برسات پوندي ته اسين گهر رهنداسين.' },
          { en: 'Second (Unreal Present): If I were rich, I would build a school.', sd: 'جيڪڏهن مان شاهوڪار هجان ها ته اسڪول ٺاهيان ها.' },
          { en: 'Third (Unreal Past): If she had studied, she would have passed.', sd: 'جيڪڏهن هوءَ پڙهي ها ته پاس ٿي وڃي ها.' },
          { en: 'Mixed: If I had slept earlier last night, I would feel fresh now.', sd: 'جيڪڏهن مان رات سوير سمهي پوان ها ته هاڻي تازو توانو محسوس ڪريان ها.' },
        ],
        commonMistakes: [
          { wrong: 'If it will rain, I will stay home.', right: 'If it rains, I will stay home.', whyEn: 'Do not use "will" in the "if" clause of First Conditional.', whySd: 'First Conditional جي "if" واري حصي ۾ "will" نه لڳايو.' },
        ],
        practice: [
          {
            id: 'cond-q1',
            questionEn: 'Complete the Second Conditional: "If I ___ a bird, I would fly."',
            questionSd: 'ٻيو شرطيه جملو پورو ڪريو: "If I ___ a bird, I would fly."',
            options: ['am', 'was', 'were', 'will be'],
            correctIndex: 2,
            explanationEn: 'In formal Second Conditional, "were" is standard for all subjects ("If I were").',
            explanationSd: 'ٻئي شرطيه جملي ۾ سڀني فاعلن سان "were" معياري آهي.',
          },
        ],
      },
    ],
  },
  {
    id: 'mod-9-parts-of-speech',
    number: 9,
    title: 'Parts of Speech (All 8)',
    titleSd: 'لفظن جا اٺ قسم (Parts of Speech)',
    subtitleEn: 'Noun, Pronoun, Verb, Adjective, Adverb, Preposition, Conjunction, and Interjection with identification tips.',
    subtitleSd: 'اسم، ضمير، فعل، صفت، ظرف، حرف جر، حرف عطف ۽ ندا جا لفظ سڃاڻڻ سکو.',
    units: [
      {
        id: 'pos-eight',
        title: 'All Eight Parts of Speech',
        titleSd: 'ڪلام جا سڀ اٺ حصا',
        whenAndWhyEn:
          'Every English word acts as one of eight parts of speech depending on how it works inside the sentence. Remember: the same word can change part of speech by context ("fast runner" = adjective vs "runs fast" = adverb).',
        whenAndWhySd:
          'انگريزيءَ ۾ هر لفظ جملي ۾ پنهنجي ڪم موجب اٺن قسمن مان هڪ هوندو آهي. هڪ ئي لفظ جڳهه موجب پنهنجو قسم بدلائي سگهي ٿو.',
        formulaEn: 'Noun · Pronoun · Verb · Adjective · Adverb · Preposition · Conjunction · Interjection',
        examples: [
          { en: 'Noun (اسم): Ali, book, honesty | Pronoun (ضمير): he, she, they, it', sd: 'اسم نالو آهي ۽ ضمير اسم جي جاءِ تي اچي ٿو.' },
          { en: 'Verb (فعل): write, is, can | Adjective (صفت): happy, tall, red', sd: 'فعل ڪم يا حالت ٻڌائي ٿو ۽ صفت اسم جي خوبي بيان ڪري ٿي.' },
          { en: 'Adverb (ظرف): quickly, yesterday, very | Preposition (حرف جر): in, on, at, by', sd: 'ظرف فعل/صفت جي وضاحت ڪري ٿو ۽ حرف جر رشتو ڏيکاري ٿو.' },
          { en: 'Conjunction (حرف عطف): and, but, because | Interjection (ندائيه): Wow! Alas! Oh!', sd: 'حرف عطف جملن کي ملائي ٿو ۽ ندائيه اوچتو جذبو ظاهر ڪري ٿو.' },
        ],
        commonMistakes: [
          { wrong: 'He runs very quick.', right: 'He runs very quickly.', whyEn: 'Use an adverb ("quickly") to describe how someone runs.', whySd: 'فعل (runs) جي وصف لاءِ ظرف "quickly" لڳايو، صفت نه.' },
        ],
        practice: [
          {
            id: 'pos-q1',
            questionEn: 'What part of speech is "quickly" in "She answered quickly"?',
            questionSd: '"She answered quickly" ۾ "quickly" ڇا آهي؟',
            options: ['Adjective', 'Noun', 'Adverb', 'Preposition'],
            correctIndex: 2,
            explanationEn: '"Quickly" describes how she answered (the verb), so it is an adverb.',
            explanationSd: '"quickly" ٻڌائي ٿو ته جواب ڪيئن ڏنو ويو، تنهنڪري اهو ظرف (Adverb) آهي.',
          },
        ],
      },
    ],
  },
  {
    id: 'mod-10-articles-preps',
    number: 10,
    title: 'Articles, Determiners & Prepositions',
    titleSd: 'آرٽيڪل، متعين ڪندڙ لفظ ۽ حرف جر',
    subtitleEn: 'A/An/The/Zero, quantifiers & demonstratives (some, any, few, little, this/those), and core prepositions.',
    subtitleSd: 'a/an/the، مقدار ۽ اشاري وارا لفظ، ۽ ضروري حرف جرن جو صحيح فرق سکو.',
    units: [
      {
        id: 'art-det-prep',
        title: 'Articles, Determiners & Prepositions Mastery',
        titleSd: 'آرٽيڪل، ڊيٽرمينرس ۽ پريپوزيشنس',
        whenAndWhyEn:
          'Articles depend on sound (a university, an hour) and specificity (the). Determiners show quantity or pointing (countable: many/few/a few; uncountable: much/little/a little). Prepositions express time, place, direction, and duration.',
        whenAndWhySd:
          'a/an آواز موجب لڳندا آهن (a university, an hour). ڳڻپ جوڳن اسمن سان many/few ۽ اڻڳڻپ اسمن سان much/little استعمال ٿيندا آهن.',
        formulaEn: 'a/an (non-specific singular) · the (specific) · in (month/inside) · on (day/surface) · at (exact time/point)',
        examples: [
          { en: 'Articles: a book, an apple, an honest man, the sun, zero article in "I like music."', sd: 'عام جمع يا اڻڳڻپ اسمن اڳيان "the" ناهي لڳندو.' },
          { en: 'Determiners: some (positive) vs any (neg/Q) | few (almost none) vs a few (some) | little vs a little | each/every/either/neither | this/that/these/those', sd: 'few/little منفي معنيٰ (نه برابر) ۽ a few/a little مثبت معنيٰ (ٿورو) ڏين ٿا.' },
          { en: 'Prepositions: in 2026, on Monday, at 7 PM, by Ali, with a pen, from home, for two hours, to school, into the room, under the tree, over the bridge, between two, among many, since morning, until 5 PM, during class.', sd: 'between ٻن لاءِ ۽ among گھڻن لاءِ، since شروعاتي وقت ۽ for مدت لاءِ استعمال ٿيندو آهي.' },
        ],
        commonMistakes: [
          { wrong: 'He is an university student.', right: 'He is a university student.', whyEn: '"University" starts with a "yoo" consonant sound, so use "a".', whySd: '"university" جو آواز "ي" جهڙو آهي، تنهنڪري "a" لڳندو.' },
        ],
        practice: [
          {
            id: 'adp-q1',
            questionEn: 'Choose the right preposition: "She divided the sweets ___ the three children."',
            questionSd: 'صحيح حرف جر چونڊيو: "She divided the sweets ___ the three children."',
            options: ['between', 'among', 'since', 'into'],
            correctIndex: 1,
            explanationEn: 'Use "among" for more than two people or things.',
            explanationSd: 'ٻن کان وڌيڪ لاءِ "among" استعمال ٿئي ٿو.',
          },
        ],
      },
    ],
  },
  {
    id: 'mod-11-essential',
    number: 11,
    title: 'Other Essential Grammar',
    titleSd: 'ٻيو ضروري انگريزي گرامر',
    subtitleEn: 'Degrees of comparison, punctuation, capitalization, commonly confused words, conjunctions, everyday expressions, and sentence correction.',
    subtitleSd: 'مقابلي جا درجا، اوقاف، وڏا اکر، منجهائيندڙ لفظ، عام غلطيون ۽ روزمره جملا.',
    units: [
      {
        id: 'ess-all',
        title: 'Comparison, Punctuation, Confused Words & Common Errors',
        titleSd: 'درجا، رموز اوقاف، منجهائيندڙ لفظ ۽ جملي جي سڌاري',
        whenAndWhyEn:
          'Comparison has 3 degrees: Positive (tall), Comparative (taller than / more careful than), Superlative (the tallest / the most careful). Always capitalize "I", sentence starts, days, months, and proper nouns. Watch confused pairs like their/there/they’re, its/it’s, and lose/loose.',
        whenAndWhySd:
          'صفت جا ٽي درجا هوندا آهن: سادو، تقابلي (than سان) ۽ اعليٰ (the سان). هميشه "I"، نالن، ڏينهن ۽ مهينن جو پهريون اکر وڏو لکو.',
        formulaEn: 'Positive (fast) → Comparative (faster than) → Superlative (the fastest)',
        examples: [
          { en: 'Degrees: good → better → best | beautiful → more beautiful → most beautiful', sd: 'سٺو → وڌيڪ سٺو → سڀ کان سٺو.' },
          { en: 'Confused words: Their (ownership) vs There (place) vs They’re (they are) | Its (ownership) vs It’s (it is).', sd: 'هڪجهڙي آواز وارن لفظن جو فرق معنيٰ ۽ هجي مان سڃاڻو.' },
          { en: 'Everyday expressions: Excuse me · Could you repeat that? · Thank you very much · I agree with you.', sd: 'روزمره جا مهذب انگريزي جملا.' },
        ],
        commonMistakes: [
          { wrong: 'He is more taller than Ali.', right: 'He is taller than Ali.', whyEn: 'Never use "more" together with "-er" (double comparative).', whySd: 'ٻٽي تقابلي صورت ("more taller") لکڻ غلط آهي.' },
        ],
        practice: [
          {
            id: 'ess-q1',
            questionEn: 'Fix the sentence: "Me and Ali went to market."',
            questionSd: 'صحيح جملو چونڊيو:',
            options: ['Me and Ali went to market.', 'Ali and I went to the market.', 'Ali and me went to market.', 'I and Ali goes to market.'],
            correctIndex: 1,
            explanationEn: 'Use subject pronoun "I" (not object "me") and put the other person first politely.',
            explanationSd: 'فاعل جي جاءِ تي "me" بدران "I" استعمال ڪريو.',
          },
        ],
      },
    ],
  },
  {
    id: 'mod-12-be-have-do',
    number: 12,
    title: 'To Be, To Have, To Do & Special Structures',
    titleSd: 'To Be، To Have، To Do، مصدر ۽ خاص ڍانچا',
    subtitleEn: 'Each verb family taught separately, plus Infinitives, Gerunds, Going to, Used to / Be used to / Get used to, Make/Let/Help, and Causatives.',
    subtitleSd: 'هر خاندان الڳ الڳ: To Be، To Have، To Do، مصدر/اسم فعل ۽ خاص عملي ڍانچا.',
    units: [
      {
        id: 'm12-to-be',
        title: '12A. The "To Be" Family (Am, Is, Are, Was, Were, Be, Being, Been)',
        titleSd: '12A. "To Be" خاندان جو الڳ مطالعو',
        whenAndWhyEn:
          '"To Be" expresses: (1) Identity ("I am a student"), (2) State/Condition ("She is tired"), (3) Location ("They are at school"), (4) Linking verb, (5) Continuous tenses (+ V4), (6) Passive voice (+ V3), and (7) Infinitive ("to be honest").',
        whenAndWhySd:
          '"To Be" سڃاڻپ، حالت، جڳهه، جاري زمان، پيسو وائس ۽ مصدر جي ڍانچن ۾ ڪم اچي ٿو.',
        formulaEn: 'Identity/State/Location: S + be + Noun/Adj/Place | Continuous: S + be + V4 | Passive: S + be + V3',
        examples: [
          { en: 'Identity: Ali is a teacher. | State: We are ready. | Location: The keys are on the desk.', sd: 'سڃاڻپ، حالت ۽ جڳهه جا مثال.' },
          { en: 'Continuous: He was riding. | Passive: A letter is written. | Infinitive: She wants to be a doctor.', sd: 'جاري زمان، پيسو وائس ۽ مصدر جا مثال.' },
        ],
        commonMistakes: [
          { wrong: 'He very happy today.', right: 'He is very happy today.', whyEn: 'English requires a "be" verb even when Sindhi ends with "آهي" implied.', whySd: 'انگريزيءَ ۾ "is/am/are" ڇڏڻ غلط آهي.' },
        ],
        practice: [
          {
            id: 'm12-be-q1',
            questionEn: 'In "The book is on the table", "is" expresses:',
            questionSd: '"The book is on the table" ۾ "is" ڇا ظاهر ڪري ٿو؟',
            options: ['Location', 'Passive voice', 'Continuous tense', 'Possession'],
            correctIndex: 0,
            explanationEn: '"On the table" tells where the book is (location).',
            explanationSd: '"on the table" ڪتاب جي جڳهه ٻڌائي ٿو.',
          },
        ],
      },
      {
        id: 'm12-to-have',
        title: '12B. The "To Have" Family (Have, Has, Had, Having)',
        titleSd: '12B. "To Have" خاندان جو الڳ مطالعو',
        whenAndWhyEn:
          '"To Have" expresses: (1) Possession ("She has a pen"), (2) Perfect tenses ("have/has/had + V3"), (3) Obligation ("have to / has to / had to + V1"), and (4) Experiences ("have lunch", "having fun").',
        whenAndWhySd:
          '"To Have" ملڪيت، مڪمل زمان، ضرورت/مجبوري (have to) ۽ عام اظهارن لاءِ ڪم ايندو آهي.',
        formulaEn: 'Possession: S + have/has/had + Noun | Perfect: S + have/has/had + V3 | Obligation: S + have/has/had to + V1',
        examples: [
          { en: 'Possession: I have a dictionary. | Perfect: They had left.', sd: 'ملڪيت ۽ ماضي مڪمل جا مثال.' },
          { en: 'Obligation: He has to study tonight. | Experience: We are having dinner.', sd: 'فرض ۽ تجربي جا مثال.' },
        ],
        commonMistakes: [
          { wrong: 'I am having a brother.', right: 'I have a brother.', whyEn: 'Do not use continuous "having" for permanent possession/family.', whySd: 'ملڪيت يا رشتن لاءِ "am having" بدران سادو "have" لکو.' },
        ],
        practice: [
          {
            id: 'm12-have-q1',
            questionEn: 'Which sentence expresses obligation?',
            questionSd: 'ڪهڙو جملو فرض يا مجبوري ڏيکاري ٿو؟',
            options: ['She has a red bag.', 'She has finished work.', 'She has to wear a uniform.', 'She is having tea.'],
            correctIndex: 2,
            explanationEn: '"Has to + V1" expresses obligation or necessity.',
            explanationSd: '"has to + V1" ضرورت يا مجبوري ظاهر ڪري ٿو.',
          },
        ],
      },
      {
        id: 'm12-to-do',
        title: '12C. The "To Do" Family (Do, Does, Did, Done, Doing)',
        titleSd: '12C. "To Do" خاندان جو الڳ مطالعو',
        whenAndWhyEn:
          '"To Do" works as: (1) Main action verb ("I do my homework", "She did well"), (2) Question helper ("Do you agree?"), (3) Negative helper ("He did not come"), (4) Emphasis ("I DO want to learn!"), and (5) Participles ("done", "doing").',
        whenAndWhySd:
          '"To Do" اصلي فعل (ڪرڻ)، سوال ٺاهڻ، ناڪاري ٺاهڻ، جملي تي زور ڏيڻ (I do like it) ۽ V3/V4 طور ڪم ايندو آهي.',
        formulaEn: 'Main: S + do/does/did + work | Emphasis: S + do/does/did + V1 | Q/Neg: Do/Does/Did + S + (not) + V1',
        examples: [
          { en: 'Main verb: She does her homework. | Question: Did you do the test? (first "did" = helper, second "do" = main verb!)', sd: '"Did you do..." ۾ پهريون did مددگار ۽ ٻيو do اصل فعل آهي.' },
          { en: 'Emphasis: I do appreciate your help!', sd: 'مان واقعی توهان جي مدد جي قدر ڪريان ٿو!' },
        ],
        commonMistakes: [
          { wrong: 'She did not her work.', right: 'She did not do her work.', whyEn: 'When "did" is the negative helper, you still need main verb "do".', whySd: '"did not" کان پوءِ اصلي فعل "do" لڳائڻ لازمي آهي.' },
        ],
        practice: [
          {
            id: 'm12-do-q1',
            questionEn: 'Complete: "He ___ not ___ his homework yesterday."',
            questionSd: 'خال ڀريو: "He ___ not ___ his homework yesterday."',
            options: ['did / did', 'did / do', 'does / did', 'was / do'],
            correctIndex: 1,
            explanationEn: 'Use helping "did" + base main verb "do".',
            explanationSd: 'مددگار فعل "did" کان پوءِ اصلي فعل جي پهرين صورت "do" ايندي.',
          },
        ],
      },
      {
        id: 'm12-inf-gerund-other',
        title: '12D. Infinitives, Gerunds & Other Key Structures',
        titleSd: '12D. مصدر (Infinitive)، اسم فعل (Gerund) ۽ خاص ڍانچا',
        whenAndWhyEn:
          'Infinitive = to + V1 ("I want to learn") or bare infinitive after let/make/modals ("Let him go"). Gerund = V4 acting as a noun ("Reading is useful", and always after prepositions: "good at speaking"). Other vital structures include going to, used to vs be used to vs get used to, be supposed to, had better, would rather, make/let/help, and causatives ("have/get something done").',
        whenAndWhySd:
          'To + V1 کي Infinitive ۽ V4 جڏهن اسم طور ڪم اچي ته Gerund چئبو آهي (حرف جر کان پوءِ هميشه V4 لڳندي آهي). ان سان گڏ going to، used to، be used to، make/let/help ۽ causative ڍانچا سکو.',
        formulaEn: 'want/decide + to+V1 · enjoy/avoid/prep + V4 · make/let + obj + V1 · have/get + obj + V3',
        examples: [
          { en: 'Infinitive vs Gerund: I decided to study. | I enjoy reading. | She is good at writing.', sd: 'حرف جر (at, in, of, for) کان پوءِ هميشه V4 ايندي آهي.' },
          { en: 'Going to: We are going to revise Unit 5. | Used to vs Be/Get used to: He used to wake late, but now he is used to waking early (and is getting used to it).', sd: 'used to + V1 ماضيءَ جي عادت، جڏهن ته be/get used to + V4 عادي ٿيڻ ڏيکاري ٿو.' },
          { en: 'Make / Let / Help: The teacher let us practice. | This game makes grammar feel easy.', sd: 'make ۽ let کان پوءِ مفعول + بنا to جي V1 لڳندي آهي.' },
          { en: 'Causative: I had my car repaired. / She got her essay checked.', sd: 'ڪنهن ٻئي کان ڪم ڪرائڻ لاءِ have/get + object + V3 استعمال ٿيندو آهي.' },
        ],
        commonMistakes: [
          { wrong: 'She is interested in to learn English.', right: 'She is interested in learning English.', whyEn: 'After prepositions like "in", always use a gerund (V4), not "to + V1".', whySd: 'حرف جر "in" کان پوءِ "to learn" غلط آهي، "learning" لڳايو.' },
        ],
        practice: [
          {
            id: 'm12-igo-q1',
            questionEn: 'Choose the correct form after a preposition: "Ali is good at ___ stories."',
            questionSd: 'حرف جر کان پوءِ صحيح صورت چونڊيو: "Ali is good at ___ stories."',
            options: ['write', 'to write', 'writing', 'wrote'],
            correctIndex: 2,
            explanationEn: 'Prepositions ("at") are always followed by a gerund (V4: "writing").',
            explanationSd: '"at" حرف جر آهي، تنهنڪري ان کان پوءِ V4 ("writing") لڳندو.',
          },
        ],
      },
    ],
  },
];

export const ALL_GRAMMAR_MODULES: GrammarModule[] = [
  MODULE_1_TENSES,
  ...MODULES_2_TO_6,
  ...MODULES_7_TO_12,
];
