import { UTM_KEYS, type EventName, type Utm } from "./events";
import { sendTags, startTags } from "./tags";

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
export function uuid() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (n) => n.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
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

async function send(body: string): Promise<boolean> {
  for (const delay of [0, 1000, 3000]) {
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      });
      if (res.status < 500) return res.ok;
    } catch {
      // 연결이 끊겼으면 다시 시도한다. 이벤트 id가 같아 중복 저장되지 않는다.
    }
  }
  return false;
}

// 저장에 성공했는지 돌려준다. 단계 기록은 기다리지 않고, 요청 제출만 결과를 확인한다.
// GA4와 Meta에도 알리되, 핵심 전환인 요청 제출은 저장에 성공한 뒤에만 알린다.
export async function track(name: EventName, value?: string, id = uuid()) {
  const s = getSession();
  startTags(s.test);
  if (name !== "request_submitted") sendTags(name, id, value);
  const saved = await send(
    JSON.stringify({
      id,
      name,
      value,
      occurred_at: new Date().toISOString(),
      session_id: s.id,
      referrer: s.referrer,
      utm: s.utm,
      test: s.test,
    }),
  );
  if (saved && name === "request_submitted") sendTags(name, id);
  return saved;
}

export function trackLandingView() {
  const s = getSession();
  startTags(s.test);
  if (s.viewed) return;
  save({ ...s, viewed: true });
  void track("landing_view");
}
