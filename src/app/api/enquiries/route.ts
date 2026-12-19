import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { BIKES_BY_ID, type BikeId } from "@/data/bikes";

const rateMap = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 12;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const stamps = (rateMap.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (stamps.length >= MAX_REQUESTS) {
    rateMap.set(ip, stamps);
    return true;
  }
  stamps.push(now);
  rateMap.set(ip, stamps);
  return false;
}

const EnquirySchema = z.object({
  kind: z.enum(["test-ride", "trade-sell", "contact", "price-quote"]),
  name: z.string().trim().min(2, "Full name must be 2–100 characters.").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s-]{8,16}$/, "Please enter a valid 8–16 digit phone number."),
  city: z.string().trim().max(80).optional(),
  bikeId: z.string().optional(),
  variantId: z.string().optional(),
  finishId: z.string().optional(),
  notes: z.string().trim().max(600).optional(),
  consent: z.literal(true, {
    error: "Please confirm contact consent before submitting.",
  }),
  companyWebsite: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        accepted: false,
        code: "RATE_LIMITED",
        error: "Too many enquiry requests. Please wait 60 seconds and try again.",
      },
      { status: 429 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { accepted: false, code: "INVALID_JSON", error: "Malformed request payload." },
      { status: 400 }
    );
  }

  if (
    typeof rawBody === "object" &&
    rawBody !== null &&
    "companyWebsite" in rawBody &&
    typeof (rawBody as Record<string, unknown>).companyWebsite === "string" &&
    ((rawBody as Record<string, unknown>).companyWebsite as string).trim() !== ""
  ) {
    return NextResponse.json(
      { accepted: false, code: "SPAM_REJECTED", error: "Request rejected." },
      { status: 400 }
    );
  }

  const parsed = EnquirySchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Validation error.";
    return NextResponse.json(
      { accepted: false, code: "VALIDATION_ERROR", error: firstIssue },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const selectedBike =
    data.bikeId && data.bikeId in BIKES_BY_ID ? BIKES_BY_ID[data.bikeId as BikeId] : undefined;
  const bikeName = selectedBike?.name;
  const selectedVariant =
    selectedBike && data.variantId
      ? selectedBike.gallery.find((g) => g.id === data.variantId)?.label ?? data.variantId
      : data.finishId;

  const payload = {
    kind: data.kind,
    name: data.name,
    email: data.email,
    phone: data.phone,
    city: data.city ?? "Bengaluru (Karnataka)",
    bikeName,
    variant: selectedVariant,
    notes: data.notes ?? "",
    submittedAt: new Date().toISOString(),
  };

  const webhookUrl = process.env.ENQUIRY_WEBHOOK_URL?.trim();
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.ENQUIRY_FROM_EMAIL?.trim();
  const toEmail = process.env.ENQUIRY_TO_EMAIL?.trim();

  if (webhookUrl) {
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (process.env.ENQUIRY_WEBHOOK_SECRET) {
        headers.Authorization = `Bearer ${process.env.ENQUIRY_WEBHOOK_SECRET}`;
      }
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        return NextResponse.json(
          {
            accepted: false,
            code: "UPSTREAM_REJECTED",
            error: `Dealer webhook rejected the enquiry (HTTP ${res.status}).`,
          },
          { status: 502 }
        );
      }
      return NextResponse.json({
        accepted: true,
        channel: "webhook",
        message: "Enquiry received by the configured dealer endpoint.",
      });
    } catch {
      return NextResponse.json(
        {
          accepted: false,
          code: "UPSTREAM_FAILED",
          error: "Could not reach the configured dealer webhook endpoint.",
        },
        { status: 502 }
      );
    }
  }

  if (resendKey && fromEmail && toEmail) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: data.email,
          subject: `KTM Bikeville ${data.kind} enquiry — ${data.name}`,
          text: JSON.stringify(payload, null, 2),
        }),
      });
      if (!res.ok) {
        return NextResponse.json(
          {
            accepted: false,
            code: "EMAIL_PROVIDER_ERROR",
            error: `Email delivery provider returned HTTP ${res.status}.`,
          },
          { status: 502 }
        );
      }
      return NextResponse.json({
        accepted: true,
        channel: "email",
        message: "Enquiry delivered to the showroom email inbox.",
      });
    } catch {
      return NextResponse.json(
        {
          accepted: false,
          code: "EMAIL_SEND_FAILED",
          error: "Could not send enquiry via the configured email provider.",
        },
        { status: 502 }
      );
    }
  }

  return NextResponse.json(
    {
      accepted: false,
      code: "SERVICE_UNCONFIGURED",
      error:
        "Showroom CRM / email delivery is not configured in this environment. Set ENQUIRY_WEBHOOK_URL or RESEND_API_KEY + ENQUIRY_FROM_EMAIL + ENQUIRY_TO_EMAIL in .env.local to activate live delivery, or book directly via KTM India.",
    },
    { status: 503 }
  );
}

