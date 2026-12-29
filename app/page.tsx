import Link from "next/link";
export const dynamic = "force-static";
export default function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <small>Campus equipment library</small>
          <h1>
            Borrow gear for
            <br />
            your next lab.
          </h1>
          <p>
            Find equipment across campus, check available units and track your
            loan requests.
          </p>
          <Link className="btn" href="/resources">
            Browse equipment →
          </Link>
          <Link className="ml-5" href="/dashboard">
            My loans
          </Link>
        </div>
        <svg
          viewBox="0 0 400 320"
          role="img"
          aria-label="Oscilloscope displaying a waveform"
        >
          <g transform="rotate(-6 200 160)">
            <rect
              x="32"
              y="65"
              width="335"
              height="210"
              rx="22"
              fill="#103f38"
            />
            <rect
              x="32"
              y="54"
              width="335"
              height="206"
              rx="22"
              fill="#fffdf2"
              stroke="#103f38"
              strokeWidth="4"
            />
            <rect
              x="53"
              y="80"
              width="205"
              height="150"
              rx="10"
              fill="#103f38"
            />
            {Array.from({ length: 7 }, (_, i) => (
              <path
                key={i}
                d={
                  "M60 " +
                  (95 + 20 * i) +
                  " h190 M" +
                  (80 + i * 25) +
                  " 85 v140"
                }
                stroke="#31655c"
              />
            ))}
            <path
              d="M59 157 Q83 54 107 157 T155 157 T203 157 T251 157"
              stroke="#cefa71"
              strokeWidth="5"
              fill="none"
            />
            {[110, 181].map((y) => (
              <g key={y}>
                <circle
                  cx="312"
                  cy={y}
                  r="26"
                  fill="#c9decf"
                  stroke="#103f38"
                  strokeWidth="4"
                />
                <path
                  d={"M312 " + y + " l12 -15"}
                  stroke="#103f38"
                  strokeWidth="5"
                />
              </g>
            ))}
            <circle cx="312" cy="231" r="8" fill="#f38a55" />
          </g>
        </svg>
      </section>
      <div className="grid sm:grid-cols-3 gap-7 mt-10">
        {[
          "Search by equipment or lab",
          "Choose how many units you need",
          "Track approval in My loans",
        ].map((t, i) => (
          <div key={t} className="step">
            <small>0{i + 1}</small>
            <h2>{t}</h2>
          </div>
        ))}
      </div>
    </>
  );
}
