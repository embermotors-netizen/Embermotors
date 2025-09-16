import React, { useEffect, useState } from "react";

const COMPANY = "Embermotors Concierge";
const EMAIL = "hello@embermotors.com";
const PHONE = "+49 160 000000";
const WEBSITE = "embermotors.com";

const nav = [
  { label: "How it works", href: "#how" },
  { label: "For Sellers", href: "#sellers" },
  { label: "For Buyers", href: "#buyers" },
  { label: "Pricing", href: "#pricing" },
  { label: "For Sale", href: "#for-sale" },
  { label: "Sold", href: "#sold" },
  { label: "FAQ", href: "#faq" },
];

const listings = [
  {
    model: "Ferrari SF90 Stradale",
    price: 489000,
    year: 2021,
    mileage: "6,900 km",
    tags: ["V8 Hybrid", "AWD", "Carbon Pack"],
    verified: true,
    slug: "ferrari-sf90-stradale-2021-red",
    img: "https://images.unsplash.com/photo-1695651039861-9fd1f5007048?q=80&w=1400&auto=format&fit=crop",
    desc: "One-owner SF90 with carbon options and full service history. Paint-metered, verified provenance.",
  },
  {
    model: "Porsche 911 GT3 (992)",
    price: 229000,
    year: 2022,
    mileage: "9,800 km",
    tags: ["PDK", "Clubsport", "Lift"],
    verified: true,
    slug: "porsche-911-gt3-992-2022",
    img: "https://images.unsplash.com/photo-1542362567-b07e54358753?q=80&w=1400&auto=format&fit=crop",
    desc: "Track-focused yet road-friendly 992 GT3 with Clubsport. Perfect spec and history.",
  },
  {
    model: "Audi RS6 Avant Performance",
    price: 139000,
    year: 2023,
    mileage: "11,200 km",
    tags: ["4.0 TFSI", "Quattro", "Driver Assistance"],
    verified: false,
    slug: "audi-rs6-avant-performance-2023",
    img: "https://images.unsplash.com/photo-1619767886558-efdc259cde1d?q=80&w=1400&auto=format&fit=crop",
    desc: "Highly optioned RS6 with recent service. Publish-only listing; final verification at handover.",
  },
];

const faqs = [
  {
    q: "How do you qualify buyers?",
    a: "We request proof of funds or bank pre-approval. Sellers can choose: no test drives, verified test drives only (recommended), or open test drives at their discretion.",
  },
  {
    q: "What’s the fee?",
    a: "Launch campaign: 1.5% success commission (limited time), plus a one-time 179 EUR publishing fee that covers photo session, multi-platform listings, and report assembly. Standard commission becomes 2% after the campaign period.",
  },
  {
    q: "Do you take the car on consignment?",
    a: "No. You keep and drive your car until it sells. We act as your white-glove broker, handling marketing, screening, and the transaction process.",
  },
  {
    q: "What if I need to sell fast?",
    a: "Choose Quick Sale. We solicit offers from multiple vetted luxury dealers across the EU and present the best one. It’s typically faster but may come with a lower price vs. private sale.",
  },
  {
    q: "Are you insured?",
    a: "Yes. Our process includes clear disclaimers, and where applicable we use certified third-party inspections. We also offer optional warranty products for buyers.",
  },
];

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <path d="M5 12h14m-6-6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function VerifiedBadge() {
  return (
    <span className="ml-2 inline-flex items-center rounded-full bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">
      VERIFIED
    </span>
  );
}

