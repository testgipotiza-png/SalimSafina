import {
  BackpackToolId,
  BlockItem,
  BlockMaterialKind,
  BlockShape,
  SettledAnimalKind,
} from '../types/game';

export type BlockCategoryId =
  | 'stone_brick'
  | 'wood_roof'
  | 'castles_towers'
  | 'glass_light'
  | 'nature_decor'
  | 'roads_bridges';

export interface BlockCategoryMeta {
  id: BlockCategoryId;
  ru: string;
  kz: string;
}

export const BLOCK_CATEGORIES: BlockCategoryMeta[] = [
  { id: 'stone_brick', ru: 'Кирпичи и камень', kz: 'Кірпіш пен тас' },
  { id: 'wood_roof', ru: 'Дерево и крыши', kz: 'Ағаш пен шатыр' },
  { id: 'castles_towers', ru: 'Замки и башни', kz: 'Сарай мен мұнара' },
  { id: 'glass_light', ru: 'Стекло и свет', kz: 'Әйнек пен жарық' },
  { id: 'nature_decor', ru: 'Природа и декор', kz: 'Табиғат пен декор' },
  { id: 'roads_bridges', ru: 'Дороги и мосты', kz: 'Жол мен көпір' },
];

export interface BlockPaletteEntry {
  id: string;
  category: BlockCategoryId;
  shape: BlockShape;
  materialKind: BlockMaterialKind;
  defaultColor: string;
  ru: string;
  kz: string;
}

