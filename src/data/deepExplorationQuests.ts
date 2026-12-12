import { VehicleChassisType, WorldId } from '../types/game';

export interface DeepWorldQuest {
  id: string;
  order: number;
  worldId: 'underwater' | 'dino_valley';
  actionKind:
    | 'wreck_inspect'
    | 'spotlight_trench'
    | 'dna_scan'
    | 'kelp_stealth'
    | 'tame_companion'
    | 'cavern_glow'
    | 'open_chest'
    | 'restore_beacon'
    | 'track_footprints'
    | 'audio_log'
    | 'scan_herbivore'
    | 'rescue_egg'
    | 'return_egg_nest'
    | 'night_biocrystal'
    | 'night_predator_stealth'
    | 'amber_shard'
    | 'crystal_barrier';
  prefersNight?: boolean;
  x: number;
  z: number;
  rewardStars: number;
  badgeEmoji: string;
  ruTitle: string;
  kzTitle: string;
  ruHint: string;
  kzHint: string;
  ruDialogue: string;
  kzDialogue: string;
}

export const UNDERWATER_QUESTS: DeepWorldQuest[] = [
  {
    id: 'uw_q1_wreck',
    order: 1,
    worldId: 'underwater',
    actionKind: 'wreck_inspect',
    x: -14,
    z: -10,
    rewardStars: 3,
    badgeEmoji: '🛸',
    ruTitle: 'Найти обломки батискафа',
    kzTitle: 'Батискаф сынықтарын табу',
    ruHint: 'Подплыви к затонувшему корпусу слева и нажми Действие (E).',
    kzHint: 'Сол жақтағы батып кеткен корпусқа жүзіп, Әрекет (E) бас.',
    ruDialogue: 'Бортовой журнал найден! Глубоководный маяк упал на край ущелья.',
    kzDialogue: 'Борт журналы табылды! Терең су шамшырағы шатқал шетіне түскен.',
  },
  {
    id: 'uw_q2_searchlight',
    order: 2,
    worldId: 'underwater',
    actionKind: 'spotlight_trench',
    x: -4,
    z: -24,
    rewardStars: 3,
    badgeEmoji: '🔦',
    ruTitle: 'Осветить тёмную впадину прожектором',
    kzTitle: 'Қараңғы шұңқырды прожектормен жарықтандыру',
    ruHint: 'Заплыви на жёлтом батискафе или с фонариком в глубокую впадину.',
    kzHint: 'Сары батискафпен немесе шаммен терең шұңқырға сүңгі.',
    ruDialogue: 'Луч света разбудил биолюминесцентные кристаллы на глубине!',
    kzDialogue: 'Жарық сәулесі тереңдегі жарқыраған кристалдарды оятты!',
  },
  {
    id: 'uw_q3_dna_dolphin',
    order: 3,
    worldId: 'underwater',
    actionKind: 'dna_scan',
    x: 9,
    z: -8,
    rewardStars: 3,
    badgeEmoji: '🐬',
    ruTitle: 'Собрать образец ДНК дельфина',
    kzTitle: 'Дельфин ДНҚ үлгісін жинау',
    ruHint: 'Подойди к дельфину и сканируй сонар-датчиком.',
    kzHint: 'Дельфинге жақындап, сонар датчигімен сканерле.',
    ruDialogue: 'Образец ДНК рифового дельфина сохранён в научный атлас!',
    kzDialogue: 'Риф дельфинінің ДНҚ үлгісі ғылыми атласқа сақталды!',
  },
  {
    id: 'uw_q4_dna_turtle',
    order: 4,
    worldId: 'underwater',
    actionKind: 'dna_scan',
    x: 18,
    z: 6,
    rewardStars: 3,
    badgeEmoji: '🐢',
    ruTitle: 'Изучить морскую черепаху',
    kzTitle: 'Теңіз тасбақасын зерттеу',
    ruHint: 'Найди древнюю морскую черепаху у кораллового рифа справа.',
    kzHint: 'Оң жақтағы маржан рифінен ежелгі теңіз тасбақасын тап.',
    ruDialogue: 'Панцирь черепахи хранит карту старинных морских течений!',
    kzDialogue: 'Тасбақа сауыты ежелгі теңіз ағыстарының картасын сақтайды!',
  },
  {
    id: 'uw_q5_dna_manta',
    order: 5,
    worldId: 'underwater',
    actionKind: 'dna_scan',
    x: -18,
    z: 14,
    rewardStars: 3,
    badgeEmoji: '🦈',
    ruTitle: 'Сканировать гигантского ската-манту',
    kzTitle: 'Алып манта скатын сканерлеу',
    ruHint: 'Подплыви к парящему скату над песчаным плато.',
    kzHint: 'Құмды үстірт үстінде қалықтаған скатқа жақында.',
    ruDialogue: 'Грациозный скат-манта записан в энциклопедию океана!',
    kzDialogue: 'Сұлу манта скаты мұхит энциклопедиясына жазылды!',
  },
  {
    id: 'uw_q6_kelp_stealth',
    order: 6,
    worldId: 'underwater',
    actionKind: 'kelp_stealth',
    x: 6,
    z: -28,
    rewardStars: 4,
    badgeEmoji: '🌿',
    ruTitle: 'Спрятаться от акулы в водорослях',
    kzTitle: 'Балдыр арасында акуладан жасырыну',
    ruHint: 'Когда свет приманит акулу, зайди в густые высокие водоросли.',
    kzHint: 'Жарық акуланы тартқанда, қалың биік балдырларға кіріп жасырын.',
    ruDialogue: 'Отлично! В густом лесу ламинарии акула проплыла мимо.',
    kzDialogue: 'Тамаша! Қалың балдыр орманында акула жаныңнан өтіп кетті.',
  },
  {
    id: 'uw_q7_tame_glowfish',
    order: 7,
    worldId: 'underwater',
    actionKind: 'tame_companion',
    x: -10,
    z: 18,
    rewardStars: 4,
    badgeEmoji: '🐠',
    ruTitle: 'Приручить светящуюся рыбку-фонарик',
    kzTitle: 'Жарқыраған шам-балықты қолға үйрету',
    ruHint: 'Угости или погладь золотистую светящуюся рыбку у южных кораллов.',
    kzHint: 'Оңтүстік маржандар маңындағы жарқыраған балықты сипала.',
    ruDialogue: 'Рыбка-фонарик теперь плывёт рядом и освещает подводные пещеры!',
    kzDialogue: 'Шам-балық енді жаныңда жүзіп, су асты үңгірлерін жарықтандырады!',
  },
  {
    id: 'uw_q8_cavern',
    order: 8,
    worldId: 'underwater',
    actionKind: 'cavern_glow',
    x: 24,
    z: -24,
    rewardStars: 4,
    badgeEmoji: '💎',
    ruTitle: 'Осветить пещеру биокристаллов',
    kzTitle: 'Биокристалл үңгірін жарықтандыру',
    ruHint: 'Проникни со светящейся рыбкой в кристальную арку на северо-востоке.',
    kzHint: 'Солтүстік-шығыстағы кристалды үңгір аркасына жарқыраған балықпен кір.',
    ruDialogue: 'Подводная пещера засияла бирюзовым и розовым светом!',
    kzDialogue: 'Су асты үңгірі көгілдір және қызғылт нұрға толды!',
  },
  {
    id: 'uw_q9_chest',
    order: 9,
    worldId: 'underwater',
    actionKind: 'open_chest',
    x: 25,
    z: -26,
    rewardStars: 4,
    badgeEmoji: '🧰',
    ruTitle: 'Открыть тайный жемчужный сундук',
    kzTitle: 'Құпия інжу сандығын ашу',
    ruHint: 'Открой сундук, скрытый внутри кристальной пещеры.',
    kzHint: 'Кристалл үңгірдің ішіндегі құпия сандықты аш.',
    ruDialogue: 'В сундуке найден энергетический жемчуг древней станции!',
    kzDialogue: 'Сандықтан ежелгі станцияның қуат інжуі табылды!',
  },
  {
    id: 'uw_q10_beacon',
    order: 10,
    worldId: 'underwater',
    actionKind: 'restore_beacon',
    x: 0,
    z: -36,
    rewardStars: 6,
    badgeEmoji: '📡',
    ruTitle: 'Восстановить древний маяк связи',
    kzTitle: 'Ежелгі байланыс шамшырағын қалпына келтіру',
    ruHint: 'Установи жемчуг в главный подводный маяк на севере ущелья!',
    kzHint: 'Інжуді шатқалдың солтүстігіндегі бас су асты шамшырағына орнат!',
    ruDialogue: 'Подводный маяк ожил! Все океанские миры снова на связи!',
    kzDialogue: 'Су асты шамшырағы іске қосылды! Барлық мұхит әлемдері байланыста!',
  },
];