export default function Landing() {
  const fmt = (n: number) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);

  useEffect(() => {
    const handler = (e: any) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href');
      if (id && id.startsWith('#')) {
        const el = document.querySelector(id);
        if (el) {
          e.preventDefault();
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <div className="w-full bg-black text-white text-center py-2 px-3 text-sm">
        <span className="font-medium">Introductory Commission: 1.5%</span> — limited time. Lock it in before we revert to 2%.
      </div>

      <header className="sticky top-0 z-40 backdrop-blur bg-white/80 border-b border-neutral-200">
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-2xl bg-black" />
            <span className="font-semibold">Embermotors Concierge</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="text-sm text-neutral-700 hover:text-black">
                {n.label}
              </a>
            ))}
          </nav>
          <a href="#contact" className="inline-flex items-center gap-2 rounded-2xl border border-black px-4 py-2 text-sm font-medium hover:bg-black hover:text-white transition">
            Contact
          </a>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-semibold leading-tight">
              Sell your Porsche / Ferrari <span className="whitespace-nowrap">without the time-wasters.</span>
            </h1>
            <p className="mt-5 text-neutral-700 text-lg">
              White-glove brokerage: pro photos & report, multi-platform listings, buyer vetting, financing, escrow. You keep your car until it sells. Pay only on success.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#pricing" className="inline-flex items-center gap-2 rounded-2xl bg-black text-white px-5 py-3 font-medium">
                See pricing <ArrowRightIcon />
              </a>
              <a href="#how" className="inline-flex items-center gap-2 rounded-2xl border border-black px-5 py-3 font-medium">
                How it works
              </a>
            </div>
            <p className="mt-3 text-sm text-neutral-600">Avg. negotiation saved: 2–3% vs. direct sale.</p>
          </div>
          <div className="relative">
            <div className="aspect-[4/3] w-full rounded-3xl bg-neutral-200 shadow-xl overflow-hidden">
              <img src="https://images.unsplash.com/photo-1553440569-bcc63803a83d?q=80&w=1400&auto=format&fit=crop" alt="Hero" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section id="for-sale" className="border-t border-neutral-200 bg-white scroll-mt-24">
        <div className="mx-auto max-w-7xl px-4 py-16">
          <h2 className="text-2xl md:text-3xl font-semibold">Cars for Sale</h2>
          <p className="mt-2 text-neutral-700">Curated listings with in-house photography, verified history, and buyer protection.</p>

          <div className="mt-8 grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {listings.map((car) => (
              <div key={car.model} className="rounded-3xl overflow-hidden border border-neutral-200 bg-white shadow hover:shadow-lg transition flex flex-col">
                <div className="bg-neutral-200 aspect-[4/3] w-full">
                  <img src={car.img} alt={car.model} className="h-full w-full object-cover" />
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center justify-between">
                    <div className="text-lg font-semibold">{car.model}</div>
                    {car.verified && <VerifiedBadge />}
                  </div>
                  <div className="mt-2 text-sm text-neutral-700">
                    <div>Price: {fmt(car.price)}</div>
                    <div>Year: {car.year} • Mileage: {car.mileage}</div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {car.tags.map((t) => (
                      <span key={t} className="rounded-full bg-neutral-100 border border-neutral-300 px-3 py-1 text-xs text-neutral-700">{t}</span>
                    ))}
                  </div>
                  <p className="mt-3 text-sm text-neutral-700 flex-1">{car.desc}</p>
                  <div className="mt-4">
                    <a className="inline-flex items-center gap-2 rounded-2xl bg-black text-white px-4 py-2 text-sm font-medium" href={`/cars/${car.slug}`}>
                      Details <ArrowRightIcon />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="sold" className="border-t border-neutral-200 bg-white scroll-mt-24">
        <div className="mx-auto max-w-7xl px-4 py-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl md:text-3xl font-semibold">Portfolio / Recently Sold</h2>
              <p className="mt-2 text-neutral-700">Anchor trust with hero cars you’ve handled.</p>
            </div>
            <a href="#contact" className="hidden md:inline-flex items-center gap-2 rounded-2xl border border-black px-4 py-2 font-medium">List your car <ArrowRightIcon /></a>
          </div>

          <div className="mt-8 grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {listings.map((s) => (
              <div key={s.model} className="rounded-3xl overflow-hidden border border-neutral-200 bg-neutral-50 shadow-sm">
                <img src={s.img} alt={s.model} className="w-full h-56 object-cover" />
                <div className="p-5">
                  <div className="font-semibold">{s.model}</div>
                  <div className="text-sm text-neutral-600">Handled by {COMPANY}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="border-t border-neutral-200 scroll-mt-24">
        <div className="mx-auto max-w-7xl px-4 py-16">
          <h2 className="text-2xl md:text-3xl font-semibold">FAQ</h2>
          <div className="mt-8 grid md:grid-cols-2 gap-6">
            {faqs.map((f) => (
              <div key={f.q} className="rounded-3xl border border-neutral-200 p-6 bg-white shadow-sm">
                <div className="font-semibold">{f.q}</div>
                <p className="mt-2 text-sm text-neutral-700">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-neutral-200">
        <div className="mx-auto max-w-7xl px-4 py-10 grid md:grid-cols-3 gap-6 text-sm text-neutral-700">
          <div>
            <div className="font-semibold">{COMPANY}</div>
            <p className="mt-2 max-w-sm">The white-glove way to sell and buy luxury cars – dealer-level trust without dealer markup.</p>
          </div>
          <div>
            <div className="font-semibold">Company</div>
            <ul className="mt-2 space-y-1">
              <li><a href="#how" className="hover:underline">How it works</a></li>
              <li><a href="#pricing" className="hover:underline">Pricing</a></li>
              <li><a href="#faq" className="hover:underline">FAQ</a></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold">Contact</div>
            <ul className="mt-2 space-y-1">
              <li><a href={`mailto:${EMAIL}`} className="hover:underline">{EMAIL}</a></li>
              <li><a href={`tel:${PHONE}`} className="hover:underline">{PHONE}</a></li>
              <li><a href={`https://${WEBSITE}`} className="hover:underline">{WEBSITE}</a></li>
            </ul>
          </div>
        </div>
        <div className="text-center text-xs text-neutral-500 pb-8">© {new Date().getFullYear()} {COMPANY}. All rights reserved.</div>
      </footer>
    </div>
  );
}
