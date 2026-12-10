import { test } from "node:test";
import * as assert from "node:assert/strict";
import { cleanPath, isMarkdownPath, macOpenArgs, parseRegValue, windowsCandidates } from "../core";

// Real `reg query` output from an Italics 0.3.1 install.
const REG = `
HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Italics
    MainBinaryName    REG_SZ    italics.exe
    DisplayName    REG_SZ    Italics
    InstallLocation    REG_SZ    "C:\\Users\\dan\\AppData\\Local\\Italics"
    NoModify    REG_DWORD    0x1
`;

test("isMarkdownPath matches exactly the app's extensions, any case", () => {
  for (const p of ["a.md", "B.MD", "c.markdown", "d.mdown", "e.mkd", "C:\\x y\\f&g.Md"]) assert.ok(isMarkdownPath(p), p);
  for (const p of ["a.txt", "a.mdx", "a.md.bak", "md", "a.mdwn"]) assert.ok(!isMarkdownPath(p), p);
});

test("parseRegValue strips the installer's quotes and ignores missing values", () => {
  assert.equal(parseRegValue(REG, "InstallLocation"), "C:\\Users\\dan\\AppData\\Local\\Italics");
  assert.equal(parseRegValue(REG, "MainBinaryName"), "italics.exe");
  assert.equal(parseRegValue(REG, "Missing"), undefined);
  assert.equal(parseRegValue("", "InstallLocation"), undefined);
});

test("windowsCandidates: setting first, then registry, then the default folder", () => {
  assert.deepEqual(windowsCandidates("D:\\Apps\\italics.exe", REG, "C:\\LAD"), [
    "D:\\Apps\\italics.exe",
    "C:\\Users\\dan\\AppData\\Local\\Italics\\italics.exe",
    "C:\\LAD\\Italics\\italics.exe",
  ]);
  assert.deepEqual(windowsCandidates("", "", "C:\\LAD"), ["C:\\LAD\\Italics\\italics.exe"]);
  assert.deepEqual(windowsCandidates("", "", undefined), []);
});

test("cleanPath drops the quotes Windows' Copy as path adds", () => {
  assert.equal(cleanPath(' "C:\\Apps\\italics.exe" '), "C:\\Apps\\italics.exe");
  assert.equal(cleanPath("/Applications/Italics.app"), "/Applications/Italics.app");
  assert.equal(cleanPath(""), "");
});

test("macOpenArgs uses the bundle ID unless a path is set", () => {
  assert.deepEqual(macOpenArgs("", ["/a b.md", "/c.md"]), ["-b", "com.sageview.italics", "/a b.md", "/c.md"]);
  assert.deepEqual(macOpenArgs("/Apps/Italics.app", ["/a.md"]), ["-a", "/Apps/Italics.app", "/a.md"]);
});
