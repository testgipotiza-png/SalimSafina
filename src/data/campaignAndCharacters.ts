import {
  ChildKey,
  ChildProfile,
  Language,
  VehicleChassisType,
  WorldId,
} from '../types/game';

export interface CharacterDefinition {
  id: string;
  owner: 'salim' | 'safina' | 'both';
  nameRu: string;
  nameKz: string;
  roleRu: string;
  roleKz: string;
  personalityRu: string;
  colorHex: string;
  accentHex: string;
  homeWorld: WorldId;
  voicePitch: number;
  voiceRate: number;
  offlineRepliesRu: string[];
  offlineRepliesKz: string[];
}

export const ORIGINAL_CHARACTERS: CharacterDefinition[] = [
  // Salim's 6 Original Friends
  {
    id: 'max',
    owner: 'salim',
    nameRu: 'Макс',
    nameKz: 'Макс',
    roleRu: 'Исследователь',
    roleKz: 'Зерттеуші',
    personalityRu: 'Любознательный путешественник, изучает страны, природу и карты.',
    colorHex: '#0284C7',
    accentHex: '#FACC15',
    homeWorld: 'family_city',
    voicePitch: 1.05,
    voiceRate: 0.96,
    offlineRepliesRu: [
      'Отличная идея для экспедиции! Давай откроем карту и проверим соседний остров.',
      'Я взял компас и бинокль — слышишь, как шумит ветер приключений? Вперёд!',
      'Секрет исследователя: за каждым холмом прячется новая звёздочка!',
      'Посмотри вокруг — фонтан на площади сверкает, словно волшебный маяк!',
      'Если переключить камеру сверху, весь город видно как на настоящей карте!',
    ],
    offlineRepliesKz: [
      'Керемет саяхат идеясы! Картаны ашып, жаңа жерлерді зерттейік!',
      'Мен компас пен дүрбі алдым — алға, жаңа ашылымдарға!',
      'Зерттеуші құпиясы: әр төбенің артында сиқырлы жұлдызша жасырынуы мүмкін!',
      'Қарашы, алаңдағы субұрқақ нағыз сиқырлы шамшырақ сияқты жарқырайды!',
      'Жоғарыдан камераны қоссақ, бүкіл қала карта сияқты көрінеді!',
    ],
  },
  {
    id: 'rex',
    owner: 'salim',
    nameRu: 'Рекс',
    nameKz: 'Рекс',
    roleRu: 'Динозавр-робот',
    roleKz: 'Динозавр-робот',
    personalityRu: 'Верный друг-трансформер, любит строить краны, мосты и исследовать динозавров.',
    colorHex: '#10B981',
    accentHex: '#2563EB',
    homeWorld: 'dino_valley',
    voicePitch: 0.92,
    voiceRate: 0.94,
    offlineRepliesRu: [
      'Ррр-бип! Отличная идея! Сначала построим крепкую основу, а потом включим трансформацию!',
      'Мои датчики показывают, что ты стал настоящим мастером! Проверим мост?',
      'В Долине динозавров вулкан дымит тёплым паром, а в гнезде прячутся расписные яйца!',
      'Хочешь увидеть мой супер-прыжок или весёлый танец динозавра? Жми кнопку!',
      'Маленький секрет: даже самый большой динозавр любит добрых друзей и улыбки!',
    ],
    offlineRepliesKz: [
      'Ррр-бип! Керемет! Алдымен берік негіз салайық, сосын түрленуді қосамыз!',
      'Менің датчиктерім сенің нағыз шебер болғаныңды көрсетіп тұр!',
      'Динозаврлар алқабында жанартау жылы бу шығарады, ал ұяда жұмыртқалар жатыр!',
      'Менің көңілді динозавр биімді көргің келе ме? Батырманы бас!',
      'Кішкентай құпия: ең үлкен динозавр да мейірімді достарды жақсы көреді!',
    ],
  },
  {
    id: 'tim',
    owner: 'salim',
    nameRu: 'Тим',
    nameKz: 'Тим',
    roleRu: 'Инженер',
    roleKz: 'Инженер',
    personalityRu: 'Учит строить дома, дороги, мосты, башенные краны и собирать спецтехнику.',
    colorHex: '#F97316',
    accentHex: '#1E293B',
    homeWorld: 'construction_city',
    voicePitch: 1.0,
    voiceRate: 0.95,
    offlineRepliesRu: [
      'Каска надета! Чтобы мост держался крепко, поставь две опоры по краям.',
      'Пойдём на Завод машин — соберём экскаватор с большим ковшом!',
      'Настоящий инженер сначала рисует чертёж в голове, а потом ставит кубики!',
      'В Строительном городе можно проложить дорогу прямо до парка и аэропорта!',
      'Знаешь фокус? Если нажать на домик в 3D-мире, он весело подпрыгнет как пружинка!',
    ],
    offlineRepliesKz: [
      'Каска киілді! Көпір берік болу үшін екі жағына тірек қояйық.',
      'Көлік зауытына барып, үлкен шөміші бар экскаватор жинайық!',
      'Нағыз инженер алдымен ойланып, сосын әдемі ғимарат салады!',
      'Құрылыс қаласында саябаққа дейін жаңа жол салуға болады!',
      'Қызық сыр: 3D-әлемдегі үйді түртсең, ол серіппедей секіреді!',
    ],
  },
  {
    id: 'bip',
    owner: 'salim',
    nameRu: 'Бип',
    nameKz: 'Бип',
    roleRu: 'Робот-учитель',
    roleKz: 'Робот-мұғалім',
    personalityRu: 'Весёлый робот, помогает изучать числа, формы, логику и программирование стрелками.',
    colorHex: '#6366F1',
    accentHex: '#38BDF8',
    homeWorld: 'puzzles',
    voicePitch: 1.24,
    voiceRate: 1.0,
    offlineRepliesRu: [
      'Бип-буп! Посчитаем вместе: один, два, три! Какая фигура следующая?',
      'Отлично! Попробуй составить программу из стрелочек для моего друга-робота.',
      'Ой, моя антенна поймала сигнал новой головоломки! Заглянем в Пазлы?',
      'Если задача кажется хитрой, не спеши — мы решим её шаг за шагом вместе!',
      'Бип-ура! Каждое новое слово на двух языках зажигает золотую звёздочку!',
    ],
    offlineRepliesKz: [
      'Бип-буп! Бірге санайық: бір, екі, үш! Келесі қандай пішін?',
      'Тамаша! Робот досымызға бағдаршақтардан бағдарлама құрайық.',
      'Ой, антеннам жаңа жұмбақ сигналын ұстады! Пазлдарға барамыз ба?',
      'Есеп қиын көрінсе, асықпа — екеуміз бірге шешеміз!',
      'Бип-алақай! Екі тілдегі әр жаңа сөз алтын жұлдызша жағады!',
    ],
  },
  {
    id: 'kosmo',
    owner: 'salim',
    nameRu: 'Космо',
    nameKz: 'Космо',
    roleRu: 'Космонавт',
    roleKz: 'Ғарышкер',
    personalityRu: 'Изучает планеты, ракеты, Солнечную систему и далёкие звёзды.',
    colorHex: '#3B82F6',
    accentHex: '#F8FAFC',
    homeWorld: 'space',
    voicePitch: 1.02,
    voiceRate: 0.94,
    offlineRepliesRu: [
      'Связь с орбитой установлена! Посмотри на кольца Сатурна и запусти ракету!',
      'На Луне прыгать так легко и весело — попробуем?',
      'Секрет космонавта: звёзды подмигивают тем, кто мечтает о больших открытиях!',
      'Наш шлем отражает далёкие планеты, словно зеркальце. Полетели дальше!',
      'Три, два, один — пуск! Наша дружба летит быстрее самой быстрой ракеты!',
    ],
    offlineRepliesKz: [
      'Орбитамен байланыс орнатылды! Сатурн сақиналарын қара және зымыранды ұшыр!',
      'Айда секіру сондай жеңіл әрі қызық — байқап көрейік пе?',
      'Ғарышкер сыры: жұлдыздар үлкен арманшыл балаларға жымыңдайды!',
      'Дулығамызда алыс ғаламшарлар көрінеді. Алға ұшайық!',
      'Үш, екі, бір — ұштық! Достығымыз зымыраннан да жылдам!',
    ],
  },
  {
    id: 'niki',
    owner: 'salim',
    nameRu: 'Ники',
    nameKz: 'Ники',
    roleRu: 'Маленький учёный',
    roleKz: 'Кішкентай ғалым',
    personalityRu: 'Показывает безопасные опыты со светом, водой, магнитами и шестерёнками.',
    colorHex: '#0EA5E9',
    accentHex: '#A855F7',
    homeWorld: 'science',
    voicePitch: 1.12,
    voiceRate: 0.96,
    offlineRepliesRu: [
      'Ого, какой интересный эксперимент! Посмотрим, как призма делает настоящую радугу!',
      'Магнит притягивает только металлические детали — давай проверим!',
      'Мои очки учёного подсказывают: если смешать жёлтую и синюю краску, получится зелёная!',
      'А ты знаешь, почему мыльные пузыри переливаются всеми цветами? Это свет играет внутри!',
      'В Научной комнате каждый вопрос превращается в удивительное чудо!',
    ],
    offlineRepliesKz: [
      'Ой, қандай қызық тәжірибе! Призманың нағыз кемпірқосақ жасайтынын көрейік!',
      'Магнит тек металл бөлшектерді тартады — тексеріп көрейік!',
      'Ғалым көзілдірігім айтады: сары мен көк бояуды араластырсаң, жасыл шығады!',
      'Сабын көпіршігі неге кемпірқосақтай жарқырайтынын білесің бе? Ол — жарық ойыны!',
      'Ғылым бөлмесінде әрбір сұрақ таңғажайып ғажайыпқа айналады!',
    ],
  },

  // Safina's 6 Original Friends
  {
    id: 'lili',
    owner: 'safina',
    nameRu: 'Лили',
    nameKz: 'Лили',
    roleRu: 'Подружка',
    roleKz: 'Құрбы',
    personalityRu: 'Добрая подружка, танцует, поёт, рисует и помогает изучать цвета.',
    colorHex: '#EC4899',
    accentHex: '#FDE047',
    homeWorld: 'creative',
    voicePitch: 1.25,
    voiceRate: 0.9,
    offlineRepliesRu: [
      'Ура! Какой красивый цвет! Давай нарисуем бабочку и оживим её в саду!',
      'Давай потанцуем вместе — раз, два, три, покружились!',
      'Я надела звёздные заколки специально для нашей весёлой игры!',
      'Знаешь, твой рисунок сразу засиял в 3D — словно ожила сказка!',
      'Споём звонкую песенку для цветочков и солнечных зайчиков!',
    ],
    offlineRepliesKz: [
      'Алақай! Қандай әдемі түс! Көбелек салып, бақта тірілтейік!',
      'Бірге билейік — бір, екі, үш, айналып биле!',
      'Көңілді ойын үшін жұлдызды қыстырғышымды тағып алдым!',
      'Суретің 3D-әлемде ертегідей жарқырап кетті!',
      'Гүлдер мен күн сәулесіне әдемі ән салып берейік!',
    ],
  },
  {
    id: 'murka',
    owner: 'safina',
    nameRu: 'Мурка',
    nameKz: 'Мурка',
    roleRu: 'Котёнок',
    roleKz: 'Мысық',
    personalityRu: 'Ласковый котёнок, учит кормить, гладить, купать и играть с животными.',
    colorHex: '#FB923C',
    accentHex: '#FFF7ED',
    homeWorld: 'farm',
    voicePitch: 1.32,
    voiceRate: 0.88,
    offlineRepliesRu: [
      'Мяу-мяу! Спасибо за вкусное угощение и доброту!',
      'Погладь меня и послушай мою мягкую песенку: мур-мур-мур!',
      'Мои усики пошевелились — я учуяла рядом пушистых друзей на ферме!',
      'Прыг-скок по мягкой травке! Давай поиграем с цветным клубочком!',
      'Когда ты улыбаешься, у меня даже хвостик танцует от радости, мур!',
    ],
    offlineRepliesKz: [
      'Мияу-мияу! Дәмді тағам мен мейірімің үшін рахмет!',
      'Мені сипап, жұмсақ әнімді тыңдашы: пыр-пыр-пыр!',
      'Мұртым жыбырлап кетті — фермадағы достарымды іздейік!',
      'Жұмсақ шөпте секіріп ойнайық! Түрлі-түсті шумақпен ойнайық!',
      'Сен күлімдегенде құйрығым қуаныштан билейді, пыр!',
    ],
  },
  {
    id: 'bibi',
    owner: 'safina',
    nameRu: 'Биби',
    nameKz: 'Биби',
    roleRu: 'Бабочка',
    roleKz: 'Көбелек',
    personalityRu: 'Знакомит с цветами, пчёлками, божьими коровками и живым садом.',
    colorHex: '#A855F7',
    accentHex: '#F472B6',
    homeWorld: 'insects_nature',
    voicePitch: 1.3,
    voiceRate: 0.9,
    offlineRepliesRu: [
      'Пр-р-ривет! Посмотри через лупу: на цветке сидит добрая божья коровка!',
      'Соберём яркие цветочки в нашем саду — красный, жёлтый и розовый!',
      'Мои крылышки шепчут: сегодня в саду распустятся самые красивые бутоны!',
      'Маленький секрет сада: каждая гусеничка мечтает летать, как бабочка!',
      'Фр-р-р! Покружимся над цветочным лугом и соберём звёздную пыльцу!',
    ],
    offlineRepliesKz: [
      'Сәлем! Ұлғайтқыш әйнекпен қара: гүлде мейірімді қанқызы отыр!',
      'Бағымызда түрлі-түсті гүлдер өсірейік — қызыл, сары және қызғылт!',
      'Қанаттарым сыбырлайды: бүгін бақта ең әдемі гүлдер ашылады!',
      'Бақтың құпиясы: әр жұлдызқұрт көбелек болып ұшуды армандайды!',
      'Гүлді шалғын үстінде айналып, жұлдызшалар жинайық!',
    ],
  },
  {
    id: 'bonya',
    owner: 'safina',
    nameRu: 'Доктор Боня',
    nameKz: 'Дәрігер Боня',
    roleRu: 'Добрый доктор зверят',
    roleKz: 'Мейірімді дәрігер',
    personalityRu: 'Проводит добрые игровые осмотры котят, щенков и плюшевых питомцев.',
    colorHex: '#14B8A6',
    accentHex: '#F8FAFC',
    homeWorld: 'vet_clinic',
    voicePitch: 1.15,
    voiceRate: 0.9,
    offlineRepliesRu: [
      'Здравствуй, помощница! Послушаем котёнка игрушечным стетоскопом и дадим водичку.',
      'Какая ты заботливая! Щенок уже улыбается и машет хвостиком!',
      'Мой главный секрет доктора: тёплое объятие и ласковое слово лечат быстрее всего!',
      'Проверим плюшевого мишку — у него точно отличное настроение сегодня!',
      'С тобой в клинике все зверята здоровы, бодры и веселы!',
    ],
    offlineRepliesKz: [
      'Сәлем, көмекшім! Мысықты ойыншық стетоскоппен тыңдап, су берейік.',
      'Сен сондай қамқорсың! Күшік күлімдеп, құйрығын бұлғап тұр!',
      'Басты дәрігерлік сырым: жылы құшақ пен мейірімді сөз бәрінен тез емдейді!',
      'Жұмсақ аюды тексерейік — бүгін көңіл-күйі тамаша екен!',
      'Сенімен бірге клиникадағы барлық жануарлар көңілді!',
    ],
  },
  {
    id: 'lumi',
    owner: 'safina',
    nameRu: 'Люми',
    nameKz: 'Люми',
    roleRu: 'Волшебная подружка',
    roleKz: 'Сиқырлы құрбы',
    personalityRu: 'Помогает украшать комнаты, растить волшебные цветы и запускать мыльные пузыри.',
    colorHex: '#F472B6',
    accentHex: '#FBBF24',
    homeWorld: 'magic_kingdom',
    voicePitch: 1.28,
    voiceRate: 0.9,
    offlineRepliesRu: [
      'Сияй, моя волшебная палочка! Появились радужные пузыри и звёздочки!',
      'Какая чудесная картина! Давай сохраним её в Волшебную книгу!',
      'Тише, прислушайся — на сказочной поляне зазвенели хрустальные колокольчики!',
      'Если в небе загорелась радуга, значит, у нас сегодня самый добрый день!',
      'Взмахнём палочкой вместе и устроим маленький праздник звёздочек!',
    ],
    offlineRepliesKz: [
      'Жарқыра, сиқырлы таяқшам! Кемпірқосақ көпіршіктері мен жұлдыздар пайда болды!',
      'Қандай керемет сурет! Оны Сиқырлы кітапқа сақтайық!',
      'Тыңдашы — ертегі алаңында мөлдір қоңыраулар сыңғырлап тұр!',
      'Аспанда кемпірқосақ жанса, бүгін ең мейірімді күн деген сөз!',
      'Таяқшаны бірге сермеп, кішкентай жұлдыздар мерекесін жасайық!',
    ],
  },
  {
    id: 'tosha',
    owner: 'safina',
    nameRu: 'Тоша',
    nameKz: 'Тоша',
    roleRu: 'Слонёнок',
    roleKz: 'Піл баласы',
    personalityRu: 'Добродушный слонёнок, учит названиям животных, формам и большим/маленьким предметам.',
    colorHex: '#60A5FA',
    accentHex: '#E0F2FE',
    homeWorld: 'family_city',
    voicePitch: 0.98,
    voiceRate: 0.88,
    offlineRepliesRu: [
      'Ту-туу! Я слонёнок Тоша! Найдём самый большой красный шарик?',
      'Молодец! Ты правильно выбрала форму и цвет!',
      'Мои большие ушки слышат, как весело смеются друзья на площади!',
      'Я умею пускать добрый фонтанчик из хобота — смотри, брызги сверкают как блёстки!',
      'Большой шарик — для Тоши, маленький цветочек — для Сафины!',
    ],
    offlineRepliesKz: [
      'Ту-туу! Мен Тоша піл баласымын! Ең үлкен қызыл шарды табайық па?',
      'Жарайсың! Пішін мен түсті дұрыс таңдадың!',
      'Үлкен құлақтарым достардың алаңдағы көңілді күлкісін естиді!',
      'Тұмсығымнан көңілді субұрқақ шаша аламын — қарашы, қандай әдемі!',
      'Үлкен шар — Тошаға, кішкентай гүл — Сафинаға!',
    ],
  },
];

