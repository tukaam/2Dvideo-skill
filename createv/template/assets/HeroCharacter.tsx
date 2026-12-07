import React from "react";
import { ChaiActor, type ChaiActorProps } from "../src/components/ChaiActor";

/**
 * HeroCharacter — the locked host of every video: ARYAN.
 *
 * Project rule: every Remotion composition imports the main host from
 * `assets/HeroCharacter.tsx`. This file is the single source of truth for
 * that import; the actual locked design + motion lives in one component so
 * the character is identical in every genre, palette and backdrop.
 */
export type HeroCharacterProps = ChaiActorProps;

export const HeroCharacter: React.FC<HeroCharacterProps> = (props) => (
  <ChaiActor {...props} />
);

export default HeroCharacter;
