/*
  Receives the "Work with us" form.
  It validates the request and logs it for now; connect an email or CRM
  service (for example Resend) here before launch so enquiries reach the team.
*/

type Enquiry = {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  type?: string;
  budget?: string;
  message?: string;
};

const clean = (v: unknown, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  let body: Enquiry;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const enquiry = {
    name: clean(body.name, 120),
    email: clean(body.email, 200),
    phone: clean(body.phone, 40),
    company: clean(body.company, 120),
    type: clean(body.type, 60),
    budget: clean(body.budget, 60),
    message: clean(body.message, 4000),
  };

  const errors: string[] = [];
  if (!enquiry.name) errors.push("name");
  if (!/^\S+@\S+\.\S+$/.test(enquiry.email)) errors.push("email");
  if (enquiry.message.length < 10) errors.push("message");
  if (errors.length) {
    return Response.json({ ok: false, errors }, { status: 422 });
  }

  console.log("[contact] new enquiry", enquiry);
  return Response.json({ ok: true });
}
