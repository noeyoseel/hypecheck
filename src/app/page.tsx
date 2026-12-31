import { Landing } from "@/components/landing";

export default function Home() {
  return (
    <Landing
      kakaoUrl={process.env.KAKAO_CHANNEL_URL || null}
      operationNotice={process.env.OPERATION_NOTICE || null}
    />
  );
}
