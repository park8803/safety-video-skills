// 안전보건 Weekly Topic NO.15 '혹한기 안전보건관리' 3D판(11/21) — 안전보건공단 릴스 「안전한 일터 프로젝트」 방식(구성만 참고)
// 예고형 훅 → 안전장치 세 겹(체온·발밑·난방)이 하나씩 무너지는 원리 → 나쁜 습관 → 수칙 체크 카드 5개(확인된 조문만 표기) → 키워드 마무리.
// 대본·근거표: 편 폴더 배경은 현장 사진(얼굴 없는 것)을 참고해 Flow Nano Banana 2.1로 만든 3D 장면(연출 예시(AI 생성) 표기).
// 상단 머리 B안(OO팀 / 안전보건 Weekly Topic No.15) 고정, 하단 출처 표기 없음.
import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import tl from './wt15_3d_timing';
import {Atmosphere, C, Ending, F, GasDots, Mark, Sent, WeeklyIntro, bob, clamp, fade, mono, pop, sans, shake, wf} from './kit';

const SS = tl.sentences as Sent[];
export const TOTAL_FRAMES = F(tl.total);
const LOGO_AT = F(tl.logo_at);
const IN_AT = F(tl.intro.at), IN_END = F(tl.intro.end);
const ICE = '#9fd8ff';
const SEC: Record<string, [string, string, string]> = {
  body: ['1', '체온', C.heat], path: ['2', '발밑', ICE], heat: ['3', '난방', C.ok],
};

// ── 배경: 3D 장면 한 장(느린 줌·이동, 위아래 어둡게) — 멈춘 화면이 없게 늘 조금씩 움직임
const Bg: React.FC<{src: string; d: number; z?: [number, number]; x?: [number, number]; y?: [number, number]; dim?: number; blur?: number; ai?: boolean}> = ({src, d, z = [1.06, 1.14], x = [0, 0], y = [0, -20], dim = 0, blur = 0, ai = true}) => {
  const f = useCurrentFrame(); const p = interpolate(f, [0, Math.max(1, d)], [0, 1], clamp);
  const sc = z[0] + (z[1] - z[0]) * p; const tx = x[0] + (x[1] - x[0]) * p; const ty = y[0] + (y[1] - y[0]) * p;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#05070a'}}>
      <Img src={staticFile(`wt15_3d/${src}.jpg`)} style={{position: 'absolute', width: 1080, height: 1935, objectFit: 'cover', transform: `translate(${tx}px, ${ty}px) scale(${sc})`, filter: blur ? `blur(${blur}px)` : undefined, opacity: fade(f, 0, 6)}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,7,10,0.92) 0%, rgba(5,7,10,0.55) 22%, rgba(5,7,10,0) 36%, rgba(5,7,10,0) 52%, rgba(5,7,10,0.65) 66%, rgba(5,7,10,0.92) 82%, rgba(5,7,10,0.96) 100%)'}} />
      {dim ? <AbsoluteFill style={{background: `rgba(5,7,10,${dim})`}} /> : null}
      {ai ? <div style={{position: 'absolute', right: 40, top: 1236, fontFamily: sans, fontWeight: 500, fontSize: 24, color: '#c9ced6', background: 'rgba(0,0,0,0.45)', padding: '4px 12px', borderRadius: 8, opacity: 0.9}}>연출 예시(AI 생성)</div> : null}
    </AbsoluteFill>
  );
};

