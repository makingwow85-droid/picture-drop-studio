import { describe, expect, it } from "vitest";
import { getThemeForColor, normalizeColor } from "@/lib/color-themes";

describe("favorite color key", () => {
  it("ignores extra spaces and English letter case", () => {
    expect(getThemeForColor("  BLUE ")?.label).toBe("أزرق");
  });

  it("accepts common Egyptian and spelling variants", () => {
    expect(getThemeForColor("بمبي")?.label).toBe("وردي");
    expect(getThemeForColor("رصاصي")?.label).toBe("رمادي");
    expect(getThemeForColor("بنفسجى")?.label).toBe("بنفسجي");
  });

  it("asks visitors to try again when a color is not recognized", () => {
    expect(getThemeForColor("sunshine")).toBeNull();
  });

  it("normalizes Arabic hamza forms consistently", () => {
    expect(normalizeColor("أَزْرَق")).toBe("َزْرَق");
  });
});
