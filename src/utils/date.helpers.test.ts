import { calculateRentalDays } from "./date.helpers";

describe("calculateRentalDays", (): void => {
  it("should count 06:00 to 06:00 the next day as one day", (): void => {
    expect(calculateRentalDays("2026-12-24T06:00", "2026-12-25T06:00")).toBe(1);
    expect(calculateRentalDays("2026-12-24 06:00:00", "2026-12-25 06:00:00")).toBe(1);
    expect(calculateRentalDays("2026-12-24T06:00", "2026-12-26T06:00")).toBe(2);
  });

  it("should count a started 24-hour period as a full day", (): void => {
    expect(calculateRentalDays("2026-12-24T06:00", "2026-12-25T07:00")).toBe(2);
  });

  it("should count at least one day", (): void => {
    expect(calculateRentalDays("2026-12-24T06:00", "2026-12-24T18:00")).toBe(1);
    expect(calculateRentalDays("2026-12-24T06:00", "2026-12-24T06:00")).toBe(1);
    expect(calculateRentalDays()).toBe(1);
    expect(calculateRentalDays("", "invalid")).toBe(1);
  });
});
