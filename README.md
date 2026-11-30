# Shazao Markdown for VS Code

[中文](#中文) · [English](#english)

## 中文

在 VS Code 里把正在编辑的 Markdown 文件交给 [沙枣（Shazao）](https://github.com/yakoye/Shazao-markdown) 打开：所见即所得地写、看大纲、导出，再回到 VS Code 写代码。沙枣是原生 Windows 程序，打开大文件也很快。

### 安装

先准备好沙枣本身：从 <https://github.com/yakoye/Shazao-markdown/releases/latest> 下载，放在任意文件夹（例如 `下载\yakoye-release\Shazao-markdown`）。

然后安装插件，三种方式任选一种：

1. **从 .vsix 文件安装（现在就能用）**
   1. 从 <https://github.com/yakoye/shazao-vscode/releases> 下载 `shazao-vscode-x.y.z.vsix`（或用别人发给你的 .vsix）。
   2. 打开 VS Code，按 `Ctrl+Shift+X` 打开「扩展」视图。
   3. 点「扩展」视图右上角的 **…**（更多操作）▸ **从 VSIX 安装…**，选中这个 .vsix 文件。
   4. 右下角提示「已完成安装扩展」即可，不用重启。
2. **用命令行安装**：在命令提示符或 PowerShell 里运行
   `code --install-extension 路径\shazao-vscode-0.1.0.vsix`
3. **从扩展市场安装（上架后）**：在「扩展」视图搜索 `Shazao`，点 **安装**。

装好后在「扩展」视图里能看到 **Shazao Markdown**。要卸载，在那里点它的齿轮 ▸ **卸载**。

### 在 VS Code 里使用

1. 在 VS Code 里打开一个 `.md` 文件。
2. 用下面任意一种方式在沙枣中打开它：
   - **编辑器右上角的按钮**（一张纸带一个箭头的小图标，只在 Markdown 文件上出现），点一下；
   - **快捷键** `Ctrl+Alt+M`（光标在 Markdown 编辑器里时）；
   - **右键**：在编辑区、编辑器标签页、或左侧资源管理器的文件上右键 ▸ **在 Shazao 中打开**；资源管理器里的 Markdown 文件还有 **在 Shazao 中只读打开**；
   - **命令面板**：`Ctrl+Shift+P`，输入 `Shazao`，选 **Shazao: 在 Shazao 中打开**。
3. 第一次用时，如果插件没找到沙枣，右下角会提示：点 **选择程序…**，选 `Shazao-markdown.exe`，之后就记住了（也可以点 **下载 Shazao**）。
4. 在沙枣里看、写完保存后，回到 VS Code，文件内容会自动更新。

文件有没保存的修改时会先保存（可在设置里关掉）。沙枣已经开着的话，文件在原来的窗口里以新标签页打开；同一个文件已打开就切过去。

除了 `.md`、`.markdown`，`.txt`、`.csv`、`.tsv`、`.json`、`.yaml` 等文本文件也能在资源管理器右键 ▸ **在 Shazao 中打开**。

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

### Install

Get Shazao itself first: download it from <https://github.com/yakoye/Shazao-markdown/releases/latest> and put it in any folder.

Then install the extension, one of:

1. **From a .vsix file (works now)**
   1. Download `shazao-vscode-x.y.z.vsix` from <https://github.com/yakoye/shazao-vscode/releases>.
   2. In VS Code press `Ctrl+Shift+X` (the Extensions view).
   3. Click **…** (More Actions) at the top right of the Extensions view ▸ **Install from VSIX…**, and choose the file.
   4. "Completed installing extension" appears at the bottom right; no restart needed.
2. **From the command line**: `code --install-extension path\to\shazao-vscode-0.1.0.vsix`
3. **From the Marketplace (once it is listed)**: search `Shazao` in the Extensions view and click **Install**.

To remove it: the Extensions view ▸ **Shazao Markdown** ▸ the gear ▸ **Uninstall**.

### Use

1. Open a `.md` file in VS Code.
2. Open it in Shazao, any of:

- **The button at the editor's top right** (Markdown files): opens the file in Shazao.
- **Right-click** in the editor, on a tab, or on a file in the Explorer ▸ **Open in Shazao**; Markdown files in the Explorer also have **Open in Shazao (read-only)**.
- **Keyboard**: `Ctrl+Alt+M` in a Markdown editor.
- **Command Palette**: **Shazao: Open in Shazao**.

3. The first time, if Shazao is not found, a message at the bottom right offers **Choose the program…**: pick `Shazao-markdown.exe` once and it is remembered (or **Download Shazao**).
4. Save in Shazao, come back to VS Code: the file there updates by itself.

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

## 发布到扩展市场 · Publishing to the Marketplace

1. 在 <https://marketplace.visualstudio.com/manage> 用微软账号建一个发布者（publisher），ID 用 `yakoye`，与 `package.json` 里的 `publisher` 一致。
   Create a publisher at that page with the ID `yakoye` (as `publisher` in `package.json`).
2. 在那个页面选 **New extension ▸ Visual Studio Code**，上传 `.vsix`。审核通过后，别人在 VS Code 的「扩展」视图里搜索 `Shazao` 就能安装。
   Choose **New extension ▸ Visual Studio Code** and upload the `.vsix`; once it is checked, anyone finds it by searching `Shazao`.

## 开发 · Development

- 测试 / tests: `node test/shazao.test.js`（没有 Node 时 / without Node: `set ELECTRON_RUN_AS_NODE=1` 后用 VS Code 的 `Code.exe` 运行）
- 真实 VS Code 端到端 / end to end in a real VS Code: `python test/e2e_vscode.py <Shazao-markdown.exe>`
- 打包 / package: `npx @vscode/vsce package`，或不用 Node / or without Node: `python tools/build_vsix.py` → `dist/*.vsix`
- 推送 `v*` 标签时 GitHub Actions 打包并附到 Release / a `v*` tag builds the .vsix and attaches it to a GitHub release.
