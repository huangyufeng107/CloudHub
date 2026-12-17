from pathlib import Path
from html import escape, unescape
import math, re, json
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent
FONT = '/System/Library/Fonts/STHeiti Medium.ttc'
SCALE = 1.5
INK='#18304b'; MUTED='#526780'; BLUE='#235dd6'; GREEN='#087f6c'; AMBER='#a8660b'; RED='#b8433f'; PURPLE='#6753a3'

class Canvas:
    def __init__(self,w,h,title,desc):
        self.w=w; self.h=h; self.parts=[]; self.checks=[]
        self.im=Image.new('RGB',(int(w*SCALE),int(h*SCALE)),'#f5f8fc'); self.d=ImageDraw.Draw(self.im)
        self.parts.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-labelledby="title desc"><title id="title">{escape(title)}</title><desc id="desc">{escape(desc)}</desc><rect width="100%" height="100%" fill="#f5f8fc"/>')
        self.rect(0,0,w,170,'#132d4c',None,r=0)
        self.text(48,48,title,36,'#ffffff',align='left')
        self.text(48,103,desc,20,'#d0deef',align='left')
        self.text(48,140,'当前规则阅读图 · 2026-10-31 · 规范流程，不表示生产接口已验收',17,'#b2c9e4',align='left')
    def rect(self,x,y,w,h,fill,stroke='#ced9e6',r=15,width=2):
        assert x>=0 and y>=0 and x+w<=self.w and y+h<=self.h
        self.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke or "none"}" stroke-width="{width}"/>')
        box=tuple(int(v*SCALE) for v in (x,y,x+w,y+h))
        self.d.rounded_rectangle(box,radius=int(r*SCALE),fill=fill,outline=stroke,width=max(1,int(width*SCALE)))
    def text(self,x,y,text,size=22,color=INK,align='center'):
        font=ImageFont.truetype(FONT,int(size*SCALE)); anchor='lm' if align=='left' else 'mm'
        wid=self.d.textlength(text,font=font)/SCALE
        self.checks.append({'text':text,'x':x,'y':y,'width':round(wid,1),'size':size})
        left=x if align=='left' else x-wid/2
        assert left>=-1 and left+wid<=self.w+1,(text,left,wid)
        self.d.text((x*SCALE,y*SCALE),text,font=font,fill=color,anchor=anchor)
        self.parts.append(f'<text x="{x}" y="{y}" fill="{color}" text-anchor="{"start" if align=="left" else "middle"}" dominant-baseline="central" font-family="STHeiti, PingFang SC, Microsoft YaHei, sans-serif" font-size="{size}">{escape(text)}</text>')
        return wid
    def box(self,x,y,w,h,title,lines=(),color=BLUE,fill='#ffffff'):
        self.rect(x,y,w,h,fill,color,13,2)
        self.rect(x,y,7,h,color,None,3)
        assert self.text(x+w/2,y+33,title,23,color)<=w-22,title
        for i,line in enumerate(lines):
            assert self.text(x+w/2,y+69+i*28,line,19,MUTED)<=w-20,line
    def path(self,points,color=BLUE,dashed=False,width=3,arrow=True):
        s=' '.join(f'{x},{y}' for x,y in points)
        self.parts.append(f'<polyline points="{s}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linejoin="round"'+(' stroke-dasharray="9 7"' if dashed else '')+'/>')
        for a,b in zip(points,points[1:]):
            aa=(a[0]*SCALE,a[1]*SCALE); bb=(b[0]*SCALE,b[1]*SCALE)
            if dashed:
                dx=bb[0]-aa[0];dy=bb[1]-aa[1]; dist=math.hypot(dx,dy)
                if dist:
                    t=0
                    while t<dist:
                        end=min(t+9*SCALE,dist)
                        self.d.line([(aa[0]+dx*t/dist,aa[1]+dy*t/dist),(aa[0]+dx*end/dist,aa[1]+dy*end/dist)],fill=color,width=int(width*SCALE));t+=16*SCALE
            else:self.d.line([aa,bb],fill=color,width=int(width*SCALE))
        if arrow:
            a,b=points[-2:]; ang=math.atan2(b[1]-a[1],b[0]-a[0]); l=13; spread=.48
            tri=[b,(b[0]-l*math.cos(ang-spread),b[1]-l*math.sin(ang-spread)),(b[0]-l*math.cos(ang+spread),b[1]-l*math.sin(ang+spread))]
            self.parts.append('<polygon points="'+' '.join(f'{x},{y}' for x,y in tri)+f'" fill="{color}"/>')
            self.d.polygon([(x*SCALE,y*SCALE) for x,y in tri],fill=color)
    def diamond(self,cx,cy,w,h,lines,color=AMBER):
        pts=[(cx,cy-h/2),(cx+w/2,cy),(cx,cy+h/2),(cx-w/2,cy)]
        self.parts.append('<polygon points="'+' '.join(f'{x},{y}' for x,y in pts)+f'" fill="#fff8e9" stroke="{color}" stroke-width="2"/>')
        self.d.polygon([(x*SCALE,y*SCALE) for x,y in pts],fill='#fff8e9',outline=color,width=3)
        for i,t in enumerate(lines):self.text(cx,cy+(i-(len(lines)-1)/2)*29,t,22,color)
    def note(self,x,y,w,title,lines,color=AMBER):
        h=66+len(lines)*28
        self.rect(x,y,w,h,'#fffaf0' if color==AMBER else '#edf4ff', '#e4cd98' if color==AMBER else '#bed1f3',12)
        self.text(x+20,y+27,title,21,color,align='left')
        for i,t in enumerate(lines):
            assert self.text(x+20,y+61+28*i,t,18,MUTED,align='left')<=w-38,t
    def save(self,name):
        self.parts.append('</svg>'); svg=''.join(self.parts)
        (OUT/(name+'.svg')).write_text(svg,encoding='utf8')
        self.im.save(OUT/(name+'.png'))
        return svg

