import type { GuideCutItem, MeatProduct, ThemeMode } from '../types/butcher';

const BASE = import.meta.env.BASE_URL;

const IMG_RIBEYE = `${BASE}src/assets/images/hanwoo_ribeye_raw_1795045389718.jpg`;
const IMG_STRIPLOIN = `${BASE}src/assets/images/hanwoo_striploin_raw_1795045390046.jpg`;
const IMG_TENDERLOIN = `${BASE}src/assets/images/hanwoo_tenderloin_raw_1795045391048.jpg`;
const IMG_CHUCK_SLICES = `${BASE}src/assets/images/hanwoo_chuck_slices_1795045391597.jpg`;
const IMG_BRISKET_YUKHOE = `${BASE}src/assets/images/hanwoo_brisket_raw_1795045392312.jpg`;
const IMG_GALBISAL = `${BASE}src/assets/images/hanwoo_galbisal_raw_1795500938495.jpg`;
const IMG_TOP_BLADE = `${BASE}src/assets/images/hanwoo_top_blade_1795500939123.jpg`;
const IMG_YUKHOE_RAW = `${BASE}src/assets/images/hanwoo_yukhoe_raw_1795500940320.jpg`;
const IMG_PORK_BELLY = `${BASE}src/assets/images/pork_belly_slab_1795045392407.jpg`;
const IMG_PORK_SLICES = `${BASE}src/assets/images/pork_belly_slices_1795500941403.jpg`;
const IMG_PORK_COLLAR = `${BASE}src/assets/images/pork_collar_raw_1795045392537.jpg`;
const IMG_PORK_RIBS = `${BASE}src/assets/images/pork_ribs_raw_1795045392824.jpg`;

