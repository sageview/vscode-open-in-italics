// Pure logic (no `vscode` import) so it can be unit-tested with node:test.
import * as path from "node:path";

/** The extensions Italics itself accepts (`is_md_file` in the app). */
export const MD_EXTS = [".md", ".markdown", ".mdown", ".mkd"];

export const BUNDLE_ID = "com.sageview.italics"; // the Mac build's id (useitalics-app src-tauri/tauri.macos.conf.json), not the Windows one
export const UNINSTALL_KEY = "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Italics";

export function isMarkdownPath(p: string): boolean {
  const lower = p.toLowerCase();
  return MD_EXTS.some((e) => lower.endsWith(e));
}

/** Trims and drops surrounding quotes (Windows "Copy as path" adds them; so does the installer's registry value). */
export function cleanPath(p: string): string {
  return p.trim().replace(/^"(.*)"$/, "$1");
}

/** One value from `reg query` output (`    Name    REG_SZ    value`). The installer quotes InstallLocation. */
export function parseRegValue(output: string, name: string): string | undefined {
  const m = output.match(new RegExp(`^\\s*${name}\\s+REG_\\w+\\s+(.*)$`, "m"));
  return (m && cleanPath(m[1])) || undefined;
}

/** Where to look for italics.exe, in order: the user's setting, the installer's registry key, the default install folder. */
export function windowsCandidates(customPath: string, regOutput: string, localAppData: string | undefined): string[] {
  const list: string[] = [];
  if (customPath) list.push(customPath);
  const dir = parseRegValue(regOutput, "InstallLocation");
  const bin = parseRegValue(regOutput, "MainBinaryName");
  if (dir && bin) list.push(path.win32.join(dir, bin));
  if (localAppData) list.push(path.win32.join(localAppData, "Italics", "italics.exe"));
  return list;
}

/** The `open` arguments on a Mac: by bundle ID (finds the app wherever it's installed) unless the user set a path. */
export function macOpenArgs(customPath: string, files: string[]): string[] {
  return customPath ? ["-a", customPath, ...files] : ["-b", BUNDLE_ID, ...files];
}
