/*
  All site copy, in Persian (default, right-to-left) and English (left-to-right).
  Brand names, figures, client names and project details should be verified before launch.
  Paths in `href` are written without a language prefix; use localePath() to link.
*/

export const locales = ["fa", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fa";
export const isLocale = (v: string): v is Locale =>
  (locales as readonly string[]).includes(v);

export type Brand = {
  name: string;
  style: "latin-bold" | "latin-light" | "latin-mono" | "fa-bold" | "fa-light";
};

export type Project = {
  /** Anchor on the projects page and the name of its screenshots: public/work/<slug>-720.webp and -1280.webp. */
  slug: string;
  title: string;
  summary: string;
  category: string;
  year: string;
  stack: string;
  /** The live site. The card opens it in a new tab and shows its host in the browser bar. */
  url: string;
};

/** Sites on Vercel's own domain may not open in some regions (Iran) without a VPN; their cards say so. */
export const needsVpn = (project: Project): boolean =>
  new URL(project.url).hostname.endsWith(".vercel.app");

/* Client wordmarks are the same in both languages. */
export const brands: Brand[] = [
  { name: "KAVIR", style: "latin-bold" },
  { name: "نواپی", style: "fa-bold" },
  { name: "atlas&co", style: "latin-light" },
  { name: "مهرسان", style: "fa-light" },
  { name: "ORBIT", style: "latin-mono" },
  { name: "سپهر", style: "fa-bold" },
  { name: "Helix", style: "latin-bold" },
  { name: "تارا", style: "fa-light" },
  { name: "delta labs", style: "latin-light" },
  { name: "آرا", style: "fa-bold" },
  { name: "NIMBUS", style: "latin-mono" },
  { name: "پارسیان", style: "fa-light" },
];

const fa = {
  locale: "fa" as Locale,
  dir: "rtl" as "rtl" | "ltr",
  short: "فا",
  arrow: "←",

  site: {
    name: "روند",
    description:
      "روند، استودیوی طراحی و توسعه وب است. از شناخت نیازهای کسب‌وکار و طراحی تجربه کاربری تا توسعه و انتشار، هر پروژه را با دقت و متناسب با هدف آن پیش می‌بریم.",
    email: "support@ravand.dev",
    phone: "0912 279 8088",
    address: "تهران، بلوار کاوه",
    rights: "© 1405 روند",
  },

  meta: {
    title: "روند | استودیوی طراحی و توسعه وب",
    about: {
      title: "درباره روند | استودیوی طراحی و توسعه وب",
      description:
        "با روند آشنا شوید؛ استودیوی طراحی و توسعه وب که از سال ۱۴۰۰ روی طراحی و ساخت وب‌سایت برای کسب‌وکارها کار می‌کند.",
    },
    projects: {
      title: "نمونه‌کارها | روند",
      description:
        "نگاهی به پروژه‌های طراحی و توسعه وب روند؛ از فروشگاه‌های اینترنتی تا وب‌سایت‌های شرکتی و داشبوردهای آنلاین.",
    },
    contact: {
      title: "تماس با ما | روند",
      description:
        "برای شروع یک پروژه طراحی یا توسعه وب با روند در ارتباط باشید. درباره ایده و نیاز کسب‌وکارتان برای ما بنویسید.",
    },
  },

  nav: [
    { href: "/", label: "خانه" },
    { href: "/about", label: "درباره‌ی ما" },
    { href: "/projects", label: "نمونه‌کارها" },
    { href: "/contact", label: "تماس با ما" },
  ],

  nextPage: {
    "/": { href: "/about", label: "درباره‌ی ما" },
    "/about": { href: "/projects", label: "نمونه‌کارها" },
    "/projects": { href: "/contact", label: "تماس با ما" },
    "/contact": { href: "/", label: "خانه" },
  } as Record<string, { href: string; label: string }>,

  socials: [
    { href: "https://instagram.com", label: "اینستاگرام" },
    { href: "https://linkedin.com", label: "لینکدین" },
    { href: "https://t.me/+989122798088", label: "تلگرام" },
  ],

  ui: {
    skip: "رفتن به محتوای اصلی",
    home: "صفحه‌ی اصلی",
    startProject: "شروع یک پروژه",
    menu: "منو",
    close: "بستن",
    openMenu: "باز کردن منو",
    closeMenu: "بستن منو",
    mainMenu: "منوی اصلی",
    projectInMind: "برای پروژه‌ی بعدی‌تان برنامه‌ای دارید؟",
    viewMore: "مشاهده‌ی بیشتر",
    newTab: "در زبانه‌ی تازه باز می‌شود",
    vpn: "به‌دلیل محدودیت‌های منطقه‌ای، ممکن است این سایت فقط با VPN باز شود.",
    progress: "پیشرفت صفحه",
    goTo: "رفتن به",
    backToTop: "بازگشت به بالای صفحه",
    tagline: "طراحی و توسعه وب، از ایده تا اجرا",
    scrollHint: "برای دیدن ادامه، اسکرول کنید",
    language: "زبان",
    switchTo: "English",
    lightMode: "حالت روشن",
    darkMode: "حالت تیره",
    settings: "تنظیمات نمایش",
    available: "برای پروژه‌های جدید آماده‌ایم",
    tech: "فناوری‌ها و ابزارهای ما",
  },

  hero: {
    line1: "روندی فراتر از",
    accent: "طراحی و توسعه",
    rest: " دیجیتال",
    statement:
      "در روند، از شکل‌گیری ایده تا اجرای نهایی، در کنار شما هستیم تا محصولات و تجربه‌های دیجیتال متمایزی خلق کنیم.",
    work: "مشاهده کارها",
  },

  stats: {
    nav: "آمار",
    srTitle: "روند در یک نگاه",
    intro:
      "از سال ۱۴۰۰، طراحی و توسعه را کنار هم پیش برده‌ایم تا وب‌سایت‌هایی بسازیم که فقط ظاهر خوبی ندارند، ",
    introAccent: "بلکه برای هدف مشخصی ساخته شده‌اند.",
    approach: "مراحل همکاری",
    items: [
      { value: 5, suffix: "+", label: "سال فعالیت" },
      { value: 60, suffix: "+", label: "پروژه‌ی تکمیل‌شده" },
      { value: 20, suffix: "+", label: "برند همکار" },
      { value: 98, suffix: "%", label: "رضایت مشتریان" },
    ],
  },

  brandsSection: {
    nav: "همکاران",
    title: "تجربه‌ی همکاری با برندهای مختلف",
    note: "از کسب‌وکارهای آنلاین تا مجموعه‌های فعال در حوزه‌ی فناوری",
  },

  work: {
    nav: "نمونه‌کارها",
    title: "بخشی از کارهای ما",
    note: "هر پروژه مسیر خودش را دارد؛ اینجا چند نمونه از وب‌سایت‌ها و محصولاتی را می‌بینید که طراحی و توسعه‌شان را بر عهده داشته‌ایم.",
    all: "مشاهده‌ی همه‌ی پروژه‌ها",
    listNav: "پروژه‌ها",
    listLabel: "فهرست پروژه‌ها",

    projects: [
      {
        slug: "atiehprint",
        title: "چاپ آتیه",
        summary:
          "وب‌سایت چاپخانه‌ی افست با فهرست محصولات چاپی، نمونه‌کارها و ثبت درخواست و استعلام قیمت.",
        category: "چاپ و تبلیغات",
        year: "1405",
        stack: "Next.js · React",
        url: "https://atiehprint.com",
      },

      {
        slug: "Fitora",
        title: "فیتورا | باشگاه آنلاین",
        summary:
          " پلتفرم باشگاه آنلاین با برنامه‌های تمرینی و غذایی، ثبت پیشرفت و داشبورد مدیریت برای مربیان.",
        category: "باشگاه آنلاین",
        year: "1403",
        stack: "Next.js · React",
        url: "https://amir-gym.vercel.app/",
      },
      {
        slug: "karen-gallery",
        title: "گالری ساعت کارن ",
        summary:
          "فروشگاه نمایشی ساعت‌های مکانیکی با 96 ساعت از 12 برند و نمای سه‌بعدی تعاملی از اجزای ساعت.",
        category: "فروشگاه اینترنتی",
        year: "1405",
        stack: "Next.js · Three.js · PostgreSQL",
        url: "https://echappement.vercel.app",
      },
      {
        slug: "Sini",
        title: "سینی | پلتفرم تهیه غذای آنلاین",
        summary:
          "پلتفرم سفارش آنلاین غذا با فهرست رستوران‌ها، جست‌وجو بر اساس نوع غذا و ثبت سفارش.",
        category: "سینی | پلتفرم تهیه غذای آنلاین",
        year: "1405",
        stack: "Next.js · React",
        url: "https://sini-app.vercel.app/",
      },
      {
        slug: "honey",
        title: "دسترنج | فروشگاه عسل",
        summary:
          "فروشگاه نمایشی عسل خام با 12 محصول، راهنمای انتخاب عسل با سه پرسش و دستورهای آشپزی.",
        category: "فروشگاه اینترنتی",
        year: "1405",
        stack: "Next.js · React",
        url: "https://honey-v58l.vercel.app/",
      },
      {
        slug: "travify",
        title: " آژانس گردشگری Travify",
        summary:
          "وب‌سایت گردشگری با 30 مقصد، اقامتگاه‌ها و جست‌وجوی سفر بر اساس مقصد و تاریخ.",
        category: "گردشگری",
        year: "1402",
        stack: "Next.js · React",
        url: "https://travify-rouge.vercel.app",
      },
      {
        slug: "tehran-vet-clinic",
        title: "کلینیک دامپزشکی طهران",
        summary:
          "وب‌سایت کلینیک دامپزشکی با درخواست نوبت آنلاین، معرفی خدمات و پزشکان و راهنمای مراقبت از حیوان خانگی.",
        category: "دامپزشکی",
        year: "1405",
        stack: "Next.js · React",
        url: "https://tehran-vet-clinic.vercel.app/",
      },
      {
        slug: "voltera",
        title: "ولترا | شارژ خودروی برقی",
        summary:
          "وب‌سایت شبکه‌ی شارژ خودروی برقی با نقشه‌ی ایستگاه‌ها، معرفی خدمات و طرح‌های شارژ.",
        category: "خودروی برقی",
        year: "1405",
        stack: "Next.js · React",
        url: "https://voltera-sage.vercel.app/",
      },
    ] as Project[],
  },

  plan: {
    nav: "طرح پروژه",
    title: "پروژه‌تان را بچینید",
    note: "نوع سایت و امکاناتش را انتخاب کنید تا طرح اولیه‌اش را همین‌جا ببینید.",
    /* One line per project type, in the order of form.types. */
    types: [
      "کسب‌وکار، خدمات و راه‌های تماستان را در چند صفحه معرفی می‌کند.",
      "مشتری محصول را پیدا می‌کند، به سبد خرید می‌برد و سفارش می‌دهد.",
      "یک صفحه با یک هدف مشخص، مثل معرفی محصول یا ثبت‌نام.",
      "کاربران وارد حسابشان می‌شوند و کارشان را آنلاین انجام می‌دهند.",
    ],
    extrasLabel: "امکانات",
    extras: {
      lang: "دوزبانه",
      pay: "پرداخت آنلاین",
      booking: "رزرو آنلاین",
      search: "جست‌وجو",
      blog: "مجله",
      view3d: "نمای سه‌بعدی",
    },
    cta: "ادامه با این طرح",
    message: "امکانات موردنظر:",
  },

  approach: {
    nav: "مراحل همکاری",
    title: "از اولین گفتگو تا انتشار",
    steps: [
      {
        label: "Discovery",
        title: "شناخت و برنامه‌ریزی",
        text: "ابتدا درباره‌ی کسب‌وکار، هدف پروژه و انتظاراتتان صحبت می‌کنیم. بعد از بررسی نیازها، محدوده‌ی کار و مسیر اجرا را مشخص می‌کنیم.",
      },
      {
        label: "Design & Review",
        title: "طراحی و بازبینی",
        text: "ساختار و ظاهر صفحات را طراحی می‌کنیم تا پیش از شروع توسعه، تصویر روشنی از نتیجه‌ی نهایی داشته باشید. بازخورد شما در همین مرحله اعمال می‌شود.",
      },
      {
        label: "Development & Launch",
        title: "توسعه و انتشار",
        text: "پس از تأیید طراحی، توسعه‌ی سایت را شروع می‌کنیم. بخش‌های مختلف را بررسی و آزمایش می‌کنیم و در نهایت وب‌سایت را روی دامنه‌ی شما منتشر می‌کنیم.",
      },
    ],
  },

  contact: {
    nav: "تماس",
    lines: ["از ایده‌تان", "برای ما بگویید"],
    note: "کمی درباره‌ی پروژه‌تان بنویسید. پیام شما را بررسی می‌کنیم و ظرف یک روز کاری پاسخ می‌دهیم. ترجیح می‌دهید مستقیم ایمیل بزنید؟",
  },

  form: {
    name: "نام و نام خانوادگی",
    contact: "ایمیل یا شماره‌ی تماس",
    type: "نوع پروژه",
    message: "درباره‌ی پروژه",
    send: "ارسال درخواست",
    sending: "در حال ارسال…",
    types: [
      "وب‌سایت شرکتی",
      "فروشگاه اینترنتی",
      "لندینگ پیج",
      "وب‌اپلیکیشن و داشبورد",
      "طراحی رابط کاربری",
      "سایر",
    ],
    errName: "لطفاً نام و نام خانوادگی‌تان را وارد کنید.",
    errContact: "لطفاً یک ایمیل یا شماره‌ی تماس معتبر وارد کنید.",
    errMessage: "لطفاً کمی درباره‌ی پروژه و نیازتان توضیح دهید.",
    errSend: "ارسال پیام با مشکل مواجه شد. لطفاً دوباره تلاش کنید.",
    sentTitle: "درخواست شما دریافت شد",
    sentText:
      "ممنون از اینکه با ما در ارتباط هستید. ظرف یک روز کاری پاسخ می‌دهیم.",
    again: "ارسال درخواست جدید",
  },

  /* The assistant (components/chat). Its answers may only repeat facts found elsewhere in this file. */
  chat: {
    name: "دستیار روند",
    role: "دستیار مجازی",
    offline: "به اینترنت وصل نیستید",
    open: "باز کردن گفتگو با دستیار روند",
    unread: "پاسخ تازه دارید",
    close: "بستن گفتگو",
    reset: "گفتگوی تازه",
    hint: "سؤالی دارید؟",
    hello: "چه کمکی از ما برمی‌آید؟",
    intro: "درباره‌ی خدمات، هزینه و مراحل کار بپرسید.",
    placeholder: "سؤالتان را بنویسید",
    send: "ارسال سؤال",
    stop: "توقف پاسخ",
    waiting: "در حال نوشتن…",
    stopped: "پاسخ متوقف شد",
    failed: "پاسخ نرسید. اتصال اینترنت را بررسی کنید و دوباره بفرستید.",
    retry: "ارسال دوباره",
    latest: "رفتن به آخر گفتگو",
    note: "نسخه‌ی نمایشی، پاسخ‌ها از پیش نوشته شده‌اند",
    start: "نوشتن درباره‌ی پروژه",
    email: "ایمیل",
    ask: {
      services: "چه سایت‌هایی می‌سازید؟",
      price: "هزینه چطور مشخص می‌شود؟",
      time: "ساخت سایت چقدر طول می‌کشد؟",
      process: "مراحل کار چیست؟",
      work: "نمونه‌کارهایتان را نشان دهید",
      contact: "می‌خواهم با تیم صحبت کنم",
    },
    answers: {
      services: "این سایت‌ها را طراحی می‌کنیم و می‌سازیم. اگر فقط طراحی رابط کاربری لازم دارید، آن را هم انجام می‌دهیم.",
      price:
        "هزینه به نوع سایت و امکاناتش بستگی دارد. کمی درباره‌ی پروژه‌تان بنویسید تا نیازها و محدوده‌ی کار را بررسی کنیم. ظرف یک روز کاری پاسخ می‌دهیم.",
      time: "زمان کار به محدوده‌ی پروژه بستگی دارد. در گفتگوی اول نیازها را بررسی می‌کنیم و بعد مسیر اجرا را مشخص می‌کنیم.",
      process: "از اولین گفتگو تا انتشار، سه مرحله داریم.",
      work: "این‌ها چند نمونه از کارهای ما هستند. هر کدام را باز کنید تا سایت را ببینید.",
      contact: "از هر راهی که راحت‌ترید پیام بدهید. ظرف یک روز کاری پاسخ می‌دهیم.",
      other: "برای این سؤال پاسخ آماده‌ای نداریم. مستقیم از تیم بپرسید، ظرف یک روز کاری پاسخ می‌دهیم.",
    },
  },

  notFound: {
    title: "صفحه پیدا نشد",
    lines: ["این صفحه", "در دسترس نیست"],
    text: "ممکن است آدرس اشتباه باشد یا صفحه جابه‌جا شده باشد. می‌توانید از صفحه‌ی اصلی ادامه دهید.",
  },

  about: {
    nav: "درباره‌ی ما",
    lines: ["طراحی، توسعه", "با نگاهی به جزئیات"],
    statement:
      "روند یک استودیوی طراحی و توسعه وب است. از سال ۱۴۰۰ روی ساخت تجربه‌های دیجیتال برای کسب‌وکارها کار می‌کنیم. هر پروژه را با شناخت نیازهای آن شروع می‌کنیم و از طراحی تا توسعه و انتشار، قدم‌به‌قدم پیش می‌بریم.",
    processNav: "روش کار",
    processTitle: "هر پروژه، از شناخت شروع می‌شود",
    statsNav: "در یک نگاه",

    process: [
      {
        title: "شناخت",
        text: "پیش از هر چیز، درباره‌ی کسب‌وکار، مخاطبان و هدف پروژه صحبت می‌کنیم تا بدانیم وب‌سایت قرار است چه نیازی را برطرف کند.",
      },
      {
        title: "طراحی",
        text: "ساختار صفحات، تجربه‌ی کاربری و ظاهر بصری را متناسب با هویت برند و نیاز مخاطبان شکل می‌دهیم.",
      },
      {
        title: "توسعه",
        text: "طرح را به یک وب‌سایت واقعی تبدیل می‌کنیم؛ با تمرکز بر عملکرد، سرعت، سازگاری با دستگاه‌های مختلف و قابلیت توسعه در آینده.",
      },
    ],
  },
};

export type Content = typeof fa;

const en: Content = {
  locale: "en",
  dir: "ltr",
  short: "EN",
  arrow: "→",

  site: {
    name: "Ravand",
    description:
      "Ravand is an independent web design and development studio. We bring strategy, design and development together to build thoughtful digital experiences for businesses.",
    email: "support@ravand.dev",
    phone: "+989122798088",
    address: "Kaveh Blvd, Tehran, Iran",
    rights: "© 2026 Ravand",
  },

  meta: {
    title: "Ravand | Web Design & Development Studio",
    about: {
      title: "About Ravand | Web Design & Development",
      description:
        "Get to know Ravand, a web design and development studio working with businesses to create thoughtful digital experiences since 2021.",
    },
    projects: {
      title: "Our Work | Ravand",
      description:
        "Explore Ravand's web design and development projects, from online stores and business websites to digital platforms and dashboards.",
    },
    contact: {
      title: "Contact | Ravand",
      description:
        "Have a project in mind? Get in touch with Ravand to discuss your website design or development needs.",
    },
  },

  nav: [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/projects", label: "Our Work" },
    { href: "/contact", label: "Contact" },
  ],

  nextPage: {
    "/": { href: "/about", label: "About us" },
    "/about": { href: "/projects", label: "Our work" },
    "/projects": { href: "/contact", label: "Get in touch" },
    "/contact": { href: "/", label: "Home" },
  },

  socials: [
    { href: "https://instagram.com", label: "Instagram" },
    { href: "https://linkedin.com", label: "LinkedIn" },
    { href: "https://t.me/+989122798088", label: "Telegram" },
  ],

  ui: {
    skip: "Skip to content",
    home: "Home page",
    startProject: "Start a project",
    menu: "Menu",
    close: "Close",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    mainMenu: "Main navigation",
    projectInMind: "Have a project in mind?",
    viewMore: "View more",
    newTab: "opens in a new tab",
    vpn: "This website may only be accessible with a VPN due to regional restrictions.",
    progress: "Page progress",
    goTo: "Go to",
    backToTop: "Back to top",
    tagline: "Web design and development, from idea to launch.",
    scrollHint: "Scroll to explore",
    language: "Language",
    switchTo: "فارسی",
    lightMode: "Light mode",
    darkMode: "Dark mode",
    settings: "Display settings",
    available: "Open for new projects",
    tech: "Technologies and tools we use",
  },

  hero: {
    line1: "More Than",
    accent: "Design & Development",
    rest: "",
    statement:
      "At Ravand, we turn ideas into meaningful digital products and experiences through design and technology.",
    work: "View Our Work",
  },

  stats: {
    nav: "Numbers",
    srTitle: "Ravand at a glance",
    intro:
      "Since 2021, we've brought design and development together to create websites that look good and ",
    introAccent: "serve a clear purpose.",
    approach: "How we work",
    items: [
      { value: 5, suffix: "+", label: "Years in business" },
      { value: 60, suffix: "+", label: "Projects delivered" },
      { value: 20, suffix: "+", label: "Brands we've worked with" },
      { value: 98, suffix: "%", label: "Client satisfaction" },
    ],
  },

  brandsSection: {
    nav: "Partners",
    title: "Good work comes from good partnerships",
    note: "From growing online businesses to companies in technology.",
  },

  work: {
    nav: "Our work",
    title: "A selection of our work",
    note: "Every project comes with its own challenges. Here are a few websites and digital products we've helped bring to life.",
    all: "View all projects",
    listNav: "Projects",
    listLabel: "Project list",

    projects: [
      {
        slug: "atiehprint",
        title: "Atieh Print",
        summary:
          "The website of an offset print house, with a product catalog, printed samples, and price and order requests.",
        category: "Print & Advertising",
        year: "2026",
        stack: "Next.js · React",
        url: "https://atiehprint.com",
      },
      {
        slug: "Fitora",
        title: "Fitora | Online Gym",
        summary:
          "An online fitness platform offering personalized workout plans, nutrition guidance, and community support.",
        category: "Health & Fitness",
        year: "2026",
        stack: "Next.js · React",
        url: "https://amir-gym.vercel.app/",
      },
      {
        slug: "travify",
        title: "Travify",
        summary:
          "A travel website with 30 hand-picked destinations, stays, and trip search by place and date.",
        category: "Travel",
        year: "2026",
        stack: "Next.js · React",
        url: "https://travify-rouge.vercel.app",
      },
      {
        slug: "Sini",
        title: "Sini | Online Food Platform",
        summary:
          "An online platform for ordering and delivering food from local restaurants.",
        category: "Food & Beverage",
        year: "2026",
        stack: "Next.js · React",
        url: "https://sini-app.vercel.app/",
      },
      {
        slug: "karen-gallery",
        title: "Karen Gallery | Watch Boutique",
        summary:
          "A demonstration boutique for fine mechanical watches: 96 references from 12 maisons, with an interactive 3D anatomy of the watch.",
        category: "E-commerce",
        year: "2026",
        stack: "Next.js · Three.js · PostgreSQL",
        url: "https://echappement.vercel.app",
      },
      {
        slug: "honey",
        title: "Dastranj | Honey Shop",
        summary:
          "A demonstration shop for raw honey, with 12 products, a three-question honey finder, and recipes.",
        category: "E-commerce",
        year: "2026",
        stack: "Next.js · React",
        url: "https://honey-v58l.vercel.app/en",
      },
      {
        slug: "tehran-vet-clinic",
        title: "Tehran Vet Clinic",
        summary:
          "A veterinary clinic website with online appointment requests, services and doctors, and pet care guides.",
        category: "Veterinary Care",
        year: "2026",
        stack: "Next.js · React",
        url: "https://tehran-vet-clinic.vercel.app/",
      },
      {
        slug: "voltera",
        title: "Voltera | EV Charging",
        summary:
          "The website of an electric car charging network, with a station map, services, and charging plans.",
        category: "Electric Vehicles",
        year: "2026",
        stack: "Next.js · React",
        url: "https://voltera-sage.vercel.app/en",
      },
    ],
  },

  plan: {
    nav: "Planner",
    title: "Plan your project",
    note: "Choose a type of site and its features to see a first sketch right here.",
    /* One line per project type, in the order of form.types. */
    types: [
      "Presents your business, your services and how to reach you, across a few pages.",
      "Customers find a product, add it to the cart and place an order.",
      "One page with one clear goal, such as a product launch or a sign-up.",
      "People sign in to their account and get their work done online.",
    ],
    extrasLabel: "Features",
    extras: {
      lang: "Two languages",
      pay: "Payments",
      booking: "Booking",
      search: "Search",
      blog: "Blog",
      view3d: "3D view",
    },
    cta: "Continue with this plan",
    message: "Features I'd like:",
  },

  approach: {
    nav: "Our process",
    title: "From the first conversation to launch",
    steps: [
      {
        label: "Discovery",
        title: "Understanding the project",
        text: "We start by learning about your business, your goals and what you expect from the project. Together, we define the scope and plan the next steps.",
      },
      {
        label: "Design & Review",
        title: "Design and feedback",
        text: "We shape the structure and visual direction of your website. You'll have a chance to review the designs and share feedback before development begins.",
      },
      {
        label: "Development & Launch",
        title: "Building and launching",
        text: "Once the design is approved, we move into development, test the website across devices and browsers, and get it ready to go live on your domain.",
      },
    ],
  },

  contact: {
    nav: "Contact",
    lines: ["Tell us", "what you're planning."],
    note: "Tell us a little about your project. We'll review your message and get back to you within one business day. Prefer email? You can reach us directly at",
  },

  form: {
    name: "Full name",
    contact: "Email or phone number",
    type: "Project type",
    message: "Tell us about your project",
    send: "Send project inquiry",
    sending: "Sending…",
    types: [
      "Business website",
      "Online store",
      "Landing page",
      "Web application or dashboard",
      "UI/UX design",
      "Other",
    ],
    errName: "Please enter your full name.",
    errContact: "Please enter a valid email address or phone number.",
    errMessage: "Please tell us a little more about your project.",
    errSend: "Something went wrong. Please try again.",
    sentTitle: "Your message is on its way",
    sentText:
      "Thanks for getting in touch. We'll review your inquiry and reply within one business day.",
    again: "Send another inquiry",
  },

  chat: {
    name: "Ravand Assistant",
    role: "Virtual assistant",
    offline: "You are offline",
    open: "Open chat with the Ravand assistant",
    unread: "New reply",
    close: "Close chat",
    reset: "New chat",
    hint: "Have a question?",
    hello: "How can we help?",
    intro: "Ask about our services, pricing or how we work.",
    placeholder: "Type your question",
    send: "Send question",
    stop: "Stop reply",
    waiting: "Writing…",
    stopped: "Reply stopped",
    failed: "The reply didn't arrive. Check your connection and send it again.",
    retry: "Send again",
    latest: "Go to the end of the chat",
    note: "Demo version. The replies are written in advance.",
    start: "Tell us about your project",
    email: "Email",
    ask: {
      services: "What kinds of websites do you build?",
      price: "How is the price worked out?",
      time: "How long does a website take?",
      process: "What are the steps?",
      work: "Show me your work",
      contact: "I'd like to talk to the team",
    },
    answers: {
      services: "These are the sites we design and build. If you only need the interface designed, we do that too.",
      price:
        "The price depends on the type of site and its features. Tell us a little about your project so we can look at what it needs and define the scope. We reply within one business day.",
      time: "It depends on the scope of the project. We go through your needs in the first conversation, then plan the next steps.",
      process: "There are three stages, from the first conversation to launch.",
      work: "Here are a few of our projects. Open any of them to visit the site.",
      contact: "Reach us whichever way suits you. We reply within one business day.",
      other: "We don't have a prepared answer for that one. Ask the team directly and we'll reply within one business day.",
    },
  },

  notFound: {
    title: "Page not found",
    lines: ["Looks like", "you're off track."],
    text: "The page may have moved or the address might be incorrect. You can head back to the home page and start again.",
  },

  about: {
    nav: "About",
    lines: ["Design and development", "with attention to detail"],
    statement:
      "Ravand is a web design and development studio. Since 2021, we've been helping businesses build their online presence through thoughtful design and development. We take projects from the first conversation to the final launch, with care at every step.",
    processNav: "Our approach",
    processTitle: "Good work starts with understanding",
    statsNav: "At a glance",

    process: [
      {
        title: "Discover",
        text: "We start by understanding your business, your audience and what you need your website to achieve. A clear direction makes for better decisions later on.",
      },
      {
        title: "Design",
        text: "We shape the structure, user experience and visual language around your brand and the people who will use your website.",
      },
      {
        title: "Build",
        text: "We turn the design into a working website, with attention to performance, responsiveness and the flexibility to grow over time.",
      },
    ],
  },
};

export const content: Record<Locale, Content> = { fa, en };

export const getContent = (locale: string): Content =>
  content[isLocale(locale) ? locale : defaultLocale];

/** Link to a page in a language: Persian at the root, English under /en. */
export function localePath(locale: Locale, path: string): string {
  if (locale === defaultLocale) return path;
  if (path === "/") return "/en";
  if (path.startsWith("/#")) return "/en" + path.slice(1);
  return "/en" + path;
}

/** The page path without its language prefix: "/en/about" → "/about". */
export function stripLocale(pathname: string): string {
  const p = pathname.replace(/^\/(en|fa)(?=\/|$)/, "");
  return p === "" ? "/" : p;
}
