import {
  CHOICES,
  EVENTS,
  PRODUCT_MAX_LENGTH,
  UTM_KEYS,
  type EventName,
} from "@/lib/events";
import { getSupabase } from "@/lib/supabase";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const MAX_CLOCK_SKEW_MS = 10 * 60 * 1000;

function text(value: unknown) {
  return typeof value === "string" && value ? value.slice(0, 200) : null;
}

// 이벤트에 맞는 값이면 저장할 값을, 아니면 undefined를 돌려준다.
function checkValue(name: EventName, value: unknown): string | null | undefined {
  if (name === "request_submitted") {
    const product = typeof value === "string" ? value.trim() : "";
    return product && product.length <= PRODUCT_MAX_LENGTH ? product : undefined;
  }
  const choices = CHOICES[name];
  if (!choices) return value === undefined ? null : undefined;
  return typeof value === "string" && choices.includes(value) ? value : undefined;
}

function parse(raw: string) {
  if (raw.length > 8192) return null;
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof body !== "object" || body === null) return null;

  const { id, name, value, session_id } = body;
  if (typeof id !== "string" || !UUID.test(id)) return null;
  if (typeof session_id !== "string" || !UUID.test(session_id)) return null;
  if (!EVENTS.includes(name)) return null;
  const checked = checkValue(name, value);
  if (checked === undefined) return null;

  // 순서는 브라우저 시각으로 맞추되, 기기 시계가 크게 틀리면 서버 시각을 쓴다.
  const now = Date.now();
  const clientTime = Date.parse(body.occurred_at);
  const occurred =
    Math.abs(now - clientTime) < MAX_CLOCK_SKEW_MS ? clientTime : now;

  return {
    id,
    event_name: name,
    value: checked,
    session_id,
    occurred_at: new Date(occurred).toISOString(),
    referrer: text(body.referrer),
    ...Object.fromEntries(UTM_KEYS.map((key) => [key, text(body.utm?.[key])])),
    is_test: body.test === true || process.env.VERCEL_ENV !== "production",
  };
}

export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return new Response(null, { status: 403 });

  const event = parse(await request.text());
  if (!event) return new Response(null, { status: 400 });

  const supabase = getSupabase();
  if (!supabase) {
    console.error("SUPABASE_URL, SUPABASE_SECRET_KEY가 없어 이벤트를 저장하지 못함");
    return new Response(null, { status: 503 });
  }

  const { error } = await supabase
    .from("events")
    .upsert(event, { onConflict: "id", ignoreDuplicates: true });
  if (error) {
    console.error("이벤트 저장 실패", error.code, error.message);
    return new Response(null, { status: 502 });
  }
  return new Response(null, { status: 204 });
}
