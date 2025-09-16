export const onRequestGet: PagesFunction = async ({ env, params }) => {
  const { results } = await (env as any).DB
    .prepare("SELECT * FROM cars WHERE slug=?")
    .bind((params as any).slug)
    .all();
  if (!results.length) return new Response("Not found", { status: 404 });
  const row: any = results[0];
  const parse = (k: string) => (row[k] ? JSON.parse(row[k]) : k === "specs" ? {} : []);
  return new Response(
    JSON.stringify({
      slug: row.slug,
      model: row.model,
      price: row.price,
      currency: row.currency,
      year: row.year,
      mileage: row.mileage,
      location: row.location,
      verified: !!row.verified,
      tags: parse("tags"),
      specs: parse("specs"),
      highlights: parse("highlights"),
      condition: parse("condition"),
      history: parse("history"),
      documents: parse("documents"),
      gallery: parse("gallery"),
    }),
    { headers: { "Content-Type": "application/json" } }
  );
};

