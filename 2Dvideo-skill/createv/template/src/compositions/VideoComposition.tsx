import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FPS, SCENES } from "../scenesConfig";
import { Scene } from "../scenes/Scene";

/**
 * VideoComposition — renders the full vertical cut (60 s by default).
 *
 * A single composition with one global frame counter. On each frame we pick
 * the micro-scene whose [start, end) window contains the current frame and
 * render it. Each scene internally knows its own start/end, so character
 * expressions, captions and decorations animate in sync.
 */
export const VideoComposition: React.FC = () => {
  const frame = useCurrentFrame();

  const current =
    SCENES.find((s) => {
      const start = Math.round(s.startSeconds * FPS);
      const end = Math.round((s.startSeconds+s.durationSeconds)*FPS);
      return frame >= start && frame < end;
    }) ?? SCENES[SCENES.length - 1];

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Scene sceneId={current.id} />
    </AbsoluteFill>
  );
};
