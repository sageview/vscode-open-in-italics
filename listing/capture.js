// Captures the VS Code listing shots (images/context-menu.png, title-button.png, demo.gif's first frames)
// from a throwaway VS Code profile, so they come out the same every time.
//
//   1. WORK = an empty scratch folder. Copy the sample docs into WORK/my-notes
//      (useitalics-app/docs/marketing/ms-store-assets_2026-11-24/sample-files/), and
//      listing/vscode-settings.json to WORK/ud/User/settings.json.
//   2. npx vsce package --out WORK/italics.vsix
//      code --user-data-dir WORK/ud --extensions-dir WORK/ex --install-extension WORK/italics.vsix
//   3. node listing/capture.js WORK OUT   (needs the playwright package; global install is fine)
//
// The Italics shots (italics-light/dark.png, the GIF's last frame) come from the Italics app; see CLAUDE.md.
const { _electron } = require(process.env.PLAYWRIGHT || "playwright");
const path = require("path");
const S = process.argv[2];
const OUT = process.argv[3];
const shot = async (app, file) => {
  const png = await app.evaluate(async ({ BrowserWindow }) => (await BrowserWindow.getAllWindows()[0].webContents.capturePage()).toPNG().toString("base64"));
  require("fs").writeFileSync(file, Buffer.from(png, "base64"));
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const app = await _electron.launch({
    executablePath: "C:/Users/dan/AppData/Local/Programs/Microsoft VS Code/Code.exe",
    args: [
      path.join(S, "my-notes"),
      `--user-data-dir=${path.join(S, "ud")}`,
      `--extensions-dir=${path.join(S, "ex")}`,
      "--skip-welcome",
      "--skip-release-notes",
      "--disable-workspace-trust",
      "--new-window",
    ],
  });
  const page = await app.firstWindow();
  await app.evaluate(({ BrowserWindow }) => {
    const w = BrowserWindow.getAllWindows()[0];
    w.unmaximize();
    w.setContentSize(1280, 800);
    w.center();
  });
  await page.waitForSelector(".explorer-folders-view .monaco-list-row", { timeout: 60000 });
  await sleep(2500);

  // Open the file from the Explorer.
  const row = page.locator('.explorer-folders-view .monaco-list-row[aria-label^="product-launch-plan.md"]');
  await row.click();
  await sleep(2000);
  await page.mouse.move(640, 500);
  await sleep(500);
  await shot(app, path.join(OUT, "frame-1-editor.png"));

  // Title button hover: shows the tooltip with the shortcut.
  const btn = page.locator('.editor-actions .action-label.codicon-link-external').first();
  await btn.hover();
  await sleep(1800);
  await shot(app, path.join(OUT, "title-button.png"));
  // The button's box in captured pixels, for the red ring drawn by listing/annotate.py.
  const box = await btn.evaluate((el) => {
    const r = el.getBoundingClientRect(), k = window.devicePixelRatio;
    return { x: r.x * k, y: r.y * k, w: r.width * k, h: r.height * k };
  });
  require("fs").writeFileSync(path.join(OUT, "title-button.json"), JSON.stringify(box));

  // Explorer right-click menu.
  await page.mouse.move(640, 500);
  await sleep(400);
  await row.click({ button: "right" });
  await sleep(1000);
  const item = page.locator('.context-view .action-label', { hasText: "Open in Italics" }).first();
  await item.hover();
  await sleep(700);
  await shot(app, path.join(OUT, "context-menu.png"));
  await page.keyboard.press("Escape");
  await app.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
