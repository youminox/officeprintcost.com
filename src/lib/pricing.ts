import printersData from "@/data/printers.json";
import pricingData from "@/data/pricing.json";

export interface PrinterModel {
  slug: string;
  brand: string;
  model: string;
  name: string;
  tech: "mono-laser" | "color-laser" | "ink-tank" | "cartridge-inkjet";
  isMfp: boolean;
  duplex: boolean;
  ppmMono: number;
  ppmColor: number;
  recommendedMonthlyMax: number;
  upfrontPriceUsd: number;
  inboxBlackYield: number;
  inboxColorYield: number;
  consumableCode: string;
  oemBlackCostUsd: number;
  oemBlackYield: number;
  oemColorSetCostUsd: number;
  oemColorYield: number;
  compatBlackCostUsd: number;
  compatBlackYield: number;
  compatColorSetCostUsd: number;
  compatColorYield: number;
  drumCode: string;
  drumCostUsd: number;
  drumYield: number;
  oemMonoCppUsd: number;
  compatMonoCppUsd: number;
  oemColorCppUsd: number;
  compatColorCppUsd: number;
  bestFor: string;
}

export const PRINTERS: PrinterModel[] = printersData as PrinterModel[];

export type CoverageKey = "iso5" | "dense10" | "heavy20";
export type PaperKey = "standard20lbCase" | "duplex24lbLaser" | "presentation28lb";

export interface PrinterCalcInput {
  upfrontPriceUsd: number;
  tech: "mono-laser" | "color-laser" | "ink-tank" | "cartridge-inkjet";
  inboxBlackYield: number;
  inboxColorYield: number;
  blackSupplyCostUsd: number;
  blackSupplyYield: number;
  colorSetCostUsd: number;
  colorSetYield: number;
  drumCostUsd: number;
  drumYield: number;
  monthlyBwPages: number;
  monthlyColorPages: number;
  coverage: CoverageKey;
  paper: PaperKey;
  includePaper: boolean;
  duplex: boolean;
  horizonMonths?: number;
}

export interface PrinterTcoResult {
  monoSupplyCppUsd: number;
  colorSupplyCppUsd: number;
  blendedSupplyCppUsd: number;
  paperPerPageUsd: number;
  blendedAllInCppUsd: number;
  year1TotalUsd: number;
  year2TotalUsd: number;
  year3TotalUsd: number;
  threeYearTcoUsd: number;
  threeYearHardwareUsd: number;
  threeYearSuppliesUsd: number;
  threeYearDrumAndMaintUsd: number;
  threeYearPaperUsd: number;
  monthlySeriesUsd: number[];
  totalPages36Mo: number;
}

export function getCoverageFactor(coverage: CoverageKey): number {
  return pricingData.coverageMultipliers[coverage]?.factor ?? 1.0;
}

export function getPaperSheetCost(paper: PaperKey, duplex: boolean): number {
  const base = pricingData.paperOptions[paper]?.costPerSheetUsd ?? 0.0136;
  return duplex ? base * pricingData.duplexPaperSavingsFactor : base;
}

export function printerToCalcInput(
  p: PrinterModel,
  opts: {
    useCompatible: boolean;
    monthlyBwPages: number;
    monthlyColorPages: number;
    coverage: CoverageKey;
    paper: PaperKey;
    includePaper: boolean;
    duplex: boolean;
  }
): PrinterCalcInput {
  const useCompat = opts.useCompatible;
  const isMonoOnly = p.tech === "mono-laser";
  return {
    upfrontPriceUsd: p.upfrontPriceUsd,
    tech: p.tech,
    inboxBlackYield: p.inboxBlackYield,
    inboxColorYield: p.inboxColorYield,
    blackSupplyCostUsd: useCompat ? p.compatBlackCostUsd : p.oemBlackCostUsd,
    blackSupplyYield: useCompat ? p.compatBlackYield : p.oemBlackYield,
    colorSetCostUsd: isMonoOnly
      ? 0
      : useCompat
      ? p.compatColorSetCostUsd
      : p.oemColorSetCostUsd,
    colorSetYield: isMonoOnly
      ? 0
      : useCompat
      ? p.compatColorYield
      : p.oemColorYield,
    drumCostUsd: p.drumCostUsd,
    drumYield: p.drumYield,
    monthlyBwPages: opts.monthlyBwPages,
    monthlyColorPages: isMonoOnly ? 0 : opts.monthlyColorPages,
    coverage: opts.coverage,
    paper: opts.paper,
    includePaper: opts.includePaper,
    duplex: opts.duplex,
    horizonMonths: 36,
  };
}

