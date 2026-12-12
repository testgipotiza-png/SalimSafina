import { BlockItem, PlacedBuilding } from '../types/game';

export interface DinoSpecies {
  id: string;
  nameRu: string;
  nameKz: string;
  dietRu: string;
  dietKz: string;
  sizeLabel: string;
  factRu: string;
  factKz: string;
  colorHex: string;
}

export const DINO_ENCYCLOPEDIA: DinoSpecies[] = [
  {
    id: 'trex',
    nameRu: 'Тираннозавр',
    nameKz: 'Тираннозавр',
    dietRu: 'Любил быстрый бег',
    dietKz: 'Жылдам жүгіруді ұнатқан',
    sizeLabel: '12 м',
    factRu: 'У тираннозавра был огромный хвост, который помогал ему держать равновесие во время бега.',
    factKz: 'Тираннозаврдың үлкен құйрығы жүгірген кезде тепе-теңдікті сақтауға көмектескен.',
    colorHex: '#2E9F6A',
  },
  {
    id: 'triceratops',
    nameRu: 'Трицератопс',
    nameKz: 'Трицератопс',
    dietRu: 'Питался листьями и папоротниками',
    dietKz: 'Жапырақтар мен өсімдіктер жеген',
    sizeLabel: '9 м',
    factRu: 'На голове у трицератопса три крепких рога и большой костяной воротник для защиты.',
    factKz: 'Трицератопстың басында қорғануға арналған үш мықты мүйізі және үлкен жағасы болған.',
    colorHex: '#F59E0B',
  },
  {
    id: 'brachiosaurus',
    nameRu: 'Брахиозавр',
    nameKz: 'Брахиозавр',
    dietRu: 'Кушал листья с верхушек деревьев',
    dietKz: 'Ағаштың ең биік жапырақтарын жеген',
    sizeLabel: '25 м',
    factRu: 'Длинная шея брахиозавра помогала ему дотягиваться до самых сочных листьев на вершинах деревьев.',
    factKz: 'Брахиозаврдың ұзын мойны ең биік ағаштардың басындағы жапырақтарға жетуге мүмкіндік берген.',
    colorHex: '#3B82F6',
  },
  {
    id: 'stegosaurus',
    nameRu: 'Стегозавр',
    nameKz: 'Стегозавр',
    dietRu: 'Любил нежные побеги и траву',
    dietKz: 'Жұмсақ шөптермен қоректенген',
    sizeLabel: '9 м',
    factRu: 'Красивые пластины на спине стегозавра помогали ему согреваться на утреннем солнце.',
    factKz: 'Стегозаврдың арқасындағы әдемі пластиналары таңғы күн сәулесімен жылынуға көмектескен.',
    colorHex: '#EC4899',
  },
  {
    id: 'pteranodon',
    nameRu: 'Птеранодон',
    nameKz: 'Птеранодон',
    dietRu: 'Ловил рыбу над морем',
    dietKz: 'Теңіз үстінен балық аулаған',
    sizeLabel: '7 м (крылья)',
    factRu: 'Птеранодон умел долго парить высоко над океаном, расправив широкие крылья.',
    factKz: 'Птеранодон кең қанаттарын жайып, мұхит үстінде ұзақ қалықтап ұша алған.',
    colorHex: '#8B5CF6',
  },
  {
    id: 'velociraptor',
    nameRu: 'Велоцираптор',
    nameKz: 'Велоцираптор',
    dietRu: 'Был очень быстрым и ловким',
    dietKz: 'Өте жылдам әрі епті болған',
    sizeLabel: '2 м',
    factRu: 'Велоцираптор бегал быстрее всех в долине, а яркие перья помогали ему балансировать на поворотах.',
    factKz: 'Велоцираптор алқапта бәрінен жылдам жүгірген, ал қауырсындары бұрылыстарда тепе-теңдік сақтаған.',
    colorHex: '#F97316',
  },
  {
    id: 'ankylosaurus',
    nameRu: 'Анкилозавр',
    nameKz: 'Анкилозавр',
    dietRu: 'Питался мягкими кустами',
    dietKz: 'Жұмсақ бұталармен қоректенген',
    sizeLabel: '8 м',
    factRu: 'У анкилозавра была крепкая броня на спине и тяжёлая булава на конце хвоста для защиты.',
    factKz: 'Анкилозаврдың арқасында берік сауыт және қорғануға арналған шоқпар құйрығы болған.',
    colorHex: '#0D9488',
  },
];

