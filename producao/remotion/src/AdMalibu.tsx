import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Abs, cl, Counter, E, Grain, KText, lerp, P, Sc} from './UiKit';
import {CtaL, Disc, FR, FRI, GlassTag, IN, LBg, NeonTag, Phone, useAdFonts} from './AdKit';

export const ADMALIBU_LEN = 1920;
const G = '#C99834', Y = '#FFD21F', INK = '#2A2523', BASE = '#FBF8F1';
const A = [0, 3.5, 9, 16, 23, 27.5, 32];
const Pic: React.FC<{src: string; style: React.CSSProperties}> = ({src, style}) => <Img src={staticFile(src)} style={{mixBlendMode: 'multiply', ...style}} />;

/* 1 — gancho */
const C1: React.FC<{t: number}> = ({t}) => {
  const z = 1 + t * 0.03; const fl = Math.sin(t * 1.3) * 10;
  return <>
    <KText t={t} a={0.1} words={['Sua', 'varanda', 'está', 'pronta', 'para', 'o', 'fim', 'de', 'ano?']} size={100} top={150} font={FR} color={INK} hi={[6, 7, 8]} hiColor={G} width={960} left={60} ls="-0.02em" lh={1.04} />
    <Abs style={{left: 80, top: 600 + fl, width: 920, height: 920, zIndex: 20, transform: `scale(${z * lerp(0.86, 1, E.out(cl(t / 0.9)))}) rotate(${-2 + t * 0.4}deg)`, opacity: cl(t / 0.4)}}><Pic src="ad3/malibu.png" style={{width: 920, height: 920}} /></Abs>
    <NeonTag x={290} y={520} text="CONJUNTO MALIBU" color={Y} size={36} k={P(t, 1.4, 1.9, E.back)} />
  </>;
};

/* 2 — celular navegando no site */
const PR: [string, string, string][] = [['ad3/veracruz.jpg', 'Conjunto Vera Cruz – Corda Náutica Champanhe', 'CONJUNTO DE SOFÁ'], ['ad3/malibu.png', 'Conjunto Malibu – Corda Náutica Cinza', 'CONJUNTO DE SOFÁ'], ['ad3/capri.png', 'Conjunto Capri – Corda Náutica Verde', 'CONJUNTO DE SOFÁ']];
const C2: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a; const sc = E.io(cl((lt - 0.5) / 0.9)) * 120; const tapK = lt - 2.0; const pg = E.io(cl((lt - 2.35) / 0.55));
  const ry = lerp(-26, -7, E.out(cl(lt / 1.6))) + Math.sin(lt * 1.2) * 1.5, rx = lerp(12, 3, E.out(cl(lt / 1.6)));
  return <>
    <KText t={t} a={a + 0.1} words={['Direto', 'no', 'site.']} size={92} top={105} font={FR} color={INK} hi={[2]} hiColor={G} width={960} left={60} />
    <GlassTag x={355} y={215} text="surgilar.com.br" size={32} k={P(lt, 0.5, 0.9, E.back)} />
    <Phone cx={540} cy={905} s={1.4} rx={rx} ry={ry} rz={-1.5}>
      <div style={{position: 'absolute', inset: 0, fontFamily: IN, background: '#fff'}}>
        <div style={{height: 70, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 10, borderBottom: '1px solid #eee'}}><Img src={staticFile('ad3/surgilar_logo.png')} style={{width: 140}} /></div>
        <div style={{margin: '14px 18px', height: 44, borderRadius: 22, background: '#F1F1F3', color: '#9a9aa2', fontWeight: 600, fontSize: 17, lineHeight: '44px', paddingLeft: 18}}>🔍 Buscar produtos…</div>
        <div style={{padding: '8px 18px 6px', fontWeight: 800, fontSize: 22, color: INK}}>Alguns dos nossos produtos</div>
        <div style={{transform: `translateY(${-sc}px)`}}>
          {PR.map(([src, name, cat], i) => <div key={name} style={{margin: '12px 18px', borderRadius: 18, border: i === 1 && tapK > 0 && tapK < 0.5 ? `3px solid ${Y}` : '1.5px solid #ececef', overflow: 'hidden', boxShadow: '0 10px 24px -14px rgba(0,0,0,.3)', background: '#fff'}}>
            <div style={{height: 190, background: '#fff', overflow: 'hidden'}}><Img src={staticFile(src)} style={{width: 360, height: 360, marginTop: -85}} /></div>
            <div style={{padding: '10px 14px 14px'}}><div style={{fontSize: 12, fontWeight: 800, color: '#9a9aa2', letterSpacing: '0.08em'}}>{cat}</div><div style={{fontSize: 17, fontWeight: 800, color: INK, marginTop: 4}}>{name}</div></div></div>)}
        </div>
        {tapK > 0 && tapK < 0.7 && <div style={{position: 'absolute', left: 198 - tapK * 90, top: 430 - tapK * 90, width: tapK * 180, height: tapK * 180, borderRadius: '50%', border: `4px solid ${G}`, opacity: 1 - tapK / 0.7, zIndex: 50}} />}
        {tapK > -0.2 && tapK < 0.5 && <div style={{position: 'absolute', left: 184, top: 416, width: 28, height: 28, borderRadius: '50%', background: 'rgba(40,30,20,.55)', zIndex: 50, transform: `scale(${tapK > 0 ? 0.8 : 1})`}} />}
        <div style={{position: 'absolute', inset: 0, background: '#fff', transform: `translateX(${(1 - pg) * 400}px)`, boxShadow: '-20px 0 40px rgba(0,0,0,.15)'}}>
          <div style={{height: 70, borderBottom: '1px solid #eee', display: 'flex', alignItems: 'flex-end', padding: '0 18px 10px', fontSize: 26, fontWeight: 800, color: INK}}>‹</div>
          <div style={{background: '#fff', height: 380, overflow: 'hidden'}}><Img src={staticFile('ad3/malibu.png')} style={{width: 396, height: 396, mixBlendMode: 'multiply'}} /></div>
          <div style={{padding: '4px 22px'}}><div style={{display: 'inline-block', fontSize: 13, fontWeight: 800, letterSpacing: '0.1em', color: '#fff', background: G, borderRadius: 8, padding: '5px 10px'}}>CONJUNTO DE SOFÁ</div>
            <div style={{fontFamily: FR, fontSize: 31, lineHeight: 1.08, color: INK, marginTop: 14}}>Conjunto Malibu – Corda Náutica Cinza</div>
            <div style={{marginTop: 16, fontSize: 13, fontWeight: 800, letterSpacing: '0.1em', color: '#9a9aa2'}}>CONTÉM</div>
            {['01 Sofá de Três Lugares', '02 Poltronas', '01 Mesa Champanheira', '02 Mesas de Canto'].map((l, i) => <div key={l} style={{fontSize: 17, fontWeight: 700, color: INK, padding: '7px 0', borderBottom: '1px solid #f0f0f2', opacity: cl((t - a - 3.0 - i * 0.15) * 4)}}>{l}</div>)}</div>
        </div>
      </div>
    </Phone>
  </>;
};

