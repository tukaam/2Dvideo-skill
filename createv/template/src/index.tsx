import React from "react";
import { Composition, registerRoot } from "remotion";
import { VideoComposition } from "./compositions/VideoComposition";

/**
 * RemotionRoot — registers the 1080x1920 / 30fps / 40s composition.
 * Render with:
 *   npx remotion render src/index.tsx MyComposition out/video.mp4
 */
export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MyComposition"
      component={VideoComposition}
      durationInFrames={1200}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};

registerRoot(RemotionRoot);