// 12-Chapter Story Campaign ("ТАЙНА ВОЛШЕБНОЙ ВСЕЛЕННОЙ")
export interface MissionStepDefinition {
  id: string;
  actionKey: 'visit_world' | 'build_object' | 'assemble_vehicle' | 'care_pet' | 'interact_entity' | 'draw_or_magic' | 'solve_puzzle';
  targetWorld: WorldId;
  titleRu: string;
  titleKz: string;
  hintRu: string;
  hintKz: string;
}

export interface ChapterDefinition {
  id: number;
  titleRu: string;
  titleKz: string;
  worldId: WorldId;
  guideCharacterId: string;
  introRu: string;
  introKz: string;
  rewardTitleRu: string;
  rewardTitleKz: string;
  rewardStars: number;
  missions: MissionStepDefinition[];
}

export const STORY_CAMPAIGN_CHAPTERS: ChapterDefinition[] = [
  {
    id: 1,
    titleRu: 'Глава 1. Таинственная карта',
    titleKz: '1-тарау. Құпия карта',
    worldId: 'family_city',
    guideCharacterId: 'max',
    introRu: 'Салим и Сафина получают волшебную карту от Хранителя миров. Пора осмотреть центральную площадь!',
    introKz: 'Салим мен Сафина Әлемдер сақтаушысынан сиқырлы карта алады. Орталық алаңды зерттейік!',
    rewardTitleRu: 'Компас первооткрывателя',
    rewardTitleKz: 'Зерттеуші компасы',
    rewardStars: 5,
    missions: [
      {
        id: 'ch1_m1',
        actionKey: 'visit_world',
        targetWorld: 'family_city',
        titleRu: 'Осмотреть главную площадь города',
        titleKz: 'Қаланың бас алаңын қарау',
        hintRu: 'Коснись фонтана или домиков в Семейном городе',
        hintKz: 'Отбасылық қаладағы субұрқақты немесе үйлерді бас',
      },
      {
        id: 'ch1_m2',
        actionKey: 'interact_entity',
        targetWorld: 'family_city',
        titleRu: 'Поприветствовать друзей-помощников',
        titleKz: 'Достармен амандасу',
        hintRu: 'Нажми на Рекса или Люми на 3D-сцене',
        hintKz: '3D сахнада Рекс немесе Люмиді бас',
      },
    ],
  },
  {
    id: 2,
    titleRu: 'Глава 2. Забытый город',
    titleKz: '2-тарау. Ұмытылған қала',
    worldId: 'block_workshop',
    guideCharacterId: 'bip',
    introRu: 'Древние башни ждут ремонта! Соберём первые постройки в Мастерской блоков.',
    introKz: 'Ежелгі мұнаралар жөндеуді күтіп тұр! Блок шеберханасында алғашқы құрылыс жасайық.',
    rewardTitleRu: 'Золотой ключик конструктора',
    rewardTitleKz: 'Конструктордың алтын кілті',
    rewardStars: 5,
    missions: [
      {
        id: 'ch2_m1',
        actionKey: 'build_object',
        targetWorld: 'block_workshop',
        titleRu: 'Собрать башню или замок из блоков',
        titleKz: 'Блоктардан мұнара немесе сарай құрастыру',
        hintRu: 'Открой Мастерскую блоков и поставь детали на поле',
        hintKz: 'Блок шеберханасын ашып, тақтаға бөлшектер қой',
      },
    ],
  },
  {
    id: 3,
    titleRu: 'Глава 3. Долина динозавров',
    titleKz: '3-тарау. Динозаврлар алқабы',
    worldId: 'dino_valley',
    guideCharacterId: 'rex',
    introRu: 'Вулканы дымят добродушным теплом, а в траве спрятаны загадочные яйца динозавров.',
    introKz: 'Жанартау жылы леп шашады, ал шөп арасында динозавр жұмыртқалары жасырынған.',
    rewardTitleRu: 'Значок друга динозавров',
    rewardTitleKz: 'Динозаврлар досы белгісі',
    rewardStars: 6,
    missions: [
      {
        id: 'ch3_m1',
        actionKey: 'interact_entity',
        targetWorld: 'dino_valley',
        titleRu: 'Найти все волшебные яйца динозавров',
        titleKz: 'Сиқырлы динозавр жұмыртқаларын табу',
        hintRu: 'Открой Долину динозавров и нажми на яйцо',
        hintKz: 'Динозаврлар алқабын ашып, жұмыртқаны бас',
      },
    ],
  },
  {
    id: 4,
    titleRu: 'Глава 4. Великая строительная экспедиция',
    titleKz: '4-тарау. Ұлы құрылыс экспедициясы',
    worldId: 'construction_city',
    guideCharacterId: 'tim',
    introRu: 'Строим новый район города шаг за шагом с инженером Тимом и техникой!',
    introKz: 'Инженер Тиммен бірге қаланың жаңа ауданын кезең-кезеңімен саламыз!',
    rewardTitleRu: 'Каска Главного Строителя',
    rewardTitleKz: 'Бас Құрылысшы каскасы',
    rewardStars: 10,
    missions: [
      {
        id: 'ch4_m1',
        actionKey: 'visit_world',
        targetWorld: 'construction_city',
        titleRu: '1. Найти строительную площадку и материалы',
        titleKz: '1. Құрылыс алаңы мен материалдарды табу',
        hintRu: 'Перейди в Строительный город (камера сверху удобна для стройки!)',
        hintKz: 'Құрылыс қаласына өт (жоғарыдан камера өте ыңғайлы!)',
      },
      {
        id: 'ch4_m2',
        actionKey: 'assemble_vehicle',
        targetWorld: 'vehicle_factory',
        titleRu: '2. Собрать башенный кран или экскаватор и проверить груз',
        titleKz: '2. Мұнаралы кран немесе экскаватор жинап, тексеру',
        hintRu: 'Открой Завод машин, собери кран и нажми «Тест работы»',
        hintKz: 'Көлік зауытын ашып, кран жина да «Жұмысты тексеру» бас',
      },
      {
        id: 'ch4_m3',
        actionKey: 'build_object',
        targetWorld: 'construction_city',
        titleRu: '3. Построить мост и открыть новый район города',
        titleKz: '3. Көпір салып, жаңа ауданды ашу',
        hintRu: 'Поставь Мост или Дом на стройплощадке в Строительном городе',
        hintKz: 'Құрылыс қаласында Көпір немесе Үй орнат',
      },
    ],
  },
  {
    id: 5,
    titleRu: 'Глава 5. Волшебный лес и Сад цветов',
    titleKz: '5-тарау. Сиқырлы орман және Гүл бағы',
    worldId: 'magic_kingdom',
    guideCharacterId: 'lumi',
    introRu: 'Люми и бабочка Биби приглашают вырастить радужные цветы и оживить рисунок!',
    introKz: 'Люми мен Биби көбелек кемпірқосақ гүлдерін өсіруге шақырады!',
    rewardTitleRu: 'Волшебная лейка сада',
    rewardTitleKz: 'Сиқырлы бақ суарғышы',
    rewardStars: 6,
    missions: [
      {
        id: 'ch5_m1',
        actionKey: 'draw_or_magic',
        targetWorld: 'creative',
        titleRu: 'Нарисовать и оживить бабочку или цветок в 3D',
        titleKz: 'Көбелек немесе гүл салып, 3D-де тірілту',
        hintRu: 'Открой Творчество -> Рисование и нажми «Оживить в 3D-мире»',
        hintKz: 'Шығармашылық -> Сурет салу ашып, «3D-де тірілту» бас',
      },
    ],
  },
  {
    id: 6,
    titleRu: 'Глава 6. Город животных и Ветклиника',
    titleKz: '6-тарау. Жануарлар қаласы және Ветклиника',
    worldId: 'vet_clinic',
    guideCharacterId: 'bonya',
    introRu: 'Доктор Боня и котёнок Мурка просят помочь позаботиться о пушистых друзьях.',
    introKz: 'Дәрігер Боня мен Мурка мысық үй жануарларына қамқорлық жасауға шақырады.',
    rewardTitleRu: 'Стетоскоп доброго друга',
    rewardTitleKz: 'Мейірімді дос стетоскопы',
    rewardStars: 6,
    missions: [
      {
        id: 'ch6_m1',
        actionKey: 'care_pet',
        targetWorld: 'vet_clinic',
        titleRu: 'Послушать стетоскопом и накормить питомца в Ветклинике',
        titleKz: 'Ветклиникада стетоскоппен тыңдап, жануарды тамақтандыру',
        hintRu: 'Открой Ветклинику и выполни 3 шага заботы',
        hintKz: 'Ветклиниканы ашып, 3 қамқорлық қадамын орында',
      },
    ],
  },
  {
    id: 7,
    titleRu: 'Глава 7. Подводное царство',
    titleKz: '7-тарау. Су асты патшалығы',
    worldId: 'underwater',
    guideCharacterId: 'max',
    introRu: 'Жёлтая субмарина спускается к коралловому рифу. Дельфин ждёт друзей!',
    introKz: 'Сары сүңгуір қайық маржан рифіне түседі. Дельфин достарын күтуде!',
    rewardTitleRu: 'Жемчужина океана',
    rewardTitleKz: 'Мұхит інжуі',
    rewardStars: 6,
    missions: [
      {
        id: 'ch7_m1',
        actionKey: 'interact_entity',
        targetWorld: 'underwater',
        titleRu: 'Найти морской сундук и поприветствовать дельфина',
        titleKz: 'Теңіз сандығын тауып, дельфинмен амандасу',
        hintRu: 'Нажми на сундук с сокровищами в Подводном мире',
        hintKz: 'Су асты әлеміндегі қазына сандығын бас',
      },
    ],
  },
  {
    id: 8,
    titleRu: 'Глава 8. Космическая экспедиция',
    titleKz: '8-тарау. Ғарыш экспедициясы',
    worldId: 'space',
    guideCharacterId: 'kosmo',
    introRu: 'Космонавт Космо готовит ракету к полёту вокруг Солнца и Сатурна.',
    introKz: 'Ғарышкер Космо Күн мен Сатурн маңына ұшуға зымыран дайындауда.',
    rewardTitleRu: 'Шлем звёздного капитана',
    rewardTitleKz: 'Жұлдызды капитан дулығасы',
    rewardStars: 6,
    missions: [
      {
        id: 'ch8_m1',
        actionKey: 'interact_entity',
        targetWorld: 'space',
        titleRu: 'Изучить планеты и запустить ракету',
        titleKz: 'Ғаламшарларды зерттеп, зымыранды ұшыру',
        hintRu: 'Нажми на Сатурн, Землю и Ракету в Космосе',
        hintKz: 'Ғарышта Сатурн, Жер және Зымыранды бас',
      },
    ],
  },
  {
    id: 9,
    titleRu: 'Глава 9. Фабрика роботов',
    titleKz: '9-тарау. Роботтар фабрикасы',
    worldId: 'robot_workshop',
    guideCharacterId: 'rex',
    introRu: 'Создай собственного робота-трансформера и проверь все 5 его форм!',
    introKz: 'Өз трансформер-роботыңды құрастырып, оның 5 түрін сынап көр!',
    rewardTitleRu: 'Энергокристалл трансформера',
    rewardTitleKz: 'Трансформер қуат кристалы',
    rewardStars: 7,
    missions: [
      {
        id: 'ch9_m1',
        actionKey: 'assemble_vehicle',
        targetWorld: 'robot_workshop',
        titleRu: 'Собрать робота и выполнить трансформацию',
        titleKz: 'Роботты жинап, түрлендіру жасау',
        hintRu: 'Открой Мастерскую трансформеров и смени форму на Динозавра или Самолёт',
        hintKz: 'Трансформер шеберханасын ашып, Динозавр немесе Ұшақ түріне ауыстыр',
      },
    ],
  },
  {
    id: 10,
    titleRu: 'Глава 10. Страна изобретений и насекомых',
    titleKz: '10-тарау. Өнертабыстар мен жәндіктер елі',
    worldId: 'insects_nature',
    guideCharacterId: 'niki',
    introRu: 'Ники и Биби открывают микромир цветов, гусениц и добрых научных чудес.',
    introKz: 'Ники мен Биби гүлдер, жұлдызқұрттар және мейірімді ғылым әлемін ашады.',
    rewardTitleRu: 'Волшебная лупа учёного',
    rewardTitleKz: 'Ғалымның сиқырлы лупасы',
    rewardStars: 7,
    missions: [
      {
        id: 'ch10_m1',
        actionKey: 'interact_entity',
        targetWorld: 'insects_nature',
        titleRu: 'Рассмотреть насекомых через лупу и вырастить бабочку',
        titleKz: 'Лупамен жәндіктерді қарап, көбелек өсіру',
        hintRu: 'Открой Мир насекомых и нажми «Наблюдать превращение»',
        hintKz: 'Жәндіктер әлемін ашып, «Түрленуді бақылау» бас',
      },
    ],
  },
  {
    id: 11,
    titleRu: 'Глава 11. Острова приключений и логики',
    titleKz: '11-тарау. Оқиғалар мен логика аралдары',
    worldId: 'puzzles',
    guideCharacterId: 'bip',
    introRu: 'Решай добрые головоломки без таймеров и помогай роботу-помощнику пройти лабиринт.',
    introKz: 'Таймерсіз мейірімді жұмбақтар шешіп, роботқа лабиринттен өтуге көмектес.',
    rewardTitleRu: 'Медаль мудрости',
    rewardTitleKz: 'Даналық медалі',
    rewardStars: 7,
    missions: [
      {
        id: 'ch11_m1',
        actionKey: 'solve_puzzle',
        targetWorld: 'puzzles',
        titleRu: 'Пройти пазл или задание с программированием стрелками',
        titleKz: 'Пазлды немесе бағдаршақ бағдарламасын шешу',
        hintRu: 'Реши любой пазл в разделе Пазлы и логика',
        hintKz: 'Пазлдар бөлімінде кез келген тапсырманы орында',
      },
    ],
  },
  {
    id: 12,
    titleRu: 'Глава 12. Великий праздник миров',
    titleKz: '12-тарау. Әлемдердің ұлы мерекесі',
    worldId: 'family_city',
    guideCharacterId: 'lumi',
    introRu: 'Все 12 друзей собрались на площади! Впереди салют, фотоальбом и новые сезоны открытий!',
    introKz: 'Барлық 12 дос алаңға жиналды! Алда отшашу, фотоальбом және жаңа маусымдар!',
    rewardTitleRu: 'Корона Хранителей Вселенной',
    rewardTitleKz: 'Ғалам Сақтаушыларының тәжі',
    rewardStars: 12,
    missions: [
      {
        id: 'ch12_m1',
        actionKey: 'draw_or_magic',
        targetWorld: 'family_city',
        titleRu: 'Запустить праздник и сделать семейный 3D-снимок',
        titleKz: 'Мерекені бастап, отбасылық 3D-суретке түсу',
        hintRu: 'Включи праздник салюта и сделай фото в Фоторежиме!',
        hintKz: 'Отшашу мерекесін қосып, Фоторежимде сурет түсір!',
      },
    ],
  },
];

