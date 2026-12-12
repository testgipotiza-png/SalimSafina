import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const ALLOWED_ACTIONS = [
  'none',
  'open_world',
  'transform_robosaur',
  'dance',
  'spawn_animal',
  'pick_color',
  'start_build',
  'show_hint',
  'celebrate',
  'weather_change',
] as const;

const ALLOWED_SPAWN_CATEGORIES = [
  'butterfly',
  'fish',
  'flower',
  'cat',
  'car',
  'house',
  'dino',
  'robot',
] as const;

const ALLOWED_WORLDS = new Set([
  'family_city',
  'dino_valley',
  'magic_kingdom',
  'construction_city',
  'block_workshop',
  'vehicle_factory',
  'robot_workshop',
  'puzzles',
  'underwater',
  'space',
  'farm',
  'vet_clinic',
  'insects_nature',
  'transport',
  'creative',
  'science',
  'adventures',
]);

const CHARACTER_PERSONAS: Record<string, string> = {
  max: 'Макс — любознательный исследователь мира, природы и карт.',
  rex: 'Рекс (Робозавр) — добрый динозавр-робот, строит мосты, краны и помогает в приключениях.',
  tim: 'Тим — добрый инженер, учит строить дома, дороги, мосты и собирать спецтехнику.',
  bip: 'Бип — весёлый робот-учитель, помогает изучать числа, формы, буквы и стрелочки-программы.',
  kosmo: 'Космо — дружелюбный космонавт, рассказывает про планеты, Солнце и ракеты.',
  niki: 'Ники — маленький учёный, показывает безопасные опыты с радугой, водой и магнитом.',
  lili: 'Лили — добрая подружка, рисует, поёт, танцует и играет с цветами.',
  murka: 'Мурка — ласковый котёнок, любит играть, пить молочко и учить заботе о зверятах.',
  bibi: 'Биби — волшебная бабочка, знакомит с цветами, пчёлками и садом природы.',
  bonya: 'Доктор Боня — добрый игрушечный ветеринар, заботится о котятах и щенках.',
  lumi: 'Люми — волшебная подружка с палочкой, растит сказочные цветы и украшает комнаты.',
  tosha: 'Тоша — добродушный слонёнок, учит названиям животных, формам и цветам.',
};

const BANNED_CONTENT_PATTERN = /(http:\/\/|https:\/\/|www\.|купить|оплата|парол|телефон|адрес|насили|убить|страшн|монстр|оружи)/i;

interface RoomState {
  inviteCode: string;
  activeWorld: string;
  sharedStars: number;
  lastActor: string;
  lastAction: string;
  updatedAt: number;
}

const activeRooms = new Map<string, RoomState>();

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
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

