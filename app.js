const $ = (s, r = document) => r.querySelector(s);
const view = $('#view');
// images go through the platform's cache (Electron: medimg://; Android caches them natively, see ImageCache.java)
const img = url => url && api.imgSrc && !String(url).startsWith('medimg:') ? api.imgSrc(url) : url || '';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// ---------- language (Arabic by default, RTL) ----------
const STR = {
  ar: {
    home: 'الرئيسية', anime: 'أنمي', remove: 'إزالة', series: 'المسلسلات', movies: 'أفلام الأنمي', cinema: 'أفلام ومسلسلات', dubbed: 'مدبلج', schedule: 'مواعيد الأنمي', myList: 'قائمتي', searchPh: 'ابحث عن أنمي أو فيلم…', listSearchPh: 'ابحث في قائمتي…', cancel: 'إلغاء', clear: 'مسح',
    settings: 'الإعدادات', more: 'المزيد', storage: 'مجلد التطبيق', storageHint: 'احفظ التنزيلات والإعدادات وقائمتك وسجل المشاهدة في مجلد MEDFLIX على الهاتف، لتبقى حتى بعد حذف التطبيق وإعادة تثبيته.', storageAllow: 'السماح بالوصول', storageOn: 'مفعّل', storageOff: 'يحتاج إذن الوصول إلى كل الملفات', storageReady: 'تم حفظ بياناتك في مجلد MEDFLIX', storageAsk: 'اسمح للتطبيق بالوصول إلى الملفات ليحفظ قائمتك وسجل المشاهدة والإعدادات والتنزيلات في مجلد MEDFLIX على الهاتف. هكذا تبقى بعد حذف التطبيق، وتعود تلقائيًا عند إعادة تثبيته والسماح مرة أخرى.', later: 'لاحقًا', close: 'إغلاق', reverse: 'عكس الترتيب', dockTitle: 'أزرار الشريط السفلي', dockHint: 'اختر حتى 5 أزرار تظهر في الشريط السفلي على الهاتف، والباقي تجده في القائمة الجانبية ☰.',
    dataTitle: 'بياناتك', dataHint: 'قائمتك وسجل المشاهدة وإعداداتك محفوظة في هذا المتصفح فقط. احفظ نسخة منها لتنقلها إلى جهاز آخر أو تستعيدها لاحقًا.', backup: 'حفظ نسخة من بياناتي', restore: 'استعادة نسخة محفوظة', restored: 'تمت استعادة بياناتك', restoreBad: 'هذا الملف ليس نسخة من بياناتك', syncBtn: 'مزامنة مع جهاز آخر', syncHint: 'افتح هذه الصفحة على الجهاز الآخر، واعرض رمزًا على أحدهما واكتبه في الآخر. تنتقل قائمتك وسجلك بين الجهازين مباشرة وتُدمج، وتبقى الإعدادات لكل جهاز.', syncShow: 'عرض رمز', syncCode: 'اكتب الرمز', syncGo: 'اتصال', syncWait: 'امسح هذا الرمز بكاميرا الجهاز الآخر أو اكتبه فيه، وأبقِ هذه الصفحة مفتوحة…', syncScan: 'مسح QR', tourHow: 'كيف تعمل؟', tourTitle: 'كيف تعمل المزامنة', tourSub: 'قائمتك وسجلك على كل أجهزتك، بلا حساب', tour1: 'اضغط زر المزامنة في الأعلى', tour2: 'على الجهاز الأول، اعرض رمزًا', tour3: 'على الجهاز الثاني، امسح الرمز أو اكتبه', tour4: 'يتصل الجهازان مباشرة، مشفَّرَين بالرمز', tour5: 'تُدمج قائمتك وسجلك على الجهازين', tourEnd: 'جاهز؟ جرّبها على أجهزتك', tourTry: 'جرّبها الآن', tourDone: 'فهمت', syncHttps: 'المزامنة تحتاج اتصالًا آمنًا (https)', syncCamFail: 'تعذّر فتح الكاميرا', syncLinking: 'جارٍ الاتصال…', syncDone: 'تمت مزامنة بياناتك', syncFail: 'تعذّر الاتصال بالجهاز الآخر', syncNoPeer: 'لم يُعثر على جهاز بهذا الرمز', party: 'مشاهدة جماعية', partyHint: 'شاهدوا الحلقة معًا، كلٌّ على جهازه: التشغيل والإيقاف والتقديم تصل إلى الجميع. ابدأ جلسة، أو اكتب رمز صديقك.', partyStart: 'بدء جلسة', partyGo: 'انضمام', partyWait: 'ليمسح أصدقاؤك هذا الرمز أو يكتبوه، ثم شغّل حلقة: ستُفتح عندهم أيضًا. أبقِ هذه الصفحة مفتوحة.', partyShare: 'لإضافة أصدقاء آخرين: ليمسحوا هذا الرمز أو يكتبوه.', partyCount: n => n > 1 ? `⁦${n}⁩ يشاهدون معًا` : 'لم ينضمّ أحد بعد', partyLeave: 'مغادرة الجلسة', partyEndAll: 'إنهاء الجلسة للجميع', partyLeft: 'غادرت الجلسة', partyClosed: 'أنهيت الجلسة', partyJoined: 'انضمّ صديق إلى الجلسة', partyLeftOne: 'غادر صديق الجلسة', partyIn: 'انضممت إلى الجلسة: ستُفتح هنا الحلقة التي يشغّلها المضيف', partyBack: 'عدت إلى الجلسة', partyReconnecting: 'انقطع الاتصال بالجلسة، جارٍ إعادة الاتصال…', partyNoPeer: 'لم يُعثر على جلسة بهذا الرمز', partyGone: 'انتهت الجلسة', partyPaused: 'أوقف صديق التشغيل مؤقتًا', partyPlayed: 'استأنف صديق التشغيل', partyJumped: n => `انتقل صديق إلى ⁦${n}⁩`, partyTapPlay: 'اضغط تشغيل لتلحق بالجلسة', partyBuiltIn: 'هذا السيرفر لا يتزامن تلقائيًا: اختر سيرفرًا مدمجًا، أو استعمل «تشغيل معًا» من المشاهدة الجماعية', partyPlayAll: 'تشغيل معًا', partyPauseAll: 'إيقاف للجميع', partyPressPlay: 'اضغط تشغيل الآن', partyPressPause: 'أوقف التشغيل الآن',clearCache: 'مسح الصور والصفحات المحفوظة', getApp: 'تطبيق أندرويد', getAppHint: 'التنزيلات، والعرض على التلفاز، وكل مصادر الأنمي.', getAppBtn: 'تحميل التطبيق', interfaceLang: 'لغة الواجهة', runtime: (h, m) => [h && `\u2066${h}\u2069 س`, m && `\u2066${m}\u2069 د`].filter(Boolean).join(' '),
    inDock: 'في الشريط', available: 'أزرار أخرى', dockFull: 'الشريط ممتلئ: أزل زرًا أولًا', dockMin: 'يجب أن يبقى زر واحد على الأقل', language: 'اللغة',
    moveUp: 'تحريك للأعلى', moveDown: 'تحريك للأسفل', removeDock: 'إزالة من الشريط', addDock: 'إضافة إلى الشريط',
    rfChip: 'التقييم', rfTitle: 'التصفية حسب التقييم', rfHint: 'فعّل التقييمات التي تهمك وحدد أقل درجة تقبلها. تبقى اختياراتك محفوظة.', rfFilms: 'الأفلام والمسلسلات', rfAnime: 'الأنمي والمانجا', rfMatch: 'يجب أن يحقق العمل', rfAll: 'كلها', rfAny: 'أيًا منها', rfKeep: 'إبقاء الأعمال بلا تقييم', rfKeepHint: 'تبقى في النتائج رغم عدم العثور على درجتها', rfBest: 'الأقرب للبحث', rfShow: 'عرض ⁦%d⁩ من النتائج', rfDone: 'تم', rfChecking: 'جارٍ فحص التقييمات… ⁦%d/%d⁩', rfHidden: 'أخفت التصفية ⁦%d⁩ من النتائج', rfNone: 'لا توجد نتائج بهذا التقييم', rfNoneHint: 'خفّض الدرجة الدنيا أو أوقف أحد التقييمات', rfStart: 'اكتب اسم عمل، أو فعّل تصفية التقييم لتجد الأعمال دون كتابة', rfWalking: 'جارٍ البحث في الأعمال…', rfWent: 'تم فحص ⁦%d⁩ عملًا', rfMore: 'البحث عن المزيد', rfPick: 'مصدر التقييم', rfNoScore: 'بلا تقييم', rfEverywhere: 'البحث في كل الأعمال', rfNotHere: 'لا يوجد تطابق في نتائج التصفية',
    rdOrientationUnavailable: 'لا يدعم المتصفح قفل اتجاه الشاشة هنا', nvProgress: 'تقدم القراءة', novels: 'روايات', nvSearchPh: 'ابحث عن رواية…', nvGenre: 'النوع', nvAuthor: 'المؤلف', nvOngoing: 'مستمرة', nvOther: 'من مصادر أخرى', nvNoCopy: 'هذا الفصل غير متاح في ذلك المصدر', nvLockedRest: 'فصول غير متاحة هنا', nvLockedCh: 'هذا الفصل مقفل في مصدره', nvDone: 'مكتملة', nvSimilar: 'روايات مشابهة', hideNovel: 'إخفاء هذه الرواية', nvNoText: 'نص هذا الفصل غير متاح', nvFinished: 'وصلت إلى آخر فصل متوفر', nvDlNext: n => `تنزيل الفصول التالية (${n})`, minLeft: n => `${n} د متبقية`, minRead: n => `قراءة ${n} د`, minutesN: n => `${n} دقيقة`, rdDisplay: 'العرض', rdIndex: 'الفهرس', rdFont: 'الخط', fontSystem: 'خط الهاتف', fontAmiri: 'أميري', fontAlmarai: 'المراعي', fontTajawal: 'تجوال', paper_black: 'أسود', paper_dim: 'داكن', paper_sepia: 'ورقي', paper_light: 'فاتح', rdSize: 'حجم الخط', rdSmaller: 'تصغير الخط', rdLarger: 'تكبير الخط', rdLine: 'تباعد الأسطر', rdGap: 'تباعد الفقرات', rdMargin: 'الهوامش', rdJustify: 'محاذاة النص من الجانبين', rdIndent: 'مسافة في أول الفقرة', rdBright: 'السطوع', rdAuto: 'تلقائي', rdScroll: 'تمرير', rdPages: 'صفحات', rdRotate: 'اتجاه الشاشة', rotPortrait: 'طولي', rotLand: 'عرضي', rdVolKeys: 'التقليب بأزرار الصوت', rdKeepOn: 'إبقاء الشاشة مضاءة', rdFindPh: 'ابحث في الفصل…', rdMark: 'إشارة مرجعية', rdMarkRemove: 'إزالة الإشارة المرجعية', rdMarkAdded: 'أضيفت إشارة مرجعية', rdMarkRemoved: 'أزيلت الإشارة المرجعية', rdMarks: 'العلامات', rdNoMarks: 'لا توجد علامات بعد. اضغط مطولًا على أي فقرة لإضافة إشارة أو تظليل.', rdHighlight: 'تظليل الفقرة', rdUnhighlight: 'إزالة التظليل', copy: 'نسخ', copied: 'تم النسخ', share: 'مشاركة', ttsListen: 'استماع', ttsReadFrom: 'اقرأ بصوت عالٍ من هنا', ttsNoArabic: 'لا يوجد صوت عربي على هاتفك: ثبّته ثم حاول مجددًا', ttsNone: 'القراءة الصوتية غير متاحة على هذا الهاتف', ttsSpeed: 'السرعة', ttsVoice: 'الصوت', voiceN: n => `صوت ${n}`, ttsSleep: 'إيقاف تلقائي بعد', ttsOff: 'بدون', nextPara: 'الفقرة التالية', prevPara: 'الفقرة السابقة',
    manga: 'مانجا', browseAll: 'تصفح الكل', continueReading: 'تابع القراءة', mHot: 'الأعمال الرائجة', mLatest: 'آخر الفصول', mPopular: 'الأكثر قراءة', mNew: 'أعمال جديدة',
    mSearchPh: 'ابحث عن مانجا أو مانهوا…', mSortNew: 'الأحدث', mSortViews: 'الأكثر قراءة', mSortRating: 'الأعلى تقييمًا', mSortTitle: 'أبجديًا',
    chapter: 'الفصل', chShort: 'ف', chapters: 'الفصول', read: 'ابدأ القراءة', resumeCh: n => `تابع الفصل ${n}`, prevCh: 'الفصل السابق', nextCh: 'الفصل التالي',
    jumpCh: 'انتقل إلى فصل…', readMode: 'قراءة أفقية / عمودية', vertical: 'عمودي', horizontal: 'أفقي', continuous: 'قراءة متواصلة', readingMode: 'طريقة القراءة', nextEp: 'الحلقة القادمة', source: 'المصدر', sourceN: n => `المصدر ${n}`, autoScroll: 'تمرير تلقائي', slower: 'أبطأ', faster: 'أسرع', views: n => `${n} مشاهدة`, noImages: 'لا توجد صفحات في هذا الفصل', endOfChapter: 'نهاية الفصل', chRead: 'مقروء', fullscreen: 'ملء الشاشة', mainServers: 'السيرفرات', backupServers: 'سيرفرات احتياطية', theSite: 'الموقع', backAgain: 'اضغط رجوع مرة أخرى للخروج', lockUi: 'قفل الأزرار', unlockUi: 'إلغاء القفل', cinemaShort: 'أفلام',
    filter: 'تصفية', apply: 'تطبيق', reset: 'إعادة ضبط', all: 'الكل',
    f_sort: 'الترتيب', f_type: 'النوع', f_status: 'الحالة', f_year: 'السنة', f_season: 'الموسم', seasons: 'المواسم', allParts: 'جميع الأجزاء', nParts: n => n === 2 ? 'جزءان' : n <= 10 ? `⁦${n}⁩ أجزاء` : `⁦${n}⁩ جزءًا`, nSeasons: n => n === 2 ? 'موسمان' : n <= 10 ? `⁦${n}⁩ مواسم` : `⁦${n}⁩ موسمًا`, f_version: 'الترجمة',
    f_country: 'البلد', f_source: 'المصدر', f_genres: 'التصنيفات',
    added: n => `تمت إضافة «\u2068${n}\u2069» إلى قائمتي`, hiddenN: n => `أُخفي «\u2068${n}\u2069»`, hiddenTitle: 'العناصر المخفية', hiddenHint: 'اضغط مطولاً على أي بطاقة لإخفائها من كل الصفحات. اضغط ✕ على العنصر هنا لإظهاره مجددًا.', unhide: 'إظهار مجددًا', noHidden: 'لا توجد عناصر مخفية', shown: 'سيظهر مجددًا',
    hideAnime: 'إخفاء هذا الأنمي', hideManga: 'إخفاء هذه المانجا', hideMovie: 'إخفاء هذا الفيلم', hideSeries: 'إخفاء هذا المسلسل', listAdd: 'إضافة إلى قائمتي', listRemove: 'إزالة من قائمتي', openHidden: n => `العناصر المخفية (${n})`, removed: 'تمت الإزالة من قائمتي', undo: 'تراجع', removedTitle: n => `أُزيل «\u2068${n}\u2069» من قائمتك`, removedN: n => `أُزيل \u2068${n}\u2069 من قائمتك`, restored: 'عاد إلى قائمتك', restoredN: n => `عاد \u2068${n}\u2069 إلى قائمتك`, clearList: 'مسح القائمة', confirmClearList: n => `مسح القائمة كلها (\u2068${n}\u2069)؟`, confirmClearListHint: 'ستُمسح القائمة كلها مهما كان البحث أو التصنيف. يمكنك التراجع بعد المسح مباشرة.', ep: 'الحلقة', epShort: 'ح', episode: 'الحلقة', filler: 'حشو', mixed: 'حشو جزئي', hideFiller: 'إخفاء حلقات الحشو', epRatings: 'تقييمات الحلقات', noEpRatings: 'لا تتوفر تقييمات حلقات لهذا العنوان.', titleRatings: 'التقييمات', noRatings: 'لا تتوفر تقييمات لهذا العنوان.', voteShare: 'الأصوات حسب التقييم', seasonShort: 'م', avgShort: 'المعدل', tier0: 'تحفة فنية', tier1: 'مذهل', tier2: 'رائع', tier3: 'جيد', tier4: 'متوسط', tier5: 'سيئ', tier6: 'رديء',
    nothing: 'لا يوجد شيء هنا', tryElse: 'جرّب شيئًا آخر.', unreachable: 'تعذّر الوصول إلى الموقع', retry: 'إعادة المحاولة',
    continueWatching: 'تابع المشاهدة', refreshSite: 'تحديث من الموقع', refresh: 'تحديث', updated: 'تم التحديث', updateTitle: 'تحديث متوفر', updateText: 'يوجد إصدار أحدث من التطبيق. حدّثه الآن، ستبقى بياناتك كما هي.', updateGo: 'تحديث الآن', updateGetting: 'جارٍ التنزيل', updateAllow: 'اسمح للتطبيق بتثبيت التحديثات، ثم اضغط تحديث الآن مرة أخرى', updateFailed: 'تعذّر التحديث، يتم التنزيل من المتصفح',
    feedback: 'ملاحظات وبلاغات', feedbackHint: 'اقتراح أو مشكلة واجهتك؟ اكتبها هنا وستصلنا مباشرة.', feedbackEmail: 'بريدك الإلكتروني (اختياري، لنرد عليك)', feedbackMsg: 'اكتب رسالتك…', feedbackSend: 'إرسال', feedbackSending: 'جارٍ الإرسال…', feedbackSent: 'تم إرسال رسالتك، شكرًا لك', feedbackFailed: 'تعذّر الإرسال، حاول مرة أخرى',
    play: 'تشغيل', moreInfo: 'المزيد', details: 'التفاصيل', charactersCast: 'الشخصيات والممثلون', viewAllCast: 'عرض الكل', enlargeImage: 'عرض الصورة بحجم كامل', loadMoreCast: 'تحميل المزيد', castSearch: 'ابحث عن شخصية أو ممثل…', loadingCast: 'جارٍ تحميل الشخصيات…', noCast: 'لا تتوفر معلومات عن الشخصيات لهذا العنوان.', castUnavailable: 'تعذّر تحميل الشخصيات حالياً.', japaneseVoice: 'الصوت الياباني', actor: 'الممثل', prev: 'السابق', next: 'التالي',
    results: q => `نتائج البحث عن «${q}»`, listEmpty: 'قائمتك فارغة', listHint: 'اضغط + على أي بطاقة لتحفظها هنا، وتعود إليها متى شئت.',
    resume: e => `متابعة الحلقة ${e}`, inList: 'في قائمتي', sound: 'الصوت', homeNovels: 'روايات رائجة', homeTopNovels: 'أكثر الروايات قراءة', homeTopMovies: 'أفضل الأفلام تقييماً', homeTopSeries: 'أفضل المسلسلات تقييماً', trailer: 'الإعلان', episodes: 'الحلقات', loadingEpisodes: 'جارٍ تحميل بقية الحلقات…', moreEpisodes: 'عرض المزيد من الحلقات', holdOn: 'لحظة من فضلك، التحميل يستغرق وقتاً أطول من المعتاد…', episodesShown: (n, total) => `عرض ${n} من ${total} حلقة`, watchedOf: (n, total) => `شُوهِد \u2068${n}\u2069 من \u2068${total}\u2069`, jump: 'انتقل إلى حلقة…', moreLike: 'أعمال مشابهة',
    back: 'رجوع (Esc)', loadingServers: 'جارٍ تحميل السيرفرات…', builtIn: 'مدمج', builtInHint: 'يعمل في المشغّل المدمج', openBrowser: 'فتح في المتصفح', adBlockOn: 'حظر الإعلانات: مفعّل', adBlockOff: 'حظر الإعلانات: متوقف', adBlockHint: 'إن رفض السيرفر العمل مع حظر الإعلانات، أوقفه له من هنا', adBlockStopped: 'أُوقف حظر الإعلانات لهذا السيرفر', adBlockStarted: 'حظر الإعلانات مفعّل لهذا السيرفر', openBrowserTip: 'إذا لم يعمل المشغّل داخل التطبيق', cast: 'عرض على التلفاز', casting: 'يُعرض الآن على التلفاز', plyr: { restart: 'من البداية', rewind: 'رجوع {seektime} ث', play: 'تشغيل', pause: 'إيقاف مؤقت', fastForward: 'تقديم {seektime} ث', seek: 'انتقال', seekLabel: '{currentTime} من {duration}', played: 'تم تشغيله', buffered: 'محمّل', currentTime: 'الوقت الحالي', duration: 'المدة', volume: 'الصوت', mute: 'كتم الصوت', unmute: 'تشغيل الصوت', pip: 'صورة داخل صورة', enterFullscreen: 'ملء الشاشة', exitFullscreen: 'إنهاء ملء الشاشة', settings: 'الإعدادات', menuBack: 'رجوع', speed: 'السرعة', normal: 'عادية' }, castLooking: 'جارٍ إرسال الفيديو إلى التلفاز…', castNoFile: 'لا يوجد ملف لهذه الحلقة يمكن تشغيله على التلفاز', castNoTv: 'لم يُعثر على تلفاز على هذه الشبكة', castBrowser: 'العرض على التلفاز يعمل في Chrome أو Edge', castPlayFirst: 'شغّل الفيديو هنا أولاً، ثم اعرضه على التلفاز', castHost: 'لا يمكن عرض هذا السيرفر على التلفاز من المتصفح، اختر سيرفراً آخر', castWifi: 'اتصل بشبكة الواي فاي نفسها التي يتصل بها التلفاز', castFailed: 'تعذّر التشغيل على التلفاز، جرّب سيرفراً آخر',
    // witanime's row headings, always Arabic and vague: its heading stays the row's key (SECTIONS), this is what's shown
    'الأكثر مشاهدة': 'أكثر حلقات الأنمي مشاهدة',
    'أحدث الحلقات': 'أحدث حلقات الأنمي',
    'أحدث الأفلام': 'أحدث أفلام الأنمي',
    'أكثر الأنميات مشاهدة': 'أكثر الأنميات مشاهدة',
    'أكثر الأفلام مشاهدة': 'أكثر أفلام الأنمي مشاهدة',
    'أشهر أنميات الموسم': 'أشهر أنميات الموسم',
    genreRow: g => `أنمي ${g}`, becauseWatched: n => `لأنك شاهدت «\u2068${n}\u2069»`, // the website's feed (risto.js)
homeHotManga: 'المانجا الرائجة', homeLatestManga: 'أحدث فصول المانجا', homeHotNovels: 'الروايات الرائجة', homeLatestNovels: 'أحدث فصول الروايات', epFinal: 'والأخيرة',
    prevEp: 'الحلقة السابقة', nextEp: 'الحلقة التالية', skipIntro: 'تخطي المقدمة', playback: 'تشغيل الفيديو', heroTrailerSet: 'تشغيل المقطع الدعائي تلقائياً في الواجهة', cardStyle: 'شكل البطاقات', cardStyleHint: 'عريضة بمشهد من العمل، أو طويلة بالملصق كاملاً.', cardWide: 'عريضة', cardTall: 'طويلة', obHi: 'أهلاً بك في Medflix', obHiSub: 'أنمي ومانجا وأفلام ومسلسلات بالعربية. لنجهّزه على ذوقك في خطوتين.', obGo: 'لنبدأ', obInt: 'ماذا تتابع؟', obCards: 'كيف تحب أن تبدو البطاقات؟', obDone: 'ابدأ المشاهدة', obLater: 'يمكنك تغيير كل هذا لاحقًا من الإعدادات.', obSkip: 'تخطي', skipIntroSet: 'زر تخطي المقدمة', interests: 'اهتماماتي', interestsHint: 'اختر ما تتابعه: الأقسام غير المحددة تختفي من القائمة والرئيسية والبحث.', interestsMin: 'اترك قسمًا واحدًا على الأقل', skipIntroHint: 'يظهر زر لتخطي مقدمة الحلقة أثناء عرضها.', chooseServer: 'اختر سيرفرًا', searchingServers: 'جارٍ البحث عن سيرفرات…', searching: 'جارٍ البحث…',
    server: 'سيرفر', serverDown: 'لم يعمل', noneWorked: 'لم يعمل أي سيرفر', noneWorkedHint: 'جرّب سيرفرًا آخر من القائمة أو افتح الحلقة في المتصفح.',
    rateLimited: 'الموقع يطلب الانتظار قليلًا', rateLimitedHint: 'طلبات كثيرة في وقت قصير. انتظر دقيقة أو دقيقتين ثم أعد المحاولة.', noServers: 'لا توجد سيرفرات لهذه الحلقة', noServersHint: 'لم يتم العثور عليها في أي مصدر.', noServersEdHint: 'لم يتم العثور عليها في المصدر.', verify: 'التحقق من الوصول', verifyFailed: 'لم يكتمل التحقق', today: 'اليوم',
    downloads: 'التنزيلات', download: 'تحميل الحلقة', dlPreparing: 'جارٍ تجهيز التحميل…', dlStarted: 'بدأ التحميل', dlFinished: n => `اكتمل تحميل «\u2068${n}\u2069»`,
    dlFailed: 'فشل التحميل', dlNoHost: 'لا يوجد رابط تحميل مدعوم لهذه الحلقة (MediaFire)', dlActive: 'الحلقة قيد التحميل بالفعل', dlDone: 'الحلقة محمّلة بالفعل',
    dlCancelled: 'أُلغي التحميل', dlNotifActive: 'جارٍ تحميل الحلقات', dlNotifMany: '%d حلقات', dlNotifDone: 'اكتمل التحميل', dlNotifAsk: 'فعّل الإشعارات لترى تقدّم التحميل', notify: 'نبّهني', notifying: 'التنبيه مفعّل', notifyAdded: n => `ستصلك إشعارات بجديد «\u2068${n}\u2069»`, notifyRemoved: 'أُوقفت الإشعارات', notifyStop: 'إيقاف التنبيه', notifyAsk: 'فعّل الإشعارات لتصلك الحلقات والفصول الجديدة', notifyTitle: 'الإشعارات', notifyHint: 'اضغط «نبّهني» في صفحة أي أنمي أو مسلسل أو مانجا لتصلك إشعارات بحلقاته أو فصوله الجديدة.', notifyMovies: 'الأفلام الجديدة', newEp: n => `حلقة جديدة: ${n}`, newCh: n => `فصل جديد: ${n}`, newMovie: 'فيلم جديد', newMovies: n => `${n} أفلام جديدة`, downloadShort: 'تحميل', playOffline: 'تشغيل النسخة المحمّلة', inApp: 'داخل التطبيق', browser: 'المتصفح', dlNone: 'لا توجد روابط تحميل', openedBrowser: 'تم الفتح في المتصفح', dlOpenList: 'قيد التحميل · عرض التنزيلات', del: 'حذف', offline: 'بدون إنترنت', noDownloads: 'لا توجد تنزيلات', noDownloadsHint: 'افتح أي حلقة أو فصل واضغط زر التحميل.',
    dlQueued: 'في الانتظار', dlPaused: 'متوقف مؤقتًا', pauseAll: 'إيقاف الكل مؤقتًا', resumeAll: 'استئناف الكل', dlPausedAll: 'التحميلات متوقفة مؤقتًا', confirmDel: n => `حذف «\u2068${n}\u2069»؟`, confirmDelAll: n => `حذف كل تنزيلات هذا العمل (${n})؟`, confirmDelHint: 'سيُحذف الملف المحمّل من الجهاز، ولا يمكن التراجع.', showPause: 'إيقاف مؤقت', showResume: 'استئناف', dlQueuedN: n => `أُضيف ${n} للتحميل`, pagesOf: (r, n) => `${r} / ${n} صفحة`, pagesN: n => `${n} صفحة`,
    epCount: n => `${n} حلقة`, chCount: n => `${n} فصل`, dlActiveN: n => `${n} قيد التحميل`, deleteAll: 'حذف الكل', kindAnime: 'أنمي',
    markRead: 'تحديد كمقروء', markUnread: 'تحديد كغير مقروء', markPrevRead: 'تحديد الفصول السابقة كمقروءة', markWatched: 'تحديد كمُشاهَد', markUnwatched: 'تحديد كغير مُشاهَد', delDownload: 'حذف التنزيل',
    select: 'تحديد', autoDl: 'تحميل الحلقات الجديدة تلقائيًا', autoDlHint: 'فعّل «تحميل تلقائي» من قائمة ⋮ في صفحة أي أنمي أو مانجا لتُحمَّل حلقاته أو فصوله الجديدة فور صدورها.', autoDlShort: 'تحميل تلقائي', autoDlAdded: n => `سيُحمَّل جديد «\u2068${n}\u2069» تلقائيًا`, autoDlRemoved: 'أُوقف التحميل التلقائي', downloadAll: 'تحميل الكل', downloadAllAsk: n => `تحميل كل ما لم يُحمَّل بعد (${n})؟`, downloadAskN: (n, s) => `تحميل \u2068${n}\u2069 حلقة؟` + (s ? ` سيتم تخطي \u2068${s}\u2069 المحفوظة أو الجارية.` : ''), actions: 'إجراءات', delDownloads: 'حذف التنزيلات', confirmDelN: n => `حذف ${n} من التنزيلات؟`,
    selectedN: n => `${n} محدد`, selectAll: 'تحديد الكل', selectAllN: n => `تحديد الكل (\u2068${n}\u2069)`,
    schedSearch: 'ابحث عن أنمي في المواعيد…', schedNone: 'غير موجود في مواعيد هذا الأسبوع', schedNoneHint: 'جرّب اسمه بالإنجليزية أو اليابانية.',
  },
  en: {
    home: 'Home', anime: 'Anime', remove: 'Remove', series: 'Series', movies: 'Anime Movies', cinema: 'Movies & TV', dubbed: 'Dubbed', schedule: 'Anime Schedule', myList: 'My List', searchPh: 'Titles, series, movies…', listSearchPh: 'Search my list…', cancel: 'Cancel', clear: 'Clear',
    settings: 'Settings', more: 'More', storage: 'App folder', storageHint: 'Keep downloads, settings, your list and watch history in a MEDFLIX folder on the phone, so they survive uninstalling and reinstalling the app.', storageAllow: 'Allow access', storageOn: 'Active', storageOff: 'Needs all-files access', storageReady: 'Your data is now saved in the MEDFLIX folder', storageAsk: 'Allow file access so your list, watch history, settings and downloads are kept in a MEDFLIX folder on the phone. They then survive uninstalling the app, and come back when you reinstall and allow access again.', later: 'Later', close: 'Close', reverse: 'Reverse order', dockTitle: 'Bottom bar buttons', dockHint: "Pick up to 5 buttons for the phone's bottom bar; everything else is in the side menu ☰.",
    dataTitle: 'Your data', dataHint: 'Your list, watch history and settings are kept in this browser only. Save a copy to move them to another device or bring them back later.', backup: 'Save a copy of my data', restore: 'Restore a saved copy', restored: 'Your data was restored', restoreBad: 'This file isn’t a copy of your data', syncBtn: 'Sync with another device', syncHint: 'Open this page on the other device, show a code on one and type it on the other. Your list and history go straight between the two and are merged; settings stay per device.', syncShow: 'Show a code', syncCode: 'Enter the code', syncGo: 'Connect', syncWait: 'Scan this with the other device’s camera or type the code there, and keep this page open…', syncScan: 'Scan QR', tourHow: 'How it works', tourTitle: 'How sync works', tourSub: 'Your list and history on all your devices, no account', tour1: 'Tap the sync button at the top', tour2: 'On the first device, show a code', tour3: 'On the second, scan the QR or type the code', tour4: 'They connect directly, encrypted with the code', tour5: 'Your list and history merge on both', tourEnd: 'Ready? Try it on your devices', tourTry: 'Try it now', tourDone: 'Got it', syncHttps: 'Sync needs a secure (https) connection', syncCamFail: 'Couldn’t open the camera', syncLinking: 'Connecting…', syncDone: 'Your data is synced', syncFail: 'Couldn’t reach the other device', syncNoPeer: 'No device found with this code', party: 'Watch party', partyHint: 'Watch the episode together, each on your own device: play, pause and seeking reach everyone. Start a party, or enter a friend’s code.', partyStart: 'Start a party', partyGo: 'Join', partyWait: 'Friends scan or type this code. Then play an episode: it opens for them too. Keep this page open.', partyShare: 'To bring more friends in, they scan or type this code.', partyCount: n => n > 1 ? `${n} watching together` : 'No one has joined yet', partyLeave: 'Leave the party', partyEndAll: 'End the party for everyone', partyLeft: 'You left the party', partyClosed: 'You ended the party', partyJoined: 'A friend joined the party', partyLeftOne: 'A friend left the party', partyIn: 'You’re in! The host’s episode opens here when they play it', partyBack: 'Back in the party', partyReconnecting: 'Lost the party, reconnecting…', partyNoPeer: 'No party found with this code', partyGone: 'The party ended', partyPaused: 'A friend paused', partyPlayed: 'A friend pressed play', partyJumped: n => `A friend jumped to ${n}`, partyTapPlay: 'Tap play to catch up with the party', partyBuiltIn: 'This server can’t sync by itself: pick a built-in one, or use “Play together” in Watch party', partyPlayAll: 'Play together', partyPauseAll: 'Pause everyone', partyPressPlay: 'Press play now', partyPressPause: 'Pause now',clearCache: 'Clear cached images & pages', getApp: 'Android app', getAppHint: 'Downloads, casting to TV, and every anime source.', getAppBtn: 'Get the app', interfaceLang: 'Interface language', runtime: (h, m) => [h && `${h}h`, m && `${m}m`].filter(Boolean).join(' '),
    inDock: 'In the bar', available: 'Other buttons', dockFull: 'The bar is full: remove one first', dockMin: 'Keep at least one button', language: 'Language',
    moveUp: 'Move up', moveDown: 'Move down', removeDock: 'Remove from bar', addDock: 'Add to bar',
    rfChip: 'Rating', rfTitle: 'Filter by rating', rfHint: 'Turn on the scores you care about and set the lowest you\'ll accept. Your choices are kept.', rfFilms: 'Films & series', rfAnime: 'Anime & manga', rfMatch: 'A title must pass', rfAll: 'All of them', rfAny: 'Any of them', rfKeep: 'Keep titles with no score', rfKeepHint: 'They stay in the results when no score is found', rfBest: 'Best match', rfShow: 'Show ⁦%d⁩ results', rfDone: 'Done', rfChecking: 'Checking scores… ⁦%d/%d⁩', rfHidden: '%d hidden by your filter', rfNone: 'No results at this rating', rfNoneHint: 'Lower the minimum or turn a score off', rfStart: 'Type a title, or turn on a rating filter to find titles without typing', rfWalking: 'Looking through titles…', rfWent: 'Checked ⁦%d⁩ titles', rfMore: 'Find more', rfPick: 'Rating from', rfNoScore: 'No score', rfEverywhere: 'Search all titles', rfNotHere: 'Nothing in these filtered results matches',
    rdOrientationUnavailable: 'This browser cannot lock the screen orientation here', nvProgress: 'Reading progress', novels: 'Novels', nvSearchPh: 'Search novels…', nvGenre: 'Genre', nvAuthor: 'Author', nvOngoing: 'Ongoing', nvOther: 'From other sources', nvNoCopy: "This chapter isn't available from that source", nvLockedRest: 'Chapters not available here', nvLockedCh: 'This chapter is locked at its source', nvDone: 'Completed', nvSimilar: 'Similar novels', hideNovel: 'Hide this novel', nvNoText: "This chapter's text isn't available", nvFinished: 'That was the latest chapter', nvDlNext: n => `Download next chapters (${n})`, minLeft: n => `${n} min left`, minRead: n => `${n} min read`, minutesN: n => `${n} min`, rdDisplay: 'Display', rdIndex: 'Contents', rdFont: 'Font', fontSystem: 'System font', fontAmiri: 'Amiri', fontAlmarai: 'Almarai', fontTajawal: 'Tajawal', paper_black: 'Black', paper_dim: 'Dark', paper_sepia: 'Sepia', paper_light: 'Light', rdSize: 'Text size', rdSmaller: 'Smaller text', rdLarger: 'Larger text', rdLine: 'Line spacing', rdGap: 'Paragraph spacing', rdMargin: 'Margins', rdJustify: 'Justify text', rdIndent: 'Indent paragraphs', rdBright: 'Brightness', rdAuto: 'Auto', rdScroll: 'Scroll', rdPages: 'Pages', rdRotate: 'Screen orientation', rotPortrait: 'Portrait', rotLand: 'Landscape', rdVolKeys: 'Turn with volume keys', rdKeepOn: 'Keep screen on', rdFindPh: 'Search this chapter…', rdMark: 'Bookmark', rdMarkRemove: 'Remove bookmark', rdMarkAdded: 'Bookmark added', rdMarkRemoved: 'Bookmark removed', rdMarks: 'Marks', rdNoMarks: 'No marks yet. Long-press any paragraph to bookmark or highlight it.', rdHighlight: 'Highlight paragraph', rdUnhighlight: 'Remove highlight', copy: 'Copy', copied: 'Copied', share: 'Share', ttsListen: 'Listen', ttsReadFrom: 'Read aloud from here', ttsNoArabic: 'No Arabic voice on this device: install one, then try again', ttsNone: "Reading aloud isn't available in this browser", ttsSpeed: 'Speed', ttsVoice: 'Voice', voiceN: n => `Voice ${n}`, ttsSleep: 'Stop after', ttsOff: 'Off', nextPara: 'Next paragraph', prevPara: 'Previous paragraph',
    manga: 'Manga', browseAll: 'Browse all', continueReading: 'Continue Reading', mHot: 'Trending', mLatest: 'Latest Chapters', mPopular: 'Most Read', mNew: 'New Series',
    mSearchPh: 'Search manga, manhwa…', mSortNew: 'Newest', mSortViews: 'Most read', mSortRating: 'Top rated', mSortTitle: 'A-Z',
    chapter: 'Chapter', chShort: 'Ch', chapters: 'Chapters', read: 'Start reading', resumeCh: n => `Resume Ch ${n}`, prevCh: 'Previous chapter', nextCh: 'Next chapter',
    jumpCh: 'Jump to chapter…', readMode: 'Horizontal / vertical reading', vertical: 'Vertical', horizontal: 'Horizontal', continuous: 'Continuous reading', readingMode: 'Reading mode', nextEp: 'Next episode', source: 'Source', sourceN: n => `Source ${n}`, autoScroll: 'Auto-scroll', slower: 'Slower', faster: 'Faster', views: n => `${n} views`, noImages: 'This chapter has no pages', endOfChapter: 'End of chapter', chRead: 'Read', fullscreen: 'Fullscreen', mainServers: 'Servers', backupServers: 'Backup servers', theSite: 'the site', backAgain: 'Press back again to leave', lockUi: 'Lock controls', unlockUi: 'Unlock', cinemaShort: 'Movies',
    filter: 'Filters', apply: 'Apply', reset: 'Reset', all: 'All',
    f_sort: 'Sort', f_type: 'Type', f_status: 'Status', f_year: 'Year', f_season: 'Season', seasons: 'Seasons', allParts: 'All parts', nParts: n => `${n} parts`, nSeasons: n => `${n} seasons`, f_version: 'Language',
    f_country: 'Country', f_source: 'Source', f_genres: 'Genres',
    added: n => `Added “\u2068${n}\u2069” to My List`, hiddenN: n => `Hid “\u2068${n}\u2069”`, hiddenTitle: 'Hidden items', hiddenHint: 'Long-press any card to hide it from every page. Press ✕ on an item here to show it again.', unhide: 'Show again', noHidden: 'Nothing hidden', shown: 'It will show again',
    hideAnime: 'Hide this anime', hideManga: 'Hide this manga', hideMovie: 'Hide this movie', hideSeries: 'Hide this series', listAdd: 'Add to My List', listRemove: 'Remove from My List', openHidden: n => `Hidden items (${n})`, removed: 'Removed from My List', undo: 'Undo', removedTitle: n => `Removed “\u2068${n}\u2069” from My List`, removedN: n => `\u2068${n}\u2069 removed from My List`, restored: 'Back in My List', restoredN: n => `\u2068${n}\u2069 back in My List`, clearList: 'Clear list', confirmClearList: n => `Clear the whole list (\u2068${n}\u2069)?`, confirmClearListHint: 'The whole list is cleared, whatever the search or kind filter. You can undo right after.', ep: 'EP', epShort: 'Ep', episode: 'Episode', filler: 'Filler', mixed: 'Part filler', hideFiller: 'Hide filler', epRatings: 'Episode ratings', noEpRatings: 'No episode ratings for this title.', titleRatings: 'Ratings', noRatings: 'No ratings for this title.', voteShare: 'Votes by score', seasonShort: 'S', avgShort: 'AVG', tier0: 'Absolute Cinema', tier1: 'Awesome', tier2: 'Great', tier3: 'Good', tier4: 'Average', tier5: 'Bad', tier6: 'Garbage',
    nothing: 'Nothing here', tryElse: 'Try something else.', unreachable: "Couldn't reach the site", retry: 'Retry',
    continueWatching: 'Continue Watching', refreshSite: 'Refresh from site', refresh: 'Refresh', updated: 'Updated', updateTitle: 'Update available', updateText: 'A newer version of the app is out. Update now; your data stays.', updateGo: 'Update now', updateGetting: 'Downloading', updateAllow: 'Allow the app to install updates, then tap Update now again', updateFailed: 'Update failed, downloading in the browser instead',
    feedback: 'Feedback & issues', feedbackHint: 'An idea, or something not working? Write it here and it reaches us directly.', feedbackEmail: 'Your email (optional, for a reply)', feedbackMsg: 'Write your message…', feedbackSend: 'Send', feedbackSending: 'Sending…', feedbackSent: 'Message sent, thank you', feedbackFailed: 'Could not send, try again',
    play: 'Play', moreInfo: 'More Info', details: 'Details', charactersCast: 'Characters & cast', viewAllCast: 'View all', enlargeImage: 'View image fullscreen', loadMoreCast: 'Load more', castSearch: 'Search characters or actors…', loadingCast: 'Loading characters…', noCast: 'Character and cast information is not available for this title.', castUnavailable: 'Character information could not be loaded right now.', japaneseVoice: 'Japanese voice', actor: 'Actor', prev: 'Prev', next: 'Next',
    results: q => `Results for “${q}”`, listEmpty: 'Your list is empty', listHint: 'Press + on any card to save it here and come back to it anytime.',
    resume: e => `Resume Ep ${e}`, inList: 'In My List', sound: 'Sound', homeNovels: 'Trending novels', homeTopNovels: 'Most read novels', homeTopMovies: 'Top rated movies', homeTopSeries: 'Top rated series', trailer: 'Trailer', episodes: 'Episodes', loadingEpisodes: 'Loading remaining episodes…', moreEpisodes: 'Show more episodes', holdOn: 'Hold on a little, this is taking longer than usual…', episodesShown: (n, total) => `Showing ${n} of ${total} episodes`, watchedOf: (n, total) => `Watched \u2068${n}\u2069 of \u2068${total}\u2069`, jump: 'Jump to ep…', moreLike: 'More Like This',
    back: 'Back (Esc)', loadingServers: 'Loading servers…', builtIn: 'Built-in', builtInHint: 'Plays in the built-in player', openBrowser: 'Open in browser', adBlockOn: 'Ad blocker: on', adBlockOff: 'Ad blocker: off', adBlockHint: 'If a server refuses to play with the ad blocker, turn it off for it here', adBlockStopped: 'Ad blocker off for this server', adBlockStarted: 'Ad blocker on for this server', openBrowserTip: "If the in-app player won't load", cast: 'Cast to TV', casting: 'Playing on the TV', plyr: { restart: 'Restart', rewind: 'Back {seektime}s', play: 'Play', pause: 'Pause', fastForward: 'Forward {seektime}s', seek: 'Seek', seekLabel: '{currentTime} of {duration}', played: 'Played', buffered: 'Buffered', currentTime: 'Current time', duration: 'Duration', volume: 'Volume', mute: 'Mute', unmute: 'Unmute', pip: 'Picture in picture', enterFullscreen: 'Fullscreen', exitFullscreen: 'Exit fullscreen', settings: 'Settings', menuBack: 'Back', speed: 'Speed', normal: 'Normal' }, castLooking: 'Sending the video to the TV…', castNoFile: 'No file of this episode can play on a TV', castNoTv: 'No TV found on this network', castBrowser: 'Casting works in Chrome or Edge', castPlayFirst: 'Start the video here first, then cast it', castHost: 'This server can’t be cast from the browser: pick another one', castWifi: 'Connect to the same Wi-Fi as the TV', castFailed: "Couldn't play it on the TV, try another server",
homeHotManga: 'Trending manga', homeLatestManga: 'Latest manga chapters', homeHotNovels: 'Trending novels', homeLatestNovels: 'Latest novel chapters', epFinal: '(final)',
    prevEp: 'Previous', nextEp: 'Next', skipIntro: 'Skip intro', playback: 'Playback', heroTrailerSet: 'Auto-play trailers in the home carousel', cardStyle: 'Card style', cardStyleHint: 'Wide with a scene from the show, or tall with the full poster.', cardWide: 'Wide', cardTall: 'Tall', obHi: 'Welcome to Medflix', obHiSub: "Anime, manga, movies and series in Arabic. Let's set it up your way in two steps.", obGo: "Let's go", obInt: 'What do you follow?', obCards: 'How should cards look?', obDone: 'Start watching', obLater: 'You can change all of this later in Settings.', obSkip: 'Skip', skipIntroSet: 'Skip intro button', interests: 'My interests', interestsHint: 'Pick what you follow: unchecked sections leave the menu, home and search.', interestsMin: 'Keep at least one section', skipIntroHint: "Shows a button to skip an episode's opening while it plays.", chooseServer: 'Choose server', searchingServers: 'Searching servers…', searching: 'Searching…',
    server: 'Server', serverDown: "Didn't work", noneWorked: 'No server worked', noneWorkedHint: 'Try another one above, or open in browser.',
    rateLimited: 'The site asks to slow down', rateLimitedHint: 'Too many requests in a short time. Wait a minute or two, then retry.', noServers: 'No servers for this episode', noServersHint: 'Not found on any source.', noServersEdHint: 'Not found on the source.', verify: 'Verify access', verifyFailed: 'Check not passed', today: 'Today',
    downloads: 'Downloads', download: 'Download episode', dlPreparing: 'Preparing download…', dlStarted: 'Download started', dlFinished: n => `Downloaded “\u2068${n}\u2069”`,
    dlFailed: 'Download failed', dlNoHost: 'No supported download link for this episode (MediaFire)', dlActive: 'Already downloading', dlDone: 'Already downloaded',
    dlCancelled: 'Download cancelled', dlNotifActive: 'Downloading', dlNotifMany: '%d episodes', dlNotifDone: 'Download complete', dlNotifAsk: 'Turn on notifications to see download progress', notify: 'Notify me', notifying: 'Notifying', notifyAdded: n => `You'll be notified of new “\u2068${n}\u2069”`, notifyRemoved: 'Notifications off', notifyStop: 'Stop notifying', notifyAsk: 'Turn on notifications to get new episodes and chapters', notifyTitle: 'Notifications', notifyHint: 'Tap Notify me on any anime, series or manga page to get its new episodes or chapters.', notifyMovies: 'New movies', newEp: n => `New episode: ${n}`, newCh: n => `New chapter: ${n}`, newMovie: 'New movie', newMovies: n => `${n} new movies`, downloadShort: 'Download', playOffline: 'Play downloaded copy', inApp: 'In app', browser: 'Browser', dlNone: 'No download links', openedBrowser: 'Opened in browser', dlOpenList: 'Downloading · open Downloads', del: 'Delete', offline: 'Offline', noDownloads: 'No downloads yet', noDownloadsHint: 'Open any episode or chapter and press the download button.',
    dlQueued: 'Queued', dlPaused: 'Paused', pauseAll: 'Pause all', resumeAll: 'Resume all', dlPausedAll: 'Downloads are paused', confirmDel: n => `Delete “\u2068${n}\u2069”?`, confirmDelAll: n => `Delete all ${n} downloads of this show?`, confirmDelHint: 'The downloaded files are removed from this device. This can’t be undone.', showPause: 'Pause', showResume: 'Resume', dlQueuedN: n => `${n} added to downloads`, pagesOf: (r, n) => `${r} / ${n} pages`, pagesN: n => `${n} pages`,
    epCount: n => `${n} episodes`, chCount: n => `${n} chapters`, dlActiveN: n => `${n} downloading`, deleteAll: 'Delete all', kindAnime: 'Anime',
    markRead: 'Mark as read', markUnread: 'Mark as unread', markPrevRead: 'Mark earlier chapters as read', markWatched: 'Mark as watched', markUnwatched: 'Mark as unwatched', delDownload: 'Delete download',
    select: 'Select', autoDl: 'Auto-download new episodes', autoDlHint: 'Turn on Auto-download in the ⋮ menu of any anime or manga page to download its new episodes or chapters as they come out.', autoDlShort: 'Auto-download', autoDlAdded: n => `New releases of “\u2068${n}\u2069” will download automatically`, autoDlRemoved: 'Auto-download off', downloadAll: 'Download all', downloadAllAsk: n => `Download everything not saved yet (${n})?`, downloadAskN: (n, s) => `Download ${n} episodes?` + (s ? ` ${s} already saved or downloading will be skipped.` : ''), actions: 'Actions', delDownloads: 'Delete downloads', confirmDelN: n => `Delete ${n} downloads?`,
    selectedN: n => `${n} selected`, selectAll: 'Select all', selectAllN: n => `Select all (${n})`,
    schedSearch: 'Find a show in the schedule…', schedNone: 'Not on this week’s schedule', schedNoneHint: 'Try its English or Japanese name.',
    // the site's own section titles
    'الأكثر مشاهدة': 'Most watched anime episodes', 'أحدث الحلقات': 'Latest anime episodes', 'أحدث الأفلام': 'Latest anime movies', 'تابع المشاهدة': 'Continue Watching',
    'أكثر الأنميات مشاهدة': 'Most watched anime', 'أكثر الأفلام مشاهدة': 'Most watched anime movies', 'أشهر أنميات الموسم': 'Top anime this season',
    genreRow: g => `\u2068${g}\u2069 anime`, becauseWatched: n => `Because you watched \u2068${n}\u2069`,
  },
};
let lang = 'en';
// t('key') or t('key', args…); unknown keys (e.g. untranslated site text) come back as-is
if (api.web) { Object.assign(STR.ar,WebDownloads.strings.ar); Object.assign(STR.en,WebDownloads.strings.en); }
const t = (k, ...a) => { const v = STR[lang][k] ?? k; return typeof v === 'function' ? v(...a) : v; };
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
  document.querySelectorAll('[data-tp]').forEach(el => el.placeholder = t(el.dataset.tp));
  document.querySelectorAll('[data-ta]').forEach(el => el.ariaLabel = el.title = t(el.dataset.ta)); // icon-only buttons: the name for screen readers, a tooltip on hover
  renderNav();
  document.querySelectorAll('.lang [data-l]').forEach(b => {
    const selected = b.dataset.l === lang;
    b.classList.toggle('on', selected); b.setAttribute('aria-pressed', String(selected));
  });
}
function setLanguage(next) {
  if (!['ar', 'en'].includes(next) || next === lang) return;
  lang = store.prefs.lang = next; persist('prefs');
  applyLang(); route();
  if (settingsModal()) settingsView(settingsModal()); // the modal, drawn again in it
}
document.addEventListener('click', e => { // the drawer and settings use the same saved preference as the native selector
  const next = e.target.closest('.lang [data-l]')?.dataset.l;
  if (next) setLanguage(next);
});

