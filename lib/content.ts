/*
  All site copy, in Persian (default, right-to-left) and English (left-to-right).
  The agency name, figures, brands and projects are stand-ins: replace them before launch.
  Paths in `href` are written without a language prefix; use localePath() to link.
*/

export const locales = ["fa", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fa";
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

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
  { name: "نوا‌پی", style: "fa-bold" },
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
    name: "پیوند",
    description: "پیوند استودیوی طراحی و توسعهٔ وب‌سایت است؛ از استراتژی و طراحی تا کدنویسی و انتشار.",
    email: "hello@peyvand.example",
    phone: "021 0000 0000",
    address: "تهران، خیابان ولیعصر",
    rights: "© 1405 پیوند",
  },
  meta: {
    title: "پیوند | طراحی و توسعهٔ وب‌سایت",
    about: { title: "درباره ما", description: "دربارهٔ استودیو طراحی و توسعهٔ وب پیوند." },
    projects: { title: "نمونه کارها", description: "پروژه‌های طراحی و توسعهٔ وب‌سایت استودیو پیوند." },
    contact: { title: "تماس با ما", description: "برای شروع پروژهٔ طراحی یا توسعهٔ وب‌سایت با پیوند تماس بگیرید." },
  },
  nav: [
    { href: "/", label: "خانه" },
    { href: "/about", label: "درباره ما" },
    { href: "/projects", label: "نمونه کارها" },
    { href: "/contact", label: "تماس با ما" },
  ],
  /* Each page leads on to the next one in its footer band. */
  nextPage: {
    "/": { href: "/about", label: "درباره ما" },
    "/about": { href: "/projects", label: "نمونه کارها" },
    "/projects": { href: "/contact", label: "تماس با ما" },
    "/contact": { href: "/", label: "خانه" },
  } as Record<string, { href: string; label: string }>,
  socials: [
    { href: "https://instagram.com", label: "اینستاگرام" },
    { href: "https://linkedin.com", label: "لینکدین" },
    { href: "https://t.me", label: "تلگرام" },
  ],
  ui: {
    skip: "رفتن به محتوای اصلی",
    home: "صفحهٔ اصلی",
    startProject: "شروع پروژه",
    menu: "منو",
    close: "بستن",
    openMenu: "باز کردن منو",
    closeMenu: "بستن منو",
    mainMenu: "منوی اصلی",
    projectInMind: "پروژه‌ای در ذهن دارید؟",
    viewMore: "مشاهدهٔ بیشتر",
    progress: "پیشرفت صفحه",
    goTo: "رفتن به",
    backToTop: "بازگشت به بالای صفحه",
    tagline: "طراحی و ساخت وب‌سایت، از ایده تا انتشار.",
    scrollHint: "برای دیدن ادامه اسکرول کنید",
    language: "زبان",
    switchTo: "English",
    lightMode: "حالت روشن",
    darkMode: "حالت تیره",
    settings: "تنظیمات نمایش",
  },
  hero: {
    line1: "برند شما را",
    accent: "به دنیا وصل",
    rest: " می‌کنیم",
    statement: "طراحی و ساخت وب‌سایت، از ایده تا انتشار.",
    work: "نمونه کارها",
  },
  stats: {
    nav: "آمار",
    srTitle: "پیوند در یک نگاه",
    intro: "از 1393 طراحی، حرکت و کد را کنار هم می‌گذاریم تا سایت‌هایی بسازیم که هم دیده شوند و ",
    introAccent: "هم کار کنند.",
    approach: "رویکرد ما",
    items: [
      { value: 12, suffix: "+", label: "سال تجربه" },
      { value: 180, suffix: "+", label: "پروژهٔ تحویل‌شده" },
      { value: 60, suffix: "+", label: "برند همکار" },
      { value: 98, suffix: "%", label: "رضایت مشتری" },
    ],
  },
  brandsSection: { nav: "برندها", title: "با ما کار کرده‌اند", note: "از فروشگاه‌های تازه‌کار تا شرکت‌های فین‌تک." },
  work: {
    nav: "نمونه کارها",
    title: "نمونه کارها",
    note: "چند پروژهٔ اخیر؛ از فروشگاه اینترنتی تا داشبورد یک سرویس پرداخت.",
    all: "همهٔ پروژه‌ها",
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
        title: "نوا‌پی",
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
        title: "مجلهٔ سپهر",
        summary: "مجلهٔ آنلاین با سیستم انتشار مقاله برای تیم تحریریه",
        category: "رسانه",
        year: "1403",
        stack: "Next.js · Strapi",
        mock: "magazine",
      },
    ] as Project[],
  },
  approach: {
    nav: "روند کار",
    title: "از درخواست تا انتشار",
    steps: [
      {
        label: "Submission",
        title: "ثبت درخواست",
        text: "فرم را پر می‌کنید؛ ظرف یک روز کاری جلسهٔ آشنایی را می‌گذاریم و دامنهٔ کار را روشن می‌کنیم.",
      },
      {
        label: "First draft approval",
        title: "تأیید طرح اولیه",
        text: "طرح اولیهٔ صفحه‌ها را می‌بینید، نظر می‌دهید و تأیید می‌کنید؛ تغییرها همین‌جا اعمال می‌شوند.",
      },
      {
        label: "Final build complete",
        title: "تحویل نهایی",
        text: "سایت با جلوه‌های سه‌بعدی و انیمیشن ساخته، آزمایش و روی دامنهٔ شما منتشر می‌شود.",
      },
    ],
  },
  contact: {
    nav: "تماس",
    lines: ["بیایید", "با هم بسازیم"],
    note: "ظرف یک روز کاری پاسخ می‌دهیم. یا مستقیم بنویسید به",
  },
  form: {
    name: "نام",
    contact: "ایمیل یا شماره تماس",
    type: "نوع پروژه",
    message: "دربارهٔ پروژه",
    send: "ارسال پیام",
    sending: "در حال ارسال…",
    types: ["وب‌سایت شرکتی", "فروشگاه اینترنتی", "لندینگ پیج", "سایر"],
    errName: "نام خود را بنویسید.",
    errContact: "ایمیل یا شماره تماس معتبر وارد کنید.",
    errMessage: "کمی بیشتر بنویسید.",
    errSend: "ارسال انجام نشد. دوباره تلاش کنید.",
    sentTitle: "پیام شما رسید",
    sentText: "ظرف یک روز کاری پاسخ می‌دهیم.",
    again: "پیام دیگر",
  },
  about: {
    nav: "درباره ما",
    lines: ["طراحی، حرکت", "و کد در یک تیم"],
    statement:
      "پیوند تیمی کوچک از طراحان و برنامه‌نویسان است که از 1393 برای برندها وب‌سایت می‌سازد. هر پروژه را از ایده تا انتشار، خودمان جلو می‌بریم.",
    processNav: "روش کار",
    processTitle: "روش کار ما",
    statsNav: "در یک نگاه",
    process: [
      { title: "کشف", text: "کسب‌وکار، مخاطب و هدف سایت را با هم روشن می‌کنیم." },
      { title: "طراحی", text: "ساختار، ظاهر و حرکت هر صفحه را طراحی می‌کنیم." },
      { title: "ساخت", text: "سایت را سریع، دقیق و آمادهٔ رشد کدنویسی و منتشر می‌کنیم." },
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
    name: "Peyvand",
    description: "Peyvand is a web design and development studio, from strategy and design to code and launch.",
    email: "hello@peyvand.example",
    phone: "+98 21 0000 0000",
    address: "Valiasr Street, Tehran",
    rights: "© 2026 Peyvand",
  },
  meta: {
    title: "Peyvand | Web design and development",
    about: { title: "About", description: "About Peyvand, a web design and development studio." },
    projects: { title: "Work", description: "Website design and development projects by Peyvand." },
    contact: { title: "Contact", description: "Get in touch with Peyvand to start a website design or development project." },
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
    { href: "https://t.me", label: "Telegram" },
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
    srTitle: "Peyvand at a glance",
    intro: "Since 2014 we have brought design, motion and code together to build sites that get seen and ",
    introAccent: "get results.",
    approach: "Our approach",
    items: [
      { value: 12, suffix: "+", label: "Years of experience" },
      { value: 180, suffix: "+", label: "Projects delivered" },
      { value: 60, suffix: "+", label: "Partner brands" },
      { value: 98, suffix: "%", label: "Client satisfaction" },
    ],
  },
  brandsSection: { nav: "Clients", title: "Brands we've worked with", note: "From new online shops to fintech companies." },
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
        summary: "Handicrafts online shop with online payments and inventory management",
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
        summary: "Online magazine with a publishing system for the editorial team",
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
  about: {
    nav: "About",
    lines: ["Design, motion", "and code, one team"],
    statement:
      "Peyvand is a small team of designers and developers that has been building websites for brands since 2014. We take every project from idea to launch ourselves.",
    processNav: "Process",
    processTitle: "How we work",
    statsNav: "At a glance",
    process: [
      { title: "Discover", text: "Together we clarify the business, the audience and what the site must do." },
      { title: "Design", text: "We design the structure, look and motion of every page." },
      { title: "Build", text: "We code the site to be fast, precise and ready to grow, then launch it." },
    ],
  },
};

export const content: Record<Locale, Content> = { fa, en };
export const getContent = (locale: string): Content => content[isLocale(locale) ? locale : defaultLocale];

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
