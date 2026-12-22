// A parent and child practising at the kitchen table. The parts with a
// "scene-…" class move; the movements are in globals.css.
export function DeskScene({ label }) {
  return (
    <svg viewBox="0 0 600 470" role="img" aria-label={label} className="desk-scene w-full" xmlns="http://www.w3.org/2000/svg">
      <path d="M58 285C5 169 116 45 260 62c119-77 289 3 287 122 83 160-97 230-241 207C178 435 60 401 58 285Z" fill="var(--scene-ground)" />
      <path d="M72 79v-17m-8 9h17M520 124v-18m-9 9h18M490 346v-18m-9 9h18" stroke="var(--scene-amber)" strokeWidth="3" strokeLinecap="round" />
      <path className="scene-star" d="m475 61 5 9 10 2-8 7 1 11-9-5-9 4 2-10-7-8 11-1Z" fill="var(--scene-amber)" />
      <circle cx="101" cy="212" r="5" fill="var(--scene-blue)" />
      <circle cx="539" cy="239" r="4" fill="var(--scene-orange)" />

      {/* Paper on the wall */}
      <g transform="rotate(-8 175 125)">
        <rect x="114" y="77" width="102" height="114" rx="6" fill="var(--card)" stroke="var(--border)" />
        <path d="M133 102h64M133 117h49M133 132h57M133 147h34" stroke="var(--border)" strokeWidth="4" strokeLinecap="round" />
        <path className="scene-check" pathLength="1" d="m141 158 6 6 13-13" fill="none" stroke="var(--scene-blue)" strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* Parent */}
      <path d="M365 245c-8-61-4-120 17-133 34-19 73 7 71 44l-5 93" fill="var(--ink)" />
      <path d="M322 329c-11-72 10-113 47-120 36-8 71 17 82 46l15 74" fill="var(--scene-blue)" />
      <path d="M370 199v27q20 22 35-2v-28" fill="var(--scene-skin)" />
      <ellipse cx="390" cy="166" rx="37" ry="44" fill="var(--scene-skin)" />
      <path d="M352 155c-1-43 29-54 54-37 4 20 14 31 34 36l-5-31c-41-51-86-6-83 32Z" fill="var(--ink)" />
      <path className="scene-eyes" d="M376 164v5m29-5v5" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
      <path d="M383 182q10 8 19-2" fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" />

      {/* Child */}
      <path d="M199 330c-7-61 6-102 46-105 43-1 72 41 74 105" fill="var(--scene-orange)" />
      <path d="M230 213v24q15 17 30-1v-23" fill="var(--scene-skin)" />
      <ellipse cx="241" cy="185" rx="32" ry="37" fill="var(--scene-skin)" />
      <path d="M210 181c-12-31 8-57 41-47 29-1 32 27 26 45-12-7-15-18-18-27-11 12-31 15-47 15Z" fill="var(--scene-hair)" />
      <path className="scene-eyes scene-eyes-late" d="M228 183v4m24-4v4" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
      <path d="M233 200q8 6 15-2" fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" />

      {/* Arms and table */}
      <path d="m220 251-35 62 78 15m15-75 35 48 45-4" fill="none" stroke="var(--scene-skin)" strokeWidth="20" strokeLinecap="round" />
      <path d="m355 245-38 51-44 13m154-63 15 62-62 18" fill="none" stroke="var(--scene-skin)" strokeWidth="22" strokeLinecap="round" />
      <rect x="99" y="326" width="415" height="18" rx="8" fill="var(--scene-wood)" />
      <path d="m128 344-12 65m368-65 12 65" stroke="var(--scene-wood)" strokeWidth="13" strokeLinecap="round" />

      {/* The test and the pencil that writes on it */}
      <path d="m224 301 91 5 26 21-111-2Z" fill="var(--card)" stroke="var(--border)" />
      <path d="m246 311 48 3m-40 6 42 1" stroke="var(--border)" strokeWidth="2" />
      <path className="scene-writing" pathLength="1" d="m263 312 5-2 4 3 5-2 5 3 5-1" fill="none" stroke="var(--ink)" strokeWidth="1.7" />
      <g className="scene-pencil">
        <path d="m276 278 23 29" stroke="var(--scene-amber)" strokeWidth="7" />
        <path d="m299 307 5 7-8-3Z" fill="var(--ink)" />
      </g>
      <path d="m362 305 54-7 26 20-61 8Z" fill="var(--card)" stroke="var(--border)" />
      <path d="m381 307 27-4m-20 10 27-4" stroke="var(--border)" strokeWidth="2" />

      {/* Books, lamp and pencil pot */}
      <rect x="117" y="303" width="73" height="12" rx="3" fill="var(--ink)" />
      <rect x="120" y="315" width="70" height="10" rx="2" fill="var(--scene-amber)" />
      <path d="M128 309h52" stroke="var(--card)" strokeWidth="3" />
      <path d="M128 305h49l5 8h-54Z" fill="var(--card)" />
      <path d="M466 324v-97l-31-33" fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
      <path d="m409 215 11-34 28 13-14 26Z" fill="var(--scene-amber)" />
      <ellipse cx="466" cy="323" rx="20" ry="4" fill="var(--ink)" />
      <rect x="89" y="273" width="24" height="50" rx="4" fill="var(--scene-blue)" />
      <path d="m96 277-4-27m10 27 5-31" stroke="var(--scene-amber)" strokeWidth="5" strokeLinecap="round" />
      <path d="M70 408h457" stroke="var(--border)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