export interface LearningCard {
  id: string;
  category: 'colors' | 'shapes' | 'numbers' | 'letters' | 'animals' | 'nature' | 'transport';
  ru: string;
  kz: string;
  symbol: string;
  colorHex: string;
}

export const LEARNING_CARDS: LearningCard[] = [
  // Colors
  { id: 'c_red', category: 'colors', ru: 'Красный', kz: 'Қызыл', symbol: '●', colorHex: '#EF4444' },
  { id: 'c_blue', category: 'colors', ru: 'Синий', kz: 'Көк', symbol: '●', colorHex: '#3B82F6' },
  { id: 'c_yellow', category: 'colors', ru: 'Жёлтый', kz: 'Сары', symbol: '●', colorHex: '#EAB308' },
  { id: 'c_green', category: 'colors', ru: 'Зелёный', kz: 'Жасыл', symbol: '●', colorHex: '#22C55E' },
  // Shapes
  { id: 's_circle', category: 'shapes', ru: 'Круг', kz: 'Шеңбер', symbol: '◯', colorHex: '#F97316' },
  { id: 's_square', category: 'shapes', ru: 'Квадрат', kz: 'Шаршы', symbol: '□', colorHex: '#0EA5E9' },
  { id: 's_triangle', category: 'shapes', ru: 'Треугольник', kz: 'Үшбұрыш', symbol: '△', colorHex: '#10B981' },
  { id: 's_star', category: 'shapes', ru: 'Звезда', kz: 'Жұлдыз', symbol: '★', colorHex: '#F59E0B' },
  // Numbers
  { id: 'n_1', category: 'numbers', ru: 'Один', kz: 'Бір', symbol: '1', colorHex: '#EC4899' },
  { id: 'n_2', category: 'numbers', ru: 'Два', kz: 'Екі', symbol: '2', colorHex: '#8B5CF6' },
  { id: 'n_3', category: 'numbers', ru: 'Три', kz: 'Үш', symbol: '3', colorHex: '#06B6D4' },
  { id: 'n_5', category: 'numbers', ru: 'Пять', kz: 'Бес', symbol: '5', colorHex: '#10B981' },
  // Letters
  { id: 'l_a', category: 'letters', ru: 'Буква А — Арбуз', kz: 'А әрпі — Алма', symbol: 'А', colorHex: '#EF4444' },
  { id: 'l_s', category: 'letters', ru: 'Буква С — Солнце', kz: 'С әрпі — Сәлем', symbol: 'С', colorHex: '#F59E0B' },
  { id: 'l_m', category: 'letters', ru: 'Буква М — Мама', kz: 'М әрпі — Мысық', symbol: 'М', colorHex: '#EC4899' },
  { id: 'l_q', category: 'letters', ru: 'Казахская Ә — Әже', kz: 'Ә әрпі — Әже', symbol: 'Ә', colorHex: '#6366F1' },
  // Animals
  { id: 'a_cat', category: 'animals', ru: 'Кошка', kz: 'Мысық', symbol: 'М', colorHex: '#F97316' },
  { id: 'a_horse', category: 'animals', ru: 'Лошадь', kz: 'Жылқы', symbol: 'Ж', colorHex: '#8B5CF6' },
  { id: 'a_rabbit', category: 'animals', ru: 'Кролик', kz: 'Қоян', symbol: 'Қ', colorHex: '#EC4899' },
  { id: 'a_fish', category: 'animals', ru: 'Рыбка', kz: 'Балық', symbol: 'Б', colorHex: '#06B6D4' },
  // Nature
  { id: 'nat_sun', category: 'nature', ru: 'Солнце', kz: 'Күн', symbol: '☀', colorHex: '#F59E0B' },
  { id: 'nat_tree', category: 'nature', ru: 'Дерево', kz: 'Ағаш', symbol: '♣', colorHex: '#16A34A' },
  { id: 'nat_water', category: 'nature', ru: 'Вода', kz: 'Су', symbol: '≈', colorHex: '#0284C7' },
  { id: 'nat_flower', category: 'nature', ru: 'Цветок', kz: 'Гүл', symbol: '✿', colorHex: '#DB2777' },
  // Transport
  { id: 't_car', category: 'transport', ru: 'Машина', kz: 'Көлік', symbol: '🚗', colorHex: '#EF4444' },
  { id: 't_train', category: 'transport', ru: 'Поезд', kz: 'Пойыз', symbol: '🚆', colorHex: '#3B82F6' },
  { id: 't_plane', category: 'transport', ru: 'Самолёт', kz: 'Ұшақ', symbol: '✈', colorHex: '#0EA5E9' },
  { id: 't_rocket', category: 'transport', ru: 'Ракета', kz: 'Зымыран', symbol: '🚀', colorHex: '#6366F1' },
];