export const BLOCK_CATALOG_ITEMS: BlockPaletteEntry[] = [
  // Stone & Brick
  {
    id: 'cat_brick_1x1',
    category: 'stone_brick',
    shape: 'brick1x1',
    materialKind: 'brick',
    defaultColor: '#E15A3E',
    ru: 'Кирпич 1x1',
    kz: 'Кірпіш 1x1',
  },
  {
    id: 'cat_brick_2x1',
    category: 'stone_brick',
    shape: 'brick2x1',
    materialKind: 'brick',
    defaultColor: '#D97757',
    ru: 'Длинный блок',
    kz: 'Ұзын блок',
  },
  {
    id: 'cat_stone_cube',
    category: 'stone_brick',
    shape: 'brick1x1',
    materialKind: 'stone',
    defaultColor: '#94A3B8',
    ru: 'Камень стены',
    kz: 'Қабырға тасы',
  },
  {
    id: 'cat_stone_arch',
    category: 'stone_brick',
    shape: 'arch',
    materialKind: 'stone',
    defaultColor: '#CBD5E1',
    ru: 'Арка',
    kz: 'Арка',
  },

  // Wood & Roofs
  {
    id: 'cat_wood_cube',
    category: 'wood_roof',
    shape: 'brick1x1',
    materialKind: 'wood',
    defaultColor: '#B45309',
    ru: 'Деревянный брус',
    kz: 'Ағаш бөрене',
  },
  {
    id: 'cat_roof_tile',
    category: 'wood_roof',
    shape: 'roof_tile',
    materialKind: 'brick',
    defaultColor: '#EF4444',
    ru: 'Крыша-черепица',
    kz: 'Шатыр',
  },
  {
    id: 'cat_roof_slope',
    category: 'wood_roof',
    shape: 'slope',
    materialKind: 'wood',
    defaultColor: '#F97316',
    ru: 'Скат крыши',
    kz: 'Қиғаш шатыр',
  },
  {
    id: 'cat_stairs',
    category: 'wood_roof',
    shape: 'stairs',
    materialKind: 'wood',
    defaultColor: '#D97706',
    ru: 'Лесенка',
    kz: 'Баспалдақ',
  },

  // Castles & Towers
  {
    id: 'cat_battlement',
    category: 'castles_towers',
    shape: 'battlement',
    materialKind: 'stone',
    defaultColor: '#A855F7',
    ru: 'Зубец замка',
    kz: 'Сарай тісі',
  },
  {
    id: 'cat_column',
    category: 'castles_towers',
    shape: 'column',
    materialKind: 'stone',
    defaultColor: '#F8FAFC',
    ru: 'Колонна',
    kz: 'Бағана',
  },
  {
    id: 'cat_spire_cone',
    category: 'castles_towers',
    shape: 'cone',
    materialKind: 'gold',
    defaultColor: '#F59E0B',
    ru: 'Золотой шпиль',
    kz: 'Алтын мұнара ұшы',
  },
  {
    id: 'cat_door_gate',
    category: 'castles_towers',
    shape: 'door_gate',
    materialKind: 'wood',
    defaultColor: '#92400E',
    ru: 'Ворота / дверь',
    kz: 'Қақпа / есік',
  },

  // Glass & Light
  {
    id: 'cat_window_lit',
    category: 'glass_light',
    shape: 'window_lit',
    materialKind: 'glass',
    defaultColor: '#7DD3FC',
    ru: 'Тёплое окно',
    kz: 'Жарық терезе',
  },
  {
    id: 'cat_lantern',
    category: 'glass_light',
    shape: 'lantern',
    materialKind: 'gold',
    defaultColor: '#FACC15',
    ru: 'Фонарик-светильник',
    kz: 'Сиқырлы шам',
  },
  {
    id: 'cat_glass_cube',
    category: 'glass_light',
    shape: 'brick1x1',
    materialKind: 'glass',
    defaultColor: '#38BDF8',
    ru: 'Хрустальный блок',
    kz: 'Шыны блок',
  },
  {
    id: 'cat_gold_cube',
    category: 'glass_light',
    shape: 'brick1x1',
    materialKind: 'gold',
    defaultColor: '#FBBF24',
    ru: 'Золотой куб',
    kz: 'Алтын текше',
  },

  // Nature & Decor
  {
    id: 'cat_flower_bed',
    category: 'nature_decor',
    shape: 'flower_bed',
    materialKind: 'grass',
    defaultColor: '#22C55E',
    ru: 'Клумба с цветами',
    kz: 'Гүлзар',
  },
  {
    id: 'cat_pet_bed',
    category: 'nature_decor',
    shape: 'pet_bed',
    materialKind: 'plastic',
    defaultColor: '#EC4899',
    ru: 'Лежанка питомца',
    kz: 'Үй жануары төсегі',
  },
  {
    id: 'cat_chest_decor',
    category: 'nature_decor',
    shape: 'chest_decor',
    materialKind: 'wood',
    defaultColor: '#B45309',
    ru: 'Сундук / столик',
    kz: 'Сандық / үстел',
  },
  {
    id: 'cat_bush_cylinder',
    category: 'nature_decor',
    shape: 'cylinder',
    materialKind: 'grass',
    defaultColor: '#4ADE80',
    ru: 'Зелёный кустик',
    kz: 'Жасыл бұта',
  },

  // Roads & Bridges
  {
    id: 'cat_bridge_plank',
    category: 'roads_bridges',
    shape: 'bridge_plank',
    materialKind: 'wood',
    defaultColor: '#D97706',
    ru: 'Настил моста',
    kz: 'Көпір тақтайы',
  },
  {
    id: 'cat_fence',
    category: 'roads_bridges',
    shape: 'fence',
    materialKind: 'wood',
    defaultColor: '#F8FAFC',
    ru: 'Заборчик / перила',
    kz: 'Қоршау',
  },
  {
    id: 'cat_road_stone',
    category: 'roads_bridges',
    shape: 'brick2x1',
    materialKind: 'stone',
    defaultColor: '#64748B',
    ru: 'Дорожная плита',
    kz: 'Жол тақтасы',
  },
  {
    id: 'cat_lamp_post',
    category: 'roads_bridges',
    shape: 'lantern',
    materialKind: 'gold',
    defaultColor: '#FDE047',
    ru: 'Уличный фонарь',
    kz: 'Көше шамы',
  },
];

export interface BlueprintProject {
  id: string;
  ru: string;
  kz: string;
  hintRu: string;
  hintKz: string;
  blocks: Omit<BlockItem, 'id'>[];
}

