import React from "react";
import { Composition, registerRoot } from "remotion";
import { VideoComposition } from "./compositions/VideoComposition";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./scenesConfig";

/**
 * RemotionRoot — registers the vertical composition. Duration, size and frame
 * rate come from the generated scenesConfig, so a 60 s cut and a 90 s cut are
 * both driven by the same code.
 *
 * Render with:
 *   npx remotion render src/index.tsx MyComposition out/video.mp4
 */
export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MyComposition"
      component={VideoComposition}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};

registerRoot(RemotionRoot);