/* 3 — 6 peças */
const C3: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a; const items: [string, string][] = [['1', 'sofá de 3 lugares'], ['2', 'poltronas'], ['1', 'mesa champanheira'], ['2', 'mesas de canto']];
  return <>
    <Counter t={lt} a={0.2} b={1.6} to={6} size={330} top={80} left={50} width={400} align="left" color={G} />
    <KText t={t} a={a + 0.5} words={['peças.', 'Um', 'ambiente.']} size={92} top={170} left={440} width={560} align="left" font={FR} color={INK} hi={[2]} hiColor={G} lh={1.02} />
    <Abs style={{left: 100, top: 480, width: 880, height: 680, zIndex: 20, transform: `scale(${lerp(0.9, 1.05, E.out(cl(lt / 3)))})`}}><Pic src="ad3/malibu.png" style={{width: 880, height: 880, marginTop: -90}} /></Abs>
    {items.map(([n, l], i) => { const k = P(lt, 1.2 + i * 0.35, 1.7 + i * 0.35, E.back); const ix = i % 2, iy = Math.floor(i / 2);
      return <GlassTag key={l} x={60 + ix * 480} y={1180 + iy * 120} k={k} size={34} text={<span><span style={{display: 'inline-block', minWidth: 46, height: 46, borderRadius: 23, background: G, color: '#fff', textAlign: 'center', lineHeight: '46px', marginRight: 14, fontWeight: 900}}>{n}</span>{l}</span>} color={INK} />; })}
    <Abs style={{left: 0, right: 0, top: 1470, textAlign: 'center', fontFamily: IN, fontWeight: 600, fontSize: 22, color: '#8a837a', zIndex: 40, opacity: P(lt, 3.2, 3.6)}}>conforme a descrição do site</Abs>
  </>;
};

