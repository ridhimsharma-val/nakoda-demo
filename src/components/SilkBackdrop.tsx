export function SilkBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="silk-backdrop absolute inset-0" />
      <div className="silk-noise absolute inset-0" />
      {/* Very soft edge vignette keeping central satin folds luminous */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 92% 86% at 50% 45%, transparent 58%, rgba(8, 36, 40, 0.22) 100%)',
        }}
      />
    </div>
  );
}
