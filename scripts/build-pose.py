"""Make the comparison set and the fitted centers available as editable Scratch blocks."""
import csv
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo

root=Path(__file__).resolve().parents[1]/'docs/pose'
with (root/'poses.csv').open() as f:
    rows=list(csv.DictReader(f))
test=[r for r in rows if r['split']=='compare']
blocks={}
variables={k:[k,0] for k in ['方式','例','正解','予測','待→待','待→進','進→待','進→進']}
lists={k:[title,[conv(r[k]) for r in test]] for k,title,conv in
       [('truth','正解一覧',str),('arm','腕',int),('background','背景',int)]}
lists['pred']=['予測一覧',[]]

def block(op,fields=None,**args):
    key = 'b'+str(len(blocks))
    slots = {}
    blocks[key] = dict(opcode=op,inputs=slots,fields=fields or {},parent=None,next=None,shadow=False,topLevel=False)
    for name,v in args.items():
        if isinstance(v,tuple):
            child, = v
            blocks[child]['parent'] = key
            slots[name] = [2,child] if name.startswith('SUBSTACK') or name in ('CONDITION','OPERAND') else [3,child,[10,'']]
        elif v in variables:
            slots[name] = [3,[12,v,v],[10,'']]
        else:
            slots[name] = [1,[4 if isinstance(v,int) else 10,str(v)]]
    return (key,)


def chain(*nodes):
    for (a,),(b,) in zip(nodes,nodes[1:]):
        blocks[a]['next'] = b
        blocks[b]['parent'] = a
    return nodes[0]


def put(k,v):
    return block('data_setvariableto',{'VARIABLE':[k,k]},VALUE=v)


def compare(op,x,y):
    return block('operator_'+op,OPERAND1=x,OPERAND2=y)


def script(x,*nodes):
    blocks[chain(*nodes)[0]].update(topLevel=True,x=x,y=30)


def field(k):
    return {'LIST':[lists[k][0],k]}

def item(k,i):
    return block('data_itemoflist',field(k),INDEX=i)

def inc(k,v=1):
    return block('data_changevariableby',{'VARIABLE':[k,k]},VALUE=v)

def distance(label,biased):
    group=[r for r in rows if r['split']=='train' and r['truth']==label]

    def square(k):
        center=sum(int(r[k]) for r in group)//len(group)
        if biased and k=='background':
            center=100 if label=='kime' else 0
        def diff():
            return block('operator_subtract',NUM1=item(k,'例'),NUM2=center)
        return block('operator_multiply',NUM1=diff(),NUM2=diff())
    return block('operator_add',NUM1=square('arm'),NUM2=square('background'))

def score(prefix):
    return block('control_if_else',CONDITION=compare('equals','予測','stand'),
                 SUBSTACK=inc(prefix+'待'),SUBSTACK2=inc(prefix+'進'))

def reset():
    return [*[put(k,0) for k in variables],block('data_deletealloflist',field('pred'))]

script(20,block('event_whenflagclicked'),*reset())
for i,name in enumerate(['偏りあり','背景均等','ルール'],1):
    decide=(compare('gt',item('arm','例'),64) if i==3 else
            compare('lt',distance('kime',i==1),distance('stand',i==1)))
    script(320+(i-1)*1380,block('event_whenkeypressed',{'KEY_OPTION':[str(i),None]}),
           *reset(),put('方式',name),
           block('control_repeat',TIMES=block('data_lengthoflist',field('truth')),SUBSTACK=chain(
               inc('例'),put('正解',item('truth','例')),
               block('control_if_else',CONDITION=decide,SUBSTACK=put('予測','kime'),SUBSTACK2=put('予測','stand')),
               block('data_addtolist',field('pred'),ITEM='予測'),
               block('control_if_else',CONDITION=compare('equals','正解','stand'),
                     SUBSTACK=score('待→'),SUBSTACK2=score('進→')))))
svg = """<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360">
<rect width="480" height="360" fill="#16344a"/>
<g fill="#fff" font-family="sans-serif">
<text x="16" y="32" font-size="19">ポーズ判定　正解 → 予測</text>
<text x="16" y="306" font-size="14">1 偏りあり　2 背景均等　3 ルール</text>
<text x="16" y="335" font-size="14">待 ＝ stand　進 ＝ kime　緑の旗でリセット</text>
</g></svg>""".encode()
asset = hashlib.md5(svg,usedforsecurity=False).hexdigest()
stage = dict(isStage=True,name='Stage',variables=variables,lists=lists,broadcasts={},blocks=blocks,
             comments={},currentCostume=0,sounds=[],volume=100,layerOrder=0,tempo=60,
             videoTransparency=50,videoState='off',textToSpeechLanguage=None,
             costumes=[dict(name='姿勢',dataFormat='svg',assetId=asset,md5ext=asset+'.svg',
                            bitmapResolution=1,rotationCenterX=240,rotationCenterY=180)])
monitors = [dict(id=k,mode='default',opcode='data_variable',params={'VARIABLE':k},
                 spriteName=None,value=0,width=0,height=0,x=12,y=43+i*31,visible=True,
                 sliderMin=0,sliderMax=100,isDiscrete=True) for i,k in enumerate(variables)]
for i,(key,(title,values)) in enumerate((k,lists[k]) for k in ['truth','pred']):
    monitors.append(dict(id=key,mode='list',opcode='data_listcontents',params={'LIST':title},
                         spriteName=None,value=values,width=128,height=234,x=204+i*135,y=48,visible=True))
project = dict(targets=[stage],monitors=monitors,extensions=[],
               meta=dict(semver='3.0.0',vm='0.2.0',agent='TurboWarp Plus Guides'))
with ZipFile(Path(__file__).resolve().parents[1]/'docs/pose/pose.sb3','w') as z:
    z.writestr(ZipInfo('project.json'),json.dumps(project,ensure_ascii=False).encode())
    z.writestr(ZipInfo(asset+'.svg'),svg)