export const DINO_VALLEY_QUESTS: DeepWorldQuest[] = [
  {
    id: 'dino_q1_tracks',
    order: 1,
    worldId: 'dino_valley',
    actionKind: 'track_footprints',
    x: -4,
    z: 6,
    rewardStars: 3,
    badgeEmoji: '🐾',
    ruTitle: 'Изучить цепочку гигантских следов',
    kzTitle: 'Алып іздер тізбегін зерттеу',
    ruHint: 'Иди по большим следам от стартовой поляны к реке.',
    kzHint: 'Бастапқы алаңнан өзенге қарай үлкен іздермен жүр.',
    ruDialogue: 'Следы ведут к старой палатке научной экспедиции!',
    kzDialogue: 'Іздер ғылыми экспедицияның ескі шатырына апарады!',
  },
  {
    id: 'dino_q2_audiolog1',
    order: 2,
    worldId: 'dino_valley',
    actionKind: 'audio_log',
    x: -14,
    z: 8,
    rewardStars: 3,
    badgeEmoji: '🎙️',
    ruTitle: 'Прослушать аудиодневник №1',
    kzTitle: '№1 аудиокүнделікті тыңдау',
    ruHint: 'Найди голубой маячок экспедиции у западных папоротников.',
    kzHint: 'Батыстағы қырыққұлақтар жанынан көгілдір экспедиция шамын тап.',
    ruDialogue: 'Запись профессора: браконьеры спрятали несколько яиц в ящиках у реки!',
    kzDialogue: 'Профессор жазбасы: заңсыз аулаушылар өзен маңындағы жәшіктерге жұмыртқа жасырған!',
  },
  {
    id: 'dino_q3_herbivores',
    order: 3,
    worldId: 'dino_valley',
    actionKind: 'scan_herbivore',
    x: 10,
    z: 10,
    rewardStars: 3,
    badgeEmoji: '🦕',
    ruTitle: 'Проверить стадо мирных трицератопсов',
    kzTitle: 'Бейбіт трицератопстар үйірін тексеру',
    ruHint: 'Подойди к трицератопсу или диплодоку днём и погладь его.',
    kzHint: 'Күндіз трицератопсқа немесе диплодокқа жақындап сипала.',
    ruDialogue: 'Мирные травоядные динозавры спокойны и щиплют свежие папоротники.',
    kzDialogue: 'Шөпқоректі динозаврлар тыныш, балғын өсімдіктерді жеп жүр.',
  },
  {
    id: 'dino_q4_egg1',
    order: 4,
    worldId: 'dino_valley',
    actionKind: 'rescue_egg',
    x: 16,
    z: -4,
    rewardStars: 4,
    badgeEmoji: '🥚',
    ruTitle: 'Спасти яйцо из ящика у водопада',
    kzTitle: 'Сарқырама маңындағы жәшіктен жұмыртқаны құтқару',
    ruHint: 'Открой запертый ящик браконьеров на восточном берегу.',
    kzHint: 'Шығыс жағалаудағы жабық жәшікті аш.',
    ruDialogue: 'Тёплое расписное яйцо в безопасности!',
    kzDialogue: 'Жылы өрнекті жұмыртқа қауіпсіз жерде!',
  },
  {
    id: 'dino_q5_egg2',
    order: 5,
    worldId: 'dino_valley',
    actionKind: 'rescue_egg',
    x: -20,
    z: -6,
    rewardStars: 4,
    badgeEmoji: '🐣',
    ruTitle: 'Освободить второе яйцо из каньона',
    kzTitle: 'Каньондағы екінші жұмыртқаны босату',
    ruHint: 'Проверь второй деревянный ящик за каменным холмом слева.',
    kzHint: 'Сол жақтағы тас төбенің артындағы екінші жәшікті тексер.',
    ruDialogue: 'Второе яйцо спасено! Внутри тихо стучит малыш дино!',
    kzDialogue: 'Екінші жұмыртқа құтқарылды! Ішінде дино балапаны тықылдап тұр!',
  },
  {
    id: 'dino_q6_nest',
    order: 6,
    worldId: 'dino_valley',
    actionKind: 'return_egg_nest',
    x: 5,
    z: -1,
    rewardStars: 4,
    badgeEmoji: '🪺',
    ruTitle: 'Вернуть спасённые яйца в тёплое гнездо',
    kzTitle: 'Құтқарылған жұмыртқаларды жылы ұяға қайтару',
    ruHint: 'Подойди к уютному гнезду на поляне и согрей кладку.',
    kzHint: 'Алаңдағы жайлы ұяға келіп, жұмыртқаларды жылыт.',
    ruDialogue: 'Все малыши в тёплом гнезде — мама-динозавр благодарит вас!',
    kzDialogue: 'Барлық балапандар жылы ұяда — ана динозавр алғыс айтады!',
  },
  {
    id: 'dino_q7_audiolog2',
    order: 7,
    worldId: 'dino_valley',
    actionKind: 'audio_log',
    x: 22,
    z: -18,
    rewardStars: 3,
    badgeEmoji: '📻',
    ruTitle: 'Расшифровать аудиодневник №2',
    kzTitle: '№2 аудиокүнделікті шешу',
    ruHint: 'Найди передатчик на северном плато за рекой.',
    kzHint: 'Өзеннің арғы жағындағы солтүстік үстірттен таратқышты тап.',
    ruDialogue: 'Аудиозапись: ночью пещерные биокристаллы показывают путь к древнему барьеру!',
    kzDialogue: 'Аудиожазба: түнде үңгірдегі биокристалдар ежелгі тосқауылға жол көрсетеді!',
  },
  {
    id: 'dino_q8_raptor',
    order: 8,
    worldId: 'dino_valley',
    actionKind: 'tame_companion',
    x: -9,
    z: -4,
    rewardStars: 4,
    badgeEmoji: '🦖',
    ruTitle: 'Приручить малыша велоцираптора-разведчика',
    kzTitle: 'Барлаушы велоцираптор балапанын қолға үйрету',
    ruHint: 'Угости или погладь дружелюбного велоцираптора у переправы.',
    kzHint: 'Өткел жанындағы мейірімді велоцирапторды сипалап достас.',
    ruDialogue: 'Разведчик-раптор теперь помогает искать янтарь и следит за хищниками!',
    kzDialogue: 'Барлаушы раптор енді кәріптас табуға және жыртқыштардан қорғануға көмектеседі!',
  },
  {
    id: 'dino_q9_biocrystal',
    order: 9,
    worldId: 'dino_valley',
    actionKind: 'night_biocrystal',
    prefersNight: true,
    x: -16,
    z: -22,
    rewardStars: 4,
    badgeEmoji: '🔮',
    ruTitle: 'Увидеть свечение ночных биокристаллов вулкана',
    kzTitle: 'Жанартау түнгі биокристалдарының жарқылын көру',
    ruHint: 'Дождись ночи (или переключи время суток) у пещеры вулкана.',
    kzHint: 'Жанартау үңгірінің жанында түнді күт (немесе уақытты ауыстыр).',
    ruDialogue: 'Ночью кристальные жилы вулкана сияют изумрудным и фиолетовым огнём!',
    kzDialogue: 'Түнде жанартау кристалдары зүмірет және күлгін нұрмен жарқырайды!',
  },
  {
    id: 'dino_q10_night_stealth',
    order: 10,
    worldId: 'dino_valley',
    actionKind: 'night_predator_stealth',
    prefersNight: true,
    x: -8,
    z: -26,
    rewardStars: 4,
    badgeEmoji: '🌙',
    ruTitle: 'Проскользнуть мимо ночного патруля Т-Рекса',
    kzTitle: 'Түнгі Т-Рекс күзетінен жасырынып өту',
    ruHint: 'Обойди спящую или патрульную тропу хищников через каменный грот.',
    kzHint: 'Жыртқыштар жолын тас үңгір арқылы абайлап айналып өт.',
    ruDialogue: 'Безупречно! Вы обошли ночного хищника и вышли к древнему алтарю.',
    kzDialogue: 'Керемет! Түнгі жыртқыштан айналып өтіп, ежелгі мехрапқа жеттіңдер.',
  },
  {
    id: 'dino_q11_amber',
    order: 11,
    worldId: 'dino_valley',
    actionKind: 'amber_shard',
    x: 14,
    z: -30,
    rewardStars: 4,
    badgeEmoji: '🟠',
    ruTitle: 'Найти солнечный янтарь предков',
    kzTitle: 'Ата-бабалардың күн кәріптасын табу',
    ruHint: 'Забери сияющий янтарный кристалл в дальнем гроте.',
    kzHint: 'Алыс үңгірдегі жарқыраған кәріптас кристалын ал.',
    ruDialogue: 'Древний янтарь зарядился энергией долины!',
    kzDialogue: 'Ежелгі кәріптас алқаптың қуатымен зарядталды!',
  },
  {
    id: 'dino_q12_barrier',
    order: 12,
    worldId: 'dino_valley',
    actionKind: 'crystal_barrier',
    x: 0,
    z: -36,
    rewardStars: 6,
    badgeEmoji: '🛡️',
    ruTitle: 'Активировать древний кристальный барьер',
    kzTitle: 'Ежелгі кристалды қорғанды іске қосу',
    ruHint: 'Вставь янтарь в главный обелиск долины на северной вершине!',
    kzHint: 'Солтүстік шыңдағы алқаптың бас обелискісіне кәріптасты орнат!',
    ruDialogue: 'Сияющий купол-барьер защитил Долину динозавров навсегда!',
    kzDialogue: 'Жарқыраған күмбез-қорған Динозаврлар алқабын мәңгі қорғады!',
  },
];

