import React from "react";
import { ChaiActor, type ChaiActorProps } from "../src/components/ChaiActor";

/**
 * HeroCharacter — the host entry point of every video: ARYAN.
 *
 * Every Remotion composition imports the main host from
 * `assets/HeroCharacter.tsx`; this file stays the single source of truth for
 * that import. The look itself is NOT locked here: it is resolved per video
 * from `src/castConfig.ts` (generated from --cast-aryan / --cast / --cast-file)
 * and defaults to the house design in `src/cast.ts`.
 */
export type HeroCharacterProps = ChaiActorProps;

export const HeroCharacter: React.FC<HeroCharacterProps> = (props) => (
  <ChaiActor {...props} />
);

export default HeroCharacter;
