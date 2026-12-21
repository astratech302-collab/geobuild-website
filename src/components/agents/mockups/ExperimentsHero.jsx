"use client";

import { useEffect, useRef, useState } from "react";
import { MockStage } from "./kit";
import { TopHead, Chip } from "./dash";

// The store, prompt and numbers are fictional.
const PROMPT = "Add a review bar at the top and make the button say “Add to bag”";

// Timeline: type the prompt, build Version B, press run, run the test, show the winner.
const TYPING = 0;
const BUILDING = 1;
const READY = 2;
const RUNNING = 3;
const WINNER = 4;
const HOLD = { [BUILDING]: 1100, [READY]: 1800, [RUNNING]: 2600, [WINNER]: 3600 };
const RATES = { a: 3.1, b: 3.6 };
const STATUS = ["Writing", "Building", "Version ready", "● Test running", "✓ Winner found"];

export default function ExperimentsHeroMock() {
  const [phase, setPhase] = useState(TYPING);
  const [chars, setChars] = useState(0);
  const [progress, setProgress] = useState(0); // 0..1 while the test runs
  const [inView, setInView] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Reduced motion: show the finished test, with no looping.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const raf = requestAnimationFrame(() => {
        setChars(PROMPT.length);
        setProgress(1);
        setPhase(WINNER);
      });
      return () => cancelAnimationFrame(raf);
    }
    if (!inView) return;
    let timer;
    let step = TYPING;
    let typed = 0;
    let ticks = 0;
    const next = () => {
      if (step === TYPING) {
        if (typed < PROMPT.length) {
          setChars(++typed);
          timer = setTimeout(next, 38);
          return;
        }
        step = BUILDING;
      } else if (step === RUNNING && ticks < 20) {
        setProgress(++ticks / 20);
        timer = setTimeout(next, HOLD[RUNNING] / 20);
        return;
      } else if (step === WINNER) {
        step = TYPING;
        typed = 0;
        ticks = 0;
        setChars(0);
        setProgress(0);
        setPhase(TYPING);
        timer = setTimeout(next, 600);
        return;
      } else {
        step += 1;
      }
      setPhase(step);
      timer = setTimeout(next, step === RUNNING ? 0 : HOLD[step]);
    };
    timer = setTimeout(next, 700);
    return () => clearTimeout(timer);
  }, [inView]);

  const changed = phase >= READY;
  const testing = phase >= RUNNING;
  const rate = (v) => `${(v * progress).toFixed(1)}%`;

  return (
    <div ref={rootRef}>
      <MockStage>
      <div className="dash-card ex-live" role="img" aria-label={`Example: the prompt "${PROMPT}" creates Version B, which then wins an A/B test against the original page.`}>
        <TopHead
          title="New experiment"
          meta="yourstore.com · Metro Slim"
          right={<Chip tone={phase >= RUNNING ? "green" : "neutral"}>{STATUS[phase]}</Chip>}
        />
        <div className="ex-split-view" aria-hidden>
          <div className="ex-side">
            <span className="dash-eyebrow">Your prompt</span>
            <div className={`ex-bar${phase === TYPING ? " is-typing" : ""}`}>
              {chars ? PROMPT.slice(0, chars) : <span className="ex-placeholder">Describe a change…</span>}
              {phase === TYPING && <span className="ex-caret" />}
            </div>
            <span className={`ex-action${phase === BUILDING || phase === READY ? " is-live" : ""}`}>
              {phase <= BUILDING ? (phase === BUILDING ? "Creating version…" : "Create version") : testing ? "A/B test launched" : "Run A/B test"}
            </span>
          </div>

          <div className="ex-pair">
            {[false, true].map((isB) => {
              const on = isB && changed;
              return (
                <div key={String(isB)} className={`ex-page${on ? " is-new" : ""}${isB && phase === WINNER ? " is-winner" : ""}`}>
                  <span className="ex-page-top">
                    {isB && phase === WINNER ? (
                      <Chip tone="green">B · Winner</Chip>
                    ) : (
                      <Chip tone={isB ? "orange" : "neutral"}>{isB ? "Version B" : "Original"}</Chip>
                    )}
                  </span>
                  <span className="ex-media">
                    <span className={`ex-review${on ? " is-in" : ""}`}>★★★★★ <small>4.8</small></span>
                    <span className="ex-photo" />
                  </span>
                  <span className="ex-line" style={{ width: "85%" }} />
                  <span className="ex-line" style={{ width: "58%" }} />
                  <span className="ex-btn">{on ? "Add to bag" : "Add to cart"}</span>
                  <span className={`ex-result${testing ? " is-in" : ""}`}>
                    <span className="ex-result-row"><span>50% traffic</span><b>{rate(isB ? RATES.b : RATES.a)}</b></span>
                    <span className="ex-track"><span style={{ width: `${((isB ? RATES.b : RATES.a) / 4) * 100 * progress}%` }} /></span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      </MockStage>
    </div>
  );
}
