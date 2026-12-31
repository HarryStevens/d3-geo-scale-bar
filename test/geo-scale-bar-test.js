import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import {geoMercator} from "d3-geo";
import {select} from "d3-selection";
import {JSDOM} from "jsdom";
import * as d3 from "d3-geo-scale-bar";

test("geoScaleBar() has the expected defaults", () => {
  const s = d3.geoScaleBar();
  assert.equal(s.units(), "kilometers");
  assert.equal(s.radius(), 6371.0088);
  assert.equal(s.left(), 0);
  assert.equal(s.top(), 0);
  assert.equal(s.tickPadding(), 2);
  assert.equal(s.tickSize(), 4);
  assert.equal(s.zoomClamp(), true);
  assert.equal(s.zoomFactor(), 1);
});

test("Orientation methods are exported", () => {
  assert.equal(d3.geoScaleBottom(), 1);
  assert.equal(d3.geoScaleTop(), -1);
  const s = d3.geoScaleBar().orient(d3.geoScaleBottom);
  assert.equal(s.orient(), "bottom");
  s.orient(d3.geoScaleTop);
  assert.equal(s.orient(), "top");
});

test("Units objects are exported", () => {
  const feet = d3.geoScaleFeet;
  assert.equal(feet.units, "feet");
  assert.equal(feet.radius, 20902259.664);

  const kilometers = d3.geoScaleKilometers;
  assert.equal(kilometers.units, "kilometers");
  assert.equal(kilometers.radius, 6371.0088);

  const meters = d3.geoScaleMeters;
  assert.equal(meters.units, "meters");
  assert.equal(meters.radius, 6371008.8);

  const miles = d3.geoScaleMiles;
  assert.equal(miles.units, "miles");
  assert.equal(miles.radius, 3958.7613);

  const s = d3.geoScaleBar().units(feet);
  assert.equal(s.units(), "feet");
  assert.equal(s.radius(), 20902259.664);

  s.units(kilometers);
  assert.equal(s.units(), "kilometers");
  assert.equal(s.radius(), 6371.0088);

  s.units(meters);
  assert.equal(s.units(), "meters");
  assert.equal(s.radius(), 6371008.8);

  s.units(miles);
  assert.equal(s.units(), "miles");
  assert.equal(s.radius(), 3958.7613);
});

test("scaleBar.extent(extent) sets the extent explicitly", () => {
  const s = d3.geoScaleBar().extent([[0, 0], [100, 100]]);
  assert.deepEqual(s.extent(), [[0, 0], [100, 100]]);
});

test("scaleBar.size(size) sets the size explicitly and the extent implicitly", () => {
  const s = d3.geoScaleBar().size([100, 100]);
  assert.deepEqual(s.extent(), [[0, 0], [100, 100]]);
  assert.deepEqual(s.size(), [100, 100]);
});

test("scaleBar(selection) produces the expected result", () => {
  const bodyActual = (new JSDOM("<!DOCTYPE html><svg></svg>")).window.document.body;
  const bodyExpected = (new JSDOM(file("geo-scale-bar.html"))).window.document.body;

  const india = JSON.parse(file("data/india.json"));
  const size = [900, 600];
  const projection = geoMercator().fitSize(size, india);
  const s = d3.geoScaleBar()
      .size(size)
      .projection(projection)
      .distance(1000)
      .left(.1)
      .top(.1);

  const svg = select(bodyActual).select("svg").attr("width", size[0]).attr("height", size[1]);
  svg.append("g").call(s);
  assert.equal(bodyActual.outerHTML, bodyExpected.outerHTML);
});

test("Properly rounds decimal ticks", () => {
  const body = (new JSDOM("<!DOCTYPE html><svg></svg>")).window.document.body;

  const monaco = JSON.parse(file("data/monaco.json"));
  const size = 500;
  const projection = geoMercator().fitSize([size, size], monaco);

  const s = d3.geoScaleBar()
    .top(.1)
    .left(.01)
    .projection(projection)
    .size([size, size]);

  const svg = select(body).select("svg")
      .attr("width", size)
      .attr("height", size);

  const bar = svg.append("g")
      .call(s);

  const array = [];
  bar.selectAll(".tick").each(function(){
    array.push(+select(this).text())
  });

  assert.deepEqual(array, [0, 0.25, 0.5, 1]);
});

test("scaleBar.distance() gets distance after scale bar is appended", () => {
  const body = (new JSDOM("<!DOCTYPE html><svg></svg>")).window.document.body;

  const india = JSON.parse(file("data/india.json"));
  const size = [900, 600];
  const projection = geoMercator().fitSize(size, india);
  const s = d3.geoScaleBar()
      .size(size)
      .projection(projection)
      .distance(1000)
      .left(.1)
      .top(.1);

  const svg = select(body).select("svg").attr("width", size[0]).attr("height", size[1]);
  svg.append("g").call(s);

  assert.equal(s.distance(), 1000);
});

function file(file) {
  return readFileSync(new URL(file, import.meta.url), "utf8").replace(/\n\s*/mg, "");
}
