import React, { useState } from "react";

export default function Admin() {
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({
    slug: "",
    model: "",
    price: 0,
    currency: "EUR",
    year: 2024,
    mileage: "",
    location: "",
    verified: false,
    gallery: "",
  });
  const update = (k: string, v: any) => setForm((s) => ({ ...s, [k]: v }));

  return (
    <div className="min-h-screen bg-neutral-50 p-6">
      <h1 className="text-2xl font-semibold">Admin Dashboard (MVP)</h1>
      <p className="text-sm text-neutral-600 mt-1">
        Add a new car. (Protect with Cloudflare Access later.)
      </p>

      <div className="mt-4 grid gap-3 max-w-xl">
        {(
          [
            ["Slug", "slug"],
            ["Model", "model"],
            ["Price", "price"],
            ["Year", "year"],
            ["Mileage", "mileage"],
            ["Location", "location"],
            ["Currency", "currency"],
          ] as const
        ).map(([label, key]) => (
          <label key={key} className="text-sm">
            <div className="text-neutral-600 mb-1">{label}</div>
            <input
              className="w-full rounded border px-3 py-2"
              value={(form as any)[key] as any}
              onChange={(e) =>
                update(
                  key,
                  key === "price" || key === "year"
                    ? Number(e.target.value)
                    : e.target.value
                )
              }
            />
          </label>
        ))}
        <label className="text-sm flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.verified}
            onChange={(e) => update("verified", e.target.checked)}
          />
          Verified
        </label>
        <label className="text-sm">
          <div className="text-neutral-600 mb-1">Gallery (comma-separated URLs)</div>
          <textarea
            className="w-full rounded border px-3 py-2"
            rows={3}
            value={form.gallery}
            onChange={(e) => update("gallery", e.target.value)}
          />
        </label>

        <button
          className="rounded-2xl bg-black text-white px-4 py-2"
          onClick={async () => {
            const body = {
              ...form,
              gallery: form.gallery
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            };
            const res = await fetch("/api/cars", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            });
            setMsg(res.ok ? "Saved!" : "Failed: " + (await res.text()));
          }}
        >
          Save
        </button>
        {msg && <div className="text-sm mt-2">{msg}</div>}
      </div>
    </div>
  );
}
