export default function SkillBloomLogo({ light = false, size = 34 }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="12"
          fill={light ? '#F5E9A6' : '#6B1D2A'}
        />
        <path
          d="M20 9C16 14 14 19 20 28C26 19 24 14 20 9Z"
          fill={light ? '#6B1D2A' : '#F5E9A6'}
        />
        <path
          d="M11 17C14 16 17.5 18.5 19.5 27C14.5 26 11.5 22 11 17Z"
          fill={light ? '#C77B83' : '#FFF8DC'}
          fillOpacity="0.9"
        />
        <path
          d="M29 17C26 16 22.5 18.5 20.5 27C25.5 26 28.5 22 29 17Z"
          fill={light ? '#C77B83' : '#FFF8DC'}
          fillOpacity="0.9"
        />
        <circle cx="20" cy="30.5" r="2" fill={light ? '#490D1B' : '#C77B83'} />
      </svg>
      <span
        style={{
          fontFamily: 'var(--font-serif)',
          fontWeight: 700,
          fontSize: '1.55rem',
          color: light ? '#F5E9A6' : '#490D1B',
          letterSpacing: '-0.02em',
        }}
      >
        SkillBloom
      </span>
    </span>
  );
}
