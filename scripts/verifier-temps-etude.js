#!/usr/bin/env node
/**
 * Vérificateur du temps d'étude et des durées de leçon
 *
 *   node scripts/verifier-temps-etude.js
 *
 *  1. moduleFromPath range bien une page dans son module, ou « hors-module ».
 *  2. Le rapprochement local/compte garde le maximum, sans rien additionner
 *     deux fois.
 *  3. Chaque durée de leçon a une forme que parseDuration (lib/planGenerator.js)
 *     lit en entier : « 40 min » ou « 2 h 15 min ». « 1 h 35 » serait lu 60 min.
 */
import assert from "node:assert/strict";
import { moduleFromPath, mergeModuleTime, totalStudySeconds, HORS_MODULE } from "../lib/studyTime.js";
import { CURRICULUM } from "../lib/curriculum.js";
import { WEB_CURRICULUM } from "../lib/webdev.js";
import { PMP_CURRICULUM } from "../lib/pmp.js";

assert.equal(moduleFromPath("/parcours/python"), "python");
assert.equal(moduleFromPath("/webdev/react-nextjs?lecon=2"), "react-nextjs");
assert.equal(moduleFromPath("/pmp/people"), "people");
assert.equal(moduleFromPath("/dashboard"), HORS_MODULE);
assert.equal(moduleFromPath("/parcours"), HORS_MODULE);

assert.deepEqual(mergeModuleTime({ a: 100, b: 5 }, { a: 40, c: 7 }), { a: 100, b: 5, c: 7 });
assert.equal(totalStudySeconds({ a: 100, b: 5, c: 7 }), 112);

const FORME = /^(\d+ min|\d+ h \d{2} min)$/;
let n = 0;
for (const cur of [CURRICULUM, WEB_CURRICULUM, PMP_CURRICULUM]) {
  for (const mod of cur) {
    for (const l of mod.lessons) {
      assert.match(l.duration, FORME, `${l.id} : durée « ${l.duration} »`);
      n++;
    }
  }
}
console.log(`OK — temps d'étude et ${n} durées de leçon vérifiés.`);
