export function SilkBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#07262B]">
      <img
        src="/assets/silk-bg.png"
        alt=""
        draggable={false}
        className="h-full w-full scale-[1.18] object-cover object-[20%_20%]"
      />
      {/* Subtle dark-teal vignette keeping white & gold typography razor-sharp while silk folds stay visible */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#07262B]/70 via-[#0B333A]/35 to-[#07262B]/45" />
      <div className="silk-noise absolute inset-0" />
    </div>
  );
}
