const fs = require("node:fs"),
  { AR } = require("js-aruco2");
const name = "ARUCO_MIP_36h12",
  id = 25;
const target = {
  nBits: 36,
  tau: 5,
  codeList: [AR.DICTIONARIES[name].codeList[id]],
  mm: 110,
};
fs.cpSync("src", "docs", { recursive: true });
fs.writeFileSync("docs/target.json", JSON.stringify(target));
fs.writeFileSync("print/marker.svg", new AR.Dictionary(name).generateSVG(id));
fs.copyFileSync("node_modules/js-aruco2/LICENSE.txt", "docs/LICENSE.txt");
require("esbuild").buildSync({
  entryPoints: ["src/app.js"],
  bundle: true,
  minify: true,
  outfile: "docs/app.js",
  target: "safari15",
});
fs.writeFileSync("docs/.nojekyll", "");
