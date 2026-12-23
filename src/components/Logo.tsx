type Variant = "light" | "dark";

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 130 130"
      role="img"
      aria-label="Thrift Drop"
    >
      <defs>
        <clipPath id="mark-clip">
          <circle cx="65" cy="65" r="58" />
        </clipPath>
      </defs>
      <circle cx="65" cy="65" r="58" fill="#C6F432" />
      <g clipPath="url(#mark-clip)" fill="#F2EFE6">
        <rect x="0" y="70" width="130" height="4" />
        <rect x="0" y="83" width="130" height="6" />
        <rect x="0" y="97" width="130" height="8" />
        <rect x="0" y="112" width="130" height="10" />
      </g>
      <circle cx="65" cy="65" r="58" fill="none" stroke="#111" strokeWidth="6" />
    </svg>
  );
}

const SPARKLE =
  "M0,-15 Q0,0 15,0 Q0,0 0,15 Q0,0 -15,0 Q0,0 0,-15Z";

export function LogoFull({
  variant = "light",
  className = "",
}: {
  variant?: Variant;
  className?: string;
}) {
  const dark = variant === "dark";
  const stripe = dark ? "#111" : "#F2EFE6";
  const spark = dark ? "#C6F432" : "#111";
  const clipId = dark ? "full-clip-dark" : "full-clip-light";

  return (
    <svg
      viewBox="0 0 360 190"
      className={className}
      role="img"
      aria-label="Thrift Drop, okrika but make it clean"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="180" cy="78" r="62" />
        </clipPath>
      </defs>

      <circle cx="180" cy="78" r="62" fill="#C6F432" />
      <g clipPath={`url(#${clipId})`} fill={stripe}>
        <rect x="110" y="86" width="140" height="3" />
        <rect x="110" y="98" width="140" height="5" />
        <rect x="110" y="111" width="140" height="7" />
        <rect x="110" y="125" width="140" height="9" />
      </g>
      {!dark && (
        <circle
          cx="180"
          cy="78"
          r="62"
          fill="none"
          stroke="#111"
          strokeWidth="4"
        />
      )}

      <g fill={spark}>
        <path transform="translate(62,44)" d={SPARKLE} />
        <path transform="translate(306,62) scale(0.7)" d={SPARKLE} />
        <path transform="translate(300,22) scale(0.5)" d={SPARKLE} />
      </g>

      {!dark && (
        <text
          x="184"
          y="136"
          textAnchor="middle"
          fontFamily="Impact, 'Arial Black', sans-serif"
          fontSize="58"
          fill="#111"
          letterSpacing="2"
        >
          THRIFT DROP
        </text>
      )}
      <text
        x="180"
        y="132"
        textAnchor="middle"
        fontFamily="Impact, 'Arial Black', sans-serif"
        fontSize="58"
        fill="#fff"
        stroke="#111"
        strokeWidth="3"
        paintOrder="stroke"
        letterSpacing="2"
      >
        THRIFT DROP
      </text>
      <text
        x="180"
        y="170"
        textAnchor="middle"
        fontFamily="'Segoe UI', Arial, sans-serif"
        fontSize="12"
        fontWeight="700"
        fill={dark ? "#C6F432" : "#111"}
        letterSpacing="4"
      >
        OKRIKA, BUT MAKE IT CLEAN
      </text>
    </svg>
  );
}