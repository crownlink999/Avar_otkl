#!/usr/bin/env python3
"""build.py 'Well Status.xlsx' 'Расход ЭЭ.xlsx' КОД  -> data.enc.json (исходники в репозиторий не класть)"""
import sys,re,json,subprocess,openpyxl
ws,rs,pin=sys.argv[1:4]  # далее: план ограничения.xlsx карта(map.json от build_map.py)
def key(s):
    s=str(s).lower().replace('ё','е')
    p=next((v for k,v in [('запад','запад'),('восток-1','восток-1'),('восток-2','восток-2'),('ппг-3','ппг-3'),('ппг-4','ппг-4'),('ппг','ппг'),('птв','птв'),('север','север'),('каражанбас','каражанбас-2')] if k in s),None)
    if not p: return None
    if 'крун' in s:
        m=re.search(r'№\s*(\d)',s) or re.search(r'крун-6-(\d)',s)
        return f'КРУН №{m[1]} {p.title()}' if m else None
    return 'ПС '+p.title()
CDN={'ЦДН-1':('Запад','Каражанбас','Птв'),'ЦДН-2':('Ппг',),'ЦДН-3':('Восток',)}
num=lambda x:x if isinstance(x,(int,float)) else 0
def cat(n):
    for rx,c in [('БКНС','БКНС — закачка воды'),('ЦППН','ЦППН'),('[МСC]ПГУ','Парогенераторы МПГУ / СПГУ'),('ОЗПВ','Опреснительный завод'),('ДНС|ППГ','Площадки ППГ и ДНС'),('^(?!База).*ГЗУ|[Мм]ультифаз|[Нн]асос','ГЗУ и насосы'),('[Рр]яд','Скважины (ряды)')]:
        if re.search(rx,n): return c
    return 'Базы, офисы, быт'
def consumption():
    rows=[(str(r[0] or '').strip(),r[3],str(r[4] or '').strip(),r[5],str(r[6] or '')) for r in openpyxl.load_workbook(rs,data_only=True).active.iter_rows(values_only=True)]
    head=lambda a,d:a.startswith(('ПС-','ЗРУ','КРУН')) and d is None
    secs={key(a) for a,d,*_ in rows if head(a,d) and 'УРПС' not in a}-{None}
    def source(a):
        if 'УРПС' in a: return 'УРПС (ЦППН)'
        for k,v in [('Северная','Северная'),('Запад','Каражанбас-2'),('Каражанбас','Каражанбас-2'),('Промбаза','Промбаза'),('Восток-2','Восток-2'),('Восток','Восток-1'),('ППГ-3','Восток-1'),('ППГ-4','Восток-1'),('ППГ','Северная'),('ПТВ','ПТВ')]:
            if k in a: return v
    src={};out=[];cell=[None,0,[],0]
    def add(n,mw,c=None):
        if mw>0.0005: out.append([cell_src,n,c or cat(n),round(mw,4)])
    def flush():
        a,d,objs,gk=cell
        if not a: return
        if gk: add('Компрессор ГКУ: '+a,gk,'Компрессоры ГКУ')
        left=d-gk;blank=[]
        for e,f in objs:
            sub=key(e) in secs and 'ГКУ' not in e and bool(re.match(r'(КРУН|ЗРУ|ППГ-|ПС-)',e))
            if isinstance(f,(int,float)):
                left-=f
                if not sub: add(e,min(f,d))
            elif not sub: blank.append(e)
        if not objs: add(a,left)
        elif blank: add(blank[0],left)
    for a,d,e,f,g in rows:
        if head(a,d): flush();cell=[None,0,[],0];cell_src=source(a);continue
        if isinstance(d,(int,float)) and not a.startswith('Потреб') and a:
            flush();cell=[None,0,[],0]
            if ('ввод' in a.lower() and not e) or 'Л-35' in a or a.startswith('в т.ч'): continue
            sec_in=a.startswith('Т-') and cell_src=='Восток-2'
            if sec_in: continue
            src[cell_src]=src.get(cell_src,0)+(d if cell_src!='Восток-1' or a.startswith('Т-') else 0)
            cell=[a,d,[],0]
        if not cell[0]: continue
        if e: cell[2].append((e,f))
        k=re.search(r'омпрессор[^\n]*?([\d]+,[\d]+)\s*МВт',g)
        if k: cell[3]+=float(k[1].replace(',','.'))
    flush()
    tot={}
    for a,d,*_ in rows:
        if a.startswith('Потреб'): pass
    return out
