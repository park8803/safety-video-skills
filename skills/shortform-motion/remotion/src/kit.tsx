// 숏폼 시리즈 공통 틀(편마다 재사용): 시리즈 칩·자막·출처·엔딩·질감·아이콘.
// 규칙: ~/.claude/skills/shortform-motion. 세로 1080x1920 — 위 12%(230px)·아래 18%(346px)에는 글자를 두지 않는다.
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadSans} from '@remotion/google-fonts/NotoSansKR';
import {loadFont as loadMono} from '@remotion/google-fonts/IBMPlexMono';

export const sans = loadSans('normal', {weights: ['400', '500', '700', '900']}).fontFamily;
export const mono = loadMono('normal', {weights: ['500']}).fontFamily;
export const FPS = 30, W = 1080, H = 1920;
// 시리즈명(임시) — 바꿀 때 여기 한 곳만 고친다
export const SERIES = {name: '현장 안전 사전'};
export const C = {bg: '#0b0e13', ink: '#eef0f2', dim: '#8d95a0', line: '#2b313a', red: '#e5484d', ok: '#3dd6c4', heat: '#ff8a3d', yel: '#f5c84b', blue: '#5aa9ff'};
export const SAFE = {top: 250, bottom: H - 360};          // 글자 허용 구간 250~1560
export const STAGE = {top: 400, bottom: 1290, side: 80};  // 그림 영역
export const SUB_TOP = 1300;                               // 자막(1300~1510, 3줄까지)

export type Sent = {id: string; key: string; sub: string; start: number; end: number; file: string; words: [string, number, number][]};
export const F = (sec: number) => Math.round(sec * FPS);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const fade = (f: number, at: number, d = 8) => interpolate(f, [at, at + d], [0, 1], clamp);
export const pop = (f: number, at: number) => spring({frame: f - at, fps: FPS, config: {damping: 13, mass: 0.7}});
// 핵심 단어가 들리는 순간의 살짝 흔들림(12프레임 감쇠)
export const shake = (f: number, at: number, amp = 8) => { const p = f - at; return p < 0 || p > 12 ? 0 : Math.sin(p * 1.9) * amp * (1 - p / 12); };
// 문장 안 단어 시작 프레임(장면 시작 기준). 못 찾으면 fallback
export const wf = (s: Sent, part: string, fb = 0) => { const w = s.words.find((x) => x[0].includes(part)); return w ? F(w[1] - s.start) : fb; };
// 늘 조금씩 움직이는 부유(멈춘 화면 방지)
export const bob = (f: number, ph = 0, amp = 6) => Math.sin(f / 14 + ph) * amp;

// ── 질감: 매 프레임 바뀌는 그레인 + 움직이는 빛 + 비네트
export const Atmosphere: React.FC<{tint?: string}> = ({tint = 'rgba(255,138,61,0.10)'}) => {
  const f = useCurrentFrame(); const seed = f % 9;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at ${50 + Math.sin(f / 31) * 26}% ${42 + Math.cos(f / 47) * 16}%, ${tint}, rgba(0,0,0,0) 58%)`}} />
      <svg width={W} height={H} style={{position: 'absolute', opacity: 0.09, mixBlendMode: 'screen'}}>
        <filter id={`g${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={W} height={H} filter={`url(#g${seed})`} />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.62) 100%)'}} />
    </AbsoluteFill>
  );
};

// 바닥 격자(현장 도면 느낌) — 천천히 흐름
export const Grid: React.FC = () => {
  const f = useCurrentFrame(); const o = (f * 0.6) % 60;
  return <AbsoluteFill style={{backgroundImage: `linear-gradient(${C.line}55 1px, transparent 1px), linear-gradient(90deg, ${C.line}55 1px, transparent 1px)`, backgroundSize: '60px 60px', backgroundPosition: `0 ${o}px`, opacity: 0.5}} />;
};

