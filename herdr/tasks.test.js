const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { stripJsonc, loadTasks } = require("./tasks");

test("JSONC: comments and trailing commas go, string contents stay", () => {
  const src = '{\n  // note\n  "a": "x // y", /* c */ "u": "http://z",\n  "l": [1, 2,],\n}';
  assert.deepStrictEqual(JSON.parse(stripJsonc(src)), { a: "x // y", u: "http://z", l: [1, 2] });
});

test("npm scripts plus shell/process VS Code tasks; other task types skipped", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tasks-test-"));
  fs.writeFileSync(path.join(dir, "package.json"), '\uFEFF{"scripts":{"dev":"next dev"}}');
  fs.mkdirSync(path.join(dir, ".vscode"));
  fs.writeFileSync(
    path.join(dir, ".vscode", "tasks.json"),
    `{ // jsonc
      "tasks": [
        { "label": "serve", "type": "process", "command": "python", "args": ["-m", "http.server"] },
        { "label": "cc", "type": "cppbuild", "command": "cl.exe" },
      ],
    }`,
  );
  assert.deepStrictEqual(loadTasks(dir), [
    { name: "dev", cmd: "npm run dev" },
    { name: "serve", cmd: "python -m http.server" },
  ]);
  fs.rmSync(dir, { recursive: true });
});
