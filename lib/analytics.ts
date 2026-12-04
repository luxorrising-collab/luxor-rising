// Client-side ecommerce event layer.
//
// One helper set that feeds all three destinations at once:
//  - window.dataLayer  → Google Tag Manager (GA4 / Meta tags configured there)
//  - window.gtag       → GA4 loaded directly (when a GA4 ID is set)
//  - window.fbq        → Meta Pixel (loaded directly on marketing consent)
//
// Consent is respected automatically: gtag/fbq only exist once the visitor has
// opted in (and Google tags honour Consent Mode), so declined visitors push to
// the dataLayer only — no GA4/Meta hit. Values follow the GA4 recommended
// ecommerce schema so GTM tags map with zero extra config.

export type AnalyticsItem = {
  item_id: string;
  item_name: string;
  price?: number;
  quantity?: number;
  /** the depth (Adventure / Original / Signature) */
  item_variant?: string;
  item_category?: string;
};

function dl(obj: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(obj);
}

// Google Ads dynamic remarketing reads items[].id + google_business_vertical;
// the id is the experience slug, the same ID as the dynamic ads feed row.
function adsItems<T extends { item_id: string }>(items: T[]) {
  return items.map((i) => ({ ...i, id: i.item_id, google_business_vertical: "custom" }));
}

/** An experience page was viewed — GA4/Google Ads view_item and Meta ViewContent. */
export function trackViewItem(p: { item: AnalyticsItem; currency?: string }) {
  const currency = p.currency ?? "EUR";
  const item = { item_category: "experience", ...p.item };
  dl({ ecommerce: null });
  dl({ event: "view_item", ecommerce: { currency, value: p.item.price, items: [item] } });
  window.gtag?.("event", "view_item", { currency, value: p.item.price, items: adsItems([item]) });
  window.fbq?.("track", "ViewContent", {
    content_type: "product",
    content_ids: [p.item.item_id],
    content_name: p.item.item_name,
    value: p.item.price,
    currency,
  });
}

function contentIds(items: AnalyticsItem[]) {
  return items.map((i) => i.item_id);
}

/**
 * "Add to my day" (the site-wide basket) — GA4's add_to_cart / remove_from_cart
 * and Meta's AddToCart. No price: an experience is part of a day, priced in
 * Design Your Day, so the value lands with begin_checkout and purchase.
 */
export function trackCartChange(p: { action: "add" | "remove"; item: AnalyticsItem & { item_category?: string }; listName?: string }) {
  const event = p.action === "add" ? "add_to_cart" : "remove_from_cart";
  const item = { item_category: "experience", quantity: 1, ...p.item, ...(p.listName ? { item_list_name: p.listName } : {}) };
  dl({ ecommerce: null });
  dl({ event, ecommerce: { currency: "EUR", items: [item] } });
  window.gtag?.("event", event, { currency: "EUR", items: adsItems([item]) });
  if (p.action === "add") {
    window.fbq?.("track", "AddToCart", {
      content_type: "product",
      content_ids: [p.item.item_id],
      content_name: p.item.item_name,
      currency: "EUR",
    });
  }
}

/** Fired once when the checkout opens (GA4's begin_checkout, Meta's InitiateCheckout). */
export function trackBeginCheckout(p: {
  value: number;
  currency?: string;
  items: AnalyticsItem[];
}) {
  const currency = p.currency ?? "EUR";
  dl({ ecommerce: null }); // clear the previous ecommerce object (GA4 guidance)
  dl({
    event: "begin_checkout",
    ecommerce: { currency, value: p.value, items: p.items },
  });
  window.gtag?.("event", "begin_checkout", {
    currency,
    value: p.value,
    items: adsItems(p.items),
  });
  window.fbq?.("track", "InitiateCheckout", {
    value: p.value,
    currency,
    content_type: "product",
    content_ids: contentIds(p.items),
  });
}

/**
 * Fired once on the confirmation page with the REAL amount Stripe charged
 * (retrieved server-side). De-duplicated per transaction so a refresh or a
 * back-button never counts a sale twice — and `transaction_id` / `eventID`
 * give GA4 and Meta their own native de-dup keys (and future Meta CAPI match).
 */
export function trackPurchase(p: {
  transactionId: string;
  value: number;
  currency?: string;
  items: AnalyticsItem[];
}) {
  if (typeof window === "undefined") return;
  const guardKey = "lr_purchase_" + p.transactionId;
  try {
    if (localStorage.getItem(guardKey)) return; // already counted this order
    localStorage.setItem(guardKey, String(Date.now()));
  } catch {
    // localStorage blocked — fall through; native de-dup keys still protect us.
  }

  const currency = p.currency ?? "EUR";
  dl({ ecommerce: null });
  dl({
    event: "purchase",
    ecommerce: {
      transaction_id: p.transactionId,
      value: p.value,
      currency,
      items: p.items,
    },
  });
  window.gtag?.("event", "purchase", {
    transaction_id: p.transactionId,
    value: p.value,
    currency,
    items: adsItems(p.items),
  });
  window.fbq?.(
    "track",
    "Purchase",
    {
      value: p.value,
      currency,
      content_type: "product",
      content_ids: contentIds(p.items),
      contents: p.items.map((i) => ({
        id: i.item_id,
        quantity: i.quantity ?? 1,
      })),
    },
    { eventID: p.transactionId },
  );
}

