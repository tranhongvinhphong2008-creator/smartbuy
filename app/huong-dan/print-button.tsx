"use client";

export default function PrintButton() {
  return (
    <button
      type="button"
      className="gd-print-btn"
      onClick={() => window.print()}
    >
      In hướng dẫn
    </button>
  );
}