// ── 시리즈 칩(상단 안전구간 바로 아래, 영상 내내)
export const SeriesChip: React.FC<{series?: string; ep: string; title: string; at?: number; color?: string; badge?: string}> = ({series = SERIES.name, ep, title, at = -30, color = C.heat, badge}) => {
  const f = useCurrentFrame(); const a = pop(f, at);
  return (
    <div style={{position: 'absolute', top: SAFE.top + 10, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: a, transform: `translateY(${(1 - a) * -16}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '10px 24px', borderRadius: 999, background: 'rgba(255,255,255,0.07)', border: `2px solid ${C.line}`}}>
        <span style={{fontFamily: sans, fontWeight: 700, fontSize: 30, color}}>{series}</span>
        <span style={{fontFamily: mono, fontSize: 28, color: C.dim}}>{ep}</span>
        <span style={{fontFamily: sans, fontWeight: 500, fontSize: 30, color: C.ink}}>{title}</span>
        {badge ? <span style={{fontFamily: sans, fontWeight: 700, fontSize: 24, color: '#141414', background: color, borderRadius: 999, padding: '3px 14px'}}>{badge}</span> : null}
      </div>
    </div>
  );
};

// ── 시리즈 인트로(콜드오픈 뒤 약 1.5초): 사전 색인 탭(ㄱ~ㅎ) 중 이번 편 첫소리가 튀어나오고 시리즈명이 찍힌 뒤 칩 자리로 줄어든다.
// 첫 화면 규칙(빈 화면·로고로 시작 금지) 때문에 영상 맨 앞이 아니라 훅 문장 바로 뒤에 둔다. 효과음 sfx.py(0프레임 휙, 8프레임 딩)와 박자를 맞춤.
const INDEX = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
export const SeriesIntro: React.FC<{dur: number; ep: string; title: string; initial: string; series?: string; badge?: React.ReactNode}> = ({dur, ep, title, initial, series = SERIES.name, badge}) => {
  const f = useCurrentFrame(); const STAMP = 8, OUT = dur - 8;
  const turn = interpolate(f, [0, 8], [62, 0], clamp);                    // 책장 넘김
  const bgOp = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  const ex = interpolate(f, [OUT, dur], [0, 1], {...clamp, easing: (x) => x * x});
  const draw = interpolate(f, [STAMP + 2, STAMP + 14], [0, 1], clamp);
  return (
    <AbsoluteFill style={{perspective: 1800}}>
      <AbsoluteFill style={{background: C.bg, opacity: bgOp, transform: `rotateY(${-turn}deg)`, transformOrigin: '0% 50%', boxShadow: turn > 1 ? '-30px 0 60px rgba(0,0,0,0.6)' : undefined}}>
        <Grid />
        {/* 색인 탭 줄 */}
        <div style={{position: 'absolute', top: SAFE.top + 40, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 6, opacity: 1 - ex}}>
          {INDEX.map((ch, i) => {
            const on = ch === initial; const a = pop(f, 1 + i * 0.6); const up = on ? pop(f, STAMP - 3) : 0;
            return (
              <div key={ch} style={{width: 58, height: 76, borderRadius: '12px 12px 4px 4px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: on ? C.heat : 'rgba(255,255,255,0.06)', border: `2px solid ${on ? C.heat : C.line}`, opacity: a,
                transform: `translateY(${(1 - a) * -20 - up * 22}px) scale(${1 + up * 0.18})`, fontFamily: sans, fontWeight: 900, fontSize: 34, color: on ? '#141414' : C.dim}}>{ch}</div>
            );
          })}
        </div>
        {/* 표제 */}
        <div style={{position: 'absolute', top: 760, left: 60, right: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26,
          opacity: 1 - ex, transform: `translateY(${-ex * 560}px) scale(${1 - ex * 0.65})`}}>
          <div style={{fontFamily: mono, fontSize: 64, color: C.heat, opacity: pop(f, 3), letterSpacing: 4}}>No.{ep}</div>
          <div style={{fontFamily: sans, fontWeight: 900, fontSize: 138, color: C.ink, letterSpacing: -4, whiteSpace: 'nowrap', opacity: pop(f, STAMP),
            transform: `scale(${1.25 - 0.25 * pop(f, STAMP)}) translateX(${shake(f, STAMP, 10)}px)`}}>{series}</div>
          <div style={{width: 760, height: 6, background: C.heat, transform: `scaleX(${draw})`, borderRadius: 3}} />
          <div style={{display: 'flex', alignItems: 'center', gap: 22, opacity: pop(f, STAMP + 6), transform: `translateY(${(1 - pop(f, STAMP + 6)) * 18}px)`}}>
            <div style={{width: 66, height: 66, borderRadius: 12, background: C.heat, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: sans, fontWeight: 900, fontSize: 42, color: '#141414'}}>{initial}</div>
            <div style={{fontFamily: sans, fontWeight: 700, fontSize: 72, color: C.ink, letterSpacing: -1}}>{title}</div>
          </div>
          {badge ? <div style={{opacity: pop(f, STAMP + 10), transform: `translateY(${(1 - pop(f, STAMP + 10)) * 14}px)`}}>{badge}</div> : null}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── 'Weekly Topic' 시리즈 인트로(OO팀 주간 자료 → 숏폼, 11/16~): 사전 인트로와 같은 책장 넘김·찍힘 박자(sfx.py 그대로)이되
// 색인 탭 대신 2주 날짜 띠(기간 칸이 차례로 켜짐) + 'Weekly Topic' + NO.xx + 제목 + 발행팀. 강조색은 편마다(기본 파랑).
export const WEEKLY = {name: 'Weekly Topic', team: 'OO팀'};
export const WeeklyIntro: React.FC<{dur: number; no: string; title: string; period: string; days: string[]; color?: string}> = ({dur, no, title, period, days, color = C.blue}) => {
  const f = useCurrentFrame(); const STAMP = 8, OUT = dur - 8;
  const turn = interpolate(f, [0, 8], [62, 0], clamp);
  const bgOp = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  const ex = interpolate(f, [OUT, dur], [0, 1], {...clamp, easing: (x) => x * x});
  const draw = interpolate(f, [STAMP + 2, STAMP + 14], [0, 1], clamp);
  const lit = interpolate(f, [2, STAMP + 12], [0, days.length], clamp);
  return (
    <AbsoluteFill style={{perspective: 1800}}>
      <AbsoluteFill style={{background: C.bg, opacity: bgOp, transform: `rotateY(${-turn}deg)`, transformOrigin: '0% 50%', boxShadow: turn > 1 ? '-30px 0 60px rgba(0,0,0,0.6)' : undefined}}>
        <Grid />
        {/* 2주 날짜 띠 */}
        <div style={{position: 'absolute', top: SAFE.top + 40, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: 1 - ex}}>
          <div style={{display: 'flex', gap: 6}}>
            {days.map((d, i) => {
              const on = i < lit; const a = pop(f, 1 + i * 0.5);
              return (
                <div key={d + i} style={{width: 62, height: 72, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: on ? color : 'rgba(255,255,255,0.06)', border: `2px solid ${on ? color : C.line}`, opacity: a,
                  transform: `translateY(${(1 - a) * -20}px)`, fontFamily: mono, fontSize: 30, color: on ? '#0b0e13' : C.dim}}>{d}</div>
              );
            })}
          </div>
          <div style={{fontFamily: mono, fontSize: 40, color: C.ink, opacity: pop(f, STAMP - 2)}}>{period}</div>
        </div>
        {/* 표제 */}
        <div style={{position: 'absolute', top: 700, left: 40, right: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24,
          opacity: 1 - ex, transform: `translateY(${-ex * 520}px) scale(${1 - ex * 0.65})`}}>
          <div style={{fontFamily: sans, fontWeight: 700, fontSize: 46, color: C.dim, opacity: pop(f, 2)}}>안전보건</div>
          <div style={{fontFamily: sans, fontWeight: 900, fontSize: 136, color: C.ink, letterSpacing: -3, whiteSpace: 'nowrap', opacity: pop(f, STAMP),
            transform: `scale(${1.25 - 0.25 * pop(f, STAMP)}) translateX(${shake(f, STAMP, 10)}px)`}}>{WEEKLY.name}</div>
          <div style={{width: 820, height: 6, background: color, transform: `scaleX(${draw})`, borderRadius: 3}} />
          <div style={{display: 'flex', alignItems: 'center', gap: 22, opacity: pop(f, STAMP + 5), transform: `translateY(${(1 - pop(f, STAMP + 5)) * 18}px)`}}>
            <div style={{padding: '6px 18px', borderRadius: 12, background: color, fontFamily: mono, fontSize: 46, color: '#0b0e13'}}>NO.{no}</div>
            <div style={{fontFamily: sans, fontWeight: 700, fontSize: 70, color: C.ink, letterSpacing: -1, whiteSpace: 'nowrap'}}>{title}</div>
          </div>
          <div style={{fontFamily: sans, fontWeight: 500, fontSize: 40, color: C.dim, opacity: pop(f, STAMP + 9)}}>{WEEKLY.team}</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 그림 영역: 장면 내내 느리게 다가감(1.00→1.05)
export const Stage: React.FC<{dur: number; children: React.ReactNode; gap?: number}> = ({dur, children, gap = 36}) => {
  const f = useCurrentFrame(); const sc = interpolate(f, [0, Math.max(1, dur)], [1, 1.05], clamp);
  return <div style={{position: 'absolute', top: STAGE.top, bottom: H - STAGE.bottom, left: STAGE.side, right: STAGE.side, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap, transform: `scale(${sc})`}}>{children}</div>;
};

export const Subtitle: React.FC<{s: Sent}> = ({s}) => {
  const f = useCurrentFrame(); const end = F(s.end - s.start) + 4;
  const op = Math.min(fade(f, 0, 4), interpolate(f, [end, end + 5], [1, 0], clamp));
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: SUB_TOP, height: 220, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', opacity: op}}>
      <div style={{fontFamily: sans, fontWeight: 700, fontSize: 48, lineHeight: 1.3, color: '#fff', textAlign: 'center', background: 'rgba(0,0,0,0.62)', padding: '10px 26px', borderRadius: 12, letterSpacing: -0.5, wordBreak: 'keep-all'}}>{s.sub}</div>
    </div>
  );
};

export const Big: React.FC<{children: React.ReactNode; size?: number; color?: string; at?: number; sh?: number}> = ({children, size = 96, color = C.ink, at = 0, sh = -99}) => {
  const f = useCurrentFrame(); const a = pop(f, at);
  return <div style={{fontFamily: sans, fontWeight: 900, fontSize: size, color, letterSpacing: -2, lineHeight: 1.15, textAlign: 'center', wordBreak: 'keep-all', opacity: a, transform: `translateY(${(1 - a) * 24}px) translateX(${shake(f, sh)}px)`}}>{children}</div>;
};

// 번호 칩(하나·둘·셋)
export const NumChip: React.FC<{n: string; label: string; at?: number; color?: string}> = ({n, label, at = 0, color = C.heat}) => {
  const f = useCurrentFrame(); const a = pop(f, at);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '14px 34px', borderRadius: 18, background: 'rgba(255,255,255,0.06)', border: `2px solid ${color}`, opacity: a, transform: `scale(${0.85 + 0.15 * a}) translateX(${shake(f, at, 6)}px)`}}>
      <div style={{fontFamily: mono, fontSize: 56, color}}>{n}</div>
      <div style={{fontFamily: sans, fontWeight: 900, fontSize: 64, color: C.ink}}>{label}</div>
    </div>
  );
};

// 판정 표시(O·X)
export const Mark: React.FC<{ok: boolean; at: number; size?: number}> = ({ok, at, size = 150}) => {
  const f = useCurrentFrame(); const a = pop(f, at); const col = ok ? C.ok : C.red;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{opacity: a, transform: `scale(${0.6 + 0.4 * a}) rotate(${shake(f, at, 10)}deg)`}}>
      <circle cx="50" cy="50" r="44" fill={`${col}22`} stroke={col} strokeWidth="7" />
      {ok ? <path d="M28 52 L44 67 L73 35" fill="none" stroke={col} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        : <path d="M32 32 L68 68 M68 32 L32 68" stroke={col} strokeWidth="9" strokeLinecap="round" />}
    </svg>
  );
};

// 출처(아래 금지구역 바로 위, 작게)
export const Source: React.FC<{text: string; at?: number}> = ({text, at = 6}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 70, right: 70, top: SAFE.bottom - 34, textAlign: 'right', fontFamily: sans, fontSize: 24, color: C.dim, opacity: fade(f, at, 12) * 0.9}}>{text}</div>;
};

// ── 엔딩: 로고 + (출처) + 음악 표기(편마다 문구만 바꿈). source를 비우면 출처 줄 없이 음악 표기만
export const Ending: React.FC<{line: string; source?: string; logoAt: number}> = ({line, source, logoAt}) => {
  const f = useCurrentFrame(); const out = fade(f, logoAt, 8);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: '#000', opacity: out}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 820, display: 'flex', justifyContent: 'center', opacity: out, transform: `scale(${0.96 + 0.04 * pop(f, logoAt) + (f - logoAt) * 0.0008})`}}>
        <Img src={staticFile('logo_ci.png')} style={{width: 560}} />
      </div>
      {source ? <div style={{position: 'absolute', left: 70, right: 70, top: 1180, textAlign: 'center', fontFamily: sans, fontSize: 28, color: C.dim, opacity: out}}>{source}</div> : null}
      <div style={{position: 'absolute', left: 70, right: 70, top: source ? 1230 : 1190, textAlign: 'center', fontFamily: sans, fontSize: 24, color: C.dim, opacity: out * 0.8}}>{line}</div>
    </AbsoluteFill>
  );
};

// ── 아이콘(선 그림, 얼굴 없음)
const S = {fill: 'none', strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round'} as const;
export const IcoContainer: React.FC<{w?: number; children?: React.ReactNode}> = ({w = 760, children}) => (
  <div style={{position: 'relative', width: w, height: w * 0.52}}>
    <svg width={w} height={w * 0.52} viewBox="0 0 200 104" style={{position: 'absolute'}}>
      <rect x="4" y="8" width="192" height="92" rx="3" {...S} stroke={C.dim} strokeWidth={2.5} fill="#151a21" />
      {Array.from({length: 15}, (_, i) => <line key={i} x1={16 + i * 12} y1="14" x2={16 + i * 12} y2="94" stroke={C.line} strokeWidth="2" />)}
      <rect x="150" y="30" width="34" height="70" {...S} stroke={C.dim} strokeWidth={2} fill="#10141a" />
    </svg>
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: w * 0.04, gap: 30}}>{children}</div>
  </div>
);
// 전기 온풍기(박스 + 그릴 + 플러그)
export const IcoFanHeater: React.FC<{s?: number; glow?: number}> = ({s = 200, glow = 0}) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <rect x="18" y="20" width="64" height="66" rx="8" {...S} stroke={C.ink} fill="#1b2129" />
    {[34, 44, 54, 64].map((y) => <line key={y} x1="28" y1={y} x2="72" y2={y} stroke={glow > 0 ? C.heat : C.dim} strokeWidth="4" opacity={0.5 + glow * 0.5} />)}
    <path d="M82 70 Q94 70 94 84 L94 92" {...S} stroke={C.dim} strokeWidth={3} />
    <rect x="89" y="90" width="10" height="7" rx="1" fill={C.dim} />
  </svg>
);
// 라디에이터(핀)
export const IcoRadiator: React.FC<{s?: number}> = ({s = 200}) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={14 + i * 12} y="24" width="9" height="56" rx="4" {...S} strokeWidth={3.5} stroke={C.ink} fill="#1b2129" />)}
    <line x1="12" y1="84" x2="88" y2="84" stroke={C.dim} strokeWidth="4" />
  </svg>
);
// 불꽃(직접 가열)
export const IcoFlame: React.FC<{s?: number; f: number}> = ({s = 120, f}) => {
  const k = 1 + Math.sin(f / 3) * 0.06;
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" style={{transform: `scaleY(${k})`, transformOrigin: '50% 100%'}}>
      <path d="M50 8 C62 30 80 40 76 66 C73 86 58 94 50 94 C42 94 26 86 24 66 C22 46 40 38 50 8 Z" fill={`${C.heat}cc`} stroke={C.heat} strokeWidth="3" />
      <path d="M50 46 C56 58 64 64 60 78 C58 86 54 88 50 88 C46 88 41 86 40 78 C38 66 46 60 50 46 Z" fill={C.yel} />
    </svg>
  );
};
// 드럼통 난로
export const IcoDrum: React.FC<{s?: number}> = ({s = 200}) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <ellipse cx="50" cy="26" rx="30" ry="8" {...S} stroke={C.ink} fill="#1b2129" />
    <path d="M20 26 L20 82 Q50 94 80 82 L80 26" {...S} stroke={C.ink} fill="#1b2129" />
    <line x1="20" y1="46" x2="80" y2="46" stroke={C.dim} strokeWidth="3" /><line x1="20" y1="64" x2="80" y2="64" stroke={C.dim} strokeWidth="3" />
    <rect x="40" y="66" width="20" height="12" fill={C.heat} opacity="0.8" />
  </svg>
);
// 코일 난로
export const IcoCoil: React.FC<{s?: number}> = ({s = 200}) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <rect x="16" y="22" width="68" height="58" rx="6" {...S} stroke={C.ink} fill="#1b2129" />
    <path d="M26 51 q5 -14 10 0 t10 0 t10 0 t10 0 t10 0" {...S} stroke={C.heat} strokeWidth={5} />
    <line x1="30" y1="80" x2="26" y2="92" stroke={C.dim} strokeWidth="4" /><line x1="70" y1="80" x2="74" y2="92" stroke={C.dim} strokeWidth="4" />
  </svg>
);
// 가스히터(통 + 버너)
export const IcoGasHeater: React.FC<{s?: number}> = ({s = 200}) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <rect x="30" y="50" width="40" height="40" rx="8" {...S} stroke={C.ink} fill="#1b2129" />
    <path d="M38 50 L38 42 L62 42 L62 50" {...S} stroke={C.dim} strokeWidth={3} />
    <rect x="18" y="12" width="64" height="28" rx="6" {...S} stroke={C.ink} fill="#2a1c14" />
    {[28, 40, 52, 64].map((x) => <circle key={x} cx={x + 4} cy="26" r="4" fill={C.heat} />)}
  </svg>
);
// 등유 난로(원통 + 창)
export const IcoKerosene: React.FC<{s?: number}> = ({s = 200}) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <rect x="24" y="18" width="52" height="70" rx="10" {...S} stroke={C.ink} fill="#1b2129" />
    <rect x="34" y="34" width="32" height="26" rx="4" fill={`${C.heat}aa`} />
    <rect x="34" y="68" width="32" height="8" rx="2" fill={C.dim} />
  </svg>
);
// 연료 통(라벨 글자는 들리는 말 그대로만)
export const IcoCan: React.FC<{s?: number; label: string; color?: string}> = ({s = 240, label, color = C.ink}) => (
  <div style={{position: 'relative', width: s, height: s * 1.2}}>
    <svg width={s} height={s * 1.2} viewBox="0 0 100 120" style={{position: 'absolute'}}>
      <rect x="20" y="22" width="60" height="88" rx="8" {...S} stroke={color} fill="#1b2129" />
      <rect x="40" y="8" width="20" height="14" rx="3" {...S} stroke={color} fill="#1b2129" />
    </svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: s * 0.58, textAlign: 'center', fontFamily: sans, fontWeight: 900, fontSize: Math.min(s * 0.17, (s * 0.56) / Math.max(1, label.length)), color}}>{label}</div>
  </div>
);
// 소화기
export const IcoExt: React.FC<{s?: number}> = ({s = 260}) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <rect x="34" y="28" width="32" height="64" rx="12" {...S} stroke={C.red} fill={`${C.red}33`} />
    <path d="M42 28 L42 18 L60 18" {...S} stroke={C.ink} strokeWidth={4} />
    <path d="M60 18 Q76 18 78 34" {...S} stroke={C.ink} strokeWidth={4} />
    <rect x="40" y="46" width="20" height="14" rx="2" fill={C.ink} opacity="0.85" />
  </svg>
);
// 바람(바깥, 환기)
export const IcoWind: React.FC<{s?: number; f: number}> = ({s = 300, f}) => {
  const o = (f * 2) % 40;
  return (
    <svg width={s} height={s * 0.5} viewBox="0 0 200 100">
      {[20, 50, 80].map((y, i) => <path key={y} d={`M${10 + ((o + i * 13) % 40)} ${y} h120 q24 0 24 -14 q0 -12 -12 -12`} {...S} stroke={C.blue} strokeWidth={6} opacity={0.85 - i * 0.15} />)}
    </svg>
  );
};
// 비계 발판·갱폼(높은 작업발판)
export const IcoScaffold: React.FC<{s?: number}> = ({s = 520}) => (
  <svg width={s} height={s * 0.7} viewBox="0 0 200 140">
    {[20, 80, 140, 180].map((x) => <line key={x} x1={x} y1="6" x2={x} y2="136" stroke={C.dim} strokeWidth="5" />)}
    {[40, 90].map((y) => <rect key={y} x="14" y={y} width="172" height="9" fill="#2a3038" stroke={C.ink} strokeWidth="2.5" />)}
    <path d="M20 40 L80 90 M80 40 L140 90 M140 40 L180 90" stroke={C.line} strokeWidth="3" />
  </svg>
);
// 눈(시신경) — 사람 얼굴이 아닌 단일 기호
export const IcoEye: React.FC<{s?: number}> = ({s = 200}) => (
  <svg width={s} height={s * 0.6} viewBox="0 0 100 60">
    <path d="M4 30 Q50 -10 96 30 Q50 70 4 30 Z" {...S} stroke={C.ink} fill="#1b2129" />
    <circle cx="50" cy="30" r="13" fill={C.red} opacity="0.85" /><circle cx="50" cy="30" r="5" fill="#000" />
  </svg>
);
// 달력(D-1)
export const IcoCal: React.FC<{s?: number; text: string}> = ({s = 300, text}) => (
  <div style={{position: 'relative', width: s, height: s}}>
    <svg width={s} height={s} viewBox="0 0 100 100" style={{position: 'absolute'}}>
      <rect x="10" y="16" width="80" height="76" rx="8" {...S} stroke={C.ink} fill="#1b2129" />
      <rect x="10" y="16" width="80" height="18" rx="8" fill={C.heat} />
      <line x1="30" y1="8" x2="30" y2="24" stroke={C.ink} strokeWidth="5" strokeLinecap="round" /><line x1="70" y1="8" x2="70" y2="24" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
    </svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: s * 0.4, textAlign: 'center', fontFamily: sans, fontWeight: 900, fontSize: s * 0.26, color: C.ink}}>{text}</div>
  </div>
);

// ── 해설 도해용
// 가스 입자(결정적 위치, 천천히 떠다님). density 0~1 = 보이는 입자 비율
export const GasDots: React.FC<{w: number; h: number; density: number; color?: string; n?: number; drift?: number}> = ({w, h, density, color = C.red, n = 70, drift = 0}) => {
  const f = useCurrentFrame();
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
      {Array.from({length: n}, (_, i) => {
        const r1 = (Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = (Math.sin(i * 78.233) * 12345.678) % 1;
        const x = ((Math.abs(r1) * w + Math.sin(f / 20 + i) * 10 + drift * f) % w + w) % w, y = Math.abs(r2) * h + Math.cos(f / 25 + i) * 8;
        const on = i / n < density ? 1 : 0;
        return <circle key={i} cx={x} cy={y} r={7} fill={color} opacity={0.55 * on} />;
      })}
    </svg>
  );
};
// 화살표(직선, 머리 포함). p = 그려진 비율 0~1
export const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; p: number; color: string; w?: number}> = ({x1, y1, x2, y2, p, color, w = 10}) => {
  const xe = x1 + (x2 - x1) * p, ye = y1 + (y2 - y1) * p, a = Math.atan2(y2 - y1, x2 - x1), L = 30;
  return (
    <g opacity={p > 0 ? 1 : 0}>
      <line x1={x1} y1={y1} x2={xe} y2={ye} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d={`M${xe} ${ye} L${xe - L * Math.cos(a - 0.45)} ${ye - L * Math.sin(a - 0.45)} M${xe} ${ye} L${xe - L * Math.cos(a + 0.45)} ${ye - L * Math.sin(a + 0.45)}`} stroke={color} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
};
// 측정기(반원 게이지). v = 바늘 0~1
export const Gauge: React.FC<{s?: number; v: number; mark: number}> = ({s = 520, v, mark}) => {
  const ang = (t: number) => Math.PI * (1 - t); const R = 200, cx = 250, cy = 240;
  const pt = (t: number, r: number) => [cx + r * Math.cos(ang(t)), cy - r * Math.sin(ang(t))];
  const [mx1, my1] = pt(mark, R - 40), [mx2, my2] = pt(mark, R + 20), [nx, ny] = pt(v, R - 30);
  return (
    <svg width={s} height={s * 0.6} viewBox="0 0 500 300">
      <path d={`M${cx - R} ${cy} A ${R} ${R} 0 0 1 ${pt(mark, R)[0]} ${pt(mark, R)[1]}`} fill="none" stroke={C.ok} strokeWidth="26" />
      <path d={`M${pt(mark, R)[0]} ${pt(mark, R)[1]} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`} fill="none" stroke={C.red} strokeWidth="26" />
      <line x1={mx1} y1={my1} x2={mx2} y2={my2} stroke={C.ink} strokeWidth="6" />
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={C.ink} strokeWidth="10" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="16" fill={C.ink} />
    </svg>
  );
};
