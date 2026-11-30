'use strict';
// Plain Node tests of lib/shazao.js (no VS Code needed): node test/shazao.test.js
// (Without Node installed: set ELECTRON_RUN_AS_NODE=1 and run VS Code's Code.exe with this file.)

const assert = require('assert');
const path = require('path');
const s = require('../lib/shazao');

let passed = 0;
function check(name, fn) {
    fn();
    passed += 1;
    console.log('ok   ' + name);
}

check('Markdown files', () => {
    assert.ok(s.isMarkdown('C:\\a\\notes.MD') && s.isMarkdown('x.markdown') && !s.isMarkdown('x.txt'));
    assert.ok(s.opens('data.csv') && s.opens('a.yaml') && !s.opens('a.exe') && !s.opens('a.png'));
});

check('a registry command to its program', () => {
    assert.strictEqual(s.programOfCommand('"C:\\Program Files\\Shazao\\Shazao-markdown.exe" "%1"'), 'C:\\Program Files\\Shazao\\Shazao-markdown.exe');
    assert.strictEqual(s.programOfCommand('C:\\S\\Shazao-markdown.exe "%1"'), 'C:\\S\\Shazao-markdown.exe');
    assert.strictEqual(s.programOfCommand(''), '');
});

check('environment variables in the setting', () => {
    const env = { LOCALAPPDATA: 'C:\\Users\\u\\AppData\\Local' };
    assert.strictEqual(s.expand('%localappdata%\\Programs\\Shazao', env), 'C:\\Users\\u\\AppData\\Local\\Programs\\Shazao');
    assert.strictEqual(s.expand('"C:\\x\\Shazao-markdown.exe"', env), 'C:\\x\\Shazao-markdown.exe');
});

function machine(files, registry, env) {
    return { exists: (f) => files.includes(f), registry: (k) => registry[k] || '', env: env || {} };
}

check('the setting first (a file, or a folder)', () => {
    const io = machine(['D:\\tools\\Shazao-markdown.exe'], {});
    assert.strictEqual(s.findExecutable('D:\\tools\\Shazao-markdown.exe', io).file, 'D:\\tools\\Shazao-markdown.exe');
    assert.strictEqual(s.findExecutable('D:\\tools', io).file, path.join('D:\\tools', 'Shazao-markdown.exe'));
});

check('a setting that is wrong is not replaced by a guess', () => {
    const io = machine(['C:\\reg\\Shazao-markdown.exe'], { 'HKCU\\Software\\Classes\\Shazao.Markdown\\shell\\open\\command': '"C:\\reg\\Shazao-markdown.exe" "%1"' });
    const found = s.findExecutable('D:\\nowhere\\Shazao-markdown.exe', io);
    assert.strictEqual(found.file, '');
    assert.strictEqual(found.from, 'setting');
});

check('then where Shazao registered itself', () => {
    const io = machine(['C:\\reg\\Shazao-markdown.exe'], {
        'HKCU\\Software\\Classes\\Applications\\Shazao-markdown.exe\\shell\\open\\command': '"C:\\reg\\Shazao-markdown.exe" "%1"',
    });
    const found = s.findExecutable('', io);
    assert.strictEqual(found.file, 'C:\\reg\\Shazao-markdown.exe');
    assert.strictEqual(found.from, 'registry');
});

check('a registered program that was moved away is skipped', () => {
    const env = { USERPROFILE: 'C:\\Users\\u' };
    const release = path.join('C:\\Users\\u', 'Downloads', 'yakoye-release', 'Shazao-markdown', 'Shazao-markdown.exe');
    const io = machine([release], { 'HKCU\\Software\\Classes\\Shazao.Markdown\\shell\\open\\command': '"C:\\old\\Shazao-markdown.exe" "%1"' }, env);
    assert.strictEqual(s.findExecutable('', io).file, release);
});

check('the UPX build and the Store alias', () => {
    const env = { LOCALAPPDATA: 'C:\\L' };
    const upx = path.join('C:\\L', 'Programs', 'Shazao', 'Shazao-markdown-UPX.exe');
    assert.strictEqual(s.findExecutable('', machine([upx], {}, env)).file, upx);
    const store = path.join('C:\\L', 'Microsoft', 'WindowsApps', 'Shazao.exe');
    assert.strictEqual(s.findExecutable('', machine([store], {}, env)).file, store);
});

check('nothing found: empty, with what was tried', () => {
    const found = s.findExecutable('', machine([], {}, { LOCALAPPDATA: 'C:\\L' }));
    assert.strictEqual(found.file, '');
    assert.ok(found.tried.length >= 3);
});

check('the command line', () => {
    assert.deepStrictEqual(s.argumentsFor('C:\\a b\\n.md', {}), ['C:\\a b\\n.md']);
    assert.deepStrictEqual(s.argumentsFor('C:\\n.md', { locked: true }), ['--locked', 'C:\\n.md']);
});

console.log(`\n${passed} passed`);