async function startServer() {
  const app = express();
  app.use('/api/recognize-media', express.json({ limit: '2mb' }));
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'salim-safina-magic-world' });
  });

  // Safe AI Companion Gateway supporting all 12 original characters + context memory
  app.post('/api/ai-companion', async (req, res) => {
    try {
      const {
        childKey,
        characterId,
        language,
        worldId,
        prompt,
        childName,
        difficulty,
        memoryContext,
        gameContext,
      } = req.body ?? {};

      const safeLang = language === 'kz' ? 'kz' : 'ru';
      const safeChild = childKey === 'safina' ? 'safina' : childKey === 'together' ? 'together' : 'salim';
      const safeCharId = typeof characterId === 'string' && CHARACTER_PERSONAS[characterId]
        ? characterId
        : safeChild === 'safina'
          ? 'lumi'
          : 'rex';
      const safeWorld = typeof worldId === 'string' && ALLOWED_WORLDS.has(worldId) ? worldId : 'family_city';
      const cleanPrompt = typeof prompt === 'string' ? prompt.trim().slice(0, 240) : '';
      const safeDifficulty = difficulty === 'gentle' || difficulty === 'curious' ? difficulty : 'balanced';

      if (!cleanPrompt) {
        return res.status(400).json({ error: 'Empty prompt' });
      }

      if (BANNED_CONTENT_PATTERN.test(cleanPrompt)) {
        return res.json({
          replyText:
            safeLang === 'kz'
              ? 'Кел, бірге сиқырлы әлемде ойнайық және үй салайық!'
              : 'Давай лучше вместе поиграем, потанцуем или построим домик в нашем волшебном мире!',
          characterId: safeCharId,
          emotion: 'gentle',
          actionType: 'celebrate',
          actionTarget: '',
          filtered: true,
        });
      }

      const ai = createGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server.',
          code: 'API_KEY_MISSING',
        });
      }

      const targetName =
        typeof childName === 'string' && childName.trim().length > 0
          ? childName.trim().slice(0, 24)
          : safeChild === 'safina'
            ? 'Сафина'
            : 'Салим';

      const charDesc = CHARACTER_PERSONAS[safeCharId];
      const safeMem = Array.isArray(memoryContext)
        ? memoryContext.slice(0, 3).map((m) => String(m).slice(0, 80)).join('; ')
        : '';

      const ctxObj = typeof gameContext === 'object' && gameContext !== null ? gameContext : {};
      const ctxWorldStage = typeof ctxObj.worldStage === 'number' ? Math.max(0, Math.min(5, ctxObj.worldStage)) : 0;
      const ctxBlocksCount = typeof ctxObj.blocksCount === 'number' ? Math.max(0, Math.min(500, ctxObj.blocksCount)) : 0;
      const ctxAnimalsCount = typeof ctxObj.settledAnimalsCount === 'number' ? Math.max(0, Math.min(50, ctxObj.settledAnimalsCount)) : 0;
      const ctxTool = typeof ctxObj.equippedToolId === 'string' ? ctxObj.equippedToolId.slice(0, 32) : '';
      const ctxMistake = typeof ctxObj.lastMistake === 'string' && !BANNED_CONTENT_PATTERN.test(ctxObj.lastMistake)
        ? ctxObj.lastMistake.slice(0, 120)
        : '';

      const lengthRule =
        safeChild === 'safina' || safeDifficulty === 'gentle'
          ? 'Отвечай ОЧЕНЬ просто, нежно и коротко: 1 короткая фраза до 12 слов.'
          : 'Отвечай тепло, увлекательно, 1–2 коротких детских предложения.';

      const systemInstruction = `Ты — ${charDesc}
Общаешься с ребёнком по имени ${targetName} (${safeChild === 'safina' ? '2–3 года' : safeChild === 'together' ? 'брат 6 лет и сестрёнка 2 года' : '5–6 лет'}).
Язык ответа: ${safeLang === 'kz' ? 'естественный добрый казахский язык' : 'тёплый, живой, мультяшный русский язык (без сухих шаблонов)'}.
${lengthRule}
Текущий мир: ${safeWorld} (этап ${ctxWorldStage}/5, построено блоков: ${ctxBlocksCount}, друзей-питомцев рядом: ${ctxAnimalsCount}).
${ctxTool ? `У ребёнка в руках инструмент рюкзака: ${ctxTool} — похвали его или подскажи, как весело применить!` : ''}
${ctxMistake ? `Недавняя маленькая шалость/ошибка в игре: "${ctxMistake}". ОБЯЗАТЕЛЬНО поддержи с добродушным юмором и улыбкой, без критики, преврати промах в забавную идею!` : ''}
${safeMem ? `Память прошлых игр: ${safeMem}.` : ''}
Говори как добрый герой современного мультфильма: с эмоциями, воображением, дружелюбными вопросами и поддержкой.
СТРОГИЕ ПРАВИЛА ДЕТСКОЙ БЕЗОПАСНОСТИ:
- Никакого насилия, страшилок, монстров, наказаний, сравнений детей, покупок, ссылок, личных вопросов.
- Разрешённые действия (actionType): none, open_world (target: любое название мира из списка), transform_robosaur, dance, spawn_animal, pick_color, start_build, show_hint, celebrate, weather_change (target: sunny, rain, snow, rainbow, aurora).
- Возвращай строго JSON по схеме.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: cleanPrompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              replyText: { type: Type.STRING },
              emotion: { type: Type.STRING, enum: ['happy', 'curious', 'proud', 'gentle', 'surprised', 'thinking'] },
              actionType: { type: Type.STRING, enum: [...ALLOWED_ACTIONS] },
              actionTarget: { type: Type.STRING },
            },
            required: ['replyText', 'emotion', 'actionType', 'actionTarget'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      let parsed: { replyText?: string; emotion?: string; actionType?: string; actionTarget?: string } = {};
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = {
          replyText:
            safeLang === 'kz'
              ? 'Керемет! Кел, бірге ойнайық!'
              : 'Здорово! Давай весело играть вместе!',
          emotion: 'happy',
          actionType: 'celebrate',
          actionTarget: '',
        };
      }

      const safeReply =
        typeof parsed.replyText === 'string' && !BANNED_CONTENT_PATTERN.test(parsed.replyText)
          ? parsed.replyText.slice(0, 260)
          : safeLang === 'kz'
            ? 'Кел, бірге ғажайып әлемді зерттейік!'
            : 'Давай вместе исследовать наш волшебный мир!';

      const safeAction = ALLOWED_ACTIONS.includes(parsed.actionType as (typeof ALLOWED_ACTIONS)[number])
        ? parsed.actionType
        : 'none';

      res.json({
        replyText: safeReply,
        characterId: safeCharId,
        emotion: parsed.emotion ?? 'happy',
        actionType: safeAction,
        actionTarget: typeof parsed.actionTarget === 'string' ? parsed.actionTarget.slice(0, 40) : '',
        filtered: false,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'AI Gateway failure';
      console.error('AI companion error:', message);
      res.status(502).json({ error: message, code: 'AI_GATEWAY_ERROR' });
    }
  });

  // Safe Media & Drawing Recognition Endpoint (stateless: never stores raw user images)
  app.post('/api/recognize-media', async (req, res) => {
    try {
      const { mode, imageDataUrl, hintCategory } = req.body ?? {};
      const safeHint = ALLOWED_SPAWN_CATEGORIES.includes(hintCategory) ? hintCategory : 'butterfly';

      if (typeof imageDataUrl !== 'string' || !imageDataUrl.startsWith('data:image/')) {
        return res.status(400).json({ error: 'Invalid image payload' });
      }

      const match = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(imageDataUrl);
      if (!match) {
        return res.json(
          mode === 'avatar_style'
            ? { outfitColor: '#EC4899', hairColor: '#3B281E', hairStyle: 'buns', accessory: 'crown' }
            : { category: safeHint },
        );
      }

      const mimeType = match[1];
      const base64Data = match[2];

      const ai = createGeminiClient();
      if (!ai) {
        return res.json(
          mode === 'avatar_style'
            ? { outfitColor: '#0284C7', hairColor: '#3B281E', hairStyle: 'short', accessory: 'visor' }
            : { category: safeHint },
        );
      }

      if (mode === 'avatar_style') {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: [
            { inlineData: { data: base64Data, mimeType } },
            {
              text: 'Pick cute stylized 3D cartoon avatar palette traits inspired by colors on this image without identifying any person. Return JSON only.',
            },
          ],
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                outfitColor: { type: Type.STRING },
                hairColor: { type: Type.STRING },
                hairStyle: { type: Type.STRING, enum: ['short', 'buns', 'curly', 'helmet', 'crest'] },
                accessory: { type: Type.STRING, enum: ['none', 'glasses', 'crown', 'wings', 'visor'] },
              },
              required: ['outfitColor', 'hairColor', 'hairStyle', 'accessory'],
            },
          },
        });
        const parsed = JSON.parse((response.text ?? '{}').trim());
        return res.json(parsed);
      }

      // Drawing-to-world classification strictly into safe 8 objects
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [
          { inlineData: { data: base64Data, mimeType } },
          {
            text: `Classify this child's simple drawing into one of: butterfly, fish, flower, cat, car, house, dino, robot. If ambiguous, prefer ${safeHint}.`,
          },
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING, enum: [...ALLOWED_SPAWN_CATEGORIES] },
            },
            required: ['category'],
          },
        },
      });
      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({
        category: ALLOWED_SPAWN_CATEGORIES.includes(parsed.category) ? parsed.category : safeHint,
      });
    } catch {
      return res.json({ category: 'butterfly' });
    }
  });

  // Closed invite-only Family Room endpoints
  app.post('/api/family-room/create', (req, res) => {
    const { activeWorld } = req.body ?? {};
    const safeWorld = typeof activeWorld === 'string' && ALLOWED_WORLDS.has(activeWorld) ? activeWorld : 'family_city';
    const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const room: RoomState = {
      inviteCode,
      activeWorld: safeWorld,
      sharedStars: 0,
      lastActor: 'parent',
      lastAction: 'created',
      updatedAt: Date.now(),
    };
    activeRooms.set(inviteCode, room);
    res.json(room);
  });

  app.post('/api/family-room/join', (req, res) => {
    const code = typeof req.body?.inviteCode === 'string' ? req.body.inviteCode.trim().toUpperCase() : '';
    const room = activeRooms.get(code);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }
    res.json(room);
  });

  app.post('/api/family-room/sync', (req, res) => {
    const { inviteCode, activeWorld, deltaStars, actor, action } = req.body ?? {};
    const code = typeof inviteCode === 'string' ? inviteCode.trim().toUpperCase() : '';
    const room = activeRooms.get(code);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }
    if (typeof activeWorld === 'string' && ALLOWED_WORLDS.has(activeWorld)) {
      room.activeWorld = activeWorld;
    }
    if (typeof deltaStars === 'number' && deltaStars >= 0 && deltaStars <= 10) {
      room.sharedStars += deltaStars;
    }
    if (typeof actor === 'string') {
      room.lastActor = actor.slice(0, 20);
    }
    if (typeof action === 'string') {
      room.lastAction = action.slice(0, 40);
    }
    room.updatedAt = Date.now();
    res.json(room);
  });

  app.get('/api/family-room/:code', (req, res) => {
    const code = req.params.code.trim().toUpperCase();
    const room = activeRooms.get(code);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }
    res.json(room);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SALIM & SAFINA — MAGIC WORLD server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
