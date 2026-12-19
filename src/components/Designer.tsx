"use client";

import { useEffect } from "react";
import type { PriceTable } from "@/lib/estimate";
import type { DesignerPreview } from "@/lib/designer/preview";
// plain JS engine ported from the approved mock
import { createDesigner } from "@/lib/designer/engine.js";

const ARROW = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/** Hero designer: server-rendered default state, then the ported mock engine makes it interactive. */
export function Designer({ prices, preview }: { prices: PriceTable; preview: DesignerPreview }) {
  useEffect(() => {
    const engine = createDesigner(prices, {});
    return () => engine.destroy();
  }, [prices]);

  return (
    <>
      <section className="hero" id="designer">
        <div className="wrap">
          <div className="hero-head g12">
            <div className="hh-copy">
              <p className="eyebrow">
                Build an outdoor kitchen · <span className="m-hide">free · no sign-up</span>
                <span className="d-hide">free</span>
              </p>
              <h1 className="display">
                Design your own
                <br />
                <i>outdoor kitchen</i>
              </h1>
              <p className="lede">Plan how it works, choose how it looks, and see what it could cost, all in one live design that updates as you go.</p>
            </div>
            <ul className="pillars3" aria-label="Function, design and cost">
              <li>
                <button type="button" data-jump="function">
                  <span className="pn">01</span>
                  <b>Function</b>
                  <small className="m-hide">Layout, cooking, prep, storage, seating</small>
                  <small className="d-hide">How it works</small>
                </button>
              </li>
              <li>
                <button type="button" data-jump="design">
                  <span className="pn">02</span>
                  <b>Design</b>
                  <small className="m-hide">Materials, finishes and countertops, live</small>
                  <small className="d-hide">How it looks</small>
                </button>
              </li>
              <li>
                <button type="button" data-jump="cost">
                  <span className="pn">03</span>
                  <b>Cost</b>
                  <small className="m-hide">A live range from dated, sourced prices</small>
                  <small className="d-hide">What it costs</small>
                </button>
              </li>
            </ul>
          </div>

          <div className="widget g12" id="widget">
            <div className="preview card-shell" id="preview">
              <div className="pv-top">
                <p className="pv-label">
                  <span className="dot" aria-hidden="true"></span>Live 2.5D preview
                </p>
                <p className="pv-sum" id="pvSum">
                  {preview.summary}
                </p>
              </div>
              <div className="stage" id="stage" dangerouslySetInnerHTML={{ __html: preview.stage }} />
              <div className="pv-legend" id="pvLegend" dangerouslySetInnerHTML={{ __html: preview.legend }} />
              <div className="blocks" id="blocks">
                <div className="blocks-head">
                  <p className="blocks-hint">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" />
                    </svg>
                    <span className="m-hide">Drag blocks to arrange your counter layout</span>
                    <span className="d-hide">Tap or drag blocks to arrange</span>
                  </p>
                  <p className="blocks-live" id="blocksLive" aria-live="polite"></p>
                </div>
                <div className="runs" id="runs" dangerouslySetInnerHTML={{ __html: preview.runs }} />
                <div className="blocks-tip" id="blocksTip" hidden={preview.tipHidden} dangerouslySetInnerHTML={{ __html: preview.tip }} />
              </div>
            </div>

            <div className="config card-shell" id="config">
              <div className="tabs" role="tablist" aria-label="Design steps" id="tabs" dangerouslySetInnerHTML={{ __html: preview.tabs }} />
              <div className="panel" id="panel" role="tabpanel" tabIndex={0} dangerouslySetInnerHTML={{ __html: preview.panel }} />
              <div className="cfg-foot">
                <button type="button" className="back" id="backBtn" disabled>
                  ← Back
                </button>
                <button type="button" className="next" id="nextBtn">
                  Next: Structure & finishes →
                </button>
              </div>
            </div>

            <div className="costbar card-shell" id="cost">
              <div className="cb-range">
                <p className="cb-k">
                  <span className="pn">03</span> Cost · live estimate
                </p>
                <p className="cb-val" id="cbVal">
                  {preview.cbVal}
                </p>
                <p className="cb-sub" id="cbSub">
                  {preview.cbSub}
                </p>
              </div>
              <div className="cb-lines" id="cbLines" dangerouslySetInnerHTML={{ __html: preview.cbLines }} />
              <div className="cb-acts">
                {/* Untouched default design: "Build Mine". The engine switches it to "Open my full design" once the visitor customizes. */}
                <a className="btn btn-clay" id="openCalc" href={preview.calcHref} data-cta="build" aria-label="Build Mine: open this design in the full cost calculator">
                  Build Mine {ARROW}
                </a>
                <button type="button" className="btn btn-ghost" id="copyLink">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
                    <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
                  </svg>
                  <span>Copy shareable link</span>
                </button>
              </div>
              <p className="cb-note" id="cbNote" dangerouslySetInnerHTML={{ __html: preview.cbNote }} />
            </div>
          </div>
        </div>
      </section>

      <section className="sec examples" id="examples">
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">Start from a design</p>
              <h2 className="h2">Example designs, ready to make your own.</h2>
            </div>
            <div className="r">
              <p className="muted small" style={{ maxWidth: 300 }}>
                Pick one to load it into the designer, then change anything.
              </p>
            </div>
          </div>
          <div className="ex-grid" id="exGrid" dangerouslySetInnerHTML={{ __html: preview.examples }} />
        </div>
      </section>
    </>
  );
}

/** Mobile docked live-estimate bar (hidden on desktop by CSS). */
export function DesignerDock({ preview }: { preview: DesignerPreview }) {
  return (
    <div className="dock" id="dock" aria-hidden="false">
      <div className="dock-l">
        <small>Live estimate</small>
        <b id="dockVal">{preview.dockVal}</b>
      </div>
      <a className="btn btn-ghost btn-sm" href="#config" id="dockEdit">
        Edit design
      </a>
      {/* Untouched default design: "Build Mine". Switches to "Open my full design" once customized. */}
      <button
        type="button"
        className="btn btn-clay btn-sm"
        id="dockCost"
        data-cta="build"
        aria-label="Build Mine: go to your live estimate"
      >
        Build Mine
      </button>
    </div>
  );
}