export interface BlockTemplate {
  id: string;
  ru: string;
  kz: string;
  blocks: Omit<BlockItem, 'id'>[];
}

export const BLOCK_TEMPLATES: BlockTemplate[] = [
  {
    id: 'house',
    ru: 'Домик',
    kz: 'Үйшік',
    blocks: [
      { x: -1, y: 0, z: -1, rotationY: 0, colorHex: '#F59E0B', shape: 'brick1x1' },
      { x: 1, y: 0, z: -1, rotationY: 0, colorHex: '#F59E0B', shape: 'brick1x1' },
      { x: -1, y: 0, z: 1, rotationY: 0, colorHex: '#F59E0B', shape: 'brick1x1' },
      { x: 1, y: 0, z: 1, rotationY: 0, colorHex: '#F59E0B', shape: 'brick1x1' },
      { x: 0, y: 1, z: 0, rotationY: 0, colorHex: '#EF4444', shape: 'brick2x1' },
      { x: 0, y: 2, z: 0, rotationY: 0, colorHex: '#EF4444', shape: 'cone' },
    ],
  },
  {
    id: 'car',
    ru: 'Машина',
    kz: 'Көлік',
    blocks: [
      { x: -1, y: 0, z: -1, rotationY: 0, colorHex: '#1E293B', shape: 'cylinder' },
      { x: 1, y: 0, z: -1, rotationY: 0, colorHex: '#1E293B', shape: 'cylinder' },
      { x: -1, y: 0, z: 1, rotationY: 0, colorHex: '#1E293B', shape: 'cylinder' },
      { x: 1, y: 0, z: 1, rotationY: 0, colorHex: '#1E293B', shape: 'cylinder' },
      { x: 0, y: 1, z: 0, rotationY: 0, colorHex: '#EF4444', shape: 'brick2x1' },
      { x: 0, y: 2, z: 0, rotationY: 0, colorHex: '#38BDF8', shape: 'slope' },
    ],
  },
  {
    id: 'robot',
    ru: 'Робот',
    kz: 'Робот',
    blocks: [
      { x: -1, y: 0, z: 0, rotationY: 0, colorHex: '#3B82F6', shape: 'brick1x1' },
      { x: 1, y: 0, z: 0, rotationY: 0, colorHex: '#3B82F6', shape: 'brick1x1' },
      { x: 0, y: 1, z: 0, rotationY: 0, colorHex: '#6366F1', shape: 'brick2x1' },
      { x: -2, y: 1, z: 0, rotationY: 0, colorHex: '#F59E0B', shape: 'cylinder' },
      { x: 2, y: 1, z: 0, rotationY: 0, colorHex: '#F59E0B', shape: 'cylinder' },
      { x: 0, y: 2, z: 0, rotationY: 0, colorHex: '#22D3EE', shape: 'brick1x1' },
    ],
  },
  {
    id: 'dino',
    ru: 'Динозавр',
    kz: 'Динозавр',
    blocks: [
      { x: -1, y: 0, z: 0, rotationY: 0, colorHex: '#10B981', shape: 'brick1x1' },
      { x: 1, y: 0, z: 0, rotationY: 0, colorHex: '#10B981', shape: 'brick1x1' },
      { x: 0, y: 1, z: 0, rotationY: 0, colorHex: '#059669', shape: 'brick2x1' },
      { x: -2, y: 1, z: 0, rotationY: 0, colorHex: '#34D399', shape: 'slope' },
      { x: 2, y: 2, z: 0, rotationY: 0, colorHex: '#10B981', shape: 'brick1x1' },
      { x: 0, y: 2, z: 0, rotationY: 0, colorHex: '#F59E0B', shape: 'cone' },
    ],
  },
  {
    id: 'rocket',
    ru: 'Ракета',
    kz: 'Зымыран',
    blocks: [
      { x: -1, y: 0, z: 0, rotationY: 0, colorHex: '#EF4444', shape: 'slope' },
      { x: 1, y: 0, z: 0, rotationY: 0, colorHex: '#EF4444', shape: 'slope' },
      { x: 0, y: 0, z: 0, rotationY: 0, colorHex: '#F8FAFC', shape: 'cylinder' },
      { x: 0, y: 1, z: 0, rotationY: 0, colorHex: '#3B82F6', shape: 'cylinder' },
      { x: 0, y: 2, z: 0, rotationY: 0, colorHex: '#F8FAFC', shape: 'cylinder' },
      { x: 0, y: 3, z: 0, rotationY: 0, colorHex: '#EF4444', shape: 'cone' },
    ],
  },
  {
    id: 'castle',
    ru: 'Замок',
    kz: 'Сарай',
    blocks: [
      { x: -2, y: 0, z: 0, rotationY: 0, colorHex: '#EC4899', shape: 'cylinder' },
      { x: 2, y: 0, z: 0, rotationY: 0, colorHex: '#EC4899', shape: 'cylinder' },
      { x: 0, y: 0, z: 0, rotationY: 0, colorHex: '#F472B6', shape: 'arch' },
      { x: -2, y: 1, z: 0, rotationY: 0, colorHex: '#A855F7', shape: 'cone' },
      { x: 2, y: 1, z: 0, rotationY: 0, colorHex: '#A855F7', shape: 'cone' },
      { x: 0, y: 1, z: 0, rotationY: 0, colorHex: '#FBBF24', shape: 'cone' },
    ],
  },
  {
    id: 'plane',
    ru: 'Самолёт',
    kz: 'Ұшақ',
    blocks: [
      { x: 0, y: 0, z: 0, rotationY: 0, colorHex: '#0EA5E9', shape: 'brick2x1' },
      { x: 0, y: 0, z: -2, rotationY: 0, colorHex: '#38BDF8', shape: 'brick2x1' },
      { x: 0, y: 0, z: 2, rotationY: 0, colorHex: '#38BDF8', shape: 'brick2x1' },
      { x: -2, y: 1, z: 0, rotationY: 0, colorHex: '#F59E0B', shape: 'slope' },
      { x: 2, y: 0, z: 0, rotationY: 0, colorHex: '#FFFFFF', shape: 'cone' },
    ],
  },
  {
    id: 'ship',
    ru: 'Корабль',
    kz: 'Кеме',
    blocks: [
      { x: -1, y: 0, z: 0, rotationY: 0, colorHex: '#0284C7', shape: 'brick2x1' },
      { x: 1, y: 0, z: 0, rotationY: 0, colorHex: '#0284C7', shape: 'brick2x1' },
      { x: 0, y: 1, z: 0, rotationY: 0, colorHex: '#FFFFFF', shape: 'cylinder' },
      { x: 0, y: 2, z: 0, rotationY: 0, colorHex: '#EF4444', shape: 'cone' },
    ],
  },
  {
    id: 'tower',
    ru: 'Башня',
    kz: 'Мұнара',
    blocks: [
      { x: 0, y: 0, z: 0, rotationY: 0, colorHex: '#8B5CF6', shape: 'brick1x1' },
      { x: 0, y: 1, z: 0, rotationY: 0, colorHex: '#6366F1', shape: 'brick1x1' },
      { x: 0, y: 2, z: 0, rotationY: 0, colorHex: '#3B82F6', shape: 'brick1x1' },
      { x: 0, y: 3, z: 0, rotationY: 0, colorHex: '#F59E0B', shape: 'cone' },
    ],
  },
  {
    id: 'bridge',
    ru: 'Мост',
    kz: 'Көпір',
    blocks: [
      { x: -2, y: 0, z: 0, rotationY: 0, colorHex: '#64748B', shape: 'brick1x1' },
      { x: 2, y: 0, z: 0, rotationY: 0, colorHex: '#64748B', shape: 'brick1x1' },
      { x: 0, y: 0, z: 0, rotationY: 0, colorHex: '#94A3B8', shape: 'arch' },
      { x: 0, y: 1, z: 0, rotationY: 0, colorHex: '#F59E0B', shape: 'brick2x1' },
    ],
  },
];

