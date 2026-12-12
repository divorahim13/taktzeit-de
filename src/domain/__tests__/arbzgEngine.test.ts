import { describe, expect, it } from "vitest";
import { buildDatevLohnCsv, EMPLOYEES, evaluateEmployeeShifts } from "../arbzgEngine";
import type { ShiftEntry } from "../types";

const EMP = EMPLOYEES[0]!; // Lukas Klein 34.00 EUR/h

describe("TaktZeit DE ArbZG & DATEV Payroll Engine", () => {
  it("flags ArbZG §3 (>10h) and §4 (missing pause) deterministically", () => {
    const shifts: ShiftEntry[] = [
      {
        id: "t1",
        employeeId: EMP.id,
        dateIso: "2026-12-09",
        startTime: "07:00",
        endTime: "18:30", // 11.5h gross, 15m pause -> 11.25h net (>10h!) & break <45m!
        breakMinutes: 15,
        isNightShift: false,
        isSunday: false,
      },
    ];

    const summary = evaluateEmployeeShifts(EMP, shifts);
    expect(summary.violationCount).toBe(2);
    expect(summary.evaluated[0]?.violations).toContain("ARBZG_3_MAX_10H");
    expect(summary.evaluated[0]?.violations).toContain("ARBZG_4_PAUSE_SHORT");
  });

  it("detects ArbZG §5 (<11h rest period) across consecutive days", () => {
    const shifts: ShiftEntry[] = [
      {
        id: "t-a",
        employeeId: EMP.id,
        dateIso: "2026-12-09",
        startTime: "14:00",
        endTime: "22:30",
        breakMinutes: 30,
        isNightShift: false,
        isSunday: false,
      },
      {
        id: "t-b",
        employeeId: EMP.id,
        dateIso: "2026-12-10",
        startTime: "06:30", // only 8h rest since 22:30!
        endTime: "14:30",
        breakMinutes: 30,
        isNightShift: false,
        isSunday: false,
      },
    ];

    const summary = evaluateEmployeeShifts(EMP, shifts);
    expect(summary.evaluated[1]?.violations).toContain("ARBZG_5_REST_11H");
  });

  it("computes integer-cent 25% night surcharge & exports DATEV Lohn CSV", () => {
    const shifts: ShiftEntry[] = [
      {
        id: "t-night",
        employeeId: EMP.id,
        dateIso: "2026-12-10",
        startTime: "22:00",
        endTime: "06:30", // 8h30 gross - 30m break = 8h net = 272.00 EUR + 25% = 68.00 EUR
        breakMinutes: 30,
        isNightShift: true,
        isSunday: false,
      },
    ];

    const summary = evaluateEmployeeShifts(EMP, shifts);
    expect(summary.totalNetMinutes).toBe(480);
    expect(summary.evaluated[0]?.basePayCents).toBe(27200);
    expect(summary.totalSurchargeCents).toBe(6800);
    expect(summary.totalPayCents).toBe(34000);

    const csv = buildDatevLohnCsv(EMP, summary);
    expect(csv).toContain("10041;2026-12-10;8,00;30;272,00;68,00;OK");
  });
});
