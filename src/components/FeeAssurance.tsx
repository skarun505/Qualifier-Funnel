export function FeeAssurance({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <p
        className="mt-4 border-l-2 pl-3.5 py-0.5 text-xs sm:text-sm text-ink/80 leading-relaxed"
        style={{ borderColor: "var(--pass)" }}
      >
        <span className="font-semibold text-ink">Pay only after selection:</span>{" "}
        You pay the training fee only after clearing the interview and receiving
        your offer letter.
      </p>
    );
  }

  return (
    <div
      className="border-l-2 pl-4 py-1 text-sm sm:text-base text-ink/85 leading-relaxed"
      style={{ borderColor: "var(--pass)" }}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-pass mb-1">
        When you pay
      </p>
      <p>
        You pay the fee only after you complete the interview and are selected.
        This fee is for training, and you will receive your offer letter before
        paying—so your spend has real value.
      </p>
    </div>
  );
}