main=Canvas(1800,1595,'2.0.0 全链路｜导入 → 培育 → 转交 → 结束','展开示例：总部先跟进，再交门店；门店自有线索也可按合法模板上交总部。')
main.rect(35,194,1730,227,'#edf3ff','#d1dff3')
main.text(58,225,'A  配置与导入：先创建业务和运行，不自动拨号',23,BLUE,'left')
xs=[55,500,945,1390]; bw=355; bh=130
main.box(xs[0],265,bw,bh,'01  配置与实际绑定',['品牌导入字段／填写字段','实际分类独立绑定单模板'])
main.box(xs[1],265,bw,bh,'02  选择分类与模式',['主线选择 TEMPLATE','DIRECT 是独立办理分支'])
main.box(xs[2],265,bw,bh,'03  整批预检通过',['列映射／必填／类型／唯一性','核入口、首 CALL 和场景'])
main.box(xs[3],265,bw,bh,'04  正式导入 → START',['创建批次／业务／run','冻结完整方案，定位首节点'])
for i in range(3): main.path([(xs[i]+bw,330),(xs[i+1],330)])
main.text(1330,454,'不分配、不起呼',18,MUTED)

main.rect(35,483,1730,232,'#eef8f6','#c4e1d9')
main.text(58,513,'B  当前负责租户 A（示例：总部）  ← 沿箭头阅读',23,GREEN,'left')
main.box(xs[3],553,bw,bh,'05  本租户安排',['分配责任跟进人','AI 明确本租户有效场景'],GREEN)
main.box(xs[2],553,bw,bh,'06  CALL 呼叫／重呼',['有权人员明确发起','等待全部尝试与重试收敛'],GREEN)
main.box(xs[1],553,bw,bh,'07  培育填写与归档',['实际人正式填写；无人记事实','必要内容与证据齐备才归档'],GREEN)
main.box(xs[0],553,bw,bh,'08  判断并人工确认',['IF / ELSE IF 首命中','唯一末位 ELSE，未知先停留'],GREEN)
for i in [3,2,1]:main.path([(xs[i],618),(xs[i-1]+bw,618)],GREEN)
main.text(680,754,'按已配置路径进入 TRANSFER；不是条件满足后自动转交',18,GREEN)

