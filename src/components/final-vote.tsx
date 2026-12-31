"use client";

import Link from "next/link";
import { useState } from "react";
import { track } from "@/lib/track";
import { Heading, Stage } from "./stage";
import s from "./ui.module.css";

type Vote = "buy" | "pass" | "unsure";

const END: Record<Vote, [string, string]> = {
  buy: ["알고 산다.", "정했으면 된 거다. 답 고맙다."],
  pass: ["알고 만다.", "정했으면 된 거다. 답 고맙다."],
  unsure: ["아직이구나.", "단점 하나로는 모자랐다는 뜻으로 적어둘게. 답 고맙다."],
};

export function FinalVote({
  requestId,
  productName,
  finding,
  quotedCount,
  reviewCount,
  sources,
}: {
  requestId: string;
  productName: string;
  finding: string;
  quotedCount: number | null;
  reviewCount: number;
  sources: string;
}) {
  const [vote, setVote] = useState<Vote | null>(null);

  function choose(value: Vote) {
    track("final_vote", { value, requestId });
    setVote(value);
  }

  return (
    <Stage step={vote ? "end" : "still"}>
      {vote ? (
        <>
          <Heading className={s.h1Big}>{END[vote][0]}</Heading>
          <p className={`${s.body} ${s.mt20}`}>{END[vote][1]}</p>
          <div className={s.linkRow}>
            <Link href="/" className={s.link}>
              다른 것도 물어보기
            </Link>
          </div>
        </>
      ) : (
        <>
          <div className={`${s.body} ${s.mt16}`}>네가 물어본 {productName}</div>
          <div className={s.finding}>
            <div className={`${s.black} ${s.findingText}`}>{finding}</div>
            {quotedCount ? (
              <div className={`${s.small} ${s.mt16}`}>써본 사람 {quotedCount}명의 말</div>
            ) : null}
            <div className={`${s.small} ${s.source} ${quotedCount ? "" : s.mt16}`}>
              참고한 후기 {reviewCount}개, 출처 {sources}
            </div>
          </div>
          <Heading className={s.h1Still}>그래도 살?</Heading>
          <div className={s.votes}>
            <button type="button" className={`${s.vote} ${s.lime}`} onClick={() => choose("buy")}>
              살
            </button>
            <button type="button" className={`${s.vote} ${s.white}`} onClick={() => choose("pass")}>
              말
            </button>
          </div>
          <div className={s.linkRow}>
            <button type="button" className={s.link} onClick={() => choose("unsure")}>
              아직 모르겠다
            </button>
          </div>
        </>
      )}
    </Stage>
  );
}
