import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const GEMINI_MODEL = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function handleApiError(res: Response, err: unknown) {
  const message =
    err instanceof Error ? err.message : 'Unexpected server error while contacting Gemini API.';
  const statusMatch = message.match(/\b(400|401|403|404|429|500|503)\b/);
  const status = statusMatch ? Number(statusMatch[1]) : 500;
  res.status(status >= 400 && status < 600 ? status : 500).json({
    error: message,
    code:
      status === 403 || status === 401
        ? 'PERMISSION_DENIED'
        : status === 429
          ? 'RESOURCE_EXHAUSTED'
          : 'UPSTREAM_ERROR',
  });
}

interface TutorChatBody {
  message?: string;
  history?: Array<{ role: 'user' | 'tutor'; text: string }>;
  context?: {
    weakTopics?: string[];
    savedWords?: string[];
    recentMistakes?: string[];
    learnedSentencesCount?: number;
  };
}

interface TutorGenerateBody {
  mode?: 'quiz' | 'sentences' | 'revision';
  topicHint?: string;
  savedWords?: Array<{ word: string; sd: string; pos?: string }>;
  mistakes?: Array<{ topic: string; prompt: string; correctAnswer: string }>;
  weakTopics?: string[];
  learnedSentences?: Array<{ en: string; sd: string }>;
}

interface TutorWordBody {
  word?: string;
  sentence?: string;
  lang?: 'en' | 'sd';
}

