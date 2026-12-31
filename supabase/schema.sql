-- HYPE CHECK 수요 검증. Supabase SQL Editor에서 한 번 실행한다.
begin;

create table public.events (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  event_name text not null check (event_name in (
    'landing_view', 'initial_vote', 'reason_selected', 'research_offer_view',
    'research_accepted', 'research_declined', 'product_input_view', 'request_submitted'
  )),
  value text,
  occurred_at timestamptz not null default now(),
  recorded_at timestamptz not null default now(),
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  is_test boolean not null default false,
  constraint request_needs_product check (
    event_name <> 'request_submitted' or (value is not null and btrim(value) <> '')
  )
);

comment on column public.events.value is
  'initial_vote, reason_selected의 선택값. request_submitted는 고객이 적은 상품명이나 링크';

create index events_session_idx on public.events (session_id, occurred_at);

-- 상품 요청 목록: 요청마다 직전에 고른 구매 의향과 이유를 붙인다.
create view public.product_requests with (security_invoker = true) as
select
  r.occurred_at as requested_at, r.value as product,
  v.value as initial_vote, w.value as reason,
  r.utm_source, r.utm_medium, r.utm_campaign, r.utm_content, r.utm_term,
  r.referrer, r.session_id, r.is_test
from public.events r
left join lateral (
  select e.value from public.events e
  where e.session_id = r.session_id and e.event_name = 'initial_vote'
    and e.occurred_at <= r.occurred_at
  order by e.occurred_at desc limit 1
) v on true
left join lateral (
  select e.value from public.events e
  where e.session_id = r.session_id and e.event_name = 'reason_selected'
    and e.occurred_at <= r.occurred_at
  order by e.occurred_at desc limit 1
) w on true
where r.event_name = 'request_submitted';

-- 광고 소재별 단계 도달. 같은 세션이 여러 번 해도 1로 세고, 테스트는 뺀다.
create view public.ad_funnel with (security_invoker = true) as
with sessions as (
  select
    session_id,
    (array_agg(utm_source order by occurred_at))[1] as utm_source,
    (array_agg(utm_campaign order by occurred_at))[1] as utm_campaign,
    (array_agg(utm_content order by occurred_at))[1] as utm_content,
    array_agg(distinct event_name) as steps
  from public.events
  group by session_id
  having not bool_or(is_test)
)
select
  utm_source, utm_campaign, utm_content,
  count(*) as sessions,
  count(*) filter (where 'landing_view' = any(steps)) as landing_view,
  count(*) filter (where 'initial_vote' = any(steps)) as initial_vote,
  count(*) filter (where 'reason_selected' = any(steps)) as reason_selected,
  count(*) filter (where 'research_offer_view' = any(steps)) as research_offer_view,
  count(*) filter (where 'research_accepted' = any(steps)) as research_accepted,
  count(*) filter (where 'research_declined' = any(steps)) as research_declined,
  count(*) filter (where 'product_input_view' = any(steps)) as product_input_view,
  count(*) filter (where 'request_submitted' = any(steps)) as request_submitted,
  round(100.0 * count(*) filter (where 'request_submitted' = any(steps)) / count(*), 1)
    as request_rate_pct
from sessions
group by utm_source, utm_campaign, utm_content;

-- 브라우저용 키로는 아무것도 읽거나 쓸 수 없다. 서버의 비밀 키만 접근한다.
alter table public.events enable row level security;
revoke all on public.events, public.product_requests, public.ad_funnel from anon, authenticated;
grant select, insert on public.events to service_role;

commit;