export function computePrinterTco(input: PrinterCalcInput): PrinterTcoResult {
  const months = input.horizonMonths ?? 36;
  const cov = getCoverageFactor(input.coverage);
  const effectiveBlackYield = Math.max(100, input.blackSupplyYield / cov);
  const effectiveInboxBlack = Math.max(0, input.inboxBlackYield / cov);
  const effectiveColorYield =
    input.colorSetYield > 0 ? Math.max(100, input.colorSetYield / cov) : 0;
  const effectiveInboxColor = Math.max(0, input.inboxColorYield / cov);

  const drumPerPage =
    input.drumCostUsd > 0 && input.drumYield > 0
      ? input.drumCostUsd / input.drumYield
      : 0;

  const isTank = input.tech === "ink-tank";
  const maintPerPage = isTank
    ? pricingData.inkTankIdleOverhead.normalMaintenanceBoxAmortizedPerPageUsd
    : drumPerPage;

  const monoSupplyCppUsd = input.blackSupplyCostUsd / effectiveBlackYield;
  const colorSetCpp =
    effectiveColorYield > 0 ? input.colorSetCostUsd / effectiveColorYield : 0;
  const colorSupplyCppUsd =
    effectiveColorYield > 0 ? monoSupplyCppUsd + colorSetCpp : monoSupplyCppUsd;

  const totalMonthly = Math.max(
    1,
    input.monthlyBwPages + input.monthlyColorPages
  );
  const bwShare = input.monthlyBwPages / totalMonthly;
  const colorShare = input.monthlyColorPages / totalMonthly;

  const lowVolTankPurgePerMonth =
    isTank && totalMonthly < pricingData.inkTankIdleOverhead.lowVolumeMonthlyThreshold
      ? pricingData.inkTankIdleOverhead.lowVolumeMonthlyPurgeCostUsd
      : 0;

  const paperPerPageUsd = input.includePaper
    ? getPaperSheetCost(input.paper, input.duplex)
    : 0;

  const blendedSupplyCppUsd =
    bwShare * monoSupplyCppUsd +
    colorShare * colorSupplyCppUsd +
    maintPerPage +
    lowVolTankPurgePerMonth / totalMonthly;

  const blendedAllInCppUsd = blendedSupplyCppUsd + paperPerPageUsd;

  let cumBlackPages = 0;
  let cumColorPages = 0;
  let cumTotalPages = 0;
  let totalSupplySpend = 0;
  let totalDrumMaintSpend = 0;
  let totalPaperSpend = 0;
  let year1End = 0;
  let year2End = 0;
  const monthlySeriesUsd: number[] = [];

  for (let m = 1; m <= months; m++) {
    const prevBlackReplacements = Math.max(
      0,
      Math.ceil(Math.max(0, cumBlackPages - effectiveInboxBlack) / effectiveBlackYield)
    );
    const prevColorReplacements =
      effectiveColorYield > 0
        ? Math.max(
            0,
            Math.ceil(
              Math.max(0, cumColorPages - effectiveInboxColor) / effectiveColorYield
            )
          )
        : 0;

    cumBlackPages += input.monthlyBwPages;
    cumColorPages += input.monthlyColorPages;
    cumTotalPages += input.monthlyBwPages + input.monthlyColorPages;

    const newBlackReplacements = Math.max(
      0,
      Math.ceil(Math.max(0, cumBlackPages - effectiveInboxBlack) / effectiveBlackYield)
    );
    const newColorReplacements =
      effectiveColorYield > 0
        ? Math.max(
            0,
            Math.ceil(
              Math.max(0, cumColorPages - effectiveInboxColor) / effectiveColorYield
            )
          )
        : 0;

    const addedBlackCost =
      (newBlackReplacements - prevBlackReplacements) * input.blackSupplyCostUsd;
    const addedColorCost =
      (newColorReplacements - prevColorReplacements) * input.colorSetCostUsd;

    const monthPages = input.monthlyBwPages + input.monthlyColorPages;
    const monthMaint = monthPages * maintPerPage + lowVolTankPurgePerMonth;
    const monthPaper = monthPages * paperPerPageUsd;

    totalSupplySpend += addedBlackCost + addedColorCost;
    totalDrumMaintSpend += monthMaint;
    totalPaperSpend += monthPaper;

    const cumulative =
      input.upfrontPriceUsd +
      totalSupplySpend +
      totalDrumMaintSpend +
      totalPaperSpend;
    monthlySeriesUsd.push(Number(cumulative.toFixed(2)));
    if (m === 12) year1End = cumulative;
    if (m === 24) year2End = cumulative;
  }

  const threeYearTcoUsd = monthlySeriesUsd[monthlySeriesUsd.length - 1] ?? input.upfrontPriceUsd;
  return {
    monoSupplyCppUsd,
    colorSupplyCppUsd,
    blendedSupplyCppUsd,
    paperPerPageUsd,
    blendedAllInCppUsd,
    year1TotalUsd: Number(year1End.toFixed(2)),
    year2TotalUsd: Number(year2End.toFixed(2)),
    year3TotalUsd: Number(threeYearTcoUsd.toFixed(2)),
    threeYearTcoUsd: Number(threeYearTcoUsd.toFixed(2)),
    threeYearHardwareUsd: Number(input.upfrontPriceUsd.toFixed(2)),
    threeYearSuppliesUsd: Number(totalSupplySpend.toFixed(2)),
    threeYearDrumAndMaintUsd: Number(totalDrumMaintSpend.toFixed(2)),
    threeYearPaperUsd: Number(totalPaperSpend.toFixed(2)),
    monthlySeriesUsd,
    totalPages36Mo: cumTotalPages,
  };
}

