import React from 'react';
import {AbsoluteFill, Easing, Html5Audio, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import directions from '../edit/cutaways.json';
import scenes from '../edit/continuity.json';
import {Camera, CaptionV4, ExcuseIcon, ProductObject} from './cut-v4.jsx';
import './continuity.css';

const frameAt = (seconds) => Math.round(seconds * 30);
const fit = (f, at, length = 11) => interpolate(f, [frameAt(at),frameAt(at) + length], [0,1], {
  extrapolateLeft:'clamp', extrapolateRight:'clamp', easing:Easing.bezier(.32,.03,.19,1),
});
const mix = (a,b,p) => a+(b-a)*p;
const reveal = (f,at,distance=18,length=10) => {
  const progress = fit(f,at,length);
  return {opacity:progress, transform:'translateY('+((1-progress)*distance)+'px)'};
};

const direction = Object.fromEntries(Object.entries(directions).map(([id,value]) =>
  [id, {hook:value.hook, punches:[]}]));

function Years({f}) {
  const count = f >= frameAt(13.29) ? 5 : Math.min(5,Math.floor(fit(f,11.38,18)*6));
  return <div className="c-years">
    <div className="c-year-axis" style={reveal(f,9.87)}><b>大二</b><span/><b>研二</b></div>
    <div className="c-years-value" style={reveal(f,11.39,24)}><b>{count}</b><span>年</span></div>
    <div className="c-years-ticks">{Array.from({length:5},(_,i)=><i key={i} className={i<count?'reached':''}/>)}</div>
  </div>;
}

const excuses = [
  [16.9,'没洗头','mirror'],[18.47,'没化妆','brush'],[19.37,'衣服不好看','shirt'],
  [20.73,'天气不好','weather'],[22.63,'背景不好','photo'],
];
function Excuses({f}) {
  const active=excuses.findLastIndex(([at])=>f>=frameAt(at));
  return <div className="c-excuses">{excuses.map(([at,label,icon],i)=>
    <div key={label} className={i===active?'c-selected':''} style={reveal(f,at,14)}>
      <ExcuseIcon type={icon}/><strong>{label}</strong><span>—</span>
    </div>)}</div>;
}

function Organization({f}) {
  const connect=fit(f,13.15,28);
  return <div className="c-org">
    <div className="c-org-title">
      <strong style={reveal(f,11.82)}><b>8</b> 个部门</strong>
      <span style={reveal(f,11.03)}>近百人团队</span>
    </div>
    <div className="c-org-grid">{Array.from({length:8},(_,i)=>
      <div key={i} style={reveal(f,11.94+i*.073,19)} aria-label={'部门 '+(i+1)}>
        <span/>{String(i+1).padStart(2,'0')}
      </div>)}</div>
    <svg className="c-connections" viewBox="0 0 850 143" aria-hidden="true">
      {[53,159,265,371,477,583,689,795].map((x,i)=><path key={x} d={'M'+x+' 2 V42 Q'+x+' 60 '+(x<425?x+15:x-15)+' 60 H'+(i<4?397:453)+' V139'}
        fill="none" pathLength="1" strokeDasharray="1" strokeDashoffset={1-connect} stroke="currentColor" strokeWidth="3"/>)}
    </svg>
    <div className="c-org-team" style={reveal(f,13.25,20)}><i/><i/><strong><b>2</b> 个人</strong></div>
  </div>;
}

function Order({f}) {
  const step= f>=frameAt(33.81)?2 : f>=frameAt(32.15)?1 : 0;
  const move=fit(f,32.15,19);
  return <div className="c-order" style={reveal(f,31.94,26)}>
    <div className="c-order-product"><ProductObject kind={2}/><div><small>短视频创作者</small><strong>口播字幕助手</strong></div></div>
    <div className="c-order-action">
      <div><small>当前状态</small><b>{['原型完成','客户确认购买','持续订阅'][step]}</b></div>
      <span className={step?'c-paid':''}>{['可试用','已成交','订阅续费'][step]}</span>
    </div>
    <div className="c-order-cursor" style={{transform:'translate('+(-215+215*move)+'px,'+(-80+80*move)+'px)'}}>
      <svg viewBox="0 0 36 42" width="54" height="63" aria-hidden="true"><path d="M3 3v32l9-8 7 12 6-3-6-13h12Z" fill="white" stroke="#1d2534" strokeWidth="2"/></svg>
    </div>
  </div>;
}

const salesSteps = [[39.30,'找到需求'],[40.40,'讲清价值'],[41.80,'找到客户'],[42.53,'客户付钱']];
const contextSteps = [[75.66,'具体问题','先确定要解决什么'],[78.43,'账号','内容怎么出'],[79.53,'产品','交付长什么样'],[80.50,'客户','谁需要这个结果']];
function Rows({f,rows}) {
  const active=rows.findLastIndex(([at])=>frameAt(at)<=f);
  return <div className="c-rows">{rows.map(([at,label,detail],i)=><div key={label}
    style={reveal(f,at,15)} className={i===active?'c-selected':''}>
    <span>{String(i+1).padStart(2,'0')}</span><b>{label}</b>{detail&&<small>{detail}</small>}
  </div>)}</div>;
}

function Path({f}) {
  const positions=[[47.53,'技术','{ }'],[48.9,'产品','◇'],[50.17,'收入','¥']];
  const active=positions.findLastIndex(([at])=>f>=frameAt(at));
  return <div className="c-path">
    {positions.map(([at,label,symbol],i)=><div key={label} className={i===active?'c-selected':''}
      style={reveal(f,at,14)}><span>{symbol}</span><b>{label}</b></div>)}
    <div className="c-path-rail" style={{'--distance':((fit(f,48.58,28)+fit(f,50.16,28))*50)+'%'}}><i/></div>
  </div>;
}

function Dialog({f}) {
  return <div className="c-dialog">
    <div style={reveal(f,21.43,24)}><small>我问</small><b>你平时模型是怎么调的？</b></div>
    <div style={reveal(f,24.77,24)}><small>聊到后来</small><b>微调是什么？</b></div>
  </div>;
}

const sources = [[51.73,'课程收款','课程'],[54,'会员续费','会员'],[56.87,'项目交付','项目']];
const failures = [[59.07,'打开工具','无法打开'],[60.53,'执行流程','运行中断'],[64.03,'检查输出','模板重复']];
function Audit({f}) {
  const focus = fit(f,48.83,20)*(1-fit(f,51.40,12));
  const switchTab=fit(f,58.84,15);
  const checking=switchTab>.40;
  const items = checking ? failures : sources;
  return <div className="c-audit">
    <div className="c-audit-tabs"><span className={!checking?'c-tab-active':''}>账目来源</span>
      <span className={checking?'c-tab-active':''}>流程验证</span><small>演示用界面</small></div>
    <div className="c-audit-body" style={{opacity:1-.3*Math.sin(switchTab*Math.PI)}}>
      <div className="c-audit-top" style={{transform:'scale('+(1+.021*focus)+')',borderColor:focus>.3?'var(--c-accent)':undefined}}>
        <div><small>{checking?'核对能不能跑通':'图中收款总额'}</small><strong>{checking?'工具 → 流程 → 内容':'¥ ····'}</strong></div>
        <span>{checking?'核对交付':'来源待拆分'}</span>
      </div>
      <div className="c-audit-list">{items.map(([at,label,type],i)=> <div key={label}
        style={reveal(f,at,17)}><span>{label}</span><b>{type}</b></div>)}</div>
    </div>
  </div>;
}

const productShots=[[23.95,'龙虾 U 盘'],[24.85,'数字人'],[25.67,'口播工具'],[26.78,'漫剧生成器']];

function ProductReel({scene,f}) {
  const appear=fit(f,scene.at,12);
  const dismiss=fit(f,scene.to-.34,10);
  const active=Math.max(0,productShots.findLastIndex(([at])=>frameAt(at)<=f));
  const travel=productShots.slice(1).reduce((position,[at])=>position+fit(f,at,11),0);
  const opacity=appear*(1-dismiss);
  return <AbsoluteFill className="c-product-reel" style={{
    opacity, transform:'translateX('+((1-appear)*68-dismiss*68)+'px)',
  }}>
    <h2>{scene.title}</h2>
    <div className="c-reel-track" style={{transform:'translateX('+(-travel*1080)+'px)'}}>
      {productShots.map(([,label],i)=><div key={label} className={'c-reel-product c-reel-product-'+i}>
        <div className="c-reel-icon"><ProductObject kind={i}/></div>
        <strong>{label}</strong>
      </div>)}
    </div>
    <div className="c-reel-segments" aria-hidden="true">
      {productShots.map(([,label],i)=><i key={label} className={i===active?'c-selected':''}/>)}
    </div>
  </AbsoluteFill>;
}

function WorkspaceContent({name,f}) {
  switch(name) {
    case 'years': return <Years f={f}/>;
    case 'excuses': return <Excuses f={f}/>;
    case 'org': return <Organization f={f}/>;
    case 'order': return <Order f={f}/>;
    case 'steps': return <Rows f={f} rows={salesSteps}/>;
    case 'path': return <Path f={f}/>;
    case 'dialog': return <Dialog f={f}/>;
    case 'audit': return <Audit f={f}/>;
    case 'context': return <Rows f={f} rows={contextSteps}/>;
    default: throw new Error('Unknown workspace scene '+name);
  }
}

const notes = {
  first:[],
  sales:[
    {at:53.93,to:61.83,items:[[53.93,'卖什么？'],[54.93,'卖给谁？'],[56.33,'为什么有人买？'],[59.63,'去哪儿找第一批客户？']]},
  ],
  claims:[
    {at:10.8,to:15.0,photo:'hall',tag:'杭州 AI 沙龙 · 情境示意'},
    {at:28.80,to:31.07,items:[[28.80,'99 元'],[29.80,'AI 暴富课']]},
    {at:36.93,to:41.14,items:[[36.93,'¥99'],[37.64,'¥199'],[38.47,'¥299'],[39.07,'¥399']]},
    {at:90.67,to:95.90,items:[[90.67,'先有业务'],[92.63,'→ AI 提效']]},
  ],
};
function SideNote({id,f}) {
  const note=notes[id].find(({at,to})=>frameAt(at)<=f&&f<frameAt(to));
  if (!note) return null;
  const opacity=fit(f,note.at,9)*(1-fit(f,note.to-.32,9));
  return <div className={'c-note'+(note.photo?' c-note-photo':'')} style={{opacity,transform:'translateY('+((1-opacity)*18)+'px)'}}>
    {note.photo ? <><Img src={staticFile('broll/'+note.photo+'.png')}/><small>{note.tag}</small></>
      : note.items.map(([at,label])=>f>=frameAt(at)&&<b key={label} style={reveal(f,at,11)}>{label}</b>)}
  </div>;
}

export function ContinuityCut({plan}) {
  const f=useCurrentFrame();
  const scene=scenes[plan.id].find(({at,to})=>frameAt(at)<=f&&f<frameAt(to));
  const overlay=scene?.layout==='overlay';
  const reel=scene?.layout==='reel';
  const resize=scene&&!overlay&&!reel?fit(f,scene.at,15)*(1-fit(f,scene.to-.50,15)):0;
  const panel=scene?fit(f,scene.at+(overlay?0:.18),12)*(1-fit(f,scene.to-.52,11)):0;
  const caption=plan.captions.find(({at,to})=>at<=f&&f<to);
  const inset=mix(0,72,resize);
  const top=mix(0,108,resize);
  const bottom=mix(0,1092,resize);
  return <AbsoluteFill className={'r-cut r-cut-'+plan.id+' c-cut c-'+plan.id}
    data-episode={plan.id} data-frame={f} data-shot={scene?.shot??'presenter'} data-resize={resize.toFixed(4)}>
    <div className="c-surface" style={{opacity:resize}}/>
    <AbsoluteFill className="c-live-window" style={{
      clipPath:'inset('+top+'px '+inset+'px '+bottom+'px round '+(25*resize)+'px)',
    }}>
      <AbsoluteFill style={{
        transform:'translateY('+((scene?.cameraY??0)*resize)+'px) scale('+mix(1,.875,resize)+')',
        transformOrigin:'center top',
      }}>
        <Camera plan={plan} direction={direction[plan.id]}/>
      </AbsoluteFill>
    </AbsoluteFill>
    <div className="c-window-line" style={{opacity:resize,top,bottom,left:inset,right:inset,borderRadius:25*resize}}/>
    {reel&&<ProductReel scene={scene} f={f}/>}
    {scene&&!reel&&<div className={'c-workspace'+(overlay?' c-overlay c-overlay-'+scene.shot:'')} style={{opacity:panel, transform:'translateY('+(38*(1-panel))+'px)'}}>
      <div className="c-workspace-head"><i/><strong>{scene.title}</strong></div>
      <WorkspaceContent name={scene.shot} f={f}/>
    </div>}
    <SideNote id={plan.id} f={f}/>
    <CaptionV4 caption={caption}/>
    <Html5Audio src={staticFile('media/'+plan.id+'.mp4')}/>
  </AbsoluteFill>;
}
