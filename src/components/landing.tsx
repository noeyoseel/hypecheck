"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import logoStacked from "@/images/logo-stacked.svg";
import { newRequestId, track, trackLandingView } from "@/lib/track";
import { Heading, Stage } from "./stage";
import s from "./ui.module.css";

type Step = "open" | "why" | "offer" | "sent" | "moved" | "bye";

const REASONS = [
  ["ad_or_real", "광고인지 진짜인지 모르겠다"],
  ["mixed_opinions", "사람마다 말이 다르다"],
  ["fit", "나한테 맞을지 모르겠다"],
  ["price", "비싸다"],
] as const;

export function Landing({
  kakaoUrl,
  operationNotice,
}: {
  kakaoUrl: string | null;
  operationNotice: string | null;
}) {
  const [step, setStep] = useState<Step>("open");
  const [vote, setVote] = useState<"buy" | "pass">("buy");
  const [requestId, setRequestId] = useState("");
  const buy = vote === "buy";

  useEffect(trackLandingView, []);

  function choose(value: "buy" | "pass") {
    track("initial_vote", { value });
    setVote(value);
    setStep("why");
  }
  function giveReason(value: string) {
    track("reason_selected", { value });
    track("research_offer_view");
    setStep("offer");
  }
  function accept() {
    const id = newRequestId();
    track("research_accepted", { requestId: id });
    setRequestId(id);
    setStep("sent");
  }
  function decline(value: "offer" | "after_accept") {
    track("research_declined", {
      value,
      requestId: value === "after_accept" ? requestId : undefined,
    });
    setStep("bye");
  }
  function openKakao(value: "first" | "reopen") {
    track("kakao_click", { value, requestId });
    // 링크 이동이 시작된 뒤에 화면을 바꾼다.
    setTimeout(() => setStep("moved"), 0);
  }

  const code = (
    <p className={`${s.body} ${s.mt16}`}>
      접수번호 <span className={s.code}>{requestId}</span>도 같이 보내줘.
    </p>
  );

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
            <div className={s.votes}>
              <button type="button" className={`${s.vote} ${s.lime}`} onClick={() => choose("buy")}>
                살?
              </button>
              <button type="button" className={`${s.vote} ${s.white}`} onClick={() => choose("pass")}>
                말?
              </button>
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
              <span className={s.nowrap}>말한 단점 하나,</span>
              <br />
              찾아줄까?
            </Heading>
            <button type="button" className={s.accept} onClick={accept}>
              응, 찾아줘
            </button>
            <div className={s.linkRow}>
              <button type="button" className={s.link} onClick={() => decline("offer")}>
                안 받을래
              </button>
            </div>
          </>
        )}

        {step === "sent" && (
          <>
            <Heading className={s.h1Big}>그거, 뭔데?</Heading>
            <p className={`${s.body} ${s.mt16}`}>
              카톡으로 캡처나 이름, 링크 하나만 보내줘.
              <br />
              써본 사람이 말한 단점을 찾아 답장할게.
            </p>
            {operationNotice && <p className={s.body}>{operationNotice}</p>}
            {code}
            {kakaoUrl ? (
              <a
                href={kakaoUrl}
                target="_blank"
                rel="noopener"
                className={s.kakao}
                onClick={() => openKakao("first")}
              >
                카카오톡으로 보내기
              </a>
            ) : (
              <button type="button" className={s.kakao} disabled>
                카카오톡 채널 준비 중
              </button>
            )}
            <div className={s.linkRow}>
              <button type="button" className={s.link} onClick={() => decline("after_accept")}>
                지금은 됐어
              </button>
            </div>
            <div className={s.panel}>
              <div className={s.body}>답장을 읽으면 한 번 더 묻는다.</div>
              <div className={`${s.black} ${s.panelBig}`}>그래도 살?</div>
            </div>
          </>
        )}

        {step === "moved" && kakaoUrl && (
          <>
            <Heading className={s.h1Big}>
              카톡에서
              <br />
              기다릴게.
            </Heading>
            {code}
            <p className={s.body}>채팅방이 안 열렸으면 다시 눌러줘.</p>
            <a
              href={kakaoUrl}
              target="_blank"
              rel="noopener"
              className={s.kakao}
              onClick={() => openKakao("reopen")}
            >
              카카오톡 다시 열기
            </a>
            <div className={s.linkRow}>
              <button type="button" className={s.link} onClick={() => setStep("open")}>
                처음으로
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
            사고 나서야
            <br />
            알았다.
          </h2>
          <p className={`${s.body} ${s.mt28}`}>
            자꾸 떠서 산 고체 핸드크림. 제품은 좋았다. 그런데 향이 세다는 건 사고 나서 알았다. 지금은
            주로 혼자 있을 때 쓴다.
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
            <div className={s.body}>찾은 뒤</div>
            <div className={`${s.black} ${s.stepTitle}`}>단점 하나</div>
            <div className={`${s.body} ${s.mt8}`}>궁금하다고 한 사람에게만 카카오톡으로 보낸다.</div>
          </div>
          <div>
            <div className={s.body}>읽은 다음</div>
            <div className={`${s.black} ${s.stepTitle}`}>그래도 살?</div>
            <div className={`${s.body} ${s.mt8}`}>사든 말든, 정했으면 된 거다.</div>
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
            단점을 지어내지 않는다. 몇 명의 말인지 같이 적는다. 사라고도, 사지 말라고도 하지 않는다.
          </p>
          <a href="#vote" className={s.cta} onClick={() => setStep("open")}>
            그거, 살지 말지 고르기
          </a>
        </div>
      </section>

      <footer className={s.footer}>
        <Image src={logoStacked} alt="HYPE CHECK" width={220} height={106} unoptimized />
        <div className={`${s.small} ${s.mt32}`}>정식 출시 전이다. 지금은 사람이 직접 찾아서 보낸다.</div>
      </footer>
    </main>
  );
}