export const RAW_MEAT_DATABASE: MeatProduct[] = [
  {
    id: 1,
    cat: 'beef',
    name: {
      ko: '1++ 한우 암소 꽃등심 원육 블록',
      en: '1++ Hanwoo Cow Ribeye Raw Block',
      zh: '1++ 韩牛母牛眼肉原肉块',
      ja: '1++ 韓牛雌牛 リブロース生原肉ブロック',
      de: '1++ Hanwoo-Kuh Ribeye Rohblock',
      fr: 'Bloc de faux-filet cru de bœuf Hanwoo 1++',
      ru: 'Блок сырого рибая коров хану 1++',
    },
    origin: {
      ko: '국내산 한우 암소 · 1++ No.9',
      en: 'Korean Hanwoo Cow · 1++ No.9',
      zh: '韩国产韩牛母牛 · 1++ No.9',
      ja: '韓国産韓牛雌牛 · 1++ No.9',
      de: 'Koreanisches Hanwoo · 1++ No.9',
      fr: 'Bœuf Hanwoo coréen · 1++ No.9',
      ru: 'Корейская говядина хану · 1++ No.9',
    },
    weight: '500g 덩어리 블록',
    rate: '100g당 13,800원 (1kg 138,000원)',
    price: 69000,
    tag: '1++ No.9',
    image: IMG_RIBEYE,
  },
  {
    id: 2,
    cat: 'beef',
    name: {
      ko: '1++ 한우 암소 채끝 생육 덩어리',
      en: '1++ Hanwoo Cow Striploin Raw Cut',
      zh: '1++ 韩牛母牛西冷鲜肉块',
      ja: '1++ 韓牛雌牛 サーロイン生肉塊',
      de: '1++ Hanwoo Rumpsteak Rohstück',
      fr: 'Morceau de faux-filet cru Hanwoo 1++',
      ru: 'Кусок сырого стриплойна хану 1++',
    },
    origin: {
      ko: '국내산 한우 암소 · 1++ No.8~9',
      en: 'Korean Hanwoo Cow · 1++ No.8~9',
      zh: '韩国产韩牛母牛 · 1++ No.8~9',
      ja: '韓国産韓牛雌牛 · 1++ No.8~9',
      de: 'Koreanisches Hanwoo · 1++ No.8~9',
      fr: 'Bœuf Hanwoo coréen · 1++ No.8~9',
      ru: 'Корейская говядина хану · 1++ No.8~9',
    },
    weight: '400g 덩어리 블록',
    rate: '100g당 14,500원 (1kg 145,000원)',
    price: 58000,
    tag: 'BMS No.9',
    image: IMG_STRIPLOIN,
  },
  {
    id: 3,
    cat: 'beef',
    name: {
      ko: '1++ 한우 암소 안심 덩어리 (최상급)',
      en: '1++ Hanwoo Cow Tenderloin Raw Slab',
      zh: '1++ 韩牛母牛里脊原肉块',
      ja: '1++ 韓牛雌牛 ヒレ生原肉',
      de: '1++ Hanwoo Rinderfilet Rohblock',
      fr: 'Filet de bœuf Hanwoo cru 1++',
      ru: 'Вырезка коров хану сырая 1++',
    },
    origin: {
      ko: '국내산 한우 암소 · 1++ 등급',
      en: 'Korean Hanwoo Cow · 1++ Grade',
      zh: '韩国产韩牛母牛 · 1++级',
      ja: '韓国産韓牛雌牛 · 1++等級',
      de: 'Koreanisches Hanwoo · 1++',
      fr: 'Bœuf Hanwoo coréen · 1++',
      ru: 'Корейская говядина хану · 1++',
    },
    weight: '400g 덩어리 블록',
    rate: '100g당 16,500원 (1kg 165,000원)',
    price: 66000,
    tag: '극상 부드러움',
    image: IMG_TENDERLOIN,
  },
  {
    id: 4,
    cat: 'beef',
    name: {
      ko: '1++ 한우 암소 살치살 눈꽃 마블링 슬라이스',
      en: '1++ Hanwoo Cow Chuck Flap Raw Slices',
      zh: '1++ 韩牛母牛上脑雪花薄片',
      ja: '1++ 韓牛雌牛 ハネシタ生スライス',
      de: '1++ Hanwoo Chuck Flap Scheiben',
      fr: 'Tranches crues persillées de Hanwoo 1++',
      ru: 'Сырые мраморные слайсы хану 1++',
    },
    origin: {
      ko: '국내산 한우 암소 · 특수부위',
      en: 'Korean Hanwoo Cow · Prime Cut',
      zh: '韩国产韩牛母牛 · 特殊部位',
      ja: '韓国産韓牛雌牛 · 希少部位',
      de: 'Koreanisches Hanwoo · Edelteil',
      fr: 'Bœuf Hanwoo coréen · Coupe rare',
      ru: 'Корейская говядина хану · Редкий отруб',
    },
    weight: '300g 팩',
    rate: '100g당 18,000원 (1kg 180,000원)',
    price: 54000,
    tag: '눈꽃 마블링',
    image: IMG_CHUCK_SLICES,
  },
  {
    id: 5,
    cat: 'beef',
    name: {
      ko: '1++ 한우 암소 갈비살 생고기 원물',
      en: '1++ Hanwoo Rib Finger Raw Meat',
      zh: '1++ 韩牛母牛牛肋条原肉',
      ja: '1++ 韓牛雌牛 カルビ生原肉',
      de: '1++ Hanwoo Rippenfleisch roh',
      fr: 'Viande crue de côtes de Hanwoo 1++',
      ru: 'Сырое реберное мясо хану 1++',
    },
    origin: {
      ko: '국내산 한우 암소 · 당일 발골',
      en: 'Korean Hanwoo Cow · Freshly Deboned',
      zh: '韩国产韩牛母牛 · 当日剔骨',
      ja: '韓国産韓牛雌牛 · 当日解体',
      de: 'Koreanisches Hanwoo · Frisch entbeint',
      fr: 'Bœuf Hanwoo coréen · Désossé du jour',
      ru: 'Корейская говядина хану · Утренняя обвалка',
    },
    weight: '400g 기준',
    rate: '100g당 15,000원 (1kg 150,000원)',
    price: 60000,
    tag: '당일 발골',
    image: IMG_GALBISAL,
  },
  {
    id: 6,
    cat: 'beef',
    name: {
      ko: '1++ 한우 암소 양지 국거리 덩어리',
      en: '1++ Hanwoo Beef Brisket Stew Cut',
      zh: '1++ 韩牛母牛牛腩块(煲汤用)',
      ja: '1++ 韓牛雌牛 ヤンジ（スープ用ブロック）',
      de: '1++ Hanwoo Suppenfleisch',
      fr: 'Poitrine de bœuf Hanwoo pour potage',
      ru: 'Грудинка хану 1++ для супа',
    },
    origin: {
      ko: '국내산 한우 암소 · 국물·수육용',
      en: 'Korean Hanwoo Cow · Soup & Stew',
      zh: '韩国产韩牛母牛 · 煲汤专用',
      ja: '韓国産韓牛雌牛 · スープ・煮込み用',
      de: 'Koreanisches Hanwoo · Suppenstück',
      fr: 'Bœuf Hanwoo coréen · Pot-au-feu',
      ru: 'Корейская говядина хану · Для бульона',
    },
    weight: '500g 덩어리',
    rate: '100g당 6,800원 (1kg 68,000원)',
    price: 34000,
    tag: '진한 국물용',
    image: IMG_BRISKET_YUKHOE,
  },
  {
    id: 7,
    cat: 'beef',
    name: {
      ko: '1++ 한우 암소 부채살 생고기 블록',
      en: '1++ Hanwoo Top Blade Raw Steak Cut',
      zh: '1++ 韩牛母牛板腱原肉块',
      ja: '1++ 韓牛雌牛 ミスジ生ブロック',
      de: '1++ Hanwoo Schaufelstück roh',
      fr: 'Paleron cru de bœuf Hanwoo 1++',
      ru: 'Сырой топ-блейд хану 1++',
    },
    origin: {
      ko: '국내산 한우 암소 · 스테이크·구이용',
      en: 'Korean Hanwoo Cow · Steak Cut',
      zh: '韩国产韩牛母牛 · 煎烤原切',
      ja: '韓国産韓牛雌牛 · ステーキ用',
      de: 'Koreanisches Hanwoo · Steakschnitt',
      fr: 'Bœuf Hanwoo coréen · Coupe steak',
      ru: 'Корейская говядина хану · Для стейка',
    },
    weight: '300g 기준',
    rate: '100g당 13,000원 (1kg 130,000원)',
    price: 39000,
    tag: '특수부위',
    image: IMG_TOP_BLADE,
  },
  {
    id: 8,
    cat: 'beef',
    name: {
      ko: '1++ 한우 암소 당일도축 육회 우둔 생육',
      en: '1++ Hanwoo Raw Beef Tartare (Yukhoe Cut)',
      zh: '1++ 韩牛母牛鲜生牛肉片',
      ja: '1++ 韓牛雌牛 ユッケ用ウチモモ生肉',
      de: '1++ Hanwoo Rindertatar roh',
      fr: 'Viande crue pour tartare Hanwoo 1++',
      ru: 'Мясо для тартара хану сырое 1++',
    },
    origin: {
      ko: '국내산 한우 암소 · 당일 도축 생육',
      en: 'Korean Hanwoo Cow · Today Slaughtered',
      zh: '韩国产韩牛母牛 · 当日屠宰',
      ja: '韓国産韓牛雌牛 · 当日屠畜',
      de: 'Koreanisches Hanwoo · Tagesfrisch',
      fr: 'Bœuf Hanwoo coréen · Abattu du jour',
      ru: 'Корейская говядина хану · Дневной убой',
    },
    weight: '300g 덩어리',
    rate: '100g당 7,500원 (1kg 75,000원)',
    price: 22500,
    tag: '당일 도축',
    image: IMG_YUKHOE_RAW,
  },
  {
    id: 9,
    cat: 'pork',
    name: {
      ko: '국내산 1등급 암돼지 통삼겹살 원육 덩어리',
      en: 'Grade 1 Female Pork Belly Raw Slab',
      zh: '韩国产1级母猪带皮五花肉块',
      ja: '国産1等級雌豚 生サムギョプサル原肉塊',
      de: 'Schweinebauch Rohblock 1. Klasse',
      fr: 'Bloc de poitrine de porc crue 1re classe',
      ru: 'Блок сырой свиной грудинки 1 сорта',
    },
    origin: {
      ko: '국내산 1등급 한돈 · 암돼지 전용',
      en: 'Domestic Grade 1 Korean Pork',
      zh: '韩国产1级韩豚 · 精选母猪',
      ja: '韓国産1等級豚肉 · 雌豚限定',
      de: 'Koreanisches Schweinefleisch 1. Kl.',
      fr: 'Porc coréen 1re classe',
      ru: 'Корейская свинина 1 сорта',
    },
    weight: '1kg 통블록',
    rate: '100g당 2,800원 (1kg 28,000원)',
    price: 28000,
    tag: '바베큐 통블록',
    image: IMG_PORK_BELLY,
  },
  {
    id: 10,
    cat: 'pork',
    name: {
      ko: '국내산 1등급 암돼지 생삼겹살 슬라이스',
      en: 'Grade 1 Sliced Raw Pork Belly',
      zh: '韩国产1级母猪鲜五花肉片',
      ja: '国産1等級雌豚 スライスサムギョプサル',
      de: 'Frische Schweinebauchscheiben 1. Kl.',
      fr: 'Tranches de poitrine de porc crue',
      ru: 'Слайсы сырой свиной грудинки 1 сорта',
    },
    origin: {
      ko: '국내산 1등급 한돈 · 구이 맞춤 세절',
      en: 'Domestic Grade 1 Korean Pork · Sliced',
      zh: '韩国产1级韩豚 · 现切烤肉片',
      ja: '韓国産1等級豚肉 · 焼肉用スライス',
      de: 'Koreanisches Schweinefleisch 1. Kl.',
      fr: 'Porc coréen 1re classe',
      ru: 'Корейская свинина 1 сорта',
    },
    weight: '600g 팩',
    rate: '100g당 2,900원 (1kg 29,000원)',
    price: 17400,
    tag: '칼집 구이용',
    image: IMG_PORK_SLICES,
  },
  {
    id: 11,
    cat: 'pork',
    name: {
      ko: '국내산 1등급 암돼지 생목살 두툼 블록',
      en: 'Grade 1 Thick Raw Pork Collar Block',
      zh: '韩国产1级母猪厚切梅花肉块',
      ja: '国産1等級雌豚 厚切り生肩ロース',
      de: 'Frischer Schweinenacken Rohblock',
      fr: 'Échine de porc crue épaisse 1re classe',
      ru: 'Толстый блок сырой свиной шеи 1 сорта',
    },
    origin: {
      ko: '국내산 1등급 한돈 · 2.5cm 구이용',
      en: 'Domestic Grade 1 Korean Pork · Thick Cut',
      zh: '韩国产1级韩豚 · 2.5cm厚切',
      ja: '韓国産1等級豚肉 · 厚切り2.5cm',
      de: 'Koreanisches Schweinefleisch 1. Kl.',
      fr: 'Porc coréen 1re classe',
      ru: 'Корейская свинина 1 сорта',
    },
    weight: '600g 블록',
    rate: '100g당 2,650원 (1kg 26,500원)',
    price: 15900,
    tag: '소금구이용',
    image: IMG_PORK_COLLAR,
  },
  {
    id: 12,
    cat: 'pork',
    name: {
      ko: '국내산 1등급 암돼지 통등갈비 생원육',
      en: 'Grade 1 Raw Pork Spare Ribs',
      zh: '韩国产1级母猪原根生排骨',
      ja: '国産1等級雌豚 スペアリブ生原肉',
      de: 'Frische Spareribs vom Schwein roh',
      fr: 'Travers de porc crus 1re classe',
      ru: 'Сырые свиные ребрышки 1 сорта',
    },
    origin: {
      ko: '국내산 1등급 한돈 · 찜·바베큐용',
      en: 'Domestic Grade 1 Korean Pork · Ribs',
      zh: '韩国产1级韩豚 · 炖烤两用',
      ja: '韓国産1等級豚肉 · BBQ・煮込み用',
      de: 'Koreanisches Schweinefleisch 1. Kl.',
      fr: 'Porc coréen 1re classe',
      ru: 'Корейская свинина 1 сорта',
    },
    weight: '1kg 기준',
    rate: '100g당 2,500원 (1kg 25,000원)',
    price: 25000,
    tag: '생갈비 찜·구이',
    image: IMG_PORK_RIBS,
  },
];

