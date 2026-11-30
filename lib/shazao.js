'use strict';
// Finding Shazao and the command line that opens a file in it. No VS Code API here, so it can be tested with plain Node.

const path = require('path');

// Files Shazao opens (Markdown first; text, data and code it shows as they are).
const MARKDOWN = ['.md', '.markdown', '.mdown', '.mkd', '.mkdn', '.mdx'];
const OTHER = ['.txt', '.csv', '.tsv', '.tab', '.json', '.yaml', '.yml', '.toml', '.ini', '.log', '.xml', '.html', '.htm'];

function isMarkdown(file) {
    return MARKDOWN.includes(path.extname(file).toLowerCase());
}

function opens(file) {
    const ext = path.extname(file).toLowerCase();
    return MARKDOWN.includes(ext) || OTHER.includes(ext);
}

// %VAR% expanded (a setting may say %LOCALAPPDATA%\...), quotes around it taken away.
function expand(value, env) {
    const text = String(value || '').trim().replace(/^"(.*)"$/, '$1');
    return text.replace(/%([^%]+)%/g, (all, name) => {
        const key = Object.keys(env).find((k) => k.toLowerCase() === name.toLowerCase());
        return key ? env[key] : all;
    });
}

// The program in a registry command: "C:\...\Shazao-markdown.exe" "%1" -> C:\...\Shazao-markdown.exe
function programOfCommand(command) {
    const text = String(command || '').trim();
    if (!text) return '';
    if (text.startsWith('"')) {
        const end = text.indexOf('"', 1);
        return end > 1 ? text.slice(1, end) : '';
    }
    const exe = text.toLowerCase().indexOf('.exe');
    return exe > 0 ? text.slice(0, exe + 4) : text.split(/\s+/)[0];
}

// The registry keys (under HKCU\Software\Classes) where Shazao writes its own path when it is set as the default Markdown app,
// added to 打开方式, or to Explorer's menu (Shazao's 设置 ▸ 系统集成).
const REGISTRY_COMMANDS = [
    'Shazao.Markdown\\shell\\open\\command',
    'Applications\\Shazao-markdown.exe\\shell\\open\\command',
    'Applications\\Shazao-markdown-UPX.exe\\shell\\open\\command',
    'SystemFileAssociations\\.md\\shell\\Shazao.Open\\command',
];

// Where to look, in order: the setting, the registry, then the usual folders. `io` gives the machine: exists(file),
// registry(key) -> the key's default value or '', env.
function findExecutable(setting, io) {
    const tried = [];
    const consider = (file, from) => {
        if (!file) return null;
        tried.push(file);
        return io.exists(file) ? { file, from } : null;
    };
    if (setting) {
        const own = expand(setting, io.env);
        // a folder named: the program in it
        const found = consider(own.toLowerCase().endsWith('.exe') ? own : path.join(own, 'Shazao-markdown.exe'), 'setting');
        return found || { file: '', from: 'setting', tried };
    }
    for (const key of REGISTRY_COMMANDS) {
        const found = consider(programOfCommand(io.registry('HKCU\\Software\\Classes\\' + key)), 'registry');
        if (found) return found;
    }
    const env = io.env;
    const folders = [
        env.LOCALAPPDATA && path.join(env.LOCALAPPDATA, 'Programs', 'Shazao'),
        env.USERPROFILE && path.join(env.USERPROFILE, 'Downloads', 'yakoye-release', 'Shazao-markdown'),
        env.ProgramFiles && path.join(env.ProgramFiles, 'Shazao'),
    ].filter(Boolean);
    for (const folder of folders) {
        for (const name of ['Shazao-markdown.exe', 'Shazao-markdown-UPX.exe']) {
            const found = consider(path.join(folder, name), 'folder');
            if (found) return found;
        }
    }
    // the Microsoft Store version's command (an app execution alias)
    if (env.LOCALAPPDATA) {
        const found = consider(path.join(env.LOCALAPPDATA, 'Microsoft', 'WindowsApps', 'Shazao.exe'), 'store');
        if (found) return found;
    }
    return { file: '', from: '', tried };
}

// The arguments: the file, and --locked to open it read-only in a window of its own.
function argumentsFor(file, options) {
    const args = [];
    if (options && options.locked) args.push('--locked');
    args.push(file);
    return args;
}

module.exports = { MARKDOWN, OTHER, isMarkdown, opens, expand, programOfCommand, REGISTRY_COMMANDS, findExecutable, argumentsFor };
