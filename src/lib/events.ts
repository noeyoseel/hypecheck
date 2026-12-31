export const EVENTS = [
  "landing_view",
  "initial_vote",
  "reason_selected",
  "research_offer_view",
  "research_accepted",
  "research_declined",
  "product_input_view",
  "request_submitted",
] as const;

export type EventName = (typeof EVENTS)[number];

// 정해진 값만 받는 이벤트. request_submitted는 고객이 적은 상품명이나 링크를 받는다.
export const CHOICES: Partial<Record<EventName, readonly string[]>> = {
  initial_vote: ["buy", "pass"],
  reason_selected: ["ad_or_real", "mixed_opinions", "fit", "price", "none"],
};

export const PRODUCT_MAX_LENGTH = 500;

export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

export type Utm = Partial<Record<(typeof UTM_KEYS)[number], string>>;