// Salim & Safina Rank Progression (non-competitive)
export interface RankDefinition {
  level: number;
  minStars: number;
  ru: string;
  kz: string;
  unlockRu: string;
  unlockKz: string;
}

export const SALIM_RANKS: RankDefinition[] = [
  { level: 1, minStars: 0, ru: 'Маленький исследователь', kz: 'Кішкентай зерттеуші', unlockRu: 'Базовый набор конструктора', unlockKz: 'Негізгі конструктор' },
  { level: 2, minStars: 15, ru: 'Мастер деталей', kz: 'Бөлшектер шебері', unlockRu: 'Завод спецтехники', unlockKz: 'Арнайы техника зауыты' },
  { level: 3, minStars: 30, ru: 'Инженер', kz: 'Инженер', unlockRu: 'Реактивный ранец робота', unlockKz: 'Роботтың реактивті сөмкесі' },
  { level: 4, minStars: 50, ru: 'Строитель городов', kz: 'Қала салушы', unlockRu: 'Башенный кран и мосты', unlockKz: 'Мұнаралы кран және көпірлер' },
  { level: 5, minStars: 75, ru: 'Изобретатель', kz: 'Өнертапқыш', unlockRu: '5 форм трансформера', unlockKz: 'Трансформердің 5 түрі' },
  { level: 6, minStars: 110, ru: 'Великий исследователь', kz: 'Ұлы зерттеуші', unlockRu: 'Золотая корона строителя', unlockKz: 'Құрылысшының алтын тәжі' },
];

