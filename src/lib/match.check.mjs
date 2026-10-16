// 실행: node src/lib/match.check.mjs (Node 23.6+ 타입 스트리핑)
import assert from "node:assert/strict";
import { overlapLabel } from "./match.ts";

const t = (start_time, end_time) => ({ start_time, end_time });

assert.equal(overlapLabel([t(null, null), t(null, null)]), "종일");
assert.equal(overlapLabel([t("20:00:00", "23:00:00"), t(null, null)]), "20:00–23:00");
assert.equal(overlapLabel([t("19:00:00", "22:00:00"), t("21:00:00", "23:59:00")]), "21:00–22:00");
assert.equal(overlapLabel([t("13:00:00", "15:00:00"), t("20:00:00", "23:00:00")]), null);
assert.equal(overlapLabel([t("21:00:00", null), t(null, null)]), "21:00–24:00");
console.log("match ok");
