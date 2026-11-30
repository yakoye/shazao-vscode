# Shazao Markdown for VS Code

[中文](#中文) · [English](#english)

## 中文

在 VS Code 里把正在编辑的 Markdown 文件交给 [沙枣（Shazao）](https://github.com/yakoye/Shazao-markdown) 打开：所见即所得地写、看大纲、导出，再回到 VS Code 写代码。沙枣是原生 Windows 程序，打开大文件也很快。

### 怎么用

- **编辑器右上角的按钮**：打开 Markdown 文件时出现，点一下就在沙枣中打开。
- **右键**：编辑区、标签页、资源管理器里的文件，右键 ▸ **在 Shazao 中打开**；资源管理器里的 Markdown 文件还有 **在 Shazao 中只读打开**。
- **快捷键**：Markdown 编辑器里按 `Ctrl+Alt+M`。
- **命令面板**：`Ctrl+Shift+P` ▸ **Shazao: 在 Shazao 中打开**。

文件有没保存的修改时会先保存（可在设置里关掉）。沙枣已经开着的话，文件在原来的窗口里以新标签页打开；同一个文件已打开就切过去。

除了 `.md`、`.markdown`，`.txt`、`.csv`、`.tsv`、`.json`、`.yaml` 等文本文件也能在沙枣中打开（CSV 会按列对齐）。

### 找到沙枣

不用设置：插件会依次查找沙枣在系统里登记的位置（设为默认 Markdown 应用、「打开方式」、资源管理器右键菜单）、`%LOCALAPPDATA%\Programs\Shazao`、`下载\yakoye-release\Shazao-markdown`、`Program Files\Shazao`、应用商店版。找不到时会让你选一次 `Shazao-markdown.exe`，之后就记住了。

也可以在设置里填 **Shazao: Executable Path**（`shazao.executablePath`），支持 `%LOCALAPPDATA%` 这样的环境变量，填文件夹也行。

### 设置

| 设置 | 默认 | 说明 |
| --- | --- | --- |
| `shazao.executablePath` | 空（自动查找） | `Shazao-markdown.exe` 的路径或所在文件夹 |
| `shazao.saveBeforeOpen` | 开 | 打开前先保存，让沙枣显示刚输入的内容 |

### 要求

Windows 10 / 11，已下载沙枣：<https://github.com/yakoye/Shazao-markdown/releases/latest>。

## English

Open the Markdown file you are editing in VS Code in [Shazao](https://github.com/yakoye/Shazao-markdown), a fast native Windows Markdown editor: write it as it looks, browse its outline, export it, then come back to VS Code for the code.

### Use

- **The button at the editor's top right** (Markdown files): opens the file in Shazao.
- **Right-click** in the editor, on a tab, or on a file in the Explorer ▸ **Open in Shazao**; Markdown files in the Explorer also have **Open in Shazao (read-only)**.
- **Keyboard**: `Ctrl+Alt+M` in a Markdown editor.
- **Command Palette**: **Shazao: Open in Shazao**.

Unsaved changes are saved first (a setting turns this off). When Shazao is already open, the file opens as a tab in its window; a file already open there is brought forward.

Besides `.md` and `.markdown`, text files such as `.txt`, `.csv`, `.tsv`, `.json`, `.yaml` open too (CSV with its columns aligned).

### Finding Shazao

Nothing to set: the extension looks where Shazao registered itself (default Markdown app, Open with, the Explorer menu), then `%LOCALAPPDATA%\Programs\Shazao`, `Downloads\yakoye-release\Shazao-markdown`, `Program Files\Shazao`, and the Microsoft Store version. If it is not found, you choose `Shazao-markdown.exe` once and it is remembered.

Or set **Shazao: Executable Path** (`shazao.executablePath`) — environment variables like `%LOCALAPPDATA%` work, and a folder is fine.

### Settings

| Setting | Default | |
| --- | --- | --- |
| `shazao.executablePath` | empty (found by itself) | the path of `Shazao-markdown.exe`, or its folder |
| `shazao.saveBeforeOpen` | on | save before opening, so Shazao shows what you typed |

### Requirements

Windows 10 / 11 and Shazao: <https://github.com/yakoye/Shazao-markdown/releases/latest>.

## 开发 · Development

- 测试 / tests: `node test/shazao.test.js`（没有 Node 时 / without Node: `set ELECTRON_RUN_AS_NODE=1` 后用 VS Code 的 `Code.exe` 运行）
- 真实 VS Code 端到端 / end to end in a real VS Code: `python test/e2e_vscode.py <Shazao-markdown.exe>`
- 打包 / package: `npx @vscode/vsce package`，或不用 Node / or without Node: `python tools/build_vsix.py` → `dist/*.vsix`
- 推送 `v*` 标签时 GitHub Actions 打包并附到 Release / a `v*` tag builds the .vsix and attaches it to a GitHub release.
