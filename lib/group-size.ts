// How many guests can book online. Up to MAX_ONLINE_GUESTS the day is priced and
// paid at checkout; from BIG_GROUP_FROM on it becomes a request, and the
// concierge replies with a private proposal. The pickers, the server quote, the
// checkout guard and the copy all read these two numbers, so they always agree.
// No imports, no side effects: safe in client and server code.

export const MAX_ONLINE_GUESTS = 5;
export const BIG_GROUP_FROM = MAX_ONLINE_GUESTS + 1;

/** The guest buttons, in order: index i is i + 1 guests. */
export const GUEST_LABELS = ["Just me", "Two of us", "Three of us", "Four of us", "Five of us"] as const;

/** "1–5 guests", "six or more": the words the copy uses. */
export const ONLINE_RANGE = `1–${MAX_ONLINE_GUESTS}`;
export const BIG_GROUP_WORD = "six";
