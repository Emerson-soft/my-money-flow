import { describe, expect, it } from "vitest";
import { calculateCardGoal } from "@/lib/goals-store";

describe("meta de gastos no cartão", () => {
  it("considera 20% das entradas como limite de todos os cartões", () => {
    const result = calculateCardGoal(1000, 200, 20);

    expect(result.limit).toBe(200);
    expect(result.usedPercent).toBe(20);
    expect(result.exceeded).toBe(false);
  });

  it("marca a meta como ultrapassada quando os cartões passam do limite", () => {
    const result = calculateCardGoal(1000, 250, 20);

    expect(result.exceeded).toBe(true);
    expect(result.remaining).toBe(-50);
    expect(result.progressPercent).toBe(100);
  });

  it("marca como ultrapassada quando há gastos e nenhuma entrada", () => {
    const result = calculateCardGoal(0, 100, 20);

    expect(result.limit).toBe(0);
    expect(result.usedPercent).toBeNull();
    expect(result.exceeded).toBe(true);
  });
});
