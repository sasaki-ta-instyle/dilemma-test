"use client";

import { useEffect } from "react";
import { timestampForFilename } from "../lib/formatResult";

type Props = {
  open: boolean;
  text: string;
  onClose: () => void;
  onToast: (msg: string) => void;
};

export function ResultModal({ open, text, onClose, onToast }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  async function copy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      onToast("コピーしました");
    } catch {
      onToast("コピーできませんでした");
    }
  }

  function download() {
    const stamp = timestampForFilename();
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dilemma-test_${stamp}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 100);
    onToast("ダウンロードしました");
  }

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="採点結果"
    >
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="modal-title">採点結果</div>
          <div className="modal-sub">下のテキストをコピー、または .txt ファイルとして保存できます。</div>
        </div>
        <div className="modal-body">
          <pre className="modal-pre">{text}</pre>
        </div>
        <div className="modal-actions">
          <button className="btn-primary" onClick={copy}>
            クリップボードにコピー
          </button>
          <button className="btn-ghost" onClick={download}>
            .txt でダウンロード
          </button>
          <button className="btn-ghost btn-close" onClick={onClose}>
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}
