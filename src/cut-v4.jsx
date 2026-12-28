import React from 'react';
import {AbsoluteFill, Easing, getRemotionEnvironment, Html5Audio, Img, OffthreadVideo, Sequence,
  interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import cuts from '../edit/cutaways.json';
import './cut-v4.css';

const fps = 30;
const options = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const clamp = (value, max = 1) => Math.max(0, Math.min(value, max));
const time = (seconds) => Math.round(seconds * fps);
const tween = (f, start, len = 10) => interpolate(f, [start,start + len], [0,1], {
  ...options, easing: Easing.out(Easing.cubic),
});
const bounce = (f, start) => spring({frame: Math.max(0, f-start), fps,
  config: {stiffness: 178, damping: 16, mass: .75}});
const num = (i) => String(i).padStart(2, '0');

function enter(f, at = 0, distance = 45) {
  const p = tween(f, at);
  return {opacity:p, transform:'translateY(' + (1-p)*distance + 'px)'};
}

function Slug({children, right}) {
  return <div className="r-slug"><span>{children}</span>{right && <strong>{right}</strong>}</div>;
}

function Label({children, dark = false}) {
  return <span className={'r-label ' + (dark ? 'r-label-dark' : '')}>{children}</span>;
}

function MainHead({eyebrow, children, f, at = 0}) {
  return <div className="r-main-head" style={enter(f, at, 42)}>
    <Label>{eyebrow}</Label>
    <h1>{children}</h1>
  </div>;
}

function HandPointer({x,y,click}) {
  return <div className="r-pointer" style={{left:x,top:y}}>
    {click !== undefined && click < 1 && <i style={{transform:'scale('+(0.5+click*1.9)+')',opacity:1-click}}/>}
    <svg width="70" height="84" viewBox="0 0 44 54"><path d="M3 3v43l11-11 8 16 7-4-8-15h16Z"
      fill="white" stroke="#1d1d23" strokeWidth="3" strokeLinejoin="round"/></svg>
  </div>;
}

export function Camera({plan, direction, wide = false}) {
  const f = useCurrentFrame();
  const punch = direction.punches.find(([a,b]) => time(a)<=f && f<time(b));
  const elapsed = punch ? f-time(punch[0]) : 0;
  const zoom = wide ? 1 : 1 + .047 * (punch ? tween(elapsed,0,11) : 0);
  const isField = plan.id === 'first';
  const hook = f < (plan.id === 'claims' ? 28 : 56);
  return <AbsoluteFill className={'r-camera r-camera-'+plan.id + (wide ? ' r-wide' : '')}>
    {wide && <><Slug right="现场画面">取外卖那天</Slug><div className="r-wide-title">就是这个操场</div></>}
    <div className="r-video-shell">
      <OffthreadVideo muted src={staticFile('media/'+plan.id+'.mp4')}
        style={{transform:'scale('+zoom+')'}} className={isField ? 'r-frame-field' : ''}/>
    </div>
    {!wide && <div className="r-film-shade"/>}
    {hook && !wide && <div className="r-hook">
      {direction.hook.map((line,i) => <strong key={line} style={{
        opacity: i===0 ? 1 : .35+.65*tween(f,0,11),
        transform:'translateX(' + (i===0 ? 0 : (1-tween(f,0,11))*40) + 'px)',
      }}>{line}</strong>)}
    </div>}
    {!hook && !wide && punch && <div className="r-punch" style={{
      ...enter(elapsed,0,33), transform:'translateX('+(-38*(1-tween(elapsed,0,11)))+'px) rotate(-4deg)'
    }}>{punch[2]}</div>}
    {wide && <div className="r-brackets"><i/><i/><i/><i/></div>}
  </AbsoluteFill>;
}

function Calendar({f}) {
  const years = Math.min(5, Math.floor(Math.max(0,f-8)/11));
  return <>
    <Slug right="时间经过">第一条口播</Slug>
    <MainHead f={f} eyebrow="从大二到研二">这段空白<span>有多长？</span></MainHead>
    <div className="r-calendar" style={{...enter(f,5,61),rotate:(-7+5*tween(f,6,20))+'deg'}}>
      <div className="r-ring"><i/><i/><i/><i/></div>
      <div className="r-calendar-top">大二 <i/> 研二</div>
      <div className="r-calendar-no" key={years} style={{
        transform:'scale('+(.87+.13*tween(f,8+11*years,8))+')'
      }}><b>{years}</b><span>年</span></div>
      <div className="r-ticks">
        {Array.from({length:5},(_,i)=><i key={i} className={i<years?'hit':''}>{num(i+1)}</i>)}
      </div>
      <div className="r-route" style={{width:(years/5*100)+'%'}}/>
    </div>
    <div className="r-stamp" style={{
      ...enter(f,108,55),transform:'rotate(-11deg) scale('+(.76+.24*bounce(f,108))+')'
    }}>第一条，今天拍</div>
  </>;
}

const excuseRows = [
  [10,'没洗头','mirror'], [55,'没化妆','brush'], [85,'衣服不好看','shirt'],
  [125,'天气不好','weather'], [181,'背景不好','photo'],
];

export function ExcuseIcon({type}) {
  const common={fill:'none',stroke:'currentColor',strokeWidth:4,strokeLinecap:'round',strokeLinejoin:'round'};
  const shapes={
    mirror:<><circle cx="44" cy="37" r="22"/><path d="M42 60v26m-14 0h28M32 36l14-14m-8 25 17-17"/></>,
    brush:<><path d="M24 58c15-5 14-19 25-23l10 10C53 57 49 70 24 72l-7-14zM46 35l30-22 7 8-25 25M22 59l-7 20"/></>,
    shirt:<path d="M31 21L13 35l10 20 12-6v38h36V49l12 6 10-20-19-14c-6 9-12 12-21 12s-16-3-22-12Z"/>,
    weather:<><path d="M25 56c-11 0-18-7-18-16s7-16 17-16c6-12 17-15 27-8 4 3 6 7 7 12 12-2 22 4 22 14S71 56 63 56Z"/><path d="m24 68-6 10m26-10-6 10m25-10-6 10"/></>,
    photo:<><rect x="13" y="18" width="67" height="55" rx="5"/><circle cx="60" cy="33" r="6"/><path d="M16 66l17-21 12 13 8-9 22 19"/></>,
  };
  return <svg viewBox="0 0 104 104" width="150" height="150" aria-hidden="true" {...common}>{shapes[type]}</svg>;
}

function Excuses({f}) {
  const active=Math.max(0,excuseRows.findLastIndex(([mark])=>f>=mark));
  const [when,line,icon]=excuseRows[active];
  return <>
    <Slug right="反复往后推">五年来的借口</Slug>
    <MainHead f={f} eyebrow="每次都有一个理由">今天又<span>拍不了。</span></MainHead>
    <div className="r-excuse-stage" style={{...enter(f,3),background:['#e7c89d','#fed0b8','#c3bec9','#b7c5d2','#e8d6bf'][active]}}>
      <div key={icon} style={{opacity:.4+.6*tween(f,when,8), transform:'translateY('+((1-tween(f,when,8))*25)+'px)'}}>
        <ExcuseIcon type={icon}/>
        <strong>{line}</strong>
      </div>
    </div>
    <div className="r-filmstrip">{excuseRows.map(([mark,label,type],i)=>
      <div key={type} className={active===i?'on':''} style={{opacity:f>=mark?1:.45}}>
        <ExcuseIcon type={type}/><span>{label}</span>
      </div>)}</div>
    <div className="r-transport"><i style={{width:(f/245*100)+'%'}}/></div>
  </>;
}

function Photo({f, picture}) {
  const shots = {
    track:{label:'情境示意', title:['趁拿外卖', '把第一条拍了'], note:'给自己一个马上行动的理由', pos:'50% 58%'},
    desk:{label:'情境示意', title:['技术越学越多', '收入还是一条'], note:'程序员的处境', pos:'48% 60%'},
    hall:{label:'亲历口述 · 情境示意', title:['杭州', 'AI 线下沙龙'], note:'从一场线下分享说起', pos:'50% 45%'},
  };
  const s=shots[picture];
  return <>
    <Img className="r-photo" src={staticFile('broll/'+picture+'.png')}
      style={{objectPosition:s.pos,transform:'scale('+(1.025+.105*clamp(f/175))+') translateX('+(-Math.min(11,f*.07))+'px)'}}/>
    <div className="r-photo-shade"/>
    <Slug right={s.label}>{s.note}</Slug>
    <div className="r-photo-title" style={enter(f,4,50)}><span>{s.title[0]}</span><strong>{s.title[1]}</strong></div>
  </>;
}

function RecordAction({f}) {
  const click=tween(f,30,12);
  return <>
    <Slug right="动作示意">开始做内容</Slug>
    <MainHead f={f} eyebrow="行动门槛">先按下<span>录制键。</span></MainHead>
    <div className="r-phone" style={{...enter(f,4),rotate:(10-16*tween(f,4,18))+'deg'}}>
      <div className="r-phone-lens">原片预览</div>
      <Img src={staticFile('broll/track.png')}/>
      <div className="r-focus-reticle"><i/><i/><i/><i/></div>
      <div className="r-record-button" style={{transform:'scale('+(1-.18*clamp(1-Math.abs(f-31)/6))+')'}}>
        <i style={{borderRadius:(50-37*click)+'%',width:(64-24*click)+'px',height:(64-24*click)+'px'}}/>
      </div>
      <span className="r-rec-time">{click===0?'准备录制':'● REC '+num(Math.floor((f-29)/30))}</span>
    </div>
    <HandPointer x={810-210*tween(f,10,27)} y={1340-85*tween(f,10,27)} click={f>=30?clamp((f-30)/13):undefined}/>
  </>;
}

function Departments({f}) {
  const people=tween(f,51,18);
  return <>
    <Slug right="个人招聘见闻">团队规模与岗位职责</Slug>
    <MainHead f={f} eyebrow="AI 架构师招聘">这份工作<span>要怎么分？</span></MainHead>
    <div className="r-org" style={enter(f,6)}>
      <div className="r-org-heading"><b style={enter(f,27,19)}>8</b><span style={enter(f,28,17)}>个部门</span><small>近百人团队</small></div>
      <div className="r-org-grid">
        {Array.from({length:8},(_,i)=><div key={i} style={enter(f,25+i*3,24)}><b>{num(i+1)}</b><i/></div>)}
      </div>
      <div className="r-wires"><div style={{width: (people*75)+'%'}}/><i style={{height:people*105}}/></div>
      <div className="r-org-end" style={enter(f,51,54)}>
        <div className="r-person"/><div className="r-person"/><span><b>2</b>个人</span>
      </div>
    </div>
    <div className="r-org-note" style={enter(f,126)}>两个人，要支持八个部门的业务。</div>
  </>;
}

function Robot({f}) {
  return <>
    <Slug right="工作量与职责">招聘见闻</Slug>
    <div className="r-robot-head" style={{...enter(f,2,50),transform:'rotate('+(-8+9*bounce(f,2))+'deg)'}}>
      <i/><span/><span/><b/>
    </div>
    <div className="r-robot-strike" style={{width:690*tween(f,8,19)}}/>
    <div className="r-robot-type" style={enter(f,7,35)}>程序员，也有<span>工作边界。</span></div>
  </>;
}

function Language({f}) {
  return <>
    <Slug right="核心观点">你真正该补的是</Slug>
    <BrowserChrome dark title="学习清单" style={{...enter(f,0,32),top:470}}>
      <div className="r-code-lines">
        <b>const nextSkill =</b>
        <code>{f<22?'learnLanguage(10)':'buildBusiness()'}</code>
        <span style={{width:515*tween(f,6,16),opacity:1-tween(f,19,7)}}/>
      </div>
    </BrowserChrome>
    <div className="r-robot-type r-language-type" style={enter(f,16,31)}>下一课 <span>商业闭环</span></div>
  </>;
}

const productNames = ['龙虾 U 盘','数字人','口播工具','漫剧生成器'];

export function ProductObject({kind}) {
  if (kind === 0) return <div className="r-usb"><div/><b/><i/></div>;
  if (kind === 1) return <div className="r-avatar"><i/><b/><b/><span/><em/></div>;
  if (kind === 2) return <div className="r-mic"><i/><span/><b/></div>;
  return <div className="r-comic"><div>✦</div><div><i/><i/></div><div>▶</div></div>;
}

function Products({f}) {
  const active=Math.min(3,Math.floor(f/27));
  return <>
    <Slug right="口播举例">能卖的 AI 产品</Slug>
    <MainHead f={f} eyebrow="从产品形态看">它们长得<span>不一样。</span></MainHead>
    <div className="r-product-reel">
      {productNames.map((name,i)=>
        <div key={name} className={'r-product-show r-product-'+i} style={{
          opacity:i===active ? 1 : 0,
          transform:'scale('+(i===active ? 1.03-.03*tween(f,i*27,13) : .95)+')',
        }}><ProductObject kind={i}/><b>{name}</b></div>)}
    </div>
    <div className="r-reel-dots">{productNames.map((n,i)=><i key={n} className={i===active?'hit':''}>{num(i+1)}</i>)}</div>
  </>;
}

function BrowserChrome({title, children, dark=false, style={}}) {
  return <div className={'r-browser '+(dark?'r-browser-dark':'')} style={style}>
    <div className="r-browser-header"><i/><i/><i/><strong>{title}</strong></div>
    {children}
  </div>;
}

function Checkout({f}) {
  const p=tween(f,14,35);
  const q=tween(f,89,25);
  const state=f<50?0:f<111?1:2;
  return <>
    <Slug right="操作示意">从技术到成交</Slug>
    <MainHead f={f} eyebrow="做得出来之后">谁愿意<span>付钱？</span></MainHead>
    <div className="r-screen-stack" style={enter(f,5,54)}>
      <BrowserChrome title="产品交付练习" style={{transform:'translateX('+(-12*p)+'px) scale('+(1+.04*q)+')'}}>
        <div className="r-checkout-screen">
          <nav><strong>产品演示</strong><span>需求</span><span>产品</span><span>订单</span></nav>
          <div className="r-checkout-product">
            <div className="r-product-photo"><ProductObject kind={2}/></div>
            <div><small>给内容创作者</small><h2>口播字幕助手</h2><div className="r-underlines"><i/><i/><i/></div></div>
          </div>
          <div className="r-checkout-actions">
            <span>{['原型已完成','产品可试用','客户确认购买'][state]}</span>
            <button className={state===2?'done':''}>{['发布试用','确认购买','✓ 成交'][state]}</button>
          </div>
        </div>
      </BrowserChrome>
      <div className="r-zoom-frame" style={{opacity:tween(f,50,15)*(1-tween(f,149,13))}}/>
    </div>
    <HandPointer x={240+570*p-17*q} y={1145-35*p+12*q}
      click={f>=49&&f<70?(f-49)/21:f>=116&&f<137?(f-116)/21:undefined}/>
    <div className="r-demo-note" style={enter(f,50)}>功能可用 <span>→</span> 客户愿意买</div>
  </>;
}

const flowSteps = [[0,'听见需求'],[34,'讲清价值'],[76,'找到客户'],[101,'收下付款']];
function Funnel({f}) {
  const active=flowSteps.findLastIndex(([at])=>f>=at);
  return <>
    <Slug right="交易路径">找到客户，收到付款</Slug>
    <MainHead f={f} eyebrow="商业这一步">钱怎么<span>进来的？</span></MainHead>
    <div className="r-flow-list">
      {flowSteps.map(([at,label],i)=><div className={'r-flow-row '+(i===active?'live':'')} key={label}
        style={{...enter(f,at,31),width:(100-i*8)+'%',borderColor:i<=active?'var(--hot)':undefined}}>
        <span>{num(i+1)}</span><b>{label}</b><em>{i<active?'✓':i===active?'●':'·'}</em>
      </div>)}
    </div>
    <div className="r-flow-thread" style={{height:540*clamp((f-12)/116)}}/>
  </>;
}

function Conveyor({f}) {
  const step=f<55?0:f<93?1:2;
  const labels=['技术','产品','收入'];
  return <>
    <Slug right="商业闭环">一个完整链路</Slug>
    <MainHead f={f} eyebrow="把技术变成收入">中间要过<span>两道工序。</span></MainHead>
    <div className="r-conveyor">
      {labels.map((label,i)=><div key={label} className={step>=i?'active':''}>
        <span>{num(i+1)}</span><div className={'r-conveyor-symbol c'+i}>{['{ }','◧','¥'][i]}</div><b>{label}</b>
      </div>)}
      <div className="r-belt"><i/><i/><i/><i/><i/></div>
      <div className="r-cargo" style={{left:151+297*tween(f,44,29)+293*tween(f,95,29)}}/>
    </div>
    <div className="r-stamp r-conveyor-stamp" style={{...enter(f,127),transform:'rotate(-8deg)'}}>链路跑通</div>
  </>;
}

function Questions({f}) {
  const rows=[[0,'卖什么？'],[27,'卖给谁？'],[71,'为什么有人买？'],[160,'第一批客户在哪？']];
  return <>
    <Slug right="成交之前">从四个问题开始</Slug>
    <MainHead f={f} eyebrow="先写在纸上">把技术<span>变成一门生意。</span></MainHead>
    <div className="r-notebook" style={{...enter(f,4,48),rotate:'-3deg'}}>
      {rows.map(([at,line],i)=><div key={line}><b>{num(i+1)}</b><span>{f>=at?Array.from(line).slice(0,Math.floor((f-at)/3)+1).join(''):''}</span><i style={{opacity:f>=at?1:0}}>↗</i></div>)}
    </div>
  </>;
}

function MegaHeadline({f}) {
  return <>
    <Slug right="常见宣传话术">宣传举例</Slug>
    <div className="r-mega-type" style={{...enter(f,0,110),scale:String(.82+.18*bounce(f,0))}}>
      <span>靠 AI</span><b>月入</b><em>几十万？</em>
    </div>
    <div className="r-mega-strike" style={{width:(tween(f,22,15)*850)+'px'}}/>
    <div className="r-red-ribbon" style={enter(f,23)}>一句话术，先拆开看。</div>
  </>;
}

function ModelQuestion({f}) {
  const q='你平时模型是怎么调的？';
  return <>
    <Slug right="对话示意">线下沙龙见闻</Slug>
    <MainHead f={f} eyebrow="我当面问他">把话题拉回<span>具体操作。</span></MainHead>
    <BrowserChrome dark title="交谈记录 · 示意" style={enter(f,4,52)}>
      <div className="r-model-screen"><div className="r-model-input">
        {q.slice(0,Math.floor(f/3)+1)}<i/>
      </div><div className="r-model-wait" style={enter(f,65)}><i/><i/><i/></div>
      <div className="r-model-question" style={enter(f,102)}>微调是什么？</div></div>
    </BrowserChrome>
    <div className="r-question-mark" style={{
      opacity:tween(f,93,11),transform:'rotate(-11deg) scale('+(.76+.24*bounce(f,93))+')'
    }}>?</div>
  </>;
}

function PriceTag({f}) {
  return <>
    <Slug right="讲述者回忆">转头上台卖课</Slug>
    <MainHead f={f} eyebrow="AI 暴富课">课的标价</MainHead>
    <div className="r-price-string"/>
    <div className="r-ticket" style={{transform:'rotate('+(12-19*bounce(f,3))+'deg) translateY('+((1-tween(f,0,16))*90)+'px)'}}>
      <i/><span>课程售价</span><strong><small>¥</small>99</strong><b>元</b>
    </div>
    <div className="r-price-caption" style={enter(f,26)}>讲台上的转场，比故事还快。</div>
  </>;
}

function Prices({f}) {
  const amounts=[99,199,299,399];
  const reveal=tween(f,47,22);
  return <>
    <Slug right="用自己的话术做对照">价格反问</Slug>
    <MainHead f={f} eyebrow="口播里的假设">每月稳定赚<span>十几万？</span></MainHead>
    <div className="r-price-paper" style={{...enter(f,45,65),rotate:(-7+4*reveal)+'deg'}}>
      <div className="r-paper-top"><b>课程价目</b><span>话术示意</span></div>
      {amounts.map((n,i)=><div key={n} style={enter(f,[99,119,138,157][i],26)}><span>{num(i+1)}</span><strong>¥ {n}</strong><i/></div>)}
      <div className="r-price-footer">为什么低价卖方法？</div>
    </div>
  </>;
}

const invoiceRows = [['课程收款','课程'],['会员续费','会员'],['真实项目交付','项目']];
function Audit({f}) {
  const split=tween(f,147,40);
  const hit=f<224?0:f<306?1:2;
  return <>
    <Slug right="账目示意 · 无实际收入数据">拆开收益截图</Slug>
    <MainHead f={f} eyebrow="第一眼只看到总额">截图里的钱<span>从哪儿来？</span></MainHead>
    <div className="r-audit-wrap" style={enter(f,8,54)}>
      <BrowserChrome title="收入来源核对" dark style={{
        transform:'translateY('+(-50*split)+'px) scale('+(1-.092*split)+')'
      }}>
        <div className="r-audit-screen">
          <div className="r-audit-total"><small>本月收款</small><b>¥ ····</b><span>收入来源待拆分</span></div>
          <div className="r-audit-bars" style={{opacity:1-.7*split}}>
            {[24,47,34,51,63,49,58,83,74,93,84,97].map((n,i)=><i key={i} style={{height:(n*tween(f,16+i*3,20))+'%'}}/>)}
          </div>
          <div className="r-audit-zoom" style={{opacity:tween(f,51,14)*(1-tween(f,138,13))}}/>
        </div>
      </BrowserChrome>
      <HandPointer x={720-410*tween(f,47,75)} y={846-461*tween(f,48,75)}
        click={f>135?clamp((f-135)/23):undefined}/>
    </div>
    <div className="r-ledger" style={enter(f,141,49)}>
      {invoiceRows.map(([label,key],i)=>
        <div key={key} className={hit===i?'hot':''} style={enter(f,[184,224,307][i],24)}>
          <span>{label}</span><strong>{key}</strong>
        </div>)}
    </div>
    <div className="r-audit-annotation" style={enter(f,322)}>同一张截图，可以有不同的收入来源。</div>
  </>;
}

function Factory({f}) {
  const position=(f%52)/52;
  const belt=f>=147;
  const stopped=f>=47;
  return <>
    <Slug right={belt?'复制工作流':'跑一遍会遇到什么'}>{belt?'套同一份模板':'先检查能不能跑'}</Slug>
    <MainHead f={f} eyebrow={belt?'批量产出':'跟着步骤操作'}>{belt?'平台上看到':'工具能用了吗？'}<span>{belt?'会是什么？':'流程跑通了吗？'}</span></MainHead>
    {!belt && <BrowserChrome dark title="工具与流程 · 操作示意" style={enter(f,2,45)}>
      <div className="r-factory-test">
        <div className="r-factory-test-bar"><span>打开工具</span><em className="error">× 无法打开</em></div>
        <div className="r-failure-track"><i style={{width:((stopped ? .43 : .8*tween(f,1,45))*100)+'%'}}/></div>
        <div className="r-factory-test-bar" style={enter(f,47,30)}>
          <span>执行流程</span><em className="error">× 运行中断</em>
        </div>
        <div className="r-factory-events">
          <i/><i/><i className={stopped?'void':''}/><i/>
        </div>
      </div>
    </BrowserChrome>}
    {belt && <>
      <div className="r-factory-viewport">
        {[0,1,2].map((row)=><div key={row} className="r-factory-lane" style={{
          transform:'translateX('+(-313+position*313+(row%2?-53:0))+'px)',
        }}>{Array.from({length:6},(_,i)=><div key={i}>
          <div className="r-clone-art"><i/><i/><i/></div><b>同款内容</b><i/>
        </div>)}</div>)}
      </div>
      <div className="r-factory-stop" style={{...enter(f,165,54),transform:'rotate(-8deg) scale('+(.68+.32*bounce(f,165))+')'}}>又一条同款</div>
    </>}
  </>;
}

function Target({f}) {
  const p=tween(f,37,51);
  return <>
    <Slug right="回到落地">解决具体问题</Slug>
    <MainHead f={f} eyebrow="先定位需求">把一个问题<span>看清楚。</span></MainHead>
    <div className="r-target-paper" style={enter(f,12)}>
      <div className="r-target-lines"><i/><i/><i/><i/><i/><i/></div>
      <div className="r-target-word">具体问题</div>
      <div className="r-lens" style={{left:45+370*p,top:75+190*p,scale:String(.82+.18*p)}}><b>具体问题</b><i/></div>
    </div>
  </>;
}

function Contexts({f}) {
  const vals=[[0,'账号','内容怎么出'],[31,'产品','交付长什么样'],[62,'客户','要解决什么']];
  const active=vals.findLastIndex(([a])=>f>=a);
  return <>
    <Slug right="业务环境">为什么不能照搬</Slug>
    <MainHead f={f} eyebrow="三个变量">同样用 AI，<span>方法会变。</span></MainHead>
    <div className="r-context-rack">
      {vals.map(([at,label,value],i)=><div className={active===i?'active':''} key={label}
        style={{...enter(f,at,35),rotate:((i-1)*4)+'deg'}}>
        <small>{num(i+1)}</small><b>{label}</b><span>{value}</span>
      </div>)}
      <div className="r-context-wire" style={{height:158+117*tween(f,63,40)}}/>
    </div>
  </>;
}

function Scale({f}) {
  const p=tween(f,58,37);
  return <>
    <Slug right="顺序决定方向">落回自己的业务</Slug>
    <MainHead f={f} eyebrow="真正值钱的一步">先有业务<span>再让 AI 提效。</span></MainHead>
    <div className="r-scale-workspace" style={enter(f,5)}>
      <div className="r-base-block">业务</div><div className="r-up-arrow" style={{height:42+285*p}}>↑</div>
      <div className="r-ai-block" style={{opacity:p,transform:'translateY('+(40*(1-p))+'px)'}}>AI</div>
      <div className="r-scale-ticks">{Array.from({length:5},(_,i)=><i key={i}/>)}</div>
    </div>
  </>;
}

const screens = {
  calendar:Calendar, excuses:Excuses, record:RecordAction, departments:Departments, products:Products,
  robot:Robot, language:Language, checkout:Checkout, funnel:Funnel, conveyor:Conveyor, questions:Questions,
  headline:MegaHeadline, model:ModelQuestion, tag:PriceTag, prices:Prices, audit:Audit, factory:Factory,
  target:Target, contexts:Contexts, scale:Scale,
};

function Cutaway({entry, episode}) {
  const f=useCurrentFrame();
  const Film=entry.shot==='track'||entry.shot==='desk'||entry.shot==='hall';
  const Screen=screens[entry.shot];
  const moving=entry.shot==='audit'||entry.shot==='departments'||entry.shot==='checkout';
  const wipe=['calendar','departments','prices','audit','factory','scale'].includes(entry.shot);
  return <AbsoluteFill className={'r-scene r-'+entry.tone}>
    <div className="r-grain"/>
    <div className="r-scene-content" style={{
      transform:'scale('+(moving ? 1 + .022*tween(f,18,46) : 1 + .006*tween(f,3,21))+')'
    }}>
      {Film ? <Photo f={f} picture={entry.shot}/> : <Screen f={f} episode={episode}/>}
    </div>
    {wipe && f<6 && <div className="r-shutter" style={{width:(1-tween(f,0,6))*100+'%'}}/>}
  </AbsoluteFill>;
}

export function CaptionV4({caption, light}) {
  if (!caption) return null;
  const units=[...caption.text].reduce((sum,char)=>sum+(/[^\u0020-\u007e]/.test(char)?1:.65),0);
  return <div className={'r-caption '+(light?'r-caption-paper':'')}><span style={{fontSize:Math.min(52,Math.floor(904/units))}}>{caption.text}</span></div>;
}

export function Recut({plan}) {
  const f=useCurrentFrame();
  const source=staticFile('media/'+plan.id+'.mp4');
  const direction=cuts[plan.id];
  const current=direction.medias.find((item)=>time(item.at)<=f && f<time(item.to));
  const caption=plan.captions.find((item)=>item.at<=f && f<item.to);
  const wide=current?.shot==='stadium';
  const preview=getRemotionEnvironment().isStudio;
  const chapter=plan.chapters.findLastIndex((item)=>item.at<=f);
  return <AbsoluteFill className={'r-cut r-cut-'+plan.id} data-episode={plan.id} data-frame={f}
    data-shot={current?.shot ?? 'presenter'}>
    {(preview||!current||wide) && <AbsoluteFill style={{opacity:current&&!wide?0:1}}>
      <Camera plan={plan} direction={direction} wide={wide}/>
    </AbsoluteFill>}
    {current && !wide && <Sequence from={time(current.at)} durationInFrames={time(current.to)-time(current.at)} layout="none">
      <Cutaway entry={current} episode={plan.id}/>
    </Sequence>}
    <CaptionV4 caption={caption} light={current?.tone==='paper'||wide}/>
    <div className={'r-progress '+(current?.tone==='paper'||wide?' r-progress-paper':'')}>
      {plan.chapters.map(({at},i)=>{
        const end=plan.chapters[i+1]?.at??plan.frames;
        return <div key={at} style={{flex:end-at}} className={i<chapter?'past':''}>
          <i style={{width:(clamp((f-at)/(end-at))*100)+'%'}}/>
        </div>;
      })}
    </div>
    <Html5Audio src={source}/>
  </AbsoluteFill>;
}
