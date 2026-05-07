import type { Question } from "./questions";

export type Choice = "a" | "b";

export function buildResultText(
  questions: Question[],
  answers: (Choice | undefined)[],
  notes: string[],
): string {
  const cntA = answers.filter((c) => c === "a").length;
  const cntB = answers.filter((c) => c === "b").length;

  const themeMap: Record<string, { a: number; b: number }> = {};
  questions.forEach((q, i) => {
    if (!themeMap[q.theme]) themeMap[q.theme] = { a: 0, b: 0 };
    const c = answers[i];
    if (c === "a" || c === "b") themeMap[q.theme][c]++;
  });

  const themeLines = Object.entries(themeMap)
    .map(([th, cnt]) => `・${th}：A×${cnt.a} B×${cnt.b}`)
    .join("\n");

  const memoLines = notes
    .map((n, i) => (n ? `Q${i + 1}(${questions[i].theme})：${n}` : ""))
    .filter(Boolean)
    .join("\n");

  return `採用テスト（ジレンマ30問）の結果\n\n【選択結果】全30問 A:${cntA}回 / B:${cntB}回\n\n【テーマ別内訳】\n${themeLines}${memoLines ? "\n\n【記述メモ】\n" + memoLines : ""}`;
}

export function buildResultDescription(answers: (Choice | undefined)[]): string {
  const cntA = answers.filter((c) => c === "a").length;
  const cntB = answers.filter((c) => c === "b").length;
  if (cntA >= 22) return "行動先行・自責・チーム志向の傾向が強く出ています。自由な環境で自律的に機能するタイプです。";
  if (cntB >= 22) return "慎重・合理的判断・自己基準を大切にする傾向が強く出ています。丁寧で誠実なスタイルです。";
  return "AとBのバランスが取れた判断傾向です。状況に応じて柔軟に動けるタイプです。";
}

export function timestampForFilename(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
}