// ---------- navigation ----------
// Desktop: every section in the top bar. Phones: a dock with up to DOCK_MAX of them (chosen in settings), and ☰ in the top bar
// opens a drawer with everything.
const NAV = [
  { id: 'home', href: '#/' },
  { id: 'anime', href: '#/anime' },
  { id: 'cinema', href: '#/cinema' },
  { id: 'manga', href: '#/manga' },
  ...(api.web ? [{ id: 'novels', href: '#/novels' }] : []),
  { id: 'myList', href: '#/list' },
  ...(api.web ? [] : [{ id: 'downloads', href: '#/downloads' }]),
];
// the sections the user follows (settings, all by default): the others leave the nav, home and search. prefs.off: those turned off
const INTERESTS = ['anime', 'cinema', 'manga', ...(api.web ? ['novels'] : [])];
const wants = id => !store.prefs.off?.includes(id);
const navShown = () => NAV.filter(n => wants(n.id));
const DOCK_MAX = 5, DOCK_DEFAULT = ['home', 'anime', 'manga', 'novels', 'cinema']; // full by default, as the android app's (Store.dock)
const dockLabel = id => t(id === 'cinema' ? 'cinemaShort' : id); // a fifth of the screen
const navSvg = id => ICON[id === 'anime' ? 'series' : id === 'novels' ? 'novel' : id]; // nav icons share the section ids
const navItem = id => NAV.find(n => n.id === id);
// series and movies were one section each before Anime held both
const dockIds = () => [...new Set((store.prefs.dock?.length ? store.prefs.dock : DOCK_DEFAULT).map(id => id === 'series' || id === 'movies' ? 'anime' : id))].filter(id => navItem(id) && wants(id));
// desktop hover sub-sections under the main nav tabs (Apple TV / macOS tactile popover with icons + separators)
function navSub(id) {
  if (id === 'anime') return [[
    [t('أحدث الحلقات'), '#/section/' + encodeURIComponent('أحدث الحلقات'), 'timer'],
    [t('أكثر الأنميات مشاهدة'), '#/section/' + encodeURIComponent('أكثر الأنميات مشاهدة'), 'star'],
    [t('أشهر أنميات الموسم'), '#/section/' + encodeURIComponent('أشهر أنميات الموسم'), 'schedule'],
    null,
    [t('series'), '#/browse/1', 'series'],
    [t('movies'), '#/movies/1', 'movies'],
    [t('schedule'), '#/schedule', 'schedule'],
    [t('filter'), '#/filter/1', 'filter'],
  ]];
  if (id === 'cinema' && typeof ECATS !== 'undefined') {
    const pick = (ids, ico) => ids.map(k => eCat(k)).filter(Boolean).map(c => [eCatName(c), '#/cinema/browse/' + c[0], ico]);
    return [
      pick(['all', 'english', 'arabic', 'netflix', 'asian', 'cartoon'], 'movies'),
      pick(['series', 'english-series', 'arabic-series', 'netflix-series', 'asian-series', 'turkish-series'], 'cinema'),
    ];
  }
  if (id === 'manga') return [[
    [t('homeHotManga'), '#/manga/browse/1?is_hot=true', 'star'],
    [t('mPopular'), '#/manga/browse/1?order_by=-views_count', 'eye'],
    [t('browseAll'), '#/manga/browse/1', 'manga'],
    null,
    ...(typeof MTYPES !== 'undefined' ? MTYPES.map(o => [mLabel(MTYPES, o[0]), '#/manga/browse/1?type=' + o[0], 'index']) : []),
  ]];
  if (id === 'novels') return [[
    [t('homeNovels'), '#/novels/browse?sort=trending', 'star'],
    [t('homeTopNovels'), '#/novels/browse?sort=views', 'eye'],
    [t('browseAll'), '#/novels/browse', 'novel'],
    null,
    ...(typeof NV_GENRES !== 'undefined' ? NV_GENRES.slice(0, 4).map(([g]) => [nvGenre(g), '#/novels/browse?genre=' + g, 'bookmark']) : []),
  ]];
  return null;
}
function renderNav() {
  const dock = dockIds();
  $('#links').innerHTML = navShown().map(n => {
    const inDock = dock.includes(n.id), sub = navSub(n.id);
    const label = n.id === 'cinema' ? `<span class="long">${t(n.id)}</span><span class="short">${dockLabel(n.id)}</span>` : `<span>${t(n.id)}</span>`;
    const itemHtml = x => !x ? '<div class="nav-sep"></div>' : `<a href="${x[1]}">${x[2] && ICON[x[2]] ? ICON[x[2]] : ''}<span>${esc(x[0])}</span>${CHECK}</a>`;
    const menu = sub ? `<div class="nav-drop${sub.length > 1 ? ' cols' : ''}">${sub.map(col => `<div class="nav-col">${col.map(itemHtml).join('')}</div>`).join('')}</div>` : '';
    return `<div class="nav-item${inDock ? ' dock' : ''}" style="--o:${dock.indexOf(n.id)}"><a href="${n.href}" class="${inDock ? 'dock' : ''}">${navSvg(n.id)}${label}${sub ? CHEVRON : ''}</a>${menu}</div>`;
  }).join('');
  $('#links').querySelectorAll('.nav-drop a').forEach(a => a.onclick = () => a.blur());
  $('#drawer').innerHTML = `<div class="dr-head"><a href="#/" class="logo">${ICON.logo}<span class="logo-word" aria-hidden="true">edFlix</span></a><button class="icon-btn" id="drClose" data-ta="close" aria-label="${t('close')}">${ICON.x}</button></div>
    <nav class="dr-links">${navShown().map(n => `<a href="${n.href}">${navSvg(n.id)}<span>${t(n.id)}</span></a>`).join('')}</nav>
    <div class="dr-sep"></div>
    <nav class="dr-links"><a href="#/settings">${ICON.settings}<span>${t('settings')}</span></a><button type="button" id="drFeedback">${ICON.info}<span>${t('feedback')}</span></button></nav>
    <div class="dr-language"><span class="dr-language-label">${ICON.textAa}${t('language')}</span>
      <div class="lang dr-lang" role="group" aria-label="${t('interfaceLang')}">
        <button type="button" data-l="ar" lang="ar" aria-pressed="${lang === 'ar'}" class="${lang === 'ar' ? 'on' : ''}"><span>العربية</span><i class="language-check">${ICON.check}</i></button>
        <button type="button" data-l="en" lang="en" aria-pressed="${lang === 'en'}" class="${lang === 'en' ? 'on' : ''}"><span>English</span><i class="language-check">${ICON.check}</i></button>
      </div></div>`;
  markActive();
}
function markActive() {
  let a = (location.hash.split('/')[1] || '').split('?')[0];
  if (['browse', 'movies', 'section', 'schedule', 'filter'].includes(a)) a = 'anime'; // pages inside the Anime section (its dropdown)
  document.querySelectorAll('.links > .nav-item > a, .dr-links a').forEach(l => l.classList.toggle('active', l.getAttribute('href').split('/')[1] === a));
  document.querySelectorAll('.nav-drop a').forEach(l => l.classList.toggle('active', l.getAttribute('href') === location.hash));
}
const closeDrawer = () => document.body.classList.contains('drawer-open') && (document.body.classList.remove('drawer-open'), true);
document.addEventListener('click', e => {
  if (e.target.closest('#dockMore')) document.body.classList.add('drawer-open');
  else if (e.target.closest('#drClose, #drawer-bg')) closeDrawer();
  else if (e.target.closest('#drFeedback')) { closeDrawer(); feedbackSheet(); }
});
// while the drawer or a sheet is open, a drag anywhere but its own list doesn't scroll the page behind
// (Android ignores overflow: hidden for touch scrolling)
document.addEventListener('touchmove', e => {
  if (document.body.classList.contains('drawer-open') ? !e.target.closest('#drawer') : $('.sheet-wrap') && !e.target.closest('.sheet-list, .sheet .genres, .sheet .eg-scroll')) e.preventDefault();
}, { passive: false });
// phones: a sideways swipe drags the drawer open (from the half of the screen on its side) or closed; it follows the finger
{
  let x0 = null, y0, dx, open0;
  const dr = $('#drawer'), bg = $('#drawer-bg'), dir = () => (document.dir === 'rtl' ? -1 : 1); // 1: drawer on the left
  addEventListener('touchstart', e => {
    if (e.touches.length > 1) return; // a second finger: the drag in progress carries on (dropping it here left the drawer stuck halfway)
    x0 = null;
    const x = e.touches[0].clientX, open = document.body.classList.contains('drawer-open');
    const nearSide = dir() > 0 ? x < innerWidth * .4 : x > innerWidth * .6;
    if (innerWidth > 760 || !(open || nearSide) || $('.player, .reader, .sheet-wrap, .dd.open, body.searching')
      || e.target.closest('.track, .fchips, .hero, input')) return; // those swipe sideways themselves
    x0 = x; y0 = e.touches[0].clientY; dx = null; open0 = open;
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (x0 === null) return;
    const d = (e.touches[0].clientX - x0) * dir(), dy = Math.abs(e.touches[0].clientY - y0); // d > 0: toward open
    if (dx === null) { // decide once: sideways drags the drawer, anything else is a scroll
      if (Math.abs(d) < 10 && dy < 10) return;
      if (dy > Math.abs(d) || (!open0 && d < 0)) return void (x0 = null);
    }
    dx = d;
    const w = dr.offsetWidth, off = Math.min(0, Math.max(-w, (open0 ? 0 : -w) + d)); // 0 = fully open
    dr.style.transition = bg.style.transition = 'none';
    dr.style.transform = `translateX(${off * dir()}px)`;
    bg.style.opacity = 1 + off / w;
  }, { passive: true });
  // touchcancel: the system took the touch over mid-drag (Android's edge back gesture, which may have closed the drawer
  // already); without this it stayed where the finger left it. It just goes back to its open/closed state
  const settle = e => {
    if (x0 === null || dx === null) return void (x0 = null);
    x0 = null;
    dr.removeAttribute('style'); bg.removeAttribute('style'); // the CSS transition finishes the slide from where the finger left it
    if (e.type === 'touchend') document.body.classList.toggle('drawer-open', open0 ? dx > -60 : dx > 60);
  };
  addEventListener('touchend', settle);
  addEventListener('touchcancel', settle);
}

// phones: the MEDFLIX folder (see DownloaderPlugin) — its path, and a button to grant access until it's on
let storageWas = null;
// checks access; the moment it's granted, either restores what an earlier install left in the folder or fills it
async function checkStorage() {
  const s = await api.storage?.().catch(() => null);
  if (!s) return null;
  const was = storageWas;
  storageWas = s.granted;
  // just granted, or granted outside the app before it ever filled the folder
  if (s.granted && (was === false || (was === null && !s.hasData))) {
    if (s.hasData) { location.reload(); return s; } // data from before a reinstall: load it rather than overwrite it
    for (const k of Object.keys(store)) api.set(k, store[k]); // first time: copy everything over now
    toast(t('storageReady'));
  }
  return s;
}
async function drawStorage() {
  const s = await checkStorage(), box = $('#stor');
  if (!s || !box) return;
  box.innerHTML = `<div class="set-row ${s.granted ? 'on' : ''}">${ICON.folder}<span><b dir="ltr">${esc(s.path)}</b><small>${s.granted ? t('storageOn') : t('storageOff')}</small></span>
    ${s.granted ? '' : `<button class="btn red small" id="storGo">${t('storageAllow')}</button>`}</div>`;
  if ($('#storGo')) $('#storGo').onclick = () => api.requestStorage();
}
// coming back from Android's permission page, whichever screen asked
document.addEventListener('visibilitychange', () => !document.hidden && ($('#stor') ? drawStorage() : checkStorage()));
// Android takes the permission away on uninstall, so a fresh install has nothing until it's granted again:
// ask right away (once per install) instead of leaving it to be found in Settings
// the first launch: a black full-screen welcome (like a browser's first run) that asks the interests and the card shape, once.
// resolves when it's done, so the storage and update sheets wait their turn behind it
function onboard() {
  const w = document.createElement('div'), off = new Set(store.prefs.off || []);
  let step = 0, shape = cardShape(), shown = -1; // shown: the step last drawn, so a pick redraws it without fading again
  w.className = 'ob'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
  document.body.append(w);
  const draw = () => {
    const body = [
      `<i class="ob-logo">${ICON.logo}</i><h1>${t('obHi')}</h1><p>${t('obHiSub')}</p>
        <div class="lang set-lang ob-lang" role="group" aria-label="${t('interfaceLang')}">${['ar', 'en'].map(l => `<button type="button" data-ol="${l}" lang="${l}" class="${lang === l ? 'on' : ''}" aria-pressed="${lang === l}">${l === 'ar' ? 'العربية' : 'English'}</button>`).join('')}</div>`,
      `<h1>${t('obInt')}</h1><p>${t('interestsHint')}</p>
        <div class="ob-picks">${INTERESTS.map(id => `<button type="button" class="ob-pick ${off.has(id) ? '' : 'on'}" data-oi="${id}" aria-pressed="${!off.has(id)}"><i>${navSvg(id)}</i><b>${t(id)}</b><span class="ob-tick">${ICON.check}</span></button>`).join('')}</div>`,
      // each choice drawn as a small row of its cards
      `<h1>${t('obCards')}</h1><p>${t('cardStyleHint')}</p>
        <div class="ob-picks ob-shapes">${['wide', 'tall'].map(k => `<button type="button" class="ob-pick ${shape === k ? 'on' : ''}" data-oc="${k}" aria-pressed="${shape === k}"><span class="ob-mock ${k}">${'<i></i>'.repeat(k === 'wide' ? 3 : 4)}</span><b>${t(k === 'wide' ? 'cardWide' : 'cardTall')}</b><span class="ob-tick">${ICON.check}</span></button>`).join('')}</div>`,
    ][step];
    w.innerHTML = `<button type="button" class="ob-skip" data-ob="skip">${t('obSkip')}</button><div class="ob-step${shown === step ? '' : ' enter'}" dir="${document.dir}">${body}</div>
      <div class="ob-foot"><div class="ob-dots">${[0, 1, 2].map(i => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>
        <small class="${step === 2 ? '' : 'off'}">${t('obLater')}</small>
        <div class="ob-btns">${step ? `<button type="button" class="btn ghost" data-ob="back">${t('prev')}</button>` : ''}<button type="button" class="btn red" data-ob="next">${t(step === 0 ? 'obGo' : step === 2 ? 'obDone' : 'next')}</button></div></div>`;
    shown = step;
    w.querySelector('[data-ob="next"]').focus({ preventScroll: true });
  };
  // the splash first: the logo presented, then the questions. a tap cuts it short
  let splashT = 0;
  const unsplash = () => { clearTimeout(splashT); splashT = -1; draw(); };
  w.innerHTML = `<div class="ob-splash" dir="ltr"><i class="ob-splash-logo">${ICON.logo}</i>
    <b class="ob-word">${[...'MEDFLIX'].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</b></div>`;
  splashT = setTimeout(() => { w.querySelector('.ob-splash')?.classList.add('out'); splashT = setTimeout(unsplash, 450); }, 2600);
  return new Promise(done => w.onclick = e => {
    if (splashT !== -1) return unsplash();
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.ol) { setLanguage(b.dataset.ol); return draw(); }
    if (b.dataset.oi) {
      const id = b.dataset.oi;
      if (!off.has(id) && off.size === INTERESTS.length - 1) return toast(t('interestsMin'), true);
      off.has(id) ? off.delete(id) : off.add(id);
      return draw();
    }
    if (b.dataset.oc) { shape = b.dataset.oc; return draw(); }
    if (b.dataset.ob === 'back') { step--; return draw(); }
    const skip = b.dataset.ob === 'skip';
    if (!skip && b.dataset.ob !== 'next') return;
    if (!skip && step < 2) { step++; return draw(); }
    Object.assign(store.prefs, skip ? { onboarded: 1 } : { off: [...off], cards: shape, onboarded: 1 }); persist('prefs'); // skip: the defaults (or a language picked first) stand, and it never comes back
    applyCards(); renderNav(); route(true); // the home behind it, in the sections and shape just picked
    w.classList.add('out');
    setTimeout(() => { w.remove(); done(); }, 400);
  });
}
function storageSheet() {
  const w = document.createElement('div');
  w.className = 'sheet-wrap';
  w.innerHTML = `<div class="sheet"><div class="sheet-head"><b>${t('storage')}</b><button class="sheet-x" type="button" aria-label="${t('close')}">${ICON.x}</button></div>
    <p class="sheet-text">${t('storageAsk')}</p>
    <div class="sheet-foot"><button class="btn ghost" type="button" data-a="later">${t('later')}</button><button class="btn red" type="button" data-a="allow">${ICON.folder} ${t('storageAllow')}</button></div></div>`;
  document.body.append(w);
  requestAnimationFrame(() => w.classList.add('open'));
  w.onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'allow') api.requestStorage();
    if (a || e.target === w || e.target.closest('.sheet-x')) { store.prefs.storageAsked = 1; persist('prefs'); closeSheet(); }
  };
}
// a show's episode ratings (Ratings.graph), a grid to open: the sites are asked only then
function ratingsSheet(names, id, anime, manga) {
  const w = document.createElement('div');
  w.className = 'sheet-wrap';
  w.innerHTML = `<div class="sheet eg-sheet"><div class="sheet-head"><b>${t(manga ? 'titleRatings' : 'epRatings')}</b><button class="sheet-x" type="button" aria-label="${t('close')}">${ICON.x}</button></div><div class="eg-body"></div></div>`;
  document.body.append(w);
  requestAnimationFrame(() => w.classList.add('open'));
  w.onclick = e => { if (e.target === w || e.target.closest('.sheet-x')) closeSheet(); };
  Ratings.graph(w.querySelector('.eg-body'), names, id, anime, manga);
}
// phones: a newer APK on GitHub (api.checkUpdate) — the system browser downloads it, tapping it installs over this one
function updateSheet(u) {
  const w = document.createElement('div');
  w.className = 'sheet-wrap';
  w.innerHTML = `<div class="sheet"><div class="sheet-head"><b>${t('updateTitle')}</b><button class="sheet-x" type="button" aria-label="${t('close')}">${ICON.x}</button></div>
    <p class="sheet-text">${t('updateText')} <span dir="ltr">(${esc(u.tag)})</span></p>
    <div class="sheet-foot"><button class="btn ghost" type="button" data-a="later">${t('later')}</button><button class="btn red" type="button" data-a="go">${t('updateGo')}</button></div></div>`;
  document.body.append(w);
  requestAnimationFrame(() => w.classList.add('open'));
  w.onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a, go = w.querySelector('[data-a="go"]');
    if (a === 'go' && !go.disabled) {
      go.disabled = true;
      api.installUpdate(u.url, pct => { go.textContent = t('updateGetting') + (pct >= 0 ? ` ${pct}%` : '…'); })
        .then(closeSheet, err => {
          go.disabled = false; go.textContent = t('updateGo');
          if (/allow installs/.test(err.message)) return toast(t('updateAllow')); // Android's settings page opened for it
          toast(t('updateFailed'), true); api.openExternal(u.url); // the browser downloads it instead
        });
    }
    if (a !== 'go' && (a || e.target === w || e.target.closest('.sheet-x'))) closeSheet(); // closing mid-download: Android's installer still opens
  };
}

// the drawer's feedback / bug report form, emailed on by web3forms (api.feedback)
function feedbackSheet() {
  const w = document.createElement('div');
  w.className = 'sheet-wrap';
  w.innerHTML = `<form class="sheet"><div class="sheet-head"><b>${t('feedback')}</b><button class="sheet-x" type="button" aria-label="${t('close')}">${ICON.x}</button></div>
    <p class="sheet-text">${t('feedbackHint')}</p>
    <input class="fb-in" name="email" type="email" autocomplete="email" dir="auto" placeholder="${t('feedbackEmail')}" aria-label="${t('feedbackEmail')}">
    <textarea class="fb-in" name="message" rows="5" required maxlength="5000" dir="auto" placeholder="${t('feedbackMsg')}" aria-label="${t('feedbackMsg')}"></textarea>
    <div class="sheet-foot"><button class="btn ghost" type="button" data-a="no">${t('cancel')}</button><button class="btn red" type="submit">${t('feedbackSend')}</button></div></form>`;
  document.body.append(w);
  requestAnimationFrame(() => w.classList.add('open'));
  const f = w.querySelector('form'), go = f.querySelector('[type=submit]');
  w.onclick = e => (e.target === w || e.target.closest('.sheet-x, [data-a]')) && closeSheet();
  f.onsubmit = async e => {
    e.preventDefault();
    go.disabled = true; go.textContent = t('feedbackSending');
    try { await api.feedback(Object.fromEntries(new FormData(f))); closeSheet(); toast(t('feedbackSent')); }
    catch { toast(t('feedbackFailed'), true); go.disabled = false; go.textContent = t('feedbackSend'); } // kept open: the text isn't lost
  };
}

