# 광고 측정

기준은 Supabase다. GA4와 Meta Pixel은 광고 최적화와 유입 분석용 보조 도구이고, 숫자가 어긋나면 `ad_funnel`을 믿는다.
(광고 차단, 브라우저 추적 방지 때문에 GA4와 Meta는 실제보다 적게 잡히는 것이 정상이다.)

## 1. 이벤트

| Supabase / GA4 | Meta | 보내는 시점 | 함께 보내는 값 |
| --- | --- | --- | --- |
| (GA4 `page_view`) | `PageView` | 페이지를 열 때마다 | 없음 |
| `landing_view` | 같은 이름 | 세션당 한 번 | 없음 |
| `initial_vote` | 같은 이름 | 살?/말? 선택 | `choice`: buy, pass |
| `reason_selected` | 같은 이름 | 이유 선택 | `choice`: ad_or_real, mixed_opinions, fit, price, none |
| `research_offer_view` | 같은 이름 | 단점 제안 화면 | 없음 |
| `research_accepted` | 같은 이름 | 응, 궁금해 | 없음 |
| `research_declined` | 같은 이름 | 별로 안 궁금해 | 없음 |
| `product_input_view` | 같은 이름 | 입력 화면 | 없음 |
| **`request_submitted`** | **`Lead`** (표준 이벤트) | **DB 저장 성공 응답을 받은 뒤에만** | 없음 |

- 상품명과 링크는 Supabase에만 저장한다. `sendTags`는 정해진 선택값만 통과시키고, `request_submitted`에는 값을 아예 넘기지 않는다.
- Meta로 가는 이벤트에는 Supabase `events.id`와 같은 `eventID`가 붙는다.
- 한 사람이 다른 상품을 또 남기면 DB에 한 줄, GA4와 Meta에도 한 번씩 더 남는다. `ad_funnel`은 세션당 1로 센다.

### 테스트 접속

| 주소 | Supabase | GA4 | Meta |
| --- | --- | --- | --- |
| `/` | 실제 | 보냄 | 보냄 |
| `/?test=1` | `is_test` | 안 보냄 | 안 보냄 |
| `/?test=1&tags=1` | `is_test` | 디버그로 보냄 | **보냄** |

평소 시험은 `?test=1`만 쓴다. `tags=1`은 연결 점검용이다. Meta에는 테스트를 제외하는 기능이 없어 실제 이벤트로 쌓이므로 **광고 시작 전에만** 쓴다.

## 2. 광고 링크 규칙

영문 소문자, 숫자, 밑줄만 쓴다. 대문자나 공백이 섞이면 다른 소재로 집계된다.

| 항목 | 규칙 | 예 |
| --- | --- | --- |
| `utm_source` | 노출 매체 | `instagram`, `facebook` |
| `utm_medium` | 유료 광고는 항상 `paid`, 무료 게시물은 `social` | `paid` |
| `utm_campaign` | 실험 이름과 회차 | `mvp1` |
| `utm_content` | `형식_문구_v번호`. 소재마다 하나씩, 재사용 금지 | `reel_hooka_v1`, `image_hookb_v1` |
| `utm_term` | 타깃 (선택) | `broad`, `f2029` |

- 형식: `reel`, `story`, `image`, `carousel`. 문구나 그림을 고치면 `v2`로 올린다.
- `ad_funnel`은 source, campaign, content로 묶는다. medium과 term은 `events`에만 남는다.
- 인스타그램과 페이스북에 같이 노출하면 source가 틀리므로 광고 세트를 나눈다.
- 이름, 전화번호 같은 개인정보는 UTM에 넣지 않는다. GA4와 Meta에도 주소가 전달된다.

Meta 광고 관리자 > 광고 > 추적 > URL 매개변수에 넣는다. 웹사이트 URL에는 `https://www.hypecheck.kr/`만 적는다.

```
utm_source=instagram&utm_medium=paid&utm_campaign=mvp1&utm_content=reel_hooka_v1&utm_term=broad
```

## 3. 직접 해야 하는 작업

메뉴 이름은 조금 다를 수 있다.

### 3-1. GA4 (analytics.google.com)

1. 관리 > 만들기 > 속성. 시간대 `대한민국`, 통화 `KRW`.
2. 데이터 스트림 > 웹 > `https://www.hypecheck.kr`. **향상된 측정은 끈다.** (양식 자동 수집이 실패한 제출까지 세는 것을 막는다.)
3. `G-`로 시작하는 측정 ID를 복사한다.
4. 관리 > 데이터 수집 및 수정 > 데이터 필터 > 만들기 > 개발자 트래픽 > 제외 > **활성**. (`tags=1` 점검 기록이 보고서에서 빠진다.)
5. 관리 > 맞춤 정의 > 맞춤 측정기준 만들기. 이름 `choice`, 범위 `이벤트`, 매개변수 `choice`.
6. 관리 > 데이터 보관 > 14개월. 처리방침에 14개월로 적었으니 더 길게 바꾸지 않는다.

### 3-2. Meta Pixel (business.facebook.com > 이벤트 관리자)