export const BEEF_GUIDE_ITEMS: GuideCutItem[] = [
  {
    id: 'sirloin',
    label: '1. 1++ 꽃등심 원육',
    tag: '1++ No.9 마블링',
    title: '한우 암소 꽃등심',
    desc: '등뼈를 감싸고 있는 원육으로 선홍빛 살코기에 하얀 눈꽃 마블링이 촘촘하게 박혀 있습니다. 암소 특유의 진한 육향과 고소한 육즙이 일품입니다.',
    recommended: '추천 용도: 2.5cm 스테이크, 숯불 직화구이',
    image: IMG_RIBEYE,
  },
  {
    id: 'striploin',
    label: '2. 1++ 채끝 생육 덩어리',
    tag: '두툼한 원육 단면',
    title: '한우 암소 채끝 생육',
    desc: '허리 부위의 결이 곱고 부드러운 고급 생고기 원육입니다. 겉지방과 살코기가 이상적인 균형을 이루어 구울 때 육즙이 입안 가득 찹니다.',
    recommended: '추천 용도: 팬 시어링 스테이크, 로스구이',
    image: IMG_STRIPLOIN,
  },
  {
    id: 'tenderloin',
    label: '3. 1++ 안심 생원육',
    tag: '최상급 부드러움',
    title: '한우 암소 안심 덩어리',
    desc: '소 한 마리에서 극소량만 생산되는 최고급 부위로, 지방이 적고 근섬유가 연해 어르신과 아이들에게도 최고의 인기를 누립니다.',
    recommended: '추천 용도: 두툼한 안심 스테이크, 이유식·명절 선물',
    image: IMG_TENDERLOIN,
  },
];

