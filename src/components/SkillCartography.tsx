"use client";

import React from "react";
import { DimensionKey, DimensionsMap } from "@/types/career";

interface SkillCartographyProps {
  userDimensions: DimensionsMap;
  targetDimensions?: DimensionsMap;
  targetLabel?: string;
}

const AXES: Array<{ key: DimensionKey; label: string }> = [
  { key: "systems", label: "Systems" },
  { key: "product", label: "Product" },
  { key: "craft", label: "Craft" },
  { key: "leadership", label: "Leadership" },
  { key: "analytics", label: "Analytics" },
];

export function SkillCartography({
  userDimensions,
  targetDimensions,
  targetLabel = "Target Role",
}: SkillCartographyProps) {
  const cx = 160;
  const cy = 152;
  const maxRadius = 104;
  const rings = [0.25, 0.5, 0.75, 1];

  const pointAt = (index: number, value: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / AXES.length;
    const r = (Math.max(0, Math.min(100, value)) / 100) * maxRadius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const toPolygon = (dims: DimensionsMap) =>
    AXES.map((axis, i) => {
      const p = pointAt(i, dims[axis.key] ?? 50);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(" ");

  return (
    <div className="flex flex-col gap-4">
      <div className="relative flex items-center justify-center">
        <svg
          viewBox="0 0 320 304"
          className="w-full max-w-[320px] h-auto overflow-visible"
          role="img"
          aria-label={`Five-axis capability radar comparing your profile against ${targetLabel}`}
        >
          {/* Topographic concentric pentagons */}
          {rings.map((ratio) => {
            const pts = AXES.map((_, i) => {
              const p = pointAt(i, ratio * 100);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(" ");
            return (
              <polygon
                key={ratio}
                points={pts}
                fill="none"
                stroke="#141311"
                strokeOpacity={ratio === 1 ? 0.16 : 0.08}
                strokeWidth={1}
                strokeDasharray={ratio === 0.5 ? "3 3" : undefined}
              />
            );
          })}

          {/* Spokes */}
          {AXES.map((axis, i) => {
            const outer = pointAt(i, 100);
            const labelPos = pointAt(i, 122);
            return (
              <g key={axis.key}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={outer.x}
                  y2={outer.y}
                  stroke="#141311"
                  strokeOpacity={0.1}
                  strokeWidth={1}
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-[#4A463E] text-[10px] font-medium uppercase tracking-[0.14em]"
                >
                  {axis.label}
                </text>
              </g>
            );
          })}

          {/* Target role envelope */}
          {targetDimensions && (
            <polygon
              points={toPolygon(targetDimensions)}
              fill="#2D5A43"
              fillOpacity={0.08}
              stroke="#2D5A43"
              strokeWidth={1.5}
              strokeDasharray="5 4"
            />
          )}

          {/* User signature polygon */}
          <polygon
            points={toPolygon(userDimensions)}
            fill="#C84B31"
            fillOpacity={0.16}
            stroke="#C84B31"
            strokeWidth={2}
          />

          {/* Coordinate vertices */}
          {AXES.map((axis, i) => {
            const p = pointAt(i, userDimensions[axis.key] ?? 50);
            return (
              <circle
                key={axis.key}
                cx={p.x}
                cy={p.y}
                r={3.5}
                fill="#FDFCF9"
                stroke="#C84B31"
                strokeWidth={2}
              />
            );
          })}
        </svg>
      </div>

      {/* Legend & numeric telemetry */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#141311]/[0.08] pt-3 text-xs">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-[#141311] font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C84B31]" />
            Your Signature
          </span>
          {targetDimensions && (
            <span className="inline-flex items-center gap-1.5 text-[#2D5A43] font-medium">
              <span className="w-3 border-t-2 border-dashed border-[#2D5A43]" />
              {targetLabel}
            </span>
          )}
        </div>
        <span className="font-mono-tabular text-[11px] text-[#6E685C]">
          SCALE 00–100
        </span>
      </div>

      <div className="grid grid-cols-5 gap-1.5 text-center">
        {AXES.map((axis) => {
          const mine = userDimensions[axis.key] ?? 0;
          const req = targetDimensions?.[axis.key] ?? mine;
          const delta = mine - req;
          return (
            <div
              key={axis.key}
              className="rounded-xl bg-[#F6F3EC] px-1.5 py-2 border border-[#141311]/[0.05]"
            >
              <div className="text-[10px] uppercase tracking-[0.1em] text-[#6E685C]">
                {axis.label.slice(0, 4)}
              </div>
              <div className="font-mono-tabular text-sm font-medium text-[#141311] mt-0.5">
                {mine}
              </div>
              {targetDimensions && (
                <div
                  className={`font-mono-tabular text-[10px] mt-0.5 ${
                    delta >= 0 ? "text-[#2D5A43]" : "text-[#C84B31]"
                  }`}
                >
                  {delta >= 0 ? `+${delta}` : delta}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
