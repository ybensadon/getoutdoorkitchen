"use client";

export function PrintButton({ label, className }: { label: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.print()} aria-label={label === "Print guide" ? "Print this guide" : undefined}>
      {label}
    </button>
  );
}
