// Server xato xabarlarining tarjimalari. Kalit — o'zbekcha matn (standart til).
// Til brauzerdan "X-Lang" sarlavhasi orqali keladi (uz | ru | en).

const MAX_PHOTOS_TEXT = (n) => ({
  [`Ko'pi bilan ${n} ta rasm`]: { ru: `Не более ${n} фото`, en: `No more than ${n} photos` },
});

const MESSAGES = {
  'Avval tizimga kiring': { ru: 'Сначала войдите в систему', en: 'Please log in first' },
  'Ismingizni kiriting': { ru: 'Введите ваше имя', en: 'Enter your name' },
  "Telefon raqam noto'g'ri": { ru: 'Неверный номер телефона', en: 'Invalid phone number' },
  "Parol kamida 4 ta belgidan iborat bo'lsin": { ru: 'Пароль должен содержать минимум 4 символа', en: 'Password must be at least 4 characters' },
  "Bu raqam ro'yxatdan o'tgan. \"Kirish\" orqali kiring": {
    ru: 'Этот номер уже зарегистрирован. Войдите через «Войти»',
    en: 'This number is already registered. Please log in',
  },
  "Juda ko'p urinish. 15 daqiqadan keyin qayta urinib ko'ring": {
    ru: 'Слишком много попыток. Попробуйте через 15 минут',
    en: 'Too many attempts. Try again in 15 minutes',
  },
  "Telefon raqam yoki parol noto'g'ri": { ru: 'Неверный номер телефона или пароль', en: 'Wrong phone number or password' },
  "E'lon topilmadi": { ru: 'Объявление не найдено', en: 'Listing not found' },
  'Narsa nomini kiriting': { ru: 'Введите название вещи', en: 'Enter the item title' },
  'Aniq manzilni kiriting': { ru: 'Введите точный адрес', en: 'Enter the address' },
  'Kamida bitta rasm yuklang': { ru: 'Загрузите хотя бы одно фото', en: 'Upload at least one photo' },
  "Bu sizning e'loningiz emas": { ru: 'Это не ваше объявление', en: 'This is not your listing' },
  'Kamida bitta rasm qoldiring': { ru: 'Оставьте хотя бы одно фото', en: 'Keep at least one photo' },
  "O'z e'loningizga yoza olmaysiz": { ru: 'Нельзя писать по своему объявлению', en: 'You can’t message your own listing' },
  'Suhbat topilmadi': { ru: 'Переписка не найдена', en: 'Conversation not found' },
  "Xabar bo'sh": { ru: 'Сообщение пустое', en: 'Message is empty' },
  'Fikringizni batafsilroq yozing': { ru: 'Опишите подробнее', en: 'Please write a bit more detail' },
  "Juda ko'p murojaat. Birozdan keyin qayta urinib ko'ring": {
    ru: 'Слишком много обращений. Попробуйте чуть позже',
    en: 'Too many submissions. Please try again later',
  },
  'Topilmadi': { ru: 'Не найдено', en: 'Not found' },
  'Rasm hajmi juda katta (maks. 8 MB)': { ru: 'Фото слишком большое (макс. 8 МБ)', en: 'Photo is too large (max 8 MB)' },
  'Rasm yuklashda xatolik': { ru: 'Ошибка загрузки фото', en: 'Photo upload failed' },
  'Serverda xatolik': { ru: 'Ошибка сервера', en: 'Server error' },
};

function translator(maxPhotos) {
  Object.assign(MESSAGES, MAX_PHOTOS_TEXT(maxPhotos));
  return (msg, lang) => (lang && MESSAGES[msg]?.[lang]) || msg;
}

module.exports = { translator };