main.rect(35,785,1730,294,'#f4f0fc','#d8cee9')
main.text(58,815,'C  转交与目标租户 B（示例：门店）  → 同一业务，不重复导入',23,PURPLE,'left')
main.box(xs[0],859,bw,156,'09  TRANSFER 确认转交',['仅同品牌线索 HQ ↔ STORE','意向门店唯一锚定／无意向指派','切 owner、新阶段、清旧安排'],PURPLE)
main.box(xs[1],859,bw,156,'10  目标租户重新安排',['转交成功即已承接','不需接收方二次确认','本租户人员与有效场景'],PURPLE)
main.box(xs[2],859,bw,156,'11  CALL 再呼叫／重呼',['目标租户明确起呼','不得借原租户私有资源','再次等待重试真实结束'],PURPLE)
main.box(xs[3],859,bw,156,'12  培育归档、确认去向',['实际本人保存／系统记事实','必要事实齐备并唯一归档','按冻结方案判断、人工确认'],PURPLE)
for i in range(3):main.path([(xs[i]+bw,936),(xs[i+1],936)],PURPLE)
main.path([(1567,395),(1567,553)])
main.path([(232,683),(232,731),(18,731),(18,936),(55,936)],GREEN)
main.text(900,1044,'CURRENT 只是本租户继续：不切 owner、不建跨租户阶段、不因该分支清安排。',18,PURPLE)
main.path([(1567,1015),(1567,1137)],PURPLE)
main.text(1370,1101,'示例命中 END',18,PURPLE)

main.box(1390,1137,355,105,'13  END：先结束原 run',['保留原方案／节点／通话快照'],BLUE)
main.path([(1567,1242),(1567,1278),(485,1278),(485,1320)],BLUE)
main.path([(1567,1278),(1270,1278),(1270,1320)],BLUE)
main.box(215,1320,540,110,'CLOSE  关闭业务',['不再跟进；不等于成交'],RED,'#fff6f4')
main.box(1000,1320,540,110,'DIRECT_FOLLOWUP  转人工跟进',['同业务、同租户；无模板 MANUAL 新周期'],GREEN,'#f1faf6')
main.text(900,1480,'重呼与培育不是额外节点；可有多个 CALL，但模板画布不允许回环。',21,INK)
main.text(900,1518,'图中是主路径展开；本租户继续、后继 CALL、START 直达 END 等分支按实际方案执行。',19,MUTED)
main.text(900,1555,'所有后续呼叫仍须明确发起；未知核同一请求；实际实现偏差与工程边界见配套分析。',19,MUTED)
svg_main=main.save('全链路流程图')