// "are you sure?" for deletions: resolves true on the red button, false on Cancel / outside tap (Android back just closes)
function confirmSheet(title, text, okLabel) {
  return new Promise(done => {
    const w = document.createElement('div');
    w.className = 'sheet-wrap';
    w.innerHTML = `<div class="sheet" role="alertdialog" aria-label="${esc(title)}"><div class="sheet-head"><b dir="auto">${esc(title)}</b></div>
      <p class="sheet-text">${text}</p>
      <div class="sheet-foot"><button class="btn ghost" type="button" data-a="no">${t('cancel')}</button><button class="btn red" type="button" data-a="yes">${ICON.trash} ${okLabel}</button></div></div>`;
    document.body.append(w);
    requestAnimationFrame(() => w.classList.add('open'));
    w.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a || e.target === w) { closeSheet(); done(a === 'yes'); }
    };
  });
}

let setTab = ''; // the settings tab shown on wide screens (its side menu): kept when the view is drawn again (language, dock)
// root: the page (#/settings: phones, through the drawer) or the desktop's modal (the top bar's gear, openSettings)
function settingsView(root = view) {
  const modal = root !== view;
  const dock = dockIds();
  const btn = (act, id, label, txt, off) => `<button class="icon-btn" data-act="${act}" data-id="${id}" title="${label}" aria-label="${label}" ${off ? 'disabled' : ''}>${txt}</button>`;
  const line = (n, i) => `<div class="set-row ${i >= 0 ? 'on' : ''}"><i class="set-tile">${navSvg(n.id)}</i><span>${t(n.id)}</span>${i >= 0
    ? `<div class="set-acts">${btn('up', n.id, t('moveUp'), ICON.caretUp, i === 0) + btn('down', n.id, t('moveDown'), ICON.caretDown, i === dock.length - 1) + btn('del', n.id, t('removeDock'), ICON.minus)}</div>`
    : btn('add', n.id, t('addDock'), ICON.plus).replace('class="icon-btn"', `class="icon-btn${dock.length >= DOCK_MAX ? ' full' : ''}"`)}</div>`; // full: still tappable, says why
  const head = (title, hint) => `<h2>${title}</h2>${hint ? `<p class="hint">${hint}</p>` : ''}`;
  const hidden = Object.keys(store.hidden).length;
  // the sections after the dock's: phones stack them; wider screens list them in a side menu too, each a bordered card with
  // its hint at the top (style.css). One list, so both read the same sections
  const secs = [
    api.storage && { id: 'stor', icon: ICON.folder, title: t('storage'), hint: t('storageHint'), body: '<div class="set-stor" id="stor"></div>' },
    { id: 'play', icon: ICON.play, title: t('playback'), hint: t('skipIntroHint'),
      body: `<div class="set-list"><label class="set-row"><i class="set-tile">${ICON.skipForward}</i><span>${t('skipIntroSet')}</span><input type="checkbox" id="intro-on" ${store.prefs.skipIntro === false ? '' : 'checked'}></label><label class="set-row"><i class="set-tile">${ICON.play}</i><span>${t('heroTrailerSet')}</span><input type="checkbox" id="trailer-on" ${store.prefs.heroTrailer === false ? '' : 'checked'}></label></div>` },
    { id: 'cards', icon: ICON.vert, title: t('cardStyle'), hint: t('cardStyleHint'), // the language's segmented control (style.css .lang), without its data-l
      body: `<div class="set-lang-row"><span>${t('cardStyle')}</span><div class="lang set-lang" role="group" aria-label="${t('cardStyle')}">${['wide', 'tall'].map(k => `<button type="button" data-cards="${k}" aria-pressed="${cardShape() === k}" class="${cardShape() === k ? 'on' : ''}">${t(k === 'wide' ? 'cardWide' : 'cardTall')}</button>`).join('')}</div></div>` },
    { id: 'int', icon: ICON.check, title: t('interests'), hint: t('interestsHint'), body: `<div class="set-list">${INTERESTS.map(id =>
      `<label class="set-row"><i class="set-tile">${navSvg(id)}</i><span>${t(id)}</span><input type="checkbox" data-int="${id}" ${wants(id) ? 'checked' : ''}></label>`).join('')}</div>` },
    { id: 'hidden', icon: ICON.eyeSlash, title: t('hiddenTitle'), hint: t('hiddenHint'),
      // the modal shows them in its tab (their ✕ brings one back); the page links to #/hidden
      body: modal ? `<div class="set-hidden">${hiddenGrid('h3')}</div>`
        : `<div class="set-list"><a class="set-row set-link" href="#/hidden"><i class="set-tile">${ICON.eyeSlash}</i><span>${t('openHidden', hidden)}</span>${ICON.caretRight}</a></div>` },
    api.web && { id: 'data', icon: ICON.folder, title: t('dataTitle'), hint: t('dataHint'), body: `<div class="set-list">
      <button class="set-row set-link" id="bk"><i class="set-tile">${ICON.download}</i><span>${t('backup')}</span></button>
      <label class="set-row set-link"><i class="set-tile">${ICON.folder}</i><span>${t('restore')}</span><input type="file" id="rs" accept=".json,application/json" hidden></label>
      <button class="set-row set-link" id="sy"><i class="set-tile">${ICON.refresh}</i><span>${t('syncBtn')}</span></button>
      <button class="set-row set-link" id="cc"><i class="set-tile">${ICON.trash}</i><span>${t('clearCache')}</span></button></div>` },
    api.web && { id: 'app', icon: ICON.download, title: t('getApp'), hint: t('getAppHint'),
      body: `<div class="set-list"><a class="set-row set-link" href="https://github.com/Medamine-Bahassou/Medflix/releases/latest" target="_blank" rel="noopener"><i class="set-tile">${ICON.download}</i><span>${t('getAppBtn')}</span>${ICON.external}</a></div>` },
    !modal && { id: 'lang', icon: ICON.textAa, title: t('language'), // the modal leaves it to the top bar's switch, beside the gear that opens it; the label shows only in the desktop card
      body: `<div class="set-lang-row"><span>${t('interfaceLang')}</span><div class="lang set-lang" role="group" aria-label="${t('interfaceLang')}"><button type="button" data-l="ar" lang="ar" aria-pressed="${lang === 'ar'}" class="${lang === 'ar' ? 'on' : ''}">العربية</button><button type="button" data-l="en" lang="en" aria-pressed="${lang === 'en'}" class="${lang === 'en' ? 'on' : ''}">English</button></div></div>` },
  ].filter(Boolean);
  if (!secs.some(s => s.id === setTab)) setTab = secs[0].id;
  root.innerHTML = `<div class="page settings"><h1>${t('settings')}${modal ? `<button class="icon-btn set-x" title="${t('close')}" aria-label="${t('close')}">${ICON.x}</button>` : ''}</h1><div class="set-wrap">
    <nav class="set-nav">${secs.map(s => `<button class="${s.id === setTab ? 'on' : ''}" data-sec="${s.id}">${s.icon}<span>${s.title}</span></button>`).join('')}</nav>
    <div class="set-grid">
    <section class="set-card set-dock">${head(t('dockTitle'), t('dockHint'))}
      <div class="dock-preview">${dock.map((id, i) => `<span class="${i ? '' : 'on'}">${navSvg(id)}<small>${dockLabel(id)}</small></span>`).join('')}</div>
      <h3>${t('inDock')} <small>${dock.length}/${DOCK_MAX}</small></h3>
      <div class="set-list">${dock.map((id, i) => line(navItem(id), i)).join('')}</div>
      <h3>${t('available')}</h3>
      <div class="set-list">${navShown().filter(n => !dock.includes(n.id)).map(n => line(n, -1)).join('')}</div>
    </section>
    <div class="set-side">
    ${secs.map(s => `<section class="set-card ${s.id === setTab ? 'on' : ''}" data-sec="${s.id}"><h2>${s.title}</h2><div class="set-box">${s.hint ? `<p class="hint">${s.hint}</p>` : ''}${s.body}</div></section>`).join('')}
    ${window.BUILD ? `<p class="set-build" dir="ltr">Build ${esc(BUILD)}</p>` : ''}</div></div></div></div>`;
  if (api.storage) drawStorage();
  $('#intro-on').onchange = e => { store.prefs.skipIntro = e.target.checked; persist('prefs'); };
  $('#trailer-on').onchange = e => { store.prefs.heroTrailer = e.target.checked; persist('prefs'); };
  root.querySelectorAll('[data-cards]').forEach(b => b.onclick = () => {
    if (b.dataset.cards === cardShape()) return;
    store.prefs.cards = b.dataset.cards; persist('prefs'); applyCards();
    root.querySelectorAll('[data-cards]').forEach(o => { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', String(o === b)); });
    if (modal) route(true); // the page behind the modal: its cards drawn again in the new shape (and picture)
  });
  root.querySelectorAll('[data-int]').forEach(b => b.onchange = () => {
    const off = INTERESTS.filter(id => !root.querySelector(`[data-int="${id}"]`).checked);
    if (off.length === INTERESTS.length) { b.checked = true; return toast(t('interestsMin'), true); }
    store.prefs.off = off; persist('prefs');
    renderNav(); settingsView(root);
    if (modal) route(); // the page behind the modal, without the sections turned off
  });
  if (api.web) webData();
  root.querySelector('.settings').onclick = e => {
    if (e.target.closest('.set-x')) return closeSettings();
    const sec = e.target.closest('.set-nav button');
    if (sec) { // wide screens: a tab per section, the menu's button shows only its own (style.css); phones list them all
      setTab = sec.dataset.sec;
      root.querySelectorAll('.set-nav button, .set-side > .set-card').forEach(el => el.classList.toggle('on', el.dataset.sec === setTab));
      return root.querySelector('.set-grid').scrollTo?.(0, 0);
    }
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const d = [...dock], i = d.indexOf(b.dataset.id);
    if (b.dataset.act === 'add') { if (d.length >= DOCK_MAX) return toast(t('dockFull'), true); d.push(b.dataset.id); }
    if (b.dataset.act === 'del') { if (d.length <= 1) return toast(t('dockMin'), true); d.splice(i, 1); }
    if (b.dataset.act === 'up') [d[i - 1], d[i]] = [d[i], d[i - 1]];
    if (b.dataset.act === 'down') [d[i + 1], d[i]] = [d[i], d[i + 1]];
    store.prefs.dock = d; persist('prefs');
    renderNav(); settingsView(root);
  };
}
// desktop: settings over the page it was opened from, not instead of it. Closed by ✕, Esc (back()), a click outside, or
// leaving for another page (hidden items' link). The desktop app's player is a native view over the page: hidden meanwhile
const settingsModal = () => $('.set-modal');
function openSettings() {
  if (settingsModal()) return;
  const wrap = document.createElement('div');
  wrap.className = 'set-modal-wrap';
  wrap.innerHTML = `<div class="set-modal" role="dialog" aria-modal="true" aria-label="${t('settings')}"></div>`;
  wrap.onclick = e => { if (e.target === wrap) closeSettings(); }; // braces: an onclick returning false would cancel every click inside (its links)
  document.body.append(wrap);
  document.body.classList.add('modal-open');
  api.playerVisible(false);
  settingsView(settingsModal());
  wrap.querySelector('.set-x').focus();
}
function closeSettings() {
  const wrap = $('.set-modal-wrap');
  if (!wrap) return false;
  wrap.remove();
  document.body.classList.remove('modal-open');
  if ($('.player')) api.playerVisible(true);
  return true;
}
addEventListener('hashchange', closeSettings);
if (api.web) Object.assign($('.nav-sync'), { hidden: false, onclick: () => syncSheet() }); // the website only: the apps keep their data in the phone's folder or a file
if (api.playerVideo) Object.assign($('.nav-party'), { hidden: false, onclick: () => syncSheet(null, true) }); // from any page: a friend joins with the host's code or qr, then follows it to the episode
$('.nav-gear').addEventListener('click', e => { // the gear shows on wide screens only (style.css)
  if (location.hash === '#/settings') return; // already the page
  e.preventDefault();
  openSettings();
});

// the website keeps everything in the browser (web.js): a copy of it as a file, put back from one; and the saved pages cleared
const BACKUP = ['list', 'history', 'seen', 'prefs', 'manga', 'mangaSeen', 'hidden', 'novels', 'novelSeen', 'novelMarks']; // payloads and download indexes stay local; streams are only a cache
function webData() {
  $('#bk').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ medflix: 1, at: Date.now(), data: Object.fromEntries(BACKUP.map(k => [k, store[k]])) })], { type: 'application/json' }));
    a.download = `medflix-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $('#rs').onchange = async e => {
    try {
      const b = JSON.parse(await e.target.files[0].text());
      if (b?.medflix !== 1 || !b.data || typeof b.data !== 'object') throw new Error('not a backup');
      const keys = BACKUP.filter(k => b.data[k] && typeof b.data[k] === 'object' && !Array.isArray(b.data[k])); // a file from anywhere: only our keys, only objects
      if (!keys.length) throw new Error('not a backup');
      await Promise.all(keys.map(k => (store[k] = b.data[k], persist(k))));
      toast(t('restored'));
      setTimeout(() => location.reload(), 900); // everything drawn from it again (the dock, the language, the lists)
    } catch { e.target.value = ''; toast(t('restoreBad'), true); }
  };
  $('#cc').onclick = () => Promise.all(['pages', 'lookups'].map(k => api.set(k, {}))).then(() => location.reload());
  $('#sy').onclick = () => syncSheet();
}

// device to device sync with no account: a short code names a room on public webtorrent trackers (keyless, several since
// they come and go), which only pass the webrtc handshake on, sealed with a key from the code; the data then goes peer to peer
const SYNC_TRACKERS = ['wss://tracker.openwebtorrent.com', 'wss://tracker.webtorrent.dev', 'wss://tracker.files.fm:7073/announce'];
const SYNC_KEYS = BACKUP.filter(k => k !== 'prefs'); // settings stay per device (language, dock, interests)
const b64 = u => btoa(String.fromCharCode(...u)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }; // stun only: no relay, so a few carrier networks can't connect
// a room on the trackers named by the code (tag: which feature's). the joiner's offer is passed to the host, which answers it with
// a connection of its own: one for a sync, one per guest for a party (many). onLink gets each data channel once it's open
function meet(tag, code, host, alive, many, onLink) {
  const me = Array.from(crypto.getRandomValues(new Uint8Array(10)), b => b.toString(16).padStart(2, '0')).join('');
  const socks = [], timers = [], pcs = new Set(), answered = new Set();
  let fail, linked = 0; const failed = new Promise((_, b) => fail = b); failed.catch(() => {});
  const stop = why => { timers.forEach(clearInterval); socks.forEach(ws => ws.close()); pcs.forEach(pc => pc.close()); fail(new Error(why)); }; // after a success the rejection goes nowhere
  (async () => {
    const enc = new TextEncoder(), hex = a => Array.from(new Uint8Array(a), b => b.toString(16).padStart(2, '0')).join('');
    const room = hex(await crypto.subtle.digest('SHA-256', enc.encode(`medflix-${tag}room/` + code))).slice(0, 20); // trackers want 20 chars
    const key = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', enc.encode(`medflix-${tag}key/` + code)), 'AES-GCM', false, ['encrypt', 'decrypt']);
    const seal = async s => { const iv = crypto.getRandomValues(new Uint8Array(12)); return b64([...iv, ...new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(s)))]); };
    const open = async s => { const u = unb64(s); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12))); }; // throws on a wrong code: that peer is ignored
    const gathered = pc => new Promise(r => { pc.onicegatheringstatechange = () => pc.iceGatheringState === 'complete' && r(); setTimeout(r, 4000); }); // the whole sdp in one message: trackers don't trickle
    const send = (ws, m) => ws.readyState === 1 && ws.send(JSON.stringify({ action: 'announce', info_hash: room, peer_id: me, ...m }));
    const peer = () => {
      const pc = new RTCPeerConnection(ICE); pcs.add(pc);
      pc.onconnectionstatechange = () => { // both found, but no direct path between them: a party's host just loses that guest
        if (pc.connectionState !== 'failed') return;
        pc.close(); pcs.delete(pc); if (!host || !many) stop('no link');
      };
      return pc;
    };
    const link = ch => { // once: chrome hands the answering side its channel already open, then fires open on it anyway
      let on = false;
      const go = () => { if (on) return; on = true; linked++; if (!host || !many) socks.forEach(ws => ws.close()); onLink(ch); }; // a party's host stays in the room for later guests
      ch.onopen = go; if (ch.readyState === 'open') go();
    };
    let offer, mine;
    if (!host) { mine = peer(); link(mine.createDataChannel('medflix')); await mine.setLocalDescription(); await gathered(mine); offer = { offer_id: me, offer: { type: 'offer', sdp: await seal(mine.localDescription.sdp) } }; }
    const announce = ws => send(ws, { event: 'started', uploaded: 0, downloaded: 0, numwant: host ? 0 : 1, offers: host ? [] : [offer] }); // the host only waits in the room; the joiner's offer is passed to it
    for (const url of SYNC_TRACKERS) {
      const ws = new WebSocket(url);
      socks.push(ws);
      ws.onopen = () => announce(ws);
      ws.onmessage = async m => {
        let d; try { d = JSON.parse(m.data); } catch { return; }
        const sdp = await open((host ? d.offer : d.answer)?.sdp ?? '').catch(() => null);
        const id = host ? d.offer_id : 'answer';
        if (!sdp || answered.has(id) || answered.size && !(host && many)) return; // the same offer comes through each tracker: one answer
        answered.add(id);
        if (!host) return mine.setRemoteDescription({ type: 'answer', sdp });
        const pc = peer(); pc.ondatachannel = e => link(e.channel);
        await pc.setRemoteDescription({ type: 'offer', sdp }); await pc.setLocalDescription(); await gathered(pc);
        send(ws, { to_peer_id: d.peer_id, offer_id: d.offer_id, answer: { type: 'answer', sdp: await seal(pc.localDescription.sdp) } });
      };
    }
    const started = Date.now();
    timers.push(setInterval(() => { // trackers drop quiet peers; a closed sheet or a code nobody typed ends it. a party's host waits as long as it lasts
      if (!alive() || Date.now() - started > (host ? 300e3 : 30e3) && !(many && (host || linked))) stop(answered.size ? 'no link' : 'no peer');
      else if (!answered.size || host && many) socks.forEach(announce);
    }, 10e3));
  })().catch(e => stop(e.message));
  return { stop, failed };
}
function syncRun(code, host, alive) {
  let got; const linked = new Promise(r => got = r);
  const room = meet('', code, host, alive, false, got);
  const done = Promise.race([room.failed, linked.then(ch => new Promise((ok, bad) => {
    let buf = '', theirs, acked = false; // each side sends its data then '', and '!' once it has the other's: closing before that could cut a send short
    const end = () => theirs && acked && (ok(theirs), setTimeout(room.stop, 500, 'done'));
    ch.onmessage = e => {
      if (e.data === '!') acked = true;
      else if (e.data) buf += e.data;
      else if (!theirs) { try { theirs = JSON.parse(buf); } catch { return bad(new Error('no link')); } ch.send('!'); } // a throw here would hang it until the timeout
      end();
    };
    ch.onclose = () => bad(new Error('no link'));
    const s = JSON.stringify(Object.fromEntries(SYNC_KEYS.map(k => [k, store[k] || {}])));
    for (let i = 0; i < s.length; i += 16e3) ch.send(s.slice(i, i + 16e3)); ch.send(''); // under the 64 KB message cap every browser takes
  }))]);
  done.catch(e => room.stop(e.message));
  return done;
}
// both sides end with the union: a missing entry is added, the newer one (its `at`) wins, read beats opened (seen 1 → 2), marks join.
// ponytail: no deletion markers, so something removed on one device comes back from the other; add tombstones if that bothers anyone
function syncMerge(theirs) {
  const keys = SYNC_KEYS.filter(k => theirs?.[k] && typeof theirs[k] === 'object' && !Array.isArray(theirs[k])); // the other side only ever sends these
  for (const k of keys) {
    const mine = store[k] ||= {};
    for (const [id, v] of Object.entries(theirs[k])) {
      const m = mine[id];
      if (m === undefined) mine[id] = v;
      else if (Array.isArray(m) && Array.isArray(v)) mine[id] = [...m, ...v.filter(x => !m.some(y => JSON.stringify(y) === JSON.stringify(x)))];
      else if (typeof m === 'number' && typeof v === 'number') mine[id] = Math.max(m, v);
      else if (v?.at > m?.at) mine[id] = v;
    }
  }
  return Promise.all(keys.map(persist));
}
// the host's code as a qr of a link to this page: a phone's own camera app opens it straight into the sync (route());
// the encoder (vendor/, MIT) loads only then. drawn as one svg path on white, which scanners need around it
const qrSvg = text => {
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return `<svg viewBox="-4 -4 ${n + 8} ${n + 8}" shape-rendering="crispEdges" aria-hidden="true"><rect x="-4" y="-4" width="${n + 8}" height="${n + 8}" fill="#fff"/><path d="${d}"/></svg>`;
};
const loadLib = (name, src) => window[name] ? Promise.resolve() : new Promise((ok, bad) => document.head.append(Object.assign(document.createElement('script'), { src, onload: ok, onerror: bad })));
// the browser's own qr reader (chrome on android, macos), else jsQR (vendor/, Apache-2.0) on the camera's frames: desktop chrome, firefox, safari
async function qrReader() {
  if ((await window.BarcodeDetector?.getSupportedFormats().catch(() => []))?.includes('qr_code')) { const d = new BarcodeDetector({ formats: ['qr_code'] }); return v => d.detect(v).then(r => r.map(b => b.rawValue), () => []); }
  await loadLib('jsQR', 'vendor/jsQR-1.4.0.js');
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  return v => { if (!v.videoWidth) return []; c.width = v.videoWidth; c.height = v.videoHeight; g.drawImage(v, 0, 0); return [jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height)?.data].filter(Boolean); };
}
function syncSheet(code, isParty) {
  if ($('.sheet-wrap')) return; // taps while it slides in: one sheet, one sync
  if (!isSecureContext) return toast(t('syncHttps'), true); // plain http (a lan address): no crypto.subtle, no camera
  const w = document.createElement('div'), path = isParty ? 'party' : 'sync';
  w.className = 'sheet-wrap';
  const canScan = !!navigator.mediaDevices?.getUserMedia; // any camera (only on https); without one the camera app reads the qr's link instead
  w.innerHTML = `<form class="sheet"><div class="sheet-head"><b>${t(isParty ? 'party' : 'syncBtn')}</b><button class="sheet-x" type="button" aria-label="${t('close')}">${ICON.x}</button></div>
    <div class="sync-body"><p class="sheet-text">${t(isParty ? 'partyHint' : 'syncHint')}</p>${isParty ? '' : `<button type="button" class="sync-how" data-a="how">${ICON.play} ${t('tourHow')}</button>`}
    <input class="fb-in sync-in" name="code" required minlength="6" maxlength="7" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${t('syncCode')}" aria-label="${t('syncCode')}"></div>
    <div class="sheet-foot"><button class="btn ghost" type="button" data-a="show">${t(isParty ? 'partyStart' : 'syncShow')}</button>${canScan ? `<button class="btn ghost" type="button" data-a="scan">${t('syncScan')}</button>` : ''}<button class="btn red" type="submit">${t(isParty ? 'partyGo' : 'syncGo')}</button></div></form>`;
  document.body.append(w);
  requestAnimationFrame(() => w.classList.add('open'));
  const f = w.querySelector('form'), alive = () => w.isConnected;
  let scanning = false;
  const finish = run => run.then(syncMerge).then(() => { closeSheet(); toast(t('syncDone')); setTimeout(() => location.reload(), 900); }, // drawn again from the merged data, as a restore is
    err => alive() && (toast(t(/peer/.test(err.message) ? 'syncNoPeer' : 'syncFail'), true), closeSheet()));
  const scan = async () => {
    scanning = true; // taken before the permission prompt: a second tap, or "show a code" meanwhile, ends this one
    let cam; try { cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch { scanning = false; return toast(t('syncCamFail'), true); }
    const v = Object.assign(document.createElement('video'), { srcObject: cam, muted: true, playsInline: true, className: 'sync-cam' });
    f.querySelector('.sync-in')?.before(v); v.play().catch(() => {});
    const read = await qrReader().catch(() => null);
    if (!read) { scanning = false; toast(t('syncCamFail'), true); }
    while (scanning && alive()) {
      await new Promise(r => setTimeout(r, 300));
      const hit = (await read(v)).map(s => new RegExp(`#/${path}/([A-Z0-9]{6})$`).exec(s)?.[1]).find(Boolean); // only our links: any other qr is passed over
      if (hit) { f.code.value = hit; f.requestSubmit(); scanning = false; }
    }
    cam.getTracks().forEach(k => k.stop()); v.remove();
  };
  const showCode = code => { // a party's stays shown while it lasts, with a way out: the sheet can close, the party goes on
    f.querySelector('.sheet-text').textContent = t(!isParty ? 'syncWait' : party.host ? 'partyWait' : 'partyShare');
    f.querySelector('.sync-in').outerHTML = `<div class="sync-qr"></div><p class="sync-code" dir="ltr">${code.slice(0, 3)} ${code.slice(3)}</p>${isParty ? '<p class="party-n"></p>' : ''}${isParty && $('.player') ? // by hand, for another site's player: its time can't be read, nor its play button pressed
      `<div class="party-cues"><button class="btn ghost" type="button" data-a="cue-play">${ICON.play} ${t('partyPlayAll')}</button><button class="btn ghost" type="button" data-a="cue-pause">${ICON.pause} ${t('partyPauseAll')}</button></div>` : ''}`;
    f.querySelector('.sync-how')?.remove();
    const foot = f.querySelector('.sheet-foot');
    isParty ? foot.innerHTML = `<button class="btn ghost" type="button" data-a="leave">${t(party.host ? 'partyEndAll' : 'partyLeave')}</button>` : foot.remove();
    partyUi();
    loadLib('qrcode', 'vendor/qrcode-1.4.4.js').then(() => { w.querySelector('.sync-qr').innerHTML = qrSvg(`${location.origin}${location.pathname}#/${path}/${code}`); }, () => {}); // no qr: the code still works typed
  };
  w.onclick = e => {
    if (e.target === w || e.target.closest('.sheet-x')) return closeSheet();
    if (e.target.closest('[data-a="how"]')) { scanning = false; closeSheet(); return syncTour(); }
    const cue = e.target.closest('[data-a^="cue-"]')?.dataset.a.slice(4);
    if (cue) { closeSheet(); partySend({ cue }); return partyCue(cue); }
    if (e.target.closest('[data-a="leave"]')) { closeSheet(); return partyEnd(party?.host ? 'partyClosed' : 'partyLeft'); }
    if (e.target.closest('[data-a="scan"]') && !scanning) scan();
    if (e.target.closest('[data-a="show"]')) {
      scanning = false;
      const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', code = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => A[b % A.length]).join(''); // no 0/O, 1/I/L to misread
      if (isParty) partyStart(code, true);
      showCode(code);
      if (!isParty) finish(syncRun(code, true, alive));
    }
  };
  f.onsubmit = e => {
    e.preventDefault();
    const code = f.code.value.toUpperCase().replace(/[^A-Z0-9]/g, ''), go = f.querySelector('[type=submit]');
    if (code.length !== 6) return toast(t('syncNoPeer'), true);
    go.disabled = true; go.textContent = t('syncLinking');
    if (isParty) { // the sheet waits with them: closed once in, or says there's no such party
      scanning = false; partyStart(code, false);
      return party.ready.then(() => alive() && closeSheet(), () => { toast(t('partyNoPeer'), true); go.disabled = false; go.textContent = t('partyGo'); });
    }
    finish(syncRun(code, false, alive));
  };
  if (isParty && party && !code) showCode(party.code); // in one already: its code, to bring more in
  else if (code) { f.code.value = code; f.requestSubmit(); } // opened from a scanned link
}
// watch party: the host's room stays open and each guest links to it (meet). each one streams the episode from its own server; only
// what plays, and where, goes between them. anyone's play, pause or seek goes to the host, which passes it on; every 2 s the host
// says where it is and each guest closes the gap: a jump when far off, else a video a touch faster or slower till it's there.
// only our own player's video can be followed: a host's player is another site's page
let party = null; // { code, host, chans, room, timer, ready, h: the host's episode last followed, last: where the last word puts us, n, settle, ours }
const PARTY_KEY = 'medflix-party'; // this tab's party: a reload (or a phone dropping the tab) comes back to it
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function partyStart(code, host, { h = '', rejoin = false } = {}) {
  partyEnd();
  const p = party = { code, host, rejoin, h, chans: new Set(), n: 2, settle: 0, ours: {}, bound: new WeakSet() };
  sessionStorage.setItem(PARTY_KEY, JSON.stringify({ code, host }));
  let ready; p.ready = new Promise((ok, bad) => ready = { ok, bad }); p.ready.catch(() => {});
  const lost = () => { // a guest that loses the host tries once more (a reload, a phone waking up), then gives up
    if (party !== p || host) return;
    if (p.linked) { toast(t('partyReconnecting')); partyStart(code, false, { h: p.h, rejoin: true }); } else partyEnd(rejoin ? 'partyGone' : null); // a first try: the sheet says why
  };
  p.room = meet('party-', code, host, () => party === p, true, ch => {
    p.chans.add(ch); p.linked = true; ready.ok();
    ch.onclose = () => { p.chans.delete(ch); if (party === p && host) { toast(t('partyLeftOne')); partyUi(); } lost(); };
    ch.onmessage = e => partyHear(e.data, ch);
    toast(host ? t('partyJoined') : t(rejoin ? 'partyBack' : 'partyIn'));
    partyUi();
    if (host) partyTell([ch]); // the newcomer starts where the host is
  });
  p.room.failed.catch(e => { ready.bad(e); lost(); });
  let n = 0;
  p.timer = setInterval(() => {
    const v = api.playerVideo?.();
    if (v && !p.bound.has(v)) { // a new server is a new video, in its own frame: events don't reach this page
      p.bound.add(v); p.settle = performance.now() + 4e3; // it settles in first: autoplay, the app's resume seek. not anyone's doing
      ['play', 'pause', 'seeked'].forEach(k => v.addEventListener(k, partyLocal));
      if (!host) { const ask = () => partySend({ ask: 1 }); v.readyState ? ask() : v.addEventListener('loadedmetadata', ask, { once: true }); } // where is everyone?
    }
    if (++n % 2) return;
    partySend({ ping: performance.now() }); // each link's delay, to put a time heard where it is now
    if (host) partyTell();
  }, 1e3);
  partyUi();
}
function partyEnd(why) {
  const p = party;
  if (!p) return;
  party = null; clearInterval(p.timer);
  if (p.host) partySend({ bye: 1 }, p.chans); // guests end now, rather than try to reconnect
  setTimeout(p.room.stop, 300, 'left'); // the bye leaves first
  sessionStorage.removeItem(PARTY_KEY);
  const v = api.playerVideo?.(); if (v) v.playbackRate = 1;
  partyUi();
  if (why) toast(t(why), why === 'partyGone');
}
const partySend = (m, to = party?.chans || []) => to.forEach(c => c.readyState === 'open' && c.send(JSON.stringify(m)));
// this page's place: an episode, and its time once the video has one worth following (not loading, seeking or settling in)
const partyState = () => {
  if (!$('.player')) return null;
  const v = api.playerVideo?.();
  return v && v.readyState && !v.seeking && performance.now() > party.settle ? { h: location.hash, t: v.currentTime, p: v.paused } : { h: location.hash };
};
const partyTell = to => { const s = partyState(); if (s) partySend({ ...s, n: party.chans.size + 1 }, to); };
const partyExpect = l => l.t + (l.p ? 0 : (performance.now() - l.at) / 1e3);
const partyLocal = e => { // this user's own play, pause or seek: everyone's. the events the party itself caused here aren't
  if (party?.ours[e.type] > performance.now()) return delete party.ours[e.type];
  const s = party && performance.now() > party.settle && partyState();
  if (s && 't' in s) partySend({ ...s, e: e.type });
};
const partyUi = () => {
  const b = $('.nav-party'), n = party ? party.host ? party.chans.size + 1 : party.n : 0;
  if (!b) return;
  b.classList.toggle('on', !!party);
  if (n > 1) b.dataset.n = n; else delete b.dataset.n;
  const c = $('.party-n'); if (c) c.textContent = t('partyCount', n);
};
function partyHear(data, from) {
  const p = party; let m;
  try { m = JSON.parse(data); } catch { return; }
  if (!p || !m || typeof m !== 'object') return;
  if (m.ping != null) return partySend({ pong: m.ping }, [from]);
  if (Number.isFinite(m.pong)) { const one = (performance.now() - m.pong) / 2; from.lat = from.lat ? from.lat * .7 + one * .3 : one; return; } // smoothed: one slow reply doesn't throw it
  if (m.bye) return p.host || partyEnd('partyGone');
  if (m.ask) return p.host && partyTell([from]);
  if (m.cue === 'play' || m.cue === 'pause') { if (p.host) partySend(m, [...p.chans].filter(c => c !== from)); return partyCue(m.cue, true); }
  if (typeof m.h !== 'string' || !m.h.startsWith('#/')) return; // anyone with the code can write: only a place on this site
  if (!p.host && Number.isFinite(m.n) && m.n !== p.n) { p.n = m.n; partyUi(); }
  if (p.host && m.h !== location.hash) return; // a guest somewhere else: the host leads the episodes
  if (!p.host && m.h !== p.h) { // the host moved on: followed once, so browsing meanwhile isn't pulled back
    p.h = m.h;
    if (m.h !== location.hash) return $('.player') ? location.replace(m.h) : location.assign(m.h); // from another page: back still returns to it
  }
  if (m.h !== location.hash || !Number.isFinite(m.t)) return; // the host's video is still loading
  const at = m.t + (m.p ? 0 : (from.lat || 0) / 1e3); // it played on while the word travelled
  p.last = { t: at, p: !!m.p, at: performance.now() };
  if (p.host) partySend({ ...m, t: at }, [...p.chans].filter(c => c !== from)); // the other guests hear it too, as of now
  partyFollow(m.e);
}
// brings this video to where the last word puts it. told: someone's own play, pause or seek, said in a toast
function partyFollow(told) {
  const p = party, l = p.last, v = api.playerVideo?.();
  if (!v) return $('.player') && p.warned !== location.hash && (p.warned = location.hash, toast(t('partyBuiltIn'), true));
  if (!v.readyState) return; // it asks once it's ready (partyStart)
  const want = partyExpect(l), gap = want - v.currentTime;
  const ours = k => p.ours[k] = performance.now() + 3e3; // the event this fires, told apart from the user's own (a slow seek: 3 s)
  if (l.p !== v.paused) {
    if (told === 'play' || told === 'pause') toast(t(l.p ? 'partyPaused' : 'partyPlayed'));
    ours(l.p ? 'pause' : 'play');
    l.p ? v.pause() : v.play().catch(() => { delete p.ours.play; toast(t('partyTapPlay')); }); // a browser may want a tap here first
  }
  if (told === 'play') return; // a late tap on play isn't a seek: the host's next word fixes the time
  if (Math.abs(gap) > (l.p ? .3 : 1.5)) {
    ours('seeked'); v.playbackRate = 1; v.currentTime = want;
    if (told === 'seeked' && Math.abs(gap) > 5) toast(t('partyJumped', clock(want)));
  } else v.playbackRate = l.p || Math.abs(gap) < .15 ? 1 : 1 + Math.max(-.1, Math.min(.1, gap / 4)); // ~4 s to close it, at most 10 % off: not heard
}
// play together / pause everyone: our own player does it by itself; another site's can't be reached, its user is told when, big
// over the video. play counts down 3-2-1 so hands land together
function partyCue(kind, friend) {
  const p = party;
  if (!p || !$('.player')) return;
  $('.party-cue')?.remove(); clearInterval(p.cueT);
  const el = Object.assign(document.createElement('div'), { className: 'party-cue' });
  $('.player').append(el);
  const go = () => {
    const v = api.playerVideo?.();
    if (v) { p.ours[kind] = performance.now() + 3e3; kind === 'play' ? v.play().catch(() => {}) : v.pause(); } // the rest hear it from their own players or cues
    el.textContent = v ? (kind === 'play' ? '▶' : '❚❚') : t(kind === 'play' ? 'partyPressPlay' : 'partyPressPause');
    setTimeout(() => el.remove(), 2500);
  };
  if (friend && kind === 'pause') toast(t('partyPaused'));
  if (kind === 'pause') return go();
  const end = performance.now() + 3e3, tick = () => { const n = Math.ceil((end - performance.now()) / 1e3); if (n > 0) el.textContent = n; else { clearInterval(p.cueT); go(); } };
  tick(); p.cueT = setInterval(tick, 200); // counted to a moment, not in ticks: a late one doesn't put this screen behind the others
}
try { const s = JSON.parse(sessionStorage.getItem(PARTY_KEY)); if (s?.code && api.playerVideo) partyStart(s.code, !!s.host, { rejoin: true }); } catch {} // back after a reload

