/*
  Placeholder content for the first draft.
  The agency name, figures, brands and projects below are stand-ins:
  replace them with the real ones before launch.
*/

export const site = {
  name: "پیوند",
  latinName: "Peyvand",
  description:
    "پیوند استودیوی طراحی و توسعهٔ وب‌سایت است؛ از استراتژی و طراحی تا کدنویسی و انتشار.",
  email: "hello@peyvand.example",
  phone: "۰۲۱ ۰۰۰۰ ۰۰۰۰",
  address: "تهران، خیابان ولیعصر",
};

export const nav = [
  { href: "/", label: "خانه" },
  { href: "/about", label: "درباره ما" },
  { href: "/projects", label: "نمونه کارها" },
  { href: "/contact", label: "تماس با ما" },
];

export const socials = [
  { href: "https://instagram.com", label: "اینستاگرام" },
  { href: "https://linkedin.com", label: "لینکدین" },
  { href: "https://t.me", label: "تلگرام" },
];

export const stats = [
  { value: 12, suffix: "+", label: "سال تجربه در طراحی و توسعهٔ وب" },
  { value: 180, suffix: "+", label: "وب‌سایت و فروشگاه تحویل‌شده" },
  { value: 60, suffix: "+", label: "برند که با ما کار کرده‌اند" },
  { value: 98, suffix: "٪", label: "مشتریانی که دوباره برمی‌گردند" },
];

export type Brand = {
  name: string;
  style: "latin-bold" | "latin-light" | "latin-mono" | "fa-bold" | "fa-light";
};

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

export type Project = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  year: string;
  stack: string;
  mock: "shop" | "dashboard" | "clinic" | "magazine";
};

export const projects: Project[] = [
  {
    slug: "kavir",
    title: "فروشگاه کاویر",
    summary: "فروشگاه اینترنتی صنایع‌دستی با پرداخت آنلاین و مدیریت موجودی",
    category: "فروشگاه اینترنتی",
    year: "۱۴۰۴",
    stack: "Next.js · Shopify",
    mock: "shop",
  },
  {
    slug: "novapay",
    title: "نوا‌پی",
    summary: "سایت معرفی و داشبورد مشتریان برای یک سرویس پرداخت",
    category: "نرم‌افزار و فین‌تک",
    year: "۱۴۰۴",
    stack: "React · Node.js",
    mock: "dashboard",
  },
  {
    slug: "ara-clinic",
    title: "کلینیک آرا",
    summary: "وب‌سایت کلینیک دندان‌پزشکی با نوبت‌دهی آنلاین",
    category: "سلامت",
    year: "۱۴۰۳",
    stack: "Next.js · Sanity",
    mock: "clinic",
  },
  {
    slug: "sepehr",
    title: "مجلهٔ سپهر",
    summary: "مجلهٔ آنلاین با سیستم انتشار مقاله برای تیم تحریریه",
    category: "رسانه",
    year: "۱۴۰۳",
    stack: "Next.js · Strapi",
    mock: "magazine",
  },
];

export const projectTypes = [
  "وب‌سایت شرکتی",
  "فروشگاه اینترنتی",
  "لندینگ پیج",
  "طراحی مجدد سایت",
  "سایر",
];

export const budgets = [
  "کمتر از ۱۰۰ میلیون تومان",
  "۱۰۰ تا ۳۰۰ میلیون تومان",
  "۳۰۰ تا ۶۰۰ میلیون تومان",
  "بیش از ۶۰۰ میلیون تومان",
  "هنوز مشخص نیست",
];
