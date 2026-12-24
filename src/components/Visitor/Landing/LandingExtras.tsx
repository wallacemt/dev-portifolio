import { Suspense } from "react";
import { LANDING_PANELS, type LandingSectionProps } from "./landing-sections";
import { Panel, StageScroll } from "./stage";

/** Cada seção carrega sozinha: uma lenta ou com erro não segura as outras. */
export function LandingExtras(props: LandingSectionProps) {
  return (
    <>
      <StageScroll />
      {LANDING_PANELS.map(({ id, anchor, bleed, cue, Backdrop, sections }) => (
        <Panel key={id} id={anchor} bleed={bleed} cue={cue}>
          {Backdrop && <Backdrop />}
          {sections.map(({ id: section, Component, Skeleton }) => (
            <Suspense key={section} fallback={Skeleton ? <Skeleton /> : null}>
              <Component {...props} />
            </Suspense>
          ))}
        </Panel>
      ))}
    </>
  );
}
