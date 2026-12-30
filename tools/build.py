#!/usr/bin/env python3
"""build.py 'Well Status.xlsx' 'Расход ЭЭ.xlsx' КОД  -> data.enc.json (исходники в репозиторий не класть)"""
import sys,re,json,subprocess,openpyxl
ws,rs,pin=sys.argv[1:4]
def key(s):
    s=str(s).lower().replace('ё','е')
    p=next((v for k,v in [('запад','запад'),('восток-1','восток-1'),('восток-2','восток-2'),('ппг','ппг'),('птв','птв'),('север','север'),('каражанбас','каражанбас-2')] if k in s),None)
    if not p: return None
    if 'крун' in s:
        m=re.search(r'№\s*(\d)',s) or re.search(r'крун-6-(\d)',s)
        return f'КРУН №{m[1]} {p.title()}' if m else None
    return 'ПС '+p.title()
CDN={'ЦДН-1':('Запад','Каражанбас','Птв'),'ЦДН-2':('Ппг',),'ЦДН-3':('Восток',)}
num=lambda x:x if isinstance(x,(int,float)) else 0
cells={};extra=[];sec=None;cur=None
for r in openpyxl.load_workbook(rs,data_only=True).active.iter_rows(values_only=True):
    a,d,e,f,g=r[0],r[3],r[4],r[5],r[6]
    a=str(a or '').strip();e=str(e or '').strip()
    if a.startswith(('ПС-','ЗРУ','КРУН')) and d is None: sec=key(a) or a;cur=None;continue
    if a.startswith('Потреб'): cur=None;continue
    m=re.match(r'яч\D{0,6}?(\d+)',a)
    if m and isinstance(d,(int,float)) and 'ввод' not in a.lower():
        cur=cells.setdefault(f'{sec}|{int(m[1])}',{'s':sec,'n':int(m[1]),'name':a,'mw':round(d,4),'obj':[],'w':[]})
    elif a: cur=None
    if cur and e: cur['obj'].append([e,round(num(f),4)])
    note=str(g or '')
    k=re.search(r'компрессор[^-–]*ГКУ[^-–]*[-–]\s*([\d,]+)\s*МВт',note,re.I) or re.search(r'Компрессор\s*"[АБ]"\s*ГЗУ-\S+\s*-\s*([\d,]+)\s*МВт',note)
    if k:
        mw=float(k[1].replace(',','.'))
        if mw>0 and cur: cur['gk']=mw
        if mw>0: extra.append({'t':1,'name':'Компрессор ГКУ: '+(a or e),'s':sec,'mw':mw})
    if re.search(r'[МСC]ПГУ',e) and num(f)>0: extra.append({'t':2,'name':e,'s':sec,'mw':round(f,3)})
miss=0
for r in list(openpyxl.load_workbook(ws,read_only=True,data_only=True)['TOTAL WELLS'].iter_rows(values_only=True))[4:]:
    if r[3] in (None,'') or num(r[6])<=0: continue
    s=key(r[89]);n=re.search(r'\d+',str(r[90]))
    c=cells.get(f'{s}|{int(n[0])}') if s and n else None
    if c: c['w'].append([str(r[3]),str(r[5]),round(num(r[6]),1),round(num(r[7]),2),round(num(r[8]))])
    else: miss+=1
for c in cells.values():
    c['cdn']=next((k for k,v in CDN.items() if any(x in c['s'] for x in v)),'Север')
    pg=sum(v for n,v in c['obj'] if re.search(r'ПГУ',n))
    c['wmw']=round(max(c['mw']-pg-c.get('gk',0),0),4)
    c['imp']=any(re.search(r'мед|цитс|кэмп|лагерь|дастархан|котельн|ст\.|офис|пожар',n+' '+c['name'],re.I) for n,_ in c['obj']+[['',0]])
data={'cells':[c for c in cells.values() if c['w']],'extra':extra,'miss':miss,'date':'ноябрь 2026'}
print('ячеек',len(data['cells']),'скв',sum(len(c['w']) for c in data['cells']),'без ячейки',miss,'ГКУ/ПГУ',len(extra),round(sum(x['mw'] for x in extra),2),'МВт ряды',round(sum(c['wmw'] for c in data['cells']),2))
js="""const c=require('crypto'),s=c.randomBytes(16),i=c.randomBytes(12),k=c.pbkdf2Sync(process.argv[1],s,400000,32,'sha256'),a=c.createCipheriv('aes-256-gcm',k,i);
const d=Buffer.concat([a.update(require('fs').readFileSync(0)),a.final(),a.getAuthTag()]);process.stdout.write(JSON.stringify({s:s.toString('base64'),i:i.toString('base64'),d:d.toString('base64')}))"""
open('data.enc.json','wb').write(subprocess.run(['node','-e',js,pin],input=json.dumps(data,ensure_ascii=False).encode(),capture_output=True,check=True).stdout)