export interface BreakEvenAnalysis {
  higherUpfrontName: string;
  lowerUpfrontName: string;
  upfrontDiffUsd: number;
  cppSavingsPerPageUsd: number;
  breakEvenPages: number | null;
  breakEvenMonths: number | null;
  threeYearNetSavingsUsd: number;
  winnerAt36Months: "A" | "B" | "tie";
  crossoverMonthSeries: number | null;
}

export function computeBreakEvenComparison(
  nameA: string,
  inputA: PrinterCalcInput,
  resA: PrinterTcoResult,
  nameB: string,
  inputB: PrinterCalcInput,
  resB: PrinterTcoResult
): BreakEvenAnalysis {
  const diff3Yr = Number((resA.threeYearTcoUsd - resB.threeYearTcoUsd).toFixed(2));
  const winnerAt36Months =
    Math.abs(diff3Yr) < 1 ? "tie" : resA.threeYearTcoUsd < resB.threeYearTcoUsd ? "A" : "B";

  let crossoverMonthSeries: number | null = null;
  const aStartsHigher = inputA.upfrontPriceUsd > inputB.upfrontPriceUsd;
  const bStartsHigher = inputB.upfrontPriceUsd > inputA.upfrontPriceUsd;
  if (aStartsHigher || bStartsHigher) {
    for (let i = 0; i < resA.monthlySeriesUsd.length; i++) {
      if (aStartsHigher && resA.monthlySeriesUsd[i] <= resB.monthlySeriesUsd[i]) {
        crossoverMonthSeries = i + 1;
        break;
      }
      if (bStartsHigher && resB.monthlySeriesUsd[i] <= resA.monthlySeriesUsd[i]) {
        crossoverMonthSeries = i + 1;
        break;
      }
    }
  }

  const aIsHigherUpfront = inputA.upfrontPriceUsd >= inputB.upfrontPriceUsd;
  const higherUpfront = aIsHigherUpfront ? inputA : inputB;
  const lowerUpfront = aIsHigherUpfront ? inputB : inputA;
  const higherRes = aIsHigherUpfront ? resA : resB;
  const lowerRes = aIsHigherUpfront ? resB : resA;

  const upfrontDiffUsd = Math.abs(
    higherUpfront.upfrontPriceUsd - lowerUpfront.upfrontPriceUsd
  );
  const cppSavingsPerPageUsd =
    lowerRes.blendedAllInCppUsd - higherRes.blendedAllInCppUsd;
  const monthlyTotal = Math.max(
    1,
    inputA.monthlyBwPages + inputA.monthlyColorPages
  );

  let breakEvenPages: number | null = null;
  let breakEvenMonths: number | null = null;

  if (upfrontDiffUsd > 0 && cppSavingsPerPageUsd > 0.0002) {
    breakEvenPages = Math.ceil(upfrontDiffUsd / cppSavingsPerPageUsd);
    breakEvenMonths = Number((breakEvenPages / monthlyTotal).toFixed(1));
  }

  return {
    higherUpfrontName: aIsHigherUpfront ? nameA : nameB,
    lowerUpfrontName: aIsHigherUpfront ? nameB : nameA,
    upfrontDiffUsd: Number(upfrontDiffUsd.toFixed(2)),
    cppSavingsPerPageUsd: Number(cppSavingsPerPageUsd.toFixed(5)),
    breakEvenPages,
    breakEvenMonths,
    threeYearNetSavingsUsd: Number(Math.abs(diff3Yr).toFixed(2)),
    winnerAt36Months,
    crossoverMonthSeries,
  };
}
