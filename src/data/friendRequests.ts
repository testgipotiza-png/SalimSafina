import { BuildingType, WorldId } from '../types/game';

export type FoodTreatId = 'berries' | 'apple' | 'carrot' | 'milk_treat';

export type VillagerRole = 'builder' | 'gardener' | 'baker' | 'captain';

export type FriendRequestKind =
  | 'feed'
  | 'pet'
  | 'build_house'
  | 'build_castle'
  | 'build_tower'
  | 'build_bridge'
  | 'build_car'
  | 'find_stars';

export interface FoodTreatMeta {
  id: FoodTreatId;
  emoji: string;
  ru: string;
  kz: string;
  colorClass: string;
}

export const FOOD_TREATS: FoodTreatMeta[] = [
  {
    id: 'berries',
    emoji: '🍓',
    ru: 'Ягодки',
    kz: 'Жидектер',
    colorClass: 'bg-rose-100 border-rose-300 text-rose-900',
  },
  {
    id: 'apple',
    emoji: '🍎',
    ru: 'Яблоко',
    kz: 'Алма',
    colorClass: 'bg-red-100 border-red-300 text-red-900',
  },
  {
    id: 'carrot',
    emoji: '🥕',
    ru: 'Морковка',
    kz: 'Сәбіз',
    colorClass: 'bg-orange-100 border-orange-300 text-orange-900',
  },
  {
    id: 'milk_treat',
    emoji: '🧁',
    ru: 'Вкусняшка',
    kz: 'Тәтті дәм',
    colorClass: 'bg-amber-100 border-amber-300 text-amber-900',
  },
];

export interface WorldFriendSpec {
  id: string;
  entityType: 'villager' | 'animal';
  kind: VillagerRole | 'dino' | 'unicorn' | 'puppy' | 'cat' | 'cow' | 'rabbit' | 'sheep' | 'horse' | 'dolphin';
  worldId: WorldId;
  x: number;
  z: number;
  ruName: string;
  kzName: string;
  requestKind: FriendRequestKind;
  requestRu: string;
  requestKz: string;
  happyRu: string;
  happyKz: string;
  favoriteFood?: FoodTreatId;
  requestedBuildingType?: BuildingType;
  requestedBlueprintId?: string;
}

