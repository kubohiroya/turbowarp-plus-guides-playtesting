"""Build the projection experiment with native Scratch blocks."""
import hashlib
import json
from zipfile import ZipFile, ZipInfo


def examples(path):
    blocks={}
    variables={k:[k,0] for k in ['表示','横位置','距離','倍率']}
    lists={}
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



    def op(name,a,b):
        return block('operator_'+name,NUM1=a,NUM2=b)

    def render():
        return [
            block('control_if_else',CONDITION=compare('equals','表示',1),
                  SUBSTACK=put('距離',240),SUBSTACK2=put('距離',480)),
            block('control_if_else',CONDITION=compare('equals','表示',3),
                  SUBSTACK=put('倍率',1),SUBSTACK2=put('倍率',op('divide',240,'距離'))),
            block('motion_gotoxy',X=op('multiply','横位置','倍率'),Y=0),
            block('looks_setsizeto',SIZE=op('multiply',100,'倍率'))
        ]
    script(0,block('event_whenflagclicked'),put('横位置',80),put('表示',1),*render())
    for i in (1,2,3):
        script(460*i,block('event_whenkeypressed',{'KEY_OPTION':[str(i),None]}),put('表示',i),*render())
    script(1840,block('event_whenthisspriteclicked'),put('表示',op('add',op('mod','表示',3),1)),*render())
    files={}
    def costume(name,w,h,body):
        svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{body}</svg>'.encode()
        asset=hashlib.md5(svg,usedforsecurity=False).hexdigest()
        files[asset+'.svg']=svg
        return dict(name=name,dataFormat='svg',assetId=asset,md5ext=asset+'.svg',bitmapResolution=1,
                    rotationCenterX=w//2,rotationCenterY=h//2)
    sky=costume('港',480,360,'''<rect width="480" height="360" fill="#132f49"/>
<path d="M0 180H480 M240 0V360" stroke="#87bed0" stroke-dasharray="4 4"/>
<g font-family="sans-serif" font-size="17" fill="white">
<text x="24" y="290">1　近く　　 2　遠く　　 3　平行</text>
<text x="24" y="330">灯りを押しても切り替わります</text></g>''')
    lamp=costume('光',96,96,'''<circle cx="48" cy="48" r="47" fill="#ffad33"/>
<circle cx="48" cy="48" r="32" fill="#ffeb76"/><circle cx="48" cy="48" r="14" fill="white"/>''')
    common=dict(lists={},broadcasts={},comments={},currentCostume=0,sounds=[],volume=100)
    stage=dict(**common,isStage=True,name='Stage',variables=variables,blocks={},layerOrder=0,tempo=60,
               videoTransparency=50,videoState='off',textToSpeechLanguage=None,costumes=[sky])
    sprite=dict(**common,isStage=False,name='灯り',variables={},blocks=blocks,costumes=[lamp],layerOrder=1,
                visible=True,x=80,y=0,size=100,direction=90,draggable=False,rotationStyle="don't rotate")
    monitors=[dict(id=k,mode='default',opcode='data_variable',params={'VARIABLE':k},
                   spriteName=None,value=0,width=0,height=0,x=12,y=10+i*31,visible=True,
                   sliderMin=0,sliderMax=100,isDiscrete=True) for i,k in enumerate(variables)]
    project=dict(targets=[stage,sprite],monitors=monitors,extensions=[],
                 meta=dict(semver='3.0.0',vm='0.2.0',agent='TurboWarp Plus Guides'))
    files['project.json']=json.dumps(project,ensure_ascii=False).encode()
    with ZipFile(path,'w') as z:
        for name,data in files.items():
            z.writestr(ZipInfo(name),data)

if __name__=='__main__':
    from pathlib import Path
    examples(Path(__file__).resolve().parents[1]/'docs/media/light.sb3')