// a short "screen recording" of a sync: a mock of the site (its real strings and icons), a cursor clicking, the camera
// zooming in on each step, captions under it. every move is one web animation on a shared 27 s clock, so pausing and
// seeking are just setting their time. shown once, on a first visit (boot), and from the sync sheet's "how it works"
const closeTour = () => { const m = $('.tour-wrap'); m?.remove(); return !!m; };
function syncTour() {
  if ($('.tour-wrap')) return;
  const T = 27, rtl = document.dir === 'rtl', X = x => rtl ? 640 - x : x, side = rtl ? -1 : 1; // the scene is 640×360, mirrored like the site in arabic
  const w = document.createElement('div');
  w.className = 'tour-wrap';
  w.innerHTML = `<div class="tour" role="dialog" aria-modal="true" aria-label="${t('tourTitle')}">
    <div class="sheet-head tour-head"><b>${t('tourTitle')}</b><button class="sheet-x" type="button" data-a="close" aria-label="${t('close')}">${ICON.x}</button></div>
    <div class="tv-screen"><div class="tv-view"><div class="tv-cam">
      <div class="tv-bar"><i class="tv-logo">${ICON.logo}</i><span class="tv-links"><i></i><i></i><i></i><i></i><i></i></span><span class="tv-ico">${ICON.search}</span><span class="tv-ico">${ICON.settings}</span><span class="tv-lang"><b>عربي</b><b>EN</b></span><span class="tv-ico tv-sync">${ICON.refresh}</span></div>
      <div class="tv-hero"><i></i><i></i><i></i></div>
      <div class="tv-row">${'<i></i>'.repeat(8)}</div>
      <div class="tv-sheet"><b class="tv-h">${t('syncBtn')}</b>
        <div class="tv-a"><i class="tv-ln"></i><i class="tv-ln"></i><i class="tv-ln tv-short"></i><span class="tv-in">${t('syncCode')}</span>
          <div class="tv-foot"><span class="tv-show">${t('syncShow')}</span><span>${t('syncScan')}</span><span class="tv-red">${t('syncGo')}</span></div></div>
        <div class="tv-b"><div class="tv-qr"></div><b class="tv-code" dir="ltr">K7Q 2MX</b><span class="tv-spin"></span></div>
        <div class="tv-c"><span class="tv-ok">${ICON.check}</span><b>${t('syncDone')}</b><span class="tv-cards"><i></i><i></i><i></i><i></i></span></div></div>
      <div class="tv-phone"><i class="tv-notch"></i>
        <div class="tv-p1"><div class="tv-vf"><div class="tv-qr"></div><i class="tv-scan"></i><i class="tv-hit"></i></div><b>${t('syncScan')}</b></div>
        <div class="tv-p2"><span class="tv-spin"></span><b>${t('syncLinking')}</b></div>
        <div class="tv-p3"><span class="tv-ok">${ICON.check}</span><b>${t('syncDone')}</b><span class="tv-cards"><i></i><i></i><i></i><i></i></span></div></div>
      <div class="tv-beam"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="tv-toast">${ICON.check}<span>${t('syncDone')}</span></div>
      <i class="tv-ripple"></i><i class="tv-ripple"></i>
      <svg class="tv-cursor" viewBox="0 0 16 22" aria-hidden="true"><path d="M1 1v17l4.5-4.2 3 6.7 3-1.4-3-6.6H15z" fill="#fff" stroke="#000" stroke-width="1.2" stroke-linejoin="round"/></svg>
    </div>
    <div class="tv-card tv-start"><i class="tv-logo">${ICON.logo}</i><b>${t('tourTitle')}</b><span>${t('tourSub')}</span></div>
    <div class="tv-card tv-end"><span class="tv-ok">${ICON.check}</span><b>${t('tourEnd')}</b></div></div>
    ${[1, 2, 3, 4, 5].map(i => `<p class="tv-cap">${t('tour' + i)}</p>`).join('')}</div>
    <div class="tv-ctl"><button class="icon-btn tv-pp" type="button" aria-label="${t('pause')}">${ICON.pause}</button><div class="tv-prog"><i></i></div></div>
    <div class="tour-foot"><button class="btn ghost" type="button" data-a="close">${t('tourDone')}</button><button class="btn red" type="button" data-a="try">${ICON.refresh} ${t('tourTry')}</button></div></div>`;
  document.body.append(w);
  const q = s => w.querySelector(s), qa = s => [...w.querySelectorAll(s)], screen = q('.tv-screen');
  new ResizeObserver(() => screen.style.setProperty('--k', screen.clientWidth / 640)).observe(screen); // the scene drawn at 640 px, scaled to fit
  loadLib('qrcode', 'vendor/qrcode-1.4.4.js').then(() => qa('.tv-qr').forEach(e => { e.innerHTML = qrSvg(`${location.origin}/#/sync/K7Q2MX`); }), () => {});
  const anims = [];
  const track = (el, prop, pts, easing = 'cubic-bezier(.45,0,.25,1)') => { // [[second, value]…], held before the first and after the last
    const ps = [[0, pts[0][1]], ...pts, [T, pts.at(-1)[1]]];
    anims.push(el.animate(ps.map(([at, v]) => ({ offset: at / T, [prop]: v, easing })), { duration: T * 1e3, fill: 'both' }));
  };
  const vis = (el, a, b) => track(el, 'opacity', [...(a ? [[a, 0], [a + .3, 1]] : [[0, 1]]), ...(b ? [[b, 1], [b + .3, 0]] : [])], 'ease');
  const cam = (cx, cy, s) => `translate(${Math.min(0, Math.max(640 - 640 * s, 320 - X(cx) * s))}px, ${Math.min(0, Math.max(360 - 360 * s, 180 - cy * s))}px) scale(${s})`; // centred on a point, never past the scene's edges
  const at = (x, y) => `translate(${X(x)}px, ${y}px)`;
  track(q('.tv-cam'), 'transform', [[2.6, cam(320, 180, 1)], [4.2, cam(560, 60, 2.4)], [5.2, cam(560, 60, 2.4)], [6.2, cam(320, 180, 1)], [7, cam(320, 180, 1)], [8, cam(470, 280, 1.7)], [9, cam(470, 280, 1.7)],
    [10, cam(524, 192, 1.7)], [11.4, cam(524, 192, 1.7)], [12.3, cam(320, 180, 1)], [13.2, cam(320, 180, 1)], [14, cam(132, 165, 1.9)], [16.2, cam(132, 165, 1.9)], [17, cam(320, 180, 1)],
    [20.2, cam(320, 180, 1)], [21.2, cam(320, 166, 1.08)], [23.6, cam(320, 166, 1.08)], [24.2, cam(320, 180, 1)]]);
  // the cursor: to the top bar's sync button, then to "show a code"
  track(q('.tv-cursor'), 'transform', [[2.4, at(330, 230)], [4.1, at(618, 18)], [4.8, at(618, 18)], [6.6, at(520, 220)], [8.3, at(454, 329)], [8.9, at(454, 329)], [9.8, at(580, 300)]]);
  vis(q('.tv-cursor'), 2.4, 11.2);
  qa('.tv-ripple').forEach((r, i) => { const [x, y, s] = [[618, 18, 4.5], [454, 329, 8.6]][i]; // a click
    track(r, 'transform', [[s, `${at(x - 14, y - 14)} scale(.3)`], [s + .5, `${at(x - 14, y - 14)} scale(1.8)`]], 'ease-out');
    track(r, 'opacity', [[s, 0], [s + .05, .9], [s + .5, 0]], 'ease-out'); });
  track(q('.tv-sync'), 'background-color', [[4.5, '#ffffff00'], [4.55, '#ffffff55'], [5.4, '#ffffff55'], [5.8, '#ffffff00']]);
  track(q('.tv-show'), 'background-color', [[8.6, '#ffffff1f'], [8.65, '#ffffff66'], [8.9, '#ffffff1f']]);
  track(q('.tv-sheet'), 'transform', [[5.3, `translateX(${side * 100}%)`], [6, 'translateX(0)']]);
  track(q('.tv-phone'), 'transform', [[12.3, 'translateY(320px)'], [13.1, 'translateY(0)']]);
  vis(q('.tv-a'), 0, 8.7); vis(q('.tv-b'), 8.8, 20); vis(q('.tv-c'), 20.2);
  vis(q('.tv-p1'), 0, 15.6); vis(q('.tv-hit'), 15, 15.6); vis(q('.tv-p2'), 15.7, 20); vis(q('.tv-p3'), 20.2);
  vis(q('.tv-beam'), 17, 19.9); vis(q('.tv-toast'), 20.5, 23.4);
  vis(q('.tv-start'), 0, 2.2); vis(q('.tv-end'), 24.2);
  qa('.tv-cap').forEach((c, i) => vis(c, ...[[2.6, 5.9], [6.2, 11.8], [12.3, 16.6], [17, 19.9], [20.2, 23.8]][i]));
  track(q('.tv-prog i'), 'transform', [[0, 'scaleX(0)'], [T, 'scaleX(1)']], 'linear');
  const pp = q('.tv-pp'), icon = on => { pp.innerHTML = on ? ICON.pause : ICON.play; pp.ariaLabel = t(on ? 'pause' : 'play'); };
  const toggle = () => { const on = anims[0].playState !== 'running'; anims.forEach(a => on ? a.play() : a.pause()); icon(on); }; // play() after the end starts it over
  anims[0].onfinish = () => icon(false);
  screen.onclick = pp.onclick = toggle;
  q('.tv-prog').onclick = e => { const r = e.currentTarget.getBoundingClientRect(), f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    anims.forEach(a => { a.currentTime = (rtl ? 1 - f : f) * T * 1e3; a.play(); }); icon(true); };
  w.onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'close' || e.target === w) closeTour();
    if (a === 'try') { closeTour(); closeSettings(); syncSheet(); }
  };
}

// ---------- user state (persisted in main process JSON) ----------
const store = { ...(api.web ? { novels: {}, novelSeen: {}, novelMarks: {} } : {}), list: {}, history: {}, seen: {}, prefs: {}, downloads: {}, manga: {}, mangaSeen: {}, hidden: {}, streams: {} }; // hidden: cards long-pressed away, by path; streams: see play()
const persist = k => api.set(k, store[k]);
const inList = p => !!store.list[p];
// removal is undoable: the exact entry (its at, so its old place) is snapshotted before
// the delete, and one coalescing Undo toast covers a burst of fat-fingered removals (ui.md management logic)
let listUndo = null; // {snap: {path: entry}, timer} — in memory only: a reload commits the removal
const listUndoCommit = () => { clearTimeout(listUndo?.timer); listUndo = null; };
function syncListCards(path) { // every copy of the card and any detail list-label follows the store
  const on = inList(path);
  document.querySelectorAll('.card').forEach(o => {
    if (cardData.get(o.dataset.id)?.path !== path) return;
    if (o.closest('#lgrid') && !on) return o.remove(); // My List page: gone means gone from the grid now
    const f = o.querySelector('.fav');
    if (f && !f.classList.contains('rm')) { f.classList.toggle('on', on); f.innerHTML = on ? ICON.check : ICON.plus; f.setAttribute('aria-pressed', on); f.setAttribute('aria-label', t(on ? 'listRemove' : 'listAdd')); }
  });
  document.querySelectorAll('[data-listbtn]').forEach(b => { if (b.dataset.listbtn === path) { b.innerHTML = (on ? ICON.check + ' ' + t('inList') : ICON.plus + ' ' + t('myList')); b.setAttribute('aria-pressed', on); } });
  if (!on && $('#lgrid') && !$('#lgrid .card')) myList(); // last one out: the empty state, not a blank grid
}
function offerListUndo(snap) {
  const batch = listUndo ??= { snap: {}, timer: 0 };
  Object.assign(batch.snap, snap);
  clearTimeout(batch.timer); // each removal re-arms: a sweep is one Undo, not three toasts
  batch.timer = setTimeout(() => { if (listUndo === batch) listUndo = null; }, 5000);
  const paths = Object.keys(batch.snap), n = paths.length;
  toast(n > 1 ? t('removedN', n) : t('removedTitle', batch.snap[paths[0]].title), false, { label: t('undo'), fn: undoList }, 5000);
}
function undoList() {
  const batch = listUndo; if (!batch) return;
  listUndoCommit();
  const back = Object.keys(batch.snap).filter(p => !inList(p)); // re-added meanwhile: the newer entry wins
  back.forEach(p => store.list[p] = { ...batch.snap[p] }); // exact snapshot, at included: old place, not the top
  if (back.length) persist('list');
  back.forEach(syncListCards);
  if (back.length && $('#lgrid')) myList(); // restored cards come back on My List (search text survives in listQ)
  if (back.length) toast(back.length > 1 ? t('restoredN', back.length) : t('restored'));
}
async function clearList() {
  const snap = Object.fromEntries(Object.entries(store.list).map(([p, e]) => [p, { ...e }]));
  if (!Object.keys(snap).length) return;
  if (!await confirmSheet(t('confirmClearList', Object.keys(snap).length), t('confirmClearListHint'), t('clearList'))) return; // bulk: confirm with the count first, then the same Undo
  listUndoCommit();
  store.list = {}; persist('list');
  myList();
  offerListUndo(snap);
}
function toggleList(item) {
  const had = inList(item.path), snap = had ? { ...store.list[item.path] } : null; // snapshot before delete, at and all
  if (had) delete store.list[item.path];
  else store.list[item.path] = { path: item.path, title: item.title, poster: item.poster, type: item.type, at: Date.now() };
  persist('list');
  syncListCards(item.path);
  if (had) offerListUndo({ [item.path]: snap });
  else { if (listUndo) delete listUndo.snap[item.path]; toast(t('added', item.title)); } // a fresh add is the latest intent: undo must not resurrect the old entry over it
  // the website's sync tour: once, when there's first something to sync (not over a first visit's loading page)
  if (api.web && inList(item.path) && !store.prefs.syncTour) setTimeout(() => { if ($('.sheet-wrap, .tour-wrap')) return; store.prefs.syncTour = 1; persist('prefs'); syncTour(); }, 1200);
  return inList(item.path);
}
const showOf = epPath => { const [, , a, b] = epPath.split('/'); return a === 'movie' ? `/movie/${b}` : `/anime/${a}`; };
let immersed = false; // a video or a chapter open (route()): no "download finished" toasts over it
const playHash = epPath => '#/play/' + epPath.replace(/^\/watch\//, '');

// sliders: red up to the thumb (style.css --p). chrome has no ::-moz-range-progress, so it's drawn from the value:
// on a drag, when a slider is drawn, and by its code after it sets .value (no event then)
const rangeFill = r => r.style.setProperty('--p', (r.value - r.min) / ((r.max || 100) - r.min) * 100 + '%');
document.addEventListener('input', e => e.target.type === 'range' && rangeFill(e.target));
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.querySelectorAll?.('input[type=range]').forEach(rangeFill))))
  .observe(document.body, { childList: true, subtree: true });

let toastT;
function toast(msg, bad, act, ms) { // act {label, fn}: an optional action button (Undo); existing callers unchanged
  const t = $('#toast');
  t.classList.toggle('act', !!act);
  t.replaceChildren();
  const s = document.createElement('span'); s.textContent = msg; t.append(s); // textContent: titles can't inject markup
  if (act) { const b = document.createElement('button'); b.type = 'button'; b.className = 'toast-act'; b.textContent = act.label; b.onclick = () => { t.classList.remove('show'); clearTimeout(toastT); act.fn(); }; t.append(b); }
  t.classList.add('show'); t.classList.toggle('bad', !!bad && !act);
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), act ? (ms || 5000) : 2200);
}

// ---------- components ----------
const cardData = new Map(), cardArtUrl = new Map(); // cardArtUrl: a show's wide still, once found (cardArt below)
// the cards' shape (settings): wide 16:10 with a still from the show, or tall 2:3 with the whole poster (style.css body.tall-cards)
const cardShape = () => store.prefs.cards === 'tall' ? 'tall' : 'wide';
const applyCards = () => document.body.classList.toggle('tall-cards', cardShape() === 'tall');
function card(c, i = 0) {
  const id = Math.random().toString(36).slice(2);
  const show = c.showPath || c.path;
  if (store.hidden[show] && !c.rm?.startsWith('hidden:')) return ''; // (the hidden page itself still draws them)
  cardData.set(id, { ...c, path: show, type: c.type === 'episode' ? (show.startsWith('/movie') ? 'movie' : 'anime') : c.type, href: c.href || (c.type === 'episode' ? playHash(c.path) : /^\/(manga|cinema|airing|novels)\//.test(c.path) ? '#' + c.path : '#/title' + c.path) });
  const h = store.history[show];
  return `<div class="card" data-id="${id}" style="--i:${i % 12}">
    <div class="img" data-ph="${esc(c.title)}"><img src="${esc(img(cardShape() === 'wide' && cardArtUrl.get(show) || c.poster))}" loading="lazy" decoding="async" alt="" draggable="false"></div>
    ${c.badge ? `<span class="badge">${esc(c.badge.replace(/\bEP\b|الحلقة/, t('ep')).replace('والأخيرة', t('epFinal')))}</span>` : ''}
    ${c.rm ? `<button class="fav rm" title="${t('remove')}" aria-label="${t('remove')}">${ICON.x}</button>`
      : show.startsWith('/airing/') ? '' // a schedule card: not a show page yet (found on witanime when opened), so nothing to list
      : `<button class="fav ${inList(show) ? 'on' : ''}" title="${t('myList')}" aria-label="${t(inList(show) ? 'listRemove' : 'listAdd')}" aria-pressed="${inList(show)}">${inList(show) ? ICON.check : ICON.plus}</button>`}
    <div class="meta"><div class="t" dir="auto" title="${esc(c.title)}">${esc(c.title)}</div>
      <div class="s">${c.year ? `<span>${esc(c.year)}</span>` : ''}${h?.ep ? `<span>${t('epShort')} ${esc(h.ep)}</span>` : ''}</div></div>
  </div>`;
}
// top: the most viewed, as a ranking: its first ten, each behind its big number (style.css .top10)
const row = (title, items, href, top) => !items?.length ? '' : `<section class="row${top ? ' top10' : ''}"><h3>${href ? `<a href="${href}">${esc(t(title))} ${ICON.next}</a>` : esc(t(title))}</h3>
  <div class="track-wrap"><button class="arrow l" aria-label="${t('prev')}">${ICON.caretLeft}</button><div class="track">${(top ? items.slice(0, 10) : items).map(card).join('')}</div><button class="arrow r" aria-label="${t('next')}">${ICON.caretRight}</button></div></section>`;
// an empty page: the section's icon in gray, then what's missing
const emptyState = (icon, title, hint) => `<div class="empty rich"><i class="empty-icon" aria-hidden="true">${icon}</i><b>${title}</b><p>${hint}</p></div>`;
const grid = items => items.length ? `<div class="grid">${items.map(card).join('')}</div>` : `<div class="empty"><b>${t('nothing')}</b>${t('tryElse')}</div>`;
// rows: a page of rows (the home, a section's): its shape while it comes, rather than a spinner on black
const spinner = rows => { if (rows) { view.innerHTML = `<div class="hero hero-skel"></div><div class="rows">${skelRows(3)}</div>`; return; } view.innerHTML = `<div class="center"><div class="spin"></div><p class="slow-msg" role="status">${t('holdOn')}</p></div>`; }; // the message fades in only if it takes long (css)
// error text shown on screen, without the sources' names or addresses ("no answer from witanime.site" -> "no answer from the site")
const noNames = m => String(m || '').replace(/https?:\/\/\S+|\b[\w.-]*(wit ?anime|anime ?rco|egy ?dead|my ?seed|arab ?seed|appswat|mesh ?manga|manga ?swat|olympus ?staff|team-?x|anime ?schedule|mega ?max)[\w.-]*/gi, t('theSite'));
const failed = e => { view.innerHTML = `<div class="center"><div class="empty"><b>${t('unreachable')}</b>${esc(noNames(e.message))}<br><br><button class="btn red">${t('retry')}</button></div></div>`; $('.empty .btn').onclick = route; };

// event delegation for cards, arrows, image fade-in
// long-press a card: a menu to hide it from every page (its path goes in store.hidden; #/hidden lists them) or (un)list it
const hideLabel = d => t(d.type === 'novel' ? 'hideNovel' : d.type === 'manga' ? 'hideManga' : d.type !== 'cinema' ? 'hideAnime' : /^\/cinema\/(serie|season|episode)\//.test(d.path) ? 'hideSeries' : 'hideMovie');
function setHidden(d, on) {
  if (on) store.hidden[d.path] = { path: d.path, title: d.title, poster: d.poster, type: d.type, at: Date.now() };
  else delete store.hidden[d.path];
  persist('hidden');
  if (on) document.querySelectorAll('.card').forEach(o => {
    if (cardData.get(o.dataset.id)?.path !== d.path || o.closest('.hidden-page')) return;
    const r = o.closest('.row');
    o.remove();
    if (r && !r.querySelector('.card')) r.remove();
  });
  toast(on ? t('hiddenN', d.title) : t('shown'));
}
function cardMenu(d) {
  const hidden = !!store.hidden[d.path];
  pickSheet(d.title, [['hide', hidden ? t('unhide') : hideLabel(d)], !d.path.startsWith('/airing/') && ['list', inList(d.path) ? t('listRemove') : t('listAdd')]].filter(Boolean), '', v => {
    if (v === 'hide') return hidden ? (setHidden(d, false), location.hash === '#/hidden' && hiddenView()) : setHidden(d, true);
    const on = toggleList(d);
    document.querySelectorAll('.card').forEach(o => {
      if (cardData.get(o.dataset.id)?.path !== d.path) return;
      const f = o.querySelector('.fav'); if (f) { f.classList.toggle('on', on); f.innerHTML = on ? ICON.check : ICON.plus; }
    });
  });
}
// right-click actions use the app's dropdown rows, anchored to the pointer instead of a modal.
let contextPoint = null, contextFocus = null;
function closeContextMenu() {
  const menu=$('.context-menu:not(.closing)'); if(!menu)return false;
  menu.classList.add('closing');menu.inert=true;setTimeout(()=>menu.remove(),160);
  if(contextFocus?.isConnected)contextFocus.focus();contextFocus=null;return true;
}
function contextMenu(title,opts,cur,onPick,point) {
  closeContextMenu();
  contextFocus=point.target?.matches('a,button') ? point.target : point.target?.querySelector('a,button') || document.activeElement;
  const menu=document.createElement('div');menu.className='context-menu';menu.setAttribute('role','menu');menu.setAttribute('aria-label',title);
  menu.innerHTML=`<div class="context-title">${esc(title)}</div>${opts.map(([v,label])=>`<button type="button" class="dd-item ${v===cur?'on':''}" role="menuitem" data-v="${esc(v)}">${esc(label)}${cur && v === cur ? `<span class="ck">${ICON.check}</span>` : ''}</button>`).join('')}`; // the picked one ends in a check
  document.body.append(menu);
  const box=menu.getBoundingClientRect();
  menu.style.left=Math.max(8,Math.min(point.x,innerWidth-box.width-8))+'px';menu.style.top=Math.max(8,Math.min(point.y,innerHeight-box.height-8))+'px';
  menu.classList.add('open');
  const buttons=[...menu.querySelectorAll('button')];buttons[0]?.focus();
  // pointer and keyboard share one active row, rather than showing two competing highlights.
  menu.onpointermove=e=>{const btn=e.target.closest('.dd-item');if(btn&&document.activeElement!==btn)btn.focus({preventScroll:true});};
  menu.onclick=e=>{const btn=e.target.closest('[data-v]');if(!btn)return;const v=btn.dataset.v;closeContextMenu();onPick(v);};
  menu.onkeydown=e=>{const at=buttons.indexOf(document.activeElement);let next;
    if(e.key==='ArrowDown')next=(at+1)%buttons.length;
    if(e.key==='ArrowUp')next=(at-1+buttons.length)%buttons.length;
    if(e.key==='Home')next=0;if(e.key==='End')next=buttons.length-1;
    if(next!=null){e.preventDefault();buttons[next]?.focus();}if(e.key==='Tab')closeContextMenu();
  };
}
document.addEventListener('pointerdown',e=>{const menu=$('.context-menu:not(.closing)');if(menu&&!menu.contains(e.target))closeContextMenu();},true);
addEventListener('scroll',e=>{const menu=$('.context-menu:not(.closing)');if(menu&&!menu.contains(e.target))closeContextMenu();},true);
addEventListener('resize',closeContextMenu);
addEventListener('hashchange',closeContextMenu);

// Long-press (or right-click) menus: cards' above; a page sets pagePress = [selector, open(el)] for its own elements
// (chapter tiles, download rows). pressOf: [the pressed element, its menu (none: a card without data)]
let pressT, pressAt, pressed = null, pagePress = null; // pressed: the element whose menu opened
const pressOf = e => {
  const c = e.target.closest('.card'), d = c && cardData.get(c.dataset.id);
  if (c) return [c, d && (() => cardMenu(d))];
  const el = pagePress && e.target.closest(pagePress[0]), open = pagePress?.[1];
  return el && [el, () => open(el)];
};
function pressMenu([el, open], point = null) {
  if (pressed || !open) return; // the timer and the browser's own long-press (contextmenu) both fire: one menu
  pressed = el;
  clearTimeout(pressT);
  if (!point) navigator.vibrate?.(20);
  contextPoint = point;
  try { open(); } finally { contextPoint = null; }
}
document.addEventListener('pointerdown', e => {
  pressed = null;
  const p = pressOf(e);
  if (!p?.[1] || e.button > 0) return;
  pressAt = [e.clientX, e.clientY];
  pressT = setTimeout(() => pressMenu(p), 550);
});
document.addEventListener('pointermove', e => pressAt && Math.hypot(e.clientX - pressAt[0], e.clientY - pressAt[1]) > 10 && clearTimeout(pressT)); // scrolling, not pressing
['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, () => { clearTimeout(pressT); pressAt = null; }));
// Android cancels the pointer when a press on the poster turns into its image long-press (pointercancel stops the
// timer), but still sends contextmenu: open the menu from that too (and from a right-click on desktop)
document.addEventListener('contextmenu', e => {
  const p = pressOf(e);
  if (!p) return;
  e.preventDefault();
  const mouse=e.pointerType!=='touch' && (e.button===2 || (!e.clientX&&!e.clientY));
  const box=p[0].getBoundingClientRect();
  pressMenu(p,mouse?{x:e.clientX || box.left,y:e.clientY || box.bottom,target:p[0]}:null);
});
// a held link or image never turns into a drag (Android starts one on long-press, cancelling the press and its menu): nothing here is dragged
document.addEventListener('dragstart', e => e.preventDefault());
// the click that ends a long-press doesn't also open (or select) what was pressed
document.addEventListener('click', e => {
  if (pressed?.contains(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); }
  pressed = null;
}, true);

// Multi-select: a list's select button, if it has one (or "Select" in an item's long-press menu) turns taps on its items ([data-pick] =
// id) into picks; the bar above it shows how many, Select all, and Actions: a sheet of what can be done to them all.
// picks: the picked ids while selecting, else null; kept through redraws of the page, dropped on leaving it (or back).
let picks = null;
const selBar = () => `<div class="selbar" id="selbar" hidden><button class="icon-btn" id="selX" title="${t('cancel')}" aria-label="${t('cancel')}">${ICON.x}</button><span id="selN"></span><button class="btn ghost small" id="selAll">${t('selectAll')}</button>
  <button class="btn red small" id="selGo">${t('actions')}</button></div>`;
const selBtn = cls => `<button class="${cls}" id="selBtn" title="${t('select')}" aria-label="${t('select')}">${ICON.check}</button>`;
const closeSelect = () => !!(picks && $('#selX')) && ($('#selX').click(), true);
// after each draw: list holds the items; all() every id shown (Select all); acts(ids) the sheet's [[value, label]] for
// those; run(value, ids) does it. Returns start(id): selecting, with that one picked
function selectable(list, all, acts, run) {
  const sync = () => {
    $('#selbar').hidden = !picks;
    $('#selN').textContent = t('selectedN', picks?.size || 0);
    const selAll = $('#selAll'); if (selAll) selAll.textContent = t('selectAllN', all().length); // the label carries its scope's count
    $('#selBtn')?.classList.toggle('on', !!picks);
    list.classList.toggle('selecting', !!picks);
    list.querySelectorAll('[data-pick]').forEach(el => el.classList.toggle('sel', !!picks?.has(el.dataset.pick)));
  };
  if ($('#selBtn')) $('#selBtn').onclick = e => { e.preventDefault(); picks = picks ? null : new Set(); sync(); };
  $('#selX').onclick = () => { picks = null; sync(); };
  list.addEventListener('click', e => { // while selecting, a tap anywhere on an item (its buttons too) picks it
    const el = picks && e.target.closest('[data-pick]');
    if (!el) return;
    e.preventDefault(); e.stopPropagation();
    picks.has(el.dataset.pick) ? picks.delete(el.dataset.pick) : picks.add(el.dataset.pick);
    sync();
  }, true);
  $('#selAll').onclick = () => { all().forEach(id => picks.add(String(id))); sync(); };
  $('#selGo').onclick = () => {
    const ids = [...picks];
    if (ids.length) pickSheet(t('selectedN', ids.length), acts(ids), '', v => { picks = null; sync(); run(v, ids); });
  };
  sync();
  return id => { picks = new Set([String(id)]); sync(); };
}

document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('.arrow')) {
    const tr = t.closest('.track-wrap').querySelector('.track');
    tr.scrollBy({ left: (t.closest('.arrow').classList.contains('l') ? -1 : 1) * tr.clientWidth * .85 });
    return;
  }
  const c = t.closest('.card');
  if (!c) return;
  const d = cardData.get(c.dataset.id);
  if (t.closest('.rm')) { // off Continue Watching
    const [k, id] = d.rm.split(/:(.*)/);
    delete store[k][id]; persist(k);
    if (k === 'hidden') return unhidden(); // (t is the clicked element in here)
    const r = c.closest('.row');
    c.remove();
    if (!r.querySelector('.card')) r.remove();
    return;
  }
  if (t.closest('.fav')) {
    const on = toggleList(d);
    document.querySelectorAll('.card').forEach(o => {
      if (cardData.get(o.dataset.id)?.path !== d.path) return;
      const f = o.querySelector('.fav'); f.classList.toggle('on', on); f.innerHTML = on ? ICON.check : ICON.plus;
    });
    return;
  }
  askOrGo(d);
});
// a card of something already started, or one going straight into an episode or chapter (the latest ones), asks first: that
// episode could be far past where the viewer is, a spoiler. The main choice is never the one that could spoil: where it was
// left, or, not started, its page; the card's own episode is the lesser one beside it (NativeActivity.kt ResumeSheet)
const PLAYS = /^#\/(play\/|cinema\/episode\/|cinema\/[^/]+\/watch$|manga\/read\/|novels\/read\/)/;
function resumeOf(d) {
  if (api.web && d.type === 'novel') { const r = store.novels[d.path.split('/').pop()]; return r?.slug && [nvReadHash(r.id, r.slug), t('resumeCh', r.n)]; }
  if (d.path.startsWith('/manga/series/')) { const r = store.manga[d.path.slice('/manga/series/'.length)]; return r?.chapterId && ['#/manga/read/' + r.chapterId, t('resumeCh', chNum(r.n))]; }
  const h = store.history[d.path];
  if (!h) return null;
  if (h.slug) return [h.ep ? edHref(h.slug) : `#/cinema/${encodeURIComponent(h.slug)}/watch`, h.ep ? t('resume', h.ep) : t('play')]; // a film: the player finds its place
  return h.epPath && [playHash(h.epPath), t('resume', h.ep)];
}
function askOrGo(d) {
  const page = /^\/(manga|cinema|airing|novels)\//.test(d.path) ? '#' + d.path : '#/title' + d.path, resume = resumeOf(d);
  if (!resume && !PLAYS.test(d.href)) return location.hash = d.href;
  const own = d.href !== page && d.href !== resume?.[0] && [d.href, (d.badge || '').replace(/\bEP\b|الحلقة/, t('ep')).replace('والأخيرة', t('epFinal')) || t('play')];
  const reading = /^\/(manga|novels)\//.test(d.path);
  const w = document.createElement('div');
  w.className = 'sheet-wrap';
  w.innerHTML = `<div class="sheet ask-sheet" role="dialog" aria-label="${esc(d.title)}">
    <div class="ask-head">${d.poster ? `<img src="${esc(img(d.poster))}" alt="">` : ''}<div>${resume ? `<small>${t(reading ? 'continueReading' : 'continueWatching')}</small>` : ''}<b dir="auto">${esc(d.title)}</b></div></div>
    <div class="ask-actions"><a class="btn red" href="${esc(resume?.[0] || page)}">${resume ? ICON.play : ICON.info} ${esc(resume?.[1] || t('details'))}</a>
    ${own ? `<a class="btn ghost" href="${esc(own[0])}">${ICON.play} ${esc(own[1])}</a>` : ''}${resume ? `<a class="btn ghost" href="${esc(page)}">${ICON.info} ${t('details')}</a>` : ''}</div></div>`;
  document.body.append(w);
  requestAnimationFrame(() => w.classList.add('open'));
  w.onclick = e => { if (e.target === w || e.target.closest('a')) closeSheet(); }; // a link goes on by itself (no return false: that would stop it)
}
// desktop: anything that scrolls sideways (card rows, the cast, chip strips) dragged with the mouse, as a finger does on
// phones (touch keeps its own scrolling). It follows the cursor, glides on a little after a quick release, and the click
// that ends a drag doesn't open what's under it. The manga reader keeps its own page swipes and zoom
let drag = null;
const sideScroller = el => {
  for (; el && el !== document.body; el = el.parentElement)
    if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return el;
};
document.addEventListener('pointerdown', e => {
  const tr = e.pointerType === 'mouse' && !e.button && !e.target.closest('.arrow, .reader, input, textarea, select') && sideScroller(e.target);
  if (tr) drag = { tr, x: e.clientX, left: tr.scrollLeft, moved: false, v: 0, at: e.timeStamp, last: e.clientX };
});
addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (!drag.moved && Math.abs(dx) < 6) return; // a click, not a drag
  if (!drag.moved) { drag.moved = true; drag.tr.classList.add('dragging'); clearTimeout(pressT); } // no long-press menu either
  drag.v = (e.clientX - drag.last) / Math.max(1, e.timeStamp - drag.at); drag.last = e.clientX; drag.at = e.timeStamp; // px per ms, for the glide
  drag.tr.scrollLeft = drag.left - dx;
});
addEventListener('pointerup', () => {
  if (!drag) return;
  const { tr, moved, v } = drag;
  drag = null;
  if (!moved) return;
  tr.classList.remove('dragging'); // smooth scrolling back on: the glide below eases out
  if (Math.abs(v) > .3) tr.scrollBy({ left: -v * 280 });
  // the drag's own click (it comes right after this, if at all: released off the row, none does, and the next real one stays)
  const eat = e => { e.preventDefault(); e.stopImmediatePropagation(); };
  addEventListener('click', eat, { capture: true, once: true });
  setTimeout(() => removeEventListener('click', eat, true));
});
// wide cards want wide art (netflix's look), but the sites only have tall posters: a card's still comes from the hero's lookup
// (ratings.js art: IMDb, with AniList's names for anime) once its poster lands, so only cards near the screen ask. two at a time
const artWait = [];
let artBusy = 0;
// ponytail: a fixed 2 at a time; anime misses on IMDb also ask AniList (rate-limited), so a long first scroll may leave some posters
const artPump = () => { while (artBusy < 2 && artWait.length) { artBusy++; artWait.shift()().finally(() => { artBusy--; artPump(); }); } };
const cardArt = i => {
  const el = i.closest('.card'), d = cardData.get(el?.dataset.id);
  if (!d || cardShape() === 'tall' || i.dataset.art || el.closest('.top10') || /^\/(manga|novels|airing)\//.test(d.path) || i.naturalWidth >= i.naturalHeight * 1.3) return; // top 10 is 2:3; a wide picture is fine as is
  i.dataset.art = '1';
  artWait.push(async () => {
    if (!i.isConnected) return; // its page was left while it waited
    const url = String(await Ratings.art({ info: d.path.startsWith('/cinema/') ? '#' + d.path : '#/title' + d.path, title: d.title, year: d.year }).catch(() => '') || '').replace('UX1920', 'UX640'); // a card is ~260px: the full size is 10x the bytes
    if (!url) return; // a miss keeps the poster, cropped
    cardArtUrl.set(d.path, url); // redraws start on the still, not the poster then a swap
    if (cardArtUrl.size > 300) cardArtUrl.delete(cardArtUrl.keys().next().value);
    if (!i.isConnected) return;
    // laid over the poster, it fades in once loaded (the .ok of every image, style.css): no hard cut, no blank card while it comes
    i.insertAdjacentHTML('afterend', `<img class="art" src="${esc(img(url))}" data-art="1" decoding="async" alt="" draggable="false">`);
  });
  artPump();
};
document.addEventListener('load', e => { if (e.target.tagName !== 'IMG') return; e.target.classList.add('ok'); cardArt(e.target); }, true);
document.addEventListener('error', e => {
  const i = e.target;
  if (i.tagName !== 'IMG') return;
  if (i.classList.contains('art')) return i.remove(); // a card's still that failed: its poster is under it
  i.classList.add('ok', 'broken'); // broken: offline posters etc.
  // an anime's poster the site lost: the website asks for another, once per picture (history keeps the dead address, so a saved show is covered too)
  const box = i.closest('.card'), anime = box ? ['anime', 'movie'].includes(cardData.get(box.dataset.id)?.type) : i.matches('.det .poster') && location.hash.startsWith('#/title');
  if (!anime || !scraper.cover || i.dataset.rescued) return;
  i.dataset.rescued = 1;
  scraper.cover(box ? box.querySelector('.img')?.dataset.ph : $('.det h1')?.textContent).then(url => { if (url && i.isConnected) { i.classList.remove('broken'); i.src = url; } }, () => {});
}, true);
let barColor;
const syncBar = () => {
  $('#nav').classList.toggle('solid', scrollY > 40);
  const c = '#000000'; // amoled black throughout: the solid nav is black too
  if (c !== barColor) api.titleBar(barColor = c);
};
addEventListener('scroll', syncBar);
// phones: the search box lives in a panel opened from the nav's search button
const openSearch = open => {
  document.body.classList.toggle('searching', open);
  open ? $('#search').q.focus() : $('#search').q.blur();
};
const closeSearch = () => document.body.classList.contains('searching') && (openSearch(false), true);
$('#searchBtn').onclick = () => openSearch(true);
$('.search-x').onclick = () => openSearch(false);
$('.search-clr').onmousedown = e => e.preventDefault(); // the box keeps focus (and the phone its keyboard)
$('.search-clr').onclick = () => { $('#search').q.value = ''; $('#search').q.focus(); };
$('#nav').addEventListener('click', e => e.target === e.currentTarget && closeSearch()); // tap on the dimmed backdrop (#nav::after)
let searchTyped;
$('#search').q.addEventListener('input', e => { // on the search page: asks again once typing stops, in the same history entry
  clearTimeout(searchTyped);
  const q = e.target.value.trim();
  if (!q || !location.hash.startsWith('#/search/')) return;
  searchTyped = setTimeout(() => location.replace('#/search/' + encodeURIComponent(q) + (location.hash.match(/\?in=\w+$/)?.[0] || '')), 250);
});
$('#search').onsubmit = e => {
  e.preventDefault();
  const q = e.target.q.value.trim();
  // inside a section the box asks that section alone (the search page's chip for it), as on Android
  const section = location.hash.match(/^#\/(novels|manga|cinema)(?:\/|$|\?)/)?.[1];
  if (q) { closeSearch(); location.hash = section === 'novels' ? '#/novels/browse?search=' + encodeURIComponent(q) : '#/search/' + encodeURIComponent(q) + (section ? '?in=' + section : ''); }
};

// ---------- views ----------
// Continue Watching: video history, manga and web novel chapters, newest first.
// `rm` names the stored entry, so the card's × can drop it.
function continued(kinds) {
  return [
    ...Object.values(store.history).map(h => h.slug
      ? { kind: 'cinema', at: h.at, path: h.show, type: 'cinema', title: h.title, poster: h.poster || store.list[h.show]?.poster, href: h.ep ? edHref(h.slug) : `#/cinema/${encodeURIComponent(h.slug)}/watch`, badge: h.ep && t('ep') + ' ' + h.ep, rm: 'history:' + h.show }
      : { kind: 'anime', at: h.at, path: h.epPath, showPath: h.show, type: 'episode', title: h.title, poster: h.poster || store.list[h.show]?.poster, badge: t('ep') + ' ' + h.ep, rm: 'history:' + h.show }),
    ...Object.values(store.manga).map(r => ({ kind: 'manga', at: r.at, path: '/manga/series/' + r.id, type: 'manga', title: r.title, poster: r.poster || store.list['/manga/series/' + r.id]?.poster, // saved without a cover: the one in My List
      badge: `${t('chShort')} ${chNum(r.n)}`, href: '#/manga/read/' + r.chapterId, rm: 'manga:' + r.id })),
    ...(api.web ? nvContinued() : []),
  ].filter(c => kinds.includes(c.kind)).sort((a, b) => b.at - a.at);
}

// a page under a cover slider of { banner, title, desc, info: hash, play?: hash }; refresh redraws it with fresh data
let heroTimer, heroMsg, heroState = null;
// the billboard's trailer (heroPage): a YouTube id per anime or film on the slider, '' for none. an anime's from AniList (the website) or its page,
// a film's from its page (cinema.js); manga and novels have none
const heroTrailers = new Map(), heroTrailerLoads = new Map();
const youtubeId = value => {
  const text = String(value || '').trim();
  if (/^[\w-]{11}$/.test(text)) return text;
  const links = text.match(/(?:https?:)?\/\/[^\s"'<>]+/g) || (/^(?:(?:www|m)\.)?(?:youtube(?:-nocookie)?\.com|youtu\.be)\//i.test(text) ? ['https://' + text] : []);
  for (const link of links) {
    try {
      const u = new URL(link.replaceAll('&amp;', '&'), 'https://www.youtube.com');
      const host = u.hostname.toLowerCase().replace(/^(?:www\.|m\.|music\.)/, '');
      const id = host === 'youtu.be' ? u.pathname.split('/')[1] : /^(?:youtube\.com|youtube-nocookie\.com)$/.test(host)
        ? u.searchParams.get('v') || u.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/]+)/)?.[1] : '';
      if (/^[\w-]{11}$/.test(id || '')) return id;
    } catch {}
  }
  return '';
};
const trailerId = async h => {
  const supplied = youtubeId(h.trailer);
  if (supplied) return supplied;
  if (!/^#\/(title|cinema)\//.test(h.info)) return '';
  const hit = heroTrailers.get(h.info);
  if (hit && Date.now() - hit.at < (hit.id ? 24 * 3600e3 : 60e3)) return hit.id;
  if (!heroTrailerLoads.has(h.info)) {
    const task = (async () => {
      let id = '';
      if (h.info.startsWith('#/cinema/')) {
        let slug = decodeURIComponent(h.info.slice(9));
        const visited = new Set();
        while (slug && !visited.has(slug) && visited.size < 3) {
          visited.add(slug);
          let d = await edMovieOf(slug);
          id = youtubeId(d.trailer);
          // older cached pages may predate the source's new trailer markup.
          if (!id) { d = await edMovieOf(slug, true); id = youtubeId(d.trailer); }
          if (id) break;
          slug = d.up;
        }
      } else {
        const path = decodeURIComponent(h.info.slice(7));
        if (scraper.trailer) id = youtubeId(await scraper.trailer(h.title, h.alt, path));
        else id = youtubeId((await scraper.details(path, false, true)).trailer);
      }
      heroTrailers.set(h.info, { id, at: Date.now() });
      return id;
    })().finally(() => heroTrailerLoads.delete(h.info));
    heroTrailerLoads.set(h.info, task);
  }
  return heroTrailerLoads.get(h.info);
};
const SOUND = ['<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 4V5L7 9H3z"/><path d="m15 9.5 5 5m0-5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>',
  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 4V5L7 9H3zm11-5.8v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6zM16.5 12A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z"/></svg>']; // muted, sound on
// choose one verified wide image per title; redraws reuse it, including an empty result.
const heroArt = new Map(), backdropLoads = new Map();
const backdropKey = h => { try { return decodeURIComponent(h.info); } catch { return h.info; } };
const resolveBackdrop = h => {
  const key = backdropKey(h);
  if (heroArt.has(key)) return Promise.resolve(heroArt.get(key));
  if (!backdropLoads.has(key)) {
    const task = (async () => {
      const art = await Ratings.art(h).catch(() => '');
      for (const url of new Set([art, h.banner !== h.poster && h.banner].filter(Boolean))) {
        const wide = await new Promise(resolve => {
          const pic = new Image();
          pic.onload = () => resolve(pic.naturalWidth >= 1280 && pic.naturalHeight > 0 && pic.naturalWidth / pic.naturalHeight >= 1.3);
          pic.onerror = () => resolve(false);
          pic.src = img(url);
        });
        if (wide) { heroArt.set(key, url); return url; }
      }
      heroArt.set(key, '');
      return '';
    })().finally(() => backdropLoads.delete(key));
    backdropLoads.set(key, task);
    if (heroArt.size > 64) heroArt.delete(heroArt.keys().next().value);
  }
  return backdropLoads.get(key);
};
// carousel covers are independent of the show page's high-resolution-only backdrops.
const carouselArt = new Map();
const carouselImage = h => {
  const key = backdropKey(h);
  if (!carouselArt.has(key)) {
    const url = heroArt.get(key) || h.banner;
    if (url) carouselArt.set(key, url);
    if (carouselArt.size > 64) carouselArt.delete(carouselArt.keys().next().value);
  }
  return carouselArt.get(key) || '';
};
function heroPage(hero, rows, refresh) {
  const key = location.hash;
  if (!heroState || heroState.key !== key) heroState = { key, slides: [], active: '' };
  // late sources append slides instead of replacing the first picture and restarting the carousel.
  const merged = new Map(heroState.slides.map(h => [h.info, h]));
  hero.forEach(h => merged.set(h.info, h));
  hero = heroState.slides = [...merged.values()];
  const state = heroState;
  view.innerHTML = `
    <div class="hero">${hero.map((h, i) => `<div class="slide ${i ? '' : 'on'}"><img ${carouselImage(h) ? `src="${esc(img(carouselImage(h)))}"` : 'hidden'} alt=""></div>`).join('')}
      <div class="info"></div><button class="hero-mute" hidden aria-label="${t('sound')}"></button><div class="dots">${hero.map((_, i) => `<i data-i="${i}" class="${i ? '' : 'on'}"></i>`).join('')}</div></div>
    <div class="rows">${rows}
    </div>`;
  pageRefresh = () => { heroState = null; return refresh?.(); };
  if (!hero.length) $('.hero').style.height = '120px';
  let cur = Math.max(0, hero.findIndex(h => h.info === state.active)), slideVersion = 0;
  const root = $('.hero'), live = () => root.isConnected && $('.hero') === root;
  const pics = [...view.querySelectorAll('.hero .slide img')];
  const fit = p => {
    if (!p.naturalWidth) return;
    const portrait = p.naturalWidth < p.naturalHeight * 1.3;
    p.parentNode.classList.toggle('portrait', portrait);
    p.parentNode.style.setProperty('--art', portrait ? `url("${String(p.currentSrc || p.src).replaceAll('"', '%22')}")` : 'none');
  };
  pics.forEach(p => {
    p.addEventListener('load', () => fit(p));
    p.addEventListener('error', () => { p.hidden = true; });
    if (p.complete) fit(p);
  });
  const artAsked = new Set();
  const loadArt = i => {
    if (artAsked.has(i) || !pics[i]) return;
    artAsked.add(i);
    resolveBackdrop(hero[i]).then(url => {
      if (!url || !live()) return; // a miss keeps the cover and its blurred copy
      carouselArt.set(backdropKey(hero[i]), url);
      if (pics[i].getAttribute('src') !== img(url)) pics[i].src = img(url);
      pics[i].hidden = false;
    }).catch(() => {});
  };
  // Netflix's billboard: a moment on the picture, then the anime's trailer plays muted over it, and when it ends the next slide comes
  let trailerT, muted = true, trailerWait = 0;
  const stopTrailer = () => { trailerWait = 0; clearTimeout(trailerT); if (!live()) return; $('.hero .tv')?.remove(); $('.hero')?.classList.remove('trailing'); $('.hero-mute').hidden = true; };
  const cmd = func => $('.hero .tv iframe')?.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: '' }), 'https://www.youtube.com');
  const startTrailer = async (i, version, lookup) => {
    const h = hero[i];
    if (!/^#\/(title|cinema)\//.test(h.info) || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
    const id = await lookup;
    if (!live() || version !== slideVersion || cur !== i) return;
    if (!id) { trailerWait = 0; return; }
    muted = true;
    $('.hero').insertAdjacentHTML('beforeend', `<div class="tv"><iframe tabindex="-1" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin"
      src="https://www.youtube.com/embed/${id}?autoplay=1&mute=1&controls=0&disablekb=1&fs=0&iv_load_policy=3&modestbranding=1&playsinline=1&rel=0&enablejsapi=1${location.protocol.startsWith('http') ? '&origin=' + encodeURIComponent(location.origin) : ''}"></iframe></div>`);
    const f = $('.hero .tv iframe');
    f.onload = () => f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1 }), 'https://www.youtube.com'); // it answers with its state
    trailerT = setTimeout(stopTrailer, 20000); // never started (blocked, a removed video): the picture stays
  };
  const show = i => {
    const was = cur;
    cur = (i + hero.length) % hero.length;
    stopTrailer();
    const version = ++slideVersion, h = hero[cur];
    state.active = h.info;
    const lookup = trailerId(h).catch(() => '');
    const auto = store.prefs.heroTrailer !== false && /^#\/(title|cinema)\//.test(h.info) && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;
    if (auto) { trailerWait = Date.now() + 20000; trailerT = setTimeout(() => startTrailer(cur, version, lookup), 2500); }
    trailerId(hero[(cur + 1) % hero.length]).catch(() => {}); // ready before the next slide's picture delay ends
    loadArt(cur); loadArt((cur + 1) % hero.length);
    // the one leaving keeps its zoom going while it fades (dropping it snapped the picture back mid-fade: a flicker)
    document.querySelectorAll('.hero .slide').forEach((s, j) => { s.classList.toggle('on', j === cur); s.classList.toggle('out', j === was && j !== cur); });
    document.querySelectorAll('.dots i').forEach((s, j) => s.classList.toggle('on', j === cur));
    $('.hero .info').innerHTML = `<h2>${esc(h.title)}</h2><p dir="auto">${esc(h.desc)}</p>
      <div class="actions">${h.play ? `<a class="btn play" href="${esc(h.play)}">${ICON.play} ${t('play')}</a>` : ''}
      <a class="btn ghost" href="${esc(h.info)}">${ICON.info} ${t('moreInfo')}</a><button class="btn ghost hero-trailer" hidden>${ICON.play} ${t('trailer')}</button></div>`;
    if (/^#\/(title|cinema)\//.test(h.info)) Ratings.english({ title: h.title, year: h.year, type: h.info.startsWith('#/cinema/') ? 'cinema' : 'anime', path: decodeURIComponent(h.info.slice(1)) }, $('.hero .info p')); // as on its page
    lookup.then(id => {
      if (!id || !live() || version !== slideVersion) return;
      const button = root.querySelector('.hero-trailer');
      button.hidden = false; button.onclick = () => showTrailer('https://www.youtube.com/embed/' + id + '?autoplay=1');
    });
  };
  if (hero.length) {
    show(cur);
    $('.dots').onclick = e => e.target.dataset.i && (show(+e.target.dataset.i), restart());
    const restart = () => { clearInterval(heroTimer); heroTimer = setInterval(() => !live() || $('.hero .info :focus') || $('.hero.trailing') || trailerWait > Date.now() || show(cur + 1), 8000); }; // not under a TV remote's ring: its button would vanish
    restart();
    const sound = () => { $('.hero-mute').innerHTML = SOUND[+!muted]; };
    $('.hero-mute').onclick = () => { muted = !muted; cmd(muted ? 'mute' : 'unMute'); sound(); };
    removeEventListener('message', heroMsg);
    addEventListener('message', heroMsg = e => {
      const tv = $('.hero .tv');
      if (!live() || !tv || e.origin !== 'https://www.youtube.com' || e.source !== tv.firstChild.contentWindow) return;
      let d; try { d = JSON.parse(e.data); } catch { return; }
      if (d.event === 'onReady') { cmd('mute'); cmd('playVideo'); }
      tv.dur = d.info?.duration || tv.dur;
      // the channel's end screen (its logo, other videos, playlists) covers the last 5-20 s whatever the embed asks, and only videos
      // over 25 s have one: the next slide comes before it
      if (tv.dur > 25 && d.info?.currentTime > tv.dur - 20) { stopTrailer(); show(cur + 1); restart(); return; }
      const s = d.event === 'onStateChange' ? d.info : d.info?.playerState;
      if (s === 1) { trailerWait = 0; clearTimeout(trailerT); tv.classList.add('on'); $('.hero').classList.add('trailing'); $('.hero-mute').hidden = false; sound(); }
      else if (s === 2) { tv.classList.remove('on'); if (!document.hidden) cmd('playVideo'); } // paused by the browser (autoplay rules): its pause screen (title, more videos) never shows, the picture does till it plays again
      else if (s === 0 || d.event === 'onError') { stopTrailer(); if (s === 0) { show(cur + 1); restart(); } }
    });
    // swipe to the next / previous slide (the way pages turn: right to left is next, the other way in Arabic)
    let x0, y0;
    $('.hero').addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    $('.hero').addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return; // a tap, or scrolling the page
      show(cur + ((dx < 0) === (document.dir !== 'rtl') ? 1 : -1));
      restart();
    });
  }
}
const animeHero = d => d.hero.map(h => ({ ...h, info: '#/title' + h.path, play: h.watch && playHash(h.watch) }));
// section chips under the slider
const chips = links => `<div style="padding-inline:var(--gutter)"><div class="fchips">${links.map(([label, href]) => `<a class="fchip" href="${href}">${label}</a>`).join('')}</div></div>`;
const animeRowList = d => {
  let ranked = false;
  const hasSeriesTop = d.rows.some(r => r.title === 'أكثر الأنميات مشاهدة');
  return d.rows.map(r => {
    const isMost = SECTIONS[r.title]?.includes('Most Viewed');
    const top = isMost && !ranked && (!hasSeriesTop || r.title === 'أكثر الأنميات مشاهدة');
    if (top) ranked = true;
    return row(r.title, r.items, '#/section/' + encodeURIComponent(r.title), top);
  });
};
const animeRows = d => animeRowList(d).sort((a, b) => Number(isTop(b)) - Number(isTop(a))).join('');
// one row from each list in turn (anime, films, manga, novels, anime...), so no section buries the others.
const isTop = h => h.includes('class="row top10"');
// interleave one row from each section in turn, keeping Top 10 rows spaced apart
const interleave = lists => {
  const out = [];
  for (let i = 0; lists.some(l => i < l.length); i++) lists.forEach(l => l[i] && out.push(l[i]));
  return out.join('');
};

