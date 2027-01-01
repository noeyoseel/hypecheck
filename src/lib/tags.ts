import { CHOICES, type EventName } from "./events";

// GA4와 Meta Pixel. ID가 없으면 아무것도 불러오지 않는다. (docs/ad-measurement.md)
const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim();
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();

type Fbq = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: unknown;
  loaded: boolean;
  version: string;
  disablePushState: boolean;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

let started = false;
let debug = false;

function load(src: string) {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

function startGa(id: string) {
  window.dataLayer = window.dataLayer || [];
  // gtag.js는 배열이 아니라 arguments 객체만 명령으로 읽는다.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  // config에 넘긴 옵션은 실제 태그가 무시한다. set으로 먼저 정해야 적용된다.
  window.gtag("set", {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  window.gtag("js", new Date());
  window.gtag("config", id);
  load(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`);
}

function startPixel(id: string) {
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.queue = [];
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  // 주소가 바뀔 때 PageView를 또 보내지 않게 한다.
  fbq.disablePushState = true;
  window.fbq = window._fbq = fbq;
  // 버튼 문구와 입력칸 정보를 자동으로 모으는 기능을 끈다.
  fbq("set", "autoConfig", false, id);
  fbq("init", id);
  fbq("track", "PageView");
  load("https://connect.facebook.net/en_US/fbevents.js");
}

// 테스트 접속은 외부로 보내지 않는다. 연결을 점검할 때만 ?test=1&tags=1로 연다.
export function startTags(test: boolean) {
  if (started) return;
  debug = test && new URLSearchParams(location.search).get("tags") === "1";
  if (test && !debug) return;
  started = true;
  try {
    if (GA_ID) startGa(GA_ID);
    if (PIXEL_ID) startPixel(PIXEL_ID);
  } catch {
    // 외부 도구 오류가 화면이나 저장을 막지 않게 한다.
  }
}

// 정해진 선택값만 내보낸다. 고객이 적은 상품명이나 링크는 여기서 걸러진다.
export function sendTags(name: EventName, id: string, value?: string) {
  if (!started) return;
  const params =
    value !== undefined && CHOICES[name]?.includes(value) ? { choice: value } : {};
  try {
    // false로 보내도 디버그로 잡히므로 점검할 때만 넣는다.
    window.gtag?.("event", name, debug ? { ...params, debug_mode: true } : params);
    if (name === "request_submitted") window.fbq?.("track", "Lead", {}, { eventID: id });
    else window.fbq?.("trackCustom", name, params, { eventID: id });
  } catch {
    // 외부 도구 오류가 화면이나 저장을 막지 않게 한다.
  }
}
