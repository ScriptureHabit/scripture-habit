import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const typeDocPath = resolve("node_modules/typedoc/dist/node-utils.js");
const source = readFileSync(typeDocPath, "utf8");
const outdatedCall = `return mini.set.some((row) => mini.matchOne(
        childPath,
        row,
        /* partial */
        true
      ));`;

if (source.includes('return mini.match(childPath.join("/"), true);')) {
  process.exit(0);
}

if (source.includes("return mini.match(childPath, true);")) {
  writeFileSync(
    typeDocPath,
    source.replace(
      "return mini.match(childPath, true);",
      'return mini.match(childPath.join("/"), true);'
    )
  );
  process.exit(0);
}

if (!source.includes(outdatedCall)) {
  throw new Error(`Could not find TypeDoc's expected minimatch call in ${typeDocPath}`);
}

writeFileSync(
  typeDocPath,
  source.replace(outdatedCall, 'return mini.match(childPath.join("/"), true);')
);
