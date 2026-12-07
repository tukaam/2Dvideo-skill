import React from "react";
import { Meera as MeeraBase, type MeeraProps } from "../src/components/Meera";

/**
 * Meera — the second locked cast member, used in every video next to
 * HeroCharacter (Aryan). Design + motion live in one component so she stays
 * identical across genres, palettes and backdrops.
 */
export type { MeeraProps };

export const Meera: React.FC<MeeraProps> = (props) => <MeeraBase {...props} />;

export default Meera;