// ── 상단 큰 자막 한 줄(공단 방식 머리글): 폭에 맞춰 글자 크기 자동, 한 줄 고정
const Head: React.FC<{t: string; at?: number; color?: string; max?: number; top?: number}> = ({t, at = 0, color = '#fff', max = 92, top = 268}) => {
  const f = useCurrentFrame(); const a = pop(f, at);
  const size = Math.min(max, Math.floor(940 / (t.length * 0.96)));
  return (
    <div style={{position: 'absolute', top, left: 40, right: 40, display: 'flex', justifyContent: 'center', opacity: a, transform: `translateY(${(1 - a) * 20}px) translateX(${shake(f, at, 7)}px)`}}>
      <div style={{fontFamily: sans, fontWeight: 900, fontSize: size, color, letterSpacing: -2, whiteSpace: 'nowrap', textShadow: '0 4px 18px rgba(0,0,0,0.8)'}}>{t}</div>
    </div>
  );
};
// 강조 표시 글(그림 위 라벨)
const Tag: React.FC<{t: string; at: number; color?: string; size?: number; bg?: string}> = ({t, at, color = '#fff', size = 46, bg = 'rgba(8,11,16,0.78)'}) => {
  const f = useCurrentFrame(); const a = pop(f, at);
  return <div style={{fontFamily: sans, fontWeight: 800, fontSize: size, color, background: bg, padding: '10px 26px', borderRadius: 16, border: `2px solid ${color}55`, whiteSpace: 'nowrap', opacity: a, transform: `scale(${0.8 + 0.2 * a}) translateY(${bob(f, at, 3)}px) translateX(${shake(f, at, 6)}px)`}}>{t}</div>;
};
// 그림 위 보조 영역(아래쪽 y 980~1230)
const Low: React.FC<{children: React.ReactNode; top?: number; gap?: number; col?: boolean}> = ({children, top = 1010, gap = 22, col = false}) => (
  <div style={{position: 'absolute', top, left: 50, right: 50, display: 'flex', flexDirection: col ? 'column' : 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap}}>{children}</div>
);
const SecTag: React.FC<{k: string}> = ({k}) => {
  const f = useCurrentFrame(); const [n, t, col] = SEC[k];
  return (
    <div style={{position: 'absolute', top: 186, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: fade(f, 0, 6)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '4px 20px 4px 6px', borderRadius: 999, border: `2px solid ${col}`, background: 'rgba(10,13,18,0.85)'}}>
        <div style={{width: 40, height: 40, borderRadius: 99, background: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: mono, fontSize: 26, color: '#0b0e13'}}>{n}</div>
        <div style={{fontFamily: sans, fontWeight: 700, fontSize: 30, color: col}}>{n}번째 장치 · {t}</div>
      </div>
    </div>
  );
};

// 자막(말과 같은 글, '|'에서 줄 나눔, 한 줄 20자 안쪽 → 44~50px 흰 글씨)
const Sub: React.FC<{s: Sent}> = ({s}) => {
  const f = useCurrentFrame(); const end = F(s.end - s.start) + 4;
  const op = Math.min(fade(f, 0, 4), interpolate(f, [end, end + 5], [1, 0], clamp));
  const lines = s.sub.split('|'); const m = Math.max(...lines.map((l) => l.length)); const size = Math.max(42, Math.min(50, Math.floor(940 / m)));
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 1290, display: 'flex', justifyContent: 'center', opacity: op}}>
      <div style={{fontFamily: sans, fontWeight: 700, fontSize: size, lineHeight: 1.32, color: '#fff', textAlign: 'center', background: 'rgba(0,0,0,0.6)', padding: '10px 26px', borderRadius: 12, letterSpacing: -0.5}}>
        {lines.map((l, i) => <div key={i} style={{whiteSpace: 'nowrap'}}>{l}</div>)}
      </div>
    </div>
  );
};