export const ARCHITECT_BLUEPRINTS: BlueprintProject[] = [
  {
    id: 'bp_cozy_house',
    ru: 'Уютный домик',
    kz: 'Жайлы үйшік',
    hintRu: 'Стены с тёплым окном, дверь, крыша и фонарик у входа.',
    hintKz: 'Жылы терезелі қабырға, есік, шатыр және шам.',
    blocks: [
      { x: -1, y: 0, z: -1, rotationY: 0, colorHex: '#E15A3E', shape: 'brick1x1', materialKind: 'brick' },
      { x: 0, y: 0, z: -1, rotationY: 0, colorHex: '#E15A3E', shape: 'brick1x1', materialKind: 'brick' },
      { x: 1, y: 0, z: -1, rotationY: 0, colorHex: '#E15A3E', shape: 'brick1x1', materialKind: 'brick' },
      { x: -1, y: 0, z: 1, rotationY: 0, colorHex: '#E15A3E', shape: 'brick1x1', materialKind: 'brick' },
      { x: 0, y: 0, z: 1, rotationY: 0, colorHex: '#92400E', shape: 'door_gate', materialKind: 'wood' },
      { x: 1, y: 0, z: 1, rotationY: 0, colorHex: '#E15A3E', shape: 'brick1x1', materialKind: 'brick' },
      { x: -1, y: 1, z: -1, rotationY: 0, colorHex: '#F8FAFC', shape: 'brick1x1', materialKind: 'stone' },
      { x: 0, y: 1, z: -1, rotationY: 0, colorHex: '#7DD3FC', shape: 'window_lit', materialKind: 'glass', isGlowing: true },
      { x: 1, y: 1, z: -1, rotationY: 0, colorHex: '#F8FAFC', shape: 'brick1x1', materialKind: 'stone' },
      { x: -1, y: 1, z: 1, rotationY: 0, colorHex: '#7DD3FC', shape: 'window_lit', materialKind: 'glass', isGlowing: true },
      { x: 0, y: 1, z: 1, rotationY: 0, colorHex: '#F8FAFC', shape: 'brick1x1', materialKind: 'stone' },
      { x: 1, y: 1, z: 1, rotationY: 0, colorHex: '#7DD3FC', shape: 'window_lit', materialKind: 'glass', isGlowing: true },
      { x: -1, y: 2, z: 0, rotationY: 0, colorHex: '#EF4444', shape: 'roof_tile', materialKind: 'brick' },
      { x: 0, y: 2, z: 0, rotationY: 0, colorHex: '#EF4444', shape: 'roof_tile', materialKind: 'brick' },
      { x: 1, y: 2, z: 0, rotationY: 0, colorHex: '#EF4444', shape: 'roof_tile', materialKind: 'brick' },
      { x: 2, y: 0, z: 2, rotationY: 0, colorHex: '#FACC15', shape: 'lantern', materialKind: 'gold', isGlowing: true },
    ],
  },
  {
    id: 'bp_castle',
    ru: 'Сказочный замок',
    kz: 'Ертегі сарайы',
    hintRu: 'Четыре башни, арка ворот, зубцы и золотой шпиль.',
    hintKz: 'Төрт мұнара, қақпа аркасы, тістер және алтын ұш.',
    blocks: [
      { x: -2, y: 0, z: -2, rotationY: 0, colorHex: '#CBD5E1', shape: 'column', materialKind: 'stone' },
      { x: 2, y: 0, z: -2, rotationY: 0, colorHex: '#CBD5E1', shape: 'column', materialKind: 'stone' },
      { x: -2, y: 0, z: 2, rotationY: 0, colorHex: '#CBD5E1', shape: 'column', materialKind: 'stone' },
      { x: 2, y: 0, z: 2, rotationY: 0, colorHex: '#CBD5E1', shape: 'column', materialKind: 'stone' },
      { x: 0, y: 0, z: 2, rotationY: 0, colorHex: '#92400E', shape: 'door_gate', materialKind: 'wood' },
      { x: -2, y: 1, z: -2, rotationY: 0, colorHex: '#A855F7', shape: 'battlement', materialKind: 'stone' },
      { x: 2, y: 1, z: -2, rotationY: 0, colorHex: '#A855F7', shape: 'battlement', materialKind: 'stone' },
      { x: -2, y: 1, z: 2, rotationY: 0, colorHex: '#A855F7', shape: 'battlement', materialKind: 'stone' },
      { x: 2, y: 1, z: 2, rotationY: 0, colorHex: '#A855F7', shape: 'battlement', materialKind: 'stone' },
      { x: 0, y: 1, z: 2, rotationY: 0, colorHex: '#CBD5E1', shape: 'arch', materialKind: 'stone' },
      { x: -2, y: 2, z: -2, rotationY: 0, colorHex: '#EC4899', shape: 'cone', materialKind: 'gold' },
      { x: 2, y: 2, z: -2, rotationY: 0, colorHex: '#EC4899', shape: 'cone', materialKind: 'gold' },
      { x: -2, y: 2, z: 2, rotationY: 0, colorHex: '#EC4899', shape: 'cone', materialKind: 'gold' },
      { x: 2, y: 2, z: 2, rotationY: 0, colorHex: '#EC4899', shape: 'cone', materialKind: 'gold' },
      { x: 0, y: 0, z: 0, rotationY: 0, colorHex: '#FACC15', shape: 'lantern', materialKind: 'gold', isGlowing: true },
    ],
  },
  {
    id: 'bp_tower',
    ru: 'Маяк и башня',
    kz: 'Мұнара мен маяк',
    hintRu: 'Высокая башня с колоннами и ярким фонарём сверху.',
    hintKz: 'Биік мұнара және төбесіндегі жарқын шам.',
    blocks: [
      { x: 0, y: 0, z: 0, rotationY: 0, colorHex: '#64748B', shape: 'column', materialKind: 'stone' },
      { x: 0, y: 1, z: 0, rotationY: 0, colorHex: '#3B82F6', shape: 'window_lit', materialKind: 'glass', isGlowing: true },
      { x: 0, y: 2, z: 0, rotationY: 0, colorHex: '#64748B', shape: 'column', materialKind: 'stone' },
      { x: 0, y: 3, z: 0, rotationY: 0, colorHex: '#FACC15', shape: 'lantern', materialKind: 'gold', isGlowing: true },
      { x: 0, y: 4, z: 0, rotationY: 0, colorHex: '#EF4444', shape: 'cone', materialKind: 'gold' },
      { x: -1, y: 0, z: 0, rotationY: 0, colorHex: '#D97706', shape: 'stairs', materialKind: 'wood' },
      { x: 1, y: 0, z: 0, rotationY: 0, colorHex: '#22C55E', shape: 'flower_bed', materialKind: 'grass' },
    ],
  },
  {
    id: 'bp_bridge',
    ru: 'Мост через реку',
    kz: 'Өзен көпірі',
    hintRu: 'Прочный настил с перилами и фонариками по краям.',
    hintKz: 'Қоршауы мен шамдары бар берік көпір.',
    blocks: [
      { x: -2, y: 0, z: 0, rotationY: 0, colorHex: '#D97706', shape: 'stairs', materialKind: 'wood' },
      { x: -1, y: 0, z: 0, rotationY: 0, colorHex: '#D97706', shape: 'bridge_plank', materialKind: 'wood' },
      { x: 0, y: 0, z: 0, rotationY: 0, colorHex: '#D97706', shape: 'bridge_plank', materialKind: 'wood' },
      { x: 1, y: 0, z: 0, rotationY: 0, colorHex: '#D97706', shape: 'bridge_plank', materialKind: 'wood' },
      { x: 2, y: 0, z: 0, rotationY: Math.PI, colorHex: '#D97706', shape: 'stairs', materialKind: 'wood' },
      { x: -1, y: 1, z: -1, rotationY: 0, colorHex: '#F8FAFC', shape: 'fence', materialKind: 'wood' },
      { x: 1, y: 1, z: -1, rotationY: 0, colorHex: '#F8FAFC', shape: 'fence', materialKind: 'wood' },
      { x: 0, y: 1, z: 1, rotationY: 0, colorHex: '#FACC15', shape: 'lantern', materialKind: 'gold', isGlowing: true },
    ],
  },
  {
    id: 'bp_pet_house',
    ru: 'Домик для питомцев',
    kz: 'Жануарлар үйшігі',
    hintRu: 'Уютная будка, лежанка, клумба и сундук с угощением.',
    hintKz: 'Жылы үйшік, төсек, гүлзар және дәмді тағам сандығы.',
    blocks: [
      { x: 0, y: 0, z: 0, rotationY: 0, colorHex: '#EC4899', shape: 'pet_bed', materialKind: 'plastic' },
      { x: 0, y: 0, z: -1, rotationY: 0, colorHex: '#B45309', shape: 'brick2x1', materialKind: 'wood' },
      { x: 0, y: 1, z: -1, rotationY: 0, colorHex: '#F97316', shape: 'roof_tile', materialKind: 'brick' },
      { x: -1, y: 0, z: 0, rotationY: 0, colorHex: '#22C55E', shape: 'flower_bed', materialKind: 'grass' },
      { x: 1, y: 0, z: 0, rotationY: 0, colorHex: '#B45309', shape: 'chest_decor', materialKind: 'wood' },
    ],
  },
  {
    id: 'bp_watchtower',
    ru: 'Смотровая вышка',
    kz: 'Бақылау мұнарасы',
    hintRu: 'Лесенка вверх, деревянная площадка и огоньки на башне.',
    hintKz: 'Жоғары шығатын баспалдақ, алаңқай және шам.',
    blocks: [
      { x: -1, y: 0, z: 0, rotationY: 0, colorHex: '#D97706', shape: 'stairs', materialKind: 'wood' },
      { x: 0, y: 0, z: 0, rotationY: 0, colorHex: '#92400E', shape: 'column', materialKind: 'wood' },
      { x: 0, y: 1, z: 0, rotationY: 0, colorHex: '#D97706', shape: 'bridge_plank', materialKind: 'wood' },
      { x: 0, y: 2, z: 0, rotationY: 0, colorHex: '#FACC15', shape: 'lantern', materialKind: 'gold', isGlowing: true },
      { x: 1, y: 0, z: 0, rotationY: 0, colorHex: '#F8FAFC', shape: 'fence', materialKind: 'wood' },
    ],
  },
];

