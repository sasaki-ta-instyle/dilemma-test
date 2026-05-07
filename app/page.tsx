"use client";

import { useEffect, useMemo, useState } from "react";
import { QUESTIONS } from "./lib/questions";
import { buildResultDescription, buildResultText, type Choice } from "./lib/formatResult";
import { RailScene } from "./components/RailScene";
import { ResultModal } from "./components/ResultModal";

type Phase = "start" | "game" | "result";

export default function Page() {
  const [phase, setPhase] = useState<Phase>("start");
  const [cur, setCur] = useState(0);
  const [answers, setAnswers] = useState<(Choice | undefined)[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [memo, setMemo] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const q = QUESTIONS[cur];
  const selected = answers[cur] ?? null;
  const isLast = cur === QUESTIONS.length - 1;

  // Sync the memo textarea with the current question
  useEffect(() => {
    if (phase === "game") setMemo(notes[cur] ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, phase]);

  function startGame() {
    setCur(0);
    setAnswers([]);
    setNotes([]);
    setMemo("");
    setPhase("game");
  }

  function choose(c: Choice) {
    if (selected) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[cur] = c;
      return next;
    });
  }

  function nextQ() {
    setNotes((prev) => {
      const next = [...prev];
      next[cur] = memo;
      return next;
    });
    if (isLast) {
      setPhase("result");
      return;
    }
    setCur((c) => c + 1);
  }

  function restart() {
    startGame();
    setPhase("game");
  }

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 1800);
  }

  const cntA = answers.filter((c) => c === "a").length;
  const cntB = answers.filter((c) => c === "b").length;
  const desc = useMemo(() => buildResultDescription(answers), [answers]);
  const themeStats = useMemo(() => {
    const map: Record<string, { a: number; b: number; total: number }> = {};
    QUESTIONS.forEach((q, i) => {
      if (!map[q.theme]) map[q.theme] = { a: 0, b: 0, total: 0 };
      const c = answers[i];
      if (c === "a" || c === "b") map[q.theme][c]++;
      map[q.theme].total++;
    });
    return map;
  }, [answers]);

  const resultText = useMemo(
    () => (phase === "result" ? buildResultText(QUESTIONS, answers, notes) : ""),
    [phase, answers, notes],
  );

  return (
    <main className="app-shell">
      {phase === "start" && (
        <section className="start-screen">
          <span className="eyebrow start-eyebrow">INSTYLE GROUP / 採用テスト</span>
          <h1 className="start-title">
            ジレンマ30問
            <br />
            あなたはどちらに進む？
          </h1>
          <p className="start-sub">
            AかBか、2つの選択肢が現れます。
            <br />
            どちらも正解。でも、<mark>あなたの本音が出ます</mark>。
            <br />
            選んだ理由と実際のエピソードも書いてください。
          </p>
          <button className="btn-primary" onClick={startGame}>
            ゲームを始める
          </button>
        </section>
      )}

      {phase === "game" && q && (
        <section>
          <div className="top-bar">
            <span className="eyebrow">INSTYLE / dilemma test</span>
            <span className="q-counter">
              <strong>{cur + 1}</strong> / {QUESTIONS.length}
            </span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${Math.round((cur / QUESTIONS.length) * 100)}%` }}
            />
          </div>

          <div className="theme-badge">{q.theme}</div>

          <div className="q-card">
            <RailScene questionId={cur} selected={selected} />
            <div className="q-body">
              <div className="q-text">{q.q}</div>
              <div className="choices">
                <button
                  className={
                    "choice choice-a" +
                    (selected === "a" ? " sel-a" : "") +
                    (selected === "b" ? " dim" : "")
                  }
                  onClick={() => choose("a")}
                  disabled={!!selected}
                >
                  <span className="choice-label choice-label-a">A</span>
                  <span className="choice-text">{q.a}</span>
                </button>
                <button
                  className={
                    "choice choice-b" +
                    (selected === "b" ? " sel-b" : "") +
                    (selected === "a" ? " dim" : "")
                  }
                  onClick={() => choose("b")}
                  disabled={!!selected}
                >
                  <span className="choice-label choice-label-b">B</span>
                  <span className="choice-text">{q.b}</span>
                </button>
              </div>

              {selected && (
                <>
                  <div className={`feedback feedback-${selected}`}>
                    <div className="feedback-head">
                      {selected === "a" ? "A を選んだあなたへ" : "B を選んだあなたへ"}
                    </div>
                    <div className="feedback-text">{selected === "a" ? q.fa : q.fb}</div>
                  </div>
                  <div className="memo-wrap">
                    <div className="memo-label">Episode (optional)</div>
                    <textarea
                      value={memo}
                      onChange={(e) => setMemo(e.target.value)}
                      placeholder="いつ・どこで・何が起きたか・自分はどう動いたか..."
                    />
                  </div>
                  <button className="btn-primary btn-next" onClick={nextQ}>
                    {isLast ? "結果を見る" : "次のジレンマへ →"}
                  </button>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {phase === "result" && (
        <section className="result-screen">
          <div className="result-hero">
            <span className="eyebrow result-eyebrow">Result</span>
            <div className="result-big">
              <span className="big-a">{cntA}A</span>
              <span className="big-sep">/</span>
              <span className="big-b">{cntB}B</span>
            </div>
            <p className="result-desc">{desc}</p>
          </div>

          <div className="result-section">
            <span className="eyebrow result-section-title">Theme breakdown</span>
            <div>
              {Object.entries(themeStats).map(([th, cnt]) => {
                const pct = cnt.total > 0 ? Math.round((cnt.a / cnt.total) * 100) : 0;
                return (
                  <div className="theme-row" key={th}>
                    <span className="theme-name">{th}</span>
                    <div className="theme-bar-wrap">
                      <div className="theme-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="theme-votes">A:{cnt.a} B:{cnt.b}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="result-cta-stack">
            <button className="btn-primary" onClick={() => setModalOpen(true)}>
              採点結果を表示
            </button>
            <button className="btn-ghost" onClick={restart}>
              最初からやり直す
            </button>
          </div>
        </section>
      )}

      <ResultModal
        open={modalOpen}
        text={resultText}
        onClose={() => setModalOpen(false)}
        onToast={showToast}
      />

      {toast && <div className="toast show">{toast}</div>}
    </main>
  );
}