// ── 원리 그래픽
const HeatOut: React.FC<{at: number}> = ({at}) => {   // 몸의 열이 빠져나감(물결 화살표)
  const f = useCurrentFrame(); const a = fade(f, at, 8);
  return (
    <svg width="980" height="360" viewBox="0 0 980 360" style={{position: 'absolute', left: 50, top: 640, opacity: a}}>
      {[0, 1, 2, 3].map((i) => { const t = ((f - at) * 3 + i * 60) % 240; return <path key={i} d={`M${200 + i * 170} ${300 - t} q20 -20 0 -40 q-20 -20 0 -40`} stroke={C.heat} strokeWidth="9" fill="none" strokeLinecap="round" opacity={Math.max(0, 1 - t / 240)} />; })}
    </svg>
  );
};
const Thermo: React.FC<{level: number; s?: number}> = ({level, s = 170}) => (
  <svg width={s} height={s * 1.2} viewBox="0 0 100 120">
    <rect x="40" y="6" width="20" height="78" rx="10" fill="#1b2129" stroke="#eef0f2" strokeWidth="4" />
    <circle cx="50" cy="96" r="17" fill={C.blue} stroke="#eef0f2" strokeWidth="4" />
    <rect x="45" y={80 - 68 * level} width="10" height={68 * level + 8} rx="5" fill={C.blue} />
  </svg>
);
const Vessel: React.FC<{sq: number; f: number}> = ({sq, f}) => (
  <svg width="760" height="230" viewBox="0 0 300 150">
    <rect x="0" y="0" width="300" height="150" rx="20" fill="rgba(8,11,16,0.75)" />
    <path d={`M14 ${30 + sq * 18} Q150 ${30 + sq * 24} 286 ${30 + sq * 18}`} stroke={C.red} strokeWidth="12" fill="none" strokeLinecap="round" />
    <path d={`M14 ${120 - sq * 18} Q150 ${120 - sq * 24} 286 ${120 - sq * 18}`} stroke={C.red} strokeWidth="12" fill="none" strokeLinecap="round" />
    {[0, 1, 2].map((i) => <circle key={i} cx={(f * (5 + sq * 5) + i * 100) % 300} cy="75" r={8} fill={`${C.red}bb`} />)}
  </svg>
);
// 세 겹 안전장치(겹친 판) — broken: 무너진 장치 번호
const Layers: React.FC<{at: number; broken?: number; brokeAt?: number}> = ({at, broken = 0, brokeAt = 0}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: 560, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 26}}>
      {(['body', 'path', 'heat'] as const).map((k, i) => {
        const [n, t, col] = SEC[k]; const a = pop(f, at + i * 6); const br = broken === i + 1 ? interpolate(f, [brokeAt, brokeAt + 10], [0, 1], clamp) : 0;
        return (
          <div key={k} style={{width: 280, height: 360, borderRadius: 28, border: `5px solid ${col}`, background: `${col}22`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14,
            opacity: a * (1 - br * 0.55), transform: `translateY(${(1 - a) * 60 + br * 90}px) rotate(${br * -14}deg) translateX(${shake(f, brokeAt, br ? 14 : 0)}px)`, backdropFilter: 'blur(6px)'}}>
            <div style={{width: 92, height: 92, borderRadius: 99, background: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: mono, fontSize: 56, color: '#0b0e13'}}>{n}</div>
            <div style={{fontFamily: sans, fontWeight: 900, fontSize: 64, color: '#fff'}}>{t}</div>
          </div>
        );
      })}
    </div>
  );
};

