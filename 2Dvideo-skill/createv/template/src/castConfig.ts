// Default cast configuration (house looks).
// /createv overwrites this file per project from --cast-aryan / --cast-meera /
// --cast / --cast-file, or from content/cast.json. See src/cast.ts for fields.
import type { CastConfig } from "./cast";
import { DEFAULT_CAST } from "./cast";

export const CAST: CastConfig = DEFAULT_CAST;