c=Canvas(1800,1635,'呼叫子流程｜重呼、培育、归档与推进','适用于转交前后各租户的 CALL；这里的重呼回路是执行尝试，不是模板画布回环。')
c.box(590,207,620,105,'进入当前 CALL，已安排合法责任人',['前段归档、无在途／重试／未知；必要场景可用'])
c.path([(900,312),(900,350)])
c.box(590,350,620,105,'准入重核 + 人员明确起呼',['权限／资源／禁呼／同号占用／间隔／日限'])
c.path([(900,455),(900,493)])
c.box(590,493,620,105,'请求受理／排队',['创建本次 followup；此时还可能没有真实拨打'])
c.path([(900,598),(900,636)])
c.box(590,636,620,105,'每次真实拨打 → 本通结束',['每次 attempt／callId 准确关联；接通与实际人分记'])
c.path([(900,741),(900,780)])
c.diamond(900,872,540,184,['全部实际通话结束','且重试计划明确收敛？'])
c.box(60,810,430,156,'仍在途／尚有重呼计划',['本通未终止则继续等待','计划重呼按原策略明确执行','逐次重检；不并行、不归档'],AMBER,'#fffaf0')
c.path([(630,872),(490,872)],AMBER)
c.text(557,846,'否',21,AMBER)
c.path([(275,810),(275,688),(590,688)],AMBER)
c.text(281,654,'重呼明确发起后再记真实拨打',18,AMBER)
c.box(1310,810,430,156,'结果未知／回执冲突',['保留原执行与占用','核对同一请求／原始事件','不盲重拨，不作空结果'],RED,'#fff6f4')
c.path([(1170,872),(1310,872)],RED)
c.text(1244,846,'待核',21,RED)
c.path([(900,964),(900,1005)],GREEN)
c.text(930,985,'是',20,GREEN)
c.diamond(900,1081,600,152,['是否存在准确的','实际人工办理／接听？'],GREEN)
c.path([(600,1081),(295,1081),(295,1170)],GREEN)
c.text(466,1053,'有人工',20,GREEN)
c.path([(1200,1081),(1505,1081),(1505,1170)],BLUE)
c.text(1370,1053,'纯 AI／明确无人',20,BLUE)
c.box(60,1170,470,134,'实际本人培育填写、正式保存',['按分类字段及本轮基础快照填写','责任人／管理员不可代填'],GREEN,'#f1faf6')
c.box(1270,1170,470,134,'系统保存真实事实摘要',['不伪造人工填写或本轮确认','预外呼客户未知仍不能归档'],BLUE,'#edf4ff')
c.text(900,1210,'客户接通／人工身份未知：',20,RED)
c.text(900,1245,'停留待核，不能按“无人”归档',19,RED)
c.path([(295,1304),(295,1345),(900,1345),(900,1380)],GREEN)
c.path([(1505,1304),(1505,1345),(900,1345)],BLUE,arrow=False)
c.box(470,1380,860,104,'必要事实齐备 → 唯一归档 → 判断并人工确认去向',['后继 CALL ／合法 TRANSFER ／ END；均不得用默认出口绕过本 CALL'],GREEN,'#f1faf6')
c.text(900,1527,'零真实拨打的启动失败只记异常，不算完成 CALL；内容保存不等于整次执行已结束。',20,RED)
c.text(900,1568,'继续培育须前段归档后再明确起呼；已结束运行的再次办理须受控建新 run。',20,MUTED)
c.text(900,1604,'重呼次数／间隔以准确任务策略为准；当前 Mock 不证明供应商真实调度或每次重检已实现。',18,MUTED)
svg_call=c.save('呼叫重呼培育子流程')

# The report is self-contained: inline SVGs, no CDN, no runtime fetch.
md=(OUT/'流程分析.md').read_text(encoding='utf8')
def inline(s):
    s=escape(s)
    s=re.sub(r'`([^`]+)`',r'<code>\1</code>',s)
    s=re.sub(r'\*\*([^*]+)\*\*',r'<strong>\1</strong>',s)
    def link(m):
        label=m.group(1); dest=unescape(m.group(2))
        return f'<a href="{escape(dest,quote=True)}">{label}</a>'
    s=re.sub(r'\[([^\]]+)\]\(&lt;(.*?)&gt;\)',link,s)
    return s
lines=md.splitlines(); body=[]; i=0
while i<len(lines):
    line=lines[i]
    if not line.strip():i+=1;continue
    if line.startswith('!['):
        svg=svg_main if '全链路流程图.png' in line else svg_call
        label='全链路流程图' if '全链路流程图.png' in line else '呼叫重呼培育子流程'
        prefix='main' if label=='全链路流程图' else 'call'
        svg=svg.replace('id="title"',f'id="{prefix}-title"').replace('id="desc"',f'id="{prefix}-desc"').replace('aria-labelledby="title desc"',f'aria-labelledby="{prefix}-title {prefix}-desc"')
        body.append(f'<div class="figure-tools"><span>{label} · 可放大</span><button type="button" data-zoom="{label}">放大查看</button><a href="{label}.svg" download>下载矢量图</a></div><div class="figure" id="{label}">{svg}</div>');i+=1;continue
    if line.startswith('#'):
        level=len(line)-len(line.lstrip('#')); title=line[level:].strip();body.append(f'<h{level}>{inline(title)}</h{level}>');i+=1;continue
    if line.startswith('|'):
        rows=[]
        while i<len(lines) and lines[i].startswith('|'):
            cells=[s.strip() for s in lines[i].strip('|').split('|')]
            if not all(re.fullmatch(r':?-+:?',v) for v in cells):rows.append(cells)
            i+=1
        body.append('<div class="table"><table><thead><tr>'+''.join('<th>'+inline(v)+'</th>' for v in rows[0])+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+inline(v)+'</td>' for v in row)+'</tr>' for row in rows[1:])+'</tbody></table></div>');continue
    if re.match(r'^(- |\d+\. )',line):
        ordered=bool(re.match(r'^\d+\.',line));tag='ol' if ordered else 'ul';items=[]
        while i<len(lines) and re.match(r'^(- |\d+\. )',lines[i]):items.append(re.sub(r'^(- |\d+\. )','',lines[i]));i+=1
        body.append(f'<{tag}>'+''.join('<li>'+inline(v)+'</li>' for v in items)+f'</{tag}>');continue
    if line.startswith('>'):body.append('<blockquote>'+inline(line.lstrip('> '))+'</blockquote>');i+=1;continue
    body.append('<p>'+inline(line)+'</p>');i+=1
