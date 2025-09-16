import React, { useState } from "react";
import { useParams } from "react-router-dom";
import cars from "../data/cars.json";

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <path
        d="M5 12h14m-6-6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function CarPage() {
  const { slug } = useParams();
  const found = (cars as any).find((c: any) => c.slug === slug);
  const car = found || (cars as any)[0];

  const [lang, setLang] = useState<"en" | "de">("en");
  const [upfront, setUpfront] = useState(0);
  const [term, setTerm] = useState(48);
  const [rate, setRate] = useState(5.5);
  const [financeType, setFinanceType] = useState<null | string>(null);
  const [warranty, setWarranty] = useState("none");
  const [formMsg, setFormMsg] = useState("");
  const [sending, setSending] = useState(false);

  const t = (en: string, de: string) => (lang === "en" ? en : de);

  const fmt = (n: number) =>
    new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(n);

  const price = car.price;
  const upfrontVal = Math.min(upfront, price * 0.9);

  // Finance calcs
  const calcNormal = () => {
    const loan = price - upfrontVal;
    const monthly =
      (loan * (rate / 100 / 12)) / (1 - Math.pow(1 + rate / 100 / 12, -term));
    return monthly > 0 ? monthly : 0;
  };

  const calcBalloon = () => {
    const balloon = price * 0.5;
    const loan = price - upfrontVal - balloon;
    const monthly =
      (loan * (rate / 100 / 12)) / (1 - Math.pow(1 + rate / 100 / 12, -term));
    return monthly > 0 ? monthly : 0;
  };

  const calcLeasing = () => {
    const upfrontReq = price * 0.3;
    const loan = price - upfrontReq;
    const leasingRate = 12; // 12% interest
    const monthly =
      (loan * (leasingRate / 100 / 12)) /
      (1 - Math.pow(1 + leasingRate / 100 / 12, -term));
    return monthly > 0 ? monthly : 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setFormMsg("");
    const form = e.target as HTMLFormElement;
    const data = {
      name: (form.querySelector('input[name="name"]') as any)?.value,
      email: (form.querySelector('input[name="email"]') as any)?.value,
      phone: (form.querySelector('input[name="phone"]') as any)?.value,
      message: (form.querySelector('textarea[name="message"]') as any)?.value,
      model: car.model,
      year: car.year,
      finance:
        financeType === "normal"
          ? { type: "Normal", monthly: Math.round(calcNormal()) }
          : financeType === "balloon"
          ? { type: "Balloon", monthly: Math.round(calcBalloon()) }
          : financeType === "leasing"
          ? { type: "Company Leasing", monthly: Math.round(calcLeasing()) }
          : null,
      warranty:
        warranty === "oneYear"
          ? "1 year Gewährleistung - 1749 EUR"
          : "None",
    };

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setFormMsg(t("Enquiry sent! We will respond within 1 workday.", "Anfrage gesendet! Wir antworten in der Regel innerhalb eines Werktags."));
        form.reset();
      } else {
        setFormMsg(t("Error sending enquiry.", "Fehler beim Senden der Anfrage."));
      }
    } catch (err) {
      setFormMsg(t("Error sending enquiry.", "Fehler beim Senden der Anfrage."));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-neutral-50 min-h-screen">
      <header className="sticky top-0 z-40 bg-white border-b border-neutral-200 px-4 py-4 flex justify-between items-center">
        <h1 className="font-semibold text-lg">{car.model}</h1>
        <button
          onClick={() => setLang(lang === "en" ? "de" : "en")}
          className="flex items-center gap-2 px-3 py-1 border rounded"
        >
          🌐 {lang === "en" ? "DE" : "EN"}
        </button>
      </header>

      {/* Gallery */}
      <section className="max-w-6xl mx-auto p-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded overflow-hidden">
            <img
              src={car.gallery?.[0]}
              alt={car.model}
              className="w-full h-[400px] object-cover"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {car.gallery?.slice(1).map((img: string) => (
              <img
                key={img}
                src={img}
                alt=""
                className="rounded object-cover h-48 w-full"
              />
            ))}
          </div>
        </div>
      </section>

      {/* Finance Calculator */}
      <section
        id="finance"
        className="max-w-6xl mx-auto p-4 border-t border-neutral-200"
      >
        <h2 className="text-2xl font-semibold mb-4">
          {t("Finance Calculator", "Finanzierungsrechner")}
        </h2>

        <div className="grid md:grid-cols-3 gap-4 items-stretch">
          {/* Normal */}
          <div className="border rounded-2xl p-4 flex flex-col">
            <h3 className="font-semibold">{t("Normal Financing", "Normale Finanzierung")}</h3>
            <p className="text-sm text-neutral-600">{t("5.5% interest", "5,5% Zinsen")}</p>
            <div className="mt-2 font-semibold">{fmt(calcNormal())}/mo</div>
            <button
              onClick={() => setFinanceType("normal")}
              className="mt-auto rounded bg-black text-white px-3 py-1 text-sm"
            >
              {t("Select", "Auswählen")}
            </button>
          </div>

          {/* Balloon */}
          <div className="border rounded-2xl p-4 flex flex-col">
            <h3 className="font-semibold">{t("Balloon Financing", "Ballonfinanzierung")}</h3>
            <p className="text-sm text-neutral-600">{t("5.5% interest", "5,5% Zinsen")}</p>
            <div className="mt-2 font-semibold">{fmt(calcBalloon())}/mo</div>
            <button
              onClick={() => setFinanceType("balloon")}
              className="mt-auto rounded bg-black text-white px-3 py-1 text-sm"
            >
              {t("Select", "Auswählen")}
            </button>
          </div>

          {/* Leasing */}
          <div className="border rounded-2xl p-4 flex flex-col">
            <h3 className="font-semibold">
              {t("Company Leasing (No credit score required)", "Firmenleasing (keine Bonitätsprüfung)")}
            </h3>
            <p className="text-sm text-neutral-600">{t("12% interest", "12% Zinsen")}</p>
            <div className="mt-2 font-semibold">{fmt(calcLeasing())}/mo</div>
            <button
              onClick={() => setFinanceType("leasing")}
              className="mt-auto rounded bg-black text-white px-3 py-1 text-sm"
            >
              {t("Select", "Auswählen")}
            </button>
          </div>
        </div>
      </section>

      {/* Warranty */}
      <section
        id="warranty"
        className="max-w-6xl mx-auto p-4 border-t border-neutral-200"
      >
        <h2 className="text-2xl font-semibold mb-4">{t("Warranty", "Gewährleistung")}</h2>
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              checked={warranty === "oneYear"}
              onChange={() => setWarranty("oneYear")}
            />
            {t("1 year warranty for 1749 EUR", "1 Jahr Gewährleistung für 1749 EUR")}
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              checked={warranty === "none"}
              onChange={() => setWarranty("none")}
            />
            {t("No warranty", "Keine Gewährleistung")}
          </label>
        </div>
        <p className="mt-2 text-sm text-neutral-600">
          {t(
            "We offer this as cars are sold on behalf of private sellers. We are not legally obligated to provide warranty but do so optionally for buyer satisfaction, aiming to match dealership-level service.",
            "Wir bieten dies an, da die Fahrzeuge im Auftrag privater Verkäufer verkauft werden. Wir sind gesetzlich nicht verpflichtet, eine Gewährleistung anzubieten, tun dies jedoch optional zur Käuferzufriedenheit, um ein Händler-ähnliches Erlebnis zu schaffen."
          )}
        </p>
      </section>

      {/* Enquiry Form */}
      <section
        id="enquire"
        className="max-w-6xl mx-auto p-4 border-t border-neutral-200"
      >
        <h2 className="text-2xl font-semibold mb-4">
          {t("Enquire about this car", "Anfrage zu diesem Fahrzeug")}
        </h2>
        <form onSubmit={handleSubmit} className="grid gap-3 max-w-xl">
          <input
            name="name"
            placeholder={t("Your name", "Ihr Name")}
            className="border rounded px-3 py-2"
            required
          />
          <input
            name="email"
            placeholder="Email"
            type="email"
            className="border rounded px-3 py-2"
            required
          />
          <input
            name="phone"
            placeholder={t("Phone (optional)", "Telefon (optional)")}
            className="border rounded px-3 py-2"
          />
          <textarea
            name="message"
            placeholder={t("Message", "Nachricht")}
            className="border rounded px-3 py-2"
          />
          <button
            type="submit"
            disabled={sending}
            className="rounded bg-black text-white px-4 py-2"
          >
            {sending
              ? t("Sending...", "Senden...")
              : t("Submit enquiry", "Anfrage absenden")}{" "}
            <ArrowRightIcon />
          </button>
          <p className="text-xs text-neutral-600">
            {t(
              "We will respond very soon, usually within 1 workday.",
              "Wir antworten sehr schnell, in der Regel innerhalb eines Werktags."
            )}
          </p>
          {formMsg && <p className="text-sm mt-2">{formMsg}</p>}
        </form>
      </section>
    </div>
  );
}
