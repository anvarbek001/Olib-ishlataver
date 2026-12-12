'use strict';
// Interfeys tarjimalari. Kalit — o'zbekcha matn (standart til), qiymat — tarjima.
// Lug'atda topilmagan matn o'zbekcha ko'rinishda qoladi.

const LANGS = { uz: "O'zbekcha", ru: 'Русский', en: 'English' };
const LOCALE = { uz: 'uz-UZ', ru: 'ru-RU', en: 'en-GB' };
let lang = (() => {
  try { const l = localStorage.getItem('lang'); return LANGS[l] ? l : 'uz'; } catch { return 'uz'; }
})();

const DICT = {
  ru: {
    'Tilni tanlang': 'Выберите язык',
    // Hududlar
    'Toshkent shahri': 'г. Ташкент', 'Toshkent viloyati': 'Ташкентская обл.', 'Andijon': 'Андижан',
    'Buxoro': 'Бухара', "Farg'ona": 'Фергана', 'Jizzax': 'Джизак', 'Xorazm': 'Хорезм', 'Namangan': 'Наманган',
    'Navoiy': 'Навои', 'Qashqadaryo': 'Кашкадарья', "Qoraqalpog'iston": 'Каракалпакстан', 'Samarqand': 'Самарканд',
    'Sirdaryo': 'Сырдарья', 'Surxondaryo': 'Сурхандарья',
    // Turlar
    'Kiyim': 'Одежда', 'Poyabzal': 'Обувь', 'Bolalar uchun': 'Для детей', "Uy-ro'zg'or": 'Для дома',
    'Mebel': 'Мебель', 'Elektronika': 'Электроника', 'Kitoblar': 'Книги', 'Boshqa': 'Другое',

    // Umumiy
    'Zarurat — keraksizini ber, keraklisini ol': 'Zarurat — отдай ненужное, возьми нужное',
    'keraksizini ber, keraklisini ol. Hammasi bepul.': 'отдай ненужное, возьми нужное. Всё бесплатно.',
    "Narsani olishda ehtiyot bo'ling: oldindan pul so'ragan odamga to'lamang.": 'Будьте осторожны: не платите тому, кто просит деньги заранее.',
    'Xatolik yuz berdi': 'Произошла ошибка',
    'hozirgina': 'только что',
    '{n} daqiqa oldin': '{n} мин. назад',
    '{n} soat oldin': '{n} ч. назад',
    '{n} kun oldin': '{n} дн. назад',
    'Bosh sahifa': 'Главная',
    'Xabarlar': 'Сообщения',
    'Profil': 'Профиль',
    'Taklif': 'Отзыв',
    'Takliflar va kamchiliklar': 'Предложения и ошибки',
    'Narsa berish': 'Отдать вещь',
    'Kirish': 'Войти',
    'Asosiy': 'Главная',
    "E'lonlarim": 'Мои объявления',
    'Yangi xabar keldi': 'Новое сообщение',

    // Bosh sahifa
    '100% bepul platforma': '100% бесплатная платформа',
    'Keraksizini ber,': 'Отдай ненужное,',
    'keraklisini ol.': 'возьми нужное.',
    "Uyingizdagi ortiqcha narsalar kimgadir juda kerak. Bepul joylang — kerakli odam o'zi qo'ng'iroq qiladi yoki yozadi.":
      'Лишние вещи у вас дома кому-то очень нужны. Разместите бесплатно — нуждающийся сам позвонит или напишет.',
    'Masalan: kurtka, beshik, kitob...': 'Например: куртка, кроватка, книга...',
    'Qidirish': 'Найти',
    'Rasmga oling': 'Сфотографируйте',
    "E'lon joylang": 'Разместите объявление',
    'Egasiga yetkazing': 'Передайте нуждающемуся',
    'Nima qidiryapsiz?': 'Что вы ищете?',
    'Hammasi': 'Все',
    "«{q}» bo'yicha natijalar": 'Результаты по «{q}»',
    "So'nggi e'lonlar": 'Последние объявления',
    "Butun O'zbekiston": 'Весь Узбекистан',
    'Filtrlarni tozalash': 'Сбросить фильтры',
    "Yana ko'rsatish": 'Показать ещё',
    'Taklif yoki kamchilik bormi?': 'Есть предложение или нашли ошибку?',
    'Saytni yaxshilashga yordam bering — fikringizni yozing.': 'Помогите улучшить сайт — напишите нам.',
    'Hech narsa topilmadi': 'Ничего не найдено',
    "Boshqa so'z yoki hududni sinab ko'ring.": 'Попробуйте другое слово или регион.',
    "Hozircha e'lonlar yo'q": 'Пока нет объявлений',
    "Birinchi bo'lib keraksiz narsangizni bering!": 'Будьте первым — отдайте ненужную вещь!',
    'BEPUL': 'БЕСПЛАТНО',

    // E'lon sahifasi
    'Orqaga': 'Назад',
    "Berib bo'lingan": 'Уже отдано',
    'Berildi': 'Отдано',
    'Bepul': 'Бесплатно',
    'Hudud': 'Регион',
    'Aniq manzil': 'Точный адрес',
    'Telefon': 'Телефон',
    'Joylangan': 'Размещено',
    'Beruvchi': 'Отдаёт',
    'Qayta faollashtirish': 'Активировать снова',
    'Berildi deb belgilash': 'Отметить как отданное',
    'Tahrirlash': 'Редактировать',
    'Ulashish': 'Поделиться',
    "O'chirish": 'Удалить',
    "Qo'ng'iroq qilish": 'Позвонить',
    "Qo'ng'iroq": 'Позвонить',
    'Sayt orqali yozish': 'Написать на сайте',
    'Yozish': 'Написать',
    "Bu narsa bepul. Oldindan pul yoki karta ma'lumotini so'rashsa, ehtiyot bo'ling.":
      'Эта вещь бесплатна. Будьте осторожны, если у вас просят деньги или данные карты.',
    'Havola nusxalandi': 'Ссылка скопирована',
    "E'lon qayta faollashtirildi": 'Объявление снова активно',
    'Rahmat! Yaxshilik qildingiz': 'Спасибо! Вы сделали доброе дело',
    "E'lonni o'chirasizmi?": 'Удалить объявление?',
    "E'lon o'chirildi": 'Объявление удалено',

    // Kirish / ro'yxat
    'Hammasi butunlay bepul': 'Всё полностью бесплатно',
    "10 soniyada ro'yxatdan o'tish": 'Регистрация за 10 секунд',
    "Jonli chat va qo'ng'iroq": 'Живой чат и звонки',
    'Bir marta kirasiz — doim tizimdasiz': 'Войдите один раз — и вы всегда в системе',
    'Zarurat — yaxshilik ulashish platformasi': 'Zarurat — платформа добрых дел',
    'Xush kelibsiz': 'Добро пожаловать',
    'Telefon raqamingiz va parolingiz bilan kiring': 'Войдите по номеру телефона и паролю',
    'Telefon raqam': 'Номер телефона',
    'Parol': 'Пароль',
    "Hisobingiz yo'qmi?": 'Нет аккаунта?',
    "Ro'yxatdan o'ting": 'Зарегистрируйтесь',
    "Ro'yxatdan o'tish": 'Регистрация',
    'Atigi 3 ta maydon — 10 soniyada tayyor': 'Всего 3 поля — готово за 10 секунд',
    'Ismingiz': 'Ваше имя',
    'Masalan: Anvar': 'Например: Анвар',
    '(kamida 4 ta belgi)': '(минимум 4 символа)',
    'Hisobingiz bormi?': 'Уже есть аккаунт?',

    // E'lon formasi
    "Bu sizning e'loningiz emas": 'Это не ваше объявление',
    "O'zgarishlarni saqlash": 'Сохранить изменения',
    "E'lonni joylash": 'Разместить объявление',
    "E'longa qaytish": 'Вернуться к объявлению',
    "E'lonni tahrirlash": 'Редактирование объявления',
    'Rasmlar': 'Фотографии',
    "{n} tagacha rasm. Birinchi rasm asosiy bo'ladi — boshqasini asosiy qilish uchun ustiga bosing.":
      'До {n} фото. Первое фото будет главным — чтобы сделать главным другое, нажмите на него.',
    'Narsa haqida': 'О вещи',
    'Nomi': 'Название',
    'Masalan: Bolalar kurtkasi, 5–6 yosh': 'Например: детская куртка, 5–6 лет',
    'Turi': 'Категория',
    'Tavsif': 'Описание',
    '(ixtiyoriy)': '(необязательно)',
    "Holati, o'lchami, rangi va h.k.": 'Состояние, размер, цвет и т.д.',
    'Manzil va aloqa': 'Адрес и контакты',
    'Tanlang': 'Выберите',
    "Tuman, ko'cha, uy raqami yoki mo'ljal": 'Район, улица, дом или ориентир',
    'Asosiy|rasm': 'Главное',
    "Rasm qo'shish": 'Добавить фото',
    "Kamida bitta rasm qo'shing": 'Добавьте хотя бы одно фото',
    'Yuklanmoqda...': 'Загрузка...',
    'Saqlandi': 'Сохранено',
    "E'lon joylandi!": 'Объявление размещено!',

    // Profil
    'Chiqish': 'Выйти',
    "Jami e'lon": 'Всего объявлений',
    'Faol': 'Активно',
    'Fikringizni yuboring va javoblarni kuzating': 'Отправьте отзыв и следите за ответами',
    "Mening e'lonlarim": 'Мои объявления',
    'Yangi': 'Новое',
    "Hali e'lon bermagansiz": 'У вас пока нет объявлений',
    'Uyingizdagi keraksiz narsalarni boshqalarga bering.': 'Отдайте ненужные вещи тем, кому они нужны.',
    'Hisobdan chiqasizmi?': 'Выйти из аккаунта?',

    // Chat
    "Hali xabar yo'q": 'Сообщений пока нет',
    "Hozircha xabarlar yo'q": 'Пока нет сообщений',
    "Biror e'longa yozsangiz, suhbat shu yerda ko'rinadi.": 'Когда вы напишете по объявлению, переписка появится здесь.',
    "E'lonlarni ko'rish": 'Смотреть объявления',
    'Xabar yozing...': 'Напишите сообщение...',
    'Yuborish': 'Отправить',
    "Salom bering va narsa haqida so'rang": 'Поздоровайтесь и спросите о вещи',

    // Takliflar
    'Kamchilik': 'Ошибка',
    "Ko'rib chiqilmoqda": 'На рассмотрении',
    'Hal qilindi': 'Решено',
    "Saytni yaxshilash bo'yicha g'oyangiz bormi yoki biror narsa ishlamayaptimi? Yozing — har bir murojaatni admin ko'rib chiqadi.":
      'Есть идея, как улучшить сайт, или что-то не работает? Напишите — администратор рассмотрит каждое обращение.',
    'Murojaat turi': 'Тип обращения',
    'Xabar': 'Сообщение',
    "Masalan: qidiruvda tuman bo'yicha filtr bo'lsa yaxshi bo'lardi...": 'Например: было бы удобно фильтровать поиск по району...',
    'Telefon yoki Telegram': 'Телефон или Telegram',
    'Javob olish uchun': 'Чтобы получить ответ',
    'Mening murojaatlarim': 'Мои обращения',
    'Rahmat! Murojaatingiz yuborildi': 'Спасибо! Ваше обращение отправлено',
    'Admin javobi:': 'Ответ администратора:',
    'Hali murojaat yubormagansiz.': 'Вы ещё не отправляли обращений.',
    'Bosh sahifaga': 'На главную',
  },

  en: {
    'Tilni tanlang': 'Choose language',
    'Toshkent shahri': 'Tashkent city', 'Toshkent viloyati': 'Tashkent region', 'Andijon': 'Andijan',
    'Buxoro': 'Bukhara', "Farg'ona": 'Fergana', 'Jizzax': 'Jizzakh', 'Xorazm': 'Khorezm', 'Namangan': 'Namangan',
    'Navoiy': 'Navoi', 'Qashqadaryo': 'Kashkadarya', "Qoraqalpog'iston": 'Karakalpakstan', 'Samarqand': 'Samarkand',
    'Sirdaryo': 'Syrdarya', 'Surxondaryo': 'Surkhandarya',
    'Kiyim': 'Clothes', 'Poyabzal': 'Shoes', 'Bolalar uchun': 'For kids', "Uy-ro'zg'or": 'Household',
    'Mebel': 'Furniture', 'Elektronika': 'Electronics', 'Kitoblar': 'Books', 'Boshqa': 'Other',

    'Zarurat — keraksizini ber, keraklisini ol': 'Zarurat — give what you don’t need, take what you do',
    'keraksizini ber, keraklisini ol. Hammasi bepul.': 'give what you don’t need, take what you do. Everything is free.',
    "Narsani olishda ehtiyot bo'ling: oldindan pul so'ragan odamga to'lamang.": 'Be careful: never pay anyone who asks for money in advance.',
    'Xatolik yuz berdi': 'Something went wrong',
    'hozirgina': 'just now',
    '{n} daqiqa oldin': '{n} min ago',
    '{n} soat oldin': '{n} h ago',
    '{n} kun oldin': '{n} d ago',
    'Bosh sahifa': 'Home',
    'Xabarlar': 'Messages',
    'Profil': 'Profile',
    'Taklif': 'Feedback',
    'Takliflar va kamchiliklar': 'Suggestions & issues',
    'Narsa berish': 'Give away',
    'Kirish': 'Log in',
    'Asosiy': 'Home',
    "E'lonlarim": 'My listings',
    'Yangi xabar keldi': 'New message',

    '100% bepul platforma': '100% free platform',
    'Keraksizini ber,': 'Give what you don’t need,',
    'keraklisini ol.': 'take what you do.',
    "Uyingizdagi ortiqcha narsalar kimgadir juda kerak. Bepul joylang — kerakli odam o'zi qo'ng'iroq qiladi yoki yozadi.":
      'Someone really needs the things you no longer use. Post them for free — people in need will call or message you.',
    'Masalan: kurtka, beshik, kitob...': 'E.g. jacket, crib, book...',
    'Qidirish': 'Search',
    'Rasmga oling': 'Take a photo',
    "E'lon joylang": 'Post a listing',
    'Egasiga yetkazing': 'Hand it over',
    'Nima qidiryapsiz?': 'What are you looking for?',
    'Hammasi': 'All',
    "«{q}» bo'yicha natijalar": 'Results for “{q}”',
    "So'nggi e'lonlar": 'Latest listings',
    "Butun O'zbekiston": 'All of Uzbekistan',
    'Filtrlarni tozalash': 'Clear filters',
    "Yana ko'rsatish": 'Show more',
    'Taklif yoki kamchilik bormi?': 'Have a suggestion or found an issue?',
    'Saytni yaxshilashga yordam bering — fikringizni yozing.': 'Help us improve the site — send us your feedback.',
    'Hech narsa topilmadi': 'Nothing found',
    "Boshqa so'z yoki hududni sinab ko'ring.": 'Try a different word or region.',
    "Hozircha e'lonlar yo'q": 'No listings yet',
    "Birinchi bo'lib keraksiz narsangizni bering!": 'Be the first to give something away!',
    'BEPUL': 'FREE',

    'Orqaga': 'Back',
    "Berib bo'lingan": 'Already given',
    'Berildi': 'Given',
    'Bepul': 'Free',
    'Hudud': 'Region',
    'Aniq manzil': 'Address',
    'Telefon': 'Phone',
    'Joylangan': 'Posted',
    'Beruvchi': 'Given by',
    'Qayta faollashtirish': 'Reactivate',
    'Berildi deb belgilash': 'Mark as given',
    'Tahrirlash': 'Edit',
    'Ulashish': 'Share',
    "O'chirish": 'Delete',
    "Qo'ng'iroq qilish": 'Call',
    "Qo'ng'iroq": 'Call',
    'Sayt orqali yozish': 'Message on site',
    'Yozish': 'Message',
    "Bu narsa bepul. Oldindan pul yoki karta ma'lumotini so'rashsa, ehtiyot bo'ling.":
      'This item is free. Be careful if someone asks you for money or card details.',
    'Havola nusxalandi': 'Link copied',
    "E'lon qayta faollashtirildi": 'Listing reactivated',
    'Rahmat! Yaxshilik qildingiz': 'Thank you for your kindness!',
    "E'lonni o'chirasizmi?": 'Delete this listing?',
    "E'lon o'chirildi": 'Listing deleted',

    'Hammasi butunlay bepul': 'Completely free',
    "10 soniyada ro'yxatdan o'tish": 'Sign up in 10 seconds',
    "Jonli chat va qo'ng'iroq": 'Live chat and calls',
    'Bir marta kirasiz — doim tizimdasiz': 'Log in once — stay signed in',
    'Zarurat — yaxshilik ulashish platformasi': 'Zarurat — a platform for sharing kindness',
    'Xush kelibsiz': 'Welcome back',
    'Telefon raqamingiz va parolingiz bilan kiring': 'Log in with your phone number and password',
    'Telefon raqam': 'Phone number',
    'Parol': 'Password',
    "Hisobingiz yo'qmi?": 'No account yet?',
    "Ro'yxatdan o'ting": 'Sign up',
    "Ro'yxatdan o'tish": 'Sign up',
    'Atigi 3 ta maydon — 10 soniyada tayyor': 'Just 3 fields — done in 10 seconds',
    'Ismingiz': 'Your name',
    'Masalan: Anvar': 'E.g. Anvar',
    '(kamida 4 ta belgi)': '(at least 4 characters)',
    'Hisobingiz bormi?': 'Already have an account?',

    "Bu sizning e'loningiz emas": 'This is not your listing',
    "O'zgarishlarni saqlash": 'Save changes',
    "E'lonni joylash": 'Post listing',
    "E'longa qaytish": 'Back to listing',
    "E'lonni tahrirlash": 'Edit listing',
    'Rasmlar': 'Photos',
    "{n} tagacha rasm. Birinchi rasm asosiy bo'ladi — boshqasini asosiy qilish uchun ustiga bosing.":
      'Up to {n} photos. The first one is the main photo — tap another to make it main.',
    'Narsa haqida': 'About the item',
    'Nomi': 'Title',
    'Masalan: Bolalar kurtkasi, 5–6 yosh': 'E.g. Kids’ jacket, age 5–6',
    'Turi': 'Category',
    'Tavsif': 'Description',
    '(ixtiyoriy)': '(optional)',
    "Holati, o'lchami, rangi va h.k.": 'Condition, size, colour, etc.',
    'Manzil va aloqa': 'Address and contact',
    'Tanlang': 'Select',
    "Tuman, ko'cha, uy raqami yoki mo'ljal": 'District, street, house number or landmark',
    'Asosiy|rasm': 'Main',
    "Rasm qo'shish": 'Add photo',
    "Kamida bitta rasm qo'shing": 'Add at least one photo',
    'Yuklanmoqda...': 'Uploading...',
    'Saqlandi': 'Saved',
    "E'lon joylandi!": 'Listing posted!',

    'Chiqish': 'Log out',
    "Jami e'lon": 'Total listings',
    'Faol': 'Active',
    'Fikringizni yuboring va javoblarni kuzating': 'Send feedback and track replies',
    "Mening e'lonlarim": 'My listings',
    'Yangi': 'New',
    "Hali e'lon bermagansiz": 'You have no listings yet',
    'Uyingizdagi keraksiz narsalarni boshqalarga bering.': 'Give the things you don’t need to people who do.',
    'Hisobdan chiqasizmi?': 'Log out of your account?',

    "Hali xabar yo'q": 'No messages yet',
    "Hozircha xabarlar yo'q": 'No messages yet',
    "Biror e'longa yozsangiz, suhbat shu yerda ko'rinadi.": 'When you message about a listing, the conversation will appear here.',
    "E'lonlarni ko'rish": 'Browse listings',
    'Xabar yozing...': 'Write a message...',
    'Yuborish': 'Send',
    "Salom bering va narsa haqida so'rang": 'Say hello and ask about the item',

    'Kamchilik': 'Issue',
    "Ko'rib chiqilmoqda": 'In review',
    'Hal qilindi': 'Resolved',
    "Saytni yaxshilash bo'yicha g'oyangiz bormi yoki biror narsa ishlamayaptimi? Yozing — har bir murojaatni admin ko'rib chiqadi.":
      'Have an idea to improve the site, or is something not working? Let us know — every message is reviewed by an admin.',
    'Murojaat turi': 'Type',
    'Xabar': 'Message',
    "Masalan: qidiruvda tuman bo'yicha filtr bo'lsa yaxshi bo'lardi...": 'E.g. it would be great to filter search by district...',
    'Telefon yoki Telegram': 'Phone or Telegram',
    'Javob olish uchun': 'So we can reply',
    'Mening murojaatlarim': 'My feedback',
    'Rahmat! Murojaatingiz yuborildi': 'Thank you! Your feedback has been sent',
    'Admin javobi:': 'Admin reply:',
    'Hali murojaat yubormagansiz.': 'You haven’t sent any feedback yet.',
    'Bosh sahifaga': 'Go to home page',
  },
};

