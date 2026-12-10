/** "The hearth arch": an oven mouth / garden gateway with a clay flame carrying a rosemary vein. */
export function LogoMark({ flame = "#A9482B", vein = "#3E5A44", line = "currentColor" }: { flame?: string; vein?: string; line?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M7 33V18a13 13 0 0 1 26 0v15" fill="none" stroke={line} strokeWidth={2.6} strokeLinecap="round" />
      <path d="M3.5 33h33" stroke={line} strokeWidth={2.6} strokeLinecap="round" />
      <g className="flame">
        <path d="M20 30c-4 0-6.3-2.4-6.3-5.6 0-3.4 2.6-5 3.6-8.4 1.2 1.3 1.6 2.7 1.6 3.9 1.1-1.5 1.8-3.9 1.4-6.6 4.2 2.1 6 6.2 6 10.6 0 3.6-2.4 6.1-6.3 6.1z" fill={flame} />
        <path d="M20 29.2c0-3.6 1.2-5.9 3.2-7.6" fill="none" stroke={vein} strokeWidth={1.6} strokeLinecap="round" />
        <path d="M21.2 25.8l1.8-.4M20.5 27.6l1.6-.2" stroke={vein} strokeWidth={1.2} strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="wm">
      Get Outdoor <i>Kitchen</i>
    </span>
  );
}
