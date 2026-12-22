// Never serve incomplete or unreviewed V2 output via Netlify.
import assert from "node:assert/strict";
import { inventory, media } from "../v2/render.mjs";
assert.ok(
  inventory.every((item) => item.rights !== "review" && media[item.id]),
  "V2 pending media clearance, fidelity review and release approval",
);
