import type { Metadata } from "next";
import { Suspense } from "react";
import { FinalVote } from "@/components/final-vote";
import { Heading, Stage } from "@/components/stage";
import s from "@/components/ui.module.css";
import { REQUEST_ID_PATTERN } from "@/lib/events";
import { getSupabase } from "@/lib/supabase";

export const metadata: Metadata = { robots: { index: false } };

type Props = { params: Promise<{ code: string }> };

function Notice({ title, body }: { title: string; body: string }) {
  return (
    <Stage step="notice">
      <Heading className={s.h1Big}>{title}</Heading>
      <p className={`${s.body} ${s.mt20}`}>{body}</p>
    </Stage>
  );
}

async function Result({ params }: Props) {
  const code = (await params).code.toUpperCase();
  const missing = <Notice title="없는 번호다." body="카톡으로 받은 링크를 다시 확인해줘." />;
  const failed = <Notice title="잠깐 막혔다." body="조금 뒤에 다시 열어줘." />;
  if (!REQUEST_ID_PATTERN.test(code)) return missing;

  const supabase = getSupabase();
  if (!supabase) return failed;
  const { data, error } = await supabase
    .from("requests")
    .select("status, product_name, finding, quoted_count, review_count, sources")
    .eq("id", code)
    .maybeSingle();
  if (error) {
    console.error("요청 조회 실패", error.code, error.message);
    return failed;
  }
  if (!data) return missing;
  if (data.status !== "delivered")
    return <Notice title="찾는 중이다." body="다 찾으면 카톡으로 답장할게." />;

  return (
    <FinalVote
      requestId={code}
      productName={data.product_name}
      finding={data.finding}
      quotedCount={data.quoted_count}
      reviewCount={data.review_count}
      sources={data.sources}
    />
  );
}

export default function Page({ params }: Props) {
  return (
    <main className={s.root}>
      <Suspense fallback={<Stage step="loading">{null}</Stage>}>
        <Result params={params} />
      </Suspense>
    </main>
  );
}
