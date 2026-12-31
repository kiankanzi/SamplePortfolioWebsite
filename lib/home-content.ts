import type { Locale } from "@/lib/content";

/*
  Copy of the homepage sections that are drawn on the server only (work, questions, contact).
  It is kept out of lib/content.ts on purpose: that file is part of the script every page
  loads, in both languages. Import this one from Server Components only, and pass what a
  client component needs as props, so these texts reach the visitor as HTML and nothing else.
*/
export type HomeProject = { name: string; sub: string; kind: "business" | "store" | "platform" };

const fa = {
  work: {
    note: "طرح را پیش از ساخت می‌بینید و تأیید می‌کنید. دستگیره را بکشید و طرح را با سایت نهایی مقایسه کنید.",
    plan: "طرح",
    live: "سایت نهایی",
    slide: "مقایسه‌ی طرح با سایت نهایی",
    visit: "باز کردن atiehprint.com",
    show: "نوع پروژه",
    filters: { all: "همه", business: "وب‌سایت شرکتی", store: "فروشگاه اینترنتی", platform: "پلتفرم" },
    /* In the order they are shown. A project that is not listed here comes last, under "all" only. */
    projects: {
      Fitora: { name: "فیتورا", sub: "باشگاه آنلاین", kind: "platform" },
      "karen-gallery": { name: "گالری ساعت کارن", sub: "فروشگاه نمایشی ساعت", kind: "store" },
      Sini: { name: "سینی", sub: "سفارش غذا", kind: "platform" },
      honey: { name: "دسترنج", sub: "فروشگاه نمایشی عسل", kind: "store" },
      travify: { name: "Travify", sub: "گردشگری", kind: "business" },
      "tehran-vet-clinic": { name: "کلینیک دامپزشکی طهران", sub: "دامپزشکی", kind: "business" },
      voltera: { name: "ولترا", sub: "شارژ خودروی برقی", kind: "business" },
    } as Record<string, HomeProject | undefined>,
  },
  questions: {
    nav: "سؤال‌ها",
    title: "سؤال‌های پیش از شروع",
    still: "سؤالتان اینجا نیست؟",
    ask: "از دستیار روند بپرسید",
    items: [
      {
        q: "هزینه چطور مشخص می‌شود؟",
        a: "به نوع سایت، امکانات و محدوده‌ی کار بستگی دارد. نیازتان را در فرم بنویسید. ظرف یک روز کاری پاسخ می‌دهیم.",
      },
      {
        q: "ساخت سایت چقدر طول می‌کشد؟",
        a: "به محدوده‌ی کار بستگی دارد. در اولین گفتگو نیازتان را بررسی می‌کنیم و بعد برنامه‌ی کار را با هم می‌چینیم.",
      },
      {
        q: "پیش از ساخت، طرح را می‌بینم؟",
        a: "بله. اول ساختار و ظاهر صفحه‌ها را طراحی می‌کنیم و بازخوردتان را اعمال می‌کنیم. ساخت بعد از تأیید شما شروع می‌شود.",
      },
      {
        q: "سایت می‌تواند فارسی و انگلیسی باشد؟",
        a: "بله. همین سایت یک نمونه است: دو زبان، هرکدام با جهت نوشتن خودش.",
      },
      {
        q: "می‌شود فقط طراحی را به شما بسپاریم؟",
        a: "بله. اگر برنامه‌نویس دارید، صفحه‌ها را طراحی می‌کنیم و فایل‌ها را تحویل می‌دهیم.",
      },
      {
        q: "در پایان، سایت مال کیست؟",
        a: "سایت روی دامنه‌ی خودتان منتشر می‌شود.",
      },
    ],
  },
  contact: {
    note: "کمی درباره‌ی پروژه‌تان بنویسید. پیام شما را بررسی می‌کنیم و ظرف یک روز کاری پاسخ می‌دهیم.",
    next: {
      title: "بعد از ارسال",
      items: ["پیامتان را می‌خوانیم", "ظرف یک روز کاری پاسخ می‌دهیم", "گفتگو می‌کنیم و محدوده و برنامه‌ی کار را می‌فرستیم"],
    },
    help: {
      title: "چه بنویسید",
      items: ["کسب‌وکارتان چیست", "سایت باید چه کاری انجام دهد", "چه سایت‌هایی را می‌پسندید", "چه تاریخی در نظر دارید"],
    },
    phone: "تلفن و تلگرام",
    email: "ایمیل",
    address: "نشانی",
  },
};

type HomeContent = typeof fa;

const en: HomeContent = {
  work: {
    note: "You see and approve the plan before we build. Drag the handle to compare the two.",
    plan: "Plan",
    live: "Live site",
    slide: "Compare the plan with the live site",
    visit: "Open atiehprint.com",
    show: "Project type",
    filters: { all: "All", business: "Business websites", store: "Online stores", platform: "Platforms" },
    /* In the order they are shown. A project that is not listed here comes last, under "all" only. */
    projects: {
      Fitora: { name: "Fitora", sub: "Online gym", kind: "platform" },
      "karen-gallery": { name: "Karen Gallery", sub: "Watch boutique, demo", kind: "store" },
      Sini: { name: "Sini", sub: "Food ordering", kind: "platform" },
      honey: { name: "Dastranj", sub: "Honey shop, demo", kind: "store" },
      travify: { name: "Travify", sub: "Travel", kind: "business" },
      "tehran-vet-clinic": { name: "Tehran Vet Clinic", sub: "Veterinary care", kind: "business" },
      voltera: { name: "Voltera", sub: "EV charging", kind: "business" },
    } as Record<string, HomeProject | undefined>,
  },
  questions: {
    nav: "Questions",
    title: "Questions before we start",
    still: "Your question isn't here?",
    ask: "Ask the Ravand assistant",
    items: [
      {
        q: "How is the price worked out?",
        a: "It depends on the type of site, its features and the scope of the work. Describe what you need in the form and we reply within one business day.",
      },
      {
        q: "How long does a project take?",
        a: "It depends on the scope. We look at what you need in the first conversation and then plan the work with you.",
      },
      {
        q: "Will I see the design before you build it?",
        a: "Yes. We design the structure and look of the pages first and apply your feedback. Building starts once you approve.",
      },
      {
        q: "Can the site be in Persian and English?",
        a: "Yes. This site is an example: both languages, each with its own reading direction.",
      },
      {
        q: "Can you design the interface only?",
        a: "Yes. If you have your own developers, we design the pages and hand over the files.",
      },
      {
        q: "Who owns the site at the end?",
        a: "It is published on your own domain.",
      },
    ],
  },
  contact: {
    note: "Tell us a little about your project. We'll review your message and get back to you within one business day.",
    next: {
      title: "What happens next",
      items: ["We read your message", "You hear from us within one business day", "We talk, then send you the scope and plan"],
    },
    help: {
      title: "Useful to mention",
      items: ["What your business does", "What the site should do for you", "Websites you like", "A date you have in mind"],
    },
    phone: "Phone and Telegram",
    email: "Email",
    address: "Address",
  },
};

const home: Record<Locale, HomeContent> = { fa, en };

export const getHomeContent = (locale: Locale): HomeContent => home[locale];
