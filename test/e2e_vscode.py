"""A real VS Code (an isolated profile and extensions folder) with the packaged extension: a Markdown file opened, Ctrl+Alt+M,
and Shazao's window shows that file. Usage: python test/e2e_vscode.py <Shazao-markdown.exe> [Code.exe]
Uses real keyboard input: leave the mouse and keyboard alone while it runs."""
import ctypes
import ctypes.wintypes as wt
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
user32 = ctypes.windll.user32
EnumProc = ctypes.WINFUNCTYPE(wt.BOOL, wt.HWND, wt.LPARAM)


def windows(title_part=None, klass=None):
    found = []

    def cb(hwnd, _):
        if not user32.IsWindowVisible(hwnd):
            return True
        title = ctypes.create_unicode_buffer(512)
        user32.GetWindowTextW(hwnd, title, 512)
        name = ctypes.create_unicode_buffer(128)
        user32.GetClassNameW(hwnd, name, 128)
        if (title_part is None or title_part in title.value) and (klass is None or name.value == klass):
            found.append((hwnd, title.value))
        return True

    user32.EnumWindows(EnumProc(cb), 0)
    return found


def key_combo(*vks):
    for vk in vks:
        user32.keybd_event(vk, 0, 0, 0)
    for vk in reversed(vks):
        user32.keybd_event(vk, 0, 2, 0)


def main():
    shazao = os.path.abspath(sys.argv[1])
    code = sys.argv[2] if len(sys.argv) > 2 else os.path.expandvars(r'%LOCALAPPDATA%\Programs\Microsoft VS Code\Code.exe')
    cli = os.path.join(os.path.dirname(code), 'bin', 'code.cmd')
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'build_vsix.py')], check=True)
    vsix = os.path.join(ROOT, 'dist', 'shazao-vscode-' + json.load(open(os.path.join(ROOT, 'package.json'), encoding='utf-8'))['version'] + '.vsix')
    work = tempfile.mkdtemp(prefix='shazao-vscode-e2e-')
    data, exts = os.path.join(work, 'data'), os.path.join(work, 'ext')
    os.makedirs(os.path.join(data, 'User'))
    json.dump({'shazao.executablePath': shazao, 'workbench.startupEditor': 'none', 'security.workspace.trust.enabled': False,
               'update.mode': 'none', 'telemetry.telemetryLevel': 'off', 'workbench.tips.enabled': False},
              open(os.path.join(data, 'User', 'settings.json'), 'w'))
    results = []

    def check(name, ok, detail=''):
        results.append(ok)
        print(('ok   ' if ok else 'FAIL ') + name + ('' if ok else f'  {detail}'), flush=True)

    out = subprocess.run(['cmd', '/c', cli, '--user-data-dir', data, '--extensions-dir', exts, '--install-extension', vsix],
                         capture_output=True, text=True, timeout=120)
    check('the .vsix installs', 'successfully installed' in (out.stdout + out.stderr).lower(), out.stdout + out.stderr)
    out = subprocess.run(['cmd', '/c', cli, '--user-data-dir', data, '--extensions-dir', exts, '--list-extensions', '--show-versions'],
                         capture_output=True, text=True, timeout=60)
    check('listed as yakoye.shazao-vscode', 'yakoye.shazao-vscode@' in out.stdout, out.stdout)

    doc = os.path.join(work, 'vscode-试一下.md')
    open(doc, 'w', encoding='utf-8').write('# 从 VS Code 打开\n\n正文。\n')
    before = {h for h, _ in windows(klass='Shazao.MainWindow')}
    vs = subprocess.Popen([code, '--user-data-dir', data, '--extensions-dir', exts, '--new-window', '--disable-workspace-trust', doc])
    try:
        hwnd = None
        for _ in range(80):
            found = [h for h, t in windows('vscode-试一下.md') if 'Visual Studio Code' in t]
            if found:
                hwnd = found[0]
                break
            time.sleep(0.25)
        check('VS Code shows the file', bool(hwnd))
        if hwnd:
            time.sleep(3)  # the extensions start
            user32.ShowWindow(hwnd, 9)
            user32.SetForegroundWindow(hwnd)
            time.sleep(0.5)
            # a fresh profile's welcome (sign-in) dialog: Esc closes it; Ctrl+1 puts the keys in the editor
            for _ in range(2):
                key_combo(0x1B)
                time.sleep(0.4)
            key_combo(0x11, 0x31)
            time.sleep(0.5)
            key_combo(0x11, 0x12, 0x4D)  # Ctrl+Alt+M
            opened = None
            for _ in range(80):  # a window showing the file (its title follows once the file is read)
                titled = [(h, t) for h, t in windows('vscode-试一下.md', 'Shazao.MainWindow')]
                if titled:
                    opened = titled[0]
                    break
                time.sleep(0.25)
            check('Ctrl+Alt+M: Shazao opens the file', bool(opened) and 'vscode-试一下.md' in opened[1], opened)
            if not opened and os.environ.get('E2E_SHOT'):
                from PIL import ImageGrab
                r = wt.RECT(); user32.GetWindowRect(hwnd, ctypes.byref(r))
                ImageGrab.grab((r.left, r.top, r.right, r.bottom), all_screens=True).save(os.environ['E2E_SHOT'])
                print('foreground is VS Code:', user32.GetForegroundWindow() == hwnd)
            if opened and opened[0] not in before:
                user32.PostMessageW(opened[0], 0x0010, 0, 0)  # WM_CLOSE: this test's window only
    finally:
        vs.terminate()
        time.sleep(1)
        subprocess.run(['taskkill', '/PID', str(vs.pid), '/T', '/F'], capture_output=True)
        shutil.rmtree(work, ignore_errors=True)
    print(f'\n{sum(results)}/{len(results)} passed')
    return 0 if all(results) else 1


if __name__ == '__main__':
    sys.exit(main())