export interface BackpackToolMeta {
  id: BackpackToolId;
  ru: string;
  kz: string;
  descRu: string;
  descKz: string;
  unlockStars: number;
  accentHex: string;
}

export const BACKPACK_TOOLS: BackpackToolMeta[] = [
  {
    id: 'magic_lantern',
    ru: 'Волшебный фонарь',
    kz: 'Сиқырлы шам',
    descRu: 'Освещает ночь вокруг героя и подсвечивает сундуки!',
    descKz: 'Түнде жолды жарық қылады және сандықтарды табады!',
    unlockStars: 0,
    accentHex: '#F59E0B',
  },
  {
    id: 'jet_wings',
    ru: 'Реактивные крылья',
    kz: 'Жылдам қанаттар',
    descRu: 'Даёт высокий прыжок и плавное парение над башнями!',
    descKz: 'Биік секіруге және мұнара үстінен қалықтауға көмектеседі!',
    unlockStars: 0,
    accentHex: '#38BDF8',
  },
  {
    id: 'golden_trowel',
    ru: 'Золотой мастерок',
    kz: 'Алтын қалақ',
    descRu: 'Ставит стену сразу из 3 блоков одним касанием!',
    descKz: 'Бір басқанда 3 блоктан қабырға тұрғызады!',
    unlockStars: 0,
    accentHex: '#FBBF24',
  },
  {
    id: 'lumi_watering_can',
    ru: 'Лейка Люми',
    kz: 'Люмидің сусепкіші',
    descRu: 'Раскрывает цветы вокруг и дарит радужные искры!',
    descKz: 'Айналадағы гүлдерді ашып, кемпірқосақ ұшқынын шашады!',
    unlockStars: 0,
    accentHex: '#EC4899',
  },
  {
    id: 'explorer_key_compass',
    ru: 'Ключ и Компас',
    kz: 'Кілт пен Компас',
    descRu: 'Показывает луч к ближайшей звезде или маяку задания!',
    descKz: 'Ең жақын жұлдыз бен тапсырмаға бағыт көрсетеді!',
    unlockStars: 15,
    accentHex: '#8B5CF6',
  },
];