export const INITIAL_CITY_BUILDINGS: PlacedBuilding[] = [
  {
    id: 'b_salim_home',
    buildingType: 'salim_house',
    worldId: 'family_city',
    label: 'Дом Салима / Салимнің үйі',
    x: -9,
    y: 0,
    z: -6,
    rotationY: 0.35,
    colorHex: '#3B82F6',
    scale: 1,
    createdBy: 'salim',
    updatedAt: 1,
  },
  {
    id: 'b_safina_home',
    buildingType: 'safina_house',
    worldId: 'family_city',
    label: 'Дом Сафины / Сафинаның үйі',
    x: 9,
    y: 0,
    z: -6,
    rotationY: -0.35,
    colorHex: '#EC4899',
    scale: 1,
    createdBy: 'safina',
    updatedAt: 1,
  },
  {
    id: 'b_shared_castle',
    buildingType: 'castle',
    worldId: 'family_city',
    label: 'Общий замок / Ортақ сарай',
    x: 0,
    y: 0,
    z: -12,
    rotationY: 0,
    colorHex: '#8B5CF6',
    scale: 1.15,
    createdBy: 'together',
    updatedAt: 1,
  },
  {
    id: 'b_park',
    buildingType: 'park',
    worldId: 'family_city',
    label: 'Семейный парк / Саябақ',
    x: -10,
    y: 0,
    z: 6,
    rotationY: 0,
    colorHex: '#22C55E',
    scale: 1,
    createdBy: 'together',
    updatedAt: 1,
  },
  {
    id: 'b_zoo',
    buildingType: 'zoo',
    worldId: 'family_city',
    label: 'Зоопарк / Хайуанаттар бағы',
    x: 10,
    y: 0,
    z: 6,
    rotationY: -0.4,
    colorHex: '#F59E0B',
    scale: 1,
    createdBy: 'together',
    updatedAt: 1,
  },
  {
    id: 'b_school',
    buildingType: 'school',
    worldId: 'family_city',
    label: 'Волшебная школа / Мектеп',
    x: -14,
    y: 0,
    z: 0,
    rotationY: 1.57,
    colorHex: '#EF4444',
    scale: 1,
    createdBy: 'salim',
    updatedAt: 1,
  },
  {
    id: 'b_playground',
    buildingType: 'playground',
    worldId: 'family_city',
    label: 'Детская площадка / Ойын алаңы',
    x: 14,
    y: 0,
    z: 0,
    rotationY: -1.57,
    colorHex: '#06B6D4',
    scale: 1,
    createdBy: 'safina',
    updatedAt: 1,
  },
];