// Home: focused personal hub — resume, list, then 1–2 curated rows per section (full catalogs live in each tab).
async function home(force) {
  const hash = location.hash;
  const kinds = ['anime', 'manga', 'cinema', 'cinema', 'novels'];
  const [d, hot, films, foreign, novels] = (await firstSections([
    () => scraper.home(force),
    () => load('mangaList', mUrl('series/', { is_hot:true, page_size:30 }), force),
    () => edList('all', 1, force),
    () => edList('english', 1, force),
    () => api.web ? nvLoad('/novels', { language: 'ar', limit: 24, sort: 'trending' }, force) : null,
  ].map((f, i) => wants(kinds[i]) ? f : () => Promise.reject(new Error('off'))))).map((v, i) => wants(kinds[i]) ? v : null);
  const scored = [...new Map([...films?.items || [], ...foreign?.items || []].map(c => [c.path, c])).values()].filter(c => +c.rating).sort((x, y) => y.rating - x.rating).slice(0, 10);
  if (location.hash !== hash) return;
  const m = (hot?.items || []).slice(0, 3).map(c => ({ banner: c.poster, title: c.title, desc: c.desc || '', info: '#' + c.path }));
  const f = (films?.items || []).slice(0, 3).map(c => ({ banner: c.poster, title: c.title, year: c.year, desc: c.desc || '', info: edHref(c.path.slice('/cinema/'.length)) }));
  const a = d ? animeHero(d).slice(0, 3) : [];
  const hero = [...Array(3)].flatMap((_, i) => [a[i], m?.[i], f?.[i]]).filter(Boolean);
  // Anime on Home: pick one Top 10 (preferring series over duplicate episodes) + one fresh regular row
  const aTop = d?.rows.find(r => r.title === 'أكثر الأنميات مشاهدة') || d?.rows.find(r => SECTIONS[r.title]?.includes('Most Viewed'));
  const aFresh = d?.rows.find(r => r !== aTop && !SECTIONS[r.title]?.includes('Most Viewed'));
  const animeCurated = [
    aTop ? row(aTop.title, aTop.items, '#/section/' + encodeURIComponent(aTop.title), true) : '',
    aFresh ? row(aFresh.title, aFresh.items, '#/section/' + encodeURIComponent(aFresh.title)) : '',
  ].filter(Boolean);
  heroPage(hero, `
      ${row(t('continueWatching'), continued(['anime', 'cinema', 'manga', 'novel'].filter(k => wants(k === 'novel' ? 'novels' : k))))}
      ${row(t('myList'), Object.values(store.list).sort((a, b) => b.at - a.at), '#/list')}
      ${interleave([
        animeCurated,
        [row(t('cinema'), dubbed(films?.items), '#/cinema'), scored.length > 4 ? row(t('homeTopMovies'), dubbed(scored), '#/cinema', true) : ''].filter(Boolean),
        [row(t('homeHotManga'), hot?.items, '#/manga/browse/1?is_hot=true')].filter(Boolean),
        [row(t('homeNovels'), novels?.data?.map(nvCard), '#/novels')].filter(Boolean)])}`, () => home(true));
}

// Anime: witanime's series, films and schedule
async function animeHome(force) {
  const d = await scraper.home(force);
  heroPage(animeHero(d), `
      ${chips([['series', '#/browse/1'], ['movies', '#/movies/1'], ['schedule', '#/schedule'], ['filter', '#/filter/1']].map(([k, href]) => [t(k), href]))}
      ${row(t('continueWatching'), continued(['anime']))}
      ${animeRows(d)}`, () => animeHome(true));
}

// Infinite scroll: when the end of box's .grid nears the screen, the next page's cards are appended.
// next(n) resolves to page n as { items, pages }; it re-checks at once, so a tall screen keeps filling.
function lazyGrid(box, pages, next) {
  let page = 1;
  if (pages <= page) return;
  const end = document.createElement('div');
  box.append(end);
  const io = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const g = box.querySelector('.grid'), at = g?.children.length;
    g?.insertAdjacentHTML('beforeend', skel(12)); // the next page's place, shimmering while it comes
    const d = await next(++page).catch(() => null);
    if (g) [...g.children].slice(at).forEach(c => c.remove());
    if (!d || !end.isConnected) return; // offline, or the user left the page
    g?.insertAdjacentHTML('beforeend', d.items.map(card).join(''));
    if (d.pages > page) io.observe(end); else end.remove();
  }, { rootMargin: '600px' });
  io.observe(end);
}

// later pages are fetched fresh (force): a background re-check of a cached one would redraw the view from page 1
function listView(label, d, next, refresh) {
  view.innerHTML = `<div class="page"><h1>${esc(t(label))}</h1>${grid(d.items)}</div>`;
  pageRefresh = refresh; // pull down on a phone; every page is also asked again in the background (quietCheck)
  lazyGrid($('.page'), d.pages, next);
}

async function list(kind, force) {
  listView(kind === 'movies' ? t('movies') : t('series'), await scraper[kind](1, force), n => scraper[kind](n, true), () => list(kind, true));
}

// Home rows the site has a full listing for. Rows without one (latest movies) show the row's own items.
const SECTIONS = {
  'الأكثر مشاهدة': '/browse?sort=Most Viewed',
  'أكثر الأنميات مشاهدة': '/browse?sort=Most Viewed',
  'أكثر الأفلام مشاهدة': '/movies?sort=Most Viewed',
  'أشهر أنميات الموسم': '/seasonal',
};
async function section(name, force) {
  const refresh = () => section(name, true);
  if (SECTIONS[name]) return listView(name, await scraper.list(SECTIONS[name], 1, force), n => scraper.list(SECTIONS[name], n, true), refresh);
  if (name === 'أحدث الحلقات') return listView(name, await scraper.newEpisodes(1, force), n => scraper.newEpisodes(n, true), refresh);
  const r = (await scraper.home(force)).rows.find(r => r.title === name);
  if (r?.base) return listView(name, await scraper.list(r.base, 1, force), n => scraper.list(r.base, n, true), refresh); // a row naming its full listing (risto.js)
  listView(name, { items: r?.items || [], pages: 1 }, null, refresh);
}

// the anime schedule, from animeschedule.net: today and the 6 days after, each show at its air time (in the phone's time zone).
// Its timetable runs Monday to Sunday: shows of the days already past this week are listed at their next airing, a week on.
// Its search box turns the day rows into one list of the matching shows, each with its day and time (all of the query's
// words found in the title, any order, accents ignored); the query stays through refreshes and coming back from a show.
let schedQ = '';
async function schedule(force) {
  const shows = await scraper.airTimes(force);
  const fmt = (opts, d) => new Intl.DateTimeFormat(lang, opts).format(d);
  const day = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), today = day(new Date()), days = {};
  for (const s of shows) {
    let at = new Date(s.at);
    if (day(at) < today) at = new Date(+at + 7 * 864e5);
    (days[day(at)] ||= []).push({ ...s, at });
  }
  const when = s => (n => n < 2 ? (r => r[0].toUpperCase() + r.slice(1))(new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }).format(n, 'day'))
    : fmt({ weekday: 'long', day: 'numeric', month: 'short' }, s.at))(Math.round((day(s.at) - today) / 864e5))
    + ' · ' + fmt({ hour: 'numeric', minute: '2-digit' }, s.at) + (s.ep ? ` · ${t('epShort')} ${s.ep}` : '');
  const all = Object.values(days).flat().sort((a, b) => a.at - b.at);
  view.innerHTML = `<div class="page sched"><h1>${t('schedule')}</h1>
    <label class="sched-q">${ICON.search}<input type="search" id="sq" placeholder="${t('schedSearch')}" enterkeyhint="search" autocomplete="off" spellcheck="false" value="${esc(schedQ)}">
      <button type="button" class="search-clr" id="sqx" title="${t('clear')}" aria-label="${t('clear')}">${ICON.x}</button></label>
    <div id="sh"></div></div>
    <div class="rows sched-rows">${Object.keys(days).sort((a, b) => a - b).map(k => row(
      fmt({ weekday: 'long', day: 'numeric', month: 'long' }, new Date(+k)) + (+k === today ? ' · ' + t('today') : ''),
      days[k].sort((a, b) => a.at - b.at).map(s => ({ path: '/airing/' + s.route, type: 'anime', title: s.title, poster: s.poster,
        badge: fmt({ hour: 'numeric', minute: '2-digit' }, s.at) + (s.ep ? ` · ${t('epShort')} ${s.ep}` : '') })))).join('')}</div>`;
  const find = () => {
    const ws = fold(schedQ).split(' ').filter(Boolean), hits = ws.length ? all.filter(s => (f => ws.every(w => f.includes(w)))(fold(s.title))) : [];
    $('.sched-rows').hidden = !!ws.length;
    $('#sh').innerHTML = !ws.length ? '' : hits.length ? `<div class="dls">${hits.map(s => `<a class="dlg" href="#/airing/${esc(s.route)}"><img src="${esc(img(s.poster))}" alt="" loading="lazy">
      <div class="dl-info"><b dir="auto">${esc(s.title)}</b><small>${when(s)}</small></div><span class="chev">${ICON.next}</span></a>`).join('')}</div>`
      : `<div class="empty"><b>${t('schedNone')}</b>${t('schedNoneHint')}</div>`;
  };
  $('#sq').oninput = e => { schedQ = e.target.value; find(); };
  $('#sq').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); }; // done typing: put the keyboard away, keep the results
  $('#sqx').onmousedown = e => e.preventDefault(); // the box keeps focus (and the phone its keyboard)
  $('#sqx').onclick = () => { $('#sq').value = schedQ = ''; find(); $('#sq').focus(); };
  find();
  pageRefresh = () => schedule(true);
}

// a schedule card (#/airing/<animeschedule slug>): its title searched among the anime (witanime may not list it yet, or spell
// it its own way); the page is replaced by the search, so back returns to the schedule
async function airing(route) {
  const s = (await scraper.airTimes().catch(() => [])).find(x => x.route === route);
  location.replace('#/search/' + encodeURIComponent(s?.title || route.replace(/-/g, ' ')) + '?in=anime');
}

// loading placeholders: n cards (their image box already shimmers, see .card .img), and rows of them
const skel = n => Array.from({ length: n }, (_, i) => `<div class="card skel" style="--i:${i}"><div class="img"></div><div class="meta"><span class="bar"></span></div></div>`).join('');
// separate from the real list: placeholders never become selectable or playable episodes.
const epSkeleton = (n = 6) => n > 0 ? `<div class="ep-loading" role="status" aria-label="${t('loadingEpisodes')}">${Array.from({ length: n }, () => '<div class="ep skel ep-skel" aria-hidden="true"><div class="ep-thumb"></div><span><i class="bar"></i><i class="bar"></i></span></div>').join('')}</div>` : '';
// after a server menu's rows while more are still being looked up (play, cinema.js)
const ddSkel = () => `<div class="dd-skel" role="status" aria-label="${t('searchingServers')}"><span></span><span></span></div>`;
const skelRows = n => Array.from({ length: n }, () => `<section class="row"><h3><span class="bar"></span></h3><div class="track">${skel(8)}</div></section>`).join('');

