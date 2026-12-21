// Tizimning bo'sh boshlang'ich holati va standart sozlamalari (barcha bo'limlar noldan boshlanadi)
export function createEmptyData() {
  // Umumiy bog'cha va landing sahifa sozlamalari
  const settings = {
    name: 'GARDENKIDS',
    slogan: 'Har bir bolaning baxtli bolaligi shu yerdan boshlanadi!',
    phone: '+998 71 200 45 75',
    email: 'info@gardenkids.uz',
    address: "Toshkent shahri, Chilonzor tumani, Bunyodkor ko'chasi, 18-uy",
    workingHours: 'Dushanba–Juma: 08:00 – 18:30 | Shanba: 09:00 – 15:00',
    heroTitle: "Farzandingiz uchun mehr va bilimga to'la zamonaviy bog'cha",
    heroSubtitle:
      "GARDENKIDS — 2 yoshdan 6 yoshgacha bo'lgan bolajonlar uchun xavfsiz muhit, sog'lom ovqatlanish, ingliz tili va mantiqiy rivojlanish maskani.",
    aboutText:
      "GARDENKIDS xususiy bolalar bog'chasi 2019-yildan buyon bolalarning jismoniy, aqliy va ijodiy salohiyatini ochishga xizmat qilib kelmoqda. Har bir guruhda kichik sonli bolalar va mehribon pedagoglar ishlaydi.",
    showMenuOnLanding: true,
    pricingPlans: [
      {
        id: 'plan-1',
        name: 'Yarim kun',
        price: '1 300 000',
        period: 'oyiga',
        description: '08:00 dan 13:00 gacha moslashuv va rivojlanish dasturi',
        features: [
          'Nonushta va foydali tushlik',
          'Asosiy rivojlantiruvchi darslar',
          'Ochiq havoda sayr va o‘yinlar',
          'Haftalik rivojlanish hisoboti',
        ],
        highlighted: false,
      },
      {
        id: 'plan-2',
        name: "To'liq kun",
        price: '1 800 000',
        period: 'oyiga',
        description: "08:00 dan 18:30 gacha to'liq parvarish va ta'lim",
        features: [
          '4 mahal muvozanatli issiq ovqat',
          'Ingliz tili, rasm, musiqa va sport',
          'Shifokor va psixolog nazorati',
          'Telegram orqali kundalik hisobot',
        ],
        highlighted: true,
      },
      {
        id: 'plan-3',
        name: 'VIP Premium',
        price: '2 400 000',
        period: 'oyiga',
        description: 'Chuqurlashtirilgan maktabga tayyorlov va to‘garaklar',
        features: [
          'Shaxsiy logoped va STEAM darslari',
          'Shaxmat, mental arifmetika va raqs',
          'Individual ovqatlanish menyusi',
          'Maxsus bayram va ekskursiyalar',
        ],
        highlighted: false,
      },
    ],
  };

  return {
    staff: [],
    groups: [],
    children: [],
    payments: [],
    gallery: [],
    menu: {},
    lessons: [],
    warehouseItems: [],
    warehouseMovements: [],
    expenses: [],
    cashboxTransactions: [],
    cashboxClosings: [],
    attendanceRecords: {},
    staffAttendance: {},
    applications: [],
    settings,
  };
}

export const createDemoData = createEmptyData;