export interface ConstructionSimStep {
  stage: number;
  id: string;
  vehicleRequired: VehicleChassisType;
  badgeEmoji: string;
  rewardStars: number;
  ruTitle: string;
  kzTitle: string;
  ruHint: string;
  kzHint: string;
}

export const CONSTRUCTION_SIM_STEPS: ConstructionSimStep[] = [
  {
    stage: 0,
    id: 'cs_dig',
    vehicleRequired: 'excavator',
    badgeEmoji: '🚜',
    rewardStars: 4,
    ruTitle: '1. Вырыть котлован экскаватором',
    kzTitle: '1. Экскаватормен шұңқыр қазу',
    ruHint: 'Сядь в Экскаватор или нажми Действие (E) у строительной площадки.',
    kzHint: 'Экскаваторға отырып немесе құрылыс алаңында Әрекет (E) бас.',
  },
  {
    stage: 1,
    id: 'cs_concrete',
    vehicleRequired: 'mixer',
    badgeEmoji: '🧱',
    rewardStars: 4,
    ruTitle: '2. Залить бетонный фундамент',
    kzTitle: '2. Бетон іргетас құю',
    ruHint: 'Подгони Бетономешалку к котловану и залей прочную плиту.',
    kzHint: 'Бетон араластырғышты шұңқырға әкеліп, берік тақта құй.',
  },
  {
    stage: 2,
    id: 'cs_bricks',
    vehicleRequired: 'dump_truck',
    badgeEmoji: '🚚',
    rewardStars: 4,
    ruTitle: '3. Привезти и уложить кирпичи',
    kzTitle: '3. Кірпіш жеткізіп қалау',
    ruHint: 'Выгрузи кирпичи Самосвалом, чтобы выросли стены дома!',
    kzHint: 'Самосвалмен кірпіш түсіріп, үйдің қабырғаларын көтер!',
  },
  {
    stage: 3,
    id: 'cs_crane_roof',
    vehicleRequired: 'tower_crane',
    badgeEmoji: '🏗️',
    rewardStars: 6,
    ruTitle: '4. Поднять плиты и крышу краном',
    kzTitle: '4. Кранмен жабын мен шатыр көтеру',
    ruHint: 'Используй башенный кран, чтобы смонтировать плиты и черепичную крышу!',
    kzHint: 'Тақталар мен шатырды орнату үшін мұнаралы кранды басқар!',
  },
];

