import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// 화면 문구에 쓰인 글자만 담은 작은 파일을 먼저 불러오고,
// 거기 없는 글자가 나올 때만 전체 파일을 받는다. (scripts/subset-fonts.py)
const pretendard = localFont({
  src: [
    { path: "../fonts/Pretendard-Medium.subset.woff2", weight: "500" },
    { path: "../fonts/Pretendard-Black.subset.woff2", weight: "900" },
  ],
  variable: "--font-pretendard",
  adjustFontFallback: false,
});
const pretendardFull = localFont({
  src: [
    { path: "../fonts/Pretendard-Medium.woff2", weight: "500" },
    { path: "../fonts/Pretendard-Black.woff2", weight: "900" },
  ],
  variable: "--font-pretendard-full",
  adjustFontFallback: false,
  preload: false,
});
// 영문과 숫자만 담겨 있어 한글과 문장부호는 Pretendard로 넘어간다.
const inter = localFont({
  src: "../fonts/Inter-Black.alnum.woff2",
  weight: "900",
  variable: "--font-inter",
  adjustFontFallback: false,
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.hypecheck.kr"),
  title: "HYPE CHECK",
  description: "맨날 보이는 그 제품, 진짜 쓸 만해?",
  openGraph: {
    title: "HYPE CHECK",
    description: "맨날 보이는 그 제품, 진짜 쓸 만해?",
    url: "https://www.hypecheck.kr",
    siteName: "HYPE CHECK",
    locale: "ko_KR",
    type: "website",
    images: ["/og-image.png"],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#11120C" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${pretendard.variable} ${pretendardFull.variable} ${inter.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
