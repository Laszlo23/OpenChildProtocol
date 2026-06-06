import { describe, expect, test } from "bun:test";
import { OCPP_VERSION } from "../src/index";
import caseSchema from "../schemas/case.json";
import documentSchema from "../schemas/document.json";

describe("OCPP conformance", () => {
  test("version is defined", () => {
    expect(OCPP_VERSION).toBe("0.1.0");
  });

  test("case schema has required fields", () => {
    expect(caseSchema.required).toContain("id");
    expect(caseSchema.required).toContain("title");
  });

  test("document schema requires contentHash pattern", () => {
    const hashProp = documentSchema.properties.contentHash as { pattern: string };
    expect(hashProp.pattern).toBe("^[a-f0-9]{64}$");
  });

  test("document schema trust score verification statuses", () => {
    const statuses =
      documentSchema.definitions.TrustScore.properties.verificationStatus.enum;
    expect(statuses).toContain("court_confirmed");
    expect(statuses).toContain("lawyer_uploaded");
  });
});