export const SAFINA_RANKS: RankDefinition[] = [
  { level: 1, minStars: 0, ru: 'Маленькая художница', kz: 'Кішкентай суретші', unlockRu: 'Радужная кисть', unlockKz: 'Кемпірқосақ қылқаламы' },
  { level: 2, minStars: 15, ru: 'Подруга животных', kz: 'Жануарлар досы', unlockRu: 'Корзина с лакомствами', unlockKz: 'Тәттілер себеті' },
  { level: 3, minStars: 30, ru: 'Волшебная садовница', kz: 'Сиқырлы бағбан', unlockRu: 'Живые бабочки и цветы', unlockKz: 'Тірі көбелектер мен гүлдер' },
  { level: 4, minStars: 50, ru: 'Маленький доктор', kz: 'Кішкентай дәрігер', unlockRu: 'Чемоданчик доктора Бони', unlockKz: 'Дәрігер Боняның сөмкесі' },
  { level: 5, minStars: 75, ru: 'Мастер творчества', kz: 'Шығармашылық шебері', unlockRu: 'Волшебная книга сказок', unlockKz: 'Ертегілер сиқырлы кітабы' },
  { level: 6, minStars: 110, ru: 'Хранительница природы', kz: 'Табиғат сақтаушысы', unlockRu: 'Крылья звёздной феи', unlockKz: 'Жұлдызды пері қанаты' },
];

