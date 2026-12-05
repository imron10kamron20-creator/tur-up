// Mashqlar kutubxonasi — client va server birgalikda ishlatadi (server ishlamasa ham client ishlaydi).
// Faqat past intensivlikdagi, stol yonida bajariladigan mashqlar.

export const EXERCISES = [
  {
    id: 'neck',
    emoji: '🦒',
    keywords: ["bo'yin", 'boyin', 'gardan', 'шея', 'шеи', 'шею', 'neck'],
    title: {
      uz: "Bo'yinni aylantirish",
      ru: 'Вращение шеей',
      en: 'Neck rolls',
    },
    steps: {
      uz: [
        "To'g'ri o'tiring, yelkalarni bo'shashtiring.",
        "Boshingizni sekin o'ng yelka tomonga egib, 3 soniya ushlang.",
        "Iyagingizni ko'krakka tushirib, chap tomonga sekin o'tkazing.",
        "Har tomonga 5 martadan, shoshilmasdan takrorlang.",
      ],
      ru: [
        'Сядьте прямо, расслабьте плечи.',
        'Медленно наклоните голову к правому плечу, задержитесь на 3 секунды.',
        'Опустите подбородок к груди и плавно переведите голову влево.',
        'Повторите по 5 раз в каждую сторону, не спеша.',
      ],
      en: [
        'Sit tall and let your shoulders relax.',
        'Slowly tilt your head toward your right shoulder, hold for 3 seconds.',
        'Drop your chin to your chest and glide it over to the left.',
        'Repeat 5 times each way, nice and slow.',
      ],
    },
  },
  {
    id: 'shoulders',
    emoji: '🔄',
    keywords: ['yelka', 'kurak', 'плеч', 'лопат', 'shoulder'],
    title: {
      uz: 'Yelkalarni aylantirish',
      ru: 'Вращение плечами',
      en: 'Shoulder rolls',
    },
    steps: {
      uz: [
        "Qo'llarni yon tomonga erkin tushiring.",
        "Yelkalarni quloqqa qarab ko'taring.",
        'Orqaga va pastga katta aylana chizib tushiring.',
        "10 marta orqaga, keyin 10 marta oldinga aylantiring.",
      ],
      ru: [
        'Свободно опустите руки вдоль тела.',
        'Поднимите плечи к ушам.',
        'Отведите их назад и вниз, описывая большой круг.',
        'Сделайте 10 кругов назад и 10 вперёд.',
      ],
      en: [
        'Let your arms hang loosely at your sides.',
        'Lift your shoulders up toward your ears.',
        'Roll them back and down in a big circle.',
        'Do 10 rolls backward, then 10 forward.',
      ],
    },
  },
  {
    id: 'wrist',
    emoji: '✋',
    keywords: ['bilak', 'qo\'l', 'barmoq', 'kaft', 'запяст', 'кист', 'рук', 'пальц', 'wrist', 'hand', 'finger'],
    title: {
      uz: "Bilakni cho'zish",
      ru: 'Растяжка запястий',
      en: 'Wrist stretch',
    },
    steps: {
      uz: [
        "O'ng qo'lni oldinga, kaftni yuqoriga qaratib cho'zing.",
        "Chap qo'l bilan barmoqlarni sekin o'zingizga torting, 15 soniya ushlang.",
        "Kaftni pastga qaratib, xuddi shunday 15 soniya cho'zing.",
        "Qo'llarni almashtiring va barmoqlarni bir oz silkitib bo'shashtiring.",
      ],
      ru: [
        'Вытяните правую руку вперёд ладонью вверх.',
        'Левой рукой мягко потяните пальцы на себя, держите 15 секунд.',
        'Разверните ладонь вниз и повторите растяжку 15 секунд.',
        'Смените руку и слегка встряхните кисти.',
      ],
      en: [
        'Stretch your right arm forward, palm facing up.',
        'With your left hand, gently pull the fingers back toward you for 15 seconds.',
        'Turn the palm down and stretch the same way for 15 seconds.',
        'Switch hands, then give your fingers a gentle shake.',
      ],
    },
  },
  {
    id: 'seated-twist',
    emoji: '🌀',
    keywords: ['bel', 'orqa', 'umurtqa', 'спин', 'поясниц', 'back', 'spine'],
    title: {
      uz: "O'tirgan holda orqani burash",
      ru: 'Скручивание сидя',
      en: 'Seated spinal twist',
    },
    steps: {
      uz: [
        "Stul chetiga o'tiring, oyoqlar yerda tursin.",
        "Nafas olib, umurtqani yuqoriga cho'zing.",
        "Nafas chiqarib, gavdani sekin o'ngga burang, qo'l stul suyanchig'ida, 20 soniya.",
        'Markazga qayting va chap tomonga takrorlang.',
      ],
      ru: [
        'Сядьте на край стула, стопы на полу.',
        'На вдохе вытяните позвоночник вверх.',
        'На выдохе мягко повернитесь вправо, рука на спинке стула, 20 секунд.',
        'Вернитесь в центр и повторите влево.',
      ],
      en: [
        'Sit near the edge of your chair, feet flat on the floor.',
        'Breathe in and lengthen your spine.',
        'Breathe out and gently twist right, hand on the chair back, for 20 seconds.',
        'Come back to center and repeat on the left.',
      ],
    },
  },
  {
    id: 'standing-back',
    emoji: '🧍',
    keywords: ['bel', 'orqa', 'поясниц', 'спин', 'lower back', 'back'],
    title: {
      uz: "Turib, stolga suyanib belni cho'zish",
      ru: 'Растяжка спины у стола',
      en: 'Desk-supported back stretch',
    },
    steps: {
      uz: [
        'Stoldan bir qadam orqada turing, kaftlarni stol chetiga qo\'ying.',
        "Orqaga qadam tashlab, gavdani yerga parallel bo'lguncha egining.",
        "Boshni qo'llar orasida erkin qo'ying, 20–30 soniya nafas oling.",
        "Sekin qaddingizni rostlab, o'rningizga qayting.",
      ],
      ru: [
        'Встаньте в шаге от стола, положите ладони на его край.',
        'Отступите назад и наклоните корпус параллельно полу.',
        'Голова свободно между рук, дышите 20–30 секунд.',
        'Медленно выпрямитесь.',
      ],
      en: [
        'Stand a step away from your desk, palms on its edge.',
        'Step back and hinge forward until your back is roughly level with the floor.',
        'Let your head rest between your arms and breathe for 20–30 seconds.',
        'Slowly roll back up to standing.',
      ],
    },
  },
  {
    id: 'calf-raise',
    emoji: '🦶',
    keywords: ['oyoq', 'tizza', 'boldir', 'ног', 'колен', 'икр', 'leg', 'knee', 'calf'],
    title: {
      uz: "Oyoq uchida ko'tarilish",
      ru: 'Подъёмы на носки',
      en: 'Calf raises',
    },
    steps: {
      uz: [
        "Stol yoki stul suyanchig'iga yengil tayanib turing.",
        "Sekin oyoq uchiga ko'tariling.",
        '1 soniya ushlab, tovonni sekin yerga tushiring.',
        '12–15 marta, bir maromda takrorlang.',
      ],
      ru: [
        'Встаньте, слегка опираясь на стол или спинку стула.',
        'Медленно поднимитесь на носки.',
        'Задержитесь на 1 секунду и плавно опустите пятки.',
        'Повторите 12–15 раз в спокойном темпе.',
      ],
      en: [
        'Stand and lightly hold the desk or chair back.',
        'Slowly rise up onto your toes.',
        'Pause for 1 second, then lower your heels gently.',
        'Repeat 12–15 times at a steady pace.',
      ],
    },
  },
  {
    id: 'eyes',
    emoji: '👀',
    keywords: ["ko'z", 'koz', 'ekran', 'bosh', 'глаз', 'экран', 'голов', 'eye', 'screen', 'head'],
    title: {
      uz: "20-20-20 ko'z dam olishi",
      ru: 'Отдых для глаз 20-20-20',
      en: '20-20-20 eye break',
    },
    steps: {
      uz: [
        "Ekrandan ko'zingizni uzing.",
        'Taxminan 6 metr (20 fut) uzoqdagi narsaga 20 soniya qarang.',
        "Ko'zlarni 10 marta sekin yumib-oching.",
        "Kaftlarni ishqalab, iliq kaftni yopiq ko'zlarga 20 soniya qo'ying.",
      ],
      ru: [
        'Отведите взгляд от экрана.',
        'Смотрите 20 секунд на предмет примерно в 6 метрах (20 футов).',
        'Медленно моргните 10 раз.',
        'Потрите ладони и приложите тёплые ладони к закрытым глазам на 20 секунд.',
      ],
      en: [
        'Look away from your screen.',
        'Gaze at something about 6 meters (20 feet) away for 20 seconds.',
        'Blink slowly 10 times.',
        'Rub your palms together and rest them over closed eyes for 20 seconds.',
      ],
    },
  },
  {
    id: 'walk',
    emoji: '🚶',
    keywords: ['yurish', 'charchoq', 'uyqu', 'ходьб', 'устал', 'сонлив', 'walk', 'tired', 'sleepy'],
    title: {
      uz: '1 daqiqalik yurish',
      ru: 'Прогулка на 1 минуту',
      en: '1-minute walk',
    },
    steps: {
      uz: [
        "O'rningizdan turing va telefonni stolda qoldiring.",
        'Xona yoki yo\'lak bo\'ylab 1 daqiqa bemalol yuring.',
        "Yurayotganda yelkalarni bo'shashtirib, chuqur nafas oling.",
        'Qaytib kelib, bir stakan suv iching.',
      ],
      ru: [
        'Встаньте и оставьте телефон на столе.',
        'Спокойно походите по комнате или коридору 1 минуту.',
        'Во время ходьбы расслабьте плечи и дышите глубже.',
        'Вернитесь и выпейте стакан воды.',
      ],
      en: [
        'Stand up and leave your phone on the desk.',
        'Stroll around the room or hallway for 1 minute.',
        'Relax your shoulders and breathe deeply as you walk.',
        'Come back and drink a glass of water.',
      ],
    },
  },
];

export const LANGS = ['uz', 'ru', 'en'];

/** Mashqni berilgan tilga moslab, oddiy obyekt ko'rinishida qaytaradi. */
export function localize(ex, lang) {
  const l = LANGS.includes(lang) ? lang : 'uz';
  return { id: ex.id, emoji: ex.emoji, title: ex.title[l], steps: ex.steps[l] };
}

/** Kalit so'zlar bo'yicha oddiy qoida: shikoyatga eng mos mashq. */
export function pickByRules(complaint = '') {
  const text = String(complaint).toLowerCase().replace(/[‘’ʻʼ`]/g, "'");
  const matches = EXERCISES.filter((ex) => ex.keywords.some((k) => text.includes(k)));
  if (matches.length) return matches[Math.floor(Math.random() * matches.length)];
  return EXERCISES.find((e) => e.id === 'walk');
}

export function randomExercise(excludeId) {
  const pool = EXERCISES.filter((e) => e.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)];
}
