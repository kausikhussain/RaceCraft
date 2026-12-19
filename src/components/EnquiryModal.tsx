"use client";

import React, { useEffect, useRef, useState } from "react";
import { KTM_INDIA_CATALOG, type BikeId } from "@/data/bikes";
import { ENQUIRY_CHANNELS } from "@/data/siteConfig";
import { scrollDirector } from "@/lib/scrollDirector";
import { closeEnquiryModal, useShowroomStore } from "@/state/showroomStore";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import "./EnquiryModal.css";

export function EnquiryModal() {
  const modal = useShowroomStore((s) => s.enquiryModal);
  const closeBtnWrapRef = useRef<HTMLDivElement | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState<string>(ENQUIRY_CHANNELS.cityOptions[0]);
  const [bikeId, setBikeId] = useState<BikeId>("rc-390");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [companyWebsite, setCompanyWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (!modal.open) return;
    setResult(null);
    if (modal.bikeId) setBikeId(modal.bikeId);
    if (modal.city) setCity(modal.city);
    scrollDirector.lockScroll("enquiry-modal");
    closeBtnWrapRef.current?.querySelector("button")?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeEnquiryModal();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      scrollDirector.unlockScroll("enquiry-modal");
    };
  }, [modal.open, modal.bikeId, modal.city]);

  if (!modal.open) return null;

  const heading =
    modal.kind === "trade-sell"
      ? "Trade-in Valuation Enquiry"
      : modal.kind === "price-quote"
        ? "On-Road Price Quote"
        : modal.kind === "contact"
          ? "Contact Showroom Desk"
          : "Book a Test Ride";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);

    if (name.trim().length < 2) {
      setResult({ ok: false, message: "Please enter your full name (at least 2 characters)." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setResult({ ok: false, message: "Please enter a valid email address." });
      return;
    }
    if (!/^[+\d\s-]{8,16}$/.test(phone.trim())) {
      setResult({ ok: false, message: "Please enter a valid 8–16 digit phone number." });
      return;
    }
    if (!consent) {
      setResult({ ok: false, message: "Please confirm the contact consent checkbox." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: modal.kind,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          city,
          bikeId,
          variantId: modal.variantId,
          notes: notes.trim(),
          consent,
          companyWebsite,
        }),
      });
      const json = (await res.json()) as { accepted?: boolean; message?: string; error?: string };
      if (res.ok && json.accepted) {
        setResult({
          ok: true,
          message: json.message ?? "Your enquiry was transmitted to the configured dealer webhook.",
        });
      } else {
        setResult({
          ok: false,
          message: json.error ?? `Enquiry service returned HTTP ${res.status}.`,
        });
      }
    } catch {
      setResult({ ok: false, message: "Network failure while contacting /api/enquiries." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="ktm-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeEnquiryModal();
      }}
    >
      <div className="ktm-modal-panel" role="dialog" aria-modal="true" aria-labelledby="ktm-enquiry-title">
        <div className="ktm-modal-head">
          <div>
            <h2 id="ktm-enquiry-title" className="ktm-modal-title">{heading}</h2>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--steel)" }}>
              Server-validated with Zod schema. External CRM / SMTP transmission activates when server webhook keys are configured.
            </p>
          </div>
          <div ref={closeBtnWrapRef}>
            <IconButton job="close" tone="dark" label="Close enquiry modal" onClick={() => closeEnquiryModal()}>
              ✕
            </IconButton>
          </div>
        </div>

        <form className="ktm-modal-form" onSubmit={handleSubmit} noValidate>
          <div className="ktm-honeypot" aria-hidden="true">
            <label htmlFor="ktm-hp-website">Company website</label>
            <input
              id="ktm-hp-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={companyWebsite}
              onChange={(e) => setCompanyWebsite(e.target.value)}
            />
          </div>

          <div className="ktm-field">
            <label htmlFor="ktm-enq-name">Full name</label>
            <input
              id="ktm-enq-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
            />
          </div>

          <div className="ktm-field-row">
            <div className="ktm-field">
              <label htmlFor="ktm-enq-email">Email</label>
              <input
                id="ktm-enq-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rider@example.com"
              />
            </div>

            <div className="ktm-field">
              <label htmlFor="ktm-enq-phone">Phone number</label>
              <input
                id="ktm-enq-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98450 00000"
              />
            </div>
          </div>

          <div className="ktm-field-row">
            <div className="ktm-field">
              <label htmlFor="ktm-enq-bike">KTM India Model</label>
              <select id="ktm-enq-bike" value={bikeId} onChange={(e) => setBikeId(e.target.value as BikeId)}>
                {KTM_INDIA_CATALOG.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="ktm-field">
              <label htmlFor="ktm-enq-city">Preferred City / Region</label>
              <select id="ktm-enq-city" value={city} onChange={(e) => setCity(e.target.value)}>
                {ENQUIRY_CHANNELS.cityOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="ktm-field">
            <label htmlFor="ktm-enq-notes">
              {modal.kind === "trade-sell"
                ? "Current motorcycle make, model, year & mileage"
                : "Preferred slot or question"}
            </label>
            <textarea
              id="ktm-enq-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                modal.kind === "trade-sell"
                  ? "e.g., 2022 KTM 390 Adventure, 14,000 km, Karnataka registration"
                  : "Weekend morning slot preferred"
              }
            />
          </div>

          <label className="ktm-consent-row">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>I consent to share these details strictly for handling this KTM Bikeville enquiry.</span>
          </label>

          {result && (
            <div
              role="status"
              aria-live="polite"
              className={`ktm-form-status ${result.ok ? "ktm-form-status--ok" : "ktm-form-status--error"}`}
            >
              {result.message}
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 4 }}>
            <Button
              type="submit"
              disabled={submitting}
              label={submitting ? "Sending..." : "Submit enquiry"}
              variant="orange"
            />
          </div>
        </form>
      </div>
    </div>
  );
}