/* 4 — ficha técnica */
const SW: Record<string, React.CSSProperties> = {
  corda: {background: 'repeating-linear-gradient(60deg, #9fa9a3 0 7px, #7c8883 7px 13px, #b9c2bd 13px 17px)'},
  madeira: {background: 'repeating-linear-gradient(90deg, #8a4b1f 0 9px, #a65f2a 9px 15px, #6f3a16 15px 19px, #b4722f 19px 26px)'},
  alu: {background: 'linear-gradient(135deg, #f3f4f6, #aeb3bb 35%, #eef0f3 55%, #8d939c)'},
  epoxi: {background: 'linear-gradient(145deg, #3a3a3f, #0a0a0c 55%, #2c2c31)'},
  couro: {background: 'linear-gradient(145deg, #3d4a63, #1f2738)'},
};
const C4: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a; const rows: [string, string, string][] = [['corda', 'CORDA', 'Náutica'], ['madeira', 'MADEIRA', 'Cumaru'], ['alu', 'ESTRUTURA', 'Alumínio com solda TIG'], ['epoxi', 'PINTURA', 'Epóxi eletrostática preta'], ['couro', 'ALMOFADAS', 'Couro náutico']];
  return <>
    <NeonTag x={300} y={120} text="MALIBU" color={Y} size={34} k={P(lt, 0.1, 0.5, E.back)} />
    <KText t={t} a={a + 0.15} words={['Ficha', 'técnica.']} size={112} top={230} font={FR} color={INK} hi={[1]} hiColor={G} width={960} left={60} />
    {rows.map(([k, h, v], i) => { const kk = P(lt, 0.6 + i * 0.4, 1.1 + i * 0.4, E.back);
      return <div key={h} style={{position: 'absolute', left: 60, top: 440 + i * 192, width: 960, height: 164, zIndex: 30, borderRadius: 36, background: 'linear-gradient(160deg, rgba(255,255,255,.95), rgba(255,255,255,.6))', border: '1.5px solid #fff', boxShadow: '0 24px 50px -22px rgba(60,40,10,.35)', display: 'flex', alignItems: 'center', gap: 34, padding: '0 28px', boxSizing: 'border-box', transform: `translateX(${(1 - Math.min(1, kk)) * 160}px) scale(${lerp(0.94, 1, Math.min(1, kk))})`, opacity: cl(kk * 1.8)}}>
        <div style={{width: 112, height: 112, borderRadius: 26, flex: 'none', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.35), 0 10px 20px -8px rgba(0,0,0,.4)', ...SW[k]}} />
        <div><div style={{fontFamily: IN, fontWeight: 800, fontSize: 24, letterSpacing: '0.2em', color: G}}>{h}</div><div style={{fontFamily: FR, fontSize: 48, color: INK, marginTop: 4, letterSpacing: '-0.01em'}}>{v}</div></div></div>; })}
  </>;
};

/* 5 — conceito */
const C5: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a;
  return <>
    <Abs style={{left: -60, top: 160, width: 1200, height: 1200, opacity: 0.30, zIndex: 5, transform: `scale(${1.1 + lt * 0.03})`, filter: 'blur(6px)'}}><Pic src="ad3/malibu.png" style={{width: 1200, height: 1200}} /></Abs>
    <KText t={t} a={a + 0.1} words={['Inspirado', 'em', 'Malibu.']} size={118} top={250} font={FRI} weight={600} color={INK} hi={[2]} hiColor={G} width={960} left={60} ls="-0.01em" />
    {['conforto', 'imponência', 'elegância'].map((w, i) => <NeonTag key={w} x={150 + i * 20} y={720 + i * 190} text={w} color={Y} size={74} font={FR} k={P(lt, 0.8 + i * 0.5, 1.3 + i * 0.5, E.back)} style={{transform: `scale(${Math.min(1, P(lt, 0.8 + i * 0.5, 1.3 + i * 0.5, E.back))}) rotate(${(i - 1) * 2}deg)`}} />)}
  </>;
};

export const AdMalibu: React.FC = () => {
  useAdFonts();
  const t = useCurrentFrame() / 60;
  return <AbsoluteFill style={{background: BASE, overflow: 'hidden'}}>
    <LBg t={t} base={BASE} c1="rgba(255,210,31,.35)" c2="rgba(201,152,52,.22)" dots="rgba(120,90,30,.10)" />
    <Sc t={t} a={A[0]} b={A[1]} id="m1" first><C1 t={t} /></Sc>
    <Sc t={t} a={A[1]} b={A[2]} id="m2"><C2 t={t} a={A[1]} /></Sc>
    <Sc t={t} a={A[2]} b={A[3]} id="m3"><C3 t={t} a={A[2]} /></Sc>
    <Sc t={t} a={A[3]} b={A[4]} id="m4"><C4 t={t} a={A[3]} /></Sc>
    <Sc t={t} a={A[4]} b={A[5]} id="m5"><C5 t={t} a={A[4]} /></Sc>
    <Sc t={t} a={A[5]} b={A[6] + 0.4} id="m6" last>
      <CtaL t={t} a={A[5] + 0.05} pressAt={A[5] + 2.3} callAt={A[5] + 2.9} handle="@surgilar" accent={G} ink={INK} btn="#fff"
        logo={<div style={{width: 300, height: 300, borderRadius: 60, background: '#F6F0E4', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 20px 60px ${G}66`}}><Img src={staticFile('ad3/surgilar_logo.png')} style={{width: 250}} /></div>}
        title="SURGILAR" sub="Móveis para áreas externas" callA="Chame no" callB="DIRECT" />
      <Abs style={{left: 0, right: 0, top: 1250, textAlign: 'center', fontFamily: IN, fontWeight: 600, fontSize: 30, color: '#8a837a', letterSpacing: '0.08em', zIndex: 710, opacity: P(t, A[5] + 3.4, A[5] + 3.8)}}>surgilar.com.br · valor de hoje no site</Abs>
    </Sc>
    <Disc />
    <Grain />
    <AbsoluteFill style={{background: '#fff', zIndex: 999, opacity: Math.max(1 - P(t, 0, 0.18), P(t, 31.6, 32))}} />
  </AbsoluteFill>;
};
