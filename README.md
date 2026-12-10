# Open Markdown in Italics

Open the Markdown file you're working on in [Italics](https://useitalics.com/?utm_source=vscode&utm_medium=extension&utm_campaign=open-in-italics), a desktop app that shows Markdown as a formatted document you can read and edit.

**This extension launches the Italics desktop app, which you install separately** from [useitalics.com](https://useitalics.com/?utm_source=vscode&utm_medium=extension&utm_campaign=open-in-italics). Viewing Markdown as clean documents is always free. There's a free trial of editing Markdown in WYSIWYG. Italics runs on Windows and Mac.

![Right-click a Markdown file, choose Open in Italics, and the file opens in Italics](images/demo.gif)

## How to use it

Any of these opens the current Markdown file in Italics:

* Right-click the file in the Explorer, or its editor tab, and choose **Open in Italics**.
* Click the **Open in Italics** button at the top right of the editor.
* Click **Italics** in the status bar.
* Press **Ctrl+K I** (**Cmd+K I** on Mac).
* Run **Italics: Open in Italics** from the Command Palette.

Select several Markdown files in the Explorer to open them all. Each one gets its own tab in Italics.

![Open in Italics in the Explorer's right-click menu](images/context-menu.png)

![The Open in Italics button at the top right of a Markdown file](images/title-button.png)

The same file in Italics, in the light and dark themes:

![A Markdown file in Italics, light theme](images/italics-light.png)

![A Markdown file in Italics, dark theme](images/italics-dark.png)

## Good to know

* Unsaved changes are saved first, so Italics opens what you see.
* If Italics is already open, the file opens as a new tab there.
* Saved edits made in either app show up in the other.
* Supported files: `.md`, `.markdown`, `.mdown`, `.mkd`.
* Italics opens files on your own computer only. In a Remote-SSH, WSL, container or Codespaces window, the extension tells you so instead.

## Requirements

Windows or Mac, with Italics installed. The extension finds Italics on its own; if you installed it somewhere unusual, set `italics.path`.

## Settings

| Setting                     | Default | What it does                                                                                         |
| --------------------------- | ------- | ---------------------------------------------------------------------------------------------------- |
| `italics.path`              | (empty) | Where the Italics app is (Windows: `italics.exe`, Mac: `Italics.app`). Empty finds it automatically. |
| `italics.showStatusBarItem` | on      | Shows the Italics item in the status bar when a Markdown file is open.                               |

## Privacy

This extension collects no data and makes no network requests. All it does is start Italics with the file you chose.

## Feedback

Found a problem? [Open an issue](https://github.com/sageview/vscode-open-in-italics/issues).