export const PORK_GUIDE_ITEMS: GuideCutItem[] = [
  {
    id: 'belly',
    label: '1. 통삼겹살 원육 덩어리',
    tag: '암돼지 1등급',
    title: '한돈 통삼겹살 원육',
    desc: '살코기와 비계가 선명한 3단 층을 이루는 신선 생고기입니다. 잡내가 전혀 없으며 쫄깃하고 탄력 있는 육질을 자랑합니다.',
    recommended: '추천 용도: 통바베큐, 수육 보쌈, 칼집 구이',
    image: IMG_PORK_BELLY,
  },
  {
    id: 'collar',
    label: '2. 생목살 두툼 블록',
    tag: '육즙 가득 생목살',
    title: '한돈 생목살 두툼 블록',
    desc: '근육 사이에 고루 퍼진 마블링 덕분에 소금구이 시 겉은 고소하고 속은 촉촉한 풍부한 육즙이 살아 있습니다.',
    recommended: '추천 용도: 2.5cm 소금구이, 주물럭·찌개용',
    image: IMG_PORK_COLLAR,
  },
  {
    id: 'rib',
    label: '3. 통등갈비 생원육',
    tag: '뼈붙은 생갈비',
    title: '한돈 통등갈비 생원육',
    desc: '갈비뼈에 두툼하게 붙은 신선한 생고기 원육으로, 오븐 바베큐나 김치찜 요리 시 뼈에서 우러나오는 깊은 풍미를 더해줍니다.',
    recommended: '추천 용도: 쪽갈비 바베큐, 묵은지 등갈비찜',
    image: IMG_PORK_RIBS,
  },
];

