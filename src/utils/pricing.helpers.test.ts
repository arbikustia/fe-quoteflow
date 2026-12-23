import { calculatePercentAmount, calculatePpnAmount } from "./pricing.helpers";

describe("pricing.helpers", (): void => {
  it("should round a percentage to whole Rupiah", (): void => {
    expect(calculatePercentAmount(1_875_000, 8)).toBe(150_000);
    expect(calculatePercentAmount(50, 11)).toBe(6);
    expect(calculatePercentAmount(100_000, 0)).toBe(0);
  });

  it("should calculate PPN after the discount", (): void => {
    expect(calculatePpnAmount(1_000_000, 10, 11)).toBe(99_000);
    expect(calculatePpnAmount(1_000_000, 0, 11)).toBe(110_000);
  });
});