export function getChildRank(childKey: ChildKey, stars: number): RankDefinition {
  const list = childKey === 'safina' ? SAFINA_RANKS : SALIM_RANKS;
  let current = list[0];
  for (const r of list) {
    if (stars >= r.minStars) current = r;
  }
  return current;
}

export interface VehicleCatalogItem {
  type: VehicleChassisType;
  ru: string;
  kz: string;
  actionRu: string;
  actionKz: string;
  defaultColor: string;
}

export const VEHICLE_CATALOG: VehicleCatalogItem[] = [
  { type: 'excavator', ru: 'Экскаватор', kz: 'Экскаватор', actionRu: 'Копает ковшом и грузит землю', actionKz: 'Шөмішпен қазады', defaultColor: '#F59E0B' },
  { type: 'tower_crane', ru: 'Башенный кран', kz: 'Мұнаралы кран', actionRu: 'Поднимает блоки на высоту', actionKz: 'Блоктарды биікке көтереді', defaultColor: '#F97316' },
  { type: 'bulldozer', ru: 'Бульдозер', kz: 'Бульдозер', actionRu: 'Разравнивает площадку', actionKz: 'Алаңды тегістейді', defaultColor: '#EAB308' },
  { type: 'dump_truck', ru: 'Самосвал', kz: 'Самосвал', actionRu: 'Перевозит и высыпает камни', actionKz: 'Тастарды тасиды', defaultColor: '#EF4444' },
  { type: 'fire_truck', ru: 'Пожарная машина', kz: 'Өрт сөндіру көлігі', actionRu: 'Поливает безопасной водой и мигает маячком', actionKz: 'Су шашып, шамды жағады', defaultColor: '#DC2626' },
  { type: 'ambulance', ru: 'Скорая помощь', kz: 'Жедел жәрдем', actionRu: 'Спешит помочь игрушкам с сиреной', actionKz: 'Ойыншықтарға көмекке асығады', defaultColor: '#F8FAFC' },
  { type: 'police_car', ru: 'Полицейская машина', kz: 'Полиция көлігі', actionRu: 'Следит за порядком на дорогах города', actionKz: 'Қала жолдарын бақылайды', defaultColor: '#2563EB' },
  { type: 'tow_truck', ru: 'Эвакуатор', kz: 'Эвакуатор', actionRu: 'Помогает доставить машинку в гараж', actionKz: 'Көлікті гаражға жеткізеді', defaultColor: '#0284C7' },
  { type: 'tractor', ru: 'Трактор', kz: 'Трактор', actionRu: 'Помогает на ферме и в саду', actionKz: 'Фермада көмектеседі', defaultColor: '#16A34A' },
  { type: 'mixer', ru: 'Бетономешалка', kz: 'Бетон араластырғыш', actionRu: 'Крутит барабан для фундамента', actionKz: 'Іргетас үшін барабан айналдырады', defaultColor: '#FB923C' },
  { type: 'bus', ru: 'Автобус', kz: 'Автобус', actionRu: 'Возит друзей по семейному городу', actionKz: 'Достарды қалада тасиды', defaultColor: '#FACC15' },
  { type: 'train', ru: 'Поезд', kz: 'Пойыз', actionRu: 'Мчит по рельсам через мосты', actionKz: 'Темір жолмен зулайды', defaultColor: '#4F46E5' },
  { type: 'plane', ru: 'Самолёт', kz: 'Ұшақ', actionRu: 'Взлетает над облаками и радугой', actionKz: 'Бұлттар үстімен ұшады', defaultColor: '#38BDF8' },
  { type: 'helicopter', ru: 'Вертолёт', kz: 'Тікұшақ', actionRu: 'Вращает пропеллер и парит', actionKz: 'Қалақшасын айналдырып ұшады', defaultColor: '#10B981' },
  { type: 'race_car', ru: 'Гоночный автомобиль', kz: 'Жарыс көлігі', actionRu: 'Мчит по треку с ускорением', actionKz: 'Жолда жылдам зымырайды', defaultColor: '#E11D48' },
];

