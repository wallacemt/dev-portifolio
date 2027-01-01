"use client";
import { CheckIcon } from "@phosphor-icons/react";
import { useEffect, useRef } from "react";
import type { ContactTexts } from "@/services/contact-texts";
import { salvadorHour } from "../Hero/scene-time";
import { DayNight } from "../Living/DayNight";
import "./send-off.css";

export interface Receipt {
  name: string;
  /** Vazio quando a API não vai mandar o e-mail de confirmação. */
  email: string;
  at: Date;
}

/** A carta de quem escreveu vira um barquinho de papel e segue para o sol. A confirmação já está na tela desde o começo. */
export function SendOff({ texts, receipt: { name, email, at }, locale, onAgain }: { texts: ContactTexts; receipt: Receipt; locale: string; onAgain: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const first = name.trim().split(/\s+/)[0];
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short" }).format(at);

  useEffect(() => {
    // O formulário era mais alto: sem isto, a confirmação pode nascer fora da tela.
    root.current?.scrollIntoView({ block: "center" });
    title.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div ref={root} className="lead send-off">
      <div className="send-off-view" aria-hidden="true">
        <div className="send-off-shore">
          <DayNight hour={salvadorHour()} place="shore" />
          <div className="send-off-boat">
            <span className="send-off-ripple" />
            <div className="send-off-sway">
              <div className="send-off-paper"><span className="send-off-letter rr-mask">{first}</span></div>
            </div>
          </div>
        </div>
      </div>
      <div className="send-off-words">
        <h2 ref={title} tabIndex={-1} className="font-principal">{texts.sentTitle}</h2>
        {/* O gravador substitui estes dados por asteriscos. */}
        <p className="rr-mask">{texts.sentText.replace("{name}", () => first)}</p>
        <ul className="send-off-facts">
          <li><CheckIcon aria-hidden="true" weight="bold" /> {texts.sentAt.replace("{date}", () => date)}</li>
          {email && <li><CheckIcon aria-hidden="true" weight="bold" /> <span className="rr-mask">{texts.sentMail.replace("{email}", () => email)}</span></li>}
        </ul>
        <button type="button" className="btn btn-quiet" onClick={onAgain}>{texts.again}</button>
      </div>
    </div>
  );
}
