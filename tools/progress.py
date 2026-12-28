#!/usr/bin/env python3
"""Night Nets Cricket: writes the public progress page, https://ankurvit.github.io/night-nets/progress.html

The page reads status.json from the branch 'progress' and asks GitHub about the running checks by itself.
Run from any clone of the repository that may push. Several commands can be joined with --

  progress.py show
  progress.py now "What is happening at this moment"
  progress.py log "Something that has just happened"
  progress.py stage 0.41 "Full test run" run run=52300000000     (state: wait | run | done; run= is the number of the GitHub run)
  progress.py eta 0.41 "Tuesday 29 December"
  progress.py title 0.41 "Sleek look"
  progress.py feat 0.41 "A feature of this version, in plain words"
  progress.py add 0.49 "Title" "Friday 8 January"
  progress.py live 0.41 "1:10 am Wednesday"
Stage names: "Built", "New tests written", "Full test run", "Matches between two phones", "Put live"
Times are shown in India (IST). Take them from a real clock.
"""
import json,sys,time,subprocess,tempfile,os
sh=lambda *c,**k:subprocess.run(c,capture_output=True,text=True,check=True,**k).stdout
if len(sys.argv)<2:sys.exit(__doc__)
sh('git','fetch','-q','origin','+refs/heads/progress:refs/remotes/origin/progress')
S=json.loads(sh('git','show','origin/progress:status.json'));now=int(time.time()*1000);cmds=[[]]
for a in sys.argv[1:]:cmds.append([]) if a=='--' else cmds[-1].append(a)
b=lambda v:next(x for x in S['builds'] if x['v']==v)
new=lambda v,t,e:{'v':v,'t':t,'eta':e,'live':False,'stages':[{'n':'Built','state':'wait','w':3},{'n':'New tests written','state':'wait','w':1},{'n':'Full test run','state':'wait','kind':'tests','w':3},{'n':'Matches between two phones','state':'wait','kind':'matches','w':2},{'n':'Put live','state':'wait','w':1}],'feats':[]}
if cmds==[['show']]:
    print('NOW:',S['now'])
    for x in S['builds']:print(x['v'],'LIVE' if x['live'] else 'next',x['t'],'|',x['eta'],'|',', '.join(s['n']+' '+s['state'] for s in x['stages']) if not x['live'] else '')
    sys.exit()
for c in cmds:
    if not c:continue
    k=c[0]
    if k=='now':S['now']=c[1]
    elif k=='log':S['log'].append([now,c[1]])
    elif k=='feat':b(c[1]).setdefault('feats',[]).append(c[2])
    elif k=='title':b(c[1])['t']=c[2]
    elif k=='eta':b(c[1])['eta']=c[2]
    elif k=='add':
        i=next((i for i,x in enumerate(S['builds']) if x['live']),len(S['builds']));S['builds'].insert(i,new(*c[1:4]))
    elif k=='live':
        x=b(c[1]);x['live']=True;x['eta']=c[2]
        for s in x['stages']:s['state']='done'
        S['log'].append([now,f'v{c[1]} went live']);S['builds'].remove(x);S['builds'].append(x)
    elif k=='stage':
        s=next(s for s in b(c[1])['stages'] if s['n']==c[2]);s['state']=c[3]
        for q in c[4:]:
            n,v=q.split('=',1);s[n]=int(v) if n in('run','jobs','mins') else float(v) if n=='part' else v
    else:sys.exit('unknown command '+k)
S['at']=now
with tempfile.TemporaryDirectory() as d: # a commit without touching the files you are working on
    p=os.path.join(d,'status.json');json.dump(S,open(p,'w'),ensure_ascii=False,indent=1)
    blob=sh('git','hash-object','-w',p).strip();tree=sh('git','mktree',input=f'100644 blob {blob}\tstatus.json\n').strip()
    sh('git','push','-q','-f','origin',sh('git','commit-tree',tree,'-m','Progress').strip()+':refs/heads/progress')
print('progress page updated')
