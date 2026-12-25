const assert=require('node:assert/strict')
global.window=global
const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})})
const canvas={focus(){},getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:canvas.width/16,height:canvas.height/16})}
global.document={createElement:()=>canvas}
let frame,time=0
global.requestAnimationFrame=fn=>frame=fn
global.Audio=class{paused=true;play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}}
require('../model.js');require('./art.js');require('./story.js')
const src=require('fs').readFileSync(__dirname+'/game.js','utf8')
eval(src.replace('    reset()','    reset();global.state=()=>({pending,reason,mirror,f,p,n,room,dead,end,active,tracks,played,t})'))
const buttons=[{},{},{},{},{}]
NightGame.mount({style:{setProperty(){}},querySelector:()=>canvas,querySelectorAll:()=>buttons},Study.defaults.game)
const wait=ms=>{for(let i=0;i<ms;i+=50)frame(time+=50)}
const approach=(x,y)=>{canvas.onclick({clientX:x+.5,clientY:y+.5});wait(5000)}
const click=(x,y)=>{approach(x,y);if(state().pending)buttons[0].onclick();wait(50)}
const check=id=>assert(state()[id]||state().room===id||state().f[id],JSON.stringify([id,state().room,state().p,state().f]))
wait(50);assert(!state().active);buttons[3].onclick()
click(21,5);check('lab')
for(const [x,y,id] of [[12,6,'scissors'],[4,13,'cut'],[4,13,'key'],[2,13,'mirror'],[21,5,'hall'],[21,4,'classroom'],[19,12,'drawer'],[19,12,'cd'],[1,4,'hall'],[33,4,'shock'],[33,4,'entry'],[32,4,'church']]){
 click(x,y);check(id)
}
assert.equal(state().active,'piano')
wait(62000);check('entry')
click(32,4);click(30,8);wait(11000);check('entry')
click(13,9);check('bottle');click(17,9);check('water');click(32,4);check('church')
approach(30,8);buttons[0].onclick()
for(let i=0;i<100&&!state().played;i++)wait(50)
check('play');assert(!state().active);wait(1950);assert(!state().active);wait(50);assert.equal(state().active,'box')
for(let i=0;i<200&&!state().f.saved;i++){wait(50);buttons[0].onclick()}
check('saved');click(state().n.x,state().n.y);check('bear')
for(const [x,y,id] of [[1,4,'entry'],[1,4,'hall'],[21,4,'classroom'],[19,12,'drawer'],[1,4,'hall'],[1,4,'lab'],[6,11,'give']]){
 click(x,y);check(id)
}
wait(9000);assert(state().tracks.box.paused);console.log('OK')
assert(state().f.cut&&state().f.key&&state().f.play&&state().f.bear)
NightGame.mount({style:{setProperty(){}},querySelector:()=>canvas,querySelectorAll:()=>buttons},Study.defaults.game,story,'hall')
canvas.onclick({clientX:12.5,clientY:9.5});wait(2200)
for(let i=0;i<100&&!state().dead;i++)wait(50)
assert(state().dead)
wait(1800);assert(!state().dead);assert.equal(state().p.y,6)
console.log('Blade checkpoint OK')
NightGame.mount({style:{setProperty(){}},querySelector:()=>canvas,querySelectorAll:()=>buttons},Study.defaults.game)
wait(50)
approach(4,13);assert(buttons[0].disabled)
buttons[2].onclick();assert(!state().pending)
approach(12,6);assert(!state().f.scissors)
assert.equal(buttons[0].textContent,'Pick up')
buttons[0].onclick();check('scissors')
approach(4,13);assert.equal(buttons[1].textContent,'Pull')
buttons[1].onclick();assert.equal(state().reason,'hair')
wait(1900);check('lab');check('scissors');assert(!state().f.cut&&!state().dead)
click(4,13);check('cut');buttons[0].onclick();check('key')
console.log('Choices and hair trap OK')