1. 데이터 연결 > 웹 > 데이터 세트(픽셀) 만들기. 이름 `HYPE CHECK`.
2. 설치 방법을 물으면 코드 직접 설치를 고른다. 코드는 이미 있으니 복사하지 않아도 된다.
3. 설정에서 **자동 고급 매칭**과 **코드 없이 자동으로 이벤트 추적**을 끈다. 꺼야 입력칸과 버튼 정보가 자동 수집되지 않는다.
4. 숫자로 된 픽셀 ID를 복사한다.
5. 광고 계정에 이 픽셀이 연결돼 있는지 확인한다.

### 3-3. Vercel

1. 푸터 고지와 `/privacy`가 운영에 배포됐는지 먼저 확인한다.
2. Project > Settings > Environment Variables에 추가한다. **Production만** 체크한다.
   - `NEXT_PUBLIC_GA_ID` = `G-...`
   - `NEXT_PUBLIC_META_PIXEL_ID` = 숫자
3. Deployments > 최신 배포 > Redeploy. 값은 빌드할 때 들어가므로 재배포해야 적용된다.

두 값은 브라우저에 공개되는 ID라 비밀이 아니다. 끄려면 값을 지우고 재배포한다.

### 3-4. 연결 확인 (광고 시작 전)

1. GA4 관리 > DebugView, Meta 이벤트 관리자 > 테스트 이벤트를 연다.
2. Meta 테스트 이벤트의 웹사이트 칸에 아래 주소를 넣고 연 뒤 요청 제출까지 진행한다.
   `https://www.hypecheck.kr/?test=1&tags=1&utm_source=instagram&utm_medium=paid&utm_campaign=measurecheck&utm_content=reel_hooka_v1`
3. GA4에 `page_view`와 이벤트, Meta에 `PageView`, 이벤트, `Lead`가 **한 번씩** 보이는지 본다.
4. Supabase에서 같은 기록을 확인한다. `is_test`가 모두 `true`여야 한다.
   ```sql
   select event_name, value, utm_content, is_test, occurred_at
   from events where utm_campaign = 'measurecheck' order by occurred_at desc;
   ```
5. 같은 링크를 인스타그램 DM으로 자신에게 보내 **아이폰과 안드로이드 인스타그램 앱 안에서** 한 번씩 반복한다.
6. GA4에서 `request_submitted`를 **주요 이벤트**로 표시하고 집계 방식을 `세션당 한 번`으로 바꾼다. 목록에 아직 없으면 이름을 직접 입력해 만든다.
7. Meta 광고 세트의 전환 이벤트는 `Lead`(잠재 고객)로 고른다.

## 4. 개인정보와 동의 검토

법률 자문이 아니다. 조문은 2026-12-31에 국가법령정보센터와 각 약관 원문에서 확인했다.

**확인한 의무**

- Meta 비즈니스 도구 약관: 픽셀이 있는 **각 웹페이지에** 눈에 띄는 고지가 필요하다. 제3자가 쿠키 등으로 정보를 모아 측정과 광고에 쓴다는 점, 거부 방법, 거부할 수 있는 곳의 링크를 담아야 한다.
- Google 애널리틱스 약관: 쿠키 사용을 알리는 개인정보 처리방침을 게시하고 애널리틱스 사용 사실을 밝혀야 한다.
- 개인정보 보호법 제30조 제1항 제7호: 자동 수집 장치의 설치, 운영과 거부에 관한 사항을 처리방침에 넣는다. 시행령 제31조: 처리방침은 홈페이지에 계속 게재하고, 국외 이전이 있으면 그 근거와 항목도 적는다.
- 같은 법 제28조의8: 개인정보를 국외로 이전하려면 별도 동의나 법이 정한 예외가 필요하다.

**확인하지 못한 것**

- 이름도 연락처도 받지 않는 이 페이지의 쿠키 ID와 행동 기록이 '개인정보'에 해당하는지, 그래서 GA4와 Pixel에 **사전 동의(opt-in)** 가 필요한지는 확정하지 못했다. 해당한다고 보면 제28조의8의 별도 동의가 문제 된다. 개인정보보호위원회 일반 법령해석 02-2100-3043에 물어볼 수 있다.

**적용한 고지**

- 랜딩 푸터: 추적 사실, 거부하는 방법 링크, 처리방침 링크. 디자인 동결의 예외로 승인받아 추가했다.
- `/privacy`: 처리방침. 이 페이지를 직접 열면 태그를 불러오지 않는다.
- 동의 창은 넣지 않았다. 국외 이전의 법적 근거는 확정하지 못해 처리방침에 적지 않았다. 시행령 제31조가 요구하는 항목이므로 위 문의처나 전문가에게 확인한 뒤 채운다.

**운영하면서 지킬 것**

- 처리방침에 보유 기간을 1년으로 적었다. 자동 삭제는 없으므로 매달 Supabase SQL Editor에서 실행한다. 되돌릴 수 없으니 먼저 `select count(*)`로 건수를 본다.
  ```sql
  delete from events where occurred_at < now() - interval '1 year';
  ```
