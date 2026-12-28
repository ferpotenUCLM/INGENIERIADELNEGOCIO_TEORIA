"""Une src/ en index.html, igual que build.mjs. Uso: python build.py"""
import base64,re,pathlib
R=pathlib.Path(__file__).parent;S=R/'src';m=(R/'build.mjs').read_text('utf8')
files=re.search(r"files=\[(.*?)\]",m,re.S)[1];files=re.findall(r"'([^']+)'",files)
f=lambda n,p:'@font-face{font-family:"%s";src:url(data:font/woff2;base64,%s) format("woff2");font-weight:200 800;font-display:swap}'%(n,base64.b64encode((S/'fonts'/f'{p}.woff2').read_bytes()).decode())
js='\n'.join(re.sub(r"^'use strict';\n",'',(S/f'{n}.js').read_text('utf8').replace('\r\n','\n')) for n in files)
assert not re.search(r'</script',js,re.I),'cierre de script dentro del código'
t=re.search(r"w\('index\.html',`(.*)`\);",m,re.S)[1]
t=t.replace("${f('Bricolage','display')}${f('Atkinson','body')}${f('JB','mono')}",f('Bricolage','display')+f('Atkinson','body')+f('JB','mono')).replace("${r('src/style.css','utf8')}",(S/'style.css').read_text('utf8').replace('\r\n','\n')).replace('${js}',js)
(R/'index.html').write_text(t,encoding='utf8',newline='\n');print('index.html',len(t.encode())//1024,'KB')