def tree():
    rows=[(str(r[0] or '').strip(),r[3],str(r[4] or '').strip(),r[5]) for r in openpyxl.load_workbook(rs,data_only=True).active.iter_rows(values_only=True)]
    nm=lambda a:'УРПС' if 'УРПС' in a else key(a) or a
    head=lambda a,d:a.startswith(('ПС-','ЗРУ','КРУН')) and d is None
    B={nm(a):{'p':None,'c':[]} for a,d,e,f in rows if head(a,d)}
    b=c=None
    for a,d,e,f in rows:
        if head(a,d): b=nm(a);c=None;continue
        if a.startswith(('Потреб','в т.ч')): c=None;continue
        if a and isinstance(d,(int,float)):
            c=None
            if 'ввод' in a.lower() and not e: continue
            m=re.match(r'яч\D{0,6}?(\d+)',a);c={'n':m[1] if m else a.split()[0][:5],'name':a,'mw':round(d,3),'obj':[],'om':[],'to':[]};B[b]['c'].append(c)
        if c and e:
            k=key(e)
            if k in B and k!=b and 'ГКУ' not in e and re.match(r'(КРУН|ЗРУ|ППГ-|ПС-)',e):
                B[k]['p']=B[k]['p'] or b
                if k not in c['to']: c['to'].append(k)
            else: c['obj'].append(e);c['om'].append(round(f,3) if isinstance(f,(int,float)) else None)
    return B
cells={};extra=[];sec=None;cur=None
for r in openpyxl.load_workbook(rs,data_only=True).active.iter_rows(values_only=True):
    a,d,e,f,g=r[0],r[3],r[4],r[5],r[6]
    a=str(a or '').strip();e=str(e or '').strip()
    if a.startswith(('ПС-','ЗРУ','КРУН')) and d is None: sec='УРПС' if 'УРПС' in a else key(a) or a;cur=None;continue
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
miss=0;UN=[]
for r in list(openpyxl.load_workbook(ws,read_only=True,data_only=True)['TOTAL WELLS'].iter_rows(values_only=True))[4:]:
    if r[3] in (None,'') or num(r[6])<=0: continue
    s=key(r[89]);n=re.search(r'\d+',str(r[90]))
    c=cells.get(f'{s}|{int(n[0])}') if s and n else None
    if c: c['w'].append([str(r[3]),str(r[5]),round(num(r[6]),1),round(num(r[7]),2),round(num(r[8]))])
    else: miss+=1;UN.append([str(r[3]),str(r[5]),round(num(r[6]),1),round(num(r[7]),2),round(num(r[8]))])
for c in cells.values():
    c['cdn']=next((k for k,v in CDN.items() if any(x in c['s'] for x in v)),'Север')
    pg=sum(v for n,v in c['obj'] if re.search(r'ПГУ',n))
    c['wmw']=round(max(c['mw']-pg-c.get('gk',0),0),4)
    c['imp']=any(re.search(r'мед|цитс|кэмп|лагерь|дастархан|котельн|ст\.|офис|пожар',n+' '+c['name'],re.I) for n,_ in c['obj']+[['',0]])
def gzcdn(g):
    g=g.lower();n=int((re.search(r'\d+',g) or [0])[0])
    return 'ЦДН-1' if 'ввг' in g or n in(33,34) else 'ЦДН-3' if n in(30,31,32) else 'ЦДН-2' if n else 'ЦДН-1'
