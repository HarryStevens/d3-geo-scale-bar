import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import {runInNewContext} from "node:vm";
import {geoDistance, geoMercator} from "d3-geo";
import {select} from "d3-selection";
import {JSDOM} from "jsdom";
import * as source from "../src/index.js";

for (const suffix of ["", ".min"]) {
  const path = `../dist/d3-geo-scale-bar${suffix}`;

  test(`${path}.mjs exports the public API`, async () => {
    const api = await import(`${path}.mjs`);
    assert.deepEqual(Object.keys(api), Object.keys(source));
    assert.equal(api.geoScaleBar().units(), "kilometers");
  });

  test(`${path}.js extends the existing d3 global and renders a scale bar`, () => {
    const d3 = {geoDistance};
    const context = {d3};
    runInNewContext(readFileSync(new URL(`${path}.js`, import.meta.url), "utf8"), context);
    assert.equal(context.d3, d3);
    assert.equal(d3.geoDistance, geoDistance);
    const svg = new JSDOM("<svg></svg>").window.document.querySelector("svg");
    select(svg).call(d3.geoScaleBar().projection(geoMercator()).size([640, 480]));
    assert.equal(svg.querySelector(".label").textContent, "Kilometers");
    assert.equal(svg.querySelectorAll(".tick").length, 4);
  });
}