export interface AdventureQuest {
  id: string;
  worldId: 'dino_valley' | 'magic_kingdom' | 'construction_city' | 'underwater' | 'space' | 'farm';
  titleRu: string;
  titleKz: string;
  descRu: string;
  descKz: string;
  rewardStars: number;
}

export const ADVENTURE_QUESTS: AdventureQuest[] = [
  {
    id: 'q_dino_egg',
    worldId: 'dino_valley',
    titleRu: 'Помочь малышу динозавру найти дом',
    titleKz: 'Кішкентай динозаврға үйін табуға көмектесу',
    descRu: 'Открой Долину динозавров и нажми на волшебные яйца динозавров!',
    descKz: 'Динозаврлар алқабын ашып, сиқырлы жұмыртқаларды бас!',
    rewardStars: 5,
  },
  {
    id: 'q_magic_flowers',
    worldId: 'magic_kingdom',
    titleRu: 'Вырастить волшебный сад с Люми',
    titleKz: 'Люмимен бірге сиқырлы бақ өсіру',
    descRu: 'Побывай в Волшебном королевстве и погладь единорога!',
    descKz: 'Сиқырлы патшалыққа барып, жалғызмүйізді сипа!',
    rewardStars: 5,
  },
  {
    id: 'q_build_bridge',
    worldId: 'construction_city',
    titleRu: 'Построить новый дом или мост',
    titleKz: 'Жаңа үй немесе көпір салу',
    descRu: 'Добавь новую постройку в Городе или в Мастерской блоков!',
    descKz: 'Қалаға немесе Блок шеберханасына жаңа ғимарат қос!',
    rewardStars: 5,
  },
  {
    id: 'q_ocean_treasure',
    worldId: 'underwater',
    titleRu: 'Найти морское сокровище с дельфином',
    titleKz: 'Дельфинмен бірге теңіз қазынасын табу',
    descRu: 'Погрузись в Подводный мир и открой сундук с сокровищами!',
    descKz: 'Су асты әлеміне түсіп, қазына сандығын аш!',
    rewardStars: 5,
  },
  {
    id: 'q_space_launch',
    worldId: 'space',
    titleRu: 'Полететь к планетам на ракете',
    titleKz: 'Зымыранмен ғаламшарларға ұшу',
    descRu: 'Исследуй планеты и запусти космический сигнал с Робозавром!',
    descKz: 'Ғалаламшарларды зерттеп, Робозаврмен ғарыштық белгі жібер!',
    rewardStars: 5,
  },
];
