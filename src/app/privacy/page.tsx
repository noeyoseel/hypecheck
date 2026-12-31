import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import s from "@/components/ui.module.css";

export const metadata: Metadata = {
  title: "개인정보 처리방침 | HYPE CHECK",
  description: "HYPE CHECK가 모으는 정보와 추적을 거부하는 방법",
};

const LINK = "underline underline-offset-4 [overflow-wrap:anywhere]";

export default function Privacy() {
  return (
    <main className={s.root}>
      <article className={`${s.section} ${s.ink}`}>
        <div className={s.inner}>
          <Link href="/" className={`${s.body} ${LINK}`}>
            HYPE CHECK로 돌아가기
          </Link>
          <h1 className={`${s.black} ${s.mt32} text-[36px]`}>개인정보 처리방침</h1>
          <p className={`${s.body} ${s.mt20}`}>
            이름, 전화번호, 이메일은 받지 않는다. 방문자가 어떤 선택을 했는지와 직접 적은 상품만 모은다.
            방문 측정과 광고를 위해 Google과 Meta의 쿠키 같은 추적 기술을 쓴다.
          </p>

          <Section title="1. 왜 모으나">
            <Item>사람들이 어떤 상품을 궁금해하는지 확인하고, 먼저 확인할 상품을 정한다.</Item>
            <Item>광고 성과를 측정하고, 관심 있을 만한 사람에게 광고를 보여준다.</Item>
          </Section>

          <Section title="2. 무엇을 모으나">
            <Item>
              HYPE CHECK가 직접 모으는 것: 임의로 만든 방문 번호, 화면에서 고른 선택과 시각, 직접 적은
              상품명이나 링크, 광고 링크에 붙은 유입 정보, 직전에 있던 사이트의 도메인.
            </Item>
            <Item>
              Google과 Meta가 자동으로 모으는 것: 쿠키 ID, IP 주소, 기기와 브라우저 정보, 방문한 주소와
              직전 주소, 화면에서 고른 선택과 시각, 요청을 남겼는지 여부.
            </Item>
            <Item>직접 적은 상품명과 링크는 Google과 Meta에 보내지 않는다.</Item>
            <Item>상품명 칸에는 이름이나 연락처 같은 개인정보를 적지 말아 달라.</Item>
          </Section>

          <Section title="3. 얼마나 보관하나">
            <Item>HYPE CHECK가 직접 모은 기록은 수집일부터 1년 보관하고, 지나면 데이터베이스에서 삭제한다.</Item>
            <Item>Google 애널리틱스의 이용자 단위 기록은 최대 14개월 보관한다.</Item>
            <Item>Meta가 모은 정보는 Meta의 개인정보처리방침에서 정한 기간 동안 보관된다.</Item>
          </Section>

          <Section title="4. 누가 처리하나">
            <Item>Supabase: 데이터베이스 보관. 대한민국 서울 리전에 저장한다.</Item>
            <Item>Vercel Inc.: 웹사이트 운영과 저장 요청 처리.</Item>
            <Item>Google LLC: 방문 통계 분석(Google 애널리틱스).</Item>
            <Item>Meta Platforms, Inc.: 광고 성과 측정과 맞춤형 광고(Meta Pixel).</Item>
          </Section>

          <Section title="5. 국외로 가는 정보">
            <Item>
              Google LLC (미국 등 Google 서버가 있는 국가). 2번의 자동 수집 항목을 방문할 때마다
              네트워크로 전송한다. 목적은 방문 통계 분석, 보관은 최대 14개월. 연락처{" "}
              <A href="mailto:googlekrsupport@google.com">googlekrsupport@google.com</A>
            </Item>
            <Item>
              Meta Platforms, Inc. (미국 등 Meta 서버가 있는 국가). 2번의 자동 수집 항목을 방문할
              때마다 네트워크로 전송한다. 목적은 광고 측정과 맞춤형 광고, 보관은 Meta가 정한 기간.
              연락처 Privacy Operations, 1601 Willow Road, Menlo Park, CA 94025,{" "}
              <A href="https://www.facebook.com/privacy/policy/">Meta 개인정보처리방침</A>
            </Item>
            <Item>
              Vercel Inc. (미국). 접속할 때의 IP 주소와 기기 정보, 그리고 저장을 요청한 내용이 미국
              서버를 거쳐 서울의 데이터베이스에 저장된다. 목적은 웹사이트 운영, 접속 기록 보관은
              Vercel이 정한 기간. 연락처 <A href="mailto:privacy@vercel.com">privacy@vercel.com</A>
            </Item>
            <Item>
              Google과 Meta로 가는 것은 6번 방법으로 거부할 수 있다. 거부해도 모든 기능을 그대로 쓸 수
              있다. Vercel을 거치는 것을 원하지 않으면 사이트 이용을 멈춰야 한다.
            </Item>
          </Section>

          <Section id="opt-out" title="6. 추적을 거부하는 방법">
            <Item>
              Google 애널리틱스:{" "}
              <A href="https://tools.google.com/dlpage/gaoptout?hl=ko">차단 부가 기능 설치</A> (PC
              브라우저)
            </Item>
            <Item>
              Meta 맞춤형 광고:{" "}
              <A href="https://accountscenter.facebook.com/ad_preferences/">Meta 광고 설정</A> (로그인
              필요)
            </Item>
            <Item>
              여러 회사의 맞춤형 광고: <A href="https://optout.aboutads.info/">WebChoices</A> (영문)
            </Item>
            <Item>
              브라우저 설정에서 쿠키를 막거나 지운다. 아이폰은 설정의 개인정보 보호 및 보안에서 앱의
              추적 허용을 끌 수 있다.
            </Item>
          </Section>

          <Section title="7. 안전하게 지키는 방법">
            <Item>모든 전송을 암호화한다.</Item>
            <Item>데이터베이스는 서버만 접근할 수 있고, 브라우저에서는 읽을 수 없다.</Item>
          </Section>

          <Section title="8. 권리와 문의">
            <Item>
              남긴 기록의 열람, 정정, 삭제, 처리 정지를 요청할 수 있다. 누구의 기록인지 알 수 있는
              정보를 모으지 않으므로, 남긴 시각과 상품을 함께 알려주면 찾아서 처리한다.
            </Item>
            <Item>
              개인정보 보호 담당: HYPE CHECK 운영자,{" "}
              <A href="mailto:hypecheck.kr@gmail.com">hypecheck.kr@gmail.com</A>
            </Item>
          </Section>

          <p className={`${s.small} ${s.mt32}`}>시행일: 2027년 1월 1일</p>
        </div>
      </article>
    </main>
  );
}

function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-12">
      <h2 className={`${s.black} text-[24px]`}>{title}</h2>
      <ul className="mt-3 flex list-disc flex-col gap-2 pl-5">{children}</ul>
    </section>
  );
}

function Item({ children }: { children: ReactNode }) {
  return <li className={s.small}>{children}</li>;
}

function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className={LINK}>
      {children}
    </a>
  );
}
