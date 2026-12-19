import React from "react";
import { useCurrentFrame } from "remotion";

/**
 * KineticCaption — word-by-word animated captions, English on screen.
 * The Hindi line is carried in the data for the voiceover but is never burned in.
 * Meera = white + pastel yellow/coral highlights; Aryan = white + mint-cyan highlights.
 * Positioned center-lower zone (avoids YouTube Shorts bottom UI + right icons).
 *
 * Robust implementation: per-word progress is computed with clamped math
 * (no risky interpolate() input ranges that could throw).
 */
interface BilingualCaptionProps {
  /** English line */
  textEn: string;
  /** Hindi line (kept for data compatibility; not shown in default mode) */
  textHi: string;
  /** Speaker for color coding */
  speaker: "ARYAN" | "MEERA";
  /** Global start frame of this scene's caption */
  startFrame: number;
  /** Duration in frames */
  duration: number;
  /** Key words to pop highlight */
  highlightWords?: string[];
  /**
   * Which subtitle line(s) to render. Defaults to English only — the video
   * audio may be Hindi while subtitles stay English, per project rule.
   */
  safe?: number[];
  timing?: Partial<Record<"en"|"hi",number[]>>;
  mode?: "en" | "hi" | "both";
  /** Style-preset typography (see src/style.ts); defaults to the house look. */
  font?: string;
  weight?: number;
  color?: string;
  highlightA?: string;
  highlightM?: string;
  textShadow?: string;
}

interface WordSpanProps {
  word: string;
  /** 0..1 progress of this word's reveal */
  progress: number;
  color: string;
  highlightColor: string;
  highlight: boolean;
  fontSize: number;
  fontWeight: number;
  shadow: string;
}

const WordSpan: React.FC<WordSpanProps> = ({
  word,
  progress,
  color,
  highlightColor,
  highlight,
  fontSize,
  fontWeight,
  shadow,
}) => {
  // PUNCHY pop: scale from 1.4 -> 1.0 as it reveals
  const scale = 0.6 + 0.4 * progress;
  const opacity = progress;
  const translateY = (1 - progress) * 30;

  return (
    <span
      style={{
        display: "inline-block",
        color: highlight ? highlightColor : color,
        fontWeight: highlight ? 900 : fontWeight,
        fontSize,
        lineHeight: 1.25,
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        textShadow: shadow,
        whiteSpace: "pre",
      }}
    >
      {word}
      {"\u00A0"}
    </span>
  );
};

export const KineticCaption: React.FC<BilingualCaptionProps> = ({
  textEn,
  textHi,
  speaker,
  startFrame,
  duration,
  highlightWords = [],
  safe = [17,6,6],
  timing,
  mode = "en",
  font = '"Arial", "Helvetica Neue", Helvetica, sans-serif',
  weight = 800,
  color = "#ffffff",
  highlightA = "#3dfff0",
  highlightM = "#ffd27a",
  textShadow = "0 3px 8px rgba(0,0,0,0.85), 0 0 18px rgba(0,0,0,0.55)",
}) => {
  const frame = useCurrentFrame();

  const baseColor = color;
  const highlightColor = speaker === "ARYAN" ? highlightA : highlightM;

  const enWords = textEn.split(" ").filter(Boolean);
  const hiWords = textHi.split(" ").filter(Boolean);

  // Reveal the whole line within ~62% of the scene so it is fully readable
  // before the cut; shrink the type for long hooks so it never overflows.
  const revealFrames = Math.max(6, Math.floor(duration * 0.62));
  const enPerFrame = Math.max(1, Math.floor(revealFrames / Math.max(enWords.length, 1)));
  const hiPerFrame = Math.max(1, Math.floor(revealFrames / Math.max(hiWords.length, 1)));
  const enFont = textEn.length > 78 ? 42 : textEn.length > 56 ? 48 : 56;

  const renderLine = (
    words: string[],
    wordsPerFrame: number,
    fontSize: number,
    fontWeight: number,
    lineTop: number
  ) => {
    return words.map((word, i) => {
      const wordStart = startFrame + (timing?.[lineTop === 0 ? "en" : "hi"]?.[i] ?? Math.floor(i * wordsPerFrame));
      const now = frame - wordStart;
      // progress: 0 before word start, ramp to 1 over 6 frames, then hold
      const p = Math.min(1, Math.max(0, now / 6));
      const isKey = highlightWords.some(
        (h) => h.length > 0 && word.toLowerCase().includes(h.toLowerCase())
      );
      return (
        <WordSpan
          key={`${lineTop}-${i}`}
          word={word}
          progress={p}
          color={baseColor}
          highlightColor={highlightColor}
          highlight={isKey}
          fontSize={fontSize}
          fontWeight={fontWeight}
          shadow={textShadow}
        />
      );
    });
  };

  // Only render during this scene's window
  if (frame < startFrame || frame >= startFrame + duration) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        bottom: `${safe[0]}%`,
        left: `${safe[1]}%`,
        right: `${safe[2]}%`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        zIndex: 100,
        pointerEvents: "none",
        fontFamily: font,
      }}
    >
      {/* English line (always shown) */}
      {mode !== "hi" && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 2,
          }}
        >
          {renderLine(enWords, enPerFrame, enFont, weight, 0)}
        </div>
      )}
      {/* Hindi line (opt-in only) */}
      {mode !== "en" && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 2,
          }}
        >
          {renderLine(hiWords, hiPerFrame, 42, 700, 1)}
        </div>
      )}
    </div>
  );
};
