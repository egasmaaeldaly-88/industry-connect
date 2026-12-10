// Arabic interface text (the default language). `en.ts` must have exactly the same keys.
// The app name is not here: it is defined once in src/appInfo.ts.
export const ar = {
  a11y: {
    skipToContent: 'تخطَّ إلى المحتوى',
    openMenu: 'فتح القائمة',
    closeMenu: 'إغلاق القائمة',
  },
  language: {
    switchLabel: 'تغيير اللغة إلى الإنجليزية',
  },
  nav: {
    label: 'قائمة القطاعات',
    allExhibitors: 'كل العارضين',
    tagline: 'دليل العارضين',
  },
  footer: {
    note: 'لا يُنشر في هذا الدليل إلا ما اعتمده المنظّم أو العارض.',
  },
  home: {
    welcomeTitle: 'مرحبًا بكم في دليل العارضين',
    welcomeText:
      'اكتشف الشركات المشاركة في المعرض، وابحث عن المنتجات والخدمات، وتواصل مع العارضين مباشرة عبر واتساب.',
  },
  directory: {
    title: 'دليل العارضين',
    emptyTitle: 'دليل العارضين قيد التجهيز',
    emptyDescription: 'ستظهر هنا الشركات المشاركة في المعرض فور اعتماد بياناتها.',
    searchLabel: 'ابحث بالاسم أو القطاع أو المنتج أو الخدمة',
    searchPlaceholder: 'ابحث عن شركة أو منتج',
    sectorFilterLabel: 'تصفية حسب القطاع',
    allSectors: 'كل القطاعات',
    results: 'النتائج',
    resultsCount: (count: number) => `عدد الشركات: ${count}`,
    noResultsTitle: 'لا توجد نتائج مطابقة',
    noResultsDescription: 'جرّب كلمات أخرى أو اختر قطاعًا مختلفًا.',
    clearFilters: 'مسح البحث والتصفية',
  },
  summary: {
    label: 'نظرة سريعة على المعرض',
    exhibitors: 'العارضون',
    sectors: 'القطاعات',
    halls: 'القاعات',
  },
  exhibitor: {
    hall: 'القاعة',
    booth: 'الجناح',
    viewProfile: 'عرض الملف',
  },
  profile: {
    backToDirectory: 'العودة إلى الدليل',
    notFoundTitle: 'الشركة غير موجودة',
    notFoundDescription:
      'لم نجد شركة بهذا الرابط. ربما تغيّر الرابط أو لم تعد الشركة منشورة.',
    logoAlt: (name: string) => `شعار ${name}`,
    contactTitle: 'التواصل مع الشركة',
    locationTitle: 'الموقع في المعرض',
    aboutTitle: 'نبذة عن الشركة',
    productsTitle: 'المنتجات',
    servicesTitle: 'الخدمات',
    whatsapp: 'تواصل عبر واتساب',
    website: 'زيارة الموقع الإلكتروني',
    phone: 'اتصال هاتفي',
    noDetails: 'لم تتوفر تفاصيل إضافية لهذه الشركة بعد.',
  },
  share: {
    title: 'مشاركة الشركة',
    button: 'مشاركة الرابط',
    copied: 'تم نسخ الرابط.',
    copyFailed: 'تعذّر النسخ تلقائيًا. انسخ الرابط يدويًا:',
    copyFieldLabel: 'رابط الشركة',
    qrLabel: 'رمز QR لصفحة الشركة',
    qrHelp: 'امسح الرمز لفتح صفحة الشركة على هاتف آخر.',
  },
  whatsapp: {
    defaultMessage:
      'السلام عليكم، وصلت إليكم من خلال دليل المعرض الصناعي، وأرغب في الاستفسار عن منتجاتكم وخدماتكم.',
  },
  notFound: {
    title: 'الصفحة غير موجودة',
    description: 'الرابط الذي فتحته غير صحيح أو لم يعد متاحًا.',
    backToDirectory: 'العودة إلى الدليل',
  },
  states: {
    loading: 'جارٍ التحميل…',
    errorTitle: 'حدث خطأ ما',
    errorDescription: 'تعذّر تحميل المعلومات. حاول مرة أخرى.',
    retry: 'إعادة المحاولة',
    testMode: 'وضع الاختبار: هذه بيانات وهمية للتجربة فقط ولن تظهر في النسخة المنشورة.',
  },
}

export type Strings = typeof ar
