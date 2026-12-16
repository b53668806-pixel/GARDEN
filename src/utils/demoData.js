import dayjs from 'dayjs';

// Boshlang'ich (demo) ma'lumotlar generatori — birinchi ochilishda tizim to'liq va jonli ko'rinishi uchun
export function createDemoData() {
  const now = dayjs();
  const todayStr = now.format('YYYY-MM-DD');
  const currentMonth = now.format('YYYY-MM');
  const prevMonth1 = now.subtract(1, 'month').format('YYYY-MM');
  const prevMonth2 = now.subtract(2, 'month').format('YYYY-MM');
  const prevMonth3 = now.subtract(3, 'month').format('YYYY-MM');
  const enrolledDefault = now.subtract(2, 'month').startOf('month').format('YYYY-MM-DD');

  // 6 ta xodim
  const staff = [
    {
      id: 'staff-1',
      fullName: 'Dilnoza Karimova',
      role: 'direktor',
      phone: '+998 90 112 34 01',
      birthDate: '1984-04-15',
      hireDate: '2019-09-01',
      salary: 6500000,
      photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
      bio: "Maktabgacha ta'lim sohasida 12 yillik boshqaruv va metodik tajribaga ega rahbar.",
      showOnLanding: true,
    },
    {
      id: 'staff-2',
      fullName: 'Madina Rustamova',
      role: 'tarbiyachi',
      phone: '+998 90 223 45 02',
      birthDate: '1991-08-22',
      hireDate: '2021-03-10',
      salary: 4200000,
      photo: 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&w=400&q=80',
      bio: "Kichik yoshdagi bolalar bilan sensorika va nutq o'stirish bo'yicha mutaxassis.",
      showOnLanding: true,
    },
    {
      id: 'staff-3',
      fullName: 'Shahlo Toshmatova',
      role: 'pedagog',
      phone: '+998 91 334 56 03',
      birthDate: '1993-11-05',
      hireDate: '2022-01-15',
      salary: 4500000,
      photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
      bio: "Ingliz tili va STEAM o'yin metodikasi bo'yicha xalqaro sertifikat egasi.",
      showOnLanding: true,
    },
    {
      id: 'staff-4',
      fullName: 'Zulfiya Abdullayeva',
      role: 'tarbiyachi',
      phone: '+998 93 445 67 04',
      birthDate: '1988-02-19',
      hireDate: '2020-08-20',
      salary: 4400000,
      photo: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=400&q=80',
      bio: "Maktabga tayyorlov guruhi ustozi, mantiq va matematika mashg'ulotlari muallifi.",
      showOnLanding: true,
    },
    {
      id: 'staff-5',
      fullName: 'Nilufar Xolmatova',
      role: 'yordamchi',
      phone: '+998 94 556 78 05',
      birthDate: '1996-06-12',
      hireDate: '2023-02-01',
      salary: 2800000,
      photo: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80',
      bio: "Guruhlarda ozodalik, bolalar parvarishi va kundalik tartibni nazorat qiladi.",
      showOnLanding: true,
    },
    {
      id: 'staff-6',
      fullName: 'Gulnora Qodirova',
      role: 'oshpaz',
      phone: '+998 97 667 89 06',
      birthDate: '1982-12-03',
      hireDate: '2020-05-12',
      salary: 3500000,
      photo: 'https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?auto=format&fit=crop&w=400&q=80',
      bio: "Bolalar uchun parhezbop va vitaminlarga boy taomlarni tayyorlovchi bosh oshpaz.",
      showOnLanding: false,
    },
  ];

  // 3 ta guruh
  const groups = [
    {
      id: 'grp-1',
      name: 'Quyoshcha',
      ageRange: '2–3 yosh',
      teacherId: 'staff-2',
      assistantId: 'staff-5',
      capacity: 15,
      color: '#FFC145',
    },
    {
      id: 'grp-2',
      name: 'Yulduzcha',
      ageRange: '3–4 yosh',
      teacherId: 'staff-3',
      assistantId: 'staff-5',
      capacity: 16,
      color: '#5BC0FF',
    },
    {
      id: 'grp-3',
      name: 'Bilimdon',
      ageRange: '5–6 yosh',
      teacherId: 'staff-4',
      assistantId: 'staff-5',
      capacity: 18,
      color: '#4ADE80',
    },
  ];

  // 12 ta bola
  const children = [
    {
      id: 'ch-1',
      fullName: 'Amirbek Alimov',
      birthDate: now.subtract(3, 'year').subtract(2, 'month').format('YYYY-MM-DD'),
      gender: "O'g'il",
      groupId: 'grp-1',
      parentName: 'Jasur Alimov',
      parentPhone: '+998 90 511 22 33',
      extraPhone: '+998 90 511 22 34',
      address: "Chilonzor tumani, 7-mavze, 14-uy",
      healthNote: "Sog'lom, allergiya yo'q",
      note: "Rasm chizishni yaxshi ko'radi",
      photo: '',
      enrolledDate: enrolledDefault,
      monthlyFee: 1800000,
      discountPercent: 0,
    },
    {
      id: 'ch-2',
      fullName: 'Yasmina Sobirova',
      birthDate: now.subtract(2, 'year').subtract(8, 'month').format('YYYY-MM-DD'),
      gender: 'Qiz',
      groupId: 'grp-1',
      parentName: 'Kamola Sobirova',
      parentPhone: '+998 91 612 33 44',
      extraPhone: '',
      address: "Yakkasaroy tumani, Shota Rustaveli 22",
      healthNote: 'Sitrus mevalarga yengil allergiya',
      note: 'Tushlikdan keyin tez uxlaydi',
      photo: '',
      enrolledDate: enrolledDefault,
      monthlyFee: 1800000,
      discountPercent: 10,
    },
    {
      id: 'ch-3',
      fullName: 'Muhammadali Tursunov',
      birthDate: now.subtract(3, 'year').subtract(1, 'month').format('YYYY-MM-DD'),
      gender: "O'g'il",
      groupId: 'grp-1',
      parentName: 'Aziz Tursunov',
      parentPhone: '+998 93 713 44 55',
      extraPhone: '+998 93 713 44 56',
      address: "Mirzo Ulug'bek tumani, Buyuk Ipak Yo'li 45",
      healthNote: "Sog'lom",
      note: 'Konstruktor o‘ynashga qiziqadi',
      photo: '',
      enrolledDate: enrolledDefault,
      monthlyFee: 1800000,
      discountPercent: 0,
    },
    {
      id: 'ch-4',
      fullName: 'Mushtariy Karimova',
      birthDate: now.subtract(2, 'year').subtract(10, 'month').format('YYYY-MM-DD'),
      gender: 'Qiz',
      groupId: 'grp-1',
      parentName: 'Nodira Karimova',
      parentPhone: '+998 94 814 55 66',
      extraPhone: '',
      address: 'Chilonzor tumani, Novza 9',
      healthNote: "Sog'lom",
      note: '',
      photo: '',
      enrolledDate: enrolledDefault,
      monthlyFee: 1800000,
      discountPercent: 0,
    },
    {
      id: 'ch-5',
      fullName: 'Jasur Rahimov',
      birthDate: now.subtract(4, 'year').subtract(3, 'month').format('YYYY-MM-DD'),
      gender: "O'g'il",
      groupId: 'grp-2',
      parentName: 'Bobur Rahimov',
      parentPhone: '+998 90 915 66 77',
      extraPhone: '',
      address: 'Shayxontohur tumani, Labzak 12',
      healthNote: "Sog'lom",
      note: "Inglizcha qo'shiqlarni tez yodlaydi",
      photo: '',
      enrolledDate: enrolledDefault,
      monthlyFee: 2000000,
      discountPercent: 0,
    },
    {
      id: 'ch-6',
      fullName: 'Madinabonu Usmonova',
      birthDate: now.subtract(4, 'year').subtract(1, 'month').format('YYYY-MM-DD'),
      gender: 'Qiz',
      groupId: 'grp-2',
      parentName: 'Saida Usmonova',
      parentPhone: '+998 97 116 77 88',
      extraPhone: '+998 90 116 77 89',
      address: 'Yunusobod tumani, 4-kvartal 31',
      healthNote: "Yong'oqqa allergiya",
      note: 'Raqs to‘garagiga boradi',
      photo: '',
      enrolledDate: enrolledDefault,
      monthlyFee: 2000000,
      discountPercent: 0,
    },
    {
      id: 'ch-7',
      fullName: 'Sardorbek Nazarov',
      birthDate: now.subtract(3, 'year').subtract(11, 'month').format('YYYY-MM-DD'),
      gender: "O'g'il",
      groupId: 'grp-2',
      parentName: 'Otabek Nazarov',
      parentPhone: '+998 99 217 88 99',
      extraPhone: '',
      address: 'Uchtepa tumani, Farhod 18',
      healthNote: "Sog'lom",
      note: 'Juda faol bola',
      photo: '',
      enrolledDate: enrolledDefault,
      monthlyFee: 2000000,
      discountPercent: 10,
    },
    {
      id: 'ch-8',
      fullName: 'Imona Xasanova',
      birthDate: now.subtract(4, 'year').subtract(5, 'month').format('YYYY-MM-DD'),
      gender: 'Qiz',
      groupId: 'grp-2',
      parentName: 'Dilfuza Xasanova',
      parentPhone: '+998 91 318 99 00',
      extraPhone: '',
      address: 'Chilonzor tumani, Qatortol 28',
      healthNote: "Sog'lom",
      note: '',
      photo: '',
      enrolledDate: enrolledDefault,
      monthlyFee: 2000000,
      discountPercent: 0,
    },
    {
      id: 'ch-9',
      fullName: 'Azizbek Mahmudov',
      birthDate: now.subtract(5, 'year').subtract(6, 'month').format('YYYY-MM-DD'),
      gender: "O'g'il",
      groupId: 'grp-3',
      parentName: 'Farrux Mahmudov',
      parentPhone: '+998 90 419 10 11',
      extraPhone: '',
      address: "Mirobod tumani, Nukus ko'chasi 7",
      healthNote: "Sog'lom",
      note: 'Shaxmat va mantiq darslarida faol',
      photo: '',
      enrolledDate: enrolledDefault,
      monthlyFee: 2200000,
      discountPercent: 0,
    },
    {
      id: 'ch-10',
      fullName: "Sabina Yo'ldosheva",
      birthDate: now.subtract(5, 'year').subtract(2, 'month').format('YYYY-MM-DD'),
      gender: 'Qiz',
      groupId: 'grp-3',
      parentName: "Zarina Yo'ldosheva",
      parentPhone: '+998 93 520 21 22',
      extraPhone: '+998 93 520 21 23',
      address: 'Yakkasaroy tumani, Bobur 14',
      healthNote: "Sog'lom",
      note: 'She’r aytishni yaxshi ko‘radi',
      photo: '',
      enrolledDate: enrolledDefault,
      monthlyFee: 2200000,
      discountPercent: 15,
    },
    {
      id: 'ch-11',
      fullName: 'Islombek Qobilov',
      birthDate: now.subtract(5, 'year').subtract(9, 'month').format('YYYY-MM-DD'),
      gender: "O'g'il",
      groupId: 'grp-3',
      parentName: 'Rustam Qobilov',
      parentPhone: '+998 94 621 32 33',
      extraPhone: '',
      address: 'Olmazor tumani, Beruniy 35',
      healthNote: "Sog'lom",
      note: '',
      photo: '',
      enrolledDate: enrolledDefault,
      monthlyFee: 2200000,
      discountPercent: 0,
    },
    {
      id: 'ch-12',
      fullName: 'Sevinch Ergasheva',
      birthDate: now.subtract(5, 'year').subtract(4, 'month').format('YYYY-MM-DD'),
      gender: 'Qiz',
      groupId: 'grp-3',
      parentName: 'Malika Ergasheva',
      parentPhone: '+998 97 722 43 44',
      extraPhone: '',
      address: 'Chilonzor tumani, Muqimiy 41',
      healthNote: 'Sut mahsulotlariga sezgir',
      note: 'Maktabga tayyorlovda a’lochi',
      photo: '',
      enrolledDate: enrolledDefault,
      monthlyFee: 2200000,
      discountPercent: 0,
    },
  ];

  // To'lovlar (o'tgan oylar + joriy oy; 3 ta bola atayin qarzdor qilib qo'yilgan)
  const payments = [];
  let payCounter = 1;
  const addDemoPayment = (childId, month, amount, type, dateOffsetDays, note) => {
    payments.push({
      id: `pay-${payCounter++}`,
      childId,
      month,
      amount,
      type, // 'Naqd' | 'Karta' | "O'tkazma"
      date: now.subtract(dateOffsetDays, 'day').format('YYYY-MM-DD'),
      note,
    });
  };

  // Har bir bola uchun oylik haqiqiy summa
  const childEffectiveFee = (c) => Math.round(c.monthlyFee * (1 - (c.discountPercent || 0) / 100));

  children.forEach((child, idx) => {
    const fee = childEffectiveFee(child);
    // 2 oy oldin hamma to'lagan
    addDemoPayment(child.id, prevMonth2, fee, idx % 2 === 0 ? 'Karta' : 'Naqd', 60 - idx, `${prevMonth2} oyi uchun to'lov`);

    // 1 oy oldin: ch-11 faqat yarmini to'lagan, qolganlar to'liq
    if (child.id === 'ch-11') {
      addDemoPayment(child.id, prevMonth1, Math.round(fee / 2), 'Naqd', 32, 'Qisman to‘lov');
    } else {
      addDemoPayment(child.id, prevMonth1, fee, idx % 3 === 0 ? "O'tkazma" : 'Karta', 30 - idx, `${prevMonth1} oyi uchun to'lov`);
    }

    // Joriy oy: ch-4 va ch-8 va ch-11 hali to'lamagan (Qarzdorlar), ch-3 esa 2 oylik oldindan to'lagan!
    if (child.id === 'ch-3') {
      addDemoPayment(child.id, currentMonth, fee * 2, "O'tkazma", 4, "Joriy va kelgusi oy uchun oldindan to'lov");
    } else if (child.id === 'ch-7') {
      addDemoPayment(child.id, currentMonth, Math.round(fee / 2), 'Karta', 2, 'Qisman to‘lov');
    } else if (!['ch-4', 'ch-8', 'ch-11'].includes(child.id)) {
      addDemoPayment(child.id, currentMonth, fee, idx % 2 === 0 ? 'Karta' : 'Naqd', Math.min(idx + 1, 5), "Oylik to'lov");
    }
  });

  // 10 ta galereya rasmi (Unsplash havolalari)
  const gallery = [
    {
      id: 'gal-1',
      title: "Ijodiy rasm chizish mashg'uloti",
      category: "Mashg'ulotlar",
      url: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80',
      createdAt: prevMonth1 + '-10',
    },
    {
      id: 'gal-2',
      title: 'Keng va yorug‘ o‘yin xonasi',
      category: "O'yin maydoni",
      url: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=900&q=80',
      createdAt: prevMonth1 + '-12',
    },
    {
      id: 'gal-3',
      title: "Bolalar bilan mantiqiy o'yinlar",
      category: "Mashg'ulotlar",
      url: 'https://images.unsplash.com/photo-1560785496-3c9d27877182?auto=format&fit=crop&w=900&q=80',
      createdAt: prevMonth1 + '-14',
    },
    {
      id: 'gal-4',
      title: "Ochiq havoda sayr va o'yinlar",
      category: "O'yin maydoni",
      url: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=900&q=80',
      createdAt: prevMonth1 + '-18',
    },
    {
      id: 'gal-5',
      title: 'Quvnoq bayram tadbiri',
      category: 'Bayramlar',
      url: 'https://images.unsplash.com/photo-1472162072942-cd5147eb3902?auto=format&fit=crop&w=900&q=80',
      createdAt: prevMonth1 + '-20',
    },
    {
      id: 'gal-6',
      title: "Kitob o'qish va ertak soati",
      category: "Mashg'ulotlar",
      url: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=900&q=80',
      createdAt: prevMonth1 + '-22',
    },
    {
      id: 'gal-7',
      title: "Foydali va mazali mevali tushlik",
      category: 'Ovqatlanish',
      url: 'https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38?auto=format&fit=crop&w=900&q=80',
      createdAt: prevMonth1 + '-25',
    },
    {
      id: 'gal-8',
      title: 'Konstruktor va plastilin darsi',
      category: "Mashg'ulotlar",
      url: 'https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&w=900&q=80',
      createdAt: currentMonth + '-02',
    },
    {
      id: 'gal-9',
      title: 'Musiqa va raqs to‘garagi',
      category: 'Bayramlar',
      url: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?auto=format&fit=crop&w=900&q=80',
      createdAt: currentMonth + '-04',
    },
    {
      id: 'gal-10',
      title: "Xavfsiz hovli va sport maydonchasi",
      category: "O'yin maydoni",
      url: 'https://images.unsplash.com/photo-1575783970733-1aaedde1db74?auto=format&fit=crop&w=900&q=80',
      createdAt: currentMonth + '-06',
    },
  ];

  // 1 haftalik menyu (Dushanba–Juma)
  const menu = {
    dushanba: {
      nonushta: 'Suli bo‘tqasi sariyog‘ bilan, pishloqli buterbrod, sutli choy',
      tushlik: 'Sabzavotli mastava, tovuqli kotlet va grechka, olma kompot',
      poldnik: 'Tvorogli zapekanka, banan va kefir',
      kechki: 'Dimlangan kartoshka pyuresi, baliq filesi, ko‘k choy',
    },
    seshanba: {
      nonushta: 'Manniy bo‘tqasi murabbo bilan, qaynatilgan tuxum, kakao',
      tushlik: 'Frikadelkali sho‘rva, sabzavotli palov, yangi bodring salati',
      poldnik: 'Pishloqli blinchik, mavsumiy mevalar, o‘rik sharbati',
      kechki: 'Qovoqli dimlama, bug‘da pishgan teftel, limonli choy',
    },
    chorshanba: {
      nonushta: 'Guruchli sutli bo‘tqa, asal va sariyog‘, na’matak damlamasi',
      tushlik: 'Tovuq sho‘rva vermishel bilan, makaron va qiymali sous, salat',
      poldnik: 'Suli pechenyesi, yogurt va olma',
      kechki: 'Sabzavotli ragu, tovuq go‘shti bo‘lakchalari, kompot',
    },
    payshanba: {
      nonushta: 'Grechka sut bilan, omlet, issiq bulochka va choy',
      tushlik: 'Borsh qaymoq bilan, guruch va mol go‘shtli gulyash, sharbat',
      poldnik: 'Mevali salat, tvorog va shirin choy',
      kechki: 'Vermishel zapekankasi, sabzavotli salat, kefir',
    },
    juma: {
      nonushta: 'Makka bo‘tqasi mayiz bilan, pishloq, kakaoli sut',
      tushlik: 'Moshxo‘rda, bug‘doyli manti yoki xonim, yangi pomidor salati',
      poldnik: 'Uyda pishirilgan pirog, nok va meva kompot',
      kechki: 'Guruchli puding, ko‘katli salat, moychechak choyi',
    },
  };

  // Haftalik mashg'ulotlar jadvali
  const lessons = [
    { id: 'les-1', groupId: 'grp-1', title: 'Rasm chizish va ranglar', day: 'dushanba', time: '09:30 - 10:00', teacherId: 'staff-2', room: '1-xona' },
    { id: 'les-2', groupId: 'grp-1', title: 'Musiqa va ritmika', day: 'chorshanba', time: '10:15 - 10:45', teacherId: 'staff-2', room: 'Musiqa zali' },
    { id: 'les-3', groupId: 'grp-1', title: 'Plastilin va motorika', day: 'juma', time: '09:30 - 10:00', teacherId: 'staff-5', room: '1-xona' },
    { id: 'les-4', groupId: 'grp-2', title: "Ingliz tili (o'yin tarzida)", day: 'dushanba', time: '10:00 - 10:35', teacherId: 'staff-3', room: '2-xona' },
    { id: 'les-5', groupId: 'grp-2', title: "Nutq o'stirish va ertak", day: 'seshanba', time: '09:30 - 10:05', teacherId: 'staff-3', room: '2-xona' },
    { id: 'les-6', groupId: 'grp-2', title: 'Jismoniy tarbiya', day: 'payshanba', time: '10:30 - 11:05', teacherId: 'staff-5', room: 'Sport zali' },
    { id: 'les-7', groupId: 'grp-3', title: 'Mantiq va matematika', day: 'dushanba', time: '09:30 - 10:15', teacherId: 'staff-4', room: '3-xona' },
    { id: 'les-8', groupId: 'grp-3', title: 'Ingliz tili', day: 'seshanba', time: '10:30 - 11:15', teacherId: 'staff-3', room: '3-xona' },
    { id: 'les-9', groupId: 'grp-3', title: "Savodga tayyorlov va o'qish", day: 'chorshanba', time: '09:30 - 10:15', teacherId: 'staff-4', room: '3-xona' },
    { id: 'les-10', groupId: 'grp-3', title: 'STEAM va tajribalar', day: 'juma', time: '10:30 - 11:15', teacherId: 'staff-4', room: '3-xona' },
  ];

  // Ombor mahsulotlari (2 tasi minimal chegaradan pastda — ogohlantirish chiqishi uchun)
  const warehouseItems = [
    { id: 'wh-1', name: 'Lazer guruch', category: 'Oziq-ovqat', unit: 'kg', currentStock: 28, minStock: 10, avgPrice: 22000 },
    { id: 'wh-2', name: 'Sariyog‘ (tabiiy)', category: 'Oziq-ovqat', unit: 'kg', currentStock: 9, minStock: 5, avgPrice: 85000 },
    { id: 'wh-3', name: 'Qizil olma (mavsumiy)', category: 'Oziq-ovqat', unit: 'kg', currentStock: 4, minStock: 10, avgPrice: 14000 },
    { id: 'wh-4', name: 'Suyuq bolalar sovuni', category: 'Tozalash vositalari', unit: 'litr', currentStock: 2, minStock: 5, avgPrice: 24000 },
    { id: 'wh-5', name: 'Qog‘oz salfetka', category: 'Tozalash vositalari', unit: 'dona', currentStock: 42, minStock: 15, avgPrice: 8000 },
    { id: 'wh-6', name: 'Rangli qalamlar to‘plami', category: "O'quv qurollari", unit: 'dona', currentStock: 24, minStock: 10, avgPrice: 18000 },
    { id: 'wh-7', name: 'Yog‘och konstruktor', category: "O'yinchoqlar", unit: 'dona', currentStock: 14, minStock: 5, avgPrice: 95000 },
    { id: 'wh-8', name: 'A4 oq qog‘oz', category: 'Kanselyariya', unit: 'qop', currentStock: 7, minStock: 3, avgPrice: 48000 },
  ];

  const warehouseMovements = [
    {
      id: 'wm-1',
      itemId: 'wh-1',
      type: 'kirim',
      quantity: 35,
      price: 22000,
      totalCost: 770000,
      supplier: 'Baraka Agro MCHJ',
      reason: '',
      recipient: 'Omborchi',
      date: now.subtract(6, 'day').format('YYYY-MM-DD'),
      writeToExpense: true,
    },
    {
      id: 'wm-2',
      itemId: 'wh-1',
      type: 'chiqim',
      quantity: 7,
      price: 22000,
      totalCost: 154000,
      supplier: '',
      reason: 'oshxonaga',
      recipient: 'Gulnora Qodirova',
      date: now.subtract(2, 'day').format('YYYY-MM-DD'),
      writeToExpense: false,
    },
    {
      id: 'wm-3',
      itemId: 'wh-4',
      type: 'chiqim',
      quantity: 4,
      price: 24000,
      totalCost: 96000,
      supplier: '',
      reason: 'tozalash uchun',
      recipient: 'Nilufar Xolmatova',
      date: now.subtract(1, 'day').format('YYYY-MM-DD'),
      writeToExpense: false,
    },
  ];

  // Xarajatlar (o'tgan oylar + joriy oy)
  const expenses = [
    {
      id: 'exp-1',
      category: 'ijara',
      amount: 8500000,
      date: now.subtract(4, 'day').format('YYYY-MM-DD'),
      note: 'Bino oylik ijarasi',
      receiptImage: '',
    },
    {
      id: 'exp-2',
      category: 'oziq-ovqat',
      amount: 3400000,
      date: now.subtract(5, 'day').format('YYYY-MM-DD'),
      note: 'Go‘sht, sut va sabzavot xaridi',
      receiptImage: '',
    },
    {
      id: 'exp-3',
      category: 'kommunal',
      amount: 1450000,
      date: now.subtract(3, 'day').format('YYYY-MM-DD'),
      note: 'Elektr energiyasi, gaz va suv',
      receiptImage: '',
    },
    {
      id: 'exp-4',
      category: 'maosh',
      amount: 12500000,
      date: prevMonth1 + '-28',
      note: `${prevMonth1} oyi uchun xodimlar maoshi`,
      receiptImage: '',
    },
    {
      id: 'exp-5',
      category: 'oziq-ovqat',
      amount: 4200000,
      date: prevMonth1 + '-15',
      note: 'Oshxona mahsulotlari xaridi',
      receiptImage: '',
    },
    {
      id: 'exp-6',
      category: 'jihozlar',
      amount: 2100000,
      date: prevMonth2 + '-18',
      note: 'Yangi o‘quv stollari va stullar',
      receiptImage: '',
    },
  ];

  // Kassa yozuvlari (barcha to'lovlar + xarajatlar + boshlang'ich qoldiq)
  const cashboxTransactions = [
    {
      id: 'cash-init',
      type: 'kirim',
      source: 'qolda',
      paymentMethod: 'Naqd',
      amount: 20000000,
      date: prevMonth3 + '-01',
      note: "Boshlang'ich kassa kapitali",
      relatedId: null,
    },
    ...payments.map((p) => {
      const child = children.find((c) => c.id === p.childId);
      return {
        id: `cash-${p.id}`,
        type: 'kirim',
        source: 'tolov',
        paymentMethod: p.type || 'Naqd',
        amount: p.amount,
        date: p.date,
        note: `${child?.fullName || 'Bola'} — ${p.month} (${p.type})`,
        relatedId: p.id,
      };
    }),
    ...expenses.map((e) => ({
      id: `cash-${e.id}`,
      type: 'chiqim',
      source: e.category === 'maosh' ? 'maosh' : 'xarajat',
      paymentMethod: 'Naqd',
      amount: e.amount,
      date: e.date,
      note: e.note,
      relatedId: e.id,
    })),
  ];

  // Davomat yozuvlari (oxirgi 7 kun + bugun)
  // Kalit: "YYYY-MM-DD" => { [childId]: 'keldi' | 'kelmadi' | 'kasal' | 'uzrli' }
  const attendanceRecords = {};
  for (let d = 6; d >= 0; d--) {
    const dayObj = now.subtract(d, 'day');
    const dateKey = dayObj.format('YYYY-MM-DD');
    const dayMap = {};
    children.forEach((child, idx) => {
      if (d === 0 && (idx === 3 || idx === 10)) {
        dayMap[child.id] = idx === 3 ? 'kelmadi' : 'uzrli';
      } else if (d === 2 && idx === 6) {
        dayMap[child.id] = 'kasal';
      } else if (d === 4 && (idx === 1 || idx === 8)) {
        dayMap[child.id] = 'kelmadi';
      } else {
        dayMap[child.id] = 'keldi';
      }
    });
    attendanceRecords[dateKey] = dayMap;
  }

  // Xodimlar davomati
  const staffAttendance = {
    [todayStr]: {
      'staff-1': 'keldi',
      'staff-2': 'keldi',
      'staff-3': 'keldi',
      'staff-4': 'keldi',
      'staff-5': 'keldi',
      'staff-6': 'keldi',
    },
  };

  // Landingdan kelgan namunaviy arizalar
  const applications = [
    {
      id: 'app-1',
      parentName: 'Dilshodbek Mirzayev',
      phone: '+998 90 888 12 34',
      childName: 'Mohinur Mirzayeva',
      childAge: '3',
      groupId: 'grp-2',
      note: "Ingliz tili mashg'ulotlari bor guruhga bermoqchimiz.",
      status: 'Yangi',
      source: 'ariza',
      createdAt: now.subtract(1, 'day').toISOString(),
    },
    {
      id: 'app-2',
      parentName: 'Nargiza Po‘latova',
      phone: '+998 93 777 55 11',
      childName: 'Temurbek Po‘latov',
      childAge: '5',
      groupId: 'grp-3',
      note: 'Maktabga tayyorlov dasturi haqida batafsil ma’lumot kerak.',
      status: 'Yangi',
      source: 'ariza',
      createdAt: now.subtract(5, 'hour').toISOString(),
    },
    {
      id: 'app-3',
      parentName: 'Sanjar Xamidov',
      phone: '+998 97 321 65 87',
      childName: 'Rayan Xamidov',
      childAge: '2',
      groupId: 'grp-1',
      note: 'Bog‘cha bilan tanishish uchun tashrif buyurmoqchimiz.',
      status: "Bog'lanildi",
      source: 'aloqa',
      createdAt: now.subtract(3, 'day').toISOString(),
    },
  ];

  // Telegram Bot sozlamalari (xavfsizlik uchun token va chat ID ochiq kodda saqlanmaydi; admin paneldan kiritiladi)
  const telegram = {
    botToken: '',
    chatId: '',
    defaultPhoto:
      'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80',
    attachPhoto: true,
    toggles: {
      onApplication: true,
      onPayment: true,
      onDebtorReminder: true,
      onAbsent: true,
    },
    templates: {
      onApplication:
        "<b>Yangi ariza!</b>\nOta-ona: {ota_ona}\nTelefon: {telefon}\nBola: {bola} ({yosh} yosh)\nGuruh: {guruh}\nIzoh: {izoh}",
      onPayment:
        "<b>To'lov qabul qilindi!</b>\nBola: {bola}\nOy: {oy}\nSumma: {summa}\nTuri: {turi}\nSana: {sana}",
      onDebtorReminder:
        "<b>Qarzdorlik eslatmasi</b>\nHurmatli {ota_ona}, {bola} uchun jami qarzdorlik: {qarz}.\nTo'lovni amalga oshirishingizni so'raymiz. Tel: {telefon}",
      onAbsent:
        "<b>Davomat xabari</b>\nHurmatli {ota_ona}, bugun ({sana}) {bola} bog'chaga kelmadi. Sababini ma'lum qilishingizni so'raymiz.",
    },
    history: [],
  };

  // Umumiy bog'cha sozlamalari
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
    staff,
    groups,
    children,
    payments,
    gallery,
    menu,
    lessons,
    warehouseItems,
    warehouseMovements,
    expenses,
    cashboxTransactions,
    cashboxClosings: [],
    attendanceRecords,
    staffAttendance,
    applications,
    telegram,
    settings,
  };
}
