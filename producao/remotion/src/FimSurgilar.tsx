import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cta, Img, staticFile, useFonts} from './Story';

// Vinheta final da SurgiLar (a mesma das historinhas): logo, busca do @surgilar, "Seguir" → "Seguindo", "Chama no DIRECT".
// Sem som: os efeitos sonoros são colocados depois, na edição.
const G = '#C99834', CREAM = '#F5F0E7';
export const FIM_SURGILAR_SEC = 3.6;

export const FimSurgilar: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / useVideoConfig().fps;
  return <AbsoluteFill style={{background: '#14110E'}}>
    <Cta t={t} a={0} pressAt={1.75} callAt={2.25} handle="@surgilar" accent={G} bg="#14110E"
      logo={<div style={{width: 300, height: 300, borderRadius: 60, background: CREAM, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 80px ${G}55`}}><Img src={staticFile('story/surgilar_logo.png')} style={{width: 260}} /></div>}
      title="SURGILAR" sub="Móveis de alto padrão" callA="Chama no" callB="DIRECT" />
  </AbsoluteFill>;
};