for c in cells.values():
    if c['w']:
        l=[gzcdn(w[1]) for w in c['w']];c['cdn']=max(set(l),key=l.count)
def queues(path):
    Q=[];q=None
    for r in list(openpyxl.load_workbook(path,data_only=True)['Ограничение 30 МВт'].iter_rows(values_only=True))[1:]:
        t=re.sub(r'\s+',' ',str(r[1] or '')).strip()
        if not t: continue
        if re.match(r'\d+\s*-\s*очередь',t): q={'rows':[],'total':'','notes':[]};Q.append(q)
        elif not q: continue
        elif t.lower().startswith('итого'): q['total']=t
        elif re.match(r'\d+\)',t):
            t=t.split(')',1)[1].strip();m=re.search(r'яч\.?\s*№?\s*((?:\d+\s*[.,]\s*)*\d+)',t);n=re.search(r'(\d+)\s*скв',t);z=re.search(r'ЦДН-\d',t)
            board=t[:m.start()].strip(' -') if m else ''
            note=t[z.end():].strip(' ).') if z else ''
            q['rows'].append({'t':t,'board':board,'k':key(board) if m else None,'cells':re.findall(r'\d+',m[1]) if m else [],'skv':int(n[1]) if n else None,'cdn':z[0] if z else '','note':note,'mw':r[4] if isinstance(r[4],(int,float)) else None})
        else: q['notes'].append(t)
    return Q
mp=json.load(open(sys.argv[5]))
def actual(Q,T):
    rows=list(openpyxl.load_workbook(rs,data_only=True).active.iter_rows(values_only=True))
    gk={};pg={};pumps=[]
    kind=lambda t:('СПГУ' if re.search('[СC]ПГУ',t) else 'МПГУ-11' if '11тн' in t else 'МПГУ-23')
    for r in rows:
        a,e,f,g=str(r[0] or ''),str(r[4] or ''),r[5],str(r[6] or '')
        m=re.search(r'омпрессор[^\n]*?(\d+,\d+)\s*МВт',g);z=re.search(r'ГЗУ-+(\d+)',a+' '+e+' '+g)
        if m and z: gk[int(z[1])]=gk.get(int(z[1]),0)+float(m[1].replace(',','.'))
        n=re.search(r'ПГУ.*№\s*(\d+)',e)
        if n and isinstance(f,(int,float)): pg.setdefault((kind(e),int(n[1])),[]).append(f)
        if 'БКНС' in e and isinstance(f,(int,float)) and f>0.05: pumps.append(f)
    for q in Q:
        for r in q['rows']:
            t=r['t'];v=[];miss=[];r['plan']=r['mw']
            if r['cells']:
                l=[c for c in T.get(r['k'],{'c':[]})['c'] if c['n'] in r['cells']]
                v=[c['mw'] for c in l];miss=['яч. '+x for x in r['cells'] if x not in [c['n'] for c in l]];r['n']=len(r['cells'])
            elif 'ГКУ' in t:
                ids=[int(x) for x in re.findall(r'\d+',t.split('-',1)[1].split(' - ')[0])];r['n']=len(ids)
                v=[gk[i] for i in ids if gk.get(i)];miss=['ГКУ-%d'%i for i in ids if not gk.get(i)]
            elif 'ПГУ' in t:
                ids=[int(x) for x in re.findall(r'\d+',t.split('№',1)[1].split(' - ')[0])];r['n']=len(ids);k=kind(t)
                v=[sum(pg[k,i])/len(pg[k,i]) for i in ids if (k,i) in pg];miss=['№%d'%i for i in ids if (k,i) not in pg]
            elif 'насос' in t:
                r['n']=sum(int(x) for x in re.findall(r'(\d+)\s*ед',t));v=[sum(pumps)/len(pumps)]*r['n']
            else:
                r['n']=sum(int(x) for x in re.findall(r'(\d+)\s*ед',t)) or None;miss=['нет в файле расхода']
            r['mw']=round(sum(v),3);r['one']=round(sum(v)/len(v),3) if v else None;r['miss']=miss
    return Q