export interface SettleableAnimalMeta {
  kind: SettledAnimalKind;
  ru: string;
  kz: string;
  treatRu: string;
  treatKz: string;
  hintRu: string;
  hintKz: string;
  colorHex: string;
}

export const SETTLEABLE_ANIMALS: SettleableAnimalMeta[] = [
  {
    kind: 'puppy',
    ru: 'Щенок',
    kz: 'Күшік',
    treatRu: 'Погладить и дать косточку',
    treatKz: 'Сипау және сүйек беру',
    hintRu: 'Гав! Давай построим рядом тёплый домик или фонарик, чтобы мне было уютно!',
    hintKz: 'Арс-арс! Жаныма жылы үйшік пен шам орнатайықшы!',
    colorHex: '#D97706',
  },
  {
    kind: 'cat',
    ru: 'Котёнок',
    kz: 'Мысық',
    treatRu: 'Погладить и угостить молочком',
    treatKz: 'Сипау және сүт беру',
    hintRu: 'Мур-мур! На башне сверху так красиво — попробуй поставить окошко!',
    hintKz: 'Мияу! Мұнара басына жарық терезе қойып көрші!',
    colorHex: '#FB923C',
  },
  {
    kind: 'sheep',
    ru: 'Овечка',
    kz: 'Қозы',
    treatRu: 'Угостить клевером',
    treatKz: 'Жоңышқа беру',
    hintRu: 'Бе-е! Посади рядом клумбу с цветами, я буду её охранять!',
    hintKz: 'Мә-ә! Жаныма гүлзар отырғызшы, мен оны күзетейін!',
    colorHex: '#F8FAFC',
  },
  {
    kind: 'horse',
    ru: 'Лошадка',
    kz: 'Құлыншақ',
    treatRu: 'Дать сладкое яблоко',
    treatKz: 'Тәтті алма беру',
    hintRu: 'И-го-го! Построй заборчик и мост, и я поскачу прямо к замку!',
    hintKz: 'И-һо-һо! Қоршау мен көпір салсақ, сарайға шауып жетемін!',
    colorHex: '#B45309',
  },
  {
    kind: 'rabbit',
    ru: 'Кролик',
    kz: 'Қоян',
    treatRu: 'Угостить морковкой',
    treatKz: 'Сәбіз беру',
    hintRu: 'Прыг-скок! Надень реактивные крылья из рюкзака и прыгни со мной!',
    hintKz: 'Секірейік! Сөмкеден қанатты киіп, бірге секір!',
    colorHex: '#FBCFE8',
  },
  {
    kind: 'dino',
    ru: 'Динозаврик',
    kz: 'Динозаврик',
    treatRu: 'Почесать за ушком',
    treatKz: 'Құлағынан сипау',
    hintRu: 'Р-р-мяу! Золотым мастерком можно быстро сложить замок из башен!',
    hintKz: 'Ар-р! Алтын қалақпен сарайды тез тұрғызуға болады!',
    colorHex: '#10B981',
  },
  {
    kind: 'unicorn',
    ru: 'Единорог',
    kz: 'Жалғызмүйіз',
    treatRu: 'Погладить гриву',
    treatKz: 'Жалын сипау',
    hintRu: 'Возьми лейку Люми — тогда все бутоны откроются радужным светом!',
    hintKz: 'Люмидің сусепкішін ал — барлық гүл кемпірқосақ нұрымен ашылады!',
    colorHex: '#EC4899',
  },
  {
    kind: 'bird',
    ru: 'Птичка',
    kz: 'Құс',
    treatRu: 'Насыпать зёрнышек',
    treatKz: 'Дән шашу',
    hintRu: 'Чик-чирик! Я вижу звёздочку сверху — включай режим камеры «Сверху»!',
    hintKz: 'Шиқ-шиқ! Жоғарыдан жұлдыздар көрінеді!',
    colorHex: '#38BDF8',
  },
  {
    kind: 'fish',
    ru: 'Рыбка',
    kz: 'Балық',
    treatRu: 'Пустить пузырьки',
    treatKz: 'Көпіршік үрлеу',
    hintRu: 'Буль-буль! Построй мостик над водой, чтобы друзья могли перейти!',
    hintKz: 'Бүлкіл-бүлкіл! Достар өтуі үшін су үстіне көпір сал!',
    colorHex: '#06B6D4',
  },
];
