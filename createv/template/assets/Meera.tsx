import React from "react";
import { Meera as MeeraBase, type MeeraProps } from "../src/components/Meera";

/**
 * Meera — the co-host entry point used next to HeroCharacter (Aryan).
 *
 * Motion lives in one component so she stays consistent across genres,
 * palettes and backdrops. Her look is resolved per video from
 * `src/castConfig.ts` (generated from --cast-meera / --cast / --cast-file)
 * and defaults to the house design in `src/cast.ts`.
 */
export type { MeeraProps };

export const Meera: React.FC<MeeraProps> = (props) => <MeeraBase {...props} />;

export default Meera;