export const WORLD_FRIENDS: WorldFriendSpec[] = [
  // Family City
  {
    id: 'fc_builder_arman',
    entityType: 'villager',
    kind: 'builder',
    worldId: 'family_city',
    x: -3.8,
    z: -1.8,
    ruName: 'Мастер Арман',
    kzName: 'Шебер Арман',
    requestKind: 'build_house',
    requestRu: 'Привет! Поможешь построить новый уютный домик на площади?',
    requestKz: 'Сәлем! Алаңда жаңа жайлы үй салуға көмектесесің бе?',
    happyRu: 'Ура! Город стал ещё красивее и добрее!',
    happyKz: 'Алақай! Қаламыз одан сайын әдемі болды!',
    requestedBuildingType: 'salim_house',
  },
  {
    id: 'fc_baker_alya',
    entityType: 'villager',
    kind: 'baker',
    worldId: 'family_city',
    x: 4.1,
    z: -2.0,
    ruName: 'Кондитер Алия',
    kzName: 'Аспаз Әлия',
    requestKind: 'feed',
    requestRu: 'Я испекла ягодные пирожки, а котик просит угощение! Покормим?',
    requestKz: 'Мен жидекті бәліш пісірдім, мысық дәм сұрап тұр! Тамақтандырайық па?',
    happyRu: 'Ммм, как вкусно! Спасибо, маленький друг!',
    happyKz: 'Ммм, қандай дәмді! Рақмет, кішкентай дос!',
    favoriteFood: 'milk_treat',
  },
  {
    id: 'fc_cat_murka',
    entityType: 'animal',
    kind: 'cat',
    worldId: 'family_city',
    x: 3.2,
    z: 2.8,
    ruName: 'Кошечка Мурка',
    kzName: 'Мурка мысық',
    requestKind: 'pet',
    requestRu: 'Мяу! Погладь меня или угости вкусняшкой!',
    requestKz: 'Мияу! Мені сипала немесе дәмді нәрсе берші!',
    happyRu: 'Мур-мур! Как приятно играть вместе!',
    happyKz: 'Пыр-пыр! Бірге ойнаған сондай жақсы!',
    favoriteFood: 'milk_treat',
  },

  // Dino Valley
  {
    id: 'dv_dino_trixy',
    entityType: 'animal',
    kind: 'dino',
    worldId: 'dino_valley',
    x: -5.2,
    z: 1.8,
    ruName: 'Трицератопс Трикси',
    kzName: 'Трикси динозавры',
    requestKind: 'feed',
    requestRu: 'Ррр-мяк! Очень хочется хрустящего яблочка или морковки!',
    requestKz: 'Ррр! Қытырлақ алма немесе сәбіз жегім келеді!',
    happyRu: 'Хрум-хрум! Сила динозавра заряжена на максимум!',
    happyKz: 'Қырт-қырт! Динозавр күші толды!',
    favoriteFood: 'apple',
  },
  {
    id: 'dv_gardener_dana',
    entityType: 'villager',
    kind: 'gardener',
    worldId: 'dino_valley',
    x: 2.8,
    z: 2.2,
    ruName: 'Исследователь Дана',
    kzName: 'Зерттеуші Дана',
    requestKind: 'build_bridge',
    requestRu: 'Малыш Дино ждёт на другом берегу! Нажми на маячок у реки!',
    requestKz: 'Балапан Дино арғы жағада күтіп тұр! Өзен маңындағы белгіні бас!',
    happyRu: 'Здорово! Мостик поможет всем друзьям перейти реку!',
    happyKz: 'Тамаша! Көпір барлық достарға өзеннен өтуге көмектеседі!',
  },

  // Magic Kingdom
  {
    id: 'mk_unicorn_spark',
    entityType: 'animal',
    kind: 'unicorn',
    worldId: 'magic_kingdom',
    x: 3.5,
    z: -2.0,
    ruName: 'Единорог Лучик',
    kzName: 'Шұғыла жалғызмүйіз',
    requestKind: 'pet',
    requestRu: 'Погладь мою гриву и угости волшебными ягодками!',
    requestKz: 'Жалымнан сипап, сиқырлы жидектер берші!',
    happyRu: 'Иии-го-го! Радуга засияла ещё ярче!',
    happyKz: 'Иии-го-го! Кемпірқосақ одан да жарқырай түсті!',
    favoriteFood: 'berries',
  },
  {
    id: 'mk_baker_malika',
    entityType: 'villager',
    kind: 'gardener',
    worldId: 'magic_kingdom',
    x: -3.6,
    z: -1.6,
    ruName: 'Хранительница Сада Малика',
    kzName: 'Бақ сақтаушы Мәлика',
    requestKind: 'find_stars',
    requestRu: 'Помоги разбудить волшебные бутоны и собрать звёздочки!',
    requestKz: 'Сиқырлы гүлдерді оятып, жұлдыздарды жинауға көмектес!',
    happyRu: 'Волшебный сад расцвёл благодаря тебе!',
    happyKz: 'Сенің арқаңда сиқырлы бақ гүлдеді!',
  },

  // Construction City
  {
    id: 'cc_builder_timur',
    entityType: 'villager',
    kind: 'builder',
    worldId: 'construction_city',
    x: -4.8,
    z: 0.4,
    ruName: 'Прораб Тимур',
    kzName: 'Құрылысшы Тимур',
    requestKind: 'build_castle',
    requestRu: 'У нас грандиозная стройка! Построй башню или замок для жителей!',
    requestKz: 'Үлкен құрылыс! Тұрғындарға мұнара немесе қамал салып берші!',
    happyRu: 'Отличная работа, главный архитектор!',
    happyKz: 'Керемет жұмыс, бас сәулетші!',
    requestedBuildingType: 'castle',
  },

  // Block Workshop (Voxel World)
  {
    id: 'bw_builder_master',
    entityType: 'villager',
    kind: 'builder',
    worldId: 'block_workshop',
    x: -4.2,
    z: 2.2,
    ruName: 'Мастер Кубиков',
    kzName: 'Текше шебері',
    requestKind: 'build_house',
    requestRu: 'Привет! Построишь уютный домик из блоков или по чертежу?',
    requestKz: 'Сәлем! Блоктардан немесе сызба бойынша жайлы үй саласың ба?',
    happyRu: 'Браво! Настоящий шедевр из блоков!',
    happyKz: 'Жарайсың! Блоктардан жасалған нағыз ғажап!',
    requestedBlueprintId: 'bp_cozy_cottage',
  },
  {
    id: 'bw_rabbit_hop',
    entityType: 'animal',
    kind: 'rabbit',
    worldId: 'block_workshop',
    x: 4.5,
    z: 2.0,
    ruName: 'Кролик Прыг-Скок',
    kzName: 'Секіргіш қоян',
    requestKind: 'feed',
    requestRu: 'Прыг-скок! Очень люблю сладкую морковку!',
    requestKz: 'Секір-секір! Тәтті сәбізді өте жақсы көремін!',
    happyRu: 'Ура! Теперь можно прыгать до самых облаков!',
    happyKz: 'Алақай! Енді бұлттарға дейін секіруге болады!',
    favoriteFood: 'carrot',
  },

  // Vehicle Factory & Transport
  {
    id: 'vf_captain_bulat',
    entityType: 'villager',
    kind: 'captain',
    worldId: 'vehicle_factory',
    x: -3.8,
    z: 2.8,
    ruName: 'Механик Булат',
    kzName: 'Механик Болат',
    requestKind: 'build_car',
    requestRu: 'Собери крутую машину и проедь через светящиеся ворота на треке!',
    requestKz: 'Керемет көлік жинап, жолдағы жарқыраған қақпалардан өтіп шық!',
    happyRu: 'Бип-бип! Машина просто молния!',
    happyKz: 'Бип-бип! Көлік найзағайдай жүйрік!',
  },
  {
    id: 'tr_captain_marat',
    entityType: 'villager',
    kind: 'captain',
    worldId: 'transport',
    x: -3.5,
    z: 2.5,
    ruName: 'Капитан Марат',
    kzName: 'Капитан Марат',
    requestKind: 'build_car',
    requestRu: 'Садись за руль и прокатись через все контрольные ворота!',
    requestKz: 'Рөлге отырып, барлық бақылау қақпаларынан өтіп көр!',
    happyRu: 'Прекрасное вождение! Вперёд к новым маршрутам!',
    happyKz: 'Тамаша жүргізу! Жаңа бағыттарға алға!',
  },

  // Farm
  {
    id: 'fm_cow_burenka',
    entityType: 'animal',
    kind: 'cow',
    worldId: 'farm',
    x: 3.8,
    z: -2.5,
    ruName: 'Коровка Звёздочка',
    kzName: 'Жұлдыз сиыр',
    requestKind: 'feed',
    requestRu: 'Муу! Угости меня свежей морковкой или яблоком!',
    requestKz: 'Мөө! Маған жаңа сәбіз немесе алма берші!',
    happyRu: 'Муу-спасибо! Молочко будет самым вкусным!',
    happyKz: 'Мөө-рақмет! Сүтіміз ең дәмді болады!',
    favoriteFood: 'carrot',
  },
  {
    id: 'fm_gardener_nur',
    entityType: 'villager',
    kind: 'gardener',
    worldId: 'farm',
    x: -2.8,
    z: -1.8,
    ruName: 'Фермер Нурлан',
    kzName: 'Фермер Нұрлан',
    requestKind: 'pet',
    requestRu: 'Позаботься о наших зверятах: погладь и покорми друзей!',
    requestKz: 'Жануарларға қамқорлық жаса: достарды сипап, тамақтандыр!',
    happyRu: 'Все зверята на ферме счастливы!',
    happyKz: 'Фермадағы барлық жануарлар бақытты!',
  },

  // Vet Clinic
  {
    id: 'vc_puppy_lucky',
    entityType: 'animal',
    kind: 'puppy',
    worldId: 'vet_clinic',
    x: 0,
    z: -2.8,
    ruName: 'Щенок Лаки',
    kzName: 'Лаки күшік',
    requestKind: 'pet',
    requestRu: 'Гав! Погладь меня по спинке и дай вкусняшку!',
    requestKz: 'Ауф! Арқамнан сипап, дәмді тәтті берші!',
    happyRu: 'Гав-гав! Я снова бодр и весел!',
    happyKz: 'Ауф-ауф! Мен қайтадан сергек және көңілдімін!',
    favoriteFood: 'milk_treat',
  },

  // Underwater & Space
  {
    id: 'uw_dolphin_blue',
    entityType: 'animal',
    kind: 'dolphin',
    worldId: 'underwater',
    x: 3.4,
    z: -2.4,
    ruName: 'Дельфин Аква',
    kzName: 'Аква дельфині',
    requestKind: 'pet',
    requestRu: 'Фью-фью! Поздоровайся с дельфином и открой морской сундук!',
    requestKz: 'Фью! Дельфинмен амандасып, теңіз сандығын аш!',
    happyRu: 'Буль-буль! Мы лучшие друзья океана!',
    happyKz: 'Бүл-бүл! Біз мұхиттың ең жақсы достарымыз!',
    favoriteFood: 'berries',
  },
  {
    id: 'sp_captain_astana',
    entityType: 'villager',
    kind: 'captain',
    worldId: 'space',
    x: -3.2,
    z: -2.0,
    ruName: 'Астронавт Айдын',
    kzName: 'Ғарышкер Айдын',
    requestKind: 'find_stars',
    requestRu: 'Пора зажечь звёзды и проверить нашу красную ракету!',
    requestKz: 'Жұлдыздарды жағып, қызыл зымыранды тексеретін уақыт келді!',
    happyRu: 'Космическая миссия выполнена на отлично!',
    happyKz: 'Ғарыш миссиясы тамаша орындалды!',
  },
];

export function getFriendsForWorld(worldId: WorldId): WorldFriendSpec[] {
  return WORLD_FRIENDS.filter((f) => f.worldId === worldId);
}

export function getFriendSpecById(id: string): WorldFriendSpec | undefined {
  return WORLD_FRIENDS.find((f) => f.id === id);
}

export function getRequestBubbleIcon(kind: FriendRequestKind): string {
  switch (kind) {
    case 'feed':
      return '🍓';
    case 'pet':
      return '❤️';
    case 'build_house':
      return '🏠';
    case 'build_castle':
      return '🏰';
    case 'build_tower':
      return '🗼';
    case 'build_bridge':
      return '🌉';
    case 'build_car':
      return '🚗';
    case 'find_stars':
      return '⭐';
    default:
      return '💬';
  }
}
