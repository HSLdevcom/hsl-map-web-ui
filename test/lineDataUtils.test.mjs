import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseLineNumber,
  parseTransportType,
  compareLineNameOrder,
} from "../src/utils/lineDataUtils.js";

test("parseLineNumber strips the city digit and leading zeros", () => {
  assert.equal(parseLineNumber("1055"), "55");
  assert.equal(parseLineNumber("2550B"), "550B");
  assert.equal(parseLineNumber("1004"), "4");
});

test("parseTransportType prefers the route mode", () => {
  assert.equal(
    parseTransportType({ lineId: "1055", routes: { nodes: [{ mode: "BUS" }] } }),
    "BUS"
  );
  assert.equal(parseTransportType({ lineId: "1004", routes: { nodes: [] } }), "TRAM");
  assert.equal(parseTransportType({ lineId: "1055", routes: { nodes: [] } }), "BUS");
});

test("compareLineNameOrder sorts by line number before city", () => {
  const lines = ["2055", "1055", "1004"].map((lineId) => ({ lineId }));
  assert.deepEqual(
    lines.sort(compareLineNameOrder).map((l) => l.lineId),
    ["1004", "1055", "2055"]
  );
});