export interface AutoFactoryStepMeta {
  stepIndex: number;
  id: string;
  ru: string;
  kz: string;
  partRu: string;
  partKz: string;
  emoji: string;
}

export const AUTO_FACTORY_STEPS: AutoFactoryStepMeta[] = [
  { stepIndex: 0, id: 'blueprint', ru: '1. Чертёж и заказ модели', kz: '1. Сызба және тапсырыс', partRu: 'Выбор модели кузова', partKz: 'Көлік үлгісін таңдау', emoji: '📐' },
  { stepIndex: 1, id: 'parts', ru: '2. Подбор деталей со склада', kz: '2. Қоймадан бөлшек жинау', partRu: 'Болты, рама и диски', partKz: 'Бұрандалар мен рама', emoji: '📦' },
  { stepIndex: 2, id: 'chassis', ru: '3. Сборка прочной рамы', kz: '3. Берік рама құрастыру', partRu: 'Стальное шасси', partKz: 'Болат шасси', emoji: '🔩' },
  { stepIndex: 3, id: 'body_shell', ru: '4. Установка кузова', kz: '4. Шанақты орнату', partRu: 'Обтекаемый корпус', partKz: 'Көлік корпусы', emoji: '🚗' },
  { stepIndex: 4, id: 'wheels_axles', ru: '5. Крепление осей и колёс', kz: '5. Дөңгелектерді бекіту', partRu: 'Четыре колеса с дисками', partKz: 'Төрт дөңгелек', emoji: '🛞' },
  { stepIndex: 5, id: 'engine', ru: '6. Установка двигателя', kz: '6. Қозғалтқыш орнату', partRu: 'Тихий эко-мотор', partKz: 'Эко-қозғалтқыш', emoji: '⚡' },
  { stepIndex: 6, id: 'cabin', ru: '7. Крыша, двери и салон', kz: '7. Шатыр мен есіктер', partRu: 'Удобная кабина', partKz: 'Ыңғайлы кабина', emoji: '🚪' },
  { stepIndex: 7, id: 'glass_lights', ru: '8. Стёкла, фары и зеркала', kz: '8. Әйнектер мен шамдар', partRu: 'Панорамное стекло', partKz: 'Әйнек пен шамдар', emoji: '💡' },
  { stepIndex: 8, id: 'paint_booth', ru: '9. Покраска в камере', kz: '9. Бояу камерасында сырлау', partRu: 'Глянцевая эмаль', partKz: 'Жылтыр бояу', emoji: '🎨' },
  { stepIndex: 9, id: 'lift_check', ru: '10. Проверка на подъёмнике', kz: '10. Көтергіште тексеру', partRu: 'Баланс и тормоза', partKz: 'Тепе-теңдік тексеру', emoji: '🔧' },
  { stepIndex: 10, id: 'polish', ru: '11. Мойка и полировка', kz: '11. Жуу және жылтырату', partRu: 'Финальный блеск', partKz: 'Соңғы жылтырату', emoji: '✨' },
  { stepIndex: 11, id: 'test_drive', ru: '12. Выезд на тест-драйв!', kz: '12. Сынақ жолына шығу!', partRu: 'Готово к поездке', partKz: 'Жүруге дайын', emoji: '🏁' },
];

