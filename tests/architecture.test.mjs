import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import ts from "typescript";

function files(dir) {
  return readdirSync(dir, { recursive: true })
    .map((name) => dir + "/" + name)
    .filter((path) => /\.(?:[mc]?[tj]sx?|css)$/.test(path));
}
test("each application, script and test module fits in 300 lines", () => {
  const paths = ["src", "scripts", "tests"].flatMap(files);
  paths.push(
    ...readdirSync(".").filter((p) => /\.(?:[mc]?[tj]sx?|css)$/.test(p)),
  );
  for (const path of paths) {
    const count = readFileSync(path, "utf8")
      .replace(/\n$/, "")
      .split("\n").length;
    assert(count <= 300, path + " has " + count + " lines");
  }
});

test("app contains layouts, imports, re-exports and literal route configuration only", () => {
  for (const path of files("src/app")) {
    if (path.endsWith("/layout.tsx")) continue;
    const source = ts.createSourceFile(
      path,
      readFileSync(path, "utf8"),
      ts.ScriptTarget.Latest,
    );
    assert(source.statements.length, path);
    for (const node of source.statements) {
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node))
        continue;
      assert(
        ts.isVariableStatement(node) &&
          node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword),
        path,
      );
      for (const { name, initializer } of node.declarationList.declarations) {
        assert(
          ["revalidate", "dynamic", "runtime", "maxDuration"].includes(
            name.getText(source),
          ),
          path,
        );
        assert(initializer && ts.isLiteralExpression(initializer), path);
      }
    }
  }
});
