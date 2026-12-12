"use client";

import type { EvaluatedShift, Locale } from "@/domain/types";

interface BauhausChronometerProps {
  readonly locale: Locale;
  readonly evaluatedShifts: readonly EvaluatedShift[];
  readonly totalNetMinutes: number;
  readonly violationCount: number;
  readonly activeShiftId: string | null;
  readonly onSelectShift: (shiftId: string) => void;
}

function hhmmToRadians(hhmm: string): number {
  const [h = "0", m = "0"] = hhmm.split(":");
  const totalMins = Number(h) * 60 + Number(m);
  const ratio = (totalMins % 1440) / 1440;
  return ratio * Math.PI * 2 - Math.PI / 2;
}

function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
): string {
  const adjEnd = endAngle <= startAngle ? endAngle + Math.PI * 2 : endAngle;
  const x1 = cx + radius * Math.cos(startAngle);
  const y1 = cy + radius * Math.sin(startAngle);
  const x2 = cx + radius * Math.cos(adjEnd);
  const y2 = cy + radius * Math.sin(adjEnd);
  const largeArcFlag = adjEnd - startAngle > Math.PI ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

/**
 * Refined 24-Hour Swiss Quartz Chronometer SVG displaying shift arcs cleanly
 * in a modern executive HR dashboard aesthetic (Personio / Outcrowd inspired).
 */
export function BauhausChronometer({
  locale,
  evaluatedShifts,
  totalNetMinutes,
  violationCount,
  activeShiftId,
  onSelectShift,
}: BauhausChronometerProps) {
  const cx = 136;
  const cy = 136;
  const visibleShifts = evaluatedShifts.slice(0, 6);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
      <div className="relative shrink-0">
        <svg
          width="272"
          height="272"
          viewBox="0 0 272 272"
          className="overflow-visible"
          role="img"
          aria-label={locale === "de" ? "24-Stunden Schicht-Chronometer" : "24h Shift Chronometer"}
        >
          {/* Night corridor ambient track (23:00 -> 06:00) */}
          <path
            d={describeArc(cx, cy, 118, hhmmToRadians("23:00"), hhmmToRadians("06:00"))}
            fill="none"
            stroke="#d97706"
            strokeWidth="4"
            strokeOpacity="0.32"
            strokeLinecap="round"
          />

          {/* Subtle Quartz Outer Dial */}
          <circle cx={cx} cy={cy} r="122" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
          <circle cx={cx} cy={cy} r="44" fill="#0f172a" />

          {/* Delicate Radial Hour Ticks */}
          {Array.from({ length: 24 }).map((_, hr) => {
            const angle = (hr / 24) * Math.PI * 2 - Math.PI / 2;
            const isMajor = hr % 3 === 0;
            const rOuter = 120;
            const rInner = isMajor ? 112 : 116;
            const x1 = cx + rOuter * Math.cos(angle);
            const y1 = cy + rOuter * Math.sin(angle);
            const x2 = cx + rInner * Math.cos(angle);
            const y2 = cy + rInner * Math.sin(angle);
            const lx = cx + 102 * Math.cos(angle);
            const ly = cy + 102 * Math.sin(angle);
            return (
              <g key={hr}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isMajor ? "#475569" : "#cbd5e1"}
                  strokeWidth={isMajor ? 1.5 : 1}
                />
                {isMajor && (
                  <text
                    x={lx}
                    y={ly + 3}
                    textAnchor="middle"
                    className="font-mono-tech fill-slate-500 text-[9px] font-medium"
                  >
                    {hr.toString().padStart(2, "0")}
                  </text>
                )}
              </g>
            );
          })}

          {/* Rounded Concentric Shift Tracks */}
          {visibleShifts.map((ev, idx) => {
            const rad = 88 - idx * 8.5;
            if (rad <= 48) return null;
            const hasErr = ev.violations.length > 0;
            const isSelected = ev.shift.id === activeShiftId;
            const arcPath = describeArc(
              cx,
              cy,
              rad,
              hhmmToRadians(ev.shift.startTime),
              hhmmToRadians(ev.shift.endTime),
            );

            return (
              <g
                key={ev.shift.id}
                onClick={() => onSelectShift(ev.shift.id)}
                className="cursor-pointer"
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={rad}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeOpacity="0.65"
                  strokeWidth="4.5"
                />
                <path
                  d={arcPath}
                  fill="none"
                  stroke={hasErr ? "#e11d48" : isSelected ? "#059669" : "#2563eb"}
                  strokeWidth={isSelected ? "6" : "4.5"}
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* Dark Navy Center Hub */}
          <text
            x={cx}
            y={cy - 3}
            textAnchor="middle"
            className="font-mono-tech fill-white text-[15px] font-bold"
          >
            {(totalNetMinutes / 60).toFixed(1)}h
          </text>
          <text
            x={cx}
            y={cy + 13}
            textAnchor="middle"
            className={`font-mono-tech text-[9px] font-semibold uppercase tracking-wider ${
              violationCount > 0 ? "fill-rose-400" : "fill-emerald-400"
            }`}
          >
            {violationCount > 0 ? `${violationCount} ARBZG` : "COMPLIANT"}
          </text>
        </svg>
      </div>

      {/* Whisper-Quiet Dribbble Legend */}
      <div className="space-y-2.5 text-xs min-w-[170px]">
        <div className="border-b border-slate-200 pb-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          {locale === "de" ? "24h Schichtring" : "Dial Telemetry"}
        </div>
        <div className="flex items-center gap-2 text-slate-700">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#2563eb]" />
          <span>{locale === "de" ? "Regulär (<= 10h)" : "Compliant Shift"}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-700">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#e11d48]" />
          <span>{locale === "de" ? "§3–§5 ArbZG Verstoß" : "ArbZG Violation"}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-700">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#d97706]" />
          <span>{locale === "de" ? "Nachtkorridor (23–06)" : "Night Window (23–06)"}</span>
        </div>
        <p className="pt-1 text-[11px] leading-snug text-slate-500">
          {locale === "de"
            ? "Klicken Sie einen Ring an, um die Schicht im Protokoll zu markieren."
            : "Click any dial ring to highlight the matching shift."}
        </p>
      </div>
    </div>
  );
}
