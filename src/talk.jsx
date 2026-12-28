import React from 'react';
import {AbsoluteFill, Easing, Html5Audio, OffthreadVideo, interpolate,
  staticFile, useCurrentFrame} from 'remotion';
import './talk.css';

const palettes = {
  amber: {accent: '#ffce85', low: '#e6ac68', base: '#181816', middle: '#302821'},
  lime: {accent: '#dffc9a', low: '#b9dc80', base: '#131a18', middle: '#27382f'},
  coral: {accent: '#ff9e81', low: '#ef826d', base: '#1c1718', middle: '#382725'},
};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const easeOut = Easing.out(Easing.cubic);
const ramp = (frame, a, b) => interpolate(frame, [a, b], [0, 1], {...clamp, easing: easeOut});
const motion = (frame, start, end, fade = 9) =>
  ramp(frame, start, start + fade) * (1 - ramp(frame, end - fade, end));

function FrameHeader({plan, variant}) {
  const frame = useCurrentFrame();
  const current = plan.chapters.findLastIndex((chapter) => chapter.at <= frame);
  const chapter = plan.chapters[Math.max(0, current)];
  const openingLength = plan.id === 'claims' ? 154 : 165;
  const opening = variant === 'v1' || frame < openingLength;
  const title = opening ? plan.title : [chapter.label];
  const cues = opening ? 0 : Math.max(openingLength, chapter.at);
  const reveal = ramp(frame, cues - 2, cues + 13);
  const fontSize = opening ? 78 : title[0].length > 11 ? 55 : 64;
  return <header className={'top ' + (opening ? 'top-opening' : 'top-chapter')}>
    <div className="topline"><span className="series"><i/>{plan.series}</span>{opening && <span className="stage">真人口播</span>}</div>
    <h1 style={{fontSize, opacity: Math.max(.76, reveal), transform: 'translateY(' + (1 - reveal) * 10 + 'px)'}}>
      {title.map((line, i) => <span key={i} className={i === 1 ? 'accent' : ''}>{line}</span>)}
    </h1>
  </header>;
}

function Presenter({plan, weight, variant}) {
  const frame = useCurrentFrame();
  const opening = plan.shot === 'track';
  const source = staticFile('media/' + plan.id + '.mp4');
  const baseline = variant === 'v1';
  const widescreen = baseline ? 0 : Math.max(0, ...(plan.wide ?? []).map(([a, b]) => motion(frame, a, b, 7)));
  const width = (opening ? 978 : 974) - 192 * weight;
  const height = (opening ? (baseline ? 1026 : 928) : 1072) - 251 * weight - 182 * widescreen;
  const x = (1080 - width) / 2 - 12;
  const y = (baseline ? 325 : frame < 165 ? 326 : 309) + (opening ? 9 : 0) * (1 - weight) + 69 * widescreen;
  const nearbyCut = plan.cuts.findLastIndex((at) => at <= frame);
  const nudge = nearbyCut % 2 === 1 ? (baseline ? 1.034 : 1.018) : 1.002;
  const mask = baseline ? null : (plan.restyle ?? []).find(([a, b]) => a <= frame && frame < b);
  const classes = 'picture ' + (opening ? 'track-picture' : baseline ? '' : 'portrait-picture');
  return <>
    <div className="camera" style={{width, height, left: x, top: y}}>
      <OffthreadVideo className={classes} muted={baseline}
        src={source} style={{transform: 'scale(' + nudge + ')'}} />
      {mask && <div className="original-sticker-mask"><i/>{mask[2]}</div>}
    </div>
    {baseline && <Html5Audio src={source}/>}
  </>;
}

function Word({frame, at, children, className = ''}) {
  const show = ramp(frame, at, at + 10);
  return <span className={'word ' + className}
    style={{opacity: show, transform: 'translateY(' + (1 - show) * 13 + 'px)'}}>{children}</span>;
}

function FactNumber({event}) {
  return <div className="fact-board">
    <span className="fact"><b>{event.headline}</b><span>{event.unit}</span></span>
    <span className="fact-note">{event.sub}</span>
  </div>;
}

function Board({event, variant}) {
  const frame = useCurrentFrame();
  const alpha = motion(frame, event.at, event.until, 8);
  const simple = event.type === 'flag';
  const left = variant === 'v1' ? 76 : 63;
  const top = variant === 'v1' ? 1217 : simple ? 1302 : 1202;
  const isPath = event.type === 'path';
  const isNote = event.type === 'audit';
  return <section className={'board board-' + event.type + ' ' + (variant === 'v1' ? 'board-compact' : '')}
    style={{left, top: top + (1 - alpha) * 15, opacity: alpha}}>
    <div className="board-tag"><i/>{event.tag}</div>
    {event.type === 'number' && <FactNumber event={event}/>}
    {simple && <div className="flag-headline">{event.headline}</div>}
    {isNote && <div className="audit-headline">{event.headline}</div>}
    {event.items && <div className={'words words-' + event.type}>
      {event.items.map(([at, term, unit], i) =>
        <Word key={term} frame={frame} at={at} className={(i === 0 ? 'first' : '') + (i === event.items.length - 1 ? ' last' : '')}>
          {isPath && i > 0 && <span className="arrow">→</span>}
          <strong>{term}</strong>{unit && <small>{unit}</small>}
        </Word>)}
    </div>}
  </section>;
}

function Caption({caption}) {
  if (!caption) return null;
  const units = Array.from(caption.text).reduce((sum, ch) => sum + (/[^\u0020-\u007e]/.test(ch) ? 1 : .62), 0);
  const fontSize = Math.min(52, Math.round(856 / Math.max(1, units)));
  return <div className="caption" style={{fontSize}} data-caption={caption.text}>{caption.text}</div>;
}

export function Talk({plan, variant}) {
  const frame = useCurrentFrame();
  const color = palettes[plan.tone];
  const event = plan.events.find((e) => e.at <= frame && frame < e.until);
  const weight = variant === 'v1' ? 0 : Math.max(0, ...plan.events.map(({at, until, type}) =>
    (type === 'flag' ? .63 : 1) * motion(frame, at - 15, until + 16, 12)));
  const caption = plan.captions.find((cue) => cue.at <= frame && frame < cue.to);
  const segment = plan.chapters.findLastIndex((chapter) => chapter.at <= frame);
  return <AbsoluteFill className="talk" data-episode={plan.id} data-frame={frame}
    style={{'--accent': color.accent, '--low': color.low, '--base': color.base, '--middle': color.middle}}>
    <div className="backdrop"/>
    <FrameHeader plan={plan} variant={variant}/>
    <Presenter plan={plan} weight={weight} variant={variant}/>
    {event && <Board event={event} variant={variant}/>}
    <Caption caption={caption}/>
    <footer className="progress" aria-label="章节进度">
      {plan.chapters.map((chapter, i) => {
        const end = plan.chapters[i + 1]?.at ?? plan.frames;
        const progress = Math.min(1, Math.max(0, (frame - chapter.at) / (end - chapter.at)));
        return <div className={i === segment ? 'active' : ''} key={chapter.at}
          style={{flex: end - chapter.at}}><i style={{width: Math.round(progress * 100) + '%'}}/></div>;
      })}
    </footer>
  </AbsoluteFill>;
}
