const { babel } = require("@rollup/plugin-babel");

module.exports = {
  input: "index.js",
  output: {
    extend: true,
    file: "build/d3-geo-scale-bar.js",
    format: "umd",
    name: "d3"
  },
  plugins: [
    babel({
      babelHelpers: "bundled",
      exclude: "node_modules/**"
    })
  ]
};
