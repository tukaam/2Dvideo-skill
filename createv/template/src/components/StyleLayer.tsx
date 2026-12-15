import React from "react";
import type { Skin } from "../style";

/**
 * StyleLayer — the print/paper treatment for a style preset.
 *
 * Two passes, because a print style is a *world* plus a *finish*, and tinting
 * the cast is how style presets end up looking like a sepia Instagram filter:
 *
 *   variant="ground"  z3, above the backdrop, below the cast. Paper stock, ink
 *                     duotone, second plate, halftone or drafting grid. This is
 *                     what makes the world read as a woodblock / riso / blueprint.
 *   variant="finish"  z6, above the cast. Only the finish: a light second plate
 *                     and the ink pooling at the frame edge. Characters keep
 *                     their locked colours; they are printed *into* the sheet,
 *                     not painted over.
 *
 * `anime` renders nothing at all — the house look is the template's own.
 */
export const StyleLayer: React.FC<{ skin: Skin; variant?: "ground" | "finish" }> = ({
  skin,
  variant = "ground",
}) => {
  if (skin.id === "anime") return null;

  if (variant === "finish") {
    return (
      <div style={{ position: "absolute", inset: 0, zIndex: 6, pointerEvents: "none" }}>
        {/* registration drift of the second plate, at a whisper: the frame sits
            on the same sheet as the world without discolouring the cast */}
        {skin.plate && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: skin.plate.color,
              opacity: skin.plate.opacity * 0.45,
              mixBlendMode: "multiply",
            }}
          />
        )}

        {/* ink bleed: the ink pools where it meets the edge of the press sheet */}
        {skin.edge && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              boxShadow: `inset 0 0 ${skin.edge.inset * 2}px ${skin.edge.inset * 0.7}px ${skin.edge.color}`,
              opacity: skin.edge.opacity,
            }}
          />
        )}

        {/* lens falloff, tinted by the stock rather than pure black */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse at 50% 44%, rgba(0,0,0,0) 48%, rgba(0,0,0,${skin.vignette}) 100%)`,
          }}
        />
      </div>
    );
  }

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" }}>
      {skin.paper && (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: skin.paper.base,
              opacity: skin.paper.opacity,
              mixBlendMode: "overlay",
            }}
          />
          {/* paper fibre: a 4 px tooth, not a scan line */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity: skin.paper.fiber,
              background:
                "repeating-linear-gradient(96deg, rgba(255,255,255,0.75) 0 1px, rgba(24,18,10,0.35) 1px 2px, rgba(255,255,255,0) 2px 4px)",
            }}
          />
        </>
      )}

      {skin.duotone && (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: skin.duotone.shadow,
              opacity: skin.duotone.shadowOpacity,
              mixBlendMode: "multiply",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: skin.duotone.light,
              opacity: skin.duotone.lightOpacity,
              mixBlendMode: "screen",
            }}
          />
        </>
      )}

      {/* second ink plate, nudged a few pixels: the print-style giveaway */}
      {skin.plate && (
        <div
          style={{
            position: "absolute",
            inset: -12,
            transform: `translate(${skin.plate.dx}px, ${skin.plate.dy}px)`,
            background: skin.plate.color,
            opacity: skin.plate.opacity,
            mixBlendMode: "multiply",
          }}
        />
      )}

      {skin.halftone && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: skin.halftone.opacity,
            backgroundImage: `radial-gradient(circle, ${skin.halftone.color} ${skin.halftone.size}px, transparent ${skin.halftone.size + 0.6}px)`,
            backgroundSize: `${skin.halftone.gap}px ${skin.halftone.gap}px`,
            backgroundPosition: "0 0",
          }}
        />
      )}

      {skin.grid && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: skin.grid.opacity,
            backgroundImage: `linear-gradient(${skin.grid.color} 1px, transparent 1px), linear-gradient(90deg, ${skin.grid.color} 1px, transparent 1px)`,
            backgroundSize: `${skin.grid.size}px ${skin.grid.size}px`,
          }}
        />
      )}
    </div>
  );
};