css='''*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#f4f7fb;color:#20334a;font:16px/1.8 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}.top{background:#132d4c;color:white;padding:18px 5vw;display:flex;justify-content:space-between;gap:20px;align-items:center}.top a{color:#d5e5ff}.top button,.figure-tools button{border:1px solid #b9cbe2;border-radius:7px;background:white;color:#234b7b;padding:7px 15px;cursor:pointer}main{max-width:1440px;margin:32px auto;padding:40px 50px;background:white;border:1px solid #dce5f0;border-radius:16px}h1{font-size:32px;line-height:1.4;margin-top:0}h2{margin-top:46px;border-top:1px solid #dce5f0;padding-top:30px;font-size:25px;color:#163f70}h3{margin-top:28px;font-size:20px}a{color:#245fc4;text-decoration:none}a:hover{text-decoration:underline}blockquote{margin:20px 0;padding:14px 20px;background:#f0f5fc;border-left:4px solid #245fc4;color:#53677e}p{margin:15px 0}li{margin:8px 0}.table{overflow:auto}table{border-collapse:collapse;width:100%;font-size:15px;margin:20px 0}th,td{border:1px solid #dbe4ef;padding:12px 15px;vertical-align:top;text-align:left}th{background:#edf3fb;min-width:130px}tbody tr:nth-child(even){background:#fafcfe}code{background:#eef2f7;border-radius:4px;padding:2px 5px;font-size:.9em;overflow-wrap:anywhere}.figure-tools{display:flex;align-items:center;gap:18px;margin-top:25px;font-size:14px;color:#526780}.figure-tools span{margin-right:auto}.figure{margin:10px 0 24px;overflow:auto;border:1px solid #d9e4f1;border-radius:12px;background:#f5f8fc}.figure svg{width:100%;height:auto;display:block}.figure.expanded svg{width:1800px;max-width:none}.foot{color:#62758b;font-size:14px;margin-top:35px}@media(max-width:800px){main{margin:12px;padding:22px}h1{font-size:26px}.top{padding:15px}.figure-tools{flex-wrap:wrap}td{min-width:180px}}@media print{body{background:white}.top,.figure-tools{display:none}main{border:0;margin:0;padding:0;max-width:none}h2{break-before:auto}.figure{break-inside:avoid}.figure svg{width:100%!important}table{font-size:11px}a{color:inherit}}'''
page='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>2.0.0全链路流程分析</title><style>'+css+'</style></head><body><div class="top"><strong>D联络云 · 2.0.0 业务全链路</strong><span><a href="流程分析.md">Markdown 源文</a>　<button onclick="window.print()">打印／保存为 PDF</button></span></div><main>'+''.join(body)+'<p class="foot">此页及两张流程图为独立分析输出；不修改现行原型、需求或审批状态。</p></main><script>document.querySelectorAll("[data-zoom]").forEach(b=>b.onclick=()=>{const p=document.getElementById(b.dataset.zoom);p.classList.toggle("expanded");b.textContent=p.classList.contains("expanded")?"恢复适应宽度":"放大查看";});</script></body></html>'
(OUT/'流程分析.html').write_text(page,encoding='utf8')
checks={'diagrams':[{'name':'全链路流程图','canvas':[main.w,main.h],'text_checks':len(main.checks)},{'name':'呼叫重呼培育子流程','canvas':[c.w,c.h],'text_checks':len(c.checks)}],'png_scale':SCALE,'rules':'current-2.0.0-step29-41','source_modified':False,'report_bytes':len(page.encode())}
(OUT/'生成校验.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(checks,ensure_ascii=False,indent=2))
