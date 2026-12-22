// node scripts/test-design.mjs — checks that designs survive links and always make a valid watch.
import assert from "node:assert/strict";
import { OPTIONS, STARTS, decode, describe, distance, encode, surprise, toAppearance } from "../features/design/design.js";

for (const { name, design } of STARTS) assert.deepEqual(decode(encode(design)), design, name);
for (let i = 0; i < 5000; i++) {
  const d = surprise();
  assert.deepEqual(decode(encode(d)), d);
  const a = toAppearance(d);
  assert.equal(a.dial, OPTIONS.dial[d.dial].hex); // nothing fell back to a default
  assert.equal(a.hands, OPTIONS.hands[d.hands].value);
  assert.ok(describe(d).every(([, v]) => !/undefined|null/.test(v)));
}
for (const bad of [null, "", "1", "x".repeat(16), "1" + "z".repeat(15), "2" + encode(STARTS[0].design).slice(1), "1<script>alert(1)"]) assert.equal(decode(bad), null);
const d = STARTS[0].design;
assert.ok(distance(d, { appearance: toAppearance(d), sizeMm: 42 }) < 0.01);
console.log("designs: all checks passed");
