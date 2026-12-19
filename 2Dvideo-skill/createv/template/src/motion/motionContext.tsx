import React from "react";
import { useCurrentFrame } from "remotion";
import { onRate, type DrawingRate } from "./timing";

/**
 * motionContext.tsx — lets a scene hold the cast to a drawing rate ("on twos")
 * without touching the character components.
 *
 * Default is 1 (every frame). A scene can pass 2 or 3 for limited animation,
 * the way TV anime is drawn: 12 or 8 drawings a second inside a 30 fps render.
 */
export const DrawingRateContext = React.createContext<DrawingRate>(1);

export const DrawingRateProvider: React.FC<{
  rate?: DrawingRate;
  children: React.ReactNode;
}> = ({ rate = 1, children }) => (
  <DrawingRateContext.Provider value={rate}>{children}</DrawingRateContext.Provider>
);

export const useDrawingRate = (): DrawingRate => React.useContext(DrawingRateContext);

/**
 * Frame quantised to the current drawing rate.
 *
 * Characters call this instead of `useCurrentFrame()`, so a scene can switch the
 * whole cast to "on twos" with one prop while the camera, captions and particles
 * keep moving at full frame rate — exactly how hand-drawn anime is shot.
 */
export const useSteppedFrame = (): number => {
  const frame = useCurrentFrame();
  const rate = useDrawingRate();
  return onRate(frame, rate);
};

/**
 * BeatContext — where inside the shot the cast is.
 *
 * The character components need to know when their shot started, when the action
 * lands and how energetic the beat is, so they can *perform* instead of holding
 * one pose for four seconds. The scene supplies it once; the cast reads it.
 */
export interface BeatInfo {
  /** global frame the shot starts on */
  start: number;
  /** shot length in frames */
  duration: number;
  /** global frame the action lands on */
  hit: number;
  /** 0.7 calm … 1.6 hype */
  energy: number;
  /** which side the partner is on (-1 left, 1 right, 0 alone) */
  partner: -1 | 0 | 1;
}

export const BeatContext = React.createContext<BeatInfo>({
  start: 0,
  duration: 120,
  hit: 41,
  energy: 1,
  partner: 0,
});

export const BeatProvider: React.FC<{ beat: BeatInfo; children: React.ReactNode }> = ({ beat, children }) => (
  <BeatContext.Provider value={beat}>{children}</BeatContext.Provider>
);

export const useBeat = (): BeatInfo => React.useContext(BeatContext);
