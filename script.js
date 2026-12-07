(function () {
  "use strict";

  /* ================= CONFIG ================= */
  // Paste your Firebase web app config here (Firebase console > Project settings > Your apps).
  var FIREBASE_CONFIG = {
    apiKey: "AIzaSyAZ_ypNB-ehTsR7bXRWiHotCmbUkRN7wZE",
    authDomain: "tilawat-81ffd.firebaseapp.com",
    projectId: "tilawat-81ffd",
    appId: "1:866871678876:web:aeedc91b6c022f57389a59"
  };

  var SURAH_API = "https://api.alquran.cloud/v1/surah";
  var AYAH_API = function (n) { return "https://api.alquran.cloud/v1/surah/" + n + "/quran-uthmani"; };
  var PAGE_API = function (n) { return "https://api.alquran.cloud/v1/page/" + n + "/quran-uthmani"; };
  var TAFSIR_AR_API = function (n) { return "https://api.alquran.cloud/v1/surah/" + n + "/ar.muyassar"; };
  var TAFSIR_EN_API = null; // set when a reliable English tafsir source is chosen
  var AUDIO_BASE = "https://everyayah.com/data/";
  var THEME_KEY = "qr_theme_v1";
  var LANG_KEY = "qr_lang_v1";

  // First page of each surah in the Madani mushaf (1..114). Verify if you need exact values.
  var PAGE_START = [1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,322,332,342,350,359,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,477,483,489,496,499,502,507,511,515,518,520,523,526,528,531,534,537,542,545,549,551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,586,587,587,589,590,591,591,592,593,594,595,595,596,596,597,597,598,598,599,599,600,600,601,601,601,602,602,602,603,603,603,604,604,604];

  /* ================= RECITERS (20) ================= */
  // folder = everyayah.com folder. Photo file: images/<id>.jpg
  var RECITERS = [
    { id: "alafasy", ar: "مشاري راشد العفاسي", en: "Mishary Rashid Alafasy", style: "murattal", folder: "Alafasy_128kbps", bitrate: "128", bioAr: "قارئ كويتي معاصر، اشتهر بصوته الواضح وتلاواته المرتلة التي انتشرت في العالم الإسلامي.", bioEn: "Kuwaiti contemporary reciter, known for his clear voice and widely shared murattal recitations." },
    { id: "basit-m", ar: "عبد الباسط عبد الصمد", en: "Abdul Basit Abdul Samad", style: "murattal", folder: "Abdul_Basit_Murattal_192kbps", bitrate: "192", bioAr: "من أشهر قراء القرن العشرين المصريين، وصوته من أكثر الأصوات انتشاراً في الإذاعات والتسجيلات.", bioEn: "One of the most celebrated Egyptian reciters of the 20th century, whose recordings are widely broadcast." },
    { id: "basit-j", ar: "عبد الباسط عبد الصمد (مجوّد)", en: "Abdul Basit (Mujawwad)", style: "mujawwad", folder: "Abdul_Basit_Mujawwad_128kbps", bitrate: "128", bioAr: "التلاوة المجودة لعبد الباسط، وتتميز بالمدود والتمهل وإظهار جمال الصوت.", bioEn: "Abdul Basit's mujawwad style, known for elongated rules of tajweed and a slow, expressive delivery." },
    { id: "minshawy-m", ar: "محمد صديق المنشاوي", en: "Mohamed Siddiq El-Minshawi", style: "murattal", folder: "Minshawy_Murattal_128kbps", bitrate: "128", bioAr: "قارئ مصري من جيل الرواد، اشتهر بالتلاوة المرتلة والمجودة معاً.", bioEn: "Egyptian pioneer reciter, famous for both murattal and mujawwad recitation." },
    { id: "minshawy-j", ar: "محمد صديق المنشاوي (مجوّد)", en: "El-Minshawi (Mujawwad)", style: "mujawwad", folder: "Minshawy_Mujawwad_192kbps", bitrate: "192", bioAr: "التلاوة المجودة للمنشاوي، وهي من أعمق التلاوات في إظهار أحكام التجويد.", bioEn: "El-Minshawi's mujawwad recitation, a deep display of tajweed rules." },
    { id: "husary", ar: "محمود خليل الحصري", en: "Mahmoud Khalil Al-Husary", style: "murattal", folder: "Husary_128kbps", bitrate: "128", bioAr: "شيخ المقارئ المصرية، وسجّل المصحف كاملاً للتعليم وأشهر تلاواته المرتلة.", bioEn: "A master of Egyptian recitation who recorded the full Quran for teaching purposes." },
    { id: "sudais", ar: "عبد الرحمن السديس", en: "Abdulrahman As-Sudais", style: "murattal", folder: "Abdurrahmaan_As-Sudais_192kbps", bitrate: "192", bioAr: "إمام وخطيب المسجد الحرام بمكة المكرمة، وتلاواته تصل إلى ملايين المستمعين.", bioEn: "Imam and khatib of the Grand Mosque in Makkah, with a very large international audience." },
    { id: "muaiqly", ar: "ماهر المعيقلي", en: "Maher Al-Muaiqly", style: "murattal", folder: "Maher_AlMuaiqly_64kbps", bitrate: "64", bioAr: "إمام بالمسجد الحرام، ومن أشهر القراء المعاصرين في العالم الإسلامي.", bioEn: "Imam at the Grand Mosque in Makkah and one of the best-known contemporary reciters." },
    { id: "shuraym", ar: "سعود الشريم", en: "Saud Al-Shuraim", style: "murattal", folder: "Saood_ash-Shuraym_128kbps", bitrate: "128", bioAr: "إمام وخطيب بالمسجد الحرام، ويتميز بتلاوة هادئة وواضحة.", bioEn: "Imam and khatib at the Grand Mosque in Makkah, known for a calm and clear recitation." },
    { id: "rifai", ar: "هاني الرفاعي", en: "Hani Ar-Rifai", style: "murattal", folder: "Hani_Rifai_192kbps", bitrate: "192", bioAr: "إمام بالمسجد النبوي بالمدينة المنورة، واشتهر بتلاوته المتقنة.", bioEn: "Imam at the Prophet's Mosque in Madinah, known for his precise recitation." },
    { id: "ghamdi", ar: "سعد الغامدي", en: "Saad Al-Ghamdi", style: "murattal", folder: "Ghamadi_40kbps", bitrate: "40", bioAr: "قارئ سعودي معروف، وتلاواته منتشرة بين المستمعين عبر الإنترنت.", bioEn: "Well-known Saudi reciter whose recitations are widely shared online." },
    { id: "ayyoub", ar: "محمد أيوب", en: "Mohammad Ayyoub", style: "murattal", folder: "Muhammad_Ayyoub_128kbps", bitrate: "128", bioAr: "قارئ معاصر معروف بتلاواته المرتلة الهادئة.", bioEn: "Contemporary reciter known for calm murattal recitations." },
    { id: "ajmy", ar: "أحمد بن علي العجمي", en: "Ahmed Al-Ajmy", style: "murattal", folder: "Ahmed_ibn_Ali_al-Ajamy_128kbps", bitrate: "128", bioAr: "قارئ معاصر له تلاوات منتشرة، ويتميز بالأداء الهادئ.", bioEn: "Contemporary reciter with widely shared recitations and a calm style." },
    { id: "basfar", ar: "عبد الله بصفر", en: "Abdullah Basfar", style: "murattal", folder: "Abdullah_Basfar_192kbps", bitrate: "192", bioAr: "قارئ سعودي معروف بتلاواته المرتلة وصوته العذب.", bioEn: "Saudi reciter known for murattal recitations and a melodious voice." },
    { id: "dossary", ar: "ياسر الدوسري", en: "Yasser Ad-Dussary", style: "murattal", folder: "Yasser_Ad-Dussary_128kbps", bitrate: "128", bioAr: "إمام وقارئ سعودي، وتلاواته من الأكثر انتشاراً بين الشباب.", bioEn: "Saudi imam and reciter, popular among young listeners." },
    { id: "akhdar", ar: "إبراهيم الأخضر", en: "Ibrahim Al-Akhdar", style: "murattal", folder: "Ibrahim_Akhdar_128kbps", bitrate: "128", bioAr: "قارئ سعودي معاصر، له تلاوات مرتلة منتشرة.", bioEn: "Contemporary Saudi reciter with widely shared murattal recitations." },
    { id: "tablawi", ar: "محمد الطبلاوي", en: "Mohammad Al-Tablawi", style: "murattal", folder: "Mohammad_al_Tablaway_128kbps", bitrate: "128", bioAr: "قارئ مصري من جيل الرواد، عُرف بتلاوته المرتلة والمجودة.", bioEn: "Egyptian reciter from the pioneering generation, known for murattal and mujawwad recitation." },
    { id: "fares", ar: "فارس عباد", en: "Fares Abbad", style: "murattal", folder: "Fares_Abbad_64kbps", bitrate: "64", bioAr: "قارئ سعودي معاصر، وتلاواته منتشرة عبر المنصات الإسلامية.", bioEn: "Contemporary Saudi reciter whose recitations circulate widely on Islamic platforms." }
  ];

  /* ================= I18N ================= */
  var T = {
    ar: {
      skip: "تخطي إلى المحتوى", brand: "تلاوات القرآن الكريم",
      navHome: "الرئيسية", navReciters: "الشيوخ", navMushaf: "المصحف", navFavorites: "المفضلة",
      heroTitle: "القرآن الكريم بأصوات القراء",
      heroLead: "استمع إلى تلاوات مرتلة ومجودة من 20 قارئاً، آية بآية أو السورة كاملة، مع النص العثماني وتفسير الآيات.",
      searchPh: "ابحث عن شيخ أو سورة...", searchReciterPh: "ابحث عن قارئ...", searchSurahPh: "ابحث عن سورة...",
      statReciters: "قارئ", statSurahs: "سورة", statFav: "في المفضلة",
      qReciters: "الشيوخ", qRecitersD: "تعرّف على القراء واستمع لتلاواتهم المرتلة والمجودة.",
      qMushaf: "المصحف", qMushafD: "افتح أي صفحة واقرأ الآيات مع تفسيرها.",
      qFav: "المفضلة", qFavD: "احفظ شيوخك وسورك وصفحاتك المفضلة للرجوع إليها بسرعة.",
      featured: "قراء مميزون", viewAll: "عرض الكل",
      chooseReciter: "اختر القارئ", fAll: "الكل", fMurattal: "مرتّلة", fMujawwad: "مجوّدة",
      noReciter: "لا يوجد قارئ بهذا الاسم.", backReciters: "رجوع للشيوخ", surahsOf: "السور بصوت الشيخ",
      loading: "جارِ التحميل...", loadingAyahs: "جارِ تحميل الآيات...",
      mushafTitle: "المصحف الشريف", back: "رجوع",
      playAll: "تشغيل السورة كاملة", prevSurah: "السورة السابقة", nextSurah: "السورة التالية",
      prevPage: "الصفحة السابقة", nextPage: "الصفحة التالية", pageInputPh: "رقم الصفحة", goPage: "اذهب", listenPage: "🎧 استماع للصفحة", pickReciter: "اختر الشيخ",
      surahIndex: "فهرس السور", pageWord: "صفحة", juz: "الجزء", hizb: "الحزب",
      favTitle: "المفضلة", favReciters: "الشيوخ المفضلون", favSurahs: "السور المفضلة", favPages: "الصفحات المفضلة",
      emptyFavR: "لم تضف أي شيخ للمفضلة بعد.", emptyFavS: "لم تضف أي سورة للمفضلة بعد.", emptyFavP: "لم تضف أي صفحة للمفضلة بعد.",
      favLoginPrompt: "سجّل دخولك عشان تشوف مفضلتك وتحفظها على حسابك.",
      sourceAudio: "التلاوات من", sourceText: "والنص من", rights: "جميع الحقوق محفوظة للتلاوات أصحابها.",
      styleMurattal: "مرتّلة", styleMujawwad: "مجوّدة", bitrate: "جودة الصوت", kbps: "كيلوبت/ث",
      listen: "استمع إلى السور", ayahsCount: "آية", meccan: "مكية", medinan: "مدنية",
      tafsirShow: "التفسير", tafsirHide: "إخفاء", tafsirLabel: "التفسير الميسر", tafsirEnLabel: "Explanation (English)",
      tafsirUnavailable: "التفسير غير متاح حالياً.",
      errSurahs: "تعذّر تحميل قائمة السور. تأكد من اتصال الإنترنت ثم أعد المحاولة.",
      errAyahs: "تعذّر تحميل الآيات. أعد المحاولة لاحقاً.",
      errPlay: "تعذّر تشغيل هذه الآية، جرّب قارئاً آخر أو أعد المحاولة.",
      addFav: "أضف للمفضلة", removeFav: "أزل من المفضلة", addedFav: "تمت الإضافة للمفضلة", removedFav: "تمت الإزالة من المفضلة",
      searchNoResult: "لا توجد نتائج", resultReciter: "شيخ", resultSurah: "سورة",
      playAyah: "تشغيل الآية", play: "تشغيل", pause: "إيقاف مؤقت", ayahWord: "آية",
      login: "تسجيل الدخول", signUp: "إنشاء حساب", signIn: "تسجيل الدخول", logout: "تسجيل الخروج",
      loginSub: "ادخل بحسابك لحفظ المفضلة على أي جهاز.", signUpSub: "أنشئ حساباً جديداً لحفظ مفضلتك.",
      email: "البريد الإلكتروني", password: "كلمة المرور", or: "أو",
      google: "المتابعة بحساب Google", facebook: "المتابعة بحساب Facebook",
      forgot: "نسيت كلمة المرور؟", noAccount: "ما عندكش حساب؟", haveAccount: "عندك حساب بالفعل؟", signUpLink: "إنشاء حساب", signInLink: "تسجيل الدخول",
      resetSent: "تم إرسال رابط إعادة تعيين كلمة المرور لبريدك.",
      loggedIn: "أهلاً بيك!", loggedOut: "تم تسجيل الخروج.",
      editProfile: "إعدادات الحساب", profileSub: "غيّر اسمك وصورتك، وهتتحفظ على حسابك.",
      changePhoto: "تغيير الصورة", displayName: "الاسم", save: "حفظ", saved: "تم الحفظ.",
      cfgMissing: "تسجيل الدخول يحتاج إعداد Firebase أولاً (انظر تعليمات الإعداد).",
      cloudErr: "حصلت مشكلة في الاتصال بالحساب. حاول تاني.",
      loginForFav: "سجّل دخولك الأول عشان تحفظ في المفضلة.",
      authErr: "حصل خطأ، حاول تاني.",
      themeLabel: "تبديل الوضع الليلي والنهاري", languageLabel: "English",
      pageFavAdded: "تمت إضافة الصفحة للمفضلة", pageFavRemoved: "تمت إزالة الصفحة من المفضلة"
    },
    en: {
      skip: "Skip to content", brand: "Quran Recitations",
      navHome: "Home", navReciters: "Reciters", navMushaf: "Mushaf", navFavorites: "Favorites",
      heroTitle: "The Holy Quran by Famous Reciters",
      heroLead: "Listen to murattal and mujawwad recitations from 20 reciters, verse by verse or the full surah, with Uthmani text and tafsir explanations.",
      searchPh: "Search a reciter or surah...", searchReciterPh: "Search a reciter...", searchSurahPh: "Search a surah...",
      statReciters: "Reciters", statSurahs: "Surahs", statFav: "In favorites",
      qReciters: "Reciters", qRecitersD: "Discover reciters and listen to their murattal and mujawwad recitations.",
      qMushaf: "Mushaf", qMushafD: "Open any page, read its verses, and see their explanations.",
      qFav: "Favorites", qFavD: "Save your favorite reciters, surahs and pages to return to them quickly.",
      featured: "Featured reciters", viewAll: "View all",
      chooseReciter: "Choose a reciter", fAll: "All", fMurattal: "Murattal", fMujawwad: "Mujawwad",
      noReciter: "No reciter found with this name.", backReciters: "Back to reciters", surahsOf: "Surahs by this reciter",
      loading: "Loading...", loadingAyahs: "Loading verses...",
      mushafTitle: "The Noble Mushaf", back: "Back",
      playAll: "Play full surah", prevSurah: "Previous surah", nextSurah: "Next surah",
      prevPage: "Previous page", nextPage: "Next page", pageInputPh: "Page number", goPage: "Go", listenPage: "🎧 Listen to page", pickReciter: "Choose a reciter",
      surahIndex: "Surah index", pageWord: "Page", juz: "Juz", hizb: "Hizb",
      favTitle: "Favorites", favReciters: "Favorite reciters", favSurahs: "Favorite surahs", favPages: "Favorite pages",
      emptyFavR: "You haven't added any reciter to favorites yet.", emptyFavS: "You haven't added any surah to favorites yet.", emptyFavP: "You haven't added any page to favorites yet.",
      favLoginPrompt: "Sign in to see your favorites and keep them on your account.",
      sourceAudio: "Audio from", sourceText: "Text from", rights: "All rights to the recitations belong to their reciters.",
      styleMurattal: "Murattal", styleMujawwad: "Mujawwad", bitrate: "Audio quality", kbps: "kbps",
      listen: "Listen to surahs", ayahsCount: "verses", meccan: "Meccan", medinan: "Medinan",
      tafsirShow: "Explanation", tafsirHide: "Hide", tafsirLabel: "Tafsir (Arabic)", tafsirEnLabel: "Explanation (English)",
      tafsirUnavailable: "Explanation is not available right now.",
      errSurahs: "Could not load the surah list. Check your connection and try again.",
      errAyahs: "Could not load the verses. Please try again later.",
      errPlay: "This verse could not be played. Try another reciter or retry.",
      addFav: "Add to favorites", removeFav: "Remove from favorites", addedFav: "Added to favorites", removedFav: "Removed from favorites",
      searchNoResult: "No results", resultReciter: "Reciter", resultSurah: "Surah",
      playAyah: "Play verse", play: "Play", pause: "Pause", ayahWord: "verse",
      login: "Sign in", signUp: "Create account", signIn: "Sign in", logout: "Sign out",
      loginSub: "Sign in to keep your favorites on any device.", signUpSub: "Create an account to save your favorites.",
      email: "Email", password: "Password", or: "or",
      google: "Continue with Google", facebook: "Continue with Facebook",
      forgot: "Forgot password?", noAccount: "No account yet?", haveAccount: "Already have an account?", signUpLink: "Create account", signInLink: "Sign in",
      resetSent: "A password reset link was sent to your email.",
      loggedIn: "Welcome!", loggedOut: "Signed out.",
      editProfile: "Account settings", profileSub: "Change your name and photo; they will be saved to your account.",
      changePhoto: "Change photo", displayName: "Name", save: "Save", saved: "Saved.",
      cfgMissing: "Sign-in needs Firebase setup first (see the setup notes).",
      cloudErr: "Connection problem with your account. Please try again.",
      loginForFav: "Sign in first to save favorites.",
      authErr: "Something went wrong, please try again.",
      themeLabel: "Toggle dark and light mode", languageLabel: "العربية",
      pageFavAdded: "Page added to favorites", pageFavRemoved: "Page removed from favorites"
    }
  };

  /* ================= STATE ================= */
  var state = {
    lang: "ar",
    theme: "light",
    view: "home",
    filter: "all",
    surahs: null,
    reciter: null,
    surah: null,
    ayahs: [],
    tafsirAr: [],
    tafsirEn: [],
    openTafsir: {},
    current: -1,
    playAll: false,
    pageNo: null,
    pageMode: false,
    pageIdx: 0,
    trackToken: 0,
    trackFor: null,
    trackUrl: null,
    pageStarts: [],
    pageWords: [],
    lastWord: -1,
    raf: null,
    autoAdvancing: false,
    pickerFilter: "all",
    repeatMap: {},
    repeatLeft: 1,
    surahRepeatLeft: 1,
    user: null,
    profile: null,
    favs: emptyFavs()
  };
  var pageCache = {};
  var pageFetching = {};

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var audioA = $("#audio"), audioB = new Audio();
  var audio = audioA;

  var ICON = {
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z"/></svg>',
    heartFill: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
  };

  function emptyFavs() { return { reciters: [], surahs: [], pages: [] }; }
  function normalizeFavs(f) {
    f = f || {};
    return { reciters: f.reciters || [], surahs: f.surahs || [], pages: f.pages || [] };
  }
  function t(k) { return (T[state.lang] && T[state.lang][k]) || T.ar[k] || k; }
  function pad3(n) { return ("00" + n).slice(-3); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function digits(n) { return Number(n).toLocaleString(state.lang === "ar" ? "ar-EG" : "en-US"); }
  function reciterName(r) { return state.lang === "ar" ? r.ar : r.en; }
  function surahName(s) { return state.lang === "ar" ? s.name : s.englishName; }
  function findReciter(id) { for (var i = 0; i < RECITERS.length; i++) if (RECITERS[i].id === id) return RECITERS[i]; return null; }
  function surahMeta(n) { return state.surahs && state.surahs.filter(function (s) { return s.number === n; })[0]; }
  function ayahAudioUrl(r, s, a) { return AUDIO_BASE + r.folder + "/" + pad3(s) + pad3(a) + ".mp3"; }
  function isFav(type, id) { return state.favs[type].indexOf(id) > -1; }
  function avatarHtml(r, initials) {
    return '<span class="avatar">' + esc(initials) +
      '<img src="images/' + esc(r.id) + '.jpg" alt="" loading="lazy" onerror="this.remove()"></span>';
  }
  function initialsOf(name) {
    return String(name || "?").split(/[\s()]+/).filter(Boolean).map(function (w) { return w[0]; }).slice(0, 2).join("").toUpperCase();
  }

  var actx = null;
  function getActx() {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
    return actx;
  }
  // Soft, short, calm tap on UI buttons. Silent while recitation plays.
  function softChime() {
    if (!audio.paused) return;
    try {
      getActx();
      var now = actx.currentTime;
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(660, now);
      o.frequency.exponentialRampToValueAtTime(520, now + 0.18);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.02, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      o.connect(g); g.connect(actx.destination);
      o.start(now); o.stop(now + 0.25);
    } catch (e) {}
  }

  var toastTimer = null;
  function toast(msg) {
    var old = document.querySelector(".toast"); if (old) old.remove();
    var el = document.createElement("div");
    el.className = "toast"; el.setAttribute("role", "status"); el.textContent = msg;
    document.body.appendChild(el);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.remove(); }, 3000);
  }

  function updateFavCounts() {
    var n = state.favs.reciters.length + state.favs.surahs.length + state.favs.pages.length;
    $("#favCount").textContent = digits(n);
    $("#statFav").textContent = digits(n);
  }

  /* ================= LANGUAGE & THEME ================= */
  function applyLang() {
    var html = document.documentElement;
    html.lang = state.lang;
    html.dir = state.lang === "ar" ? "rtl" : "ltr";
    document.body.setAttribute("dir", html.dir);
    $("#langBtn").textContent = t("languageLabel");
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    $$("[data-i18n-ph]").forEach(function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph"))); });
    $("#year").textContent = new Date().getFullYear();
    document.title = state.lang === "ar"
      ? "القرآن الكريم بأصوات القراء | استمع للتلاوات المرتلة والمجودة"
      : "The Holy Quran by Famous Reciters | Listen Online";
    renderAuthUI();
    applyTheme();
    renderCurrentView();
    try { localStorage.setItem(LANG_KEY, state.lang); } catch (e) {}
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    var b = $("#themeBtn");
    b.innerHTML = state.theme === "dark" ? ICON.sun : ICON.moon;
    b.setAttribute("aria-label", t("themeLabel"));
    b.setAttribute("title", t("themeLabel"));
  }

  // Bubble transition from the button outward (View Transitions API when available)
  function toggleTheme() {
    var next = state.theme === "dark" ? "light" : "dark";
    var apply = function () {
      state.theme = next;
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      applyTheme();
    };
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) { apply(); return; }
    var r = $("#themeBtn").getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    var vt = document.startViewTransition(apply);
    vt.ready.then(function () {
      document.documentElement.animate(
        { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + radius + "px at " + x + "px " + y + "px)"] },
        { duration: 650, easing: "cubic-bezier(.2,.8,.2,1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(function () {});
  }

  function loadTheme() {
    try {
      var s = localStorage.getItem(THEME_KEY);
      if (s === "dark" || s === "light") state.theme = s;
    } catch (e) {}
    applyTheme();
  }

  /* ================= ROUTER (back button works) ================= */
  function urlOf(s) {
    var p = new URLSearchParams();
    if (state.lang === "en") p.set("lang", "en");
    if (s.view === "reciter") p.set("reciter", s.reciter);
    if (s.view === "reader") { p.set("reciter", s.reciter); p.set("surah", s.surah); }
    if (s.view === "mushaf") p.set("page", s.page);
    var q = p.toString();
    return q ? "?" + q : location.pathname;
  }

  // Some browsers/previewers block the History API; never let that stop the page from working
  function safeHistory(mode, entry) {
    try {
      if (mode === "push") history.pushState(entry, "", urlOf(entry));
      else history.replaceState(entry, "", urlOf(entry));
    } catch (err) { console.warn("History API unavailable:", err); }
  }

  // push = true adds a history entry (so mouse Back works); false replaces the current one
  function go(s, push) {
    var entry = Object.assign({ view: "home" }, s);
    safeHistory(push === false ? "replace" : "push", entry);
    render(entry);
  }

  function render(s) {
    state.view = s.view;
    switch (s.view) {
      case "reciters":
        showView("reciters"); renderReciters(); break;
      case "reciter":
        state.reciter = findReciter(s.reciter) || state.reciter || RECITERS[0];
        showView("reciter"); renderReciterDetail(); ensureSurahs().then(renderReciterSurahs).catch(function () { showSurahError("#surahErrorR", "#surahLoadingR"); });
        break;
      case "reader":
        state.reciter = findReciter(s.reciter) || state.reciter || RECITERS[0];
        state.view = "mushaf";
        loadPage(PAGE_START[(Number(s.surah) || 1) - 1]);
        break;
      case "mushaf":
        loadPage(Math.min(604, Math.max(1, Number(s.page) || 1)));
        break;
      case "favorites":
        showView("favorites"); renderFavorites(); break;
      default:
        state.view = "home";
        showView("home"); renderHome();
    }
    markTab(state.view);
  }

  function showView(name) {
    var current = document.querySelector(".view.active");
    var changed = !current || current.id !== "view-" + name;
    state.view = name;
    $$(".view").forEach(function (v) { v.classList.toggle("active", v.id === "view-" + name); });
    if (changed) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function markTab(name) {
    var map = { reciter: "reciters", reader: "mushaf" };
    var active = map[name] || name;
    $$(".tab").forEach(function (b) {
      if (b.getAttribute("data-nav") === active) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
  }

  function renderCurrentView() {
    switch (state.view) {
      case "home": renderHome(); break;
      case "reciters": renderReciters(); break;
      case "reciter": renderReciterDetail(); renderReciterSurahs(); break;
      case "reader": renderReader(); break;
      case "mushaf": renderMushafPage(); if (!$("#mIndexPanel").classList.contains("hidden")) renderMushafIndex(); break;
      case "favorites": renderFavorites(); break;
    }
    updateFavCounts();
  }

  /* ================= HOME & RECITER CARDS ================= */
  function renderHome() {
    var g = $("#featuredGrid"); g.innerHTML = "";
    RECITERS.slice(0, 4).forEach(function (r) { g.appendChild(reciterCard(r)); });
    updateFavCounts();
  }

  function reciterCard(r) {
    var li = document.createElement("li");
    var fav = isFav("reciters", r.id);
    var styleLabel = r.style === "mujawwad" ? t("styleMujawwad") : t("styleMurattal");
    var bio = state.lang === "ar" ? r.bioAr : r.bioEn;
    li.innerHTML =
      '<article class="reciter-card">' +
        '<div class="card-top">' +
          avatarHtml(r, initialsOf(r.en)) +
          '<button class="icon-btn ' + (fav ? "on" : "") + '" data-fav-reciter="' + esc(r.id) + '" aria-label="' + t(fav ? "removeFav" : "addFav") + '" aria-pressed="' + fav + '">' + (fav ? ICON.heartFill : ICON.heart) + '</button>' +
        '</div>' +
        '<h3>' + esc(reciterName(r)) + '</h3>' +
        (state.lang === "ar" ? '<span class="en">' + esc(r.en) + '</span>' : '') +
        '<span class="badge ' + r.style + '">' + styleLabel + '</span>' +
        '<p class="bio">' + esc(bio) + '</p>' +
        '<span class="card-meta">' + t("bitrate") + ': ' + r.bitrate + ' ' + t("kbps") + '</span>' +
        '<button class="card-cta" data-open-reciter="' + esc(r.id) + '" style="text-align:start">' + t("listen") + ' <span class="chev">‹</span></button>' +
      '</article>';
    return li;
  }

  function renderReciters() {
    var q = ($("#reciterSearch").value || "").trim().toLowerCase();
    var list = RECITERS.filter(function (r) {
      var okStyle = state.filter === "all" || r.style === state.filter;
      var okQ = !q || r.ar.indexOf(q) > -1 || r.en.toLowerCase().indexOf(q) > -1;
      return okStyle && okQ;
    });
    var g = $("#reciterGrid"); g.innerHTML = "";
    list.forEach(function (r) { g.appendChild(reciterCard(r)); });
    $("#reciterEmpty").classList.toggle("hidden", list.length > 0);
  }

  function renderReciterDetail() {
    var r = state.reciter; if (!r) return;
    var fav = isFav("reciters", r.id);
    var styleLabel = r.style === "mujawwad" ? t("styleMujawwad") : t("styleMurattal");
    $("#detailHero").innerHTML =
      avatarHtml(r, initialsOf(r.en)) +
      '<div class="detail-info">' +
        '<h2>' + esc(reciterName(r)) + '</h2>' +
        (state.lang === "ar" ? '<div class="en">' + esc(r.en) + '</div>' : '') +
        '<span class="badge ' + r.style + '" style="margin-top:8px">' + styleLabel + '</span>' +
        '<p class="bio">' + esc(state.lang === "ar" ? r.bioAr : r.bioEn) + '</p>' +
        '<p class="card-meta" style="margin-top:6px">' + t("bitrate") + ': ' + r.bitrate + ' ' + t("kbps") + '</p>' +
        '<div class="detail-actions">' +
          '<button class="btn gold" id="detailFav" aria-pressed="' + fav + '">' + (fav ? ICON.heartFill : ICON.heart) + ' ' + t(fav ? "removeFav" : "addFav") + '</button>' +
        '</div>' +
      '</div>';
  }

  /* ================= SURAHS ================= */
  function ensureSurahs() {
    if (state.surahs) return Promise.resolve(state.surahs);
    return fetch(SURAH_API)
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (j) { state.surahs = j.data; return state.surahs; });
  }

  function showSurahError(errSel, loadSel) {
    $(loadSel).classList.add("hidden");
    var e = $(errSel); e.textContent = t("errSurahs"); e.classList.remove("hidden");
  }

  function surahItem(s) {
    var li = document.createElement("li");
    var fav = isFav("surahs", s.number);
    li.innerHTML =
      '<div class="surah-item-wrap">' +
        '<button class="surah-btn" data-surah="' + s.number + '">' +
          '<span class="num">' + s.number + '</span>' +
          '<span><span class="surah-name">' + esc(s.name) + '</span><br>' +
          '<span class="surah-sub">' + esc(s.englishName) + ' · ' + s.numberOfAyahs + ' ' + t("ayahsCount") + ' · ' +
          (s.revelationType === "Meccan" ? t("meccan") : t("medinan")) + '</span></span>' +
        '</button>' +
        '<button class="icon-btn ' + (fav ? "on" : "") + '" data-fav-surah="' + s.number + '" aria-label="' + t(fav ? "removeFav" : "addFav") + '" aria-pressed="' + fav + '">' + (fav ? ICON.heartFill : ICON.heart) + '</button>' +
      '</div>';
    return li;
  }

  function matchSurah(s, q) {
    if (!q) return true;
    return s.name.indexOf(q) > -1 || s.englishName.toLowerCase().indexOf(q.toLowerCase()) > -1 || String(s.number) === q;
  }

  function renderReciterSurahs() {
    if (!state.surahs) return;
    var q = ($("#surahSearchReciter").value || "").trim();
    var g = $("#surahGridR"); g.innerHTML = "";
    state.surahs.filter(function (s) { return matchSurah(s, q); }).forEach(function (s) { g.appendChild(surahItem(s)); });
  }

  /* ================= READER ================= */
  function loadSurah(n) {
    stopAudio(true);
    showView("reader");
    $("#readerBox").classList.add("hidden");
    $("#readerError").classList.add("hidden");
    $("#readerLoading").classList.remove("hidden");
    $("#ayahList").innerHTML = "";
    state.openTafsir = {};
    ensureSurahs().catch(function () {});
    fetch(AYAH_API(n))
      .then(function (res) { if (!res.ok) throw new Error(); return res.json(); })
      .then(function (json) {
        var d = json.data;
        state.surah = { number: n, name: d.name, english: d.englishName, count: d.numberOfAyahs, type: d.revelationType };
        state.ayahs = d.ayahs;
        state.tafsirAr = []; state.tafsirEn = [];
        if (state.view === "reader") { renderReader(); loadTafsir(n); }
      })
      .catch(function () {
        $("#readerLoading").classList.add("hidden");
        var e = $("#readerError"); e.textContent = t("errAyahs"); e.classList.remove("hidden");
      });
  }

  function loadTafsir(n) {
    if (TAFSIR_AR_API) {
      fetch(TAFSIR_AR_API(n))
        .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
        .then(function (j) {
          if (!state.surah || state.surah.number !== n) return;
          state.tafsirAr = (j.data && j.data.ayahs || []).map(function (a) { return a.text; });
          renderReader();
        }).catch(function () {});
    }
    if (TAFSIR_EN_API) {
      fetch(TAFSIR_EN_API(n))
        .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
        .then(function (j) {
          if (!state.surah || state.surah.number !== n) return;
          state.tafsirEn = (j.data && j.data.ayahs || []).map(function (a) { return a.text; });
          renderReader();
        }).catch(function () {});
    }
  }

  function renderReader() {
    var s = state.surah; if (!s || state.view !== "reader") return;
    $("#readerLoading").classList.add("hidden");
    $("#reader-title").textContent = state.lang === "ar" ? "سورة " + s.name : s.english + " · Surah " + s.number;
    $("#readerMeta").textContent = (state.lang === "ar" ? s.english : s.name) + " · " + s.count + " " + t("ayahsCount") + " · " +
      (s.type === "Meccan" ? t("meccan") : t("medinan")) + " · " + reciterName(state.reciter);
    var showBism = s.number !== 1 && s.number !== 9;
    $("#bismillahLine").textContent = showBism ? t("bismillah") : "";
    $("#bismillahLine").classList.toggle("hidden", !showBism);

    var fav = isFav("surahs", s.number);
    var fb = $("#favSurahBtn");
    fb.classList.toggle("on", fav);
    fb.innerHTML = fav ? ICON.heartFill : ICON.heart;
    fb.setAttribute("aria-label", t(fav ? "removeFav" : "addFav"));
    fb.setAttribute("aria-pressed", String(fav));

    var ol = $("#ayahList"); ol.innerHTML = "";
    state.ayahs.forEach(function (a, i) {
      var li = document.createElement("li");
      li.className = "ayah";
      li.dataset.index = i;
      var open = !!state.openTafsir[i];
      var tafsirText = state.lang === "ar" ? state.tafsirAr[i] : (state.tafsirEn[i] || null);
      var tafsirHtml = "";
      if (open) {
        tafsirHtml = '<div class="tafsir"><span class="tafsir-label">' + esc(state.lang === "ar" ? t("tafsirLabel") : t("tafsirEnLabel")) + '</span>' +
          esc(tafsirText || t("tafsirUnavailable")) + '</div>';
      }
      li.innerHTML =
        '<div class="ayah-row">' +
          '<span class="ayah-no">' + a.numberInSurah + '</span>' +
          '<p class="ayah-text">' + esc(a.text) + '</p>' +
          '<div class="ayah-actions">' +
            '<div class="act-row"><select class="rep-sel" data-rep="' + i + '" aria-label="repeat">' + repeatOptions(i) + '</select>' +
            '<button class="play-ayah" data-play="' + i + '" aria-label="' + t("playAyah") + ' ' + a.numberInSurah + '">' + ICON.play + '</button></div>' +
            '<button class="tafsir-btn" data-tafsir="' + i + '">' + t(open ? "tafsirHide" : "tafsirShow") + '</button>' +
          '</div>' +
        '</div>' + tafsirHtml;
      ol.appendChild(li);
    });
    $("#readerBox").classList.remove("hidden");
    $("#prevSurahBtn").disabled = s.number <= 1;
    $("#nextSurahBtn").disabled = s.number >= 114;
    highlight();
  }

  var REPEAT_CHOICES = [1, 2, 3, 5, 10];
  function repeatOptions(i) {
    var cur = state.repeatMap[i] || 1;
    return REPEAT_CHOICES.map(function (n) {
      return '<option value="' + n + '"' + (n === cur ? ' selected' : '') + '>×' + digits(n) + '</option>';
    }).join("");
  }

  /* ================= MUSHAF (page view) ================= */
  function loadPage(n) {
    state.pageNo = n;
    showView("mushaf");
    renderMushafPage();
  }

  function renderMushafPage() {
    var n = state.pageNo; if (!n) return;
    $("#bgStar").classList.toggle("left", n % 2 === 0);
    $("#mPageInput").value = n;
    $("#mPageNum").textContent = digits(n);
    $("#mPrev").disabled = n <= 1;
    $("#mNext").disabled = n >= 604;
    $("#mPrevB").disabled = n <= 1;
    $("#mNextB").disabled = n >= 604;
    var isAr = state.lang === "ar";
    var ARROW_L = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
    var ARROW_R = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>';
    $("#mPrevB").innerHTML = (isAr ? ARROW_R : ARROW_L) + '<span>' + esc(t("prevPage")) + '</span>';
    $("#mNextB").innerHTML = '<span>' + esc(t("nextPage")) + '</span>' + (isAr ? ARROW_L : ARROW_R);

    var fav = isFav("pages", n);
    var fb = $("#mFavPage");
    fb.classList.toggle("on", fav);
    fb.innerHTML = fav ? ICON.heartFill : ICON.heart;
    fb.setAttribute("aria-pressed", String(fav));
    fb.setAttribute("aria-label", t(fav ? "removeFav" : "addFav"));

    $("#mError").classList.add("hidden");
    var ay = pageCache[n];
    if (!ay) {
      $("#mPage").classList.add("hidden");
      $("#mBack").classList.add("hidden");
      $("#mLoading").classList.remove("hidden");
      fetchPage(n);
      return;
    }
    $("#mLoading").classList.add("hidden");
    drawMushafPage(ay);
  }

  function fetchPage(n) {
    if (pageFetching[n]) return;
    pageFetching[n] = true;
    fetch(PAGE_API(n))
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (j) {
        var list = Array.isArray(j.data) ? j.data : (j.data && j.data.ayahs) || [];
        pageFetching[n] = false;
        if (!list.length) throw new Error("empty page");
        pageCache[n] = list;
        if (state.view === "mushaf" && state.pageNo === n) renderMushafPage();
        else if (state.view === "mushaf" && n === state.pageNo + 1) updatePeek();
      })
      .catch(function (err) {
        pageFetching[n] = false;
        console.error("Mushaf page failed:", n, err);
        if (state.view === "mushaf" && state.pageNo === n) {
          $("#mLoading").classList.add("hidden");
          var e = $("#mError");
          e.textContent = t("errAyahs") + " (" + (err && err.message ? err.message : "error") + ")";
          e.classList.remove("hidden");
        }
      });
  }

  function drawMushafPage(ayahs) {
    var html = "", open = false;
    function openP() { if (!open) { html += '<p class="mushaf-text">'; open = true; } }
    function closeP() { if (open) { html += "</p>"; open = false; } }
    ayahs.forEach(function (a, idx) {
      if (a.numberInSurah === 1) {
        closeP();
        html += '<div class="mushaf-sura">' + esc(a.surah ? a.surah.name : "") + "</div>";
      }
      openP();
      var wordsHtml = a.text.split(/\s+/).filter(Boolean).map(function (w) { return '<span class="m-w">' + esc(w) + '</span>'; }).join(" ");
      html += '<span class="m-ayah" data-mi="' + idx + '">' + wordsHtml + ' <span class="ayah-mark">' + a.numberInSurah + "</span> </span>";
    });
    closeP();
    $("#mPage").innerHTML = html;
    $("#mPage").classList.remove("hidden");
    var mp = $("#mPage");
    var turning = state.autoAdvancing;
    mp.classList.remove("enter", "turn-in", "turn-out");
    void mp.offsetWidth;
    mp.classList.add(turning ? "turn-in" : "enter");
    state.autoAdvancing = false;
    if (state.pageMode && state.trackFor !== state.pageNo) startPageTrack();
    updatePeek();
    placeBack();
    if (ayahs.length) {
      $("#mJuz").textContent = t("juz") + " " + digits(ayahs[0].juz);
      $("#mHizb").textContent = t("hizb") + " " + digits(Math.ceil(ayahs[0].hizbQuarter / 4));
    }
  }

  function renderMushafIndex() {
    var q = ($("#surahSearchMushaf").value || "").trim();
    $("#surahErrorM").classList.add("hidden");
    if (!state.surahs) {
      $("#surahLoadingM").classList.remove("hidden");
      ensureSurahs().then(function () { $("#surahLoadingM").classList.add("hidden"); renderMushafIndex(); })
        .catch(function () { showSurahError("#surahErrorM", "#surahLoadingM"); });
      return;
    }
    var g = $("#surahGridM"); g.innerHTML = "";
    state.surahs.filter(function (s) { return matchSurah(s, q); }).forEach(function (s) {
      var li = document.createElement("li");
      li.innerHTML =
        '<button class="surah-btn" data-mpage="' + PAGE_START[s.number - 1] + '">' +
          '<span class="num">' + s.number + '</span>' +
          '<span><span class="surah-name">' + esc(s.name) + '</span><br>' +
          '<span class="surah-sub">' + esc(s.englishName) + ' · <span class="index-page">' + t("pageWord") + ' ' + digits(PAGE_START[s.number - 1]) + '</span></span></span>' +
        '</button>';
      g.appendChild(li);
    });
  }

  /* ================= FAVORITES ================= */
  function renderFavorites() {
    var loggedIn = !!state.user;
    $("#favLogin").classList.toggle("hidden", loggedIn);
    $("#favContent").classList.toggle("hidden", !loggedIn);
    if (!loggedIn) return;

    var rg = $("#favReciterGrid"); rg.innerHTML = "";
    state.favs.reciters.forEach(function (id) { var r = findReciter(id); if (r) rg.appendChild(reciterCard(r)); });
    $("#favReciterEmpty").classList.toggle("hidden", state.favs.reciters.length > 0);

    var sg = $("#favSurahGrid"); sg.innerHTML = "";
    state.favs.surahs.forEach(function (n) {
      var s = surahMeta(n);
      if (s) sg.appendChild(surahItem(s));
      else { var li = document.createElement("li"); li.innerHTML = '<button class="btn" data-surah="' + n + '">' + digits(n) + '</button>'; sg.appendChild(li); }
    });
    $("#favSurahEmpty").classList.toggle("hidden", state.favs.surahs.length > 0);
    if (!state.surahs) ensureSurahs().then(renderFavorites).catch(function () {});

    var pg = $("#favPageGrid"); pg.innerHTML = "";
    state.favs.pages.forEach(function (n) {
      var b = document.createElement("button");
      b.className = "chip";
      b.setAttribute("data-mpage", n);
      b.textContent = "📗 " + t("pageWord") + " " + digits(n);
      pg.appendChild(b);
    });
    $("#favPageEmpty").classList.toggle("hidden", state.favs.pages.length > 0);
    updateFavCounts();
  }

  function toggleFav(type, id) {
    if (!state.user) { openAuth(t("loginForFav")); return; }
    var list = state.favs[type];
    var i = list.indexOf(id);
    var nowOn;
    if (i > -1) { list.splice(i, 1); nowOn = false; } else { list.push(id); nowOn = true; }
    saveFavs();
    var msg = type === "pages" ? (nowOn ? t("pageFavAdded") : t("pageFavRemoved")) : (nowOn ? t("addedFav") : t("removedFav"));
    toast(msg);
    renderCurrentView();
  }

  function saveFavs() {
    persistUser();
  }

  /* ================= PAGE LISTENING ================= */
  function openPagePicker() {
    var p = $("#pagePicker");
    p.classList.toggle("hidden");
    if (!p.classList.contains("hidden")) renderPagePicker();
  }

  function renderPagePicker() {
    var g = $("#pickerList"); g.innerHTML = "";
    RECITERS.filter(function (r) { return state.pickerFilter === "all" || r.style === state.pickerFilter; })
      .forEach(function (r) {
        var li = document.createElement("li");
        li.innerHTML =
          '<button class="surah-btn" data-picker="' + esc(r.id) + '">' +
            '<span class="num">' + esc(initialsOf(r.en)) + '</span>' +
            '<span><span class="surah-name">' + esc(reciterName(r)) + '</span><br>' +
            '<span class="surah-sub">' + (r.style === "mujawwad" ? t("styleMujawwad") : t("styleMurattal")) + ' · ' + r.bitrate + ' ' + t("kbps") + '</span></span>' +
          '</button>';
        g.appendChild(li);
      });
    $$("[data-pfilter]").forEach(function (c) {
      c.setAttribute("aria-pressed", String(c.getAttribute("data-pfilter") === state.pickerFilter));
    });
  }

  function highlightPageAyah(i) {
    $$(".m-ayah").forEach(function (el) { el.classList.remove("active"); });
    var el = document.querySelector('.m-ayah[data-mi="' + i + '"]');
    if (!el) return;
    el.classList.add("active");
    var rect = el.getBoundingClientRect();
    if (rect.top < 90 || rect.bottom > window.innerHeight - 120) el.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  function startPageAudio(id) {
    var r = findReciter(id);
    if (!r) return;
    if (!pageCache[state.pageNo]) { toast(t("errAyahs")); return; }
    stopAudio(true);
    state.reciter = r;
    state.pageMode = true;
    startPageTrack();
  }

  function fetchAyahBytes(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error("audio " + r.status); return r.arrayBuffer(); });
  }

  // Builds one continuous recording for the current page from its ayah files
  function startPageTrack() {
    var n = state.pageNo, ay = pageCache[n], r = state.reciter;
    if (!ay || !ay.length || !r) return;
    cleanupPageTrack();
    state.pageMode = true;
    state.trackFor = n;
    var token = state.trackToken;
    showPlayer();
    $("#nowTitle").textContent = t("pageWord") + " " + digits(n);
    $("#nowSub").textContent = reciterName(r) + " · " + t("loadingAyahs");

    // Clips in play order; a Basmala clip (from Al-Fatiha ayah 1 of this reciter) comes before each surah's first ayah
    var clips = [];
    ay.forEach(function (a, i) {
      var sn = a.surah.number;
      if (a.numberInSurah === 1 && sn !== 1 && sn !== 9) clips.push({ url: ayahAudioUrl(r, 1, 1), ai: -1 });
      clips.push({ url: ayahAudioUrl(r, sn, a.numberInSurah), ai: i });
    });

    Promise.all(clips.map(function (c) { return fetchAyahBytes(c.url); }))
      .then(function (raws) {
        if (token !== state.trackToken) return null;
        var ctx = getActx();
        var decoded = [];
        return raws.reduce(function (p, buf) {
          return p.then(function () {
            return ctx.decodeAudioData(buf.slice(0)).then(function (d) { decoded.push(d); });
          });
        }, Promise.resolve()).then(function () { return decoded; });
      })
      .then(function (decoded) {
        if (!decoded || token !== state.trackToken) return;
        var built = buildPageWav(decoded);
        var starts = [], durs = [];
        clips.forEach(function (c, k) { if (c.ai >= 0) { starts[c.ai] = built.starts[k]; durs[c.ai] = built.durs[k]; } });
        state.pageStarts = starts;
        state.trackUrl = URL.createObjectURL(built.blob);
        preloadUrl = null;
        audio.src = state.trackUrl;
        buildWordTimes(ay, starts, durs);
        state.pageIdx = 0;
        updatePageNow(0);
        highlightPageAyah(0);
        return audio.play();
      })
      .catch(function () {
        if (token !== state.trackToken) return;
        setPlayingUI(false);
        $("#nowSub").textContent = t("errPlay");
      });
  }

  // Joins decoded ayah clips into one mono 16-bit WAV, returning each clip's start and length
  function buildPageWav(decoded) {
    var rate = decoded[0].sampleRate, starts = [], durs = [], total = 0, c, i, k;
    decoded.forEach(function (b) { starts.push(total / rate); durs.push(b.duration); total += b.length; });
    var pcm = new Int16Array(total), off = 0;
    decoded.forEach(function (b) {
      var chans = [];
      for (c = 0; c < b.numberOfChannels; c++) chans.push(b.getChannelData(c));
      for (i = 0; i < b.length; i++) {
        var sum = 0;
        for (k = 0; k < chans.length; k++) sum += chans[k][i];
        var v = Math.max(-1, Math.min(1, sum / chans.length));
        pcm[off + i] = v < 0 ? v * 0x8000 : v * 0x7fff;
      }
      off += b.length;
    });
    var buf = new ArrayBuffer(44 + pcm.length * 2), dv = new DataView(buf);
    function str(o, s) { for (var j = 0; j < s.length; j++) dv.setUint8(o + j, s.charCodeAt(j)); }
    str(0, "RIFF"); dv.setUint32(4, 36 + pcm.length * 2, true); str(8, "WAVE"); str(12, "fmt ");
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, rate, true); dv.setUint32(28, rate * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
    str(36, "data"); dv.setUint32(40, pcm.length * 2, true);
    new Int16Array(buf, 44).set(pcm);
    return { blob: new Blob([buf], { type: "audio/wav" }), starts: starts, durs: durs };
  }

  // Plays from a page to the end of the mushaf, continuing across pages
  function playFromPage(reciterId, page) {
    var r = findReciter(reciterId);
    if (!r) return;
    stopAudio(true);
    state.reciter = r;
    state.pageMode = true;
    state.autoAdvancing = true;
    go({ view: "mushaf", page: page });
    state.autoAdvancing = false;
    if (state.trackFor !== state.pageNo && pageCache[state.pageNo]) startPageTrack();
  }

  // Prefetch the next page so the turn is instant
  function updatePeek() {
    var n = state.pageNo;
    if (n && n < 604 && !pageCache[n + 1] && !pageFetching[n + 1]) fetchPage(n + 1);
  }

  // Puts the back page just behind the current page (offset down-right)
  function placeBack() {
    var mp = $("#mPage"), b = $("#mBack"); if (!mp || !b) return;
    b.classList.remove("advance");
    b.style.transition = "none";
    b.style.left = (mp.offsetLeft + 14) + "px";
    b.style.top = (mp.offsetTop + 14) + "px";
    b.style.width = mp.offsetWidth + "px";
    b.style.height = mp.offsetHeight + "px";
    b.classList.toggle("hidden", mp.classList.contains("hidden"));
    void b.offsetWidth;
    b.style.transition = "";
  }

  function cleanupPageTrack() {
    state.trackToken++;
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = null;
    if (state.trackUrl) { URL.revokeObjectURL(state.trackUrl); state.trackUrl = null; }
    clearWordHighlight();
    state.pageWords = [];
    state.pageStarts = [];
    state.trackFor = null;
  }

  // Estimates each word's start time inside its ayah, by letter count
  function buildWordTimes(ay, starts, durs) {
    state.pageWords = [];
    ay.forEach(function (a, i) {
      var els = $$('.m-ayah[data-mi="' + i + '"] .m-w');
      var weights = a.text.split(/\s+/).filter(Boolean).map(function (w) { return w.length + 1; });
      var total = weights.reduce(function (s, x) { return s + x; }, 0) || 1;
      var acc = 0;
      els.forEach(function (el, j) {
        state.pageWords.push({ el: el, t0: starts[i] + durs[i] * acc / total, ai: i });
        acc += weights[j] || 1;
      });
    });
  }

  function clearWordHighlight() {
    $$(".m-w.on").forEach(function (el) { el.classList.remove("on"); });
    state.lastWord = -1;
  }

  function updatePageNow(i) {
    var ay = pageCache[state.pageNo], a = ay && ay[i];
    if (!a) return;
    var sname = a.surah ? a.surah.name : "";
    $("#nowTitle").textContent = (state.lang === "ar" ? "سورة " + sname : (a.surah && a.surah.englishName) || sname) +
      " · " + t("ayahWord") + " " + digits(a.numberInSurah);
    $("#nowSub").textContent = reciterName(state.reciter) + " · " + t("pageWord") + " " + digits(state.pageNo);
  }

  function pageTick() {
    state.raf = null;
    if (!state.pageMode || audio.paused || !state.pageWords.length) return;
    var now = audio.currentTime, ws = state.pageWords, idx = 0;
    for (var k = 0; k < ws.length; k++) { if (ws[k].t0 <= now) idx = k; else break; }
    if (idx !== state.lastWord) {
      if (state.lastWord >= 0 && ws[state.lastWord]) ws[state.lastWord].el.classList.remove("on");
      ws[idx].el.classList.add("on");
      if (ws[idx].ai !== state.pageIdx) {
        state.pageIdx = ws[idx].ai;
        highlightPageAyah(state.pageIdx);
        updatePageNow(state.pageIdx);
      }
      state.lastWord = idx;
    }
    state.raf = requestAnimationFrame(pageTick);
  }
  function startPageTick() { if (!state.raf) state.raf = requestAnimationFrame(pageTick); }

  // Jump inside the continuous track to the start of ayah i (used by next/prev)
  function seekPageAyah(i) {
    var ay = pageCache[state.pageNo] || [];
    if (i >= ay.length) { stopAudio(); return; }
    if (i < 0 || !state.pageStarts[i] && i !== 0) return;
    audio.currentTime = state.pageStarts[i] || 0;
    clearWordHighlight();
    state.pageIdx = i;
    highlightPageAyah(i);
    updatePageNow(i);
    audio.pause();
  }

  var turning = false;
  // Current page fades out, then the next one fades in. Keeps reciting if already playing.
  function turnPage(delta) {
    var target = (state.pageNo || 1) + delta;
    if (target < 1 || target > 604 || turning) return;
    turning = true;
    if (state.pageMode) audio.pause();
    var mp = $("#mPage");
    mp.classList.remove("enter", "turn-in");
    mp.classList.add("turn-out");
    $("#mBack").classList.add("advance");
    setTimeout(function () {
      turning = false;
      state.autoAdvancing = true;
      go({ view: "mushaf", page: target });
      state.autoAdvancing = false;
    }, 340);
  }

  // Recitation reached the end of a page: move on to the next one
  function autoAdvancePage() {
    if (state.pageNo >= 604) { stopAudio(); return; }
    turnPage(1);
  }

  /* ================= AUDIO ================= */
  function playAyah(index, fromRepeat) {
    state.pageMode = false;
    if (!fromRepeat) state.repeatLeft = state.repeatMap[index] || 1;
    if (!state.surah || index < 0 || index >= state.ayahs.length) { stopAudio(); return; }
    if (!state.reciter) state.reciter = RECITERS[0];
    state.current = index;
    var a = state.ayahs[index];
    var p = playUrl(ayahAudioUrl(state.reciter, state.surah.number, a.numberInSurah));
    var nextAyah = state.ayahs[index + 1];
    if (nextAyah) preloadNext(ayahAudioUrl(state.reciter, state.surah.number, nextAyah.numberInSurah));
    if (p && p.catch) p.catch(function () { setPlayingUI(false); $("#nowSub").textContent = t("errPlay"); });
    showPlayer();
    updateNow();
    highlight();
  }

  function stopAudio(silent) {
    state.pageMode = false;
    cleanupPageTrack();
    preloadUrl = null;
    otherAudio(audio).pause();
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    state.current = -1;
    state.playAll = false;
    setPlayingUI(false);
    $("#player").classList.add("hidden");
    highlight();
  }

  function setPlayingUI(p) {
    $("#icoPlay").classList.toggle("hidden", p);
    $("#icoPause").classList.toggle("hidden", !p);
    $("#playPauseBtn").setAttribute("aria-label", p ? t("pause") : t("play"));
    $("#eq").classList.toggle("paused", !p);
  }

  function showPlayer() { $("#player").classList.remove("hidden"); }

  function updateNow() {
    var a = state.ayahs[state.current];
    if (!a) return;
    $("#nowTitle").textContent = (state.lang === "ar" ? "سورة " + state.surah.name : state.surah.english) + " · " + t("ayahWord") + " " + digits(a.numberInSurah);
    $("#nowSub").textContent = reciterName(state.reciter);
  }

  function highlight() {
    $$(".ayah").forEach(function (el) {
      var active = Number(el.dataset.index) === state.current;
      el.classList.toggle("active", active);
      if (active && state.view === "reader") {
        var rect = el.getBoundingClientRect();
        if (rect.top < 90 || rect.bottom > window.innerHeight - 120) el.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    });
  }

  function bindAudio(audio) {
  audio.addEventListener("ended", function () {
    if (state.pageMode) { autoAdvancePage(); return; }
    if (!state.playAll) { setPlayingUI(false); return; }
    if (state.repeatLeft > 1) { state.repeatLeft--; playAyah(state.current, true); return; }
    if (state.surahRepeatLeft > 1 && state.current + 1 >= state.ayahs.length) { state.surahRepeatLeft--; playAyah(0); return; }
    if (state.current + 1 < state.ayahs.length) { playAyah(state.current + 1); return; }
    if (state.surah && state.surah.number < 114) {
      var nextN = state.surah.number + 1;
      loadSurah(nextN);
      var wait = setInterval(function () {
        if (state.surah && state.surah.number === nextN && state.ayahs.length) {
          clearInterval(wait);
          setTimeout(function () { state.playAll = true; playAyah(0); }, 500);
        }
      }, 200);
      setTimeout(function () { clearInterval(wait); }, 15000);
    } else {
      setPlayingUI(false);
      state.playAll = false;
    }
  });
  audio.addEventListener("play", function () { setPlayingUI(true); if (state.pageMode) startPageTick(); });
  audio.addEventListener("pause", function () { setPlayingUI(false); });
  audio.addEventListener("timeupdate", function () {
    if (audio.duration) $("#seek").value = (audio.currentTime / audio.duration) * 100;
  });
  audio.addEventListener("error", function () {
    if (state.current < 0 && !state.pageMode) return;
    setPlayingUI(false);
    $("#nowSub").textContent = t("errPlay");
  });
  }
  bindAudio(audioA);
  bindAudio(audioB);
  var preloadUrl = null;
  function otherAudio(el) { return el === audioA ? audioB : audioA; }
  function playUrl(url) {
    if (preloadUrl === url) {
      audio.pause();
      audio = otherAudio(audio);
    } else {
      audio.src = url;
    }
    preloadUrl = null;
    return audio.play();
  }
  function preloadNext(url) {
    var spare = otherAudio(audio);
    spare.src = url;
    spare.preload = "auto";
    spare.load();
    preloadUrl = url;
  }
  $("#seek").addEventListener("input", function (e) {
    if (audio.duration) audio.currentTime = (e.target.value / 100) * audio.duration;
  });

  /* ================= ACCOUNTS: local accounts (work now) + Firebase (optional) ================= */
  var auth = null, db = null, firebaseOn = false;
  var ACC_KEY = "qr_accounts_v1", SESSION_KEY = "qr_session_v1";
  var PERSON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/></svg>';
  var authMode = "login";
  var pendingPhoto = null;

  function initFirebase() {
    if (typeof firebase === "undefined" || FIREBASE_CONFIG.apiKey.indexOf("YOUR_") === 0) return false;
    try {
      if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
      auth = firebase.auth();
      db = firebase.firestore();
      firebaseOn = true;
    } catch (e) { firebaseOn = false; }
    return firebaseOn;
  }

  function readAccounts() { try { return JSON.parse(localStorage.getItem(ACC_KEY)) || {}; } catch (e) { return {}; } }
  function writeAccounts(a) { try { localStorage.setItem(ACC_KEY, JSON.stringify(a)); } catch (e) {} }

  function hashPass(email, pass) {
    var text = email.toLowerCase() + "|" + pass;
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
      });
    }
    var h = 5381;
    for (var i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
    return Promise.resolve("fb-" + (h >>> 0).toString(16));
  }

  function accountToUser(acc) {
    return { uid: acc.uid, email: acc.email, name: acc.name || "", photo: acc.photo || "" };
  }

  function setUser(user, favs) {
    state.user = user;
    state.favs = normalizeFavs(favs);
    renderAuthUI();
    renderCurrentView();
  }

  function localSignUp(email, pass) {
    var key = email.toLowerCase();
    return hashPass(email, pass).then(function (h) {
      var accs = readAccounts();
      if (accs[key]) throw { code: "auth/email-already-in-use" };
      accs[key] = {
        uid: "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
        email: key, hash: h, name: "", photo: "", favs: emptyFavs()
      };
      writeAccounts(accs);
      try { localStorage.setItem(SESSION_KEY, key); } catch (e) {}
      return accs[key];
    });
  }

  function localSignIn(email, pass) {
    var key = email.toLowerCase();
    var acc = readAccounts()[key];
    if (!acc) return Promise.reject({ code: "auth/user-not-found" });
    return hashPass(email, pass).then(function (h) {
      if (h !== acc.hash) throw { code: "auth/wrong-password" };
      try { localStorage.setItem(SESSION_KEY, key); } catch (e) {}
      return acc;
    });
  }

  function sessionAccount() {
    var key = null;
    try { key = localStorage.getItem(SESSION_KEY); } catch (e) {}
    return key ? (readAccounts()[key] || null) : null;
  }

  function watchAuth() {
    if (firebaseOn) {
      auth.onAuthStateChanged(function (user) { handleFirebaseUser(user); });
      return;
    }
    var acc = sessionAccount();
    if (acc) setUser(accountToUser(acc), acc.favs);
    else renderAuthUI();
  }

  function handleFirebaseUser(user) {
    if (!user) { setUser(null, emptyFavs()); return; }
    // Show the signed-in account (name and Google photo) straight away, so the header never depends on the cloud
    var base = { uid: user.uid, email: user.email || "", name: user.displayName || "", photo: user.photoURL || "" };
    setUser(base, emptyFavs());
    toast(t("loggedIn"));
    // Then load the saved favorites from Firestore, if it is reachable
    var ref = db.collection("users").doc(user.uid);
    ref.get().then(function (snap) {
      if (snap.exists) return snap.data();
      var fresh = { displayName: base.name, photo: base.photo, favs: emptyFavs() };
      return ref.set(fresh).then(function () { return fresh; });
    }).then(function (data) {
      setUser({
        uid: user.uid,
        email: base.email,
        name: data.displayName || base.name,
        photo: data.photo || base.photo
      }, data.favs);
    }).catch(function (err) {
      console.error(err);
      toast(t("cloudErr") + " [" + ((err && (err.code || err.message)) || "?") + "]");
    });
  }

  // Saves the signed-in user's name, photo and favorites (local storage or Firebase)
  function persistUser() {
    if (!state.user) return;
    if (firebaseOn && db) {
      db.collection("users").doc(state.user.uid).set(
        { displayName: state.user.name, photo: state.user.photo, favs: state.favs }, { merge: true }
      ).catch(function () { toast(t("cloudErr")); });
      return;
    }
    var accs = readAccounts();
    var key = state.user.email;
    if (!accs[key]) return;
    accs[key].favs = state.favs;
    accs[key].name = state.user.name;
    accs[key].photo = state.user.photo;
    writeAccounts(accs);
  }

  function renderAuthUI() {
    var btn = $("#userBtn");
    if (!state.user) {
      btn.innerHTML = '<span>' + esc(t("login")) + '</span>';
      $("#accountMenu").classList.add("hidden");
      return;
    }
    var u = state.user;
    btn.innerHTML = '<span class="avatar-sm">' + (u.photo ? '<img src="' + esc(u.photo) + '" alt="">' : PERSON_SVG) + '</span>';
    $("#accWho").textContent = u.name || u.email;
    $("#accMail").textContent = u.email;
  }

  function authErrorText(err) {
    var ar = state.lang === "ar";
    var map = {
      "auth/invalid-email": ar ? "البريد الإلكتروني غير صحيح." : "Invalid email address.",
      "auth/weak-password": ar ? "كلمة المرور لازم تكون 6 حروف على الأقل." : "Password must be at least 6 characters.",
      "auth/email-already-in-use": ar ? "البريد ده مسجل قبل كده، سجّل دخول." : "This email is already registered. Please sign in.",
      "auth/wrong-password": ar ? "كلمة المرور غلط." : "Wrong password.",
      "auth/invalid-credential": ar ? "البريد أو كلمة المرور غلط." : "Wrong email or password.",
      "auth/user-not-found": ar ? "مفيش حساب بالبريد ده. اعمل حساب جديد." : "No account with this email. Create one.",
      "auth/too-many-requests": ar ? "محاولات كتير، استنى شوية وحاول تاني." : "Too many attempts, try again later.",
      "auth/popup-closed-by-user": ar ? "اتقفلت النافذة قبل ما تكمل." : "The sign-in window was closed.",
      "auth/account-exists-with-different-credential": ar ? "البريد ده مسجل بطريقة دخول تانية." : "This email uses a different sign-in method."
    };
    return map[err && err.code] || t("authErr");
  }

  function setAuthMode(mode) {
    authMode = mode;
    var isLogin = mode === "login";
    $("#authTitle").textContent = t(isLogin ? "login" : "signUp");
    $("#authSub").textContent = t(isLogin ? "loginSub" : "signUpSub");
    $("#authSubmit").textContent = t(isLogin ? "signIn" : "signUp");
    $("#switchText").textContent = t(isLogin ? "noAccount" : "haveAccount");
    $("#switchBtn").textContent = t(isLogin ? "signUpLink" : "signInLink");
    $("#authPass").setAttribute("autocomplete", isLogin ? "current-password" : "new-password");
    $("#forgotBtn").classList.toggle("hidden", !isLogin || !firebaseOn);
  }

  function openModal(id) { $("#" + id).classList.remove("hidden"); }
  function closeModal(id) { $("#" + id).classList.add("hidden"); }

  function openAuth(message) {
    pendingSignup = null;
    clearInterval(resendTimer);
    setAuthMode("login");
    showCodeStep(false);
    $("#authForm").reset();
    $("#authError").textContent = message || "";
    $("#authOk").textContent = "";
    openModal("authModal");
  }

  function submitAuth(e) {
    e.preventDefault();
    var email = $("#authEmail").value.trim();
    var pass = $("#authPass").value;
    $("#authError").textContent = "";
    $("#authOk").textContent = "";
    if (!/^\S+@\S+\.\S+$/.test(email)) { $("#authError").textContent = authErrorText({ code: "auth/invalid-email" }); return; }
    if (pass.length < 6) { $("#authError").textContent = authErrorText({ code: "auth/weak-password" }); return; }

    if (firebaseOn) {
      var fp = authMode === "login"
        ? auth.signInWithEmailAndPassword(email, pass)
        : auth.createUserWithEmailAndPassword(email, pass).catch(function (err) {
            if (err && err.code === "auth/email-already-in-use") return auth.signInWithEmailAndPassword(email, pass);
            throw err;
          });
      fp.then(function () { closeModal("authModal"); })
        .catch(function (err) { $("#authError").textContent = authErrorText(err); });
      return;
    }

    var lp = authMode === "login" ? localSignIn(email, pass) : localSignUp(email, pass);
    lp.then(function (acc) {
      setUser(accountToUser(acc), acc.favs);
      closeModal("authModal");
      toast(t("loggedIn"));
    }).catch(function (err) { $("#authError").textContent = authErrorText(err); });
  }

  // ===== Sign-up: a 6-digit code is emailed first, then the account is saved on this device =====
  // Fill in your EmailJS keys (service, template with {{to_email}} and {{code}}, public key)
  var EMAILJS = { serviceId: "service_gmc601d", templateId: "template_ny2bwl6", publicKey: "CE7lSLZ48ZF4ibqJL" };
  var pendingSignup = null, resendTimer = null;

  function isAr() { return state.lang === "ar"; }
  function makeCode() { return String(Math.floor(100000 + Math.random() * 900000)); }

  function sendCodeEmail(email, code) {
    if (EMAILJS.serviceId.indexOf("YOUR_") === 0) return Promise.reject({ code: "setup" });
    return fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: EMAILJS.serviceId,
        template_id: EMAILJS.templateId,
        user_id: EMAILJS.publicKey,
        template_params: { to_email: email, code: code }
      })
    }).then(function (r) { if (!r.ok) throw { code: "send" }; });
  }

  function codeSendError(err) {
    if (err && err.code === "setup") return isAr() ? "إرسال الكود لسه مش متظبط." : "Code sending is not set up yet.";
    return isAr() ? "ما قدرناش نبعت الكود، حاول تاني." : "Could not send the code, please try again.";
  }

  function showCodeStep(on) {
    $("#authForm").classList.toggle("hidden", on);
    $("#switchBtn").parentElement.classList.toggle("hidden", on);
    $("#codeBox").classList.toggle("hidden", !on);
    $("#codeInput").value = "";
    $("#codeError").textContent = "";
    $("#codeOk").textContent = "";
    if (on && pendingSignup) {
      $("#authSub").textContent = isAr() ? "اكتب الكود اللي وصلك على " + pendingSignup.email : "Enter the code sent to " + pendingSignup.email;
    } else {
      $("#authSub").textContent = t(authMode === "login" ? "loginSub" : "signUpSub");
    }
  }

  function startSignup(email, pass) {
    if (readAccounts()[email.toLowerCase()]) { $("#authError").textContent = authErrorText({ code: "auth/email-already-in-use" }); return; }
    pendingSignup = { email: email, pass: pass, code: makeCode() };
    $("#authSubmit").disabled = true;
    sendCodeEmail(email, pendingSignup.code)
      .then(function () { showCodeStep(true); startResendCooldown(); })
      .catch(function (err) { $("#authError").textContent = codeSendError(err); })
      .then(function () { $("#authSubmit").disabled = false; });
  }

  function verifyCode() {
    if (!pendingSignup) return;
    if ($("#codeInput").value.trim() !== pendingSignup.code) {
      $("#codeError").textContent = isAr() ? "الكود غلط، حاول تاني." : "Wrong code, please try again.";
      return;
    }
    var p = pendingSignup;
    localSignUp(p.email, p.pass).then(function (acc) {
      pendingSignup = null;
      clearInterval(resendTimer);
      showCodeStep(false);
      setUser(accountToUser(acc), acc.favs);
      closeModal("authModal");
      toast(t("loggedIn"));
    }).catch(function (err) { $("#codeError").textContent = authErrorText(err); });
  }

  function resendCode() {
    if (!pendingSignup || $("#resendBtn").disabled) return;
    pendingSignup.code = makeCode();
    $("#codeError").textContent = "";
    sendCodeEmail(pendingSignup.email, pendingSignup.code)
      .then(function () {
        $("#codeOk").textContent = isAr() ? "اتبعت كود جديد." : "A new code was sent.";
        startResendCooldown();
      })
      .catch(function (err) { $("#codeError").textContent = codeSendError(err); });
  }

  function startResendCooldown() {
    var btn = $("#resendBtn"), left = 30;
    clearInterval(resendTimer);
    btn.disabled = true;
    function tick() {
      if (left <= 0) {
        clearInterval(resendTimer);
        btn.disabled = false;
        btn.textContent = isAr() ? "إعادة إرسال الكود" : "Resend code";
        return;
      }
      btn.textContent = (isAr() ? "إعادة الإرسال بعد " : "Resend in ") + left + "s";
      left--;
    }
    tick();
    resendTimer = setInterval(tick, 1000);
  }

  function signInWith(provider) {
    if (!firebaseOn) { $("#authError").textContent = t("cfgMissing"); return; }
    // Full-page redirect to Google: avoids the popup losing the sign-in result on GitHub Pages
    auth.signInWithRedirect(provider).catch(function (err) {
      $("#authError").textContent = authErrorText(err);
    });
  }

  function sendReset() {
    if (!firebaseOn) { $("#authError").textContent = t("cfgMissing"); return; }
    var email = $("#authEmail").value.trim();
    if (!email) { $("#authError").textContent = authErrorText({ code: "auth/invalid-email" }); return; }
    auth.sendPasswordResetEmail(email)
      .then(function () { $("#authOk").textContent = t("resetSent"); $("#authError").textContent = ""; })
      .catch(function (err) { $("#authError").textContent = authErrorText(err); });
  }

  function renderPhotoPreview(src) {
    $("#photoPrev").innerHTML = src ? '<img src="' + esc(src) + '" alt="">' : PERSON_SVG;
  }

  function openProfile() {
    if (!state.user) return;
    $("#accountMenu").classList.add("hidden");
    pendingPhoto = null;
    $("#displayName").value = state.user.name || "";
    $("#profError").textContent = "";
    $("#profOk").textContent = "";
    $("#photoInput").value = "";
    renderPhotoPreview(state.user.photo);
    openModal("profileModal");
  }

  // Resize the chosen image to a 192px square JPEG so it stays small
  function onPhotoChosen(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { $("#profError").textContent = t("authErr"); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var size = 192, c = document.createElement("canvas");
        c.width = size; c.height = size;
        var ctx = c.getContext("2d");
        var s = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
        pendingPhoto = c.toDataURL("image/jpeg", 0.85);
        renderPhotoPreview(pendingPhoto);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function submitProfile(e) {
    e.preventDefault();
    if (!state.user) return;
    var name = $("#displayName").value.trim();
    state.user.name = name;
    if (pendingPhoto) state.user.photo = pendingPhoto;
    persistUser();
    if (firebaseOn && auth && auth.currentUser) auth.currentUser.updateProfile({ displayName: name }).catch(function () {});
    renderAuthUI();
    $("#profError").textContent = "";
    $("#profOk").textContent = t("saved");
    setTimeout(function () { closeModal("profileModal"); $("#profOk").textContent = ""; }, 600);
  }

  function doLogout() {
    $("#accountMenu").classList.add("hidden");
    if (firebaseOn) {
      auth.signOut().then(function () { toast(t("loggedOut")); });
      return;
    }
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
    setUser(null, emptyFavs());
    toast(t("loggedOut"));
  }

  /* ================= GLOBAL SEARCH ================= */
  function runGlobalSearch() {
    var box = $("#searchResults");
    var q = ($("#globalSearch").value || "").trim();
    if (!q) { box.classList.add("hidden"); box.innerHTML = ""; return; }
    var lq = q.toLowerCase();
    var reciters = RECITERS.filter(function (r) { return r.ar.indexOf(q) > -1 || r.en.toLowerCase().indexOf(lq) > -1; }).slice(0, 6);
    var surahs = state.surahs ? state.surahs.filter(function (s) { return matchSurah(s, q); }).slice(0, 6) : [];
    var html = "";
    reciters.forEach(function (r) {
      html += '<button role="option" data-open-reciter="' + esc(r.id) + '"><span class="num" style="min-width:36px;height:36px;font-size:.85rem">🎙</span><span>' + esc(reciterName(r)) + '</span><span class="tag">' + t("resultReciter") + '</span></button>';
    });
    surahs.forEach(function (s) {
      html += '<button role="option" data-surah-search="' + s.number + '"><span class="num" style="min-width:36px;height:36px;font-size:.85rem">' + s.number + '</span><span>' + esc(surahName(s)) + '</span><span class="tag">' + t("resultSurah") + '</span></button>';
    });
    box.innerHTML = html || '<div class="empty">' + t("searchNoResult") + '</div>';
    box.classList.remove("hidden");
  }

  /* ================= EVENTS ================= */
  document.addEventListener("click", function (e) {
    var target = e.target;

    // Close search and account menu when clicking elsewhere
    if (!target.closest(".search")) $("#searchResults").classList.add("hidden");
    if (!target.closest(".user-wrap")) $("#accountMenu").classList.add("hidden");

    if (target.closest && target.closest("button, a") && !target.closest("#view-reader, #view-mushaf, #player, #pagePicker, #mIndexPanel")) softChime();
    var closeBtn = target.closest("[data-close]");
    if (closeBtn) { closeModal(closeBtn.getAttribute("data-close")); return; }
    if (target.id === "authModal" || target.id === "profileModal") { closeModal(target.id); return; }

    var el = target.closest("button, a");
    if (!el) return;
    if (el.tagName === "A") e.preventDefault();

    if (el.id === "themeBtn") { toggleTheme(); return; }
    if (el.id === "langBtn") {
      state.lang = state.lang === "ar" ? "en" : "ar";
      applyLang();
      return;
    }
    if (el.id === "photoPick") { $("#photoInput").click(); return; }
    if (el.id === "userBtn") {
      if (!state.user) { openAuth(); return; }
      $("#accountMenu").classList.toggle("hidden");
      return;
    }
    if (el.id === "editProfileBtn") { openProfile(); return; }
    if (el.id === "logoutBtn") { doLogout(); return; }
    if (el.id === "favLoginBtn") { openAuth(); return; }
    if (el.id === "switchBtn") { setAuthMode(authMode === "login" ? "signup" : "login"); return; }
    if (el.id === "googleBtn") { if (!auth) { $("#authError").textContent = t("cfgMissing"); return; } signInWith(new firebase.auth.GoogleAuthProvider()); return; }
    if (el.id === "facebookBtn") { if (!auth) { $("#authError").textContent = t("cfgMissing"); return; } signInWith(new firebase.auth.FacebookAuthProvider()); return; }
    if (el.id === "forgotBtn") { sendReset(); return; }

    if (el.hasAttribute("data-nav")) {
      var v = el.getAttribute("data-nav");
      go({ view: v });
      return;
    }
    if (el.hasAttribute("data-open-reciter")) {
      $("#searchResults").classList.add("hidden");
      go({ view: "reciter", reciter: el.getAttribute("data-open-reciter") });
      return;
    }
    if (el.hasAttribute("data-surah-search")) {
      $("#searchResults").classList.add("hidden");
      stopAudio(true); go({ view: "reader", reciter: (state.reciter || RECITERS[0]).id, surah: Number(el.getAttribute("data-surah-search")) });
      return;
    }
    if (el.hasAttribute("data-surah")) {
      stopAudio(true); state.reciter = state.reciter || RECITERS[0]; go({ view: "mushaf", page: PAGE_START[Number(el.getAttribute("data-surah")) - 1] });
      return;
    }
    if (el.hasAttribute("data-mpage")) {
      stopAudio(true);
      $("#mIndexPanel").classList.add("hidden");
      go({ view: "mushaf", page: Number(el.getAttribute("data-mpage")) });
      var stage = $(".mushaf-stage");
      if (stage) setTimeout(function () { stage.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
      return;
    }
    if (el.hasAttribute("data-fav-reciter")) { toggleFav("reciters", el.getAttribute("data-fav-reciter")); return; }
    if (el.hasAttribute("data-fav-surah")) { toggleFav("surahs", Number(el.getAttribute("data-fav-surah"))); return; }
    if (el.id === "favSurahBtn" && state.surah) { toggleFav("surahs", state.surah.number); return; }
    if (el.id === "detailFav" && state.reciter) { toggleFav("reciters", state.reciter.id); return; }
    if (el.id === "mFavPage" && state.pageNo) { toggleFav("pages", state.pageNo); return; }
    if (el.hasAttribute("data-play")) { var pi = Number(el.getAttribute("data-play")); playFromPage(state.reciter.id, (state.ayahs[pi] && state.ayahs[pi].page) || PAGE_START[state.surah.number - 1]); return; }
    if (el.hasAttribute("data-tafsir")) {
      var ti = Number(el.getAttribute("data-tafsir"));
      state.openTafsir[ti] = !state.openTafsir[ti];
      renderReader();
      return;
    }
    if (el.hasAttribute("data-filter")) {
      state.filter = el.getAttribute("data-filter");
      $$("[data-filter]").forEach(function (c) { c.setAttribute("aria-pressed", String(c === el)); });
      renderReciters();
      return;
    }
    if (el.id === "playAllBtn") { if (state.surah) playFromPage(state.reciter.id, PAGE_START[state.surah.number - 1]); return; }
    if (el.id === "prevSurahBtn" && state.surah) { go({ view: "reader", reciter: state.reciter.id, surah: state.surah.number - 1 }); return; }
    if (el.id === "nextSurahBtn" && state.surah) { go({ view: "reader", reciter: state.reciter.id, surah: state.surah.number + 1 }); return; }
    if (el.id === "backFromReader") {
      if (history.length > 1) history.back();
      else go({ view: "reciters" });
      return;
    }
    if (el.id === "playPauseBtn") {
      if (state.pageMode) { if (audio.paused) audio.play(); else audio.pause(); return; }
      if (state.current < 0) { if (state.surah) playFromPage(state.reciter.id, PAGE_START[state.surah.number - 1]); return; }
      if (audio.paused) audio.play(); else audio.pause();
      return;
    }
    if (el.id === "nextAyahBtn") { if (state.pageMode) seekPageAyah(state.pageIdx + 1); else playAyah(state.current + 1); return; }
    if (el.id === "prevAyahBtn") { if (state.pageMode) seekPageAyah(Math.max(0, state.pageIdx - 1)); else playAyah(Math.max(0, state.current - 1)); return; }
    if (el.id === "closePlayerBtn") { stopAudio(); return; }
    if (el.id === "mGo") { go({ view: "mushaf", page: Number($("#mPageInput").value) || 1 }); return; }
    if (el.id === "mPrev" || el.id === "mPrevB") { turnPage(-1); return; }
    if (el.id === "mNextB") { turnPage(1); return; }
    if (el.id === "mNext") { turnPage(1); return; }
    if (el.id === "mListenBtn") { openPagePicker(); return; }
    if (el.hasAttribute("data-pfilter")) {
      state.pickerFilter = el.getAttribute("data-pfilter");
      renderPagePicker();
      return;
    }
    if (el.hasAttribute("data-picker")) {
      $("#pagePicker").classList.add("hidden");
      startPageAudio(el.getAttribute("data-picker"));
      return;
    }
    if (el.id === "mIndexBtn") {
      var panel = $("#mIndexPanel");
      panel.classList.toggle("hidden");
      if (!panel.classList.contains("hidden")) renderMushafIndex();
      return;
    }
  });

  var noDefault = { preventDefault: function () {} };
  $("#authSubmit").addEventListener("click", function () { submitAuth(noDefault); });
  $("#codeSubmit").addEventListener("click", verifyCode);
  $("#resendBtn").addEventListener("click", resendCode);
  $("#codeBack").addEventListener("click", function () { pendingSignup = null; clearInterval(resendTimer); showCodeStep(false); });
  $("#profSave").addEventListener("click", function () { submitProfile(noDefault); });
  ["#authEmail", "#authPass"].forEach(function (sel) {
    $(sel).addEventListener("keydown", function (e) { if (e.key === "Enter") submitAuth(noDefault); });
  });
  $("#displayName").addEventListener("keydown", function (e) { if (e.key === "Enter") submitProfile(noDefault); });
  $("#photoInput").addEventListener("change", function (e) { onPhotoChosen(e.target.files && e.target.files[0]); });

  $("#globalSearch").addEventListener("input", function () {
    if (!state.surahs) ensureSurahs().then(runGlobalSearch).catch(function () {});
    runGlobalSearch();
  });
  $("#globalSearch").addEventListener("focus", runGlobalSearch);
  $("#globalSearch").addEventListener("keydown", function (e) {
    if (e.key === "Enter") { var first = $("#searchResults button"); if (first) first.click(); }
    if (e.key === "Escape") $("#searchResults").classList.add("hidden");
  });
  $("#reciterSearch").addEventListener("input", renderReciters);
  $("#surahSearchReciter").addEventListener("input", function () { if (state.surahs) renderReciterSurahs(); });
  $("#surahSearchMushaf").addEventListener("input", function () { renderMushafIndex(); });
  $("#mPageInput").addEventListener("keydown", function (e) {
    if (e.key === "Enter") go({ view: "mushaf", page: Number(this.value) || 1 });
  });

  document.addEventListener("keydown", function (e) {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    // In the mushaf: arrows turn pages (in Arabic, left arrow = next page)
    if (state.view === "mushaf" && state.pageNo) {
      var forward = state.lang === "ar" ? "ArrowLeft" : "ArrowRight";
      var back = state.lang === "ar" ? "ArrowRight" : "ArrowLeft";
      if (e.key === forward && state.pageNo < 604) { turnPage(1); return; }
      if (e.key === back && state.pageNo > 1) { turnPage(-1); return; }
    }
    if (e.code === "Space" && (state.current >= 0 || state.pageMode)) { e.preventDefault(); $("#playPauseBtn").click(); }
    if (e.key === "Escape") { closeModal("authModal"); closeModal("profileModal"); $("#accountMenu").classList.add("hidden"); }
  });

  // Mouse Back / Forward buttons and browser history
  window.addEventListener("popstate", function (e) {
    render(e.state || { view: "home" });
  });

  document.addEventListener("change", function (e) {
    var tgt = e.target;
    if (tgt.classList && tgt.classList.contains("rep-sel")) state.repeatMap[Number(tgt.getAttribute("data-rep"))] = Number(tgt.value) || 1;
    if (tgt.id === "surahRepeat") state.surahRepeatLeft = Number(tgt.value) || 1;
  });

  /* ================= INIT ================= */
  function init() {
    try {
      var savedLang = localStorage.getItem(LANG_KEY);
      if (savedLang === "en" || savedLang === "ar") state.lang = savedLang;
    } catch (e) {}
    var params = new URLSearchParams(location.search);
    if (params.get("lang") === "en") state.lang = "en";
    showView("home");
    renderHome();
    loadTheme();
    try { applyLang(); } catch (err) { console.error(err); }

    var entry = { view: "home" };
    if (params.get("page")) entry = { view: "mushaf", page: Number(params.get("page")) };
    else if (params.get("reciter") && params.get("surah")) entry = { view: "reader", reciter: params.get("reciter"), surah: Number(params.get("surah")) };
    else if (params.get("reciter")) entry = { view: "reciter", reciter: params.get("reciter") };

    safeHistory("replace", entry);
    try { render(entry); } catch (err) { console.error(err); showView("home"); renderHome(); }

    try { initFirebase(); watchAuth(); } catch (err) { console.error(err); }
    ensureSurahs().catch(function () {});
  }

  window.addEventListener("resize", placeBack);
  init();
})();
