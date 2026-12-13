import React from 'react';
import {SANS} from './Story';

// Provisórios, desenhados a partir da descrição em docs/GL12_CONSULTING_BRAND_GUIDELINES.md
// (o "G" da GL12; Consulting = G branco em anel branco fino com ponto vinho, fundo vermelho).
// Trocar pelos arquivos originais (g_white.png / cons_logo.png) quando o usuário enviar.
export const GMark: React.FC<{size: number; color?: string}> = ({size, color = '#fff'}) => (
  <div style={{width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: size * 0.86, lineHeight: 1, color, letterSpacing: '-0.06em', transform: 'translateY(-3%)'}}>G</div>
);

export const ConsLogo: React.FC<{size: number}> = ({size}) => (
  <div style={{position: 'relative', width: size, height: size, background: '#E8322F', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <div style={{position: 'absolute', width: size * 0.7, height: size * 0.7, borderRadius: '50%', border: `${Math.max(3, size * 0.022)}px solid #fff`}} />
    <div style={{position: 'absolute', left: size * 0.73, top: size * 0.24, width: size * 0.075, height: size * 0.075, borderRadius: '50%', background: '#7A1424', boxShadow: '0 0 0 3px #E8322F'}} />
    <GMark size={size * 0.48} />
  </div>
);
