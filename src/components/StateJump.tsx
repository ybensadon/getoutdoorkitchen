"use client";

/** Anchors on the state headings already in the city directory. No new URLs. */
export function StateJump({ states }: { states: { state: string; stateName: string; count: number }[] }) {
  if (!states.length) return null;
  return (
    <nav className="soon-list" aria-label="States" style={{ marginTop: 28 }}>
      {states.map((s) => (
        <a
          key={s.state}
          href={"#state-" + s.state.toLowerCase()}
          onClick={() => {
            const d = document.getElementById("all-cities") as HTMLDetailsElement | null;
            if (d) d.open = true;
          }}
        >
          {s.stateName} ({s.count})
        </a>
      ))}
    </nav>
  );
}