export interface ExtendedVehicleEntry {
  kind: string;
  chassis: VehicleChassisType;
  ru: string;
  kz: string;
  colorHex: string;
}

export const EXTENDED_VEHICLE_CATALOG: ExtendedVehicleEntry[] = [
  { kind: 'sedan', chassis: 'race_car', ru: 'Городской седан', kz: 'Қалалық седан', colorHex: '#3B82F6' },
  { kind: 'family_car', chassis: 'bus', ru: 'Семейный минивэн', kz: 'Отбасылық минивэн', colorHex: '#10B981' },
  { kind: 'taxi', chassis: 'race_car', ru: 'Весёлое такси', kz: 'Көңілді такси', colorHex: '#FACC15' },
  { kind: 'ev_car', chassis: 'race_car', ru: 'Электромобиль', kz: 'Электромобиль', colorHex: '#06B6D4' },
  { kind: 'school_bus', chassis: 'bus', ru: 'Школьный автобус', kz: 'Мектеп автобусы', colorHex: '#F59E0B' },
  { kind: 'garbage_truck', chassis: 'dump_truck', ru: 'Эко-мусоровоз', kz: 'Эко-тазалау көлігі', colorHex: '#22C55E' },
  { kind: 'loader', chassis: 'excavator', ru: 'Фронтальный погрузчик', kz: 'Тиегіш көлік', colorHex: '#F97316' },
  { kind: 'roller', chassis: 'bulldozer', ru: 'Дорожный каток', kz: 'Жол тегістегіш', colorHex: '#EAB308' },
  { kind: 'speedboat', chassis: 'plane', ru: 'Быстрый катер', kz: 'Жүрдек қайық', colorHex: '#0EA5E9' },
];

export interface InsectInfo {
  id: string;
  ru: string;
  kz: string;
  factRu: string;
  factKz: string;
  colorHex: string;
}

