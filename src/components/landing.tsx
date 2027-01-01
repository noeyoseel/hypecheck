"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import logoStacked from "@/images/logo-stacked.svg";
import { PRODUCT_MAX_LENGTH } from "@/lib/events";
import { track, trackLandingView, uuid } from "@/lib/track";
import { Heading, Stage } from "./stage";
import s from "./ui.module.css";

type Step = "open" | "why" | "offer" | "input" | "done" | "bye";

const REASONS = [
  ["ad_or_real", "광고인지 진짜인지 모르겠다"],
  ["mixed_opinions", "사람마다 말이 다르다"],
  ["fit", "나한테 맞을지 모르겠다"],
  ["price", "비싸다"],
] as const;

export function Landing() {
  const [step, setStep] = useState<Step>("open");
  const [vote, setVote] = useState<"buy" | "pass">("buy");
  const buy = vote === "buy";

  useEffect(trackLandingView, []);

  function choose(value: "buy" | "pass") {
    void track("initial_vote", value);
    setVote(value);
    setStep("why");
  }
  function giveReason(value: string) {
    void track("reason_selected", value);
    void track("research_offer_view");
    setStep("offer");
  }
  function accept() {
    void track("research_accepted");
    void track("product_input_view");
    setStep("input");
  }
  function decline() {
    void track("research_declined");
    setStep("bye");
  }

  return (
    <main className={s.root}>
      <Stage step={step}>
        {step === "open" && (
          <>
            <Heading className={s.h1Open}>
              <span className={s.nowrap}>맨날 보이는 그 제품,</span>
              <br />
              <span className={s.nowrap}>진짜 쓸 만해?</span>
            </Heading>
            <div className={s.that}>
              <div className={`${s.black} ${s.thatSmall}`}>지금 떠오른</div>
              <div className={`${s.black} ${s.thatBig}`}>그거.</div>
            </div>
            <p className={`${s.body} ${s.mt16} text-balance`}>요즘 SNS에서 자꾸 보이는 제품을 떠올려 봐.</p>
            <div className={s.votes}>
              <VoteButton color={s.lime} onClick={() => choose("buy")}>
                살?
              </VoteButton>
              <VoteButton color={s.white} onClick={() => choose("pass")}>
                말?
              </VoteButton>
            </div>
          </>
        )}

        {step === "why" && (
          <>
            <div className={`${s.body} ${s.mt16}`}>{buy ? "살" : "말"}, 한 표 받았다.</div>
            <Heading className={s.h1Why}>{buy ? "뭐가 걸려?" : "왜 말?"}</Heading>
            <div className={s.reasons}>
              {REASONS.map(([value, label]) => (
                <button key={value} type="button" className={s.reason} onClick={() => giveReason(value)}>
                  {label}
                </button>
              ))}
            </div>
            <div className={s.linkRow}>
              <button type="button" className={s.link} onClick={() => giveReason("none")}>
                {buy ? "걸리는 거 없다" : "그냥 안 끌린다"}
              </button>
            </div>
          </>
        )}

        {step === "offer" && (
          <>
            <Heading className={s.h1Offer}>
              써본 사람이
              <br />
              <span className={s.nowrap}>말한 단점,</span>
              <br />
              궁금해?
            </Heading>
            <button type="button" className={s.accept} onClick={accept}>
              응, 궁금해
            </button>
            <div className={s.linkRow}>
              <button type="button" className={s.link} onClick={decline}>
                별로 안 궁금해
              </button>
            </div>
          </>
        )}

        {step === "input" && <ProductForm onDone={() => setStep("done")} />}

        {step === "done" && (
          <>
            <Heading className={s.h1Big}>
              요청
              <br />
              받았다.
            </Heading>
            <p className={`${s.body} ${s.mt20}`}>
              정식 출시 전이야. 남겨준 상품은 앞으로 확인할 상품을 정하는 데 참고할게.
            </p>
            <div className={s.linkRow}>
              <button type="button" className={s.link} onClick={() => setStep("open")}>
                다른 것도 남기기
              </button>
            </div>
          </>
        )}

        {step === "bye" && (
          <>
            <Heading className={s.h1Big}>
              한 표
              <br />
              받았다.
            </Heading>
            <p className={`${s.body} ${s.mt20}`}>또 자꾸 뜨는 게 생기면 그때 물어보러 와.</p>
            <div className={s.linkRow}>
              <button type="button" className={s.link} onClick={() => setStep("open")}>
                다른 걸로 다시 고르기
              </button>
            </div>
          </>
        )}
      </Stage>

      <section className={`${s.section} ${s.lime}`}>
        <div className={s.inner}>
          <div className={`${s.black} ${s.chorus}`}>
            정보 좀요.
            <br />
            링크 좀요.
            <br />
            저도 살래요.
          </div>
          <h2 className={`${s.black} ${s.h2Who}`}>
            그래서,
            <br />
            써본 사람은?
          </h2>
          <p className={`${s.body} ${s.mt28}`}>
            댓글창에는 묻는 사람과 맞장구치는 사람이 많다. 정작 써본 사람의 말은 찾기 어렵다.
          </p>
        </div>
      </section>

      <section className={`${s.section} ${s.ink}`}>
        <div className={s.inner}>
          <h2 className={`${s.black} ${s.h2}`}>
            후기를 뒤져서야
            <br />
            알았다.
          </h2>
          <p className={`${s.body} ${s.mt28}`}>
            자꾸 보이던 고체 핸드크림. 후기를 뒤져 향이 세다는 걸 알았다. 그래도 샀다. 지금은 혼자
            있을 때만 쓴다.
          </p>
        </div>
      </section>

      <section className={`${s.section} ${s.white}`}>
        <div className={`${s.inner} ${s.steps}`}>
          <div>
            <div className={s.body}>지금</div>
            <div className={`${s.black} ${s.stepTitle}`}>살? 말?</div>
            <div className={`${s.body} ${s.mt8}`}>아무것도 적지 않고 고르기만 한다.</div>
          </div>
          <div>
            <div className={s.body}>궁금하면</div>
            <div className={`${s.black} ${s.stepTitle}`}>그거 하나</div>
            <div className={`${s.body} ${s.mt8}`}>상품 이름이나 SNS 링크만 남긴다.</div>
          </div>
          <div>
            <div className={s.body}>그다음</div>
            <div className={`${s.black} ${s.stepTitle}`}>출시 준비</div>
            <div className={`${s.body} ${s.mt8}`}>남겨준 상품을 보고 무엇부터 확인할지 정한다.</div>
          </div>
        </div>
      </section>

      <section className={`${s.section} ${s.lime}`}>
        <div className={s.inner}>
          <h2 className={`${s.black} ${s.h2}`}>
            없으면
            <br />
            없다고 한다.
          </h2>
          <p className={`${s.body} ${s.mt28}`}>
            정식으로 열면 이렇게 한다. 단점을 지어내지 않는다. 몇 명의 말인지 같이 적는다. 사라고도,
            사지 말라고도 하지 않는다.
          </p>
          <a href="#vote" className={s.cta} onClick={() => setStep("open")}>
            그거, 살지 말지 고르기
          </a>
        </div>
      </section>

      <footer className={s.footer}>
        <Image src={logoStacked} alt="HYPE CHECK" width={220} height={106} unoptimized />
        <div className={`${s.small} ${s.mt32}`}>정식 출시 전이다. 지금은 확인할 상품을 미리 받고 있다.</div>
        <p className="mt-6 text-[14px] font-medium tracking-[-0.015em] text-[#a9aaa0]">
          <Link
            href="/privacy"
            className="inline-block py-2 font-black text-(--white) underline underline-offset-4"
          >
            개인정보 처리방침
          </Link>
          {" · "}
          <Link href="/privacy#opt-out" className="inline-block py-2 underline underline-offset-4">
            거부하는 방법
          </Link>
        </p>
        <p className="text-[13px] leading-[1.6] font-medium tracking-[-0.015em] text-[#a9aaa0]">
          방문 측정과 광고를 위해 Google과 Meta가 쿠키로 방문 정보를 모은다.
        </p>
      </footer>
    </main>
  );
}

