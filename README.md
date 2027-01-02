# HYPE CHECK

Worth the hype? 맨날 보이는 그 제품, 진짜 쓸 만해?

광고로 들어온 사람이 상품 탐색을 실제로 요청하는지 확인하는 수요 검증용 랜딩 페이지.

- `/` 살/말 선택부터 상품 요청 제출까지
- `/api/events` 행동 데이터 저장

## 처음 설정

1. Supabase 프로젝트를 만들고 SQL Editor에서 `supabase/schema.sql`을 한 번 실행한다.
2. `.env.example`의 값을 Vercel 프로젝트의 Production 환경변수에 넣고 다시 배포한다.

로컬에서는 같은 값을 `.env.local`에 넣고 `npm run dev`를 실행한다.

## 데이터 보기

Supabase SQL Editor에서 조회한 뒤 Export로 CSV를 내려받는다.

```sql
select * from ad_funnel;                                          -- 광고 소재별 단계 도달 세션 수와 요청 전환율
select * from product_requests where not is_test order by requested_at;  -- 요청받은 상품
select * from events where not is_test order by occurred_at;      -- 원본
```

- 핵심 전환은 `request_submitted`다. 상품명이나 링크가 실제로 저장된 경우에만 남는다.
- 세션은 브라우저 탭 단위 익명 ID다. 같은 사람이 나중에 다시 들어오면 새 세션으로 센다.
- 광고 링크 예: `https://www.hypecheck.kr/?utm_source=instagram&utm_medium=paid&utm_campaign=mvp1&utm_content=image_ad01_v1`
- 직접 시험할 때는 `https://www.hypecheck.kr/?test=1`로 들어간다. `is_test`가 켜지고 집계에서 빠진다. 로컬과 미리보기 배포는 항상 테스트로 저장된다.
- GA4, Meta Pixel, 광고 링크 규칙, 개인정보 검토는 [docs/ad-measurement.md](docs/ad-measurement.md)에 있다.
