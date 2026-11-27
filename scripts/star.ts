import {createHash} from 'node:crypto';
import {strToU8} from 'fflate';

function block(opcode:string,next:string|null,parent:string|null,inputs={},fields={},topLevel=false) {
  return {opcode,next,parent,inputs,fields,topLevel,shadow:false,...(topLevel?{x:40,y:40}:{})};
}

export function addStars(project: any, files: Record<string,Uint8Array>, layer: number) {
  const star='<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><path d="M30 2 37 21 58 22 42 36 48 57 30 45 12 57 18 36 2 22 23 21Z" fill="#ffc857" stroke="#ad6b20" stroke-width="2"/></svg>';
  const starId=createHash('md5').update(star).digest('hex');files[starId+'.svg']=strToU8(star);
  const b:Record<string,any>={
    key:block('event_whenkeypressed','position',null,{}, {KEY_OPTION:['g',null]},true),
    position:block('motion_gotoxy','call','key',{X:[1,[4,'-160']],Y:[1,[4,'0']]}),
    call:{...block('procedures_call',null,'position',{count:[1,[4,'5']],gap:[1,[4,'60']]}),mutation:{tagName:'mutation',children:[],proccode:'星を並べる %s %s',argumentids:'["count","gap"]',warp:'false'}},
    def:{...block('procedures_definition','repeat',null,{custom_block:[1,'prototype']},{},true),x:420,y:40},
    prototype:{...block('procedures_prototype',null,'def',{count:[1,'count_shadow'],gap:[1,'gap_shadow']}),shadow:true,mutation:{tagName:'mutation',children:[],proccode:'星を並べる %s %s',argumentids:'["count","gap"]',argumentnames:'["個数","間隔"]',argumentdefaults:'["5","60"]',warp:'false'}},
    count_shadow:{...block('argument_reporter_string_number',null,'prototype',{}, {VALUE:['個数',null]}),shadow:true},
    gap_shadow:{...block('argument_reporter_string_number',null,'prototype',{}, {VALUE:['間隔',null]}),shadow:true},
    repeat:block('control_repeat',null,'def',{TIMES:[2,'count_arg'],SUBSTACK:[2,'clone']}),
    count_arg:block('argument_reporter_string_number',null,'repeat',{}, {VALUE:['個数',null]}),
    clone:block('control_create_clone_of','move','repeat',{CLONE_OPTION:[1,'myself']}),
    myself:{...block('control_create_clone_of_menu',null,'clone',{}, {CLONE_OPTION:['_myself_',null]}),shadow:true},
    move:block('motion_changexby','pause','clone',{DX:[2,'gap_arg']}),
    gap_arg:block('argument_reporter_string_number',null,'move',{}, {VALUE:['間隔',null]}),
    pause:block('control_wait',null,'move',{DURATION:[1,[4,'0.3']]}),
    cloned:{...block('control_start_as_clone','visible',null,{}, {},true),x:40,y:250},
    visible:block('looks_show','rest','cloned'),rest:block('control_wait','delete','visible',{DURATION:[1,[4,'1.8']]}),delete:block('control_delete_this_clone',null,'rest'),
  };
  project.targets.push({isStage:false,name:'星の練習',variables:{},lists:{},broadcasts:{},blocks:b,comments:{},currentCostume:0,costumes:[{name:'星',assetId:starId,md5ext:starId+'.svg',dataFormat:'svg',rotationCenterX:30,rotationCenterY:30}],sounds:[],volume:100,layerOrder:layer,visible:false,x:-160,y:0,size:50,direction:90,draggable:false,rotationStyle:'all around'});
}