// Tarjima: t('{n} kun oldin', { n: 3 })
function t(s, vars) {
  // "matn|kontekst" — bir xil o'zbekcha matn turli ma'noda bo'lsa; ko'rinishda "|"dan keyingisi tashlanadi
  let r = (DICT[lang] && DICT[lang][s]) ?? s.split('|')[0];
  if (vars) for (const k in vars) r = r.split(`{${k}}`).join(vars[k]);
  return r;
}

function setLang(l) {
  if (!LANGS[l]) return;
  lang = l;
  try { localStorage.setItem('lang', l); } catch { /* ignore */ }
  applyStaticLang();
}

// HTML'dagi o'zgarmas matnlar (data-i18n) va sarlavha
function applyStaticLang() {
  document.documentElement.lang = lang;
  document.title = t('Zarurat — keraksizini ber, keraklisini ol');
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    if (!el.dataset.i18nKey) el.dataset.i18nKey = el.textContent.trim();
    el.textContent = t(el.dataset.i18nKey);
  });
  const code = document.getElementById('langCode');
  if (code) code.textContent = lang.toUpperCase();
  document.querySelectorAll('#langList [data-lang]').forEach((b) => {
    const on = b.dataset.lang === lang;
    b.classList.toggle('active', on);
    b.setAttribute('aria-checked', on);
  });
}
