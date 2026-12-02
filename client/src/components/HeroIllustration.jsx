export default function HeroIllustration() {
  return (
    <div style={{ position: 'relative', maxWidth: 520, margin: '0 auto' }}>
      <svg
        viewBox="0 0 540 430"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: '100%', height: 'auto', dropShadow: '0 20px 40px rgba(73,13,27,0.08)' }}
        role="img"
        aria-label="Illustration of two SkillBloom members exchanging knowledge"
      >
        {/* Background organic shapes */}
        <circle cx="270" cy="215" r="185" fill="#F5E9A6" fillOpacity="0.55" />
        <ellipse cx="270" cy="375" rx="210" ry="22" fill="#E8DDBB" />
        <circle cx="105" cy="98" r="28" fill="#C77B83" fillOpacity="0.22" />
        <circle cx="435" cy="112" r="22" fill="#6B1D2A" fillOpacity="0.12" />

        {/* Connection arc between two learners */}
        <path
          d="M150 140 C215 70, 325 70, 390 140"
          stroke="#6B1D2A"
          strokeWidth="2.5"
          strokeDasharray="6 6"
        />
        <path
          d="M165 275 C235 320, 305 320, 375 275"
          stroke="#C77B83"
          strokeWidth="2.5"
          strokeDasharray="6 6"
        />

        {/* Floating Exchange Pill at top */}
        <rect x="188" y="48" width="164" height="44" rx="22" fill="#490D1B" />
        <text x="270" y="75" textAnchor="middle" fill="#F5E9A6" fontSize="13" fontWeight="600">
          Python ↔ Design
        </text>

        {/* Left Person (Teaching Code / Python) */}
        <g>
          {/* Card backdrop */}
          <rect x="52" y="135" width="170" height="218" rx="24" fill="#FFFFFF" stroke="#E8DDBB" strokeWidth="2" />
          {/* Head */}
          <circle cx="137" cy="192" r="28" fill="#C77B83" />
          <path d="M109 188 C109 165, 165 165, 165 188" fill="#490D1B" />
          {/* Shoulders / Sweater */}
          <path d="M88 272 C88 234, 186 234, 186 272 Z" fill="#6B1D2A" />
          {/* Laptop */}
          <rect x="96" y="258" width="82" height="48" rx="8" fill="#F5E9A6" stroke="#490D1B" strokeWidth="2" />
          <circle cx="137" cy="282" r="5" fill="#6B1D2A" />
          {/* Skill Tag */}
          <rect x="74" y="316" width="126" height="24" rx="12" fill="#FFF8DC" stroke="#E8DDBB" />
          <text x="137" y="332" textAnchor="middle" fill="#490D1B" fontSize="11" fontWeight="700">
            Teaches Python
          </text>
        </g>

        {/* Center Exchange Emblem */}
        <g>
          <circle cx="270" cy="222" r="32" fill="#6B1D2A" />
          <circle cx="270" cy="222" r="24" fill="#F5E9A6" />
          <path
            d="M259 217 H278 L273 212 M281 227 H262 L267 232"
            stroke="#490D1B"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Right Person (Teaching UI/Graphic Design) */}
        <g>
          <rect x="318" y="135" width="170" height="218" rx="24" fill="#FFFFFF" stroke="#E8DDBB" strokeWidth="2" />
          {/* Head */}
          <circle cx="403" cy="192" r="28" fill="#E8DDBB" />
          <path d="M373 195 C373 160, 433 160, 433 195 C425 182, 381 182, 373 195 Z" fill="#6B1D2A" />
          {/* Shoulders / Top */}
          <path d="M354 272 C354 234, 452 234, 452 272 Z" fill="#C77B83" />
          {/* Sketchpad / Design Tablet */}
          <rect x="362" y="256" width="82" height="50" rx="8" fill="#490D1B" />
          <rect x="370" y="264" width="32" height="34" rx="4" fill="#F5E9A6" />
          <circle cx="422" cy="281" r="10" fill="#FFF8DC" />
          {/* Skill Tag */}
          <rect x="340" y="316" width="126" height="24" rx="12" fill="#FFF8DC" stroke="#E8DDBB" />
          <text x="403" y="332" textAnchor="middle" fill="#490D1B" fontSize="11" fontWeight="700">
            Teaches UI/UX
          </text>
        </g>

        {/* Bottom badge */}
        <rect x="196" y="352" width="148" height="34" rx="17" fill="#FFFFFF" stroke="#6B1D2A" strokeWidth="1.5" />
        <text x="270" y="373" textAnchor="middle" fill="#6B1D2A" fontSize="12" fontWeight="700">
          $0 • Mutual Growth
        </text>
      </svg>
    </div>
  );
}
