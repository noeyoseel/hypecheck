# HYPE CHECK

Worth the hype? 맨날 보이는 그 제품, 진짜 쓸 만해?

SNS에서 반복 노출되는 상품을 살지 말지 고민하는 사람의 실제 행동을 확인하는 MVP.

- `/` 랜딩과 살/말 흐름
- `/r/접수번호` 결과 확인과 "그래도 살?" 응답
- `/api/events` 행동 데이터 저장

## 처음 설정

1. Supabase 프로젝트를 만들고 SQL Editor에서 `supabase/schema.sql`을 한 번 실행한다.
2. `.env.example`의 값을 Vercel 프로젝트의 Production 환경변수에 넣는다.
3. 다시 배포한다. `KAKAO_CHANNEL_URL`과 `OPERATION_NOTICE`는 빌드할 때 화면에 들어가므로 바꿀 때마다 재배포가 필요하다.

로컬에서는 같은 값을 `.env.local`에 넣고 `npm run dev`를 실행한다.

## 요청 처리

Supabase Table Editor의 `requests` 표에서 카카오톡으로 받은 접수번호(`id`)를 찾는다.

1. 상품을 받으면 `status`를 `received`로 바꾼다.
2. 후기를 직접 찾아 아래 칸을 채우고 `status`를 `delivered`로 바꾼다.
   - `product_name` 상품명
   - `finding` 단점 한 문장. 못 찾았으면 못 찾았다고 쓴다.
   - `quoted_count` 그 단점을 말한 사람 수. 못 찾았으면 비워 둔다.
   - `review_count` 참고한 전체 후기 수
   - `sources` 후기 출처
3. `https://www.hypecheck.kr/r/접수번호`를 카카오톡으로 보낸다.

`request_received`와 `research_delivered`는 `status`를 바꿀 때 한 번씩 자동으로 남는다. 접수번호를 안 보낸 사람은 번호를 물어본다. 링크만으로 누구나 열 수 있으니 이름이나 연락처는 적지 않는다.

## 데이터 보기

SQL Editor에서 조회한 뒤 CSV로 내려받는다.

```sql
select * from events where not is_test order by occurred_at;  -- 원본
select * from request_results where not is_test;              -- 최초 의향과 이후 의향
select * from ad_funnel;                                      -- 광고 소재별 단계 도달 세션 수
```

- 광고 링크 예: `https://www.hypecheck.kr/?utm_source=instagram&utm_medium=paid&utm_campaign=mvp1&utm_content=hook_a`
- 직접 시험할 때는 `https://www.hypecheck.kr/?test=1`로 들어간다. `is_test`가 켜지고 집계에서 빠진다. 로컬과 미리보기 배포는 항상 테스트로 저장된다.