// 터치에서는 :active가 걸리지 않을 수 있어, 손가락이 닿는 순간을 직접 표시한다.
function VoteButton({
  color,
  onClick,
  children,
}: {
  color: string;
  onClick: () => void;
  children: ReactNode;
}) {
  const [pressed, setPressed] = useState(false);
  const release = () => setPressed(false);

  return (
    <button
      type="button"
      className={`${s.vote} ${color}`}
      data-pressed={pressed || undefined}
      onPointerDown={() => setPressed(true)}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function ProductForm({ onDone }: { onDone: () => void }) {
  const [product, setProduct] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  // 같은 내용을 다시 보낼 때는 같은 id를 써서 한 번만 저장되게 한다.
  const attempt = useRef({ id: "", product: "" });

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    const value = product.trim();
    if (!value) {
      setError("이름이나 링크 하나만 적어줘.");
      return;
    }
    if (attempt.current.product !== value) attempt.current = { id: uuid(), product: value };
    setError("");
    setSending(true);
    if (await track("request_submitted", value, attempt.current.id)) {
      onDone();
      return;
    }
    setSending(false);
    setError("저장이 안 됐어. 다시 한번 눌러줘.");
  }

  return (
    <form onSubmit={submit} noValidate>
      <Heading className={s.h1Big}>그거, 뭔데?</Heading>
      <p className={`${s.body} ${s.mt16}`}>상품 이름이나 SNS 링크 하나만 남겨줘.</p>
      <input
        className={s.input}
        type="text"
        value={product}
        onChange={(e) => setProduct(e.target.value)}
        placeholder="상품명 또는 SNS 링크"
        aria-label="상품명 또는 SNS 링크"
        aria-invalid={error !== ""}
        aria-describedby="product-error product-notice"
        maxLength={PRODUCT_MAX_LENGTH}
        autoComplete="off"
        enterKeyHint="send"
      />
      <p id="product-error" role="alert" className={s.error}>
        {error}
      </p>
      <button type="submit" className={s.submit} disabled={sending}>
        {sending ? "보내는 중" : "확인 요청하기"}
      </button>
      <p id="product-notice" className={`${s.small} ${s.mt20}`}>
        아직 정식 출시 전이야. 남겨준 상품은 어떤 제품부터 확인할지 정하는 데 활용해. 지금은 개별
        결과를 제공하지 않아.
      </p>
    </form>
  );
}