export const INSECT_SPECIES: InsectInfo[] = [
  { id: 'butterfly', ru: 'Бабочка', kz: 'Көбелек', factRu: 'Появляется из кокона гусеницы и опыляет цветы', factKz: 'Жұлдызқұрт пілләсінен шығып, гүлдерді тозаңдандырады', colorHex: '#EC4899' },
  { id: 'ladybug', ru: 'Божья коровка', kz: 'Қанқызы', factRu: 'Защищает листья сада и носит яркие пятнышки', factKz: 'Бақша жапырақтарын қорғайды', colorHex: '#EF4444' },
  { id: 'bee', ru: 'Пчёлка', kz: 'Ара', factRu: 'Собирает цветочный нектар и делает сладкий мёд', factKz: 'Гүл шырынын жинап, тәтті бал жасайды', colorHex: '#FACC15' },
  { id: 'ant', ru: 'Муравей', kz: 'Құмырсқа', factRu: 'Очень трудолюбивый строитель лесных домиков', factKz: 'Ормандағы еңбекқор құрылысшы', colorHex: '#78350F' },
  { id: 'caterpillar', ru: 'Гусеница', kz: 'Жұлдызқұрт', factRu: 'Любит сочные листочки и превращается в бабочку!', factKz: 'Жапырақ жеп, әдемі көбелекке айналады!', colorHex: '#4ADE80' },
  { id: 'snail', ru: 'Улитка', kz: 'Ұлу', factRu: 'Носит свой уютный спиральный домик на спине', factKz: 'Үйшігін арқасында алып жүреді', colorHex: '#A78BFA' },
  { id: 'dragonfly', ru: 'Стрекоза', kz: 'Инелік', factRu: 'Летает над озером с прозрачными крылышками', factKz: 'Көл үстінде мөлдір қанаттарымен ұшады', colorHex: '#06B6D4' },
  { id: 'grasshopper', ru: 'Кузнечик', kz: 'Шегіртке', factRu: 'Весело прыгает по лугу и поёт песенку', factKz: 'Шалғында секіріп ән салады', colorHex: '#22C55E' },
];

export interface WorldEventItem {
  id: 'city_festival' | 'vehicle_parade' | 'animal_holiday' | 'fireworks_night' | 'harvest_day';
  ru: string;
  kz: string;
  descRu: string;
  descKz: string;
  worldId: WorldId;
}

export const WORLD_EVENTS: WorldEventItem[] = [
  { id: 'city_festival', ru: 'Праздник города', kz: 'Қала мерекесі', descRu: 'Пузыри, светящиеся фонарики и танцы друзей!', descKz: 'Көпіршіктер, шамдар және достар биі!', worldId: 'family_city' },
  { id: 'vehicle_parade', ru: 'Парад техники', kz: 'Техника шеруі', descRu: 'Все машины и роботы выезжают на площадь!', descKz: 'Барлық көліктер мен роботтар алаңға шығады!', worldId: 'construction_city' },
  { id: 'animal_holiday', ru: 'День животных', kz: 'Жануарлар күні', descRu: 'Угощения, музыка и весёлый уход за зверятами!', descKz: 'Тәттілер, музыка және жануарларға қамқорлық!', worldId: 'farm' },
  { id: 'fireworks_night', ru: 'Волшебный фейерверк', kz: 'Сиқырлы отшашу', descRu: 'Вечернее небо украшают разноцветные искры и звёзды!', descKz: 'Кешкі аспанды түрлі-түсті отшашу безендіреді!', worldId: 'magic_kingdom' },
  { id: 'harvest_day', ru: 'Фестиваль урожая и цветов', kz: 'Өнім мен гүлдер мерекесі', descRu: 'Сад цветёт, а бабочки кружатся вокруг!', descKz: 'Бақ гүлдеп, көбелектер айнала ұшады!', worldId: 'insects_nature' },
];

export interface SmartPlayRecommendation {
  titleRu: string;
  titleKz: string;
  targetWorld: WorldId;
  characterId: string;
}

export function computeSmartPlaySuggestion(
  childKey: ChildKey,
  profile: ChildProfile,
  _lang: Language,
): SmartPlayRecommendation {
  const counts = profile.activityCounts ?? {
    building: 0,
    vehicles: 0,
    animals: 0,
    drawing: 0,
    logic: 0,
    nature: 0,
  };

  if (childKey === 'safina') {
    if (counts.animals >= counts.drawing) {
      return {
        titleRu: 'Мурка и доктор Боня ждут тебя в доброй Ветклинике!',
        titleKz: 'Мурка мен дәрігер Боня сені Ветклиникада күтіп тұр!',
        targetWorld: 'vet_clinic',
        characterId: 'bonya',
      };
    }
    if (counts.nature > 0) {
      return {
        titleRu: 'Бабочка Биби приглашает оживить новый цветочек в саду!',
        titleKz: 'Биби көбелек бақта жаңа гүл тірілтуге шақырады!',
        targetWorld: 'insects_nature',
        characterId: 'bibi',
      };
    }
    return {
      titleRu: 'Лили приготовила краски — нарисуем бабочку и оживим её в 3D?',
      titleKz: 'Лили бояу дайындады — көбелек салып, 3D-де тірілтейік пе?',
      targetWorld: 'creative',
      characterId: 'lili',
    };
  }

  // Salim
  if (counts.vehicles >= counts.building && counts.vehicles > 0) {
    return {
      titleRu: 'Тим предлагает собрать новую пожарную машину или кран на Заводе!',
      titleKz: 'Тим Зауытта өрт сөндіру көлігін немесе кран жинауды ұсынады!',
      targetWorld: 'vehicle_factory',
      characterId: 'tim',
    };
  }
  if (counts.building > 0) {
    return {
      titleRu: 'Рекс зовёт построить мост и проверить его грузовиком!',
      titleKz: 'Рекс көпір салып, оны жүк көлігімен тексеруге шақырады!',
      targetWorld: 'construction_city',
      characterId: 'rex',
    };
  }
  if (counts.logic > 1) {
    return {
      titleRu: 'Бип и Ники открыли новое задание с программированием и магнитом!',
      titleKz: 'Бип пен Ники бағдарламалау және магнит тапсырмасын ашты!',
      targetWorld: 'science',
      characterId: 'niki',
    };
  }
  return {
    titleRu: 'Космо и Макс готовы открыть следующую главу «Тайны Вселенной»!',
    titleKz: 'Космо мен Макс «Ғалам құпиясының» келесі тарауын ашуға дайын!',
    targetWorld: 'adventures',
    characterId: 'max',
  };
}
