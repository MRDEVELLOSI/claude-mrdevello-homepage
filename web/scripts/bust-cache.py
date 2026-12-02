#!/usr/bin/env python3
# 변경된 public 파일의 ?v= 캐시 버전을 내용 해시로 갱신
import subprocess,hashlib,re,glob,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
changed=subprocess.run(['git','-C',R,'diff','--name-only','HEAD','--','public'],capture_output=True,text=True).stdout.split()
changed+=subprocess.run(['git','-C',R,'ls-files','--others','--exclude-standard','public'],capture_output=True,text=True).stdout.split()
targets=glob.glob(R+'/content/*/head.json')+glob.glob(R+'/content/*/body.html')
n=0
for c in changed:
  rel=c.split('public/',1)[1]
  if not re.search(r'\.(css|js)$',rel) or not os.path.exists(R+'/public/'+rel): continue
  h=hashlib.md5(open(R+'/public/'+rel,'rb').read()).hexdigest()[:8]
  url='/'+rel
  for t in targets:
    s=open(t,encoding='utf-8').read()
    ns=re.sub(re.escape(url)+r'(\?v=[^"\'\s\\]*)?(?=["\'\\])',url+'?v='+h,s)
    if ns!=s: open(t,'w',encoding='utf-8').write(ns); n+=1
print('updated refs in',n,'files for',len(changed),'changed')
