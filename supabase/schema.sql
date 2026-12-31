-- HYPE CHECK MVP. Supabase SQL Editor에서 한 번 실행한다.
begin;

create table public.requests (
  id text primary key check (id ~ '^[A-HJ-NP-Z2-9]{5}$'),
  session_id uuid,
  status text not null default 'opened'
    check (status in ('opened', 'received', 'delivered')),
  product_name text,
  finding text,
  quoted_count integer check (quoted_count >= 0),
  review_count integer check (review_count >= 0),
  sources text,
  is_test boolean not null default false,
  created_at timestamptz not null default now(),
  -- 출처와 참고한 후기 수 없이는 전달할 수 없다.
  constraint delivered_needs_result check (
    status <> 'delivered'
    or (product_name is not null and finding is not null
        and review_count is not null and sources is not null)
  )
);

comment on column public.requests.status is
  'opened: 카톡 이동 전후, received: 실제 상품 문의 접수, delivered: 결과 전달';
comment on column public.requests.quoted_count is '이 단점을 말한 사람 수';
comment on column public.requests.review_count is '참고한 전체 후기 수';

create table public.events (
  id uuid primary key default gen_random_uuid(),
  session_id uuid,
  event_name text not null check (event_name in (
    'landing_view', 'initial_vote', 'reason_selected', 'research_offer_view',
    'research_accepted', 'research_declined', 'kakao_click',
    'request_received', 'research_delivered', 'final_vote'
  )),
  value text,
  request_id text,
  occurred_at timestamptz not null default now(),
  recorded_at timestamptz not null default now(),
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  is_test boolean not null default false
);

create index events_session_idx on public.events (session_id, occurred_at);
create index events_request_idx on public.events (request_id);

-- 수락하면 접수번호 행을 만들고, 이후 이벤트는 원래 세션과 광고 유입에 붙인다.
create function public.link_event_to_request() returns trigger
language plpgsql set search_path = '' as $$
declare
  req public.requests;
  first_event public.events;
begin
  if new.event_name in ('research_accepted', 'kakao_click') then
    insert into public.requests (id, session_id, is_test)
    values (new.request_id, new.session_id, new.is_test)
    on conflict (id) do nothing;
  elsif new.event_name in ('request_received', 'research_delivered', 'final_vote') then
    select * into req from public.requests where id = new.request_id;
    if not found or (new.event_name = 'final_vote' and req.status <> 'delivered') then
      raise exception 'request % is not deliverable', new.request_id;
    end if;
    new.session_id := req.session_id;
    new.is_test := new.is_test or req.is_test;
    select * into first_event from public.events
      where session_id = req.session_id order by occurred_at limit 1;
    new.referrer := first_event.referrer;
    new.utm_source := first_event.utm_source;
    new.utm_medium := first_event.utm_medium;
    new.utm_campaign := first_event.utm_campaign;
    new.utm_content := first_event.utm_content;
    new.utm_term := first_event.utm_term;
  end if;
  return new;
end $$;

create trigger link_event_to_request before insert on public.events
  for each row execute function public.link_event_to_request();

-- 운영자가 status를 바꾸면 접수·전달 이벤트를 요청당 한 번씩 남긴다.
create function public.log_request_status() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status in ('received', 'delivered') and not exists (
    select 1 from public.events
    where request_id = new.id and event_name = 'request_received'
  ) then
    insert into public.events (event_name, request_id)
    values ('request_received', new.id);
  end if;
  if new.status = 'delivered' and not exists (
    select 1 from public.events
    where request_id = new.id and event_name = 'research_delivered'
  ) then
    insert into public.events (event_name, request_id)
    values ('research_delivered', new.id);
  end if;
  return new;
end $$;

create trigger log_request_status after insert or update of status on public.requests
  for each row execute function public.log_request_status();

-- 요청별: 최초 의향과 정보 확인 이후 의향 비교
create view public.request_results with (security_invoker = true) as
select
  r.id as request_id, r.status, r.is_test, r.product_name,
  v.value as initial_vote, w.value as reason, f.value as final_vote,
  a.utm_source, a.utm_campaign, a.utm_content,
  r.session_id, r.created_at, f.occurred_at as final_voted_at
from public.requests r
left join lateral (
  select * from public.events e
  where e.request_id = r.id and e.event_name in ('research_accepted', 'kakao_click')
  order by e.occurred_at limit 1
) a on true
left join lateral (
  select e.value from public.events e
  where e.session_id = r.session_id and e.event_name = 'initial_vote'
    and e.occurred_at <= a.occurred_at
  order by e.occurred_at desc limit 1
) v on true
left join lateral (
  select e.value from public.events e
  where e.session_id = r.session_id and e.event_name = 'reason_selected'
    and e.occurred_at <= a.occurred_at
  order by e.occurred_at desc limit 1
) w on true
left join lateral (
  select e.value, e.occurred_at from public.events e
  where e.request_id = r.id and e.event_name = 'final_vote'
  order by e.occurred_at desc limit 1
) f on true;

-- 광고 소재별: 단계마다 도달한 세션 수 (테스트 제외)
create view public.ad_funnel with (security_invoker = true) as
with sessions as (
  select
    session_id,
    (array_agg(utm_source order by occurred_at))[1] as utm_source,
    (array_agg(utm_campaign order by occurred_at))[1] as utm_campaign,
    (array_agg(utm_content order by occurred_at))[1] as utm_content,
    array_agg(distinct event_name) as steps,
    bool_or(event_name = 'research_declined' and value = 'offer') as declined
  from public.events
  where session_id is not null
  group by session_id
  having not bool_or(is_test)
)
select
  utm_source, utm_campaign, utm_content,
  count(*) filter (where 'landing_view' = any(steps)) as landing_view,
  count(*) filter (where 'initial_vote' = any(steps)) as initial_vote,
  count(*) filter (where 'reason_selected' = any(steps)) as reason_selected,
  count(*) filter (where 'research_offer_view' = any(steps)) as research_offer_view,
  count(*) filter (where 'research_accepted' = any(steps)) as research_accepted,
  count(*) filter (where declined) as research_declined,
  count(*) filter (where 'kakao_click' = any(steps)) as kakao_click,
  count(*) filter (where 'request_received' = any(steps)) as request_received,
  count(*) filter (where 'research_delivered' = any(steps)) as research_delivered,
  count(*) filter (where 'final_vote' = any(steps)) as final_vote
from sessions
group by utm_source, utm_campaign, utm_content;

-- 브라우저용 키로는 아무것도 읽거나 쓸 수 없다. 서버의 비밀 키만 접근한다.
alter table public.requests enable row level security;
alter table public.events enable row level security;
revoke all on public.requests, public.events, public.request_results, public.ad_funnel
  from anon, authenticated;
grant select, insert on public.requests, public.events to service_role;

commit;