// ---------- search: what the user meant ----------
// The sites match titles literally: "spiderman" doesn't find "Spider-Man", "naurto" finds nothing, and "solo leveling"
// isn't what witanime calls it. What was typed is asked first; when that finds little, it's asked again as the names that
// typo-tolerant title searches suggest (Kitsu for anime and manga, IMDb for films and series) and as its other spellings,
// and everything found is ranked by how close its title is to what was typed or to one of those names.
const fold = s => String(s || '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/ـ/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[٠-٩۰-۹]/g, c => String(c.charCodeAt(0) - (c <= '٩' ? 1632 : 1776))).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// strip request phrasing only at the edges; words inside a title still matter
const searchQuery = q => fold(q).replace(/^(?:(?:please |can you )?(?:search for|find|show me|watch)|(?:ابحث عن|ابحث لي عن|اريد مشاهده|اريد|مشاهده)) +/u, '').replace(/ +(?:مترجم|مدبلج|اون لاين)$/u, '').trim();
// sources alternate between "Ao Ashi 2nd Season" and "Aoashi Season 2"
const searchTitle = q => fold(q).replace(/\b(\d+)(?:st|nd|rd|th)\b/g, '$1')
  .replace(/\b(first|second|third|fourth|fifth|sixth) (season|part|cour)\b/g, (_, n, k) => `${k} ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth'].indexOf(n) + 1}`)
  .replace(/\b(\d+) (season|part|cour)\b/g, '$2 $1').replace(/\b(season|part|cour) ?(\d+)\b/g, '$1 $2');
const searchNumbersMatch = (q, title) => {
  const numbers = searchTitle(title).split(' ');
  return searchTitle(q).split(' ').filter(w => /^\d+$/.test(w)).every(w => numbers.includes(w));
};
// adjacent swapped letters count as one typo ("naurto" -> "naruto")
function wordScore(a, b) {
  if (a === b) return 1;
  if (/^\d+$/.test(a) || /^\d+$/.test(b) || Math.min(a.length, b.length) < 3) return 0;
  if (b.startsWith(a) && a.length >= 3) return .9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  const edits = d[a.length][b.length];
  return edits <= (Math.min(a.length, b.length) >= 6 ? 2 : 1) ? 1 - edits / Math.max(a.length, b.length) : 0;
}
function closeness(q, title) {
  const a = searchTitle(q), b = searchTitle(title);
  if (!a || !b) return 0;
  if (a.replace(/ /g, '') === b.replace(/ /g, '')) return 1;
  const words = a.split(' '), target = b.split(' ');
  // explicit years and season numbers must survive typo correction
  if (words.some(w => /^\d+$/.test(w) && !target.includes(w))) return 0;
  const compact = a.replace(/ /g, '');
  if (target.some((_, i) => {
    let joined = '';
    for (let j = i; j < target.length && joined.length < compact.length; j++) { joined += target[j]; if (joined === compact) return true; }
    return false;
  })) return .96;
  const used = new Set();
  let total = 0;
  for (const w of words) {
    let best = 0, at = -1;
    target.forEach((t, i) => { const score = used.has(i) ? 0 : wordScore(w, t); if (score > best) { best = score; at = i; } });
    if (at < 0) return 0; // every query word must match, even when reordered
    used.add(at); total += best;
  }
  return .96 * total / words.length;
}
// search the base title too: literal site search cannot resolve spacing and season wording together
const spellings = q => {
  const canonical = searchTitle(q), base = canonical.replace(/\b(?:season|part|cour) \d+\b/g, '').replace(/ +/g, ' ').trim();
  const w = canonical.split(' ').filter(Boolean);
  return [...new Set([base, base.replace(/ /g, ''), canonical, w.join('-'), w.join(''), ...w.filter(x => x.length >= 4 && !['season', 'part', 'cour'].includes(x)).sort((a, b) => b.length - a.length).slice(0, 1)])].filter(Boolean);
};
// each suggestion: a title's names (Kitsu's: canonical, English, romaji: "Solo Leveling" is "Ore dake Level Up na Ken")
const kitsu = async (kind, q) => (JSON.parse(await api.fetch(`https://kitsu.io/api/edge/${kind}?${new URLSearchParams({ 'filter[text]': q, 'page[limit]': 3, [`fields[${kind}]`]: 'canonicalTitle,titles' })}`)).data || [])
  .map(a => [a.attributes.canonicalTitle, a.attributes.titles?.en, a.attributes.titles?.en_jp]);
const SUGGEST = {
  anime: q => kitsu('anime', q), manga: q => kitsu('manga', q),
  film: async q => (JSON.parse(await api.fetch(`https://v3.sg.media-imdb.com/suggestion/x/${encodeURIComponent(fold(q))}.json`)).d || [])
    .filter(x => /^(movie|tv)/.test(x.qid || '')).map(x => [x.l]),
};
const suggested = new Map(); // kind|query -> its suggested names (a promise), for this run
// only titles one of whose names is near what was typed (IMDb also lists whatever's popular)
const suggest = (kind, q) => {
  const k = kind + '|' + fold(q);
  if (!suggested.has(k)) suggested.set(k, SUGGEST[kind](q).then(l => [...new Set(l.filter(n => n.some(x => closeness(q, x) >= .65)).flat().filter(Boolean))].slice(0, 4), () => []));
  return suggested.get(k);
};
// ask(text) -> cards; even the source's literal results must match the query or a trusted alias.
async function fuzzySearch(q, kind, ask) {
  q = searchQuery(q);
  if (!q) return [];
  // a show is one card (edSearch), but each spelling is its own search: a season or latest episode one of them found
  // gives way to the grouped card (seasons counted), else to a season over an episode
  const key = c => edShowKey(c) || c.path, rank = c => /^\/cinema\/episode\//.test(c.path) ? 0 : c.badge && /^\/cinema\//.test(c.path) ? 2 : 1;
  const found = new Map(), add = l => (l || []).forEach(c => (!found.has(key(c)) || rank(c) > rank(found.get(key(c)))) && found.set(key(c), c));
  const sugP = suggest(kind, q); // asked alongside what was typed: when that finds little, the names are already here
  add(await ask(q).catch(() => []));
  let names = [q];
  if ([...found.values()].filter(x => closeness(q, x.title) >= .6).length < 3) {
    const sug = await sugP;
    names = [q, ...sug];
    const variants = spellings(q);
    const more = [...new Set([...variants.slice(0, 2), ...sug, ...variants.slice(2)])].filter(v => v !== q).slice(0, 7);
    (await Promise.all(more.map(v => ask(v).catch(() => [])))).forEach(add);
  }
  const name = c => c.title.replace(/\s+الموسم\s.*$/, ''); // a show's seasons score alike, and stay in the order they came (cinema.js edSearch)
  const score = c => Math.max(closeness(q, name(c)), ...names.slice(1).map(n => .97 * closeness(n, name(c))));
  return [...found.values()].map(c => ({ c, s: score(c) })).filter(x => x.s >= .62 && searchNumbersMatch(q, x.c.title))
    .sort((a, b) => b.s - a.s || name(a.c).length - name(b.c).length).map(x => x.c); // as close: the shorter title (the show, before its spin-offs)
}

// an anime's franchise: its name before the season, part, film or subtitle. the sites list each season as its own show, so
// "Shingeki no Kyojin: The Final Season Part 2", "… Movie 1: Guren no Yumiya" and "Jujutsu Kaisen 0 Movie" are
// "shingeki no kyojin" and "jujutsu kaisen". ": " with a space: "Re:Zero" is a name, not a subtitle
const franchise = title => {
  const s = String(title).toLowerCase().replace(/\s*[:–]\s.*$|\s+-\s.*$/, '').replace(/الموسم\s+\S+|الجزء\s+\S+/g, '')
    .replace(/\(tv\)|\b(the\s+)?final\s+season\b|\b\d+(st|nd|rd|th)\s+season\b|\bseason\s*\d+\b|\bpart\s*\d+\b|\b(movie|film)\b.*$|\bova\b|\bona\b|\bspecials?\b/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/(\s+\d+)+$/, '');
  return s.length >= 3 ? s : String(title).toLowerCase(); // "86": its own name, not "" shared with every number
};
// one cover per franchise in the results (the title page lists every part: animeParts): named as its shortest title, and
// opening the part watched last, else the closest match (the results come ranked)
const franchises = items => [...Map.groupBy(items, c => franchise(c.title)).values()].map(g => {
  if (g.length < 2) return g[0];
  const pick = [...g].sort((a, b) => (store.history[b.path]?.at || 0) - (store.history[a.path]?.at || 0))[0];
  return { ...pick, title: g.reduce((a, b) => b.title.length < a.title.length ? b : a).title, badge: t('nParts', g.length) };
});

let searchRun = 0;
// #/search/<q>?in=<section>: all: one grid, each section's cards added as its sites answer (first come, first shown);
// ?in=: only that section is asked. novels are the website's only
async function search(q) {
  const run = ++searchRun, hash = location.hash, current = () => run === searchRun && hash === location.hash;
  const IN = /\?in=(anime|manga|cinema|novels)$/, s = q.match(IN)?.[1] || '';
  q = q.replace(IN, '');
  $('#search').q.value = q;
  const tabs = `<div class="fchips">${['', ...INTERESTS.filter(wants)].map(k =>
    `<a class="fchip ${k === s ? 'on' : ''}" href="#/search/${encodeURIComponent(q)}${k && '?in=' + k}">${t(k || 'all')}</a>`).join('')}</div>`;
  const head = `<h1>${esc(t('results', q))} <a class="btn ghost small h1-btn" href="#/filter/1?search=${encodeURIComponent(q)}">${ICON.filter} ${t('filter')}</a></h1>${tabs}`;
  const animeP = () => fuzzySearch(q, 'anime', v => scraper.search(v).then(r => r.items)).then(franchises).catch(() => []);
  const novelsP = limit => nvLoad('/novels', { language: 'ar', limit, search: q }).then(j => j.data.map(nvCard)).catch(() => []);
  if (s) { // one section: a grid
    view.innerHTML = `<div class="page">${head}<div class="grid" id="sres">${skel(12)}</div></div>`;
    if (s === 'anime') { const items = await animeP(); if (current()) view.innerHTML = `<div class="page">${head}${grid(items)}</div>`; return; }
    const html = grid(s === 'novels' ? await novelsP(30) : await moreResults(s === 'manga' && { search: q }, s === 'cinema' && { search: q }, [], true));
    if (current() && $('#sres')) $('#sres').outerHTML = html;
    return;
  }
  view.innerHTML = `<div class="page">${head}<div class="grid" id="sres">${skel(12)}</div></div>`;
  let left = INTERESTS.filter(wants).length;
  // every section's cards ranked together by how close their title is to the query: added as they came, the quickest section
  // (fan novels named after a show) sat above the show itself. near-equal scores keep the sections' order: anime, films, manga, novels
  const found = [];
  const add = sec => items => { // skeletons stay after the cards while a section is still asked
    const g = current() && $('#sres');
    if (!g) return;
    items.forEach(c => found.push({ c, sec, s: Math.round(Math.max(closeness(q, c.title), c.alt ? closeness(q, c.alt) : 0) * 10), at: found.length }));
    found.sort((a, b) => b.s - a.s || a.sec - b.sec || a.at - b.at);
    const an = found.filter(x => !x.sec).map(x => x.c), shown = found.filter(x => x.sec !== 1 || !animeFilm(an, x.c));
    if (!--left && !shown.length) return g.outerHTML = grid([]); // "nothing here" only once every section came back empty
    if (g.querySelector('.card:not(.skel)')) g.classList.add('settled'); // drawn again as more come: the cards already there don't rise in again
    g.innerHTML = shown.map((x, i) => card(x.c, i)).join('') + (left ? skel(4) : '');
  };
  const anime = wants('anime') ? animeP() : Promise.resolve([]);
  if (wants('anime')) anime.then(add(0));
  // films: shown without waiting for the anime search (slow when nothing matches: it tries every spelling); the same title as
  // an anime film is listed once, under anime, by add
  if (wants('cinema')) moreResults(null, { search: q }, [], true).catch(() => []).then(add(1));
  if (wants('manga')) moreResults({ search: q }, null, [], true).catch(() => []).then(add(2));
  if (api.web && wants('novels')) novelsP(12).then(add(3));
}
// manga and film matches, as rows (the search page, and the filter page). mq: a manga browse query (MangaSwat's terms; and:
// more genre ids each card must have), fq: films (see filmQuery in filter.js; { search } alone for the search page); either
// null to leave that section out. egydead's anime films are already dropped by category; this also drops one it filed
// elsewhere when witanime listed the same film (same title, same year). asGrid: the cards of both, unsectioned (the search); filmsHref: the films row title's link
const animeFilm = (anime, c) => anime.some(w => w.type === 'movie' && similar(w.title, c.title) >= .75 && (!w.year || !c.year || w.year === c.year));
async function moreResults(mq, fq, anime = [], asGrid, filmsHref) {
  mq ||= null; fq ||= null; // callers pass `false` for a section left out; `false?.filter` would throw
  const { and = [], ...api } = mq || {}, oq = mq && !and.length && olyQuery(new URLSearchParams(api));
  const ask = (kind, fn, s) => s ? fuzzySearch(s, kind, fn) : fn(); // a search: what was meant too (see fuzzySearch)
  const [m, tm, f, an] = await Promise.all([
    mq && ask('manga', s => load('mangaList', mUrl('series/', { ...api, ...(s && { search: s }), page_size: and.length ? 60 : 20 })).then(r => r.items), api.search).catch(() => null),
    oq && ask('manga', s => olyList({ ...oq, ...(s && { keyword: s }) }).then(r => r.items), oq.keyword).catch(() => null),
    !fq ? [] : fq.search ? ask('film', edSearch, fq.search).catch(() => []) : edList('all', 1).then(l => dubbed(l.items), () => []), anime]); // anime: its cards, or their promise
  const manga = mMerge([m?.filter(c => and.every(g => c.g?.includes(g))), tm]);
  let films = f.filter(c => (!fq.year || c.year === fq.year) && (!fq.type || (fq.type === 'TV') === /^\/cinema\/(serie|season|episode)\//.test(c.path))
    && (!fq.version || fq.version === 'both' || (fq.version === 'dub') === !!c.dub)
    && !animeFilm(an, c));
  if (fq?.genres?.length || fq?.country) { // from each title's page (cached): the first 24 candidates
    films = films.slice(0, 24);
    const pages = await Promise.all(films.map(c => load('edMovie', edUrl(c.path.slice('/cinema/'.length))).catch(() => null)));
    // Arabic spellings vary (أكشن / اكشن, مغامرة / مغامرات): compared without hamzas and spaces, by containment or a shared 4-letter stem
    const ar = s => s.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, '');
    const same = (a, b) => (a = ar(a), b = ar(b), a.includes(b) || b.includes(a) || a.length >= 4 && b.length >= 4 && a.slice(0, 4) === b.slice(0, 4));
    films = films.filter((c, i) => pages[i] && fq.genres.every(g => pages[i].genres.some(x => same(x, g))) && (!fq.country || pages[i].tags.some(x => same(x, fq.country))));
  }
  if (asGrid) return [...manga, ...films];
  return (manga.length ? row(t('manga'), manga, '#/manga/browse/1' + (Object.keys(api).length ? '?' + new URLSearchParams(api) : '')) : '')
    + row(t('cinema'), films, filmsHref || (fq && !fq.search ? '#/cinema/browse/all' : ''));
}

// ---------- downloads ----------
const offlineHash = epPath => '#/offline/' + epPath.replace(/^\/(watch\/)?/, ''); // an anime's /watch/x, or a series' /cinema/episode/x
const mb = n => '\u2066' + (n / 1048576).toFixed(n > 1048576 * 100 ? 0 : 1) + ' MB\u2069'; // isolated LTR, so Arabic lines don't flip it to "MB 393"
// phones: the download service, which keeps the phone awake with its screen off, stays up while anything is downloading or
// waiting its turn, not only during each file: between two files the page looks up the next one's link, and Android won't
// start the service again once the app is in the background
let dlBusy = false;
const saveDownloads = () => {
  const busy = Object.values(store.downloads).some(d => d.state === 'active' || d.state === 'queued');
  if (busy !== dlBusy) { dlBusy = busy; api.downloadHold?.(busy, dlLabels()); }
  persist('downloads');
};
const dlLabels = () => ({ labelActive: t('dlNotifActive'), labelMany: t('dlNotifMany'), labelPreparing: t('dlPreparing') });

// the hosts the app can download from itself (see main.js); none on the website (web.js), whose tab can't keep files
const inAppHost = label => !!(api.download || api.downloadEnqueue) && MediaHosts.supports(label);
// Each show (an anime, a manga series) has its own queue: one episode/chapter at a time, oldest first, while
// different shows download side by side. A show can be paused on its own; Pause all holds every show.
const held = show => store.prefs.dlHeld?.[show] ?? !!store.prefs.dlPaused; // a show's own choice beats Pause all
function startDownload(item, quality = item.quality || store.prefs.dlQuality) {
  if (api.web) return WebDownloads.downloadVideo([{...item,quality}]);
  const cur = store.downloads[item.id];
  if (cur?.state === 'active' || cur?.state === 'done') return toast(t(cur.state === 'done' ? 'dlDone' : 'dlActive'));
  const wait = held(item.show), busy = Object.values(store.downloads).some(d => d.show === item.show && d.state === 'active');
  store.downloads[item.id] = { ...item, host: item.host || store.prefs.dlHost, quality, state: wait ? 'paused' : 'queued', received: 0, total: 0, at: Date.now() };
  saveDownloads(); drawDownloads();
  toast(t(wait ? 'dlPausedAll' : busy ? 'dlQueued' : 'dlPreparing'));
  pumpDownloads();
}
document.addEventListener('visibilitychange', () => { // back in the app: anything queued meanwhile goes to the service
  if (document.hidden) return;
  api.downloadHold?.(dlBusy, dlLabels());
  pumpDownloads();
});
async function animeDownloadLinks(epPath, title, alt, ep) {
  const results = await Promise.allSettled([api.downloadLinks(epPath), api.awSources(title, alt || '', ep)]);
  return results.flatMap(r => r.status === 'fulfilled' ? r.value : []);
}
async function runEpisode(d) {
  let links = [];
  try { links = d.kind === 'cinema' ? await edDownloads(d.slug) : (await animeDownloadLinks(d.epPath, d.title, d.alt, d.ep)).filter(l => inAppHost(l.label)); } catch (e) { console.error(e); }
  const rank = l => l.quality === d.quality ? -1 : QUALITY.indexOf(l.quality);
  links.sort((a, b) => rank(a) - rank(b) || Number(b.label === d.host) - Number(a.label === d.host));
  for (const l of links) { // chosen quality first, then best to worst if it fails to start
    if (d.state !== 'active') return; // paused or cancelled while the links were fetched
    try {
      d.quality = l.quality;
      d.file = await api.download(d.id, l.token, `${d.title} EP ${d.ep} ${l.quality}`, { // notification texts
        title: `${d.title} · ${t('episode')} ${d.ep}`, labelActive: t('dlNotifActive'), labelMany: t('dlNotifMany'),
        labelDone: t('dlNotifDone'), labelFailed: t('dlFailed') });
      saveDownloads(); drawDownloads(); toast(t('dlStarted'));
      if (held(d.show)) pauseDownload(d); // paused while it was starting
      return;
    } catch (e) { console.error(e); }
  }
  d.state = 'error';
  toast(t(links.length ? 'dlFailed' : 'dlNoHost'), true);
  throw new Error('no link started');
}

// manga chapters: page images (see download-pages in main.js)
const isManga = d => d.kind === 'manga';
function queueChapters(serie, chapters) { // serie {id, title, poster}, chapters [{id, n}] oldest first
  if (api.web) return WebDownloads.downloadManga(serie,chapters);
  let added = 0;
  const show = '/manga/series/' + serie.id;
  for (const c of chapters) {
    const id = 'manga:' + c.id, cur = store.downloads[id];
    if (cur && cur.state !== 'error' && cur.state !== 'cancelled') continue;
    store.downloads[id] = { id, kind: 'manga', show, chapterId: c.id, title: serie.title, ep: c.n, poster: serie.poster,
      state: held(show) ? 'paused' : 'queued', received: 0, total: 0, at: Date.now() + added++ };
  }
  saveDownloads();
  toast(added ? t('dlQueuedN', added) : t('dlDone'));
  drawDownloads();
  pumpDownloads();
}
async function runChapter(d) {
  const c = await mChapter(d.chapterId, true); // a download: not tied to the page shown
  if (!c.images.length) throw new Error('no pages');
  if (d.state !== 'active') return; // paused or cancelled while the chapter loaded
  d.total = c.images.length;
  d.meta = { prev: c.prev, next: c.next }; // to keep reading offline
  d.file = await api.downloadPages(d.id, c.images, [d.title, 'Chapter ' + d.ep], {
    title: `${d.title} · ${t('chapter')} ${d.ep}`, labelActive: t('dlNotifActive'), labelMany: t('dlNotifMany'), labelDone: t('dlNotifDone'), labelFailed: t('dlFailed') });
  saveDownloads();
}

// Phones: the queue runs in the download service (DownloaderPlugin.enqueue), which carries on with the screen off; this
// page was stopped there, and the next file sat at "Preparing download…" until the app was opened. The page hands it
// each item as soon as it's queued, then fetches every item's sources ahead of time, a few at once (a chapter's page
// images, an episode's file link), so the service needn't between files. It looks up any it reaches first itself.
const dlSent = new Set(), dlFetched = new Set(); // ids handed to the service; those whose sources it has (or that failed here)
const dlFetching = { pages: 0, episode: 0 }; // in flight: chapters 3 at once; episodes one by one (witanime answers only for the episode page its session loaded last)
const dlJob = d => isManga(d)
  ? { id: d.id, show: d.show, kind: 'pages', chapterId: String(d.chapterId), folder: [d.title, 'Chapter ' + d.ep],
    title: `${d.title} · ${t('chapter')} ${d.ep}`, labelDone: t('dlNotifDone'), labelFailed: t('dlFailed') }
  : { id: d.id, show: d.show, kind: 'episode', epPath: d.epPath, quality: d.quality || '', name: `${d.title} EP ${d.ep}`,
    title: `${d.title} · ${t('episode')} ${d.ep}`, labelDone: t('dlNotifDone'), labelFailed: t('dlFailed') };
async function dlSources(d) {
  if (isManga(d)) {
    const c = await mChapter(d.chapterId, true);
    d.meta = { prev: c.prev, next: c.next }; // to keep reading offline
    return c.images.length ? { urls: c.images } : {};
  }
  const links = (await animeDownloadLinks(d.epPath, d.title, d.alt, d.ep)).filter(l => inAppHost(l.label));
  links.sort((a, b) => (a.quality === d.quality ? -1 : QUALITY.indexOf(a.quality)) - (b.quality === d.quality ? -1 : QUALITY.indexOf(b.quality)) || Number(b.label === d.host) - Number(a.label === d.host));
  for (const l of links) { try { return { url: await api.downloadUrl(l.token), quality: l.quality }; } catch (e) { console.error(e); } }
  return {};
}
// episode or chapter 1 first, up to the last: a batch is added in the same millisecond, so the time added only breaks ties
const dlOrder = (a, b) => parseFloat(a.ep) - parseFloat(b.ep) || a.at - b.at;
function prefetch() {
  for (;;) {
    const d = Object.values(store.downloads).filter(d => dlSent.has(d.id) && !dlFetched.has(d.id) && d.state === 'queued'
      && (isManga(d) ? dlFetching.pages < 3 : !dlFetching.episode)).sort(dlOrder)[0];
    if (!d) return;
    const k = isManga(d) ? 'pages' : 'episode';
    dlFetched.add(d.id); dlFetching[k]++;
    dlSources(d).then(src => dlSent.has(d.id) && Object.keys(src).length && api.downloadEnqueue({ ...dlJob(d), ...src }), e => console.error(e))
      .finally(() => { dlFetching[k]--; prefetch(); });
  }
}
// starts the next waiting item of every show that isn't paused and has nothing downloading (phones: see dlSent)
function pumpDownloads() {
  if (api.web) return; // only native apps have an in-app download queue
  if (api.downloadEnqueue) {
    for (const d of Object.values(store.downloads).filter(d => d.state === 'queued' && !held(d.show) && !dlSent.has(d.id)).sort(dlOrder)) {
      dlSent.add(d.id);
      api.downloadEnqueue(dlJob(d));
    }
    return prefetch();
  }
  const shows = {};
  for (const d of Object.values(store.downloads)) (shows[d.show] ||= []).push(d);
  for (const [show, items] of Object.entries(shows)) {
    if (held(show) || items.some(d => d.state === 'active')) continue;
    const d = items.filter(d => d.state === 'queued').sort(dlOrder)[0];
    if (!d) continue;
    d.state = 'active'; d.received = 0; d.total = 0;
    drawDownloads();
    (isManga(d) ? runChapter(d) : runEpisode(d)).catch(e => {
      console.error(e);
      if (d.state === 'active') d.state = 'error';
      saveDownloads(); drawDownloads();
      pumpDownloads();
    });
  }
}

// Pausing stops active transfers and holds everything waiting ('paused') until resumed, which queues them again.
// ponytail: a stopped episode restarts from 0 (the file is unzipped while it streams, so no byte-range resume).
function pauseDownload(d) {
  if (d.state === 'active' || dlSent.has(d.id)) api.downloadCancel(d.id); // (phones: a waiting one leaves the service's queue)
  d.state = 'paused'; d.received = 0;
  dlSent.delete(d.id); dlFetched.delete(d.id);
}
function setHeld(items, on) {
  if (on) items.filter(d => d.state === 'active' || d.state === 'queued').forEach(pauseDownload);
  else items.filter(d => d.state === 'paused').forEach(d => d.state = 'queued');
  persist('prefs'); saveDownloads(); drawDownloads();
  if (!on) pumpDownloads();
}
function setDlPaused(on) { // Pause all / Resume all: every show, dropping their own choices
  store.prefs.dlPaused = on; store.prefs.dlHeld = {};
  setHeld(Object.values(store.downloads), on);
}
function setShowPaused(show, on) {
  (store.prefs.dlHeld ||= {})[show] = on;
  setHeld(Object.values(store.downloads).filter(d => d.show === show), on);
}

api.onDownload(p => {
  const d = store.downloads[p.id];
  if (!d) return;
  if (d.state === 'paused' && p.state !== 'done') return; // the stopped transfer reporting in (progress, then 'cancelled')
  const changed = d.state !== p.state;
  if (p.state !== 'active') { dlSent.delete(p.id); dlFetched.delete(p.id); } // out of the service: queued again (retry) goes back in
  Object.assign(d, p);
  if (changed) {
    saveDownloads();
    if (p.state === 'done' && !immersed) toast(t('dlFinished', `${d.title} ${isManga(d) ? t('chapter') : t('ep')} ${d.ep}`));
    if (p.state === 'error') toast(t('dlFailed'), true);
    if (p.state !== 'active') pumpDownloads(); // that show's next one
  }
  drawDownloads(changed ? null : d);
});

// #/downloads: one card per anime/manga; #/downloads/<show path>: that one's episodes or chapters
const dlStatus = d => {
  const pct = d.total ? Math.floor(d.received / d.total * 100) : 0;
  if (d.state === 'active') return !d.total ? t('dlPreparing') : isManga(d) ? `${t('pagesOf', d.received, d.total)} · ${pct}%` : `${mb(d.received)} / ${mb(d.total)} · ${pct}%`;
  if (d.state === 'done') return t('offline') + (d.total ? ' · ' + (isManga(d) ? t('pagesN', d.total) : mb(d.total)) : '');
  return { queued: t('dlQueued'), paused: t('dlPaused'), error: t('dlFailed'), cancelled: t('dlCancelled') }[d.state] || '';
};
const dlKind = d => t(isManga(d) ? 'manga' : d.kind === 'cinema' ? 'cinema' : 'kindAnime');
const showHref = show => /^\/(manga|cinema|novels)\//.test(show) ? '#' + show : '#/title' + show;
const dlGroups = () => {
  const g = {};
  for (const d of Object.values(store.downloads)) (g[d.show] ||= []).push(d);
  return Object.entries(g).map(([show, items]) => ({ show, items, at: Math.max(...items.map(d => d.at)) })).sort((a, b) => b.at - a.at);
};
const dlRow = d => {
  const pct = d.total ? Math.floor(d.received / d.total * 100) : 0;
  const btn = (act, icon, label, cls = '') => `<button class="icon-btn ${cls}" data-act="${act}" title="${label}">${icon}</button>`;
  return `<div class="dl ${d.state}" data-id="${esc(d.id)}" data-pick="${esc(d.id)}">
    <div class="dl-info"><b>${isManga(d) ? t('chapter') : t('episode')} ${esc(d.ep)}${d.quality ? `<span class="dl-q">${esc(d.quality)}</span>` : ''}${isManga(d) && store.mangaSeen[d.chapterId] === 2 ? `<i class="rd-badge">${t('chRead')}</i>` : ''}</b>
      ${d.state === 'active' ? `<div class="dl-bar"><i style="width:${pct}%"></i></div>` : ''}<small class="dl-st" dir="auto">${dlStatus(d)}</small></div>
    <div class="dl-actions">${d.state === 'done' ? btn('play', isManga(d) ? ICON.eye : ICON.play, isManga(d) ? t('read') : t('play'), 'go') : ''}${d.state === 'error' || d.state === 'cancelled' ? btn('retry', ICON.refresh, t('retry')) : ''}
      ${(w => btn(w ? 'cancel' : 'delete', w ? ICON.x : ICON.trash, w ? t('cancel') : t('del')))(['active', 'queued', 'paused'].includes(d.state))}</div>
  </div>`;
};
const removeDownload = async d => {
  if (d.state === 'active' || dlSent.has(d.id)) api.downloadCancel(d.id);
  if (d.file) await api.downloadDelete(d.file).catch(() => {});
  delete store.downloads[d.id];
};
const pending = items => items.some(d => ['active', 'queued', 'paused'].includes(d.state));
// one show's Pause / Resume: on its row in the list and on its own page, while it has anything left to download
const showToggle = (show, items, cls = '') => !pending(items) ? ''
  : `<button class="icon-btn dl-show ${cls}" data-show="${esc(show)}" title="${t(held(show) ? 'showResume' : 'showPause')}" aria-label="${t(held(show) ? 'showResume' : 'showPause')}">${held(show) ? ICON.download : ICON.pause}</button>`;
// Pause all / Resume all, in the downloads list's title (a show's own page has just its own toggle): shown while anything is downloading, waiting or paused
const dlToggle = () => !Object.values(store.downloads).some(d => ['active', 'queued', 'paused'].includes(d.state)) ? ''
  : `<button class="btn ghost small h1-btn" id="dlPause">${store.prefs.dlPaused ? ICON.play + ' ' + t('resumeAll') : ICON.pause + ' ' + t('pauseAll')}</button>`;
// download rows' actions, on one (its buttons, its long-press menu) or several picked: also marking them read / watched
const dlSeen = d => (isManga(d) ? store.mangaSeen[d.chapterId] === 2 : !!store.seen[d.epPath]);
const failedDl = d => d.state === 'error' || d.state === 'cancelled';
async function dlAct(ds, act) {
  if (act === 'play') return void (location.hash = isManga(ds[0]) ? '#/manga/read/' + ds[0].chapterId : offlineHash(ds[0].epPath));
  if (act === 'delete') {
    const d = ds[0], what = ds.length > 1 ? t('confirmDelN', ds.length) : t('confirmDel', `${d.title} · ${t(isManga(d) ? 'chapter' : 'episode')} ${d.ep}`);
    if (!await confirmSheet(what, t('confirmDelHint'), t('del'))) return;
  }
  for (const d of ds) {
    const [k, id, v] = isManga(d) ? ['mangaSeen', d.chapterId, 2] : ['seen', d.epPath, 1];
    if (act === 'seen') store[k][id] = v;
    if (act === 'unseen') delete store[k][id];
    if (act === 'cancel') {
      if (d.state === 'active' || dlSent.has(d.id)) api.downloadCancel(d.id);
      if (d.state === 'queued' || d.state === 'paused') { d.state = 'cancelled'; dlSent.delete(d.id); }
    }
    if (act === 'retry' && failedDl(d)) d.state = held(d.show) ? 'paused' : 'queued';
    if (act === 'delete') await removeDownload(d);
  }
  if (act === 'seen' || act === 'unseen') { persist('seen'); persist('mangaSeen'); }
  saveDownloads(); drawDownloads();
  if (act === 'retry') pumpDownloads();
}
const dlActs = (ds, one) => {
  const m = isManga(ds[0]), seen = one && dlSeen(ds[0]);
  return [
    one && ds[0].state === 'done' && ['play', m ? t('read') : t('play')],
    (!one || !seen) && ['seen', t(m ? 'markRead' : 'markWatched')],
    (!one || seen) && ['unseen', t(m ? 'markUnread' : 'markUnwatched')],
    ds.some(failedDl) && ['retry', t('retry')],
    ds.some(d => pending([d])) && ['cancel', t('cancel')],
    ['delete', t(one ? 'delDownload' : 'delDownloads')],
    one && ['select', t('select')],
  ].filter(Boolean);
};
function drawDownloads(only) {
  if (!location.hash.startsWith('#/downloads')) return;
  view.onclick = e => {
    if (e.target.closest('#dlPause')) return setDlPaused(!store.prefs.dlPaused);
    const b = e.target.closest('.dl-show');
    if (b) { e.preventDefault(); setShowPaused(b.dataset.show, !held(b.dataset.show)); } // inside the show's link on the list
  };
  const key = decodeURIComponent(location.hash.slice('#/downloads'.length)); // '' or a show path like /anime/naruto
  const row = only && document.querySelector(`.dl[data-id="${CSS.escape(only.id)}"]`);
  if (row) { // progress tick: just that row
    row.querySelector('.dl-bar i')?.style.setProperty('width', (only.total ? only.received / only.total * 100 : 0) + '%');
    row.querySelector('.dl-st').textContent = dlStatus(only);
    return;
  }
  const groups = dlGroups();
  if (!key) {
    view.innerHTML = `<div class="page"><h1>${t('downloads')} ${dlToggle()}</h1>${groups.length ? `${selBar()}<div class="dls">${groups.map(({ show, items }) => {
      const d0 = items[0], done = items.filter(d => d.state === 'done').length, act = items.filter(d => ['active', 'queued', 'paused'].includes(d.state));
      const r = act.reduce((s, d) => s + d.received, 0), tot = act.reduce((s, d) => s + d.total, 0);
      return `<a class="dlg" data-pick="${esc(show)}" href="#/downloads${esc(show)}"><img src="${esc(img(d0.poster))}" alt="">
        <div class="dl-info"><b dir="auto">${esc(d0.title)}</b>
          <small>${dlKind(d0)} · ${isManga(d0) ? t('chCount', done) : t('epCount', done)}${act.length ? ' · ' + t('dlActiveN', act.length) : ''}</small>
          ${act.length ? `<div class="dl-bar"><i style="width:${tot ? r / tot * 100 : 0}%"></i></div>` : ''}</div>
        ${showToggle(show, items)}<span class="chev">${ICON.next}</span></a>`;
    }).join('')}</div>` : emptyState(ICON.download, t('noDownloads'), t('noDownloadsHint'))}</div>`;
    if (!groups.length) return;
    // shows, one or several (long-press one, or pick them): pause / resume what they have left, delete all they have
    const of = shows => groups.filter(g => shows.includes(g.show));
    const acts = (shows, one) => (gs => [
      gs.some(g => pending(g.items) && !held(g.show)) && ['pause', t('showPause')],
      gs.some(g => pending(g.items) && held(g.show)) && ['resume', t('showResume')],
      ['delete', t('deleteAll')],
      one && ['select', t('select')],
    ].filter(Boolean))(of(shows));
    const run = async (v, shows) => {
      if (v === 'select') return start(shows[0]);
      if (v !== 'delete') return of(shows).forEach(g => setShowPaused(g.show, v === 'pause'));
      const items = of(shows).flatMap(g => g.items);
      if (!await confirmSheet(t('confirmDelN', items.length), t('confirmDelHint'), t('deleteAll'))) return;
      for (const d of items) await removeDownload(d);
      saveDownloads(); drawDownloads();
    };
    const start = selectable($('.dls'), () => groups.map(g => g.show), acts, run);
    pagePress = ['.dlg', a => pickSheet(of([a.dataset.pick])[0].items[0].title, acts([a.dataset.pick], true), '', v => run(v, [a.dataset.pick]))];
    return;
  }
  const items = (groups.find(g => g.show === key)?.items || []).sort((a, b) => parseFloat(a.ep) - parseFloat(b.ep) || a.at - b.at);
  if (!items.length) return location.replace('#/downloads');
  const d0 = items[0], size = items.filter(d => d.state === 'done' && !isManga(d)).reduce((s, d) => s + d.total, 0);
  view.innerHTML = `<div class="page"><h1><a class="h1-back" href="#/downloads" aria-label="${t('back')}">${ICON.back}</a>${t('downloads')}</h1>
    <div class="dl-hero"><img src="${esc(img(d0.poster))}" alt="">
      <div><a class="dl-title" href="${esc(showHref(key))}" dir="auto">${esc(d0.title)}</a>
        <small>${dlKind(d0)} · ${isManga(d0) ? t('chCount', items.length) : t('epCount', items.length)}${size ? ' · ' + mb(size) : ''}</small></div>
      ${showToggle(key, items)}<button class="icon-btn" id="delAll" title="${t('deleteAll')}" aria-label="${t('deleteAll')}">${ICON.trash}</button></div>
    ${selBar()}<div class="dls">${items.map(dlRow).join('')}</div></div>`;
  const byIds = ids => ids.map(id => store.downloads[id]).filter(Boolean);
  const start = selectable($('.dls'), () => items.map(d => d.id), ids => dlActs(byIds(ids)), (v, ids) => dlAct(byIds(ids), v));
  pagePress = ['.dl', r => {
    const d = store.downloads[r.dataset.id];
    if (d) pickSheet(`${t(isManga(d) ? 'chapter' : 'episode')} ${d.ep}`, dlActs([d], true), '', v => v === 'select' ? start(d.id) : dlAct([d], v));
  }];
  $('#delAll').onclick = async () => {
    if (!await confirmSheet(t('confirmDelAll', items.length), t('confirmDelHint'), t('deleteAll'))) return;
    for (const d of items) await removeDownload(d);
    saveDownloads(); location.replace('#/downloads');
  };
  $('.dls').addEventListener('click', e => {
    const b = e.target.closest('[data-act]'), d = b && store.downloads[b.closest('.dl').dataset.id];
    if (d) dlAct([d], b.dataset.act);
  });
}

function offline(epPath) {
  const d = store.downloads[epPath];
  if (d?.state !== 'done') return location.replace(epPath.startsWith('/cinema/') ? edHref(epPath.slice(8)) : playHash(epPath));
  store.history[d.show] = { show: d.show, ...(d.slug ? { slug: d.slug } : { epPath }), ep: d.ep, title: d.title, poster: d.poster, at: Date.now() }; // a series' entry is by slug (cinema.js)
  persist('history'); // seen waits for the video to actually play (below): opened is not watched
  view.innerHTML = `<div class="player">
    <header>
      <button class="icon-btn" id="back" title="${t('back')}" aria-label="${t('back')}">${ICON.back}</button>
      <div class="ttl"><a href="${esc(showHref(d.show))}">${esc(d.title)}</a><small>${t('episode')} ${esc(d.ep)}</small></div>
      <div class="sp"></div>
      ${api.cast ? `<button class="icon-btn pcast" title="${t('cast')}" aria-label="${t('cast')}">${ICON.cast}</button>` : ''}
      ${skipBtn}
      <span class="chip">${ICON.download} ${t('offline')}</span>
    </header>
    <div class="stage"><video controls autoplay playsinline src="${esc(api.fileSrc(d.file))}" data-file="${esc(d.file)}"></video></div>
    ${playBar(true)}
  </div>`;
  $('#back').onclick = () => (history.length > 1 ? history.back() : (location.hash = '#/downloads'));
  $('.player video')?.addEventListener('playing', () => { if (!store.seen[epPath]) { store.seen[epPath] = 1; persist('seen'); } }, { once: true });
  if (epPath.startsWith('/watch/')) { const v = $('.player video'); skipIntro(d.title, '', d.ep, () => v.currentTime, at => { v.currentTime = at; }); if (!epPath.startsWith('/watch/movie/')) markFiller(d.title, '', d.ep); } // not a film or a series: they aren't on AniSkip
}

// as on Android: a search through the titles, and a chip per kind it holds (none when it holds one). kept while the page redraws
let listKind = '', listQ = '';
const listKindOf = p => /^\/(manga|cinema|novels)\//.exec(p)?.[1] || 'anime'; // (a film from the anime sites is /movie/)
function myList() {
  const all = Object.values(store.list).sort((a, b) => b.at - a.at), nh = Object.keys(store.hidden).length;
  const kinds = ['anime', 'cinema', 'manga', 'novels'].filter(k => all.some(i => listKindOf(i.path) === k));
  if (kinds.length < 2 || !kinds.includes(listKind)) listKind = ''; // its last title gone: back to all
  view.innerHTML = `<div class="page"><h1>${t('myList')}${nh ? ` <a class="btn ghost small h1-btn" href="#/hidden">${ICON.eyeSlash} ${t('openHidden', nh)}</a>` : ''}${all.length ? ` <button type="button" class="btn ghost small h1-btn" id="lclear">${ICON.trash} ${t('clearList')}</button>` : ''}</h1>${!all.length ? emptyState(ICON.bookmark, t('listEmpty'), t('listHint')) : `
    <form class="fsearch" id="lsearch">${ICON.search}<input type="search" enterkeyhint="search" autocomplete="off" placeholder="${t('listSearchPh')}" aria-label="${t('listSearchPh')}" value="${esc(listQ)}"></form>
    ${kinds.length > 1 ? `<div class="fchips" id="lkinds">${['', ...kinds].map(k => `<button type="button" class="fchip list-kind ${k === listKind ? 'on' : ''}" data-k="${k}" aria-pressed="${k === listKind}">${t(k || 'all')}</button>`).join('')}</div>` : ''}
    <div id="lgrid"></div>`}</div>`;
  if (!all.length) return;
  // only the cards: the box keeps its focus and the phone its keyboard while typing.
  // recomputed from the store every time: a removal inside the search must not resurrect on the next keystroke
  const draw = () => { const q = listQ.trim().toLowerCase(), cur = Object.values(store.list).sort((a, b) => b.at - a.at); $('#lgrid').innerHTML = grid(cur.filter(i => (!listKind || listKindOf(i.path) === listKind) && (i.title || '').toLowerCase().includes(q))); };
  $('#lclear').onclick = clearList;
  draw();
  $('#lsearch input').oninput = e => { listQ = e.target.value; draw(); };
  $('#lsearch').onsubmit = e => { e.preventDefault(); e.target.querySelector('input').blur(); }; // done typing: put the keyboard away, keep the results
  if ($('#lkinds')) $('#lkinds').onclick = e => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    listKind = b.dataset.k;
    $('#lkinds').querySelectorAll('[data-k]').forEach(c => { const on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
    draw();
  };
}

// #/hidden: what was long-pressed away, by kind; ✕ (the card's remove button) brings one back
function unhidden() { toast(t('shown')); settingsModal() ? settingsView(settingsModal()) : hiddenView(); } // shown in the desktop's settings modal, or the page
// the hidden cards by kind: the page's, and the settings modal's hidden-items tab (h: its smaller heading there)
function hiddenGrid(h = 'h2') {
  const all = Object.values(store.hidden).sort((a, b) => b.at - a.at).map(x => ({ ...x, rm: 'hidden:' + x.path }));
  const kinds = [['novels', x => x.type === 'novel'], ['anime', x => x.type !== 'novel' && x.type !== 'manga' && x.type !== 'cinema'], ['manga', x => x.type === 'manga'], ['cinema', x => x.type === 'cinema']];
  return all.length ? kinds.map(([k, f]) => (l => l.length ? `<${h}>${t(k)} <small>${l.length}</small></${h}>${grid(l)}` : '')(all.filter(f))).join('')
    : emptyState(ICON.eyeSlash, t('noHidden'), t('hiddenHint'));
}
function hiddenView() {
  view.innerHTML = `<div class="page hidden-page"><h1>${t('hiddenTitle')}</h1><p class="hint">${t('hiddenHint')}</p>${hiddenGrid()}</div>`;
}

// phones: a title's page in two tabs, as the app has it: details (and characters, more like this), then its list (episodes,
// chapters). wide screens show both, one under the other. the list's sections carry data-pane="eps"
let detTab = ['', 'det']; // the tab open and its page's address: a redraw (route(true)) keeps it
const detTabs = (list, n) => `<div class="det-tabs" role="tablist">${[['det', t('details')], ['eps', `${list} <small>${n}</small>`]]
  .map(([k, s]) => `<button role="tab" data-tab="${k}">${s}</button>`).join('')}</div>`;
// a title's top, all four kinds, one part after another: wide screens show them beside the poster, phones lay them out as the native app's
// page (style.css, Screens.kt DetailPage). kinds: its type and status, red under the names there. more: its ⋮ menu there, the same buttons
const detHead = ({ list, banner, poster, blur = false, title, alt, meta = [], kinds = [], views, chips = [], desc, rating = '', play, actions = '', more = '' }) => `
  <div class="det-bar"><button class="icon-btn" id="det-back" aria-label="${t('back')}">${ICON.back}</button><b dir="auto">${esc(title)}</b><button class="icon-btn" id="det-dots" aria-label="${t('more')}">${ICON.dots}</button></div>
  ${list ? detTabs(...list) : ''}
  <div class="det-hero"><div class="bg${blur ? ' blur' : ''}" data-banner="${esc(banner || '')}"></div>
    <div class="det ${poster ? '' : 'bare'}">
      ${poster ? `<img class="poster" src="${esc(poster)}" alt="">` : ''}
      <div class="det-main">
        <div class="det-names">
          <h1 dir="auto">${esc(title)}</h1>${alt ? `<div class="alt" dir="auto">${esc(alt)}</div>` : ''}
          ${meta.length ? `<div class="det-meta">${meta.map(x => `<span><bdi>${esc(x)}</bdi></span>`).join('')}</div>` : ''}
          ${kinds.length ? `<div class="det-kinds">${kinds.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
        </div>
        <div class="det-story">
          <div class="chips">${kinds.map(x => `<span class="chip kind">${esc(x)}</span>`).join('')}${views ? `<span class="chip kind">${t('views', views)}</span>` : ''}${chips.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>
          ${desc ? `<p class="desc" dir="auto">${esc(desc)}</p>` : ''}
        </div>
        <div class="det-do">
          ${rating}
          ${views ? `<span class="det-stat">${ICON.eye}<b>${views}</b></span>` : ''}
          <div class="actions">
            ${play ? `<a class="btn play" href="${esc(play.href)}">${play.icon || ICON.play} ${esc(play.label)}</a>` : ''}
            ${actions}
            <div class="det-more">${more}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
  ${play ? `<a class="btn play det-fab" data-pane="eps" href="${esc(play.href)}">${play.icon || ICON.play} ${esc(play.label)}</a>` : ''}`;
// the ⋮ menu: any tap closes it, on an entry too (toggled by its own button)
document.addEventListener('click', e => e.target.closest('#det-dots') || $('.det-more.open')?.classList.remove('open'));
// a show's seasons (or a franchise's parts) as compact 2:3 cover posters over its episodes: [{ path, title, poster, href }],
// the one open marked. tapping opens that part with episodes still showing, and back leaves the show in one tap
const partsStrip = (head, parts, path) => `<div class="section parts" data-pane="eps"><h2>${head}</h2><div class="fchips parts-covers">${parts.map(s =>
  `<a class="part-card${s.path === path ? ' on' : ''}" href="${esc(s.href)}"${s.path === path ? ' aria-current="page"' : ''}><div class="part-pic">${s.poster ? `<img src="${esc(img(s.poster))}" loading="lazy" decoding="async" alt="" draggable="false">` : ''}</div><span class="part-t" dir="auto" title="${esc(s.title)}">${esc(s.title)}</span></a>`).join('')}</div></div>`;
const wireParts = root => {
  root.querySelectorAll('.parts .part-card').forEach(a => a.onclick = e => { e.preventDefault(); detTab = [new URL(a.href).hash, 'eps']; location.replace(a.href); });
  root.querySelector('.parts .part-card.on')?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
};
// every part of an anime's franchise (franchise()), found by its name: the sites list each season as its own show. in watching
// order: the series, its seasons and parts by number, then specials, then films
async function animeParts(d, path, root) {
  const key = franchise(d.title), found = (await scraper.search(key).catch(() => null))?.items || [], at = s => decodeURIComponent(s);
  // one per title, the open one first: a series' page that opens its first season ("s:+dr-stone") is that season again
  const parts = [...new Map([{ path, title: d.title, poster: d.poster, type: path.startsWith('/movie') ? 'movie' : 'anime' }, ...found.filter(c => franchise(c.title) === key && c.path)]
    .reverse().map(c => [c.title.toLowerCase(), c])).values()];
  if (parts.length < 2 || !root.isConnected) return;
  const n = (s, re) => +(s.match(re)?.[1] || 0);
  const base = parts.reduce((a, b) => b.title.length < a.title.length ? b : a).title; // the label says what differs: "Season 2", "Lost Girls"
  const label = c => c.title.toLowerCase().startsWith(base.toLowerCase()) && c.title.slice(base.length).replace(/^[\s:–-]+/, '') || c.title;
  // a part named by neither season nor part ("Lost Girls", "Ryuusui") is a special, after the seasons
  const order = c => { const s = c.title.toLowerCase(), extra = /\bova\b|\bona\b|special|\+$/.test(s) || c.title !== base && !/season|part|\d/i.test(label(c));
    return [c.type === 'movie' ? 2 : extra ? 1 : 0, n(s, /season\s*(\d+)/) || n(s, /(\d+)(?:st|nd|rd|th)\s+season/) || (/final season/.test(s) ? 90 : 1),
      n(s, /part\s*(\d+)/), n(s, /movie\s*(\d+)/)]; };
  const cmp = (a, b) => { const x = order(a), y = order(b); return x.reduce((r, v, i) => r || v - y[i], 0); };
  const html = partsStrip(t('allParts'), parts.sort(cmp).map(c => ({ path: at(c.path), title: label(c), poster: c.poster || d.poster, href: '#/title' + c.path })), at(path));
  (root.querySelector('[data-pane="eps"]') || root.querySelector('#title-cast')).insertAdjacentHTML('beforebegin', html);
  wireParts(root);
}
function wireDetTabs() {
  const bg = $('.det-hero .bg'), hash = location.hash;
  if (bg) {
    const h = { info: hash, title: $('.det h1')?.textContent || '', alt: $('.det .alt')?.textContent || '', banner: bg.dataset.banner, poster: $('.det .poster')?.getAttribute('src') || '' };
    const paint = url => { if (url && bg.isConnected && location.hash === hash) bg.style.backgroundImage = `url("${String(img(url)).replaceAll('"', '%22')}")`; };
    if (bg.classList.contains('blur')) paint(bg.dataset.banner); // the cover itself, blurred to its colours: no wide art is looked up
    else { paint(heroArt.get(backdropKey(h))); resolveBackdrop(h).then(paint).catch(() => {}); }
  }
  document.body.classList.add('det-open'); // on phones its bar takes the nav's place and the dock goes: route() brings them back
  $('#det-back').onclick = () => history.length > 1 ? history.back() : (location.hash = '#/');
  const more = $('.det-more'), dots = $('#det-dots');
  dots.hidden = ![...more.children].some(b => getComputedStyle(b).display !== 'none');
  dots.onclick = () => more.classList.toggle('open');
  $('.det .desc')?.addEventListener('click', e => e.currentTarget.classList.toggle('more')); // five lines on a phone, the rest on a tap
  const p = $('.det-page'), bs = [...document.querySelectorAll('.det-tabs button')];
  if (!p || !bs.length) return;
  const set = k => { p.dataset.tab = k; detTab = [location.hash, k]; bs.forEach(b => b.setAttribute('aria-selected', b.dataset.tab === k)); };
  set(detTab[0] === location.hash ? detTab[1] : 'det');
  bs.forEach(b => b.onclick = () => { set(b.dataset.tab); scrollTo(0, 0); });
}

// keep the same visible episode (or the section below it) when older rows arrive above it.
function keepEpisodePosition(list, update, reserve = false) {
  const page = list.closest('.det-page'), section = list.closest('[data-pane="eps"]');
  const candidates = [...list.querySelectorAll('[data-pick]'), ...page.querySelectorAll('#title-cast, #title-related')];
  const anchor = candidates.find(el => { const r = el.getBoundingClientRect(); return r.bottom > 96 && r.top < innerHeight; });
  const pick = anchor?.dataset.pick, top = anchor?.getBoundingClientRect().top, y = scrollY;
  const focused = document.activeElement?.closest('#eps [data-pick]')?.dataset.pick;
  if (reserve) section.style.minHeight = section.getBoundingClientRect().height + 'px';
  update();
  const rows = [...list.querySelectorAll('[data-pick]')];
  const next = pick ? rows.find(el => el.dataset.pick === pick) : anchor;
  if (focused) rows.find(el => el.dataset.pick === focused)?.focus({ preventScroll: true });
  const target = next?.isConnected ? scrollY + next.getBoundingClientRect().top - top : y;
  if (Math.abs(target - scrollY) > .5) scrollTo({ top: target, behavior: 'instant' });
}
async function title(path, force) {
  const d = await scraper.details(path, force);
  if (d.path && decodeURIComponent(d.path) !== path) return location.replace('#/title' + d.path); // found under another address (the website's episode cards, risto.js): its own
  const h = store.history[path];
  const type = path.startsWith('/movie') ? 'movie' : 'anime';
  const first = h?.epPath || d.episodes[0]?.path, hasEps = d.episodes.length > 1 || type === 'anime';
  const count = d.episodes.length + (d.episodesPending ? '+' : '');
  view.innerHTML = `<div class="det-page">${detHead({ list: hasEps && [t('episodes'), count], banner: img(d.banner), poster: d.poster && img(d.poster), title: d.title, alt: d.alt,
      chips: [...d.tags.filter(x => !/^\d+\.\d+$/.test(x)), ...d.genres], desc: d.desc, rating: Ratings.slot({title:d.title, alt:d.alt, type:"anime", path}),
      play: first && { href: playHash(first), label: h ? t('resume', h.ep) : t('play') },
      actions: `${api.web && type==='movie' && first ? `<button class="btn ghost" id="web-film-dl">${ICON.download} ${t('downloadShort')}</button>` : ''}
            <button class="btn ghost" id="fav" data-listbtn="${esc(path)}" aria-pressed="${inList(path)}">${inList(path) ? ICON.check + ' ' + t('inList') : ICON.plus + ' ' + t('myList')}</button>`,
      more: `${d.trailer ? `<button class="btn ghost" id="trl">${ICON.play} ${t('trailer')}</button>` : ''}
            ${type === 'anime' ? `<button class="btn ghost" id="grf">${ICON.star} ${t('epRatings')}</button>` : ''}` })}
    ${d.info.length ? `<div class="infos">${d.info.map(([k, v]) => `<div><span>${esc(k)}</span>${esc(v)}</div>`).join('')}</div>` : ''}
    ${hasEps ? `<div class="section" data-pane="eps"><h2>${t('episodes')} <small>${count}</small>
      <div class="ep-tools"><input id="epf" placeholder="${t('jump')}" type="number"><button class="btn ghost small ${store.prefs.hideFiller ? 'on' : ''}" id="hfl" aria-label="${t('hideFiller')}" title="${t('hideFiller')}" aria-pressed="${!!store.prefs.hideFiller}" hidden>${ICON.eyeSlash}</button><button class="btn ghost small" id="rev" aria-label="${t('reverse')}" title="${t('reverse')}">${ICON.sort}</button>
        ${selBtn('btn ghost small')}</div></h2>
      ${selBar()}<div class="eps list" id="eps" aria-busy="${!!d.episodesPending}"></div>
      <div class="ep-pagination"><span id="ep-count" aria-live="polite"></span><button type="button" class="btn ghost" id="ep-more" aria-controls="eps">${t('moreEpisodes')}${ICON.caretDown}</button></div></div>` : ''}
    <section class="section" id="title-cast" hidden></section>
    <div id="title-related">${d.related.length ? row(t('moreLike'), d.related) : ''}</div></div>`;
  wireDetTabs();
  animeParts(d, path, $('.det-page')).catch(() => {}); // an extra: the page stands without it

  CastInfo.mount($('#title-cast'), [d.title, ...(d.alt || '').split(/[,،]/)], 'anime');
  if (type === 'anime') $('#grf').onclick = () => ratingsSheet([d.title, ...(d.alt || '').split(/[,،]/)], '', true);
  const eps = $('#eps'), root = $('.det-page'), hash = location.hash;
  const actionEpisodes = d.episodes.map(e => ({ id: e.path, ep: e.ep }));
  const EPISODE_BATCH = 24;
  let rev = false, info = {}, kinds = {}, episodeLimit = EPISODE_BATCH;
  const matching = (f = $('#epf')?.value) => (rev ? [...d.episodes].reverse() : d.episodes)
    .filter(e => f ? parseFloat(e.ep) === +f // the number itself: 1 is episode 1, not 10-19. Typed, it shows even if hidden
      : !store.prefs.hideFiller || kinds[+e.ep] !== 'filler' || h?.epPath === e.path); // the one left off at stays: mixed ones too, they hold canon
  const shown = () => matching().slice(0, episodeLimit);
  const hi = h ? matching().findIndex(e => e.path === h.epPath) : -1; // carry-on seed: a long show opens on its marker, not 900 rows above it
  if (hi >= EPISODE_BATCH) episodeLimit = Math.ceil((hi + 1) / EPISODE_BATCH) * EPISODE_BATCH;
  const drawEps = () => eps && keepEpisodePosition(eps, () => {
    const visible = shown(), total = matching().length, hh = store.history?.[d.path] || h; // fresh pointer: marking repairs it and the marker must move (d.path, not the route path: the test slice has no path var)
    eps.innerHTML = visible.map(e => epRow(e.ep, { ...info[+e.ep], kind: kinds[+e.ep] }, d.banner || d.poster, playHash(e.path), store.seen[e.path], hh?.epPath === e.path, e.path)).join('')
      + (d.episodesPending ? epSkeleton(Math.max(0, episodeLimit - visible.length)) : '');
    const button = $('#ep-more');
    button.style.visibility = total > visible.length || d.episodesPending ? '' : 'hidden';
    button.disabled = !!d.episodesPending && total <= visible.length;
    $('#ep-count').textContent = d.episodesPending ? t('loadingEpisodes') : `${t('episodesShown', visible.length, total)} · ${t('watchedOf', d.episodes.reduce((n, e) => n + !!store.seen[e.path], 0), d.episodes.length)}`;
  });
  drawEps();
  if (eps) {
    scraper.episodeInfo([d.title, ...(d.alt || '').split(/\s*[,،]\s*/)]).then(i => { info = i; drawEps(); }).catch(() => {}); // names are extras: the numbers stand without them
    const hfl = $('#hfl');
    if (type === 'anime') scraper.filler([d.title, ...(d.alt || '').split(/\s*[,،]\s*/)]).then(k => { kinds = k; hfl.hidden = !Object.values(k).includes('filler'); drawEps(); }).catch(() => {}); // so are these marks
    hfl.onclick = () => { const on = store.prefs.hideFiller = !store.prefs.hideFiller; persist('prefs'); hfl.classList.toggle('on', on); hfl.setAttribute('aria-pressed', on); drawEps(); };
    $('#epf').oninput = () => { episodeLimit = EPISODE_BATCH; eps.closest('[data-pane="eps"]').style.minHeight = ''; drawEps(); };
    $('#ep-more').onclick = () => {
      const before = shown().length; episodeLimit += EPISODE_BATCH; drawEps();
      eps.querySelectorAll('[data-pick]')[before]?.focus({ preventScroll: true });
    };
    $('#rev').onclick = () => { rev = !rev; drawEps(); };
    epActions(eps, actionEpisodes, () => matching().map(e => e.path), drawEps, // select-all scope is the filtered catalog, labelled with its count in the selbar — never silently the rendered 24
      e => ({ id: e.id, epPath: e.id, show: showOf(e.id), title: d.title, ep: e.ep, poster: d.poster }), d.title);
  }
  if (type === 'anime' && eps) {
    const signature = data => JSON.stringify([data.title, data.alt, data.desc, data.poster, data.tags, data.genres, data.info]);
    titleLive = { hash, root, async refresh() {
      const next = await scraper.details(path);
      if (location.hash !== hash || !root.isConnected) return true;
      if (next.path && decodeURIComponent(next.path) !== path || signature(next) !== signature(d)) return false;
      keepEpisodePosition(eps, () => {
        const relatedChanged = JSON.stringify(d.related) !== JSON.stringify(next.related);
        Object.assign(d, next);
        actionEpisodes.splice(0, actionEpisodes.length, ...d.episodes.map(e => ({ id: e.path, ep: e.ep })));
        drawEps();
        const count = d.episodes.length + (d.episodesPending ? '+' : '');
        root.querySelectorAll('.det-tabs [data-tab="eps"] small, [data-pane="eps"] h2 > small').forEach(el => { el.textContent = count; });
        eps.setAttribute('aria-busy', String(!!d.episodesPending));
        if (!h && d.episodes[0]) root.querySelectorAll('.btn.play').forEach(a => { a.href = playHash(d.episodes[0].path); });
        if (relatedChanged) $('#title-related', root).innerHTML = d.related.length ? row(t('moreLike'), d.related) : '';
      }, true);
      return true;
    } };
  }
  $('#web-film-dl')?.addEventListener('click',()=>WebDownloads.downloadVideo([{id:first,epPath:first,show:path,title:d.title,ep:'',poster:d.poster}]));
  $('#fav').onclick = e => { const on = toggleList({ path, title: d.title, poster: d.poster, type }); e.currentTarget.innerHTML = on ? ICON.check + ' ' + t('inList') : ICON.plus + ' ' + t('myList'); };
  pageRefresh = () => title(path, true);
  if (d.trailer) $('#trl').onclick = () => showTrailer(d.trailer);
  else if (scraper.trailer) scraper.trailer(d.title, d.alt).then(url => { // the website's: an extra, it may come after the page
    if (!url || !$('.det-more') || $('#trl')) return;
    $('.det-more').insertAdjacentHTML('afterbegin', `<button class="btn ghost" id="trl">${ICON.play} ${t('trailer')}</button>`);
    $('#trl').onclick = () => showTrailer(url);
  }).catch(() => {});
  const chips = $('.chips', view); // this page's: left before the timetable answers, the chip lands nowhere
  if (type === 'anime') nextAir([d.title, ...(d.alt || '').split(/\s*[,،]\s*/)]).then(s => s && chips.insertAdjacentHTML('afterbegin', `<span class="chip red">${esc(s)}</span>`)).catch(() => {});
}
// a show's next airing, from the schedule's timetable (a schedule card's match, the other way round): its best-matching title
// if alike enough. Aired already this week: the same time a week on, the episode after
async function nextAir(names) {
  names = names.filter(Boolean);
  const [score, a] = (await scraper.airTimes()).map(a => [Math.max(...names.map(n => scraper.airScore(a.title, n))), a]).sort((x, y) => y[0] - x[0])[0] || [];
  if (!a || score < .6) return '';
  let at = +new Date(a.at), ep = a.ep;
  if (at < Date.now()) { at += 7 * 864e5; ep = /^\d+$/.test(ep) ? String(+ep + 1) : ''; }
  const d = new Date(at), fmt = o => new Intl.DateTimeFormat(lang, o).format(d);
  return `${t('nextEp')} · ${ep ? `${t('epShort')} ${ep} · ` : ''}${d.toDateString() === new Date().toDateString() ? t('today') : fmt({ weekday: 'long', day: 'numeric', month: 'short' })} · ${fmt({ hour: 'numeric', minute: '2-digit' })}`;
}
// an episode's row (anime, series): its still (else the show's picture), its number and, when known, its name
const epKind = k => (k ? `<em class="ep-kind ${k}">${t(k)}</em>` : ''); // "filler" or "mixed" (scraper.filler)
const epRow = (n, i, pic, href, seen, last, pick) => `<a class="ep ${seen ? 'seen' : ''} ${last ? 'last' : ''} ${store.downloads[pick]?.state === 'done' ? 'dld' : ''} ${picks?.has(pick) ? 'sel' : ''}"
  href="${href}"${pick ? ` data-pick="${esc(pick)}"` : ''}>
  <img src="${esc(img(i?.thumb || pic))}" alt="" loading="lazy"><span><b>${/^\d/.test(n) ? t('ep') + ' ' : ''}${esc(n)}${epKind(i?.kind)}</b>${i?.name ? `<small dir="auto">${esc(i.name)}</small>` : ''}</span></a>`;
// an episode list's actions (anime, series), on one (long-press) or several picked: mark them watched or not, download them or
// delete their copies (manga.js's). eps [{id: its seen and download key, ep}], ids() those shown, job(e) its download record
function epActions(list, eps, ids, redraw, job, title) {
  const pick = ps => eps.filter(e => ps.includes(e.id));
  const saved = e => store.downloads[e.id]?.state === 'done';
  const free = e => !store.downloads[e.id] || failedDl(store.downloads[e.id]); // not saved nor on its way
  const acts = (ps, one) => [
    pick(ps).some(e => !store.seen[e.id]) && ['seen', t('markWatched')], // over the pick, not just its head: a mixed selection offers only what changes something
    pick(ps).some(e => store.seen[e.id]) && ['unseen', t('markUnwatched')],
    pick(ps).some(free) && ['dl', t('downloadShort')],
    pick(ps).some(saved) && ['del', t(one ? 'delDownload' : 'delDownloads')],
    one && ['select', t('select')],
  ].filter(Boolean);
  const run = async (v, ps) => {
    const xs = pick(ps);
    if (v === 'select') return selectFrom(ps[0]);
    if (v === 'seen' || v === 'unseen') {
      const on = v === 'seen';
      for (const e of xs) on ? (store.seen[e.id] = 1) : delete store.seen[e.id];
      persist('seen');
      // carry-on repair: manual marking must not leave Resume pointing at a watched episode (or miss the retreat when unmarking the pointed one)
      const moved = Object.entries(store.history).filter(([, x]) => xs.some(e => e.id === (x.epPath || (x.slug ? '/cinema/' + x.slug : ''))));
      for (const [hk, h] of moved) {
        const at = eps.findIndex(e => e.id === (h.epPath || '/cinema/' + h.slug));
        if (at < 0) continue;
        const target = on ? eps.slice(at + 1).find(e => !store.seen[e.id]) : [...eps.slice(0, at)].reverse().find(e => !store.seen[e.id]) || eps[at];
        if (!target) delete store.history[hk]; // watched through the pointed episode: caught up, no Resume
        else if (target.id !== eps[at].id) store.history[hk] = { ...h, ...(h.slug && target.id.startsWith('/cinema/') ? { slug: target.id.slice(8), epPath: undefined } : { epPath: target.id }), ep: target.ep, at: Date.now() };
      }
      if (moved.length) persist('history');
    }
    if (v === 'dl' || v === 'zip') { const todo = xs.filter(free); if (todo.length > 10 && !await confirmSheet(t('downloadAskN', todo.length, xs.length - todo.length), '', t('downloadShort'))) return; } // bulk downloads confirm with the count (and skips) before anything queues or fetches
    if (api.web && (v==='dl'||v==='zip')) { const here=location.hash;await WebDownloads.downloadVideo(xs.map(job),v==='zip');if(location.hash===here)redraw();return; }
    if (v === 'dl') {
      const todo = xs.filter(free);
      for (const e of todo) startDownload(job(e)); // in the quality last picked; each show's queue takes them oldest first
      toast(t('dlQueuedN', todo.length)); // one toast for them all, over each one's own
    }
    if (v === 'del') {
      const ds = xs.filter(saved).map(e => store.downloads[e.id]);
      const what = ds.length > 1 ? t('confirmDelN', ds.length) : t('confirmDel', `${title} · ${t('episode')} ${ds[0]?.ep}`);
      if (!ds.length || !await confirmSheet(what, t('confirmDelHint'), t('del'))) return;
      for (const d of ds) await removeDownload(d);
      saveDownloads();
    }
    redraw();
  };
  const selectFrom = selectable(list, ids, acts, run);
  pagePress = ['.ep', a => pickSheet(`${t('episode')} ${pick([a.dataset.pick])[0]?.ep}`, acts([a.dataset.pick], true), '', v => run(v, [a.dataset.pick]))];
}
// a full-screen overlay (a tap, back or Esc closes it): trailers, and posters shown full size
function overlay(html) {
  const m = document.createElement('div');
  m.className = 'trailer';
  m.innerHTML = html;
  m.onclick = () => m.remove();
  document.body.append(m);
}
const showTrailer = url => overlay(`<iframe src="${esc(youtubeId(url) ? 'https://www.youtube.com/embed/' + youtubeId(url) + '?autoplay=1' : url)}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`);
// a tap on a details page's poster, or a downloaded show's, shows it full size
document.addEventListener('click', e => {
  const p = e.target.closest('.det .poster, .dl-hero > img, .cast-photo[data-full]');
  if (p) overlay(`<img class="viewer${p.dataset.full ? ' cast-viewer' : ''}" src="${esc(p.dataset.full || p.src)}" alt="${esc(p.dataset.name || p.alt || '')}">${p.dataset.full ? `<button class="icon-btn viewer-close" aria-label="${t('back')}">${ICON.x}</button>` : ''}`);
});

// Sites list one host several times in different qualities: keep the first (best) one of each.
const QUALITY = ['4K', 'FHD', 'HD', 'SD'];
const STREAMS_KEEP = 90 * 24 * HOUR; // store.streams: servers' answers, anime episodes' (play) and films' (cinema.js)
const serverRank = s => api.serverRank?.(s.label) ?? 0; // the website: hosts without popup ads first (web.js)
const bestPerHost = list => { const seen = new Set(); return list.filter(s => { const h = (s.label || '').toLowerCase().split(' ')[0]; return !seen.has(h) && seen.add(h); }); };

async function play(epPath) {
  if (store.downloads[epPath]?.state === 'done') return location.replace(offlineHash(epPath)); // downloaded: no need to stream
  const show = showOf(epPath);
  let d = { title: '', poster: '', episodes: [] };
  try { d = await scraper.details(show); } catch {}
  if (d.path && decodeURIComponent(d.path) !== show) { // found under another address (risto.js): the same episode at its own
    const e = d.episodes.find(e => e.ep === epPath.split('/').pop());
    if (e) return location.replace(playHash(e.path));
  }
  const idx = d.episodes.findIndex(e => e.path === epPath);
  const ep = d.episodes[idx]?.ep ?? epPath.split('/').pop();
  store.history[show] = { show, epPath, ep, title: d.title, poster: d.poster, at: Date.now() }; // last opened: the pointer moves now, seen only once playback starts (below)
  persist('history');

  const prev = d.episodes[idx - 1], next = d.episodes[idx + 1];
  castInfo = { links: () => animeDownloadLinks(epPath, d.title, d.alt, ep), poster: d.poster };
  panelNames = epPath.startsWith('/watch/movie/') ? null : [d.title, ...(d.alt || '').split(/\s*[,،]\s*/)];
  view.innerHTML = `<div class="player">
    <header>
      <button class="icon-btn" id="back" title="${t('back')}" aria-label="${t('back')}">${ICON.back}</button>
      <div class="ttl"><a href="#/title${esc(show)}">${esc(d.title)}</a><small>${/^\d/.test(ep) ? t('episode') + ' ' : ''}${esc(ep)}</small></div>
      <div class="sp"></div>
      <div class="dd idle" id="srv">
        <button class="dd-btn"><span class="dd-dot"></span><span class="lbl">${t('loadingServers')}</span>${ICON.caretDown}</button>
        <div class="dd-menu"></div>
      </div>
      ${api.playerFull ? `<button class="icon-btn pfull" title="${t('fullscreen')}" aria-label="${t('fullscreen')}">${ICON.expand}</button>` : ''}
      ${skipBtn}
      <button class="icon-btn" id="prev" title="${t('prevEp')}" aria-label="${t('prevEp')}" ${prev ? '' : 'disabled'}>${ICON.skipBack}</button>
      <button class="icon-btn" id="next" title="${t('nextEp')}" aria-label="${t('nextEp')}" ${next ? '' : 'disabled'}>${ICON.skipForward}</button>
      ${playerMore(d.episodes.map(e => ({ n: e.ep, go: playHash(e.path), seen: store.seen[e.path], on: e.path === epPath })), d.banner || d.poster)}
    </header>
    <div class="stage"><div class="spin"></div></div>
    ${playBar()}
  </div>`;
  // the video host's player is a native view laid over .stage by the main process
  const stage = $('.stage');
  let stream = null;
  const place = () => {
    if (!stream) return;
    const r = stage.getBoundingClientRect();
    api.player(stream.url, { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) }, stream.referrer, stream.native, { lang, next: !!next, prev: !!prev, patient: !!picked, qs: globalThis.playerQualities?.list() });
  };
  globalThis.playerQualities = null; // set below, once the servers are in
  playerObs = new ResizeObserver(place);
  playerObs.observe(stage);

  $('#back').onclick = () => leavePlayer('#/title' + show);
  $('#ext').onclick = () => api.openExternal(d.episodes[idx]?.url || scraper.SITE + epPath); // the website's sources have their own address: their paths exist on no site
  skipIntro(d.title, d.alt, ep, () => api.playerTime?.(), at => api.playerSeek?.(at));
  if (!epPath.startsWith('/watch/movie/')) markFiller(d.title, d.alt, ep);
  if (prev) $('#prev').onclick = () => location.replace(playHash(prev.path));
  if (next) $('#next').onclick = () => location.replace(playHash(next.path));

  const here = () => decodeURIComponent(location.hash) === playHash(epPath);
  // download menu: every download link by quality. MediaFire downloads in the app, other hosts open in the browser.
  // wired now, not after the servers' answer (it can take a minute): it asks on its own
  const dlm = $('#dlm');
  let links = null; // fetched on first open
  const drawDl = () => {
    const have = store.downloads[epPath];
    const top = have?.state === 'done' ? `<button class="dd-item go" data-act="offline">${ICON.play}<span class="host">${t('playOffline')}</span></button>`
      : have?.state === 'active' ? `<button class="dd-item go" data-act="list">${ICON.download}<span class="host">${t('dlOpenList')}</span></button>` : '';
    const item = l => `<button class="dd-item ${l.quality === store.prefs.dlQuality && l.label === store.prefs.dlHost ? 'on' : ''}" data-i="${links.indexOf(l)}">
      <span class="host">${esc(l.label)}</span><span class="tag ${inAppHost(l.label) ? 'app' : ''}">${inAppHost(l.label) ? t('inApp') : ICON.external + ' ' + t('browser')}</span>
      ${CHECK}</button>`;
    const groups = !links ? `<div class="dd-group">${t('searching')}</div>` : !links.length ? `<div class="dd-group">${t('dlNone')}</div>`
      : QUALITY.map(q => links.filter(l => l.quality === q).sort((a, b) => (inAppHost(b.label)) - (inAppHost(a.label))))
          .filter(g => g.length).map(g => `<div class="dd-group">${g[0].quality}<small>${g.length}</small></div>${g.map(item).join('')}`).join('');
    dlm.querySelector('.dd-menu').innerHTML = top + groups;
  };
  dlm.querySelector('.dd-btn').onclick = async () => {
    if (dlm.classList.contains('open')) return closeMenu(dlm);
    drawDl();
    openMenu(dlm);
    if (links) return;
    try { links = await animeDownloadLinks(epPath, d.title, d.alt, ep); } catch (e) { console.error(e); links = []; }
    if (here()) drawDl();
  };
  dlm.querySelector('.dd-menu').onclick = e => {
    const b = e.target.closest('.dd-item');
    if (!b) return;
    closeMenu();
    if (b.dataset.act === 'offline') return location.hash = offlineHash(epPath);
    if (b.dataset.act === 'list') return location.hash = '#/downloads';
    const l = links[b.dataset.i];
    store.prefs.dlQuality = l.quality; store.prefs.dlHost = l.label; persist('prefs');
    if (api.web) return WebDownloads.downloadVideo([{id:epPath,epPath,show,title:d.title,ep,poster:d.poster,quality:l.quality,host:l.label,token:l.token}]);
    if (inAppHost(l.label)) startDownload({ id: epPath, epPath, show, title: d.title, ep, poster: d.poster }, l.quality);
    else api.openDownloadPage(l.token).then(() => toast(t('openedBrowser')), () => toast(t('dlFailed'), true));
  };
  // anime4up's, animerco's, WeCima's and ristoanime's servers for the same episode are looked up alongside and appended as backups,
  // each as it answers: the slowest one (a site timing out) mustn't hold the others back when the main list had nothing that plays
  const backups = [
    ...[scraper.anime4up, scraper.animerco, scraper.wecima, scraper.ristoanime, scraper.shahiid].filter(Boolean).map(f => // shahiid: website only
      f(d.title, d.alt, ep, epPath.startsWith('/watch/movie/')).catch(e => (console.error(e), []))),
    api.awSources(d.title, d.alt, ep).then(l => l.filter(s => !api.web || !/^pixeldrain/i.test(s.label)).sort((a, b) => QUALITY.indexOf(a.quality) - QUALITY.indexOf(b.quality)).map(s => ({ ...s, url: undefined }))).catch(e => (console.error(e), [])) // pixeldrain refuses a browser's video player (403 hotlink_detected): it's only for downloads there. sorted: each host keeps its first, which should be its best
  ], backup = Promise.all(backups);
  // witanime servers played before: the host's link they led to stays put (witanime's tokens die with the session), so they
  // play straight away and witanime's fresh list is only merged in behind them. Forgotten after STREAMS_KEEP.
  // the website's own-player streams aren't: their links expire within hours, and a dead one cost a wait before the next server
  const isBuiltIn = s => !!globalThis.MediaHosts?.canPlayNative?.(s, { web: !!api.web, mobile: !!globalThis.Capacitor });
  const serverOrder = (a, b) => {
    const ra = serverRank(a), rb = serverRank(b);
    if ((ra >= 3) !== (rb >= 3)) return (ra >= 3) - (rb >= 3); // popup-heavy hosts (web) stay last
    const na = isBuiltIn(a), nb = isBuiltIn(b);
    if (na !== nb) return nb - na; // built-in player providers first
    if (na) { // among built-in providers, keep pixeldrain last (it can 403 video players)
      const pa = /^pixeldrain(?:\s|$)/i.test(a.label || ''), pb = /^pixeldrain(?:\s|$)/i.test(b.label || '');
      if (pa !== pb) return pa - pb;
    }
    return ra - rb || QUALITY.indexOf(a.quality) - QUALITY.indexOf(b.quality);
  };
  const known = Object.fromEntries(Object.entries(store.streams[epPath]?.list || {}).filter(([k, st]) => {
    const label = k.split('|')[0];
    return !label.endsWith(' · AW') && serverRank({ label }) < 3 && !(api.web && st?.native) && (st?.native || !isBuiltIn({ label }));
  })), key = s => s.label + '|' + s.quality;
  const fresh = api.sources(epPath).then(l => bestPerHost(l.sort(serverOrder)));
  let servers = Object.entries(known).map(([k, st]) => ({ label: k.split('|')[0], quality: k.split('|')[1], st })).sort(serverOrder);
  let limited = false, why = ''; // witanime is rate-limiting this session: say so instead of "no servers"; why: what refused it
  const mergeFresh = l => {
    const add = bestPerHost([...servers.filter(s => s.st), ...l]).filter(s => !s.st);
    const merged = [...servers, ...add].sort((a, b) => (isBuiltIn(b) - isBuiltIn(a)) || serverOrder(a, b) || (!!a.url - !!b.url));
    servers.splice(0, servers.length, ...merged);
  };
  if (servers.some(isBuiltIn)) fresh.then(l => {
    mergeFresh(l);
    if (!here()) return;
    draw();
    if (dead && servers.length) tryFrom(null);
  }, e => console.error(e));
  else {
    // Wait for witanime, but if a fast backup already delivers a built-in provider while witanime stalls (>800ms), start playing immediately!
    const fastBackup = new Promise(resolve => {
      let fastReady = null, waited800 = false, settled = false;
      const done = list => { if (!settled) { settled = true; clearTimeout(tmr); resolve(list); } };
      const tmr = setTimeout(() => { waited800 = true; if (fastReady) done(fastReady); }, 800);
      backups.forEach(p => p.then(all => {
        if (!all?.some(isBuiltIn)) return;
        fastReady = all;
        if (waited800) done(all);
      }));
      fresh.finally(() => clearTimeout(tmr));
    });
    const winner = await Promise.race([
      fresh.then(l => ({ kind: 'fresh', list: l }), e => ({ kind: 'err', err: e })),
      fastBackup.then(l => ({ kind: 'backup', list: l })),
    ]);
    if (winner.kind === 'fresh') mergeFresh(winner.list);
    else if (winner.kind === 'backup') {
      const extra = bestPerHost([...servers, ...winner.list]).filter(s => winner.list.includes(s));
      servers.push(...extra.sort(serverOrder));
      fresh.then(l => { mergeFresh(l); if (here()) { draw(); if (dead && servers.length) tryFrom(null); } }, e => console.error(e));
    } else {
      console.error(winner.err);
      if (!servers.length) { limited = /rate-limited/.test(winner.err.message); why = noNames(winner.err.message); }
    }
  }
  if (!here()) return; // navigated away meanwhile
  const srv = $('#srv');
  let cur = null, busy = false, dead = !servers.length, more = true; // more: witanime's or the backups' answer still coming
  // animerco puts the quality in the label ("dood FHD"); split it out so both sites look the same
  const parts = s => { const [host, ...q] = (s.label || t('server')).split(' '); return { host, q: s.quality || q.join(' ') }; };
  const bad = new Set(); // servers that failed this visit: marked in the menu, still pickable
  const item = (s, i) => { const { host, q } = parts(s), builtIn = isBuiltIn(s); return `<button class="dd-item ${s === cur ? 'on' : ''}${bad.has(s) ? ' bad' : ''}" data-i="${i}"${bad.has(s) ? ` title="${t('serverDown')}"` : ''}><span class="host">${esc(host)}</span>${builtIn ? `<span class="native" title="${t('builtInHint')}">${t('builtIn')}</span>` : ''}${q ? `<span class="q" data-q="${esc(q)}">${esc(q)}</span>` : ''}${CHECK}</button>`; };
  const draw = () => {
    const { host, q } = cur ? parts(cur) : {};
    srv.className = 'dd ' + (busy ? 'busy' : cur ? 'live' : 'idle') + (srv.classList.contains('open') ? ' open' : '');
    showPlayBar(!busy && !!cur);
    srv.querySelector('.lbl').innerHTML = cur ? `${esc(host)}${q ? `<small>${esc(q)}</small>` : ''}` : servers.length ? t('chooseServer') : t('searchingServers');
    const sorted = servers.map((s, i) => [s, i]).sort(([a], [b]) => (isBuiltIn(b) - isBuiltIn(a)) || serverOrder(a, b) || (!!a.url - !!b.url));
    srv.querySelector('.dd-menu').innerHTML = (sorted.length
      ? `<div class="dd-group">${t('mainServers')}<small>${sorted.length}</small></div>${sorted.map(([s, i]) => item(s, i)).join('')}`
      : !more ? `<div class="dd-group">${t('noServers')}</div>` : '') + (more ? ddSkel() : '');
  };
  draw();
  Promise.allSettled([fresh, backup]).then(() => { more = false; if (here()) draw(); });
  // try the chosen server, then auto-switch to the highest-priority untried server (built-in providers first across main & backups)
  let seq = 0, picked = false, started = false; // picked: chosen in the menu, not given up on just for being slow; started: current server is playing
  const tried = new Set(), nativeFailed = new Set();
  const canNativeNow = s => isBuiltIn(s) && !nativeFailed.has(s);
  const hasEmbedFallback = s => !!(s.url || (typeof s.token === 'string' && s.token.startsWith('ra:')));
  const nextUntried = () => servers.filter(s => !tried.has(s) && !bad.has(s))
    .sort((a, b) => (canNativeNow(b) - canNativeNow(a)) || ((serverRank(a) >= 3) - (serverRank(b) >= 3)) || (!!a.url - !!b.url) || serverRank(a) - serverRank(b) || QUALITY.indexOf(a.quality) - QUALITY.indexOf(b.quality))[0];
  // the player's quality menu (custom-player.js): this host's other qualities, best first. picked there: played from the same moment
  let resumeAt = 0;
  const sameHost = () => cur ? servers.filter(s => parts(s).q && parts(s).host.toLowerCase() === parts(cur).host.toLowerCase() && (s === cur || !bad.has(s)))
    .sort((a, b) => QUALITY.indexOf(parts(a).q) - QUALITY.indexOf(parts(b).q)) : [];
  globalThis.playerQualities = {
    list: () => sameHost().map(s => ({ label: parts(s).q, on: s === cur })),
    async pick(i) {
      const s = sameHost()[i];
      if (!s || s === cur) return;
      resumeAt = await api.playerTime?.() || 0;
      tried.clear(); nativeFailed.clear(); picked = true; tryFrom(servers.indexOf(s));
    },
  };
  const tryFrom = async (i, my = ++seq, preStream = null) => {
    let pick = i != null ? servers[i] : nextUntried();
    // Parallel verified race when auto-picking among untried built-in providers (Desktop + Web)
    if (!preStream && !picked && api.raceBuiltIn) {
      const pool = servers.filter(s => !tried.has(s) && !bad.has(s) && canNativeNow(s))
        .sort((a, b) => (!!a.url - !!b.url) || serverOrder(a, b));
      if (pool.length && (!pick || canNativeNow(pick))) {
        const ordered = pick && pool.includes(pick) ? [pick, ...pool.filter(s => s !== pick)] : pool;
        cur = ordered[0]; busy = true; started = false; draw();
        stream = null; api.player(null);
        stage.innerHTML = '<div class="spin"></div>';
        const res = await api.raceBuiltIn(ordered.map((s, idx) => ({
          key: String(idx), url: s.url || undefined, token: s.st ? undefined : s.token, direct: s.st?.native ? s.st.url : undefined,
        }))).catch(() => null);
        if (!here() || my !== seq) return;
        for (const fk of res?.failedKeys || []) {
          const fs = ordered[+fk];
          if (!fs) continue;
          if (hasEmbedFallback(fs)) nativeFailed.add(fs);
          else { tried.add(fs); bad.add(fs); }
          if (store.streams[epPath]?.list[key(fs)]) { delete store.streams[epPath].list[key(fs)]; persist('streams'); }
        }
        if (res?.winner) {
          pick = ordered[+res.winner.key];
          preStream = res.winner.stream;
        } else {
          pick = nextUntried();
        }
      }
    }
    dead = !pick;
    if (dead) { cur = null; busy = false; started = false; draw(); stage.innerHTML = `<div class="empty"><b>${t('noneWorked')}</b>${t('noneWorkedHint')}</div>`; return; }
    cur = pick; tried.add(cur); busy = true; started = false; draw();
    stream = null; api.player(null); // drop the old video so the spinner shows while the new one loads
    stage.innerHTML = '<div class="spin"></div>';
    let st = preStream;
    // a server's page, as is or unwrapped; on the website maybe its stream, for our own player ({ url, native })
    if (!st) {
      const skip = nativeFailed.has(cur) ? { skipNative: true } : undefined;
      try { st = cur.st || (cur.url ? await Promise.resolve(api.unwrap?.(cur.url, skip) ?? cur.url).then(u => u.url ? u : { url: u, referrer: '' }) : await api.stream(cur.token, skip)); } catch (e) { console.error(e); bad.add(cur); picked = false; return my === seq && tryFrom(null, my); }
    }
    if (cur.token && !(api.web && st.native)) { Object.assign(store.streams[epPath] ||= { list: {} }, { at: Date.now() }).list[key(cur)] = st; persist('streams'); }
    if (!here() || my !== seq) return;
    stream = st; busy = false; draw();
    place();
    const s = cur;
    watchServer(() => here() && my === seq, picked, () => {
      started = true; bad.delete(s); draw();
      if (!store.seen[epPath]) { store.seen[epPath] = 1; persist('seen'); } // actually playing: now it counts as watched, not at tap time
      if (resumeAt) { api.playerSeek?.(resumeAt); resumeAt = 0; }
      store.prefs.server = s.label; (store.prefs.showServer ||= {})[show] = s.label; persist('prefs');
    }, () => {
      if (store.streams[epPath]?.list[key(s)]) { delete store.streams[epPath].list[key(s)]; persist('streams'); } // its saved link is what died: the next visit asks for a fresh one
      bad.add(s); picked = false; tryFrom(null, my);
    }, !!st.native);
  };
  srv.querySelector('.dd-btn').onclick = () => srv.classList.contains('open') ? closeMenu(srv) : openMenu(srv);

  srv.querySelector('.dd-menu').onclick = e => { const b = e.target.closest('.dd-item'); if (b) { closeMenu(); tried.clear(); nativeFailed.clear(); picked = true; tryFrom(+b.dataset.i); } };
  const hasNative = servers.some(isBuiltIn);
  const pickIdx = [store.prefs.showServer?.[show], store.prefs.server]
    .filter(l => l && serverRank({ label: l }) < 3 && (!hasNative || isBuiltIn(servers.find(s => s.label === l))))
    .map(l => servers.findIndex(s => s.label === l)).find(i => i >= 0) ?? 0;
  if (servers.length) tryFrom(pickIdx); // this show's, else the last compatible one (preferring built-in when available), else top ranked
  else stage.innerHTML = '<div class="spin"></div>'; // nothing on witanime: wait for animerco
  await Promise.all(backups.map(p => p.then(all => {
    const extra = bestPerHost([...servers, ...all]).filter(s => all.includes(s)); // a host already listed isn't offered twice
    if (!here() || !extra.length) return;
    servers.push(...extra.sort(serverOrder));
    draw();
    if (dead || (!picked && !started && (!cur || !canNativeNow(cur)) && extra.some(canNativeNow))) tryFrom(null); // upgrade immediately when a built-in server arrives before an embed starts
  })));
  if (!here()) return;
  if (!servers.length) stage.innerHTML = limited
    ? `<div class="empty"><b>${t('rateLimited')}</b>${t('rateLimitedHint')}<br><br><button class="btn red" id="again">${t('retry')}</button></div>`
    : `<div class="empty"><b>${t('noServers')}</b>${t('noServersHint')}${why ? `<small class="why" dir="ltr">${esc(why)}</small>` : ''}${api.unblock ? `<br><br><button class="btn red" id="verify">${t('verify')}</button>` : ''}</div>`;
  $('#again')?.addEventListener('click', route);
  $('#verify')?.addEventListener('click', () => api.unblock().then(route, () => toast(t('verifyFailed'), true))); // phones: witanime's Cloudflare check
}
let playerObs;
// a server's video, watched until it's known how it went: works() once there's a video (only then is the server remembered),
// dead() when its page says so or, unless picked by hand (patient), after 25s of nothing on screen. Some hosts wait for a click: one stops that clock
const watchServer = (still, patient, works, dead, fast = false) => {
  if (!api.playerHealth) return works();
  let waited = 0, ticks = 0;
  const limit = fast ? 20 : 25; // built-in streams: a dead one errors at once (playerHealth: dead); 20s for a slow start (myseed's 1080p files take ~11s: their index sits at the end of 2 GB)
  const tick = async () => {
    if (!still()) return;
    const h = await api.playerHealth();
    if (!still()) return;
    if (h === 'works') return works();
    if (h === 'dead') return dead();
    const step = ticks++ < 7 ? 400 : 1000; // fast initial polling (400ms) catches broken streams right away
    if (h !== 'clicked' && !patient && !document.hidden) {
      waited += step / 1000;
      if (waited >= limit) return dead();
    }
    setTimeout(tick, step);
  };
  tick();
};
// "skip intro" while the opening plays (scraper.intro). In the header: a server's video is a native view over the page, which
// would cover a button on it. now / seek: the video's time
const skipBtn = `<button class="btn red small" id="skip" hidden>${t('skipIntro')}</button>`;
const skipIntro = async (title, alt, ep, now, seek) => {
  api.playerIntro?.(null);
  if (store.prefs.skipIntro === false) return; // turned off in settings: nothing asked of AniSkip either
  const b = $('#skip'), [from, to] = await scraper.intro(title, alt, ep).catch(e => console.error(e)) || [];
  if (to === undefined || !b.isConnected) return; // left for another episode meanwhile: its own button is its own
  if (api.playerIntro) return api.playerIntro([from, to], t('skipIntro')); // the website: in its player. a host's is another site's page: its time can't be read, nor set
  b.onclick = () => { seek(to); b.hidden = true; };
  const tick = setInterval(async () => {
    if (!b.isConnected) return clearInterval(tick);
    const at = await now();
    b.hidden = !(at >= from && at < to);
  }, 1000);
};
// the episode's filler mark, beside its number in the player's header. An extra: nothing if it can't tell
const markFiller = async (title, alt, ep) => {
  if (!title || !/^\d+$/.test(ep)) return;
  const small = $('.player .ttl small'), k = (await scraper.filler([title, ...(alt || '').split(/\s*[,،]\s*/)]).catch(() => ({})))[ep]; // left for another episode meanwhile: this one's header is gone, the mark lands nowhere
  if (k) small.insertAdjacentHTML('beforeend', epKind(k));
};
// the native video view would cover the menus, so while one is open the view is swapped for a still frame of itself
const openMenu = async dd => {
  dd.classList.add('open');
  const frame = await api.playerSnapshot();
  if (!dd.classList.contains('open') || !$('.stage')) return;
  $('.stage').style.backgroundImage = frame ? `url(${frame})` : '';
  api.playerVisible(false);
};
// close one menu (or all); the video comes back once none is open
const closeMenu = only => {
  const open = [...document.querySelectorAll('.dd.open')].filter(m => !only || m === only);
  open.forEach(m => m.classList.remove('open'));
  if (open.length && !$('.dd.open')) { api.playerVisible(true); $('.stage') && ($('.stage').style.backgroundImage = ''); }
  return open.length > 0;
};
// a tap outside a menu closes it; the .dd itself is the phone sheet's dimmed backdrop
document.addEventListener('click', e => document.querySelectorAll('.dd.open').forEach(m => (!m.contains(e.target) || e.target === m) && closeMenu(m)));
document.addEventListener('click', e => e.target.closest('.player .pfull') && api.playerFull()); // phones: see mobile.js
// the player's ⋮: download, cast, the browser and, when there are several, the episodes in a panel from the side. #dlm, #ext and
// .pcast keep their names: each page wires them as ever. the panel is a menu too, so the video view, back and tapping off all just work
let castInfo = null; // this page's { links: this episode's files, poster }, for casting
let panelNames = null; // the show's names, to look its episodes' stills and names up by (series: none, as on their page)
const playerMore = (eps, pic) => `<div class="pmore">
  <div class="dd" id="pmenu"><button class="icon-btn" id="pmenuBtn" title="${t('more')}" aria-label="${t('more')}" aria-haspopup="menu">${ICON.dots}</button>
    <div class="dd-menu">
      ${eps.length > 1 ? `<button class="dd-item" id="pepsBtn">${ICON.index}<span class="host">${t('episodes')}</span></button>` : ''}
      <button class="dd-item" id="pdl" title="${t('download')}">${ICON.download}<span class="host">${t('downloadShort')}</span></button>
      ${api.cast ? `<button class="dd-item pcast">${ICON.cast}<span class="host">${t('cast')}</span></button>` : ''}
      ${api.playerVideo ? `<button class="dd-item" id="pparty">${ICON.users}<span class="host">${t('party')}</span></button>` : ''}
      ${api.adBlockToggle ? `<button class="dd-item" id="padb" title="${t('adBlockHint')}" hidden>${ICON.eyeSlash}<span class="host"></span></button>` : ''}
      <button class="dd-item" id="ext" title="${t('openBrowserTip')}">${ICON.external}<span class="host">${t('openBrowser')}</span></button>
    </div></div>
  <div class="dd dlm" id="dlm"><button class="dd-btn"></button><div class="dd-menu"></div></div>
  ${eps.length > 1 ? `<div class="dd pep" id="pep"><div class="dd-menu" role="dialog" aria-label="${t('episodes')}">
    <div class="pep-head"><b>${t('episodes')} <small>${eps.length}</small></b><button class="icon-btn" id="pepX" title="${t('close')}" aria-label="${t('close')}">${ICON.x}</button></div>
    <div class="pep-list" data-pic="${esc(img(pic))}">${eps.map(e => `<button class="pep-ep ${e.on ? 'on' : ''} ${e.seen && !e.on ? 'seen' : ''}" data-go="${esc(e.go)}" data-n="${esc(e.n)}"><img src="${esc(img(pic))}" alt="" loading="lazy"><span><b>${/^\d/.test(e.n) ? t('ep') + ' ' : ''}${esc(e.n)}</b></span></button>`).join('')}</div>
  </div></div>` : ''}
</div>`;
// the panel's stills, names and filler marks, as on the show page: extras, asked for when it first opens, the numbers stand without them
const fillPanel = list => {
  if (!panelNames || list.dataset.filled) return;
  list.dataset.filled = 1;
  const rows = fn => list.isConnected && list.querySelectorAll('[data-n]').forEach(r => fn(r, +r.dataset.n));
  scraper.episodeInfo(panelNames).then(info => rows((r, n) => {
    const i = info[n], im = r.querySelector('img');
    if (i?.thumb) { im.onerror = () => { im.onerror = null; im.src = list.dataset.pic; }; im.src = img(i.thumb); } // kitsu has dead ones
    if (i?.name) r.querySelector('span').insertAdjacentHTML('beforeend', `<small dir="auto">${esc(i.name)}</small>`);
  })).catch(() => {});
  scraper.filler(panelNames).then(kinds => rows((r, n) => kinds[n] && r.querySelector('b').insertAdjacentHTML('beforeend', epKind(kinds[n])))).catch(() => {});
};
// after the tap-outside listener above: what opens here isn't closed again by the same tap
document.addEventListener('click', e => {
  const el = e.target;
  if (el.closest('#pmenuBtn')) {
    api.castReady?.();
    const ab = $('#padb'), on = api.adBlocked?.(); // the website only: for the host playing now
    if (ab) { ab.hidden = on == null; ab.querySelector('.host').textContent = t(on ? 'adBlockOn' : 'adBlockOff'); }
    return $('#pmenu').classList.contains('open') ? closeMenu($('#pmenu')) : openMenu($('#pmenu')); }
  const item = el.closest('#pmenu .dd-item');
  if (item) {
    $('#pmenuBtn').focus({ preventScroll: true }); // the item is about to hide: a remote's ring comes back here
    if (item.id === 'pdl') $('#dlm .dd-btn').click();
    if (item.id === 'pparty') syncSheet(null, true);
    if (item.id === 'padb') { api.adBlockToggle(); toast(t(api.adBlocked() ? 'adBlockStarted' : 'adBlockStopped')); }
    if (item.id === 'pepsBtn') {
      openMenu($('#pep'));
      const list = $('.pep-list'), on = list.querySelector('.on');
      fillPanel(list);
      if (on) list.scrollTop = on.offsetTop - list.clientHeight / 2; // a long show opens at this episode
    }
    closeMenu($('#pmenu')); // last: with another menu open, the video view stays out of the way
    return;
  }
  if (el.closest('#pepX')) return closeMenu($('#pep'));
  const ep = el.closest('.pep-list [data-go]');
  if (ep) { closeMenu(); if (!ep.classList.contains('on')) location.replace(ep.dataset.go); } // like the next-episode button: back still leaves the player
});
// the play / pause bar under every player's video, in the thumb's reach (MEGA's player has none of its own on phones): a
// downloaded episode's video is in the page; a server's is in its frame, reached through api.playerToggle (phones)
const playBar = (shown = false) => api.playerToggle || shown ? `<div class="pbar" ${shown ? '' : 'hidden'}><button class="icon-btn" id="pp" title="${t('play')}" aria-label="${t('play')}">${ICON.play}</button></div>` : '';
const setPlayIcon = paused => { // what a tap does
  const b = $('#pp');
  if (!b) return;
  b.innerHTML = paused ? ICON.play : ICON.pause;
  b.title = b.ariaLabel = t(paused ? 'play' : 'showPause');
};
const showPlayBar = on => { // shown once a server's video is in; a new one starts paused until it says it plays
  if (!$('.pbar')) return;
  $('.pbar').hidden = !on;
  if (!on) setPlayIcon(true);
};
document.addEventListener('click', e => {
  if (!e.target.closest('.player #pp')) return;
  const v = $('.player video');
  v ? (v.paused ? v.play() : v.pause()) : api.playerToggle();
});
['playing', 'pause', 'ended'].forEach(n => document.addEventListener(n, e => e.target.closest?.('.player') && setPlayIcon(e.target.paused), true));
addEventListener('message', e => typeof e.data?.medPaused === 'boolean' && setPlayIcon(e.data.medPaused)); // the frame's (MainActivity's frame script)
// cast to a TV: the downloaded file (from where it is now), or the video the server's player is playing; once it plays
// there, it stops here. Without Google Play services the screen is mirrored instead (screen: the player stays)
document.addEventListener('click', e => {
  if (!e.target.closest('.player .pcast')) return;
  const v = $('.player video'), title = [...$('.player .ttl')?.children || []].map(x => x.innerText.trim()).filter(Boolean).join(' · '); // the page spaces them with margins, which innerText drops
  api.cast({ title, file: v?.dataset.file, at: v?.currentTime || 0, ...castInfo }).then(r => {
    if (r?.screen) return;
    v?.pause();
    api.player(null);
    if (api.web && $('.stage')) $('.stage').innerHTML = `<div class="empty"><b>${t('casting')}</b></div>`; // nothing plays here now: not a spinner forever
    toast(t('casting'));
  }, e => /cancelled/.test(e.message) || toast(t(/no video/.test(e.message) ? 'castPlayFirst' : /no wifi/.test(e.message) ? 'castWifi' : /no file/.test(e.message) ? 'castNoFile' : /no tv/.test(e.message) ? 'castNoTv' : /not castable/.test(e.message) ? 'castBrowser' : 'castFailed'), true));
});
const closeTrailer = () => { const m = $('.trailer'); m?.remove(); return !!m; };
const back = () => closeTour() || closeContextMenu() || closeSettings() || closeDrawer() || closeSheet() || closeSelect() || closeSearch() || closeMenu() || closeTrailer() || ($('.player') && $('#back').click());
// Android back button (MainActivity.java): true = handled here, otherwise it goes back a page
window.androidBack = () => closeDrawer() || closeSheet() || closeSelect() || closeSearch() || closeMenu() || closeTrailer() || lockedBack();
addEventListener('keydown', e => e.key === 'Escape' && back());
api.onPlayerBack(back);
api.onPlayerNav?.(dir => /^q:\d+$/.test(dir) ? globalThis.playerQualities?.pick(+dir.slice(2)) : document.querySelector(dir === 'next' ? '.player #next, .player #nxt' : '.player #prev')?.click());

// ---------- pull to refresh (touch screens) ----------
// Each view sets pageRefresh to reload itself from the site; dragging down at the top of the page runs it.
let pageRefresh = null;
// As on Android: the pull starts once the page is at the top (also mid-swipe, after scrolling up to it), the spinner slides
// out from under the top bar at half the finger's speed (slowing to a stop), its arc filling up; let go past READY and it
// rests at READY, spinning, while the page reloads, then shrinks away. Short of READY it slides back.
(() => {
  const ind = document.createElement('div');
  ind.id = 'ptr';
  ind.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/></svg>';
  document.body.append(ind);
  const arc = ind.querySelector('circle'), C = 2 * Math.PI * 8, READY = 64, MAX = 130, SLOP = 10;
  let x0, y0, start = null, on = false, pulling = false, y = 0, busy = false;
  const draw = () => {
    const p = Math.min(1, y / READY);
    ind.style.transform = `translateY(${y}px) rotate(${y * 3}deg)`;
    ind.style.opacity = Math.min(1, p * 1.5);
    arc.style.strokeDasharray = `${p * C * .8} ${C}`;
    ind.classList.toggle('ready', p >= 1);
  };
  const reset = () => { ind.classList.add('drag'); ind.removeAttribute('style'); arc.removeAttribute('style'); ind.classList.remove('busy', 'ready'); };
  const inBox = e => e.target.closest?.('.ch-scroll')?.scrollTop > 0; // a chapter box scrolled down: dragging down scrolls it back, not a pull
  addEventListener('touchstart', e => {
    // only on the page itself: not while the drawer, a sheet (filters...), a menu, the search or an overlay is open
    on = !busy && !!pageRefresh && e.touches.length === 1 && !$('.player, .sheet-wrap, .dd.open, .trailer, body.searching, body.drawer-open');
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    start = on && scrollY <= 0 && !inBox(e) ? y0 : null; pulling = false; y = 0;
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (!on || e.touches.length > 1) return;
    const { clientX: x, clientY: cy } = e.touches[0];
    if (start == null) { if (scrollY > 0 || inBox(e)) return; start = cy; x0 = x; } // scrolled up to the top: the pull starts here
    if (!pulling) {
      const dx = Math.abs(x - x0), dy = cy - start;
      if (Math.max(dx, Math.abs(dy)) < SLOP) return;
      if (dx > Math.abs(dy)) return void (on = false); // sideways (a row of cards): not a pull
      if (dy < 0) return void (start = null); // scrolling the page down
      pulling = true; start = cy; ind.classList.add('drag');
    }
    const d = cy - start;
    y = d > 0 ? MAX * Math.tanh(d * .5 / MAX) : 0;
    if (y > 0 && e.cancelable) e.preventDefault(); // the page stays put while the spinner moves (not cancelable mid-scroll: nothing left to scroll then)
    draw();
  }, { passive: false });
  const end = async e => {
    if (!pulling) return;
    pulling = on = false;
    ind.classList.remove('drag'); // from here it animates (see #ptr's transition)
    if (y < READY || e.type === 'touchcancel') { y = 0; ind.style.transform = 'translateY(0)'; ind.style.opacity = 0; return setTimeout(() => pulling || busy || reset(), 250); }
    busy = true;
    ind.style.transform = `translateY(${READY}px)`;
    arc.style.strokeDasharray = `${C * .7} ${C}`;
    ind.classList.add('busy');
    try { await pageRefresh(); toast(t('updated')); } catch (err) { console.error(err); }
    ind.style.transform = `translateY(${READY}px) scale(0)`;
    setTimeout(() => { busy = false; reset(); }, 250);
  };
  addEventListener('touchend', end);
  addEventListener('touchcancel', end);
})();

// ---------- router ----------
let routeVersion = 0;
let titleLive = null;
// the player's back button. A host in the player's iframe can add history entries of its own (a redirect, a click on its player), and
// history.back() would only step that iframe, leaving the page where it is: those are counted and stepped over. history.length stops
// growing at 50, so a step that didn't leave goes to the page by its address
let playerFrom = '', playerAt = 0, inPlayer = false;
function leavePlayer(fallback) {
  const here = location.hash;
  if (!playerFrom) return location.replace(fallback); // opened directly or reloaded: going back would leave the site
  history.go(playerAt - history.length - 1);
  setTimeout(() => { if (location.hash === here) location.replace(playerFrom); }, 800);
}
async function route(soft) {
  // background redraws wait while a video plays or a search/sheet/menu is open, rather than reset them
  // (and while a pull-to-refresh runs: a redraw would drop its loads, and its spinner would never stop)
  if (soft && (/^#\/novels\/read\//.test(location.hash) || /^#\/(play|offline|manga\/read)\/|^#\/cinema\/([^/]+\/watch|episode\/)/.test(location.hash) || $('.sheet-wrap, .context-menu, .dd.open, body.searching, #ptr.busy'))) return;
  const sync = /^#\/sync\/([A-Z0-9]{6})$/.exec(location.hash); // a sync qr scanned by a camera app: home underneath, the sheet joining
  if (sync) { history.replaceState(null, '', '#/'); if (api.web) syncSheet(sync[1]); }
  const partyLink = /^#\/party\/([A-Z0-9]{6})$/.exec(location.hash); // a party's qr: the host's episode comes with its first word
  if (partyLink) { history.replaceState(null, '', '#/'); if (api.web) syncSheet(partyLink[1], true); }
  closeContextMenu();
  const version = ++routeVersion;
  if (soft && titleLive?.hash === location.hash && titleLive.root.isConnected) {
    try { if (await titleLive.refresh() || version !== routeVersion) return; }
    catch (e) { console.error(e); return; } // a failed background update keeps the usable page
  }
  titleLive = null;
  let spinnerT;
  CastInfo.dispose();
  scraper.newView();
  clearInterval(heroTimer);
  if (!soft) document.body.classList.remove('det-open');
  cardData.clear();
  pageRefresh = pagePress = null;
  if (!soft) picks = null;
  closeSearch();
  playerObs?.disconnect();
  api.player(null);
  const h = decodeURIComponent(location.hash.slice(1) || '/');
  const [, head, ...rest] = h.split('/');
  const a = head.split('?')[0];
  markActive();
  if (!soft) closeDrawer(); // a background redraw (fresher site data, often just after launch) happens behind it
  api.scrollbar?.(!(a === 'manga' && rest[0] === 'read')); // phones: the reader has its own scrollbar
  api.statusBar?.(true); // phones: the reader hides it with its bars (manga.js), every page starts with it
  const watching = a === 'play' || a === 'offline' || (a === 'cinema' && (rest[1] === 'watch' || rest[0] === 'episode'));
  if (watching) { if (!inPlayer) playerAt = history.length; } else playerFrom = location.hash; // the next episode replaces this entry: the count stays
  inPlayer = watching;
  api.keepAwake?.(watching); // phones: the video is in an iframe, which doesn't stop the screen locking mid-episode
  immersed = watching || (['manga', 'novels'].includes(a) && rest[0] === 'read');
  $('#nav').style.display = immersed ? 'none' : '';
  if (!soft) {
    heroState = null;
    const waitingView = view.firstElementChild; // the player can render before its servers finish: don't erase it while awaiting them
    scrollTo(0, 0); spinnerT = setTimeout(() => { if (version === routeVersion && view.firstElementChild === waitingView) spinner(!a || (['anime', 'manga', 'cinema', 'novels'].includes(a) && !rest.length)); }, 120);
  }
  view.classList.toggle('still', !!soft); // a redraw with fresher data: no entrance animations, no poster fade-in
  try {
    if (!a) await home();
    else if (a === 'anime') await animeHome();
    else if (a === 'browse' || a === 'movies') await list(a);
    else if (a === 'section') await section(rest[0]);
    else if (a === 'search') await search(rest.join('/'));
    else if (a === 'filter') await filterView();
    else if (a === 'list') myList();
    else if (a === 'hidden') hiddenView();
    else if (a === 'downloads') api.web ? location.replace('#/') : drawDownloads();
    else if (a === 'offline') offline((rest[0] === 'cinema' ? '/' : '/watch/') + rest.join('/'));
    else if (a === 'schedule') await schedule();
    else if (a === 'airing') await airing(rest[0]);
    else if (a === 'novels') await novelsRoute(rest);
    else if (a === 'manga') await mangaRoute(rest);
    else if (a === 'cinema') await cinemaRoute(rest);
    else if (a === 'settings') settingsView();
    else if (a === 'characters') await CastInfo.page(JSON.parse(rest.join('/')));
    else if (a === 'title') await title('/' + rest.join('/'));
    else if (a === 'play') await play('/watch/' + rest.join('/'));
  } catch (e) { if (version === routeVersion) { console.error(e); failed(e); } }
  clearTimeout(spinnerT);
  if (version !== routeVersion) return;
  if (soft) view.querySelectorAll('img').forEach(i => i.complete && i.naturalWidth && i.classList.add('ok')); // already cached
  syncBar();
  if (!soft) { view.style.animation = 'none'; view.offsetHeight; view.style.animation = ''; }
}
let redrawTimer;
scraper.watch(() => { clearTimeout(redrawTimer); const hash=location.hash; redrawTimer=setTimeout(() => { if (location.hash===hash) route(true); }, 80); }); // the site had something newer than the saved copy
// a page left open is asked again every 5 minutes, quietly: the sites post new episodes, films and chapters several times an
// hour, and sooner mostly finds nothing new. not while the app is hidden; back on screen after that, at once
const QUIET_EVERY = 5 * 60e3;
let quietAt = Date.now();
const quietCheck = () => { if (document.visibilityState === 'visible' && Date.now() - quietAt >= QUIET_EVERY) { quietAt = Date.now(); scraper.recheck(); } };
setInterval(quietCheck, 60e3);
document.addEventListener('visibilitychange', quietCheck);
addEventListener('hashchange', () => route()); // not `route` directly: the event would arrive as the `soft` flag and skip the redraw

(async () => {
  await Promise.all(Object.keys(store).map(async k => { store[k] = (await api.get(k)) || {}; }));
  for (const [p, s] of Object.entries(store.streams)) if (!(Date.now() - s.at < STREAMS_KEEP)) delete store.streams[p];
  if (api.web) WebDownloads.cleanupLegacyDownloads().catch(()=>{});
  lang = store.prefs.lang || 'en';
  const ran = (await api.downloadStatus?.().catch(() => null)) || {}; // phones: downloads kept going after the app was swiped away
  for (const d of Object.values(store.downloads)) { // what the service did meanwhile, including items it started on its own (see dlSent)
    const r = ran[d.id];
    if (r && (d.state === 'active' || d.state === 'queued' && r.t > d.at)) Object.assign(d, r);
    else if (d.state === 'active') d.state = 'error'; // cut off when the app last closed
  }
  if (Object.keys(ran).length) saveDownloads();
  applyCards();
  applyLang();
  route(); // saved copies show instantly; scraper re-checks the site and redraws on changes
  pumpDownloads(); // what was still queued from last time
  if (!store.prefs.onboarded) await onboard();
  const s = await checkStorage();
  if (s && !s.granted && !store.prefs.storageAsked) return storageSheet(); // one sheet at a time: the update asks next launch
  const u = await api.checkUpdate?.().catch(() => null);
  if (u) updateSheet(u);
})();
