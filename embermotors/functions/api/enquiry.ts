export const onRequestPost: PagesFunction = async (ctx) => {
  const { RESEND_API_KEY, ENQUIRY_TO } = ctx.env as any;
  const data = await ctx.request.json();

  const subject = `Enquiry: ${data.model ?? "Car"}`;
  const text = [
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone || "-"}`,
    "",
    "Message:",
    data.message || "-",
    "",
    "---- Selection ----",
    data.finance ? JSON.stringify(data.finance, null, 2) : "Finance: none",
    `Warranty: ${data.warranty || "none"}`,
    "",
    `Ref: ${data.model} (${data.year})`
  ].join("\n");

  const resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Embermotors <no-reply@embermotors.com>",
      to: [ENQUIRY_TO],
      subject,
      text,
    }),
  });

  if (!resp.ok) {
    const body = await resp.text();
    return new Response(JSON.stringify({ ok: false, error: body }), { status: 500 });
  }
  return new Response(JSON.stringify({ ok: true }), { status: 200 });
};