type P = {s: Sent; d: number};
// ── 장면
const Hook: React.FC<P> = ({s, d}) => {
  const f = useCurrentFrame(); const k = wf(s, '세', 30);
  return (<>
    <Bg src="hook" d={d + 50} z={[1.02, 1.12]} />
    <Head t="오늘 세 번 위험해집니다" at={k} color="#fff" />
    <Low top={410}>{[0, 1, 2].map((i) => <div key={i} style={{width: 76, height: 76, borderRadius: 99, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: mono, fontSize: 44, color: '#fff', opacity: pop(f, k + 4 + i * 5), transform: `scale(${1 + 0.08 * Math.sin((f + i * 5) / 5)})`}}>{i + 1}</div>)}</Low>
  </>);
};
const Three: React.FC<P> = ({s, d}) => {
  const a = wf(s, '몸이', 0), b = wf(s, '발밑이', 20), c = wf(s, '난로', 40);
  return (<>
    <Bg src="hook" d={d} z={[1.14, 1.22]} y={[-30, -60]} />
    <Low top={420} col gap={14}>
      <Tag t="① 몸이 식을 때" at={a} color={C.heat} size={50} />
      <Tag t="② 발밑이 얼었을 때" at={b} color={ICE} size={50} />
      <Tag t="③ 난로 곁에 섰을 때" at={c} color={C.ok} size={50} />
    </Low>
  </>);
};
const Myth: React.FC<P> = ({s, d}) => (<>
  <Bg src="myth" d={d} />
  <Head t="별거 아니라고?" at={wf(s, '별거', 10)} color={C.yel} />
</>);
const LayersSc: React.FC<P> = ({s, d}) => (<>
  <Bg src="myth" d={d} dim={0.55} blur={6} z={[1.12, 1.16]} />
  <Head t="혹한기 안전장치 세 겹" at={wf(s, '세', 10)} color="#fff" />
  <Layers at={wf(s, '세', 10)} />
</>);
const Body1: React.FC<P> = ({s, d}) => {
  const w = wf(s, '젖은', 30), k = wf(s, '빼앗습니다', 50);
  return (<>
    <Bg src="wetsocks" d={d} z={[1.08, 1.18]} y={[0, -40]} />
    <Head t="몸의 열을 빼앗습니다" at={w} color={C.heat} />
    <HeatOut at={w} />
    <Low><Tag t="젖은 양말 · 젖은 옷" at={k} color={C.blue} /></Low>
  </>);
};
const Hypo: React.FC<P> = ({s, d}) => {
  const f = useCurrentFrame(); const k = wf(s, '저체온증', 10), a = wf(s, '오한', 30), b = wf(s, '졸리거나', 40), c = wf(s, '어눌', 50);
  return (<>
    <Bg src="hypo" d={d} />
    <Head t="저체온증" at={k} color={C.blue} max={110} />
    <div style={{position: 'absolute', right: 60, top: 520, opacity: fade(f, k, 8)}}><Thermo level={interpolate(f, [k, k + 40], [0.6, 0.08], clamp)} /></div>
    <Low><Tag t="오한" at={a} /><Tag t="졸림" at={b} /><Tag t="어눌한 말투" at={c} /></Low>
  </>);
};
const Frost: React.FC<P> = ({s, d}) => {
  const k = wf(s, '동상은', 20), a = wf(s, '하얗거나', 40), b = wf(s, '감각', 60);
  return (<>
    <Bg src="frostfinger" d={d} z={[1.06, 1.2]} y={[0, 30]} />
    <Head t="동상" at={k} color={ICE} max={120} />
    <Low col gap={18}><Tag t="하얗거나 누렇게 변함" at={a} color={ICE} /><Tag t="감각이 무뎌짐" at={b} color={ICE} /></Low>
  </>);
};
const NoFire: React.FC<P> = ({s, d}) => {
  const f = useCurrentFrame(); const h = wf(s, '난로에', 10), k = wf(s, '다칠', 50);
  return (<>
    <Bg src="nofire" d={d} z={[1.04, 1.16]} x={[0, 30]} />
    <Head t="난로에 바로 대면?" at={h} color={C.red} />
    <div style={{position: 'absolute', left: 120, top: 600}}><Mark ok={false} at={h + 4} size={220} /></div>
    <Low><Tag t="뜨거운 줄 모름 → 더 다칠 수 있음" at={k} color={C.red} size={44} /></Low>
    <AbsoluteFill style={{background: `rgba(229,72,77,${0.10 * fade(f, h, 6) * (0.6 + 0.4 * Math.sin(f / 4))})`}} />
  </>);
};
const FrostAid: React.FC<P> = ({s, d}) => {
  const x = wf(s, '긁거나', 2), a = wf(s, '물이나', 30), k = wf(s, '자주', 60);
  return (<>
    <Bg src="frostaid" d={d} />
    <Head t="따뜻한 물·물수건" at={a} color={C.ok} />
    <Low col gap={18}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}><Mark ok={false} at={x} size={80} /><Tag t="긁기·문지르기" at={x} color={C.red} /></div>
      <Tag t="자주 갈아 주기" at={k} color={C.ok} />
    </Low>
  </>);
};
const HypoAid: React.FC<P> = ({s, d}) => {
  const a = wf(s, '따뜻한', 4), b = wf(s, '젖은', 20), c = wf(s, '담요', 40);
  return (<>
    <Bg src="hypoaid" d={d} z={[1.04, 1.12]} />
    <Head t="저체온증 응급조치" at={a} color={C.heat} />
    <Low><Tag t="따뜻한 곳" at={a} color={C.heat} /><Tag t="젖은 옷 벗기기" at={b} color={C.heat} /><Tag t="담요" at={c} color={C.heat} /></Low>
  </>);
};
const Drink: React.FC<P> = ({s, d}) => {
  const a = wf(s, '음료', 6), k = wf(s, '의식', 20);
  return (<>
    <Bg src="hypoaid" d={d} z={[1.2, 1.3]} x={[60, 80]} y={[-40, -60]} />
    <Head t="따뜻한 음료는" at={a} color={C.heat} />
    <Low col gap={14}><Tag t="의식이 있고" at={k} color={C.yel} size={56} /><Tag t="삼킬 수 있을 때" at={k + 10} color={C.yel} size={56} /></Low>
  </>);
};
const Heart: React.FC<P> = ({s, d}) => {
  const f = useCurrentFrame(); const v = wf(s, '혈관', 20), p = wf(s, '혈압', 34), k = wf(s, '뇌', 50);
  return (<>
    <Bg src="hypo" d={d} dim={0.5} blur={8} z={[1.15, 1.2]} />
    <Head t="뇌·심혈관질환 위험" at={k} color={C.red} />
    <div style={{position: 'absolute', top: 560, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: fade(f, 0, 6)}}><Vessel sq={interpolate(f, [v, v + 14], [0, 1], clamp)} f={f} /></div>
    <Low top={880}><Tag t="혈관 수축" at={v} color={C.red} size={52} /><Tag t="혈압 상승" at={p} color={C.red} size={52} /></Low>
  </>);
};
const Ice: React.FC<P> = ({s, d}) => {
  const f = useCurrentFrame(); const a = wf(s, '그늘', 30), w = wf(s, '고인', 50), k = wf(s, '얼기', 60);
  return (<>
    <Bg src="icystairs" d={d} z={[1.04, 1.16]} y={[0, 30]} />
    <Head t="고인 물이 얼기 쉬운 곳" at={w} color={ICE} />
    <Low>{['그늘', '계단', '경사로', '출입구'].map((t, i) => <Tag key={t} t={t} at={a + i * 6} color={ICE} />)}</Low>
    <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(159,216,255,0) 60%, rgba(159,216,255,${0.12 * fade(f, k, 10)}) 100%)`}} />
  </>);
};
const Phone: React.FC<P> = ({s, d}) => {
  const p = wf(s, '휴대폰', 6), k = wf(s, '놓칠', 40);
  return (<>
    <Bg src="phone" d={d} z={[1.04, 1.14]} y={[0, -30]} />
    <Head t="휴대폰 보며 걷기" at={p} color={C.red} />
    <Low><Mark ok={false} at={p + 6} size={110} /><Tag t="발밑 얼음을 놓칠 수 있음" at={k} color={ICE} /></Low>
  </>);
};
const Stairs: React.FC<P> = ({s, d}) => {
  const a = wf(s, '서리', 10), b = wf(s, '미끄럼', 40);
  return (<>
    <Bg src="stairs" d={d} z={[1.04, 1.14]} x={[0, -30]} />
    <Head t="작업 전 서리·눈 치우기" at={a} color={C.ok} />
    <Low><Mark ok at={b} size={100} /><Tag t="가설계단 미끄럼 방지 테이프" at={b} color={C.yel} size={44} /></Low>
  </>);
};
const Heater: React.FC<P> = ({s, d}) => {
  const f = useCurrentFrame(); const o = wf(s, '과부하', 40), k = wf(s, '화재', 60);
  return (<>
    <Bg src="overload" d={d} z={[1.04, 1.16]} />
    <Head t="과부하·미승인 = 화재 위험" at={o} color={C.red} />
    <Low><Tag t="추울수록 사용 증가" at={wf(s, '추울수록', 20)} color={C.heat} /></Low>
    <AbsoluteFill style={{background: `rgba(255,120,40,${0.12 * fade(f, k, 6) * (0.6 + 0.4 * Math.sin(f / 3))})`}} />
  </>);
};
const Outlet: React.FC<P> = ({s, d}) => {
  const a = wf(s, '승인된', 4), b = wf(s, '전용', 30), c = wf(s, '전선', 50);
  return (<>
    <Bg src="outlet" d={d} />
    <Head t="승인 기구 · 전용 콘센트" at={a} color={C.ok} />
    <Low col gap={16}><div style={{display: 'flex', alignItems: 'center', gap: 14}}><Mark ok at={b} size={90} /><Tag t="용량 확인한 전용 콘센트" at={b} color={C.ok} /></div><Tag t="전선 손상 → 바로 사용 중지" at={c} color={C.red} /></Low>
  </>);
};
const Co: React.FC<P> = ({s, d}) => {
  const f = useCurrentFrame(); const k = wf(s, '일산화탄소', 30);
  const dens = interpolate(f, [0, d], [0.25, 1], clamp);
  return (<>
    <Bg src="coinside" d={d} z={[1.04, 1.14]} />
    <div style={{position: 'absolute', left: 0, top: 380, opacity: 0.85}}><GasDots w={1080} h={820} density={dens} color="#b9c0c8" n={90} drift={0.6} /></div>
    <Head t="불완전연소 → 일산화탄소" at={k} color="#d7dde4" />
    <Low><Tag t="고체연료" at={wf(s, '고체연료', 6)} color={C.heat} /></Low>
  </>);
};
const Solid: React.FC<P> = ({s, d}) => {
  const a = wf(s, '바깥', 10), m = wf(s, '메탄올', 30);
  return (<>
    <Bg src="outsidefuel" d={d} z={[1.04, 1.14]} x={[0, 20]} />
    <Head t="승인된 바깥 구역에서만" at={a} color={C.ok} />
    <Low><Mark ok={false} at={m} size={100} /><Tag t="메탄올이 든 제품" at={m} color={C.red} /></Low>
  </>);
};
const Habit: React.FC<P> = ({s, d}) => {
  const q = wf(s, '시리네', 30), k = wf(s, '그대로', 50);
  return (<>
    <Bg src="habit" d={d} z={[1.04, 1.16]} />
    <Head t="이런 장면, 익숙하지 않나요?" at={0} color="#fff" />
    <Low col gap={16}><Tag t="“발이 좀 시리네”" at={q} color={C.yel} size={56} /><Tag t="젖은 양말 그대로 작업" at={k} color={C.red} /></Low>
  </>);
};
const Habit2: React.FC<P> = ({s, d}) => (<>
  <Bg src="habit" d={d} dim={0.55} blur={6} z={[1.16, 1.2]} />
  <Head t="첫 번째 장치가 무너지는 순간" at={0} color={C.red} />
  <Layers at={-40} broken={1} brokeAt={wf(s, '무너지는', 10)} />
</>);

// 수칙 체크 카드(S22~S27 한 장면으로 쌓임). 조문은 원문 확인한 것만(제572조·제3조), 나머지는 표기 없음
const CARDS: {id: string; t: string; law?: string}[] = [
  {id: 'S23', t: '작업 전 컨디션·동료·휴게시설 확인'},
  {id: 'S24', t: '방한모·방한화·방한장갑·방한복 착용', law: '안전보건규칙 제572조'},
  {id: 'S25', t: '젖은 양말은 자주 교체·여분 챙기기'},
  {id: 'S26', t: '눈 오면 주요 동선 제설·앞 보고 걷기', law: '통로 관리 · 안전보건규칙 제3조'},
  {id: 'S27', t: '난방기구는 승인품, 고체연료는 승인 구역'},
];
const Cards: React.FC<{d: number; base: number}> = ({d, base}) => {
  const f = useCurrentFrame();
  return (<>
    <Bg src="cardsbg" d={d} dim={0.45} blur={5} z={[1.04, 1.24]} x={[0, -50]} y={[0, -60]} ai={false} />
    <Head t="혹한기 체크 다섯 가지" at={0} color={C.yel} max={96} />
    <div style={{position: 'absolute', top: 420, left: 60, right: 60, display: 'flex', flexDirection: 'column', gap: 22, transform: `translateY(${bob(f, 0, 6)}px)`}}>
      {CARDS.map((c, i) => {
        const s = SS.find((x) => x.id === c.id)!; const at = F(s.start) - base; const a = pop(f, at); const ck = interpolate(f, [at + 6, at + 14], [0, 1], clamp);
        return (
          <div key={c.id} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '18px 26px', minHeight: 118, borderRadius: 22, background: 'rgba(14,18,24,0.88)', border: `3px solid ${f >= at ? C.ok : C.line}`, boxShadow: f >= at ? `0 0 ${14 + 10 * Math.sin((f + i * 9) / 9)}px ${C.ok}55` : undefined,
            opacity: a, transform: `translateX(${(1 - a) * 120}px) scale(${0.92 + 0.08 * a})`}}>
            <svg width="74" height="74" viewBox="0 0 100 100" style={{flexShrink: 0}}>
              <rect x="6" y="6" width="88" height="88" rx="20" fill={`${C.ok}22`} stroke={C.ok} strokeWidth="7" />
              <path d="M26 52 L44 68 L76 32" fill="none" stroke={C.ok} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="90" strokeDashoffset={90 * (1 - ck)} />
            </svg>
            <div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
              <div style={{fontFamily: sans, fontWeight: 800, fontSize: 40, color: '#fff', whiteSpace: 'nowrap', letterSpacing: -1}}>{c.t}</div>
              {c.law ? <div style={{fontFamily: sans, fontWeight: 500, fontSize: 26, color: '#aeb6c0'}}>{c.law}</div> : null}
            </div>
          </div>
        );
      })}
    </div>
  </>);
};
const Keyword: React.FC<P> = ({s, d}) => {
  const f = useCurrentFrame(); const a = wf(s, '몸은', 0), b = wf(s, '통로는', 30), c = wf(s, '난방은', 60);
  const line = (k: string, at: number, head: string, tail: string) => {
    const col = SEC[k][2]; const p = pop(f, at);
    return (
      <div style={{display: 'flex', alignItems: 'baseline', gap: 22, opacity: p, transform: `translateY(${(1 - p) * 30}px) translateX(${shake(f, at, 8)}px)`}}>
        <span style={{fontFamily: sans, fontWeight: 700, fontSize: 76, color: '#d5dae0', textShadow: '0 4px 18px rgba(0,0,0,0.9)'}}>{head}</span>
        <span style={{fontFamily: sans, fontWeight: 900, fontSize: 108, color: col, letterSpacing: -3, whiteSpace: 'nowrap', textShadow: '0 4px 18px rgba(0,0,0,0.9)'}}>{tail}</span>
      </div>
    );
  };
  return (<>
    <Bg src="outro" d={d} dim={0.35} />
    <div style={{position: 'absolute', top: 560, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 56}}>
      {line('body', a, '몸은', '따뜻하게')}
      {line('path', b, '통로는', '미끄럽지 않게')}
      {line('heat', c, '난방은', '안전하게')}
    </div>
  </>);
};

const SCENES: Record<string, React.FC<P>> = {hook: Hook, three: Three, myth: Myth, layers: LayersSc, body1: Body1, hypo: Hypo, frost: Frost, nofire: NoFire, frostaid: FrostAid, hypoaid: HypoAid, drink: Drink, heart: Heart,
  ice: Ice, phone: Phone, stairs: Stairs, heater: Heater, outlet: Outlet, co: Co, solid: Solid, habit: Habit, habit2: Habit2, outro: Keyword};
const SECTION_OF: Record<string, string> = {body1: 'body', hypo: 'body', frost: 'body', nofire: 'body', frostaid: 'body', hypoaid: 'body', drink: 'body', heart: 'body', ice: 'path', phone: 'path', stairs: 'path', heater: 'heat', outlet: 'heat', co: 'heat', solid: 'heat'};
const CARD_KEYS = new Set(['cards', 'c1', 'c2', 'c3', 'c4', 'c5']);

// 상단 머리 B안(11/16 사용자 확정): 가운데 2단
const TopLabel: React.FC = () => (
  <div style={{position: 'absolute', top: 68, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
    <div style={{fontFamily: sans, fontWeight: 500, fontSize: 26, color: '#aab2bc', letterSpacing: 3, textShadow: '0 2px 8px rgba(0,0,0,0.8)'}}>OO팀</div>
    <div style={{fontFamily: sans, fontSize: 38, letterSpacing: -0.5, textShadow: '0 2px 8px rgba(0,0,0,0.8)'}}>
      <span style={{fontWeight: 500, color: C.ink}}>안전보건 </span>
      <span style={{fontWeight: 700, color: C.blue}}>Weekly Topic No.15</span>
    </div>
  </div>
);
const DAYS = Array.from({length: 14}, (_, i) => String(16 + i));

export const WeeklyTopic15_3D: React.FC = () => {
  const cardStart = F(SS.find((x) => x.key === 'cards')!.start); const cardEnd = F(SS.find((x) => x.key === 'outro')!.start);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Sequence from={cardStart} durationInFrames={cardEnd - cardStart}><Cards d={cardEnd - cardStart} base={cardStart} /></Sequence>
      {SS.map((s, i) => {
        const from = F(s.start); const to = s.id === 'S01' ? IN_AT + 10 : i + 1 < SS.length ? F(SS[i + 1].start) : LOGO_AT;
        if (CARD_KEYS.has(s.key)) return <Sequence key={s.id} from={from} durationInFrames={to - from}><Sub s={s} /></Sequence>;
        const Sc = SCENES[s.key];
        return (
          <Sequence key={s.id} from={from} durationInFrames={to - from}>
            <Sc s={s} d={to - from} />
            {SECTION_OF[s.key] ? <SecTag k={SECTION_OF[s.key]} /> : null}
            {s.key === 'outro' ? null : <Sub s={s} />}
          </Sequence>
        );
      })}
      <Sequence from={0} durationInFrames={IN_AT + 4}><TopLabel /></Sequence>
      <Sequence from={IN_AT} durationInFrames={IN_END - IN_AT}>
        <WeeklyIntro dur={IN_END - IN_AT} no="15" title="혹한기 안전보건관리" period="'26.11.16 ~ 11.29" days={DAYS} />
      </Sequence>
      <Sequence from={IN_END - 4} durationInFrames={LOGO_AT - IN_END + 4}><TopLabel /></Sequence>
      <Sequence from={LOGO_AT}>
        <Ending line="음악: Easy Lemon — Kevin MacLeod (incompetech.com) · CC BY 4.0" logoAt={0} />
        <Atmosphere tint="rgba(90,169,255,0.08)" />
      </Sequence>
    </AbsoluteFill>
  );
};
