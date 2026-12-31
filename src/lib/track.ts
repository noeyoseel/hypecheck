import {
  REQUEST_ID_ALPHABET,
  UTM_KEYS,
  type ClientEvent,
  type Utm,
} from "./events";

type Session = {
  id: string;
  utm: Utm;
  referrer: string | null;
  test: boolean;
  viewed: boolean;
};

const STORAGE_KEY = "hc_session";
let session: Session | null = null;

// crypto.randomUUID가 없는 구형 인앱 브라우저에서도 동작하게 직접 만든다.
function uuid() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (n) => n.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function newRequestId() {
  // 알파벳이 32자라 5비트씩 그대로 쓴다.
  return Array.from(
    crypto.getRandomValues(new Uint8Array(5)),
    (n) => REQUEST_ID_ALPHABET[n & 31],
  ).join("");
}

function save(next: Session) {
  session = next;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 저장소가 막힌 브라우저에서는 페이지가 열려 있는 동안만 유지한다.
  }
}

function readStored(): Session | null {
  if (session) return session;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function externalReferrer() {
  try {
    const host = new URL(document.referrer).hostname;
    return host === location.hostname ? null : host;
  } catch {
    return null;
  }
}

function getSession(): Session {
  const params = new URLSearchParams(location.search);
  const utm: Utm = {};
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value) utm[key] = value.slice(0, 200);
  }
  const hasUtm = Object.keys(utm).length > 0;
  const test = params.get("test") === "1";

  const stored = readStored();
  // 다른 광고로 다시 들어왔거나 테스트로 전환했으면 새 세션으로 센다.
  const sameVisit =
    stored &&
    (!hasUtm || UTM_KEYS.every((key) => stored.utm[key] === utm[key])) &&
    (!test || stored.test);
  if (sameVisit) {
    session = stored;
    return stored;
  }

  const created: Session = {
    id: uuid(),
    utm,
    referrer: externalReferrer(),
    test,
    viewed: false,
  };
  save(created);
  return created;
}

async function send(body: string) {
  for (const delay of [0, 1000, 3000]) {
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      });
      if (res.status < 500) return;
    } catch {
      // 연결이 끊겼으면 다시 시도한다. 이벤트 id가 같아 중복 저장되지 않는다.
    }
  }
}

export function track(
  name: ClientEvent,
  { value, requestId }: { value?: string; requestId?: string } = {},
) {
  const s = getSession();
  void send(
    JSON.stringify({
      id: uuid(),
      name,
      value,
      request_id: requestId,
      occurred_at: new Date().toISOString(),
      session_id: s.id,
      referrer: s.referrer,
      utm: s.utm,
      test: s.test,
    }),
  );
}

export function trackLandingView() {
  const s = getSession();
  if (s.viewed) return;
  save({ ...s, viewed: true });
  track("landing_view");
}