data={'queues':actual(queues(sys.argv[4]),tree()),'map':mp,'cells':[c for c in cells.values() if c['w']],'extra':extra,'miss':miss,'date':'ноябрь 2026','cons':consumption(),'tree':tree(),'src':{'Северная':13.34,'УРПС (ЦППН)':7.03,'Восток-1':5.92,'Восток-2':4.0,'ПТВ':3.31,'Каражанбас-2':3.24,'Промбаза':1.37}}
t={}
for x in data['cons']: t[x[2]]=round(t.get(x[2],0)+x[3],2)
print(t,round(sum(t.values()),2))
for k,v in data['src'].items(): print(k,v,round(sum(x[3] for x in data['cons'] if x[0]==k),2))
print('ячеек',len(data['cells']),'скв',sum(len(c['w']) for c in data['cells']),'без ячейки',miss,'ГКУ/ПГУ',len(extra),round(sum(x['mw'] for x in extra),2),'МВт ряды',round(sum(c['wmw'] for c in data['cells']),2))
if len(sys.argv)>6:
    sys.path.insert(0,__file__.rsplit('/',1)[0]);import schema
    def sk(t):
        t=str(t).lower().replace('восток 1','восток-1').replace('восток 2','восток-2')
        return 'УРПС' if 'урпс' in t else key(t)
    X=schema.parse(sys.argv[6],sk)
    name={sk(b):b for b in data['tree']}
    wid=lambda w:(re.match(r'\d+',w) or [w])[0]
    W={}
    for (b,n),c in X.items():
        for w in c['t']: W.setdefault(w,(b,n))
    add={};still=0
    for u in UN:
        p=W.get(wid(u[0]));b=p and name.get(p[0])
        if b and (b=='ПС Восток-1' or any(c['n']==p[1] for c in data['tree'][b]['c'])): add.setdefault(b+'|'+p[1],[]).append(u+[1])
        else: still+=1
    diff=[]
    for c in cells.values():
        for w in c['w']:
            p=W.get(wid(w[0]));k=sk(c['s'])
            if p and not any(q==(k,str(c['n'])) and wid(w[0]) in v['t'] for q,v in X.items()): diff.append([w[0],c['s'],str(c['n']),name.get(p[0],p[0]),p[1],w[3]])
    info={name[b]+'|'+n:c for (b,n),c in X.items() if b in name}
    data['x']={'add':add,'still':still,'diff':diff,'info':info,
      'via':{name[k]:v for k,v in {'КРУН №1 Восток-1'.lower():'9, 19','КРУН №2 Восток-1'.lower():'8, 24','КРУН №3 Восток-1'.lower():'7, 21','ПС ппг-3':'3, 23','ПС ппг-4':'5, 25'}.items() for k in [sk(k)] if k in name},
      'gku':[[name.get(sk(b),b),g,n] for b,g,n in [('крун №1 запад',12,['5','16']),('крун №2 ппг',16,['5','12']),('крун №3 ппг',27,['4','14']),('пс восток-1',30,['7','21']),('крун №1 восток-2',31,['7','10']),('пс восток-2',32,['104','204']),('крун №2 птв',34,['6','9'])]]}
    print('схема: добавлено скважин',sum(map(len,add.values())),'не нашлись',still,'расхождений',len(diff),'via',len(data['x']['via']))
js="""const c=require('crypto'),s=c.randomBytes(16),i=c.randomBytes(12),k=c.pbkdf2Sync(process.argv[1],s,400000,32,'sha256'),a=c.createCipheriv('aes-256-gcm',k,i);
const d=Buffer.concat([a.update(require('fs').readFileSync(0)),a.final(),a.getAuthTag()]);process.stdout.write(JSON.stringify({s:s.toString('base64'),i:i.toString('base64'),d:d.toString('base64')}))"""
open('data.enc.json','wb').write(subprocess.run(['node','-e',js,pin],input=json.dumps(data,ensure_ascii=False).encode(),capture_output=True,check=True).stdout)
