"""Дополнение из «Схемы заполнения» (.xls): только связи, ячейки скважин и категории, без МВт."""
import xlrd,re,sys
PUMP={6:'Качалка SK-3',7:'Гидропередача МОЙНА',8:'SK-6 ПНШТ',9:'СКР-4',10:'СКД-6',11:'Ременная МОЙНА',12:'СК китайский',13:'САУ ШГН',14:'ЛПШН'}
exec_key=None
def parse(path,key):
    s=xlrd.open_workbook(path).sheet_by_index(0);B={};b=c=None
    for i in range(3,s.nrows):
        r=s.row_values(i);a=str(r[0]).strip()
        if a and not a.startswith(('Подстанция','СХЕМА')): b=key(a);c=None
        t=str(r[1]).strip();m=re.search(r'яч\D{0,6}?(\d+)',t,re.I)
        if m and b: c=B.setdefault((b,m[1]),{'d':[],'r':0,'t':{}})
        elif t and not t.lower().startswith('ячейка'): c=None
        if not c: continue
        d=re.sub(r'\s+',' ',str(r[3])).strip()
        if d and d not in c['d']: c['d'].append(d)
        if str(r[4]).strip(): c['r']=1
        for j,p in PUMP.items():
            v=str(int(r[j])) if isinstance(r[j],float) else str(r[j])
            for x in re.split(r'[,;]',v):
                w=re.match(r'\s*(\d{2,5})',x)
                if w: c['t'].setdefault(w[1],p)
    return B
