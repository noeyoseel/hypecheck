// 브라우저가 보낼 수 있는 이벤트와 허용 선택값.
// request_received, research_delivered는 운영자가 requests.status를 바꿀 때 DB가 기록한다.
export const CLIENT_EVENTS = {
  landing_view: null,
  initial_vote: ["buy", "pass"],
  reason_selected: ["ad_or_real", "mixed_opinions", "fit", "price", "none"],
  research_offer_view: null,
  research_accepted: null,
  // offer: 제안에서 바로 거절, after_accept: 수락한 뒤 카카오톡 이동 전에 그만둠
  research_declined: ["offer", "after_accept"],
  // first: 첫 이동, reopen: 다시 열기
  kakao_click: ["first", "reopen"],
  final_vote: ["buy", "pass", "unsure"],
} as const;

export type ClientEvent = keyof typeof CLIENT_EVENTS;

export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

export type Utm = Partial<Record<(typeof UTM_KEYS)[number], string>>;

// 헷갈리는 글자(0, O, 1, I)를 뺀 5자리 접수번호. 카카오톡 대화와 웹 세션을 잇는다.
export const REQUEST_ID_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const REQUEST_ID_PATTERN = /^[A-HJ-NP-Z2-9]{5}$/;
