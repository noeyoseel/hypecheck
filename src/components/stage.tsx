"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import logoWide from "@/images/logo-wide.svg";
import s from "./ui.module.css";

// 단계가 바뀌면 새 화면의 맨 위를 보여주고 제목으로 초점을 옮긴다.
export function Stage({ step, children }: { step: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const shown = useRef(step);

  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    const section = ref.current;
    if (!section) return;
    if (section.getBoundingClientRect().top < 0) section.scrollIntoView();
    section.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [step]);

  return (
    <section id="vote" ref={ref} className={s.stage}>
      <div className={s.logo}>
        <Image src={logoWide} alt="HYPE CHECK" width={188} height={26} unoptimized loading="eager" />
      </div>
      <div className={s.inner}>{children}</div>
    </section>
  );
}

export function Heading({ className, children }: { className: string; children: ReactNode }) {
  return (
    <h1 tabIndex={-1} className={`${s.black} ${className}`}>
      {children}
    </h1>
  );
}