- `hypecheck.kr@gmail.com`으로 오는 삭제 요청을 확인한다.
- 저장 API는 Vercel 미국 워싱턴 리전(`iad1`)에서 실행돼 상품명이 미국을 거친다. 함수 리전을 서울(`icn1`)로 바꾸면 처리방침 5번도 고친다.
- 시행일은 2027-01-01로 적었다. 배포가 늦어지면 배포일로 고친다.

**수집을 줄이려고 적용한 것**

- GA4: Google 신호 데이터와 광고 개인 최적화를 껐다.
- Meta: 버튼 문구와 페이지 정보 자동 수집(`autoConfig`)을 껐다.
- 입력 원문과 세션 ID는 외부로 보내지 않는다.

## 5. 변경 내역

| 파일 | 내용 |
| --- | --- |
| `src/lib/tags.ts` | 새 파일. GA4와 Pixel 불러오기, 보낼 값 거르기 |
| `src/lib/track.ts` | 기존 저장 흐름에 외부 전송만 연결 |
| `src/components/landing.tsx` | 푸터에 고지 한 문단 추가 |
| `src/app/privacy/page.tsx` | 새 파일. 개인정보 처리방침 |
| `src/fonts/*.subset.woff2` | 새 문구의 글자 추가 (파일마다 약 6KB 증가) |
| `.env.example` | 측정 ID 두 개 추가 |
| `README.md`, 이 문서 | 안내 |

푸터 고지 말고는 랜딩을 바꾸지 않았다. API, DB 스키마, `ad_funnel`도 그대로다. 새 패키지도 없다.

## 6. 검증 결과 (2026-12-31)

프로덕션 빌드에 더미 ID를 넣고 실제 `gtag.js`와 `fbevents.js`를 불러왔다. 수집 요청은 중간에서 가로채 내용을 검사했고 `/api/events` 응답은 모의로 만들었다. 브라우저는 PC용 Chrome이다.

| 상황 | 결과 |
| --- | --- |
| 정상 제출, 제출 버튼 더블클릭 | DB, GA4, Meta 각 1건. `Lead`의 id가 DB id와 같음 |
| 새로고침 | `landing_view`는 늘지 않음. `page_view`, `PageView`만 추가 |
| 저장 3회 실패 | 전환 0건 |
| 실패 뒤 다시 제출해 성공 | 전환 1건, 같은 id |
| 서버가 요청 거부(400) | 전환 0건 |
| `?test=1` | 외부 요청 0건 |
| `?test=1&tags=1` | GA4는 `page_view`를 빼고 모두 디버그 표시, Meta 전송 |
| 외부 스크립트 차단 | 제출까지 정상 |
| 저장소 차단, 거절 경로, `#vote` 이동 | 정상, 중복 없음 |
| ID가 없는 빌드 | 외부 요청 0건 |
| 고지 링크로 처리방침에 갔다가 돌아오기 | 이벤트가 더 생기지 않음 |
| `/privacy` 직접 접속 | 외부 요청 0건 |
| 푸터 위 화면을 운영본과 비교 | 모바일(390px)은 완전히 같음. PC(1280px)는 운영본끼리 비교해도 생기는 1단계 색 차이뿐 |
| 입력 원문 유출 | 모든 외부 요청의 주소와 본문에서 발견되지 않음 |

인스타그램(iOS), 페이스북(안드로이드), 카카오톡은 **앱 이름표(User-Agent)와 모바일 화면 크기만 흉내 낸 것**이다.

운영 사이트(2026-12-31, 측정 ID를 넣기 전): `?test=1`로 제출 경로와 거절 경로를 진행해 8개 이벤트가 모두 저장 성공(204)했고 외부 요청은 없었다. 이 점검 기록은 `utm_campaign = 'measurecheck'`, `is_test = true`로 남아 있다.

운영 사이트(2027-01-01, GA4 `G-JHR29CYTVK`, 픽셀 `1196052823164075`): `?test=1&tags=1`로 제출까지 한 번 진행했다. GA4는 `page_view`와 이벤트 7개, Meta는 `PageView`, 이벤트 6개, `Lead`가 한 번씩 전송돼 두 서버가 모두 정상 응답했다. `Lead`의 id가 DB id와 같았고 입력 원문은 나가지 않았다. `?test=1`은 외부 요청이 없었다.

이때 GA4 태그가 `config`에 넘긴 옵션을 무시해 광고 개인 최적화 끄기와 디버그 표시가 빠진 것을 찾아, `set`과 이벤트별 `debug_mode`로 고쳤다. 점검 접속의 `page_view`에는 디버그 표시가 붙지 않아 보고서에 조금 섞인다.

Meta 픽셀은 이름이 `HeadlessChrome`인 자동화 브라우저에서는 전송하지 않는다. 자동 점검을 할 때는 일반 브라우저의 User-Agent를 쓴다.

**아직 확인하지 못한 것**

- GA4 DebugView와 Meta 이벤트 테스트 화면에 표시되는지 (3-4의 3번)
- 실제 휴대폰의 인앱 브라우저, 특히 아이폰 (3-4의 5번)
- Supabase 테이블의 행을 눈으로 확인하는 것 (3-4의 4번)