export interface HeroSlide {
  badge: string;
  headlineLine1: string;
  headlineAccent: string;
  desc: string;
  visualTitle: string;
  visualCode: 'beef' | 'marbling' | 'pork';
}

export function getHeroSlides(theme: ThemeMode): HeroSlide[] {
  const firstBadge =
    theme === 'halloween'
      ? '사강시장 30년 전통 할로윈 특별 기획전'
      : theme === 'christmas'
        ? '메리 크리스마스 홈스테이크 기획전'
        : '사강시장 30년 전통 직영점 특별 기획전';

  const firstHeadline1 =
    theme === 'halloween'
      ? '할로윈 미스터리 나이트!'
      : theme === 'christmas'
        ? '크리스마스 홈스테이크!'
        : '세월이 증명합니다!';

  const firstAccent =
    theme === 'halloween'
      ? '선홍빛 생고기 원육 파티'
      : theme === 'christmas'
        ? '1++ 암소 눈꽃 마블링'
        : '고기 사러 오세요!';

  return [
    {
      badge: firstBadge,
      headlineLine1: firstHeadline1,
      headlineAccent: firstAccent,
      desc: '화성 사강리 631-13 사강시장에서 3대를 이어온 정직함! 조리된 음식이나 냉동육은 단 1g도 섞지 않습니다. 당일 아침 도축·발골한 100% 암소 한우와 암돼지 한돈의 진한 육향을 직접 맛보세요.',
      visualTitle: '당일 도축 생고기 100%',
      visualCode: 'beef',
    },
    {
      badge: '1++ 암소 한우 마블링 No.9 특별전',
      headlineLine1: '거세우와 차원이 다른',
      headlineAccent: '한우 암소의 진한 풍미',
      desc: '눈꽃처럼 피어난 환상적인 마블링과 부드러운 육질. 꽃등심부터 채끝살, 안심까지 원하는 두께로 현장에서 맞춤 손질해 드립니다.',
      visualTitle: 'BMS No.9 한우 암소',
      visualCode: 'marbling',
    },
    {
      badge: '1등급 암돼지 한돈 바베큐 페스티벌',
      headlineLine1: '육즙이 팡팡 터지는',
      headlineAccent: '신선 통삼겹살 덩어리',
      desc: '캠핑 및 홈바베큐를 위한 통블록 생원육! 살코기와 비계의 완벽한 3단 층으로 겉바속촉 수육과 구이를 완성하세요.',
      visualTitle: '국내산 암돼지 1등급',
      visualCode: 'pork',
    },
  ];
}