export interface VehicleMissionSpec {
  id: string;
  index: number;
  vehicleType: VehicleChassisType;
  worldId: WorldId;
  badgeEmoji: string;
  unlockStars: number;
  rewardStars: number;
  ruTitle: string;
  kzTitle: string;
  ruBrief: string;
  kzBrief: string;
}

const VEHICLE_MISSION_TEMPLATES: Array<{
  vehicleType: VehicleChassisType;
  worldId: WorldId;
  badgeEmoji: string;
  unlockStars: number;
  tasks: Array<{
    ruTitle: string;
    kzTitle: string;
    ruBrief: string;
    kzBrief: string;
    rewardStars: number;
  }>;
}> = [
  {
    vehicleType: 'fire_truck',
    worldId: 'family_city',
    badgeEmoji: '🚒',
    unlockStars: 0,
    tasks: [
      { ruTitle: 'Потушить искры у парка', kzTitle: 'Саябақтағы ұшқынды сөндіру', ruBrief: 'Прибудь на пожарной машине к площади и включи водомёт!', kzBrief: 'Өрт сөндіру көлігімен алаңға жетіп, су атқышты қос!', rewardStars: 3 },
      { ruTitle: 'Охладить горячий вулкан', kzTitle: 'Ыстық жанартауды салқындату', ruBrief: 'Доставь цистерну воды на край долины динозавров.', kzBrief: 'Динозаврлар алқабына су цистернасын жеткіз.', rewardStars: 4 },
      { ruTitle: 'Спасти котёнка с крыши', kzTitle: 'Шатырдан мысықты түсіру', ruBrief: 'Выдвини пожарную лестницу у школы и помоги котёнку!', kzBrief: 'Мектеп жанындағы өрт сатысын көтеріп мысыққа көмектес!', rewardStars: 4 },
      { ruTitle: 'Проверка гидрантов города', kzTitle: 'Қала гидранттарын тексеру', ruBrief: 'Проедь через контрольные ворота пожарного маршрута.', kzBrief: 'Өрт сөндіру бағытының бақылау қақпаларынан өт.', rewardStars: 5 },
    ],
  },
  {
    vehicleType: 'excavator',
    worldId: 'construction_city',
    badgeEmoji: '🚜',
    unlockStars: 0,
    tasks: [
      { ruTitle: 'Вырыть котлован под гараж', kzTitle: 'Гараж астын қазу', ruBrief: 'Ковшом экскаватора подготовь ровную яму для фундамента.', kzBrief: 'Экскаватор шөмішімен іргетас орнын дайында.', rewardStars: 3 },
      { ruTitle: 'Проложить траншею к мосту', kzTitle: 'Көпірге ор қазу', ruBrief: 'Раскопай канал для прокладки городских труб.', kzBrief: 'Қала құбырлары үшін арна қаз.', rewardStars: 4 },
      { ruTitle: 'Погрузка песчаных блоков', kzTitle: 'Құм блоктарын тиеу', ruBrief: 'Нагрузи песок в кузов стройплощадки за 4 взмаха.', kzBrief: 'Құрылыс алаңына 4 рет құм тие.', rewardStars: 4 },
      { ruTitle: 'Очистка дороги от валунов', kzTitle: 'Жолды тастардан тазарту', ruBrief: 'Убери камни с горной трассы.', kzBrief: 'Тау жолынан үлкен тастарды ал.', rewardStars: 5 },
    ],
  },
  {
    vehicleType: 'tower_crane',
    worldId: 'construction_city',
    badgeEmoji: '🏗️',
    unlockStars: 0,
    tasks: [
      { ruTitle: 'Подъём бетонной балки', kzTitle: 'Бетон арқалықты көтеру', ruBrief: 'Зацепи магнитом крана балку и поставь на платформу.', kzBrief: 'Кран магнитімен арқалықты іліп платформаға қой.', rewardStars: 4 },
      { ruTitle: 'Установка крыши школы', kzTitle: 'Мектеп шатырын орнату', ruBrief: 'Доставь готовую кровлю на второй этаж здания.', kzBrief: 'Дайын шатырды ғимараттың екінші қабатына жеткіз.', rewardStars: 4 },
      { ruTitle: 'Погрузка 3 контейнеров', kzTitle: '3 контейнерді тиеу', ruBrief: 'Перенеси все строительные ящики в зону разгрузки.', kzBrief: 'Барлық құрылыс жәшіктерін түсіру аймағына апар.', rewardStars: 5 },
      { ruTitle: 'Монтаж башни маяка', kzTitle: 'Шамшырақ мұнарасын құрау', ruBrief: 'Точно установи верхний шпиль с фонарём.', kzBrief: 'Жоғарғы шамды дәл орнат.', rewardStars: 5 },
    ],
  },
  {
    vehicleType: 'dump_truck',
    worldId: 'construction_city',
    badgeEmoji: '🚚',
    unlockStars: 0,
    tasks: [
      { ruTitle: 'Доставка кирпича к мосту', kzTitle: 'Көпірге кірпіш жеткізу', ruBrief: 'Привези партию красного кирпича на берег реки.', kzBrief: 'Өзен жағасына қызыл кірпіш партиясын жеткіз.', rewardStars: 3 },
      { ruTitle: 'Вывоз земли со стройки', kzTitle: 'Құрылыстан топырақ шығару', ruBrief: 'Отвези грунт из котлована на зелёный холм.', kzBrief: 'Шұңқырдан шыққан топырақты төбеге апар.', rewardStars: 4 },
      { ruTitle: 'Щебень для нового шоссе', kzTitle: 'Жаңа тас жолға қиыршық тас', ruBrief: 'Высыпь щебень на строительную полосу.', kzBrief: 'Құрылыс жолағына қиыршық тас төк.', rewardStars: 4 },
      { ruTitle: 'Доставка мраморных плит', kzTitle: 'Мәрмәр тақталарын жеткізу', ruBrief: 'Привези плиты для замка Сафины.', kzBrief: 'Сафина сарайына мәрмәр тақталарын әкел.', rewardStars: 5 },
    ],
  },
  {
    vehicleType: 'bulldozer',
    worldId: 'construction_city',
    badgeEmoji: '🚧',
    unlockStars: 5,
    tasks: [
      { ruTitle: 'Расчистка завала на трассе', kzTitle: 'Жолдағы үйіндіні тазалау', ruBrief: 'Сдвинь отвалом камни с центральной дороги.', kzBrief: 'Бульдозер күрегімен орталық жолды аш.', rewardStars: 3 },
      { ruTitle: 'Выравнивание площадки под дом', kzTitle: 'Үй алаңын тегістеу', ruBrief: 'Подготовь гладкую террасу для семьи.', kzBrief: 'Отбасылық үйге тегіс алаң дайында.', rewardStars: 4 },
      { ruTitle: 'Уборка снежных сугробов', kzTitle: 'Қар күреу жұмысы', ruBrief: 'Очисти дорогу от снега к школе и ферме.', kzBrief: 'Мектеп пен фермаға баратын жолды қардан тазарт.', rewardStars: 4 },
      { ruTitle: 'Подготовка взлётной полосы', kzTitle: 'Ұшу жолағын тегістеу', ruBrief: 'Разровняй аэродром для большого самолёта.', kzBrief: 'Үлкен ұшаққа арналған аэродромды тегісте.', rewardStars: 5 },
    ],
  },
  {
    vehicleType: 'mixer',
    worldId: 'construction_city',
    badgeEmoji: '🌀',
    unlockStars: 5,
    tasks: [
      { ruTitle: 'Замес крепкого бетона', kzTitle: 'Берік бетон араластыру', ruBrief: 'Включи вращение барабана и смешай раствор.', kzBrief: 'Барабанды айналдырып бетон ерітіндісін дайында.', rewardStars: 3 },
      { ruTitle: 'Заливка опор нового моста', kzTitle: 'Жаңа көпір тіректерін құю', ruBrief: 'Подай бетон прямо в форму береговых опор.', kzBrief: 'Көпір тіректеріне бетон құй.', rewardStars: 4 },
      { ruTitle: 'Фундамент для больницы', kzTitle: 'Аурухана іргетасын құю', ruBrief: 'Залей основание городской клиники.', kzBrief: 'Қалалық емхана негізін құй.', rewardStars: 4 },
      { ruTitle: 'Строительство фонтана мечты', kzTitle: 'Арман субұрқағын құю', ruBrief: 'Обнови чашу главного городского фонтана.', kzBrief: 'Орталық субұрқақ тостағанын жаңарт.', rewardStars: 5 },
    ],
  },
  {
    vehicleType: 'police_car',
    worldId: 'family_city',
    badgeEmoji: '🚓',
    unlockStars: 0,
    tasks: [
      { ruTitle: 'Патруль у школьного перехода', kzTitle: 'Мектеп өткеліндегі патруль', ruBrief: 'Включи сирену и проверь безопасность перекрёстка.', kzBrief: 'Сиренаны қосып қиылыс қауіпсіздігін тексер.', rewardStars: 3 },
      { ruTitle: 'Возврат потерянного рюкзака', kzTitle: 'Жоғалған рюкзакты қайтару', ruBrief: 'Найди потерянную вещь в парке и отвези на пост.', kzBrief: 'Саябақтан жоғалған затты тауып бекетке апар.', rewardStars: 4 },
      { ruTitle: 'Сопровождение школьного автобуса', kzTitle: 'Мектеп автобусын шығарып салу', ruBrief: 'Проедь по кольцевой дороге впереди колонны.', kzBrief: 'Айналма жолмен автобус алдында жүріп өт.', rewardStars: 4 },
      { ruTitle: 'Ночное дежурство с мигалками', kzTitle: 'Түнгі кезекшілік', ruBrief: 'Освети фарами весь городской квартал.', kzBrief: 'Көлік шамдарымен бүкіл қала кварталын жарықтандыр.', rewardStars: 5 },
    ],
  },
  {
    vehicleType: 'ambulance',
    worldId: 'family_city',
    badgeEmoji: '🚑',
    unlockStars: 0,
    tasks: [
      { ruTitle: 'Витаминная аптечка в клинику', kzTitle: 'Клиникаға дәрі жеткізу', ruBrief: 'Привези набор помощи в Ветклинику.', kzBrief: 'Ветклиникаға алғашқы көмек жинағын әкел.', rewardStars: 3 },
      { ruTitle: 'Быстрый выезд на стадион', kzTitle: 'Стадионға жылдам жету', ruBrief: 'Проедь по маршруту без задержек и проверь аптечку.', kzBrief: 'Стадионға уақытында жетіп, дәрі қобдишасын тексер.', rewardStars: 4 },
      { ruTitle: 'Помощь пушистому щенку', kzTitle: 'Кішкентай күшікке көмек', ruBrief: 'Доставь щенка к доброму доктору Боне.', kzBrief: 'Күшікті мейірімді дәрігер Боняға жеткіз.', rewardStars: 4 },
      { ruTitle: 'Дежурство на городском празднике', kzTitle: 'Қала мерекесіндегі кезекшілік', ruBrief: 'Встань на пост рядом с главной площадью.', kzBrief: 'Бас алаң жанындағы кезекшілік орнына тұр.', rewardStars: 5 },
    ],
  },
  {
    vehicleType: 'tow_truck',
    worldId: 'transport',
    badgeEmoji: '🪝',
    unlockStars: 10,
    tasks: [
      { ruTitle: 'Помощь застрявшему трактору', kzTitle: 'Батқан тракторға көмек', ruBrief: 'Подцепи тросом трактор на просёлочной дороге.', kzBrief: 'Дала жолында қалған тракторды сүйреп шығар.', rewardStars: 4 },
      { ruTitle: 'Эвакуация на СТО автозавода', kzTitle: 'Автозауытқа жеткізу', ruBrief: 'Отвези гоночную машинку на техосмотр.', kzBrief: 'Жарыс көлігін техникалық тексеруге апар.', rewardStars: 4 },
      { ruTitle: 'Свободный перекрёсток', kzTitle: 'Қиылысты босату', ruBrief: 'Убери прицеп с главной полосы движения.', kzBrief: 'Негізгі жолдан тіркемені алып кет.', rewardStars: 4 },
      { ruTitle: 'Буксировка на крутой подъём', kzTitle: 'Тік өрге сүйреп шығару', ruBrief: 'Затяни грузовик на горную площадку.', kzBrief: 'Жүк көлігін тау алаңына сүйреп шығар.', rewardStars: 5 },
    ],
  },
  {
    vehicleType: 'tractor',
    worldId: 'farm',
    badgeEmoji: '🌾',
    unlockStars: 0,
    tasks: [
      { ruTitle: 'Вспашка грядок на ферме', kzTitle: 'Фермадағы жер жырту', ruBrief: 'Проедь вдоль огорода и подготовь почву.', kzBrief: 'Бақша бойымен жүріп, топырақты дайында.', rewardStars: 3 },
      { ruTitle: 'Перевозка тыкв и морковки', kzTitle: 'Асқабақ пен сәбіз тасу', ruBrief: 'Доставь свежий урожай в городской амбар.', kzBrief: 'Жаңа өнімді қалалық қоймаға жеткіз.', rewardStars: 4 },
      { ruTitle: 'Доставка сена коровам', kzTitle: 'Сиырларға шөп әкелу', ruBrief: 'Подвези рулоны сена к пастбищу Бурёнки.', kzBrief: 'Сиыр жайылымына шөп орамдарын апар.', rewardStars: 4 },
      { ruTitle: 'Полив дальнего сада', kzTitle: 'Алыс бақты суару', ruBrief: 'Привези бочку воды к яблоням на холме.', kzBrief: 'Төбедегі алма ағаштарына су бөшкесін әкел.', rewardStars: 5 },
    ],
  },
  {
    vehicleType: 'bus',
    worldId: 'family_city',
    badgeEmoji: '🚌',
    unlockStars: 0,
    tasks: [
      { ruTitle: 'Утренний рейс в школу', kzTitle: 'Мектепке таңғы рейс', ruBrief: 'Собери учеников с остановок и привези к звонку.', kzBrief: 'Аялдамалардан оқушыларды жинап мектепке жеткіз.', rewardStars: 3 },
      { ruTitle: 'Экскурсия в Долину динозавров', kzTitle: 'Динозаврлар алқабына саяхат', ruBrief: 'Отвези ребят посмотреть на длинношеего брахиозавра.', kzBrief: 'Балаларды брахиозаврды көруге апар.', rewardStars: 4 },
      { ruTitle: 'Рейс на стадион и в парк', kzTitle: 'Стадион мен саябаққа рейс', ruBrief: 'Проедь через 4 остановочных чекпоинта.', kzBrief: '4 аялдама қақпасынан уақытында өт.', rewardStars: 4 },
      { ruTitle: 'Вечерний маршрут домой', kzTitle: 'Үйге кешкі бағыт', ruBrief: 'Развези всех жителей города по уютным домикам.', kzBrief: 'Қала тұрғындарын жайлы үйлеріне жеткіз.', rewardStars: 5 },
    ],
  },
  {
    vehicleType: 'train',
    worldId: 'transport',
    badgeEmoji: '🚂',
    unlockStars: 12,
    tasks: [
      { ruTitle: 'Экспресс-доставка игрушек', kzTitle: 'Ойыншықтарды жедел жеткізу', ruBrief: 'Отправь волшебный состав по круговой магистрали.', kzBrief: 'Сиқырлы пойызды айналма жолмен жүргіз.', rewardStars: 4 },
      { ruTitle: 'Тяжёлый вагон с рудой', kzTitle: 'Кен тиелген ауыр вагон', ruBrief: 'Привези ресурсы из шахты в Мастерскую блоков.', kzBrief: 'Кеніштен ресурстарды Блок шеберханасына жеткіз.', rewardStars: 4 },
      { ruTitle: 'Вокзал Дружбы без опозданий', kzTitle: 'Достық вокзалына кешікпей жету', ruBrief: 'Пройди все контрольные семафоры на пути.', kzBrief: 'Жолдағы барлық бағдаршамдардан өт.', rewardStars: 5 },
      { ruTitle: 'Ночной сияющий экспресс', kzTitle: 'Түнгі жарқыраған экспресс', ruBrief: 'Зажги прожектор паровоза и проедь туннель.', kzBrief: 'Паровоз шамын жағып туннельден өт.', rewardStars: 5 },
    ],
  },
  {
    vehicleType: 'plane',
    worldId: 'transport',
    badgeEmoji: '✈️',
    unlockStars: 15,
    tasks: [
      { ruTitle: 'Почта на далёкий остров', kzTitle: 'Алыс аралға пошта жеткізу', ruBrief: 'Взлети над городом и доставь письма друзьям.', kzBrief: 'Қала үстінен ұшып достарға хат жеткіз.', rewardStars: 4 },
      { ruTitle: 'Полёт сквозь радужные кольца', kzTitle: 'Кемпірқосақ сақиналарынан өту', ruBrief: 'Пролети через воздушные ворота над трассой.', kzBrief: 'Трасса үстіндегі әуе қақпаларынан ұшып өт.', rewardStars: 4 },
      { ruTitle: 'Доставка семян для Королевства', kzTitle: 'Патшалыққа тұқым жеткізу', ruBrief: 'Сбрось воздушную посылку с цветочными семенами.', kzBrief: 'Гүл тұқымдары бар әуе сәлемдемесін жеткіз.', rewardStars: 5 },
      { ruTitle: 'Кругосветный облёт 3× мира', kzTitle: '3× үлкен әлемді айналып ұшу', ruBrief: 'Облети все горы и реки вдоль дальнего горизонта.', kzBrief: 'Көкжиек бойындағы барлық таулар мен өзендерді айналып ұш.', rewardStars: 6 },
    ],
  },
  {
    vehicleType: 'helicopter',
    worldId: 'transport',
    badgeEmoji: '🚁',
    unlockStars: 15,
    tasks: [
      { ruTitle: 'Горная разведка с воздуха', kzTitle: 'Таулы аймақты әуеден барлау', ruBrief: 'Осмотри горные вершины с высоты птичьего полёта.', kzBrief: 'Тау шыңдарын биіктіктен бақыла.', rewardStars: 4 },
      { ruTitle: 'Спасение туриста на утёсе', kzTitle: 'Жартастағы саяхатшыны құтқару', ruBrief: 'Зависни над скалой и подбери исследователя.', kzBrief: 'Жартас үстінде қалықтап зерттеушіні алып кет.', rewardStars: 5 },
      { ruTitle: 'Посадка на вертолётную площадку', kzTitle: 'Тікұшақ алаңына қону', ruBrief: 'Точно сядь на знак H в Семейном городе.', kzBrief: 'Отбасылық қаладағы H белгісіне дәл қон.', rewardStars: 4 },
      { ruTitle: 'Мониторинг лесных рек', kzTitle: 'Орман өзендерін бақылау', ruBrief: 'Пролети вдоль русла реки от водопада до озера.', kzBrief: 'Сарқырамадан көлге дейінгі өзен бойымен ұш.', rewardStars: 5 },
    ],
  },
  {
    vehicleType: 'race_car',
    worldId: 'vehicle_factory',
    badgeEmoji: '🏎️',
    unlockStars: 0,
    tasks: [
      { ruTitle: 'Тест-драйв на треке завода', kzTitle: 'Зауыт трегінде сынақ жүргізу', ruBrief: 'Разгонись и пройди все 4 светящиеся арки трека!', kzBrief: 'Жылдамдық алып, 4 жарқыраған аркадан өт!', rewardStars: 3 },
      { ruTitle: 'Испытание супер-фар ночью', kzTitle: 'Түнде супер-шамдарды сынау', ruBrief: 'Проедь кольцо с включёнными фарами.', kzBrief: 'Жарық шамдарды қосып шеңбер бойымен жүр.', rewardStars: 4 },
      { ruTitle: 'Спринт от первого лица', kzTitle: '1-жақтан жылдам жарыс', ruBrief: 'Переключи камеру в кабину (V) и сделай круг!', kzBrief: 'Камераны кабинаға (V) ауыстырып шеңбер айналып шық!', rewardStars: 5 },
      { ruTitle: 'Финал Кубка Салима и Сафины', kzTitle: 'Салим мен Сафина кубогының финалы', ruBrief: 'Побей рекорд скорости и получи золотой кубок!', kzBrief: 'Жылдамдық рекордын жаңартып алтын кубок ал!', rewardStars: 6 },
    ],
  },
];

export const VEHICLE_MISSIONS: VehicleMissionSpec[] = VEHICLE_MISSION_TEMPLATES.flatMap(
  (group, groupIdx) =>
    group.tasks.map((task, taskIdx) => {
      const index = groupIdx * 4 + taskIdx + 1;
      return {
        id: `vm_${group.vehicleType}_${taskIdx + 1}`,
        index,
        vehicleType: group.vehicleType,
        worldId: group.worldId,
        badgeEmoji: group.badgeEmoji,
        unlockStars: group.unlockStars,
        rewardStars: task.rewardStars,
        ruTitle: task.ruTitle,
        kzTitle: task.kzTitle,
        ruBrief: task.ruBrief,
        kzBrief: task.kzBrief,
      };
    }),
);
