import React from 'react';
import {Composition} from 'remotion';
import {ViralKg, VKG_TOTAL} from './ViralKg';
import {ViralLoja, VLJ_TOTAL} from './ViralLoja';
import {ViralSala, VSA_TOTAL} from './ViralSala';
import {VMeteoro, VMT_TOTAL} from './VMeteoro';
import {VBala, VBL_TOTAL} from './VBala';
import {VBox, VBOX_TOTAL} from './VBox';
import {VGl12Ret, VGR_TOTAL} from './VGl12Ret';
import {VBoxFilm, VBF_TOTAL} from './VBoxFilm';
import {VBoxFilm2, VBF2_TOTAL} from './VBoxFilm2';
import {VBoxFilm3, VBF3_TOTAL} from './VBoxFilm3';
import {VBoxFilm5, VBF5_TOTAL} from './VBoxFilm5';
import {VBoxFilm6, VBF6_TOTAL} from './VBoxFilm6';
import {VGl12Cine, VGC_TOTAL} from './VGl12Cine';
import {VPuffReel, VPuffStory1, VPuffStory2, PUFF_REEL, PUFF_STORY} from './VPuff';
import {VAdSurgilar, VAdGl12, AD_LEN} from './VAds';
import {VAdSurgilar2, AD2_LEN} from './VAdSurgilar2';
import {VAdSurgilarNeon, NEON_LEN} from './VAdSurgilarNeon';
import {VAdSurgilarML, ML_LEN} from './VAdSurgilarML';
import {VAdSurgilarML2, ML2_LEN} from './VAdSurgilarML2';
import {VCons1, CONS1_LEN} from './VCons1';
import {HStudios, HSTUDIOS_LEN} from './HStudios';
import {HConsult, HCONSULT_LEN} from './HConsult';
import {HSurgi, HSURGI_LEN} from './HSurgi';
import {HMedellin, HMEDELLIN_LEN} from './HMedellin';
import {FimSurgilar, FIM_SURGILAR_SEC} from './FimSurgilar';
import {HClara, HCLARA_LEN} from './HClara';
import {HFiado, HFIADO_LEN} from './HFiado';
import {HLeo, HLEO_LEN} from './HLeo';
import {HAntonio, HANTONIO_LEN} from './HAntonio';
import {HZe, HZE_LEN} from './HZe';
import {HBeto, HBETO_LEN} from './HBeto';
import {HNoelStud, HNOELSTUD_LEN} from './HNoelStud';
import {HNoelCons, HNOELCONS_LEN} from './HNoelCons';
import {HNoelSurg, HNOELSURG_LEN} from './HNoelSurg';
import {HDomingo, HDOMINGO_LEN} from './HDomingo';
import {HPaulo, HPAULO_LEN} from './HPaulo';
import {MPuff, MPUFF_LEN} from './MPuff';
import {MIA, MIA_LEN} from './MIA';
import {MSite, MSITE_LEN} from './MSite';
import {ESurgiPuff, ESURGI_LEN} from './ESurgiPuff';
import {EPodConsult, EPODCONS_LEN} from './EPodConsult';
import {MEdicao, MEDICAO_LEN} from './MEdicao';
import {AdProCons, AdProStud, AdProSurg, ADPRO_LEN} from './AdPro';
import {AdSabCons, AdSabStud, SABCONS_LEN, SABSTUD_LEN} from './AdSab';
import {MCPreco, MCNum, MCPRECO_LEN, MCNUM_LEN} from './MLoteCons';
import {MSSite, MSAgenda, MSSITE_LEN, MSAGENDA_LEN} from './MLoteStud';
import {MGLow, MGMao, MGLOW_LEN, MGMAO_LEN} from './MLoteSurg';
import {MProc, MPROC_LEN} from './MProc';
import {AdSurgi, AD_LEN} from './AdSurgi';
import {VSurgiUI, SURGIUI_LEN} from './VSurgiUI';
import {VStudiosUI, STUDIOSUI_LEN} from './VStudiosUI';
import {VConsultUI, CONSULTUI_LEN} from './VConsultUI';
import {AdMalibu, ADMALIBU_LEN} from './AdMalibu';
import {AdStudios, ADSTUDIOS_LEN} from './AdStudios';
import {AdConsult, ADCONSULT_LEN} from './AdConsult';
import {Caso1, CASO1_LEN} from './Caso1';
import {Caso2, CASO2_LEN} from './Caso2';
import {Caso3, CASO3_LEN} from './Caso3';
import {Caso4, CASO4_LEN} from './Caso4';
import {Caso5, CASO5_LEN} from './Caso5';
import {Caso6, CASO6_LEN} from './Caso6';
import {Casot, CASOT_LEN} from './Casot';
export const Root: React.FC = () => (
  <>
    <Composition id="ViralKg" component={ViralKg} durationInFrames={VKG_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="ViralLoja" component={ViralLoja} durationInFrames={VLJ_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="ViralSala" component={ViralSala} durationInFrames={VSA_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="VMeteoro" component={VMeteoro} durationInFrames={VMT_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="VBala" component={VBala} durationInFrames={VBL_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="VBox" component={VBox} durationInFrames={VBOX_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="VGl12Ret" component={VGl12Ret} durationInFrames={VGR_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="VBoxFilm" component={VBoxFilm} durationInFrames={VBF_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="VBoxFilm2" component={VBoxFilm2} durationInFrames={VBF2_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="VBoxFilm3" component={VBoxFilm3} durationInFrames={VBF3_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="VBoxFilm5" component={VBoxFilm5} durationInFrames={VBF5_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="VBoxFilm6" component={VBoxFilm6} durationInFrames={VBF6_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="VGl12Cine" component={VGl12Cine} durationInFrames={VGC_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="VPuffReel" component={VPuffReel} durationInFrames={PUFF_REEL} fps={30} width={1080} height={1920} />
    <Composition id="VPuffStory1" component={VPuffStory1} durationInFrames={PUFF_STORY} fps={30} width={1080} height={1920} />
    <Composition id="VPuffStory2" component={VPuffStory2} durationInFrames={PUFF_STORY} fps={30} width={1080} height={1920} />
    <Composition id="VAdSurgilar" component={VAdSurgilar} durationInFrames={AD_LEN} fps={30} width={1080} height={1920} />
    <Composition id="VAdGl12" component={VAdGl12} durationInFrames={AD_LEN} fps={30} width={1080} height={1920} />
    <Composition id="VAdSurgilar2" component={VAdSurgilar2} durationInFrames={AD2_LEN} fps={30} width={1080} height={1920} />
    <Composition id="VAdSurgilarNeon" component={VAdSurgilarNeon} durationInFrames={NEON_LEN} fps={30} width={1080} height={1920} />
    <Composition id="VAdSurgilarML" component={VAdSurgilarML} durationInFrames={ML_LEN} fps={30} width={1080} height={1920} />
    <Composition id="VAdSurgilarML2" component={VAdSurgilarML2} durationInFrames={ML2_LEN} fps={60} width={1080} height={1920} />
    <Composition id="VStudiosUI" component={VStudiosUI} durationInFrames={STUDIOSUI_LEN} fps={60} width={1080} height={1920} />
    <Composition id="AdMalibu" component={AdMalibu} durationInFrames={ADMALIBU_LEN} fps={60} width={1080} height={1920} />
    <Composition id="AdStudios" component={AdStudios} durationInFrames={ADSTUDIOS_LEN} fps={60} width={1080} height={1920} />
    <Composition id="AdConsult" component={AdConsult} durationInFrames={ADCONSULT_LEN} fps={60} width={1080} height={1920} />
    <Composition id="VConsultUI" component={VConsultUI} durationInFrames={CONSULTUI_LEN} fps={60} width={1080} height={1920} />
    <Composition id="VSurgiUI" component={VSurgiUI} durationInFrames={SURGIUI_LEN} fps={60} width={1080} height={1920} />
    <Composition id="AdBehind" component={AdSurgi} durationInFrames={AD_LEN} fps={60} width={1080} height={1920} defaultProps={{layer: 'behind' as const}} />
    <Composition id="AdFront" component={AdSurgi} durationInFrames={AD_LEN} fps={60} width={1080} height={1920} defaultProps={{layer: 'front' as const}} />
    <Composition id="MProc" component={MProc} durationInFrames={MPROC_LEN} fps={60} width={1080} height={1920} />
    <Composition id="MIA" component={MIA} durationInFrames={MIA_LEN} fps={60} width={1080} height={1920} />
    <Composition id="MSite" component={MSite} durationInFrames={MSITE_LEN} fps={60} width={1080} height={1920} />
    <Composition id="MEdicao" component={MEdicao} durationInFrames={MEDICAO_LEN} fps={60} width={1080} height={1920} />
    <Composition id="AdProCons" component={AdProCons} durationInFrames={ADPRO_LEN('cons')} fps={60} width={1080} height={1920} />
    <Composition id="AdProStud" component={AdProStud} durationInFrames={ADPRO_LEN('stud')} fps={60} width={1080} height={1920} />
    <Composition id="AdProSurg" component={AdProSurg} durationInFrames={ADPRO_LEN('surg')} fps={60} width={1080} height={1920} />
    <Composition id="MCPreco" component={MCPreco} durationInFrames={MCPRECO_LEN} fps={60} width={1080} height={1920} />
    <Composition id="MCNum" component={MCNum} durationInFrames={MCNUM_LEN} fps={60} width={1080} height={1920} />
    <Composition id="MSSite" component={MSSite} durationInFrames={MSSITE_LEN} fps={60} width={1080} height={1920} />
    <Composition id="MSAgenda" component={MSAgenda} durationInFrames={MSAGENDA_LEN} fps={60} width={1080} height={1920} />
    <Composition id="MGLow" component={MGLow} durationInFrames={MGLOW_LEN} fps={60} width={1080} height={1920} />
    <Composition id="MGMao" component={MGMao} durationInFrames={MGMAO_LEN} fps={60} width={1080} height={1920} />
    <Composition id="AdSabCons" component={AdSabCons} durationInFrames={SABCONS_LEN} fps={60} width={1080} height={1920} />
    <Composition id="AdSabStud" component={AdSabStud} durationInFrames={SABSTUD_LEN} fps={60} width={1080} height={1920} />
    <Composition id="EPodConsult" component={EPodConsult} durationInFrames={EPODCONS_LEN} fps={60} width={1080} height={1920} />
    <Composition id="ESurgiPuff" component={ESurgiPuff} durationInFrames={ESURGI_LEN} fps={60} width={1080} height={1920} />
    <Composition id="MPuff" component={MPuff} durationInFrames={MPUFF_LEN} fps={60} width={1080} height={1920} />
    <Composition id="HSurgi" component={HSurgi} durationInFrames={HSURGI_LEN} fps={60} width={1080} height={1920} />
    <Composition id="HConsult" component={HConsult} durationInFrames={HCONSULT_LEN} fps={60} width={1080} height={1920} />
    <Composition id="HStudios" component={HStudios} durationInFrames={HSTUDIOS_LEN} fps={60} width={1080} height={1920} />
    <Composition id="HMedellin" component={HMedellin} durationInFrames={HMEDELLIN_LEN} fps={60} width={1080} height={1920} />
    <Composition id="HClara" component={HClara} durationInFrames={HCLARA_LEN} fps={60} width={1080} height={1920} />
    <Composition id="HFiado" component={HFiado} durationInFrames={HFIADO_LEN} fps={60} width={1080} height={1920} />
    <Composition id="HLeo" component={HLeo} durationInFrames={HLEO_LEN} fps={60} width={1080} height={1920} />
    <Composition id="HAntonio" component={HAntonio} durationInFrames={HANTONIO_LEN} fps={60} width={1080} height={1920} />
    <Composition id="HZe" component={HZe} durationInFrames={HZE_LEN} fps={60} width={1080} height={1920} />
    <Composition id="HBeto" component={HBeto} durationInFrames={HBETO_LEN} fps={60} width={1080} height={1920} />
    <Composition id="HNoelStud" component={HNoelStud} durationInFrames={HNOELSTUD_LEN} fps={60} width={1080} height={1920} />
    <Composition id="HNoelCons" component={HNoelCons} durationInFrames={HNOELCONS_LEN} fps={60} width={1080} height={1920} />
    <Composition id="HNoelSurg" component={HNoelSurg} durationInFrames={HNOELSURG_LEN} fps={60} width={1080} height={1920} />
    <Composition id="HDomingo" component={HDomingo} durationInFrames={HDOMINGO_LEN} fps={60} width={1080} height={1920} />
    <Composition id="HPaulo" component={HPaulo} durationInFrames={HPAULO_LEN} fps={60} width={1080} height={1920} />
    <Composition id="VCons1" component={VCons1} durationInFrames={CONS1_LEN} fps={60} width={1080} height={1920} />
    <Composition id="FimSurgilar" component={FimSurgilar} durationInFrames={Math.round(FIM_SURGILAR_SEC * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Caso1" component={Caso1} durationInFrames={CASO1_LEN} fps={60} width={1080} height={1920} />
    <Composition id="Caso2" component={Caso2} durationInFrames={CASO2_LEN} fps={60} width={1080} height={1920} />
    <Composition id="Caso3" component={Caso3} durationInFrames={CASO3_LEN} fps={60} width={1080} height={1920} />
    <Composition id="Caso4" component={Caso4} durationInFrames={CASO4_LEN} fps={60} width={1080} height={1920} />
    <Composition id="Caso5" component={Caso5} durationInFrames={CASO5_LEN} fps={60} width={1080} height={1920} />
    <Composition id="Caso6" component={Caso6} durationInFrames={CASO6_LEN} fps={60} width={1080} height={1920} />
    <Composition id="Casot" component={Casot} durationInFrames={CASOT_LEN} fps={60} width={1080} height={1920} />
  </>
);