/** Fired when a visitor opens a WhatsApp chat with the concierge — GA4's
    recommended `generate_lead`-style contact signal, and Meta's Contact event. */
export function trackWhatsAppClick(p: { location: string; topic?: string }) {
  dl({ event: "whatsapp_click", contact_method: "whatsapp", location: p.location, topic: p.topic ?? "" });
  window.gtag?.("event", "whatsapp_click", {
    contact_method: "whatsapp",
    location: p.location,
    topic: p.topic ?? "",
  });
  window.fbq?.("track", "Contact", { content_name: p.location });
}

/** Estimated worth of one enquiry, in EUR, so Google Ads can weigh an enquiry
    against a paid booking when it bids. Roughly: average booking (~€700) ×
    the share of enquiries that book (~15%). Adjust as real numbers come in. */
export const LEAD_VALUE_EUR = 100;

/** Fired when an enquiry form is sent successfully — GA4's recommended
    `generate_lead` event (import it into Google Ads as a conversion) and
    Meta's Lead event. */
export function trackLead(p: { form: string; topic?: string; value?: number }) {
  const value = p.value ?? LEAD_VALUE_EUR;
  const currency = "EUR";
  dl({ event: "generate_lead", form: p.form, topic: p.topic ?? "", value, currency });
  window.gtag?.("event", "generate_lead", { form: p.form, topic: p.topic ?? "", value, currency });
  window.fbq?.("track", "Lead", { content_name: p.form, value, currency });
}

// ── The reservation checkout, step by step ──
// begin_checkout (checkout opens) → checkout_step (each step seen) →
// add_payment_info (the pay button, with the way to pay) → purchase (Stripe-
// verified, on /booking-confirmed). checkout_cancel when the guest comes back
// from Stripe without paying; checkout_error when checkout could not open.
// Custom parameters (step_name, step_number, depth, days, guests, kind,
// payment_type) need registering as custom dimensions in GA4 to show in reports.

export type CheckoutContext = {
  /** "day" | "single" */
  kind: string;
  depth: string;
  days: number;
  guests: number;
  value: number;
  items: AnalyticsItem[];
};

function ctxParams(c: CheckoutContext) {
  return { checkout_kind: c.kind, depth: c.depth, days: c.days, guests: c.guests, currency: "EUR", value: c.value };
}

/** A step of the reservation checkout was shown. */
export function trackCheckoutStep(c: CheckoutContext & { step: string; stepNumber: number }) {
  const params = { step_name: c.step, step_number: c.stepNumber, ...ctxParams(c) };
  dl({ ecommerce: null });
  dl({ event: "checkout_step", ...params, ecommerce: { currency: "EUR", value: c.value, items: c.items } });
  window.gtag?.("event", "checkout_step", { ...params, items: adsItems(c.items) });
}

/** The guest pressed pay: GA4's add_payment_info (payment_type = full / deposit / local) and Meta's AddPaymentInfo. */
export function trackAddPaymentInfo(c: CheckoutContext & { paymentType: string }) {
  const params = { payment_type: c.paymentType, ...ctxParams(c) };
  dl({ ecommerce: null });
  dl({ event: "add_payment_info", ...params, ecommerce: { currency: "EUR", value: c.value, payment_type: c.paymentType, items: c.items } });
  window.gtag?.("event", "add_payment_info", { ...params, items: adsItems(c.items) });
  window.fbq?.("track", "AddPaymentInfo", {
    value: c.value,
    currency: "EUR",
    content_type: "product",
    content_ids: contentIds(c.items),
  });
}

/** Back from Stripe without paying (the checkout's cancel link). */
export function trackCheckoutCancel(p: { kind?: string } = {}) {
  dl({ event: "checkout_cancel", checkout_kind: p.kind ?? "" });
  window.gtag?.("event", "checkout_cancel", { checkout_kind: p.kind ?? "" });
}

/** Secure checkout could not open (server refused or the network failed). */
export function trackCheckoutError(p: { reason: string; kind?: string }) {
  const reason = p.reason.slice(0, 100);
  dl({ event: "checkout_error", error_reason: reason, checkout_kind: p.kind ?? "" });
  window.gtag?.("event", "checkout_error", { error_reason: reason, checkout_kind: p.kind ?? "" });
}
