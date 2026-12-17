"""Generate a self-contained offline HTML reading edition of this audit."""
from pathlib import Path
from html import escape
import os, re
BASE = Path(__file__).resolve().parent
MD = BASE/'重新审计报告.md'
text = MD.read_text(encoding='utf-8')
def inline(value):
    tokens=[]
    def hold(html):
        tokens.append(html)
        return f'\x00{len(tokens)-1}\x00'
    def link(m):
        dest=m.group(2)
        if dest.startswith('/'):
            file,sep,frag=dest.partition('#')
            dest=os.path.relpath(file, BASE)+(sep+frag if sep else '')
        return hold('<a href="'+escape(dest,quote=True)+'">'+inline(m.group(1))+'</a>')
    value=re.sub(r'\[([^\]]+)\]\(<([^>]+)>\)',link,value)
    value=re.sub(r'`([^`]+)`',lambda m:hold('<code>'+escape(m.group(1))+'</code>'),value)
    value=escape(value)
    value=re.sub(r'\*\*([^*]+)\*\*',r'<strong>\1</strong>',value)
    return re.sub(r'\x00(\d+)\x00',lambda m:tokens[int(m.group(1))],value)
lines=text.splitlines();body=[];toc=[];i=0;heading=0
while i<len(lines):
    line=lines[i].strip()
    if not line:i+=1;continue
    if line.startswith('```'):
        code=[];i+=1
        while i<len(lines) and not lines[i].strip().startswith('```'):
            code.append(lines[i]);i+=1
        body.append('<pre><code>'+escape('\n'.join(code))+'</code></pre>');i+=1;continue
    m=re.match(r'^(#{1,6}) (.*)',line)
    if m:
        level=len(m.group(1));heading+=1;ident='section-'+str(heading);label=m.group(2)
        body.append(f'<h{level} id="{ident}">'+inline(label)+f'</h{level}>')
        if level in [2,3]:toc.append(f'<a class="level-{level}" href="#{ident}">'+escape(label)+'</a>')
        i+=1;continue
    if line.startswith('|'):
        rows=[]
        while i<len(lines) and lines[i].strip().startswith('|'):
            cells=[x.strip() for x in lines[i].strip().strip('|').split('|')]
            if not all(re.fullmatch(r':?-+:?',x) for x in cells):rows.append(cells)
            i+=1
        body.append('<div class="table-scroll"><table><thead><tr>'+''.join('<th>'+inline(x)+'</th>' for x in rows[0])+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+inline(x)+'</td>' for x in row)+'</tr>' for row in rows[1:])+'</tbody></table></div>');continue
    list_match=re.match(r'^(?:- |\d+\. )(.*)',line)
    if list_match:
        ordered=bool(re.match(r'^\d+\.',line));tag='ol' if ordered else 'ul';items=[]
        while i<len(lines):
            s=lines[i].strip();p=re.match(r'^\d+\. (.*)' if ordered else r'^- (.*)',s)
            if not p:break
            items.append('<li>'+inline(p.group(1))+'</li>');i+=1
        body.append('<'+tag+'>'+''.join(items)+'</'+tag+'>');continue
    paras=[line];i+=1
    while i<len(lines) and lines[i].strip() and not re.match(r'^(?:#|```|\||- |\d+\. )',lines[i].strip()):
        paras.append(lines[i].strip());i+=1
    body.append('<p>'+inline(' '.join(paras))+'</p>')
CSS='''*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;color:#20304a;background:#f3f6fa;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;line-height:1.8}header{background:#142c49;color:white;padding:28px 5vw}header h1{margin:0;font-size:28px}header p{margin:5px 0;color:#ccd8e6}.badges{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}.badge{border:1px solid #51677f;border-radius:7px;padding:7px 13px;background:#ffffff10}.badge.danger{background:#7f2838;border-color:#af5262}button{border:0;border-radius:6px;padding:9px 14px;background:#e7effa;color:#142c49;font-size:14px;cursor:pointer}nav{position:fixed;top:0;bottom:0;overflow:auto;width:285px;padding:20px 18px;background:#fff;border-right:1px solid #d9e2ed}nav a{display:block;text-decoration:none;color:#40516a;font-size:13px;margin:8px 0;line-height:1.55}nav .level-3{padding-left:12px;font-size:12px}nav strong{display:block;margin-bottom:14px}main,header,footer{margin-left:285px}article{background:#fff;border:1px solid #e0e7f0;border-radius:12px;margin:26px auto;padding:25px 36px;max-width:1130px}h1{font-size:30px}h2{font-size:23px;border-bottom:2px solid #e6edf5;padding-bottom:8px;margin-top:35px;scroll-margin-top:18px}h3{font-size:19px;margin-top:28px;scroll-margin-top:18px}p{margin:12px 0}a{color:#1761b8;text-decoration-thickness:1px;text-underline-offset:3px;overflow-wrap:anywhere}code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;background:#eef2f7;padding:2px 5px;border-radius:4px;font-size:.88em;overflow-wrap:anywhere}pre{background:#142437;color:#dce7f5;padding:18px;border-radius:8px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.65}pre code{background:none;color:inherit;padding:0}table{width:100%;border-collapse:collapse;font-size:14px}th{background:#edf3fa;text-align:left}th,td{border:1px solid #d8e2ee;padding:10px 12px;vertical-align:top}.table-scroll{overflow-x:auto}li{margin:6px 0}strong{color:#182f51}header strong{color:white}footer{padding:10px 5vw 35px;color:#5d6e86;font-size:13px}.source-link{color:#cfe3ff}@media(max-width:1050px){nav{position:static;width:auto;max-height:220px}header,main,footer{margin-left:0}article{margin:18px 12px;padding:18px}header{padding:24px}}@media print{nav,.actions{display:none}body{background:white}header,main,footer{margin-left:0}header{background:white;color:#20304a;padding:0}header p{color:#40516a}.badges{display:none}article{border:0;margin:0;padding:0;max-width:none}h2,h3{break-after:avoid}table,pre{break-inside:avoid}a{color:#20304a;text-decoration:none}footer{padding:12px 0}}'''
page='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>2.0.0 重新审计｜Step43</title><style>'+CSS+'</style></head><body><nav><strong>2.0.0 重新审计 · 目录</strong>'+''.join(toc)+'</nav><header><h1>当前主路径有证据，组合边界仍需修复</h1><p>2026-11-01 · Step29～43 · 只读审计 · 本地隔离 Mock</p><div class="badges"><span class="badge">既有脚本 40 / 40 退出成功</span><span class="badge">结构化用例 592 通过</span><span class="badge danger">新增正确行为断言 3 / 3 失败</span><span class="badge">P1 × 1 · P2 × 2</span></div><p class="actions"><button onclick="window.print()">打印 / 保存为 PDF</button> <a class="source-link" href="重新审计报告.md">Markdown 完整原文</a> · <a class="source-link" href="audit-expected-results.json">3项失败证据</a></p></header><main><article>'+''.join(body)+'</article></main><footer>未修改原型、规格、审批或用户浏览器数据。脚本通过不是生产验收；复现通过不是缺陷已修复。本页不加载CDN、不发起数据请求。</footer></body></html>'
(BASE/'重新审计报告.html').write_text(page,encoding='utf-8')
print('Generated offline HTML:',len(page.encode()),'bytes; sections:',heading,'toc entries:',len(toc))
