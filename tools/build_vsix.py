"""Build dist/shazao-vscode-<version>.vsix without Node: the extension's files under extension/, the manifest and the content
types, as `vsce package` lays them out (the release workflow uses vsce itself). Usage: python tools/build_vsix.py"""
import json
import os
import zipfile
from xml.sax.saxutils import escape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ['package.json', 'package.nls.json', 'package.nls.zh-cn.json', 'extension.js', 'lib/shazao.js', 'README.md',
         'CHANGELOG.md', 'media/shazao.png', 'media/open-light.svg', 'media/open-dark.svg']
TYPES = {'.json': 'application/json', '.js': 'application/javascript', '.md': 'text/markdown', '.png': 'image/png',
         '.svg': 'image/svg+xml', '.txt': 'text/plain', '.vsixmanifest': 'text/xml'}


def main():
    pkg = json.load(open(os.path.join(ROOT, 'package.json'), encoding='utf-8'))
    nls = json.load(open(os.path.join(ROOT, 'package.nls.json'), encoding='utf-8'))
    description = nls.get(pkg['description'].strip('%'), pkg['description'])
    repo = pkg['repository']['url']
    manifest = f'''<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011" xmlns:d="http://schemas.microsoft.com/developer/vsx-schema-design/2011">
  <Metadata>
    <Identity Language="en-US" Id="{pkg['name']}" Version="{pkg['version']}" Publisher="{pkg['publisher']}" />
    <DisplayName>{escape(pkg['displayName'])}</DisplayName>
    <Description xml:space="preserve">{escape(description)}</Description>
    <Tags>{escape(','.join(pkg.get('keywords', [])))}</Tags>
    <Categories>{escape(','.join(pkg.get('categories', [])))}</Categories>
    <GalleryFlags>Public</GalleryFlags>
    <Properties>
      <Property Id="Microsoft.VisualStudio.Code.Engine" Value="{escape(pkg['engines']['vscode'])}" />
      <Property Id="Microsoft.VisualStudio.Code.ExtensionDependencies" Value="" />
      <Property Id="Microsoft.VisualStudio.Code.ExtensionPack" Value="" />
      <Property Id="Microsoft.VisualStudio.Code.ExtensionKind" Value="ui" />
      <Property Id="Microsoft.VisualStudio.Code.LocalizedLanguages" Value="" />
      <Property Id="Microsoft.VisualStudio.Services.Links.Source" Value="{escape(repo)}" />
      <Property Id="Microsoft.VisualStudio.Services.Links.Getstarted" Value="{escape(repo)}" />
      <Property Id="Microsoft.VisualStudio.Services.Links.GitHub" Value="{escape(repo)}" />
      <Property Id="Microsoft.VisualStudio.Services.Links.Support" Value="{escape(pkg['bugs']['url'])}" />
      <Property Id="Microsoft.VisualStudio.Services.Links.Learn" Value="{escape(pkg['homepage'])}" />
      <Property Id="Microsoft.VisualStudio.Services.GitHubFlavoredMarkdown" Value="true" />
      <Property Id="Microsoft.VisualStudio.Services.Content.Pricing" Value="Free"/>
    </Properties>
    <License>extension/LICENSE.txt</License>
    <Icon>extension/media/shazao.png</Icon>
  </Metadata>
  <Installation>
    <InstallationTarget Id="Microsoft.VisualStudio.Code"/>
  </Installation>
  <Dependencies/>
  <Assets>
    <Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true" />
    <Asset Type="Microsoft.VisualStudio.Services.Content.Details" Path="extension/README.md" Addressable="true" />
    <Asset Type="Microsoft.VisualStudio.Services.Content.Changelog" Path="extension/CHANGELOG.md" Addressable="true" />
    <Asset Type="Microsoft.VisualStudio.Services.Content.License" Path="extension/LICENSE.txt" Addressable="true" />
    <Asset Type="Microsoft.VisualStudio.Services.Icons.Default" Path="extension/media/shazao.png" Addressable="true" />
  </Assets>
</PackageManifest>
'''
    types = '<?xml version="1.0" encoding="utf-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' + \
        ''.join(f'<Default Extension="{ext}" ContentType="{kind}"/>' for ext, kind in TYPES.items()) + '</Types>\n'
    out_dir = os.path.join(ROOT, 'dist')
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, f"{pkg['name']}-{pkg['version']}.vsix")
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('[Content_Types].xml', types)
        z.writestr('extension.vsixmanifest', manifest)
        for name in FILES:
            z.write(os.path.join(ROOT, name), 'extension/' + name)
        z.write(os.path.join(ROOT, 'LICENSE'), 'extension/LICENSE.txt')
    print(out, os.path.getsize(out), 'bytes')


if __name__ == '__main__':
    main()
