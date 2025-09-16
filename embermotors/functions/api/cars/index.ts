export const onRequestGet: PagesFunction = async ({ env }) => {
  const db = (env as any).DB;
  const { results } = await db
    .prepare(
      "SELECT slug,model,price,currency,year,location,verified FROM cars ORDER BY created_at DESC"
    )
    .all();
  return new Response(JSON.stringify(results), {
    headers: { "Content-Type": "application/json" },
  });
};

export const onRequestPost: PagesFunction = async ({ env, request }) => {
  const db = (env as any).DB;
  const body = await request.json();
  await db
    .prepare(
      "INSERT INTO cars (slug,model,price,currency,year,mileage,location,verified,tags,specs,highlights,condition,history,documents,gallery) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)"
    )
    .bind(
      body.slug,
      body.model,
      body.price,
      body.currency ?? "EUR",
      body.year,
      body.mileage,
      body.location,
      body.verified ? 1 : 0,
      JSON.stringify(body.tags || []),
      JSON.stringify(body.specs || {}),
      JSON.stringify(body.highlights || []),
      JSON.stringify(body.condition || []),
      JSON.stringify(body.history || []),
      JSON.stringify(body.documents || []),
      JSON.stringify(body.gallery || [])
    )
    .run();
  return new Response(JSON.stringify({ ok: true }), { status: 201 });
};

