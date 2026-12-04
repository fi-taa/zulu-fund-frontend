import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import WarningBox from "./WarningBox";

describe("WarningBox — advisory decision warnings", () => {
  it("renders the warnings with advisory copy, labelled as a check before deciding", () => {
    const html = renderToStaticMarkup(createElement(WarningBox, {
      warnings: [
        "Appraised value (ETB 800,000) is below the requested amount (ETB 1,000,000)",
        "Loan-to-value against the appraised value is 93.8%, above the product cap of 80%",
      ],
    }));
    expect(html).toContain("Check before deciding");
    expect(html).toContain("Appraised value (ETB 800,000) is below the requested amount (ETB 1,000,000)");
    expect(html).toContain("93.8%, above the product cap of 80%");
    expect(html).toContain("advisory");
    expect(html).toContain("The officer still decides");
    expect(html).toContain('role="alert"');
    // Cycle 16: no aria-label duplicating the h2 — the same words as
    // both the live region's name and its heading risk being announced
    // twice. The h2 is the label; the alert content is announced once.
    expect(html).not.toContain("aria-label");
  });

  it("renders nothing when the list is empty", () => {
    expect(renderToStaticMarkup(createElement(WarningBox, { warnings: [] }))).toBe("");
  });

  // Cycle 26: the Cycle 25 affordability warning, verbatim as the
  // server returns it for the live ZT-1007 case (ETB 7,201.01/mo is
  // 72.0% of ETB 10,000 income, above the 50% cap) — the exact
  // figures and the advisory copy must render, not just any warning.
  it("renders the affordability warning verbatim with its figures", () => {
    const html = renderToStaticMarkup(createElement(WarningBox, {
      warnings: [
        "Monthly payment (ETB 7,201.01) is 72.0% of monthly income (ETB 10,000), above the 50% affordability cap",
      ],
    }));
    expect(html).toContain("Check before deciding");
    expect(html).toContain("Monthly payment (ETB 7,201.01) is 72.0% of monthly income (ETB 10,000), above the 50% affordability cap");
    expect(html).toContain("advisory");
    expect(html).toContain("The officer still decides");
    expect(html).toContain('role="alert"');
  });

  it("renders nothing when warnings are missing", () => {
    expect(renderToStaticMarkup(createElement(WarningBox, { warnings: undefined as unknown as string[] }))).toBe("");
  });
});
