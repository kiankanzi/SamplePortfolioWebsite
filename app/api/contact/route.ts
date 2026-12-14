/*
  Receives the "Work with us" form.
  It validates the request and logs it for now; connect an email or CRM
  service (for example Resend) here before launch so enquiries reach the team.
*/

type Enquiry = {
  name?: string;
  contact?: string; // email or phone number
  type?: string;
  message?: string;
};

const clean = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const emailRe = /^\S+@\S+\.\S+$/;
const phoneRe = /^[+\d۰-۹\s()-]{8,}$/;

export async function POST(request: Request) {
  let body: Enquiry;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const enquiry = {
    name: clean(body.name, 120),
    contact: clean(body.contact, 200),
    type: clean(body.type, 60),
    message: clean(body.message, 4000),
  };

  const errors: string[] = [];
  if (!enquiry.name) errors.push("name");
  if (!emailRe.test(enquiry.contact) && !phoneRe.test(enquiry.contact)) errors.push("contact");
  if (enquiry.message.length < 10) errors.push("message");
  if (errors.length) {
    return Response.json({ ok: false, errors }, { status: 422 });
  }

  console.log("[contact] new enquiry", enquiry);
  return Response.json({ ok: true });
}
