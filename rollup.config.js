import terser from "@rollup/plugin-terser";
import meta from "./package.json" with {type: "json"};

const banner = `// ${meta.homepage} v${meta.version} Copyright 2018 Harry Stevens`;

function output(format, minify) {
  const umd = format === "umd";
  return {
    format,
    file: `dist/${meta.name}${minify ? ".min" : ""}.${umd ? "js" : "mjs"}`,
    ...(umd && {name: "d3", extend: true, globals: {"d3-geo": "d3"}}),
    banner,
    plugins: minify ? [terser({format: {preamble: banner}})] : []
  };
}

export default {
  input: "src/index.js",
  external: ["d3-geo"],
  output: [output("es", false), output("es", true), output("umd", false), output("umd", true)]
};
