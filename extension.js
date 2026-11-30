'use strict';
// Shazao for VS Code: open the Markdown file you are editing in Shazao, the native Windows Markdown editor.

const vscode = require('vscode');
const childProcess = require('child_process');
const fs = require('fs');
const shazao = require('./lib/shazao');

const zh = () => (vscode.env.language || '').toLowerCase().startsWith('zh');
const say = (chinese, english) => (zh() ? chinese : english);

// HKCU\...'s default value, '' when the key is not there.
function readRegistry(key) {
    if (process.platform !== 'win32') return '';
    try {
        const out = childProcess.execFileSync('reg', ['query', key, '/ve'], { encoding: 'utf8', windowsHide: true, timeout: 3000 });
        const line = out.split(/\r?\n/).find((l) => /REG_(EXPAND_)?SZ/.test(l));
        return line ? line.replace(/^.*?REG_(EXPAND_)?SZ\s+/, '').trim() : '';
    } catch {
        return '';
    }
}

function machine() {
    return { exists: (file) => { try { return fs.statSync(file).isFile(); } catch { return false; } }, registry: readRegistry, env: process.env };
}

async function chooseExecutable() {
    const picked = await vscode.window.showOpenDialog({
        canSelectMany: false,
        openLabel: say('用这个 Shazao', 'Use this Shazao'),
        filters: { [say('程序', 'Programs')]: ['exe'] },
        title: say('选择 Shazao-markdown.exe', 'Choose Shazao-markdown.exe'),
    });
    if (!picked || !picked.length) return '';
    const file = picked[0].fsPath;
    await vscode.workspace.getConfiguration('shazao').update('executablePath', file, vscode.ConfigurationTarget.Global);
    return file;
}

async function executable() {
    const setting = vscode.workspace.getConfiguration('shazao').get('executablePath') || '';
    const found = shazao.findExecutable(setting, machine());
    if (found.file) return found.file;
    const download = say('下载 Shazao', 'Download Shazao');
    const choose = say('选择程序…', 'Choose the program…');
    const message = setting
        ? say(`找不到设置里的 Shazao：${setting}`, `Shazao was not found where the setting says: ${setting}`)
        : say('没有找到 Shazao。可以选择 Shazao-markdown.exe，或者先下载。', 'Shazao was not found. Choose Shazao-markdown.exe, or download it first.');
    const answer = await vscode.window.showWarningMessage(message, choose, download);
    if (answer === choose) return chooseExecutable();
    if (answer === download) vscode.env.openExternal(vscode.Uri.parse('https://github.com/yakoye/Shazao-markdown/releases/latest'));
    return '';
}

// The file to open: the one clicked in the explorer or on a tab, else the active editor's.
function targetOf(resource) {
    if (resource instanceof vscode.Uri) return resource;
    const editor = vscode.window.activeTextEditor;
    return editor ? editor.document.uri : undefined;
}

async function open(resource, options) {
    if (process.platform !== 'win32') {
        vscode.window.showInformationMessage(say('Shazao 只有 Windows 版。', 'Shazao runs on Windows only.'));
        return;
    }
    const uri = targetOf(resource);
    if (!uri || uri.scheme !== 'file') {
        vscode.window.showInformationMessage(say('先保存这个文件，再在 Shazao 中打开。', 'Save the file first, then open it in Shazao.'));
        return;
    }
    // what is typed and not saved goes to the file first, so Shazao shows it (shazao.saveBeforeOpen)
    const document = vscode.workspace.textDocuments.find((d) => d.uri.toString() === uri.toString());
    if (document && document.isDirty && vscode.workspace.getConfiguration('shazao').get('saveBeforeOpen', true)) await document.save();
    const program = await executable();
    if (!program) return;
    try {
        const child = childProcess.spawn(program, shazao.argumentsFor(uri.fsPath, options), { detached: true, stdio: 'ignore', windowsHide: false });
        child.on('error', (error) => vscode.window.showErrorMessage(say(`无法启动 Shazao：${error.message}`, `Could not start Shazao: ${error.message}`)));
        child.unref();
    } catch (error) {
        vscode.window.showErrorMessage(say(`无法启动 Shazao：${error.message}`, `Could not start Shazao: ${error.message}`));
    }
}

function activate(context) {
    context.subscriptions.push(
        vscode.commands.registerCommand('shazao.open', (resource) => open(resource, {})),
        vscode.commands.registerCommand('shazao.openLocked', (resource) => open(resource, { locked: true })),
        vscode.commands.registerCommand('shazao.chooseExecutable', chooseExecutable),
    );
}

function deactivate() {}

module.exports = { activate, deactivate };
