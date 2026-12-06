import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SCENES } from "../scenesConfig";
import { Scene } from "../scenes/Scene";

/**
 * VideoComposition — renders the full 35–40s YouTube Short.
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
      const start = s.startSeconds * 30;
      const end = start + s.durationSeconds * 30;
      return frame >= start && frame < end;
    }) ?? SCENES[SCENES.length - 1];

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Scene sceneId={current.id} />
    </AbsoluteFill>
  );
};
