"use client";

import { useMemo, useState, type FormEvent } from "react";
import { BauhausChronometer } from "@/components/BauhausChronometer";
import {
  EMPLOYEES,
  INITIAL_SHIFTS,
  NewShiftSchema,
  buildDatevLohnCsv,
  evaluateEmployeeShifts,
  formatEur,
} from "@/domain/arbzgEngine";
import type { Locale, ShiftEntry } from "@/domain/types";
import { TAKT_DICTIONARIES } from "@/i18n/dictionaries";
import { ArrowUpRight, Clock, Download, Flame, ShieldAlert, ShieldCheck } from "lucide-react";

function hhmmToPercent(hhmm: string): number {
  const [h = "0", m = "0"] = hhmm.split(":");
  const mins = Number(h) * 60 + Number(m);
  return Math.max(0, Math.min(100, (mins / 1440) * 100));
}

export default function TaktZeitPage() {
  const [locale, setLocale] = useState<Locale>("de");
  const [selectedEmpId, setSelectedEmpId] = useState<string>(EMPLOYEES[0]!.id);
  const [shifts, setShifts] = useState<ShiftEntry[]>([...INITIAL_SHIFTS]);
  const [activeShiftId, setActiveShiftId] = useState<string | null>(null);

  const [dateIso, setDateIso] = useState("2026-12-10");
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("17:00");
  const [breakMinutes, setBreakMinutes] = useState(45);
  const [isNightShift, setIsNightShift] = useState(false);
  const [isSunday, setIsSunday] = useState(false);

  const dict = TAKT_DICTIONARIES[locale];
  const activeEmp = EMPLOYEES.find((e) => e.id === selectedEmpId) ?? EMPLOYEES[0]!;
  const summary = useMemo(() => evaluateEmployeeShifts(activeEmp, shifts), [activeEmp, shifts]);

  const handleAddShift = (e: FormEvent) => {
    e.preventDefault();
    const parsed = NewShiftSchema.safeParse({
      dateIso,
      startTime,
      endTime,
      breakMinutes,
      isNightShift,
      isSunday,
    });
    if (!parsed.success) return;
    setShifts((prev) => [
      ...prev,
      {
        id: `sh-${Date.now()}`,
        employeeId: activeEmp.id,
        ...parsed.data,
      },
    ]);
  };

  const triggerOvertimeViolation = () => {
    setShifts((prev) => [
      ...prev,
      {
        id: `sh-ov-${Date.now()}`,
        employeeId: activeEmp.id,
        dateIso: "2026-12-11",
        startTime: "07:00",
        endTime: "19:00",
        breakMinutes: 20,
        isNightShift: false,
        isSunday: false,
      },
    ]);
  };

  const triggerRestViolation = () => {
    setShifts((prev) => [
      ...prev,
      {
        id: `sh-r1-${Date.now()}`,
        employeeId: activeEmp.id,
        dateIso: "2026-12-12",
        startTime: "14:00",
        endTime: "22:30",
        breakMinutes: 30,
        isNightShift: false,
        isSunday: false,
      },
      {
        id: `sh-r2-${Date.now() + 1}`,
        employeeId: activeEmp.id,
        dateIso: "2026-12-13",
        startTime: "06:30",
        endTime: "14:00",
        breakMinutes: 30,
        isNightShift: false,
        isSunday: false,
      },
    ]);
  };

  const exportCsv = () => {
    const csv = buildDatevLohnCsv(activeEmp, summary);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `datev-lohn-${activeEmp.staffCode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Clean Enterprise Sticky Navigation (Personio / Outcrowd SaaS style) */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 whitespace-nowrap">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] font-mono-tech text-xs font-bold text-white shadow-sm">
            TZ
          </div>
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-bold tracking-tight text-slate-900">
              {dict.brand.name}
            </span>
            <span className="hidden md:inline-block rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono-tech text-[10px] font-medium text-slate-600">
              {dict.brand.badge}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href="https://www.devdivo.my.id"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-colors"
          >
            <span>{dict.brand.portfolioBack}</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>

          <div className="flex rounded-lg border border-slate-200 bg-slate-100/70 p-0.5 font-mono-tech text-[11px]">
            {(["de", "en"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                data-testid={`tz-lang-${lang}`}
                onClick={() => setLocale(lang)}
                className={`rounded-md px-2.5 py-1 font-medium uppercase cursor-pointer transition-colors ${
                  locale === lang
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="max-w-[1560px] w-full mx-auto px-3 sm:px-6 py-5 space-y-5 flex-1">
        {/* Executive Compliance Hero + Refined 24h Radial Shift Chronometer */}
        <section className="tz-card p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-[1fr_auto] gap-6 items-center">
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/75 px-3 py-1 font-mono-tech text-[11px] font-medium text-[#2563EB]">
                <span>EuGH & ARBZG · §3–§5 WORKFORCE COMPLIANCE</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-tight">
                {locale === "de" ? (
                  <>
                    Arbeitszeit, die{" "}
                    <span className="font-serif-editorial italic font-normal text-[var(--tz-cobalt)]">
                      Rechtssicherheit
                    </span>{" "}
                    schafft.
                  </>
                ) : (
                  <>
                    Time tracking with built-in{" "}
                    <span className="font-serif-editorial italic font-normal text-[var(--tz-cobalt)]">
                      compliance
                    </span>
                    .
                  </>
                )}
              </h1>
              <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
                {dict.hero.lead}
              </p>
            </div>

            {/* Clean Enterprise Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono-tech">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3">
                <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  {dict.labels.netHours}
                </div>
                <div className="mt-1 text-lg font-bold text-slate-900">
                  {(summary.totalNetMinutes / 60).toFixed(1)} h
                </div>
              </div>
              <div className="rounded-xl border border-blue-200/70 bg-blue-50/55 px-4 py-3">
                <div className="text-[10px] font-medium uppercase tracking-wider text-blue-700">
                  {dict.labels.surcharge}
                </div>
                <div className="mt-1 text-lg font-bold text-[#2563EB]">
                  {formatEur(summary.totalSurchargeCents, locale)}
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/55 px-4 py-3">
                <div className="text-[10px] font-medium uppercase tracking-wider text-emerald-800">
                  {dict.labels.grossPayroll}
                </div>
                <div data-testid="tz-total-pay" className="mt-1 text-lg font-bold text-slate-900">
                  {formatEur(summary.totalPayCents, locale)}
                </div>
              </div>
              <div
                className={`rounded-xl border px-4 py-3 ${
                  summary.violationCount > 0
                    ? "border-rose-200 bg-rose-50 text-rose-700"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
                }`}
              >
                <div className="text-[10px] font-medium uppercase tracking-wider opacity-85">
                  {dict.labels.violations}
                </div>
                <div data-testid="tz-violation-count" className="mt-1 text-lg font-bold">
                  {summary.violationCount}
                </div>
              </div>
            </div>
          </div>

          <BauhausChronometer
            locale={locale}
            evaluatedShifts={summary.evaluated}
            totalNetMinutes={summary.totalNetMinutes}
            violationCount={summary.violationCount}
            activeShiftId={activeShiftId}
            onSelectShift={setActiveShiftId}
          />
        </section>

        {/* Main Enterprise Split Layout */}
        <main className="grid w-full grid-cols-1 gap-5 lg:grid-cols-[330px_minmax(0,1fr)]">
          <aside className="flex flex-col gap-5">
            {/* Employee Roster Card */}
            <div className="tz-card overflow-hidden">
              <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-700">
                {dict.labels.employees}
              </div>
              <div className="p-2.5 space-y-1.5">
                {EMPLOYEES.map((emp) => {
                  const active = emp.id === activeEmp.id;
                  return (
                    <button
                      key={emp.id}
                      type="button"
                      data-testid={`emp-${emp.id}`}
                      onClick={() => setSelectedEmpId(emp.id)}
                      className={`w-full rounded-xl border p-3 text-left transition-all cursor-pointer ${
                        active
                          ? "border-[#2563EB]/35 bg-blue-50/70 ring-1 ring-[#2563EB]/20"
                          : "border-transparent bg-white hover:border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-sm font-semibold text-slate-900">
                          {emp.name}
                        </span>
                        <span
                          className={`rounded-md border px-2 py-0.5 font-mono-tech text-[10px] font-medium ${
                            active
                              ? "border-blue-200 bg-white text-[#2563EB]"
                              : "border-slate-200 bg-slate-50 text-slate-600"
                          }`}
                        >
                          #{emp.staffCode}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between font-mono-tech text-[11px] text-slate-500">
                        <span>{emp.department}</span>
                        <span>{formatEur(emp.hourlyRateCents, locale)}/h</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shift Booking & Stress-Test Panel */}
            <form onSubmit={handleAddShift} className="tz-card p-4 space-y-3.5">
              <div className="border-b border-slate-100 pb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-700">
                {dict.hero.addShiftTitle}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="col-span-2">
                  <label className="mb-1 block text-[11px] font-medium text-slate-600">
                    {dict.labels.date}
                  </label>
                  <input
                    type="date"
                    value={dateIso}
                    onChange={(e) => setDateIso(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tech text-xs text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-600">
                    {dict.labels.start}
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tech text-xs text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-600">
                    {dict.labels.end}
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tech text-xs text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600">
                  {dict.labels.breakMin}
                </label>
                <input
                  type="number"
                  min={0}
                  max={180}
                  value={breakMinutes}
                  onChange={(e) => setBreakMinutes(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono-tech text-xs text-slate-900 focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-3 text-xs text-slate-700">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isNightShift}
                    onChange={(e) => setIsNightShift(e.target.checked)}
                    className="accent-[#2563EB]"
                  />
                  <span>{dict.labels.night}</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isSunday}
                    onChange={(e) => setIsSunday(e.target.checked)}
                    className="accent-[#2563EB]"
                  />
                  <span>{dict.labels.sunday}</span>
                </label>
              </div>

              <button
                type="submit"
                data-testid="submit-shift-btn"
                className="tz-btn flex w-full items-center justify-center gap-1.5 bg-[#0F172A] py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB] cursor-pointer"
              >
                <Clock className="h-3.5 w-3.5" />
                <span>{dict.labels.submitShift}</span>
              </button>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  data-testid="test-overtime-btn"
                  onClick={triggerOvertimeViolation}
                  className="tz-btn flex items-center justify-center gap-1 border border-rose-200 bg-rose-50/75 py-2 font-mono-tech text-[10px] font-semibold text-rose-700 hover:bg-rose-600 hover:text-white cursor-pointer"
                >
                  <Flame className="h-3 w-3" />
                  <span>{dict.labels.testOvertimeBtn}</span>
                </button>
                <button
                  type="button"
                  data-testid="test-rest-btn"
                  onClick={triggerRestViolation}
                  className="tz-btn flex items-center justify-center gap-1 border border-rose-200 bg-rose-50/75 py-2 font-mono-tech text-[10px] font-semibold text-rose-700 hover:bg-rose-600 hover:text-white cursor-pointer"
                >
                  <Flame className="h-3 w-3" />
                  <span>{dict.labels.testRestBtn}</span>
                </button>
              </div>
            </form>
          </aside>

          {/* Right Shift Gantt Timeline & Legal Check Audit */}
          <section className="tz-card flex flex-col overflow-hidden">
            <div className="border-b border-slate-100 bg-slate-50/70 px-4 sm:px-5 py-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                {dict.labels.shiftTimeline}
              </span>
              <button
                type="button"
                data-testid="export-datev-lohn"
                onClick={exportCsv}
                className="tz-btn inline-flex items-center gap-1.5 bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{dict.labels.exportCsv}</span>
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-3 overflow-y-auto">
              {summary.evaluated.map((ev) => {
                const hasErr = ev.violations.length > 0;
                const isSelected = ev.shift.id === activeShiftId;
                const startPct = hhmmToPercent(ev.shift.startTime);
                const rawEndPct = hhmmToPercent(ev.shift.endTime);
                const barWidth =
                  rawEndPct > startPct ? rawEndPct - startPct : Math.max(12, 100 - startPct);

                return (
                  <div
                    key={ev.shift.id}
                    data-testid={`shift-row-${ev.shift.id}`}
                    onClick={() => setActiveShiftId(ev.shift.id)}
                    className={`rounded-xl border p-4 space-y-2.5 cursor-pointer transition-all ${
                      hasErr
                        ? "border-rose-200 bg-rose-50/45"
                        : isSelected
                          ? "border-[#2563EB]/40 bg-blue-50/45 ring-1 ring-[#2563EB]/20"
                          : "border-slate-200/80 bg-slate-50/50 hover:border-slate-300 hover:bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{ev.shift.dateIso}</span>
                        <span className="rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                          {ev.shift.startTime} → {ev.shift.endTime} ({ev.shift.breakMinutes}m Pause)
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                            hasErr
                              ? "border-rose-200 bg-rose-100/80 text-rose-700"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {hasErr ? (
                            <ShieldAlert className="h-3 w-3" />
                          ) : (
                            <ShieldCheck className="h-3 w-3" />
                          )}
                          {hasErr ? `${ev.violations.length} ARBZG` : dict.labels.clearStatus}
                        </span>
                        <span className="font-bold text-slate-900">
                          {formatEur(ev.totalPayCents, locale)}
                        </span>
                      </div>
                    </div>

                    {/* Sleek 24h Progress Strip */}
                    <div className="relative h-2.5 w-full rounded-full bg-slate-200/75 overflow-hidden">
                      <div
                        className={`absolute top-0 h-full rounded-full transition-all ${
                          hasErr ? "bg-rose-500" : "bg-[#2563EB]"
                        }`}
                        style={{ left: `${startPct}%`, width: `${barWidth}%` }}
                      />
                    </div>

                    {hasErr && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {ev.violations.map((code) => (
                          <span
                            key={code}
                            className="rounded-lg border border-rose-200 bg-white px-2.5 py-1 font-mono-tech text-[10px] font-medium text-rose-700"
                          >
                            {dict.violationText[code]}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
