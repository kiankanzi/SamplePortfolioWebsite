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
  },

  hero: {
    line1: "برای برندها",
    accent: "وب‌سایت",
    rest: " می‌سازیم",
    statement:
      "وب‌سایت‌هایی طراحی و توسعه می‌دهیم که هویت برند شما را نشان می‌دهند و مسیر ارتباط با مشتریانتان را ساده‌تر می‌کنند.",
    work: "دیدن پروژه‌ها",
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
        slug: "kavir",
        title: "فروشگاه کاویر",
        summary:
          "طراحی فروشگاه آنلاین صنایع‌دستی با امکان پرداخت اینترنتی و مدیریت محصولات و موجودی.",
        category: "فروشگاه اینترنتی",
        year: "1404",
        stack: "Next.js · Shopify",
        mock: "shop",
      },
      {
        slug: "novapay",
        title: "نواپی",
        summary:
          "طراحی وب‌سایت معرفی خدمات و داشبورد اختصاصی برای دسترسی و مدیریت اطلاعات مشتریان.",
        category: "نرم‌افزار و فین‌تک",
        year: "1404",
        stack: "React · Node.js",
        mock: "dashboard",
      },
      {
        slug: "ara-clinic",
        title: "کلینیک آرا",
        summary:
          "وب‌سایت معرفی خدمات کلینیک دندان‌پزشکی با امکان آشنایی با خدمات و دریافت نوبت آنلاین.",
        category: "سلامت",
        year: "1403",
        stack: "Next.js · Sanity",
        mock: "clinic",
      },
      {
        slug: "sepehr",
        title: "مجله‌ی سپهر",
        summary:
          "طراحی مجله‌ی آنلاین با سیستم مدیریت محتوا برای انتشار و مدیریت مطالب تحریریه.",
        category: "رسانه",
        year: "1403",
        stack: "Next.js · Strapi",
        mock: "magazine",
      },
    ] as Project[],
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
  },

  hero: {
    line1: "Thoughtful digital",
    accent: "experiences",
    rest: " for growing brands.",
    statement:
      "We design and build websites that bring your brand to life and make it easier for people to connect with your business.",
    work: "Explore our work",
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
        slug: "kavir",
        title: "Kavir Store",
        summary:
          "An online handicrafts store with integrated payments and product inventory management.",
        category: "E-commerce",
        year: "2025",
        stack: "Next.js · Shopify",
        mock: "shop",
      },
      {
        slug: "novapay",
        title: "NovaPay",
        summary:
          "A service website and customer dashboard designed to make information and account management easier.",
        category: "Software & Fintech",
        year: "2025",
        stack: "React · Node.js",
        mock: "dashboard",
      },
      {
        slug: "ara-clinic",
        title: "Ara Clinic",
        summary:
          "A dental clinic website where visitors can explore services and book appointments online.",
        category: "Healthcare",
        year: "2024",
        stack: "Next.js · Sanity",
        mock: "clinic",
      },
      {
        slug: "sepehr",
        title: "Sepehr Magazine",
        summary:
          "An online magazine with a content management system built around the editorial team's workflow.",
        category: "Media",
        year: "2024",
        stack: "Next.js · Strapi",
        mock: "magazine",
      },
    ],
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
