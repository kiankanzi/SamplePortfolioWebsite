import nodemailer from "nodemailer";

/*
  Receives the "Work with us" form and emails it to the team (support@ravand.dev by
  default) through the SMTP mailbox set in the environment:

    SMTP_HOST     mail server, e.g. mail.ravand.dev (cPanel: Email Accounts > Connect Devices)
    SMTP_PORT     465 (SSL, default) or 587 (STARTTLS)
    SMTP_USER     the mailbox that sends, e.g. no-reply@ravand.dev
    SMTP_PASS     that mailbox's password (set it in the host's settings, never in code)
    CONTACT_TO    where enquiries go (default support@ravand.dev)
    CONTACT_FROM  sender address (default SMTP_USER)

  If the mail server is not configured, production answers 503 so the visitor sees
  "not sent, try again" instead of an enquiry that silently goes nowhere.
*/

type Enquiry = {
  name?: string;
  contact?: string; // email or phone number
  type?: string;
  message?: string;
  website?: string; // honeypot: hidden from people, filled in by bots
};

const clean = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneLine = (v: string) => v.replace(/[\r\n\t]+/g, " ");
const emailRe = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/;
const phoneRe = /^[+\d۰-۹\s()-]{8,}$/;
const escapeHtml = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

function transport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE } = process.env;
  if (!SMTP_HOST) return null;
  const port = Number(SMTP_PORT || 465);
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: SMTP_SECURE ? SMTP_SECURE === "true" : port === 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
}

export async function POST(request: Request) {
  let body: Enquiry;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const enquiry = {
    name: oneLine(clean(body.name, 120)),
    contact: oneLine(clean(body.contact, 200)),
    type: oneLine(clean(body.type, 60)),
    message: clean(body.message, 4000),
  };

  // Bots fill the hidden field; answer as if sent and drop it.
  if (clean(body.website, 200)) return Response.json({ ok: true });

  const errors: string[] = [];
  if (!enquiry.name) errors.push("name");
  if (!emailRe.test(enquiry.contact) && !phoneRe.test(enquiry.contact)) errors.push("contact");
  if (enquiry.message.length < 10) errors.push("message");
  if (errors.length) {
    return Response.json({ ok: false, errors }, { status: 422 });
  }

  const mailer = transport();
  if (!mailer) {
    if (process.env.NODE_ENV === "production") {
      console.error("[contact] SMTP is not configured; enquiry not delivered");
      return Response.json({ ok: false, error: "not_configured" }, { status: 503 });
    }
    console.log("[contact] SMTP not configured (development); enquiry:", enquiry);
    return Response.json({ ok: true });
  }

  const to = process.env.CONTACT_TO || "support@ravand.dev";
  const from = process.env.CONTACT_FROM || process.env.SMTP_USER || to;
  const isEmail = emailRe.test(enquiry.contact);
  const rows: [string, string][] = [
    ["Name", enquiry.name],
    [isEmail ? "Email" : "Phone", enquiry.contact],
    ["Project type", enquiry.type || "-"],
  ];

  try {
    await mailer.sendMail({
      from: { name: "Website enquiry", address: from },
      to,
      replyTo: isEmail ? { name: enquiry.name, address: enquiry.contact } : undefined,
      subject: `New enquiry: ${enquiry.name}${enquiry.type ? ` (${enquiry.type})` : ""}`,
      text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${enquiry.message}\n`,
      html: `<table style="font:14px/1.6 system-ui,sans-serif;border-collapse:collapse">${rows
        .map(([k, v]) => `<tr><td style="padding:2px 16px 2px 0;color:#666">${k}</td><td dir="auto">${escapeHtml(v)}</td></tr>`)
        .join("")}</table><p dir="auto" style="font:15px/1.7 system-ui,sans-serif;white-space:pre-wrap">${escapeHtml(enquiry.message)}</p>`,
    });
  } catch (err) {
    console.error("[contact] sending failed:", err instanceof Error ? err.message : err);
    return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
  }

  return Response.json({ ok: true });
}