interface TutorTranslateBody {
  text?: string;
  direction?: 'auto' | 'en-to-sd' | 'sd-to-en';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const ai = getAiClient();
    res.json({
      ok: true,
      aiConfigured: Boolean(ai),
      model: GEMINI_MODEL,
    });
  });

  app.post('/api/tutor/chat', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured in server secrets.',
        code: 'MISSING_KEY',
      });
      return;
    }

    const body = (req.body || {}) as TutorChatBody;
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message || message.length > 1500) {
      res.status(400).json({ error: 'Please provide a question between 1 and 1500 characters.' });
      return;
    }

    const historyLines = Array.isArray(body.history)
      ? body.history
          .slice(-6)
          .map((h) => `${h.role === 'user' ? 'Student' : 'Tutor'}: ${String(h.text).slice(0, 300)}`)
          .join('\n')
      : '';

    const ctxWords = body.context?.savedWords?.slice(0, 12).join(', ') || 'None yet';
    const ctxWeak = body.context?.weakTopics?.slice(0, 6).join(', ') || 'None yet';
    const ctxMistakes = body.context?.recentMistakes?.slice(0, 4).join(' | ') || 'None yet';
    const learnedCount = Number(body.context?.learnedSentencesCount || 0);

    const prompt = [
      historyLines ? `Recent conversation:\n${historyLines}` : '',
      `Student offline memory -> Saved words: ${ctxWords}; Saved online sentences: ${learnedCount}; Weak topics: ${ctxWeak}; Recent mistakes: ${ctxMistakes}`,
      `Student asks Signify: ${message}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction:
            'You are Signify, a warm, intelligent bilingual English and Arabic-script Sindhi tutor chatbot built into a student grammar app. Always explain BOTH "how" and "why" grammar or word meanings work in clear English AND natural Arabic-script Sindhi (سنڌي). Remember the conversation context and student saved words. Extract key vocabulary with concise Arabic-script Sindhi glosses, 2-4 clean bilingual example sentences (level 1-7), and 1 quick multiple-choice practice question so everything silently saves into the student offline memory.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              replyEn: {
                type: Type.STRING,
                description: 'Clear English reply explaining how and why.',
              },
              replySd: {
                type: Type.STRING,
                description: 'Natural Arabic-script Sindhi explanation.',
              },
              extractedWords: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING },
                    sd: { type: Type.STRING, description: 'Concise Arabic-script Sindhi meaning.' },
                    pos: { type: Type.STRING, description: 'Part of speech, e.g. Verb, Noun, Adjective.' },
                    exampleEn: { type: Type.STRING },
                    exampleSd: { type: Type.STRING },
                  },
                  required: ['word', 'sd', 'pos', 'exampleEn', 'exampleSd'],
                },
              },
              extractedSentences: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    en: { type: Type.STRING },
                    sd: { type: Type.STRING },
                    topic: { type: Type.STRING },
                    level: { type: Type.INTEGER },
                  },
                  required: ['en', 'sd', 'topic', 'level'],
                },
              },
              extractedQuizzes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    topic: { type: Type.STRING },
                    questionEn: { type: Type.STRING },
                    questionSd: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanationEn: { type: Type.STRING },
                    explanationSd: { type: Type.STRING },
                  },
                  required: [
                    'topic',
                    'questionEn',
                    'questionSd',
                    'options',
                    'correctIndex',
                    'explanationEn',
                    'explanationSd',
                  ],
                },
              },
            },
            required: [
              'replyEn',
              'replySd',
              'extractedWords',
              'extractedSentences',
              'extractedQuizzes',
            ],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/tutor/generate', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured in server secrets.',
        code: 'MISSING_KEY',
      });
      return;
    }

    const body = (req.body || {}) as TutorGenerateBody;
    const mode = body.mode === 'sentences' || body.mode === 'revision' ? body.mode : 'quiz';
    const topicHint = typeof body.topicHint === 'string' ? body.topicHint.trim().slice(0, 200) : '';
    const savedWordsText = (body.savedWords || [])
      .slice(0, 20)
      .map((w) => `${w.word} (${w.sd})`)
      .join(', ');
    const mistakesText = (body.mistakes || [])
      .slice(0, 8)
      .map((m) => `[${m.topic}] "${m.prompt}" -> correct: "${m.correctAnswer}"`)
      .join('\n');
    const weakTopicsText = (body.weakTopics || []).slice(0, 8).join(', ');
    const learnedSentencesText = (body.learnedSentences || [])
      .slice(0, 6)
      .map((s) => s.en)
      .join(' | ');

    const prompt = [
      `Requested mode: ${mode}`,
      topicHint ? `Focus topic requested: ${topicHint}` : '',
      `Student saved words: ${savedWordsText || 'Everyday school vocabulary'}`,
      `Student weak topics: ${weakTopicsText || 'General Tenses & Translation'}`,
      `Recent mistakes to fix:\n${mistakesText || 'None recorded yet — use intermediate school grammar'}`,
      learnedSentencesText ? `Previously learned sentences: ${learnedSentencesText}` : '',
      mode === 'quiz'
        ? 'Generate 4 tailored multiple-choice grammar/translation questions targeting these exact words and mistakes, plus 4 fresh bilingual sentences using them and 4 useful vocabulary words.'
        : mode === 'sentences'
          ? 'Generate 6 fresh bilingual English and Arabic-script Sindhi sentences actively reusing the student saved words and addressing their weak topics, plus 2 quick check quizzes and 4 related words.'
          : 'Create a focused revision pack: summarize what the student needs to review in English & Sindhi, 4 corrective example sentences, 3 check questions, and 4 key vocabulary words.',
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction:
            'You create personalized bilingual English + Arabic-script Sindhi study packs directly from a student learning history. All Sindhi strings must be clean Arabic-script Sindhi. Ensure MCQ options always have 4 items and correctIndex is 0..3.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summaryEn: { type: Type.STRING },
              summarySd: { type: Type.STRING },
              words: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING },
                    sd: { type: Type.STRING },
                    pos: { type: Type.STRING },
                    exampleEn: { type: Type.STRING },
                    exampleSd: { type: Type.STRING },
                  },
                  required: ['word', 'sd', 'pos', 'exampleEn', 'exampleSd'],
                },
              },
              sentences: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    en: { type: Type.STRING },
                    sd: { type: Type.STRING },
                    topic: { type: Type.STRING },
                    level: { type: Type.INTEGER },
                  },
                  required: ['en', 'sd', 'topic', 'level'],
                },
              },
              quizzes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    topic: { type: Type.STRING },
                    questionEn: { type: Type.STRING },
                    questionSd: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanationEn: { type: Type.STRING },
                    explanationSd: { type: Type.STRING },
                  },
                  required: [
                    'topic',
                    'questionEn',
                    'questionSd',
                    'options',
                    'correctIndex',
                    'explanationEn',
                    'explanationSd',
                  ],
                },
              },
            },
            required: ['summaryEn', 'summarySd', 'words', 'sentences', 'quizzes'],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/tutor/word', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured in server secrets.',
        code: 'MISSING_KEY',
      });
      return;
    }

    const body = (req.body || {}) as TutorWordBody;
    const word = typeof body.word === 'string' ? body.word.trim().slice(0, 80) : '';
    const sentence = typeof body.sentence === 'string' ? body.sentence.trim().slice(0, 350) : '';
    const lang = body.lang === 'sd' ? 'sd' : 'en';

    if (!word) {
      res.status(400).json({ error: 'Word is required.' });
      return;
    }

    const prompt = `Analyze the ${lang === 'sd' ? 'Sindhi' : 'English'} word "${word}"${
      sentence ? ` inside the sentence: "${sentence}"` : ''
    }. Provide exact contextual Arabic-script Sindhi meaning (and English equivalent if input is Sindhi), part of speech, simple learner explanation, grammar tip, alternatives, and 2 bilingual example sentences.`;

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction:
            'You are an English-Sindhi dictionary & grammar specialist. Provide accurate Arabic-script Sindhi glosses and simple student-friendly grammar notes.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              sd: { type: Type.STRING },
              englishEquivalent: { type: Type.STRING },
              pos: { type: Type.STRING },
              englishExplanation: { type: Type.STRING },
              grammarNotes: { type: Type.STRING },
              sindhiAlternatives: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              examples: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    en: { type: Type.STRING },
                    sd: { type: Type.STRING },
                  },
                  required: ['en', 'sd'],
                },
              },
            },
            required: [
              'word',
              'sd',
              'englishEquivalent',
              'pos',
              'englishExplanation',
              'grammarNotes',
              'sindhiAlternatives',
              'examples',
            ],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/tutor/translate', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured in server secrets.',
        code: 'MISSING_KEY',
      });
      return;
    }

    const body = (req.body || {}) as TutorTranslateBody;
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    if (!text || text.length > 2000) {
      res.status(400).json({ error: 'Please enter 1 to 2000 characters to translate.' });
      return;
    }

    const hasSindhi = /[\u0600-\u06FF]/.test(text);
    const direction =
      body.direction === 'en-to-sd' || body.direction === 'sd-to-en'
        ? body.direction
        : hasSindhi
          ? 'sd-to-en'
          : 'en-to-sd';

    const prompt = `Translate this text (${
      direction === 'sd-to-en' ? 'Arabic-script Sindhi -> English' : 'English -> Arabic-script Sindhi'
    }) and provide sentence-by-sentence AND word-by-word contextual meanings. For every sentence and every word, explain in simple English AND simple Arabic-script Sindhi HOW and WHY that meaning applies according to this exact sentence context.\n\nText:\n${text}`;

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction:
            'You are Signify Contextual Translator for English and Arabic-script Sindhi learners. Break input text into sentences. For each sentence, provide its accurate translation, topic, difficulty level (1-7), bilingual How & Why explanation (how grammar/word-order works and why this meaning fits), and a complete word-by-word breakdown where each word gives its contextual meaning, part of speech, and a concise English + Sindhi reason explaining why that word means that in this sentence.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedLang: { type: Type.STRING, description: 'Must be "en" or "sd".' },
              fullTranslation: { type: Type.STRING },
              overallHowAndWhyEn: { type: Type.STRING },
              overallHowAndWhySd: { type: Type.STRING },
              sentences: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: { type: Type.STRING },
                    translation: { type: Type.STRING },
                    topic: { type: Type.STRING },
                    level: { type: Type.INTEGER },
                    howAndWhyEn: { type: Type.STRING },
                    howAndWhySd: { type: Type.STRING },
                    wordBreakdown: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          word: { type: Type.STRING },
                          meaning: { type: Type.STRING },
                          pos: { type: Type.STRING },
                          whyInSentenceEn: { type: Type.STRING },
                          whyInSentenceSd: { type: Type.STRING },
                        },
                        required: [
                          'word',
                          'meaning',
                          'pos',
                          'whyInSentenceEn',
                          'whyInSentenceSd',
                        ],
                      },
                    },
                  },
                  required: [
                    'original',
                    'translation',
                    'topic',
                    'level',
                    'howAndWhyEn',
                    'howAndWhySd',
                    'wordBreakdown',
                  ],
                },
              },
            },
            required: [
              'detectedLang',
              'fullTranslation',
              'overallHowAndWhyEn',
              'overallHowAndWhySd',
              'sentences',
            ],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const rawLang = typeof parsed.detectedLang === 'string' ? parsed.detectedLang.toLowerCase() : '';
      const normalizedLang =
        rawLang === 'sd' || rawLang.includes('sindhi') || direction === 'sd-to-en' ? 'sd' : 'en';
      res.json({
        ...parsed,
        detectedLang: normalizedLang,
      });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  let servedViaVite = false;
  if (process.env.NODE_ENV !== 'production') {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
      servedViaVite = true;
    } catch {
      servedViaVite = false;
    }
  }

  if (!servedViaVite) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sike's Grammar server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
