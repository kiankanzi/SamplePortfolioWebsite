import type { Metadata } from "next";
import { Contact } from "@/components/sections/contact";

export const metadata: Metadata = {
  title: "تماس با ما",
  description: "برای شروع پروژهٔ طراحی یا توسعهٔ وب‌سایت با پیوند تماس بگیرید.",
};

export default function ContactPage() {
  return <Contact headingLevel="h1" />;
}
