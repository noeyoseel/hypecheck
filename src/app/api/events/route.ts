import {
  CLIENT_EVENTS,
  REQUEST_ID_PATTERN,
  UTM_KEYS,
  type ClientEvent,
} from "@/lib/events";
import { getSupabase } from "@/lib/supabase";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const NEEDS_REQUEST = ["research_accepted", "kakao_click", "final_vote"];
const MAX_CLOCK_SKEW_MS = 10 * 60 * 1000;

function text(value: unknown) {
  return typeof value === "string" && value ? value.slice(0, 200) : null;
}

function parse(raw: string) {
  if (raw.length > 4096) return null;
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof body !== "object" || body === null) return null;

  const { id, name, value, session_id, request_id } = body;
  if (typeof id !== "string" || !UUID.test(id)) return null;
  if (typeof session_id !== "string" || !UUID.test(session_id)) return null;
  if (typeof name !== "string" || !Object.hasOwn(CLIENT_EVENTS, name))
    return null;

  const allowed: readonly string[] | null = CLIENT_EVENTS[name as ClientEvent];
  if (allowed ? !allowed.includes(value) : value !== undefined) return null;

  const needsRequest = NEEDS_REQUEST.includes(name);
  if (request_id !== undefined || needsRequest) {
    if (typeof request_id !== "string" || !REQUEST_ID_PATTERN.test(request_id))
      return null;
  }

  // 순서는 브라우저 시각으로 맞추되, 기기 시계가 크게 틀리면 서버 시각을 쓴다.
  const now = Date.now();
  const clientTime = Date.parse(body.occurred_at);
  const occurred =
    Math.abs(now - clientTime) < MAX_CLOCK_SKEW_MS ? clientTime : now;

  return {
    id,
    event_name: name,
    value: allowed ? (value as string) : null,
    session_id,
    request_id: (request_id as string | undefined) ?? null,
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
    // P0001: 결과가 전달되지 않은 접수번호로 최종 응답을 보낸 경우
    if (error.code === "P0001") return new Response(null, { status: 400 });
    console.error("이벤트 저장 실패", error.code, error.message);
    return new Response(null, { status: 502 });
  }
  return new Response(null, { status: 204 });
}
