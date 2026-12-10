import * as vscode from "vscode";
import { execFile, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { isMarkdownPath, macOpenArgs, UNINSTALL_KEY, windowsCandidates } from "./core";

const DOWNLOAD_URL = "https://useitalics.com/?utm_source=vscode&utm_medium=extension&utm_campaign=open-in-italics";

export function activate(context: vscode.ExtensionContext): void {
  const item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  item.text = "$(link-external) Italics";
  item.tooltip = "Open in Italics";
  item.command = "italics.openInItalics";
  const refresh = () => {
    const uri = vscode.window.activeTextEditor?.document.uri;
    const show =
      vscode.workspace.getConfiguration("italics").get<boolean>("showStatusBarItem", true) &&
      uri?.scheme === "file" &&
      isMarkdownPath(uri.fsPath);
    if (show) item.show();
    else item.hide();
  };
  context.subscriptions.push(
    item,
    vscode.commands.registerCommand("italics.openInItalics", openInItalics),
    vscode.window.onDidChangeActiveTextEditor(refresh),
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration("italics.showStatusBarItem")) refresh();
    }),
  );
  refresh();
}

/**
 * Explorer passes (clicked, allSelected[]); the editor tab and title pass (uri, {groupId...});
 * the Command Palette, keybinding and status bar pass nothing, meaning the active editor.
 */
async function openInItalics(uri?: vscode.Uri, selected?: unknown): Promise<void> {
  const picked = Array.isArray(selected) && selected.length ? (selected as vscode.Uri[]) : [uri ?? vscode.window.activeTextEditor?.document.uri];
  const targets = picked.filter((u): u is vscode.Uri => !!u && isMarkdownPath(u.path));
  if (!targets.length) return;
  if (targets.some((u) => u.scheme !== "file")) {
    void vscode.window.showWarningMessage("Italics can only open files on this computer.");
    return;
  }
  // Save first so Italics opens what's on screen.
  for (const u of targets) {
    const doc = vscode.workspace.textDocuments.find((d) => d.uri.toString() === u.toString());
    if (doc?.isDirty && !(await doc.save())) return;
  }
  await launch(targets.map((u) => u.fsPath));
}

async function launch(files: string[]): Promise<void> {
  const customPath = vscode.workspace.getConfiguration("italics").get<string>("path", "").trim();
  if (process.platform === "win32") {
    const exe = windowsCandidates(customPath, await regQuery(), process.env.LOCALAPPDATA).find((p) => existsSync(p));
    if (!exe) return notInstalled(files);
    // Detached, so Italics outlives VS Code. No shell: paths may contain spaces, quotes or `&`.
    const child = spawn(exe, files, { detached: true, stdio: "ignore" });
    child.on("error", () => void notInstalled(files));
    child.unref();
  } else if (process.platform === "darwin") {
    execFile("open", macOpenArgs(customPath, files), (err) => {
      if (err) void notInstalled(files);
    });
  } else {
    void vscode.window.showInformationMessage("Italics is available for Windows and Mac.");
  }
}

function regQuery(): Promise<string> {
  return new Promise((resolve) => execFile("reg", ["query", UNINSTALL_KEY], (_err, stdout) => resolve(stdout ?? "")));
}

async function notInstalled(files: string[]): Promise<void> {
  const choice = await vscode.window.showWarningMessage(
    "Italics wasn't found. Install it, or point to where it is.",
    "Download Italics",
    "Set path",
  );
  if (choice === "Download Italics") {
    await vscode.env.openExternal(vscode.Uri.parse(DOWNLOAD_URL));
  } else if (choice === "Set path") {
    const picked = await vscode.window.showOpenDialog({
      canSelectMany: false,
      openLabel: "Use this Italics",
      filters: process.platform === "win32" ? { Italics: ["exe"] } : { Italics: ["app"] },
    });
    if (!picked?.length) return;
    await vscode.workspace.getConfiguration("italics").update("path", picked[0].fsPath, vscode.ConfigurationTarget.Global);
    await launch(files);
  }
}

export function deactivate(): void {}
