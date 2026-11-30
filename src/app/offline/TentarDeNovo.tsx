"use client";

export default function TentarDeNovo() {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="inline-flex h-14 items-center justify-center rounded-control border border-brand/30 bg-white px-7 text-base font-semibold text-brand hover:bg-brand-soft"
    >
      Tentar de novo
    </button>
  );
}
