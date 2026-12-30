import { useEffect, useState } from "react";

const CARD_GOAL_KEY = "finance-card-goal-v1";
export const DEFAULT_CARD_GOAL_PERCENT = 20;

export interface CardGoalStatus {
  limit: number;
  remaining: number;
  usedPercent: number | null;
  progressPercent: number;
  exceeded: boolean;
}

const round2 = (value: number) => Math.round(value * 100) / 100;

/** Calcula o consumo da meta usando o total líquido de todos os cartões. */
export function calculateCardGoal(
  income: number,
  cardTotal: number,
  targetPercent: number,
): CardGoalStatus {
  const safeIncome = Math.max(0, income);
  const safeCardTotal = Math.max(0, cardTotal);
  const safeTarget = Number.isFinite(targetPercent)
    ? Math.min(100, Math.max(0, targetPercent))
    : DEFAULT_CARD_GOAL_PERCENT;
  const limit = round2((safeIncome * safeTarget) / 100);
  const remaining = round2(limit - safeCardTotal);

  return {
    limit,
    remaining,
    usedPercent: safeIncome > 0 ? (safeCardTotal / safeIncome) * 100 : null,
    progressPercent:
      limit > 0
        ? Math.min(100, (safeCardTotal / limit) * 100)
        : safeCardTotal > 0
          ? 100
          : 0,
    exceeded: safeCardTotal > limit,
  };
}

export function useCardGoal() {
  const [percentage, setPercentageState] = useState(DEFAULT_CARD_GOAL_PERCENT);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CARD_GOAL_KEY);
      const saved = raw ? JSON.parse(raw) : DEFAULT_CARD_GOAL_PERCENT;
      if (typeof saved === "number" && Number.isFinite(saved)) {
        setPercentageState(Math.min(100, Math.max(0, saved)));
      }
    } catch {
      // Mantém a meta padrão quando o valor salvo é inválido.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(CARD_GOAL_KEY, JSON.stringify(percentage));
  }, [percentage, hydrated]);

  const setPercentage = (value: number) => {
    if (!Number.isFinite(value)) return;
    setPercentageState(Math.min(100, Math.max(0, value)));
  };

  return { percentage, setPercentage, hydrated };
}
