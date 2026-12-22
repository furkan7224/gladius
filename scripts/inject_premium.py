#!/usr/bin/env python3
"""www/premium.js içeriğini index.html ve index_en.html ana betik bloğunun içine gömer.
Ana betik bir { ... } bloğu içinde olduğundan, iç fonksiyonları sarmak için kodun aynı blokta olması gerekir.
Her değişiklikten sonra çalıştır: python3 scripts/inject_premium.py"""
import re,sys,os
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
code=open(os.path.join(root,'www/premium.js'),encoding='utf-8').read()
A='/* ==== PREMIUM 1.1 BAŞLANGIÇ (scripts/inject_premium.py) ==== */';B='/* ==== PREMIUM 1.1 SON ==== */'
for f in ['www/index.html','www/index_en.html']:
    p=os.path.join(root,f);s=open(p,encoding='utf-8').read()
    s=s.replace('<script src="premium.js"></script>\n','')
    if A in s:
        i=s.find(A);j=s.find(B)+len(B);s=s[:i]+s[j:]
    anchor='window.claude?.hot?.ready?window.claude.hot.ready(start)'
    assert s.count(anchor)==1,f
    s=s.replace(anchor,A+'\n'+code+'\n'+B+'\n'+anchor)
    open(p,'w',encoding='utf-8').write(s);print('ok',f)
