/*
  All site copy, in Persian (default, right-to-left) and English (left-to-right).
  The agency name, figures, brands and projects are stand-ins: replace them before launch.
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
  slug: string;
  title: string;
  summary: string;
  category: string;
  year: string;
  stack: string;
  mock: "shop" | "dashboard" | "clinic" | "magazine";
};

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
      "«روند» استودیوی طراحی و ساخت وب‌سایت است. از استراتژی و طراحی تا کدنویسی و انتشار، همه‌ی کار را خودمان انجام می‌دهیم.",
    email: "support@ravand.dev",
    phone: "0912 279 8088",
    address: "تهران، خیابان ولیعصر",
    rights: "© 1405 روند",
  },
  meta: {
    title: "روند | طراحی و ساخت وب‌سایت",
    about: {
      title: "درباره‌ی ما",
      description:
        "«روند» تیمی کوچک از طراحان و برنامه‌نویسان است که از 1400 برای برندها وب‌سایت می‌سازد.",
    },
    projects: {
      title: "نمونه‌کارها",
      description:
        "چند پروژه‌ی اخیر «روند»، از فروشگاه اینترنتی تا سایت کلینیک و مجله‌ی آنلاین",
    },
    contact: {
      title: "تماس با ما",
      description:
        "درباره‌ی پروژه‌تان برای ما بنویسید. ظرف یک روز کاری پاسخ می‌دهیم.",
    },
  },
  nav: [
    { href: "/", label: "خانه" },
    { href: "/about", label: "درباره‌ی ما" },
    { href: "/projects", label: "نمونه‌کارها" },
    { href: "/contact", label: "تماس با ما" },
  ],
  /* Each page leads on to the next one in its footer band. */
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
    startProject: "شروع پروژه",
    menu: "منو",
    close: "بستن",
    openMenu: "باز کردن منو",
    closeMenu: "بستن منو",
    mainMenu: "منوی اصلی",
    projectInMind: "پروژه‌ی تازه‌ای دارید؟",
    viewMore: "نمایش بیشتر",
    progress: "پیشرفت صفحه",
    goTo: "رفتن به",
    backToTop: "بازگشت به بالای صفحه",
    tagline: "طراحی و ساخت وب‌سایت، از ایده تا انتشار",
    scrollHint: "برای دیدن ادامه، اسکرول کنید",
    language: "زبان",
    switchTo: "English",
    lightMode: "حالت روشن",
    darkMode: "حالت تیره",
    settings: "تنظیمات نمایش",
    available: "پروژه‌ی تازه می‌پذیریم",
  },
  hero: {
    line1: "برای برندها",
    accent: "وب‌سایت",
    rest: " می‌سازیم",
    statement: "از طراحی تا کدنویسی و انتشار، همه را خودمان انجام می‌دهیم.",
    work: "نمونه‌کارها",
  },
  stats: {
    nav: "آمار",
    srTitle: "«روند» در یک نگاه",
    intro:
      "از 1400 طراحی، انیمیشن و کد را کنار هم می‌گذاریم تا سایت شما هم دیده شود و ",
    introAccent: "هم نتیجه بدهد.",
    approach: "مراحل همکاری",
    items: [
      { value: 5, suffix: "+", label: "سال تجربه" },
      { value: 60, suffix: "+", label: "پروژه‌ی تحویل‌شده" },
      { value: 20, suffix: "+", label: "برند همکار" },
      { value: 98, suffix: "%", label: "رضایت مشتری" },
    ],
  },
  brandsSection: {
    nav: "برندها",
    title: "با ما کار کرده‌اند",
    note: "از فروشگاه‌های نوپا تا شرکت‌های فین‌تک",
  },
  work: {
    nav: "نمونه‌کارها",
    title: "نمونه‌کارها",
    note: "چند پروژه‌ی اخیر، از فروشگاه اینترنتی تا داشبورد یک سرویس پرداخت",
    all: "همه‌ی پروژه‌ها",
    listNav: "پروژه‌ها",
    listLabel: "فهرست پروژه‌ها",
    projects: [
      {
        slug: "kavir",
        title: "فروشگاه کاویر",
        summary: "فروشگاه اینترنتی صنایع‌دستی با پرداخت آنلاین و مدیریت موجودی",
        category: "فروشگاه اینترنتی",
        year: "1404",
        stack: "Next.js · Shopify",
        mock: "shop",
      },
      {
        slug: "novapay",
        title: "نواپی",
        summary: "سایت معرفی و داشبورد مشتریان برای یک سرویس پرداخت",
        category: "نرم‌افزار و فین‌تک",
        year: "1404",
        stack: "React · Node.js",
        mock: "dashboard",
      },
      {
        slug: "ara-clinic",
        title: "کلینیک آرا",
        summary: "وب‌سایت کلینیک دندان‌پزشکی با نوبت‌دهی آنلاین",
        category: "سلامت",
        year: "1403",
        stack: "Next.js · Sanity",
        mock: "clinic",
      },
      {
        slug: "sepehr",
        title: "مجله‌ی سپهر",
        summary: "مجله‌ی آنلاین با سیستم انتشار مقاله برای تیم تحریریه",
        category: "رسانه",
        year: "1403",
        stack: "Next.js · Strapi",
        mock: "magazine",
      },
    ] as Project[],
  },
  approach: {
    nav: "مراحل همکاری",
    title: "از درخواست تا انتشار",
    steps: [
      {
        label: "Submission",
        title: "ثبت درخواست",
        text: "فرم را پر می‌کنید. ظرف یک روز کاری جلسه‌ی آشنایی می‌گذاریم و محدوده‌ی کار را مشخص می‌کنیم.",
      },
      {
        label: "First draft approval",
        title: "تأیید طرح اولیه",
        text: "طرح اولیه‌ی صفحه‌ها را می‌بینید، نظرتان را می‌گویید و تأیید می‌کنید. تغییرها در همین مرحله اعمال می‌شود.",
      },
      {
        label: "Final build complete",
        title: "تحویل نهایی",
        text: "سایت را با جلوه‌های سه‌بعدی و انیمیشن می‌سازیم، آزمایش می‌کنیم و روی دامنه‌ی شما منتشر می‌کنیم.",
      },
    ],
  },
  contact: {
    nav: "تماس",
    lines: ["از پروژه‌تان", "برایمان بگویید"],
    note: "ظرف یک روز کاری پاسخ می‌دهیم. اگر ایمیل را ترجیح می‌دهید:",
  },
  form: {
    name: "نام",
    contact: "ایمیل یا شماره‌ی تماس",
    type: "نوع پروژه",
    message: "درباره‌ی پروژه",
    send: "ارسال پیام",
    sending: "در حال ارسال…",
    types: ["وب‌سایت شرکتی", "فروشگاه اینترنتی", "لندینگ پیج", "سایر"],
    errName: "نامتان را بنویسید",
    errContact: "ایمیل یا شماره‌ی تماس را درست وارد کنید",
    errMessage: "کمی بیشتر درباره‌ی پروژه بنویسید",
    errSend: "پیام ارسال نشد؛ دوباره تلاش کنید",
    sentTitle: "پیامتان رسید",
    sentText: "ظرف یک روز کاری پاسخ می‌دهیم",
    again: "ارسال پیام دیگر",
  },
  notFound: {
    title: "این صفحه پیدا نشد",
    lines: ["این صفحه", "پیدا نشد"],
    text: "نشانی را بررسی کنید یا از صفحه‌ی اصلی ادامه دهید.",
  },
  about: {
    nav: "درباره‌ی ما",
    lines: ["طراحی، انیمیشن", "و کد در یک تیم"],
    statement:
      "«روند» تیمی کوچک از طراحان و برنامه‌نویسان است. از 1400 برای برندها وب‌سایت می‌سازیم و هر پروژه را از ایده تا انتشار، خودمان پیش می‌بریم.",
    processNav: "روش کار",
    processTitle: "روش کار ما",
    statsNav: "در یک نگاه",
    process: [
      {
        title: "شناخت",
        text: "کسب‌وکار، مخاطب و هدف سایت را با هم روشن می‌کنیم.",
      },
      {
        title: "طراحی",
        text: "ساختار، ظاهر و انیمیشن هر صفحه را طراحی می‌کنیم.",
      },
      {
        title: "ساخت",
        text: "سایتی سریع و آماده‌ی رشد می‌سازیم و منتشرش می‌کنیم.",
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
      "Ravand is a web design and development studio, from strategy and design to code and launch.",
    email: "support@ravand.dev",
    phone: "+989122798088",
    address: "Kaveh Blvd, Tehran, Iran",
    rights: "© 2026 Ravand",
  },
  meta: {
    title: "Ravand | Web design and development",
    about: {
      title: "About",
      description: "About Ravand, a web design and development studio.",
    },
    projects: {
      title: "Work",
      description: "Website design and development projects by Ravand.",
    },
    contact: {
      title: "Contact",
      description:
        "Get in touch with Ravand to start a website design or development project.",
    },
  },
  nav: [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/projects", label: "Work" },
    { href: "/contact", label: "Contact" },
  ],
  nextPage: {
    "/": { href: "/about", label: "About" },
    "/about": { href: "/projects", label: "Work" },
    "/projects": { href: "/contact", label: "Contact" },
    "/contact": { href: "/", label: "Home" },
  },
  socials: [
    { href: "https://instagram.com", label: "Instagram" },
    { href: "https://linkedin.com", label: "LinkedIn" },
    { href: "https://t.me/+989122798088", label: "Telegram" },
  ],
  ui: {
    skip: "Skip to content",
    home: "home page",
    startProject: "Start a project",
    menu: "Menu",
    close: "Close",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    mainMenu: "Main menu",
    projectInMind: "Have a project in mind?",
    viewMore: "View more",
    progress: "Page progress",
    goTo: "Go to",
    backToTop: "Back to top",
    tagline: "Website design and development, from idea to launch.",
    scrollHint: "Scroll to explore",
    language: "Language",
    switchTo: "فارسی",
    lightMode: "Light mode",
    darkMode: "Dark mode",
    settings: "Display settings",
    available: "Available for new projects",
  },
  hero: {
    line1: "We connect brands",
    accent: "to the world",
    rest: ".",
    statement: "Website design and development, from idea to launch.",
    work: "Our work",
  },
  stats: {
    nav: "Numbers",
    srTitle: "Ravand at a glance",
    intro:
      "Since 2020 we have brought design, motion and code together to build sites that get seen and ",
    introAccent: "get results.",
    approach: "Our approach",
    items: [
      { value: 5, suffix: "+", label: "Years of experience" },
      { value: 60, suffix: "+", label: "Projects delivered" },
      { value: 20, suffix: "+", label: "Partner brands" },
      { value: 98, suffix: "%", label: "Client satisfaction" },
    ],
  },
  brandsSection: {
    nav: "Clients",
    title: "Brands we've worked with",
    note: "From new online shops to fintech companies.",
  },
  work: {
    nav: "Work",
    title: "Selected work",
    note: "A few recent projects, from an online shop to a payments dashboard.",
    all: "All projects",
    listNav: "Projects",
    listLabel: "Project list",
    projects: [
      {
        slug: "kavir",
        title: "Kavir Store",
        summary:
          "Handicrafts online shop with online payments and inventory management",
        category: "E-commerce",
        year: "2025",
        stack: "Next.js · Shopify",
        mock: "shop",
      },
      {
        slug: "novapay",
        title: "NovaPay",
        summary: "Marketing site and customer dashboard for a payments service",
        category: "Software & fintech",
        year: "2025",
        stack: "React · Node.js",
        mock: "dashboard",
      },
      {
        slug: "ara-clinic",
        title: "Ara Clinic",
        summary: "Dental clinic website with online booking",
        category: "Health",
        year: "2024",
        stack: "Next.js · Sanity",
        mock: "clinic",
      },
      {
        slug: "sepehr",
        title: "Sepehr Magazine",
        summary:
          "Online magazine with a publishing system for the editorial team",
        category: "Media",
        year: "2024",
        stack: "Next.js · Strapi",
        mock: "magazine",
      },
    ],
  },
  approach: {
    nav: "Process",
    title: "From request to launch",
    steps: [
      {
        label: "Submission",
        title: "Send a request",
        text: "You fill in the form; within one working day we set up an intro call and pin down the scope.",
      },
      {
        label: "First draft approval",
        title: "Approve the first draft",
        text: "You review the first draft of the pages, comment and approve; changes happen right there.",
      },
      {
        label: "Final build complete",
        title: "Final delivery",
        text: "The site is built with 3D effects and animation, tested and launched on your domain.",
      },
    ],
  },
  contact: {
    nav: "Contact",
    lines: ["Let's build it", "together"],
    note: "We reply within one working day. Or write to us directly at",
  },
  form: {
    name: "Name",
    contact: "Email or phone",
    type: "Project type",
    message: "About the project",
    send: "Send message",
    sending: "Sending…",
    types: ["Company website", "Online shop", "Landing page", "Other"],
    errName: "Please enter your name.",
    errContact: "Enter a valid email or phone number.",
    errMessage: "Tell us a little more.",
    errSend: "Sending failed. Please try again.",
    sentTitle: "Message received",
    sentText: "We'll reply within one working day.",
    again: "Send another",
  },
  notFound: {
    title: "Page not found",
    lines: ["This page", "doesn’t exist"],
    text: "Check the address, or carry on from the home page.",
  },
  about: {
    nav: "About",
    lines: ["Design, motion", "and code, one team"],
    statement:
      "Ravand is a small team of designers and developers that has been building websites for brands since 2020. We take every project from idea to launch ourselves.",
    processNav: "Process",
    processTitle: "How we work",
    statsNav: "At a glance",
    process: [
      {
        title: "Discover",
        text: "Together we clarify the business, the audience and what the site must do.",
      },
      {
        title: "Design",
        text: "We design the structure, look and motion of every page.",
      },
      {
        title: "Build",
        text: "We code the site to be fast, precise and ready to grow, then launch it.",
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
