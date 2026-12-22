/*
 * Todo o CSS do jogo, num único texto injetado pelo componente principal.
 */
import { COR_FUNDO, COR_FUNDO_CLARO, TEAL, TEAL_SOMBRA } from './dados';

/* --------------------------------------------------------------- estilo */

/** Comfortaa (SIL OFL 1.1, ver public/fontes/OFL.txt), servida pelo próprio site em vez do Google Fonts */
const FONTES = `${import.meta.env.BASE_URL}fontes/`;

export const CSS = `
@font-face{font-family:'Comfortaa';font-style:normal;font-weight:300 700;font-display:swap;src:url(${FONTES}comfortaa-latin.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'Comfortaa';font-style:normal;font-weight:300 700;font-display:swap;src:url(${FONTES}comfortaa-latin-ext.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
.mi-root{--fundo:${COR_FUNDO};--texto:#fff;--texto-2:#9AA0AB;--texto-3:#C9CDD6;--texto-forte:#E6E8EC;--texto-corpo:#DADDE3;--painel:#1F232B;--contorno:#fff;--contorno-2:#8D939E;--card-borda:#3A3F4A;--superficie:#23272F;--superficie-2:#2A2E37;--btn-borda:#4A4F5A;--btn-borda-hover:#C9CDD6;--aba-inativa:#C3C7D0;--erro:#FF9FA9;--bloq-nome:#6B717D;--overlay:rgba(12,14,19,.74);--selo-texto:#7FE6DB;--selo-fundo:rgba(14,116,112,.25);--foco:#6FE3D8;--sombra-frasco:#363A45;--silhueta:brightness(0) invert(1);--silhueta-op:.07}
.mi-root.claro{--fundo:${COR_FUNDO_CLARO};--texto:#1F232B;--texto-2:#626977;--texto-3:#4A5160;--texto-forte:#2A2F3A;--texto-corpo:#3A404C;--painel:#FFFFFF;--contorno:#6A7180;--contorno-2:#B4BBC6;--card-borda:#DDE2EA;--superficie:#F6F8FB;--superficie-2:#E8ECF2;--btn-borda:#C5CCD7;--btn-borda-hover:#6B7382;--aba-inativa:#4A5160;--erro:#C0304A;--bloq-nome:#8A919D;--overlay:rgba(40,46,58,.45);--selo-texto:#0B5F5B;--selo-fundo:rgba(14,116,112,.12);--foco:${TEAL};--sombra-frasco:#D3D9E2;--silhueta:brightness(0);--silhueta-op:.08}
.mi-root{transition:color .3s}
.mi-painel,.mi-carta,.mi-modal,.mi-ing,.mi-item,.mi-abas{transition:background-color .3s,border-color .3s,color .3s}
.mi-titulo svg{color:var(--texto-3)}
.mi-olho{color:var(--texto-forte)}
.mi-tema{position:absolute;left:57px;top:56px;width:76px;height:40px;padding:0;border-radius:11px;border:2px solid var(--btn-borda);background:var(--superficie-2);transition:border-color .15s}
.mi-tema:hover{border-color:var(--btn-borda-hover)}
.mi-som{position:absolute;left:145px;top:56px;width:40px;height:40px;padding:0;border-radius:11px;border:2px solid var(--btn-borda);background:var(--superficie-2);color:var(--texto-2);display:flex;align-items:center;justify-content:center;transition:border-color .15s,color .15s}
.mi-capa{position:absolute;inset:0;z-index:20;background:var(--fundo);overflow:hidden}
.mi-capa.saindo{animation:mi-capa-sai .42s cubic-bezier(.4,0,1,1) forwards;pointer-events:none}
.mi-capa-brilho{position:absolute;left:372px;top:150px;width:600px;height:560px;border-radius:50%;background:radial-gradient(closest-side,${TEAL}55,${TEAL}22 55%,transparent);animation:mi-capa-fade .9s ease-out both}
.mi-root.claro .mi-capa-brilho{background:radial-gradient(closest-side,rgba(64,222,206,.42),rgba(150,240,230,.3) 55%,rgba(190,246,240,0))}
.mi-capa-titulo{position:absolute;left:0;right:0;top:64px;margin:0;text-align:center;font-size:64px;font-weight:700;letter-spacing:-1px;color:var(--texto);animation:mi-capa-entra .6s cubic-bezier(.23,1,.32,1) .05s both}
.mi-capa-sub{position:absolute;left:0;right:0;top:158px;margin:0;text-align:center;font-size:18px;font-weight:700;color:var(--texto-2);animation:mi-capa-entra .6s cubic-bezier(.23,1,.32,1) .15s both}
.mi-capa-frasco{position:absolute;left:579px;top:232px;animation:mi-capa-entra .7s cubic-bezier(.23,1,.32,1) .2s both}
.mi-capa-pocao{position:absolute;width:104px;height:140px;animation:mi-capa-pop .5s cubic-bezier(.34,1.56,.64,1) both}
.mi-capa-flutua{animation:mi-flutuar 3.4s ease-in-out infinite alternate}
.mi-capa-flutua>svg{transform-origin:50% 100%;display:block}
.mi-capa-comecar{position:absolute;left:542px;top:566px;width:260px;height:60px;border:0;border-radius:14px;background:${TEAL};box-shadow:0 5px 0 ${TEAL_SOMBRA};color:#fff!important;font-size:22px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:10px;transition:filter .15s,transform .1s,box-shadow .1s;animation:mi-capa-entra .6s cubic-bezier(.23,1,.32,1) .45s both}
.mi-capa-comecar:hover{filter:brightness(1.12)}
.mi-capa-comecar:active{transform:translateY(3px);box-shadow:0 2px 0 ${TEAL_SOMBRA}}
.mi-capa-rodape{position:absolute;left:0;right:0;bottom:34px;margin:0;text-align:center;font-size:13px;font-weight:700;color:var(--texto-2);opacity:.8;animation:mi-capa-fade .8s ease-out .6s both}
.mi-tema,.mi-som{z-index:30}
@keyframes mi-capa-entra{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes mi-capa-fade{from{opacity:0}to{opacity:1}}
@keyframes mi-capa-pop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
@keyframes mi-capa-sai{to{opacity:0;transform:scale(1.03)}}
@keyframes mi-flutuar{from{transform:translateY(-7px) rotate(-2deg)}to{transform:translateY(7px) rotate(2deg)}}
.mi-diag{position:absolute;left:12px;bottom:12px;z-index:50;width:430px;padding:12px 14px;border-radius:12px;background:#000c;color:#fff;font:12px/1.5 system-ui,sans-serif;user-select:text}
.mi-diag b{font-size:13px}
.mi-diag-barra{display:inline-block;height:8px;border-radius:4px;background:#3c6;vertical-align:middle;margin-right:6px}
.mi-diag-botoes{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.mi-diag-botoes button{font:12px system-ui,sans-serif;color:#000!important;background:#fff;border:0;border-radius:6px;padding:5px 8px}
.mi-diag-log{font:11px/1.4 ui-monospace,monospace;color:#bdf}
.mi-som:hover{border-color:var(--btn-borda-hover);color:var(--texto)}
.mi-som[aria-pressed="true"]{color:var(--texto-2);opacity:.85}
.mi-tema-ico{position:absolute;top:50%;transform:translateY(-50%);display:flex;color:var(--texto-2)}
.mi-tema-ico.lua{left:9px}
.mi-tema-ico.sol{right:9px}
.mi-tema-bola{position:absolute;top:3px;left:3px;width:30px;height:30px;border-radius:7px;background:${TEAL};box-shadow:0 2px 0 ${TEAL_SOMBRA};color:#fff;display:flex;align-items:center;justify-content:center;transition:transform .25s cubic-bezier(.3,1.3,.5,1)}
.mi-root.claro .mi-tema-bola{transform:translateX(36px)}
.mi-root{position:relative;width:100%;height:100%;min-height:320px;overflow:hidden;background:var(--fundo);font-family:'Comfortaa',system-ui,sans-serif;color:var(--texto);-webkit-font-smoothing:antialiased;user-select:none}
.mi-root *{box-sizing:border-box}
.mi-root button{font-family:inherit;color:inherit;cursor:pointer}
.mi-root button:disabled{cursor:default}
.mi-root button:focus-visible{outline:3px solid var(--foco);outline-offset:2px}
.mi-stage{position:absolute;left:50%;top:50%;width:1344px;height:756px}
.mi-fundo{position:absolute;inset:0}
.mi-abas{position:absolute;left:498px;top:42px;width:348px;height:68px;border-radius:18px;background:var(--superficie-2);display:flex;gap:8px;padding:8px}
.mi-aba{flex:1;border:0;border-radius:12px;background:transparent;color:var(--aba-inativa);font-size:20px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:10px;transition:background .2s,color .2s}
.mi-aba:hover{color:var(--texto)}
.mi-aba[aria-selected="true"]{background:${TEAL};color:#fff;box-shadow:0 4px 0 ${TEAL_SOMBRA}}
.mi-topo-btn{position:absolute;right:57px;top:54px;height:44px;padding:0 16px;border-radius:12px;border:2px solid var(--btn-borda);background:var(--superficie-2);font-size:14px;font-weight:700;display:flex;align-items:center;gap:8px;transition:border-color .15s}
.mi-topo-btn:hover{border-color:var(--btn-borda-hover)}
.mi-painel{position:absolute;top:159px;height:560px;background:var(--painel);border:3px solid var(--contorno);border-radius:18px}
.mi-titulo{position:absolute;left:20px;top:24px;display:flex;align-items:center;gap:10px;font-size:14px;font-weight:700;letter-spacing:-.1px;white-space:nowrap}
.mi-dica{position:absolute;left:20px;right:12px;top:51px;font-size:12px;color:var(--texto-2);white-space:nowrap;transition:opacity .16s ease-out}
.mi-dica.sumida{opacity:0}
.mi-grade-ing{position:absolute;left:17px;top:78px;display:grid;grid-template-columns:143px 143px;grid-auto-rows:223px;gap:18px}
.mi-ing{position:relative;border:2px solid var(--card-borda);border-radius:14px;display:flex;flex-direction:column;align-items:center;padding-top:20px}
.mi-ing-nome{margin-top:12px;font-size:16px;font-weight:700}
.mi-ing-sub{margin-top:5px;font-size:11px;color:var(--texto-2)}
.mi-qtd{color:#fff;position:absolute;top:9px;right:9px;min-width:30px;height:22px;padding:0 7px;border-radius:999px;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;animation:mi-pop .25s ease-out}
.mi-botoes{margin-top:16px;display:flex;gap:5px}
.mi-add,.mi-rem{height:34px;border-radius:9px;border:2px solid var(--btn-borda);background:var(--superficie);font-weight:700;display:flex;align-items:center;justify-content:center;gap:6px;transition:border-color .15s,transform .1s}
.mi-add{width:115px;font-size:13px}
.mi-botoes.com-rem .mi-add{width:96px;font-size:12px;gap:4px}
.mi-rem{width:32px;padding:0;animation:mi-pop .2s ease-out}
.mi-add:hover:not(:disabled),.mi-rem:hover:not(:disabled){border-color:var(--btn-borda-hover)}
.mi-add:active:not(:disabled),.mi-rem:active:not(:disabled){transform:translateY(1px)}
.mi-add:disabled,.mi-rem:disabled{opacity:.4}
.mi-centro-h{position:absolute;left:0;right:0;top:24px;text-align:center;font-size:22px;font-weight:700}
.mi-centro-sub{position:absolute;left:24px;right:24px;top:62px;min-height:20px;display:flex;justify-content:center;align-items:center;gap:12px;font-size:12px;color:var(--texto-2);text-align:center}
.mi-centro-sub.erro{color:var(--erro)}
.mi-chip{display:inline-flex;align-items:center;gap:4px;font-size:13px;font-weight:700;color:var(--texto-forte)}
.mi-frasco{position:absolute;left:50%;top:104px;transform:translateX(-50%)}
.mi-esvaziar{position:absolute;right:16px;top:100px;height:30px;padding:0 12px;border-radius:8px;border:2px solid var(--btn-borda);background:var(--superficie);font-size:12px;font-weight:700;display:flex;align-items:center;gap:6px}
.mi-esvaziar:hover:not(:disabled){border-color:var(--btn-borda-hover)}
.mi-misturar{color:#fff!important;position:absolute;left:50%;bottom:25px;transform:translateX(-50%);width:247px;height:52px;border:0;border-radius:12px;background:${TEAL};box-shadow:0 5px 0 ${TEAL_SOMBRA};font-size:18px;font-weight:700;letter-spacing:.4px;display:flex;align-items:center;justify-content:center;gap:10px;transition:filter .15s,transform .1s,box-shadow .1s}
.mi-misturar:hover:not(:disabled){filter:brightness(1.12)}
.mi-misturar:active:not(:disabled){transform:translate(-50%,3px);box-shadow:0 2px 0 ${TEAL_SOMBRA}}
.mi-misturar:disabled{filter:saturate(.6) brightness(.85)}
.mi-lista{position:absolute;left:15px;top:66px;width:308px;list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:9px}
.mi-item{height:50px;border:2px solid var(--card-borda);border-radius:10px;background:var(--superficie);display:flex;align-items:center;gap:9px;padding:0 9px}
.mi-item-ico{width:30px;height:36px;flex:none;display:flex;align-items:center;justify-content:center;transition:opacity .4s}
.mi-item-ico.oculto{opacity:.28}
.mi-item-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.mi-item-nome{font-size:12px;letter-spacing:-.2px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mi-receita{display:flex;align-items:center;gap:7px;font-size:10.5px;font-weight:700;color:var(--texto-3);white-space:nowrap}
.mi-receita span{display:inline-flex;align-items:center;gap:2px}
.mi-olho{width:30px;height:30px;flex:none;border-radius:8px;border:2px solid var(--btn-borda);background:var(--superficie-2);display:flex;align-items:center;justify-content:center;padding:0}
.mi-olho:hover{border-color:var(--btn-borda-hover)}
.mi-preparar{height:30px;flex:none;padding:0 10px;border-radius:8px;border:2px solid var(--btn-borda);background:var(--superficie-2);font-size:12px;font-weight:700}
.mi-preparar:hover:not(:disabled){border-color:var(--btn-borda-hover)}
.mi-preparar:disabled{opacity:.45}
.mi-catalogo{position:absolute;left:183px;top:159px;display:grid;grid-template-columns:repeat(4,228px);grid-auto-rows:270px;gap:22px}
.mi-carta{position:relative;border:3px solid var(--contorno);border-radius:16px;background:var(--painel);display:flex;flex-direction:column;align-items:center;padding:16px 0 0;transition:transform .15s}
.mi-carta:hover:not(:disabled){transform:translateY(-3px)}
.mi-carta>svg,.mi-garrafa>svg{transform-origin:50% 100%}
.mi-carta-nome{position:absolute;left:0;right:0;bottom:24px;font-size:17px;font-weight:700;text-align:center}
.mi-carta.bloqueada{border-color:var(--btn-borda)}
.mi-carta.bloqueada svg{filter:var(--silhueta);opacity:var(--silhueta-op)}
.mi-carta.bloqueada .mi-carta-nome{color:var(--bloq-nome)}
.mi-interroga{position:absolute;left:0;right:0;top:84px;text-align:center;font-size:46px;font-weight:700;color:var(--btn-borda)}
.mi-modal-fundo{position:absolute;inset:-10000px;background:var(--overlay);display:flex;align-items:center;justify-content:center;animation:mi-fade .2s ease-out}
.mi-modal{width:840px;min-height:520px;background:var(--painel);border:3px solid var(--contorno);border-radius:24px;display:flex;align-items:center;gap:40px;padding:40px 48px 40px 40px;animation:mi-pop .35s cubic-bezier(.2,1.4,.4,1)}
.mi-modal.pequeno{width:520px;min-height:0;padding:36px 40px 34px}
.mi-modal-arte{flex:none;width:264px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
.mi-halo{border-radius:50%;padding:10px 26px}
.mi-modal-corpo{flex:1;min-width:0}
.mi-selo{display:inline-block;font-size:12px;font-weight:700;color:var(--selo-texto);background:var(--selo-fundo);border:2px solid ${TEAL};border-radius:999px;padding:5px 12px;margin-bottom:10px}
.mi-modal h2{margin:0;font-size:32px;font-weight:700}
.mi-frase{margin:8px 0 14px;font-size:15px;color:var(--texto-2);font-weight:700}
.mi-modal p{margin:0 0 18px;font-size:14px;line-height:1.6;color:var(--texto-corpo);user-select:text}
.mi-modal h3{margin:0 0 8px;font-size:15.5px;font-weight:700}
.mi-modal ol{margin:0 0 20px;padding-left:22px;font-size:13.5px;line-height:1.55;color:var(--texto-corpo);user-select:text}
.mi-modal ol li{margin-bottom:4px}
.mi-acoes{display:flex;gap:12px}
.mi-btn{height:46px;padding:0 22px;border-radius:11px;font-size:15px;font-weight:700;border:2px solid var(--btn-borda);background:var(--superficie)}
.mi-btn:hover{border-color:var(--btn-borda-hover)}
.mi-btn.primario{color:#fff;border:0;background:${TEAL};box-shadow:0 4px 0 ${TEAL_SOMBRA}}
.mi-btn.primario:hover{filter:brightness(1.12)}
.mi-tags{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.mi-tag{white-space:nowrap;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 11px;border-radius:999px;background:var(--superficie-2);font-size:12.5px;font-weight:700}
.mi-garrafa{cursor:grab;touch-action:none;transition:opacity .16s ease}
.mi-garrafa.erguida{opacity:.3}
.mi-garrafa.parada{cursor:default}
.mi-fantasma{position:absolute;left:0;top:0;width:70px;height:91.5px;pointer-events:none;z-index:5;transform-origin:50% 50%;filter:drop-shadow(0 10px 8px rgba(0,0,0,.25));cursor:grabbing}
.mi-filete{position:absolute;left:0;top:0;width:6px;height:0;border-radius:3px;pointer-events:none;z-index:4;transform:scaleY(0)}
.mi-frasco-brilho{position:absolute;left:-40px;right:-40px;top:-10px;bottom:20px;z-index:-1;opacity:0;transform:scale(.9);pointer-events:none;transition:opacity .16s ease-out,transform .16s ease-out}
.mi-frasco-brilho.aceso{opacity:.55;transform:scale(1)}
.mi-modal.mi-tut{position:relative;flex-direction:column;align-items:stretch;justify-content:center;gap:26px;padding:34px 40px 30px}
.mi-fechar{position:absolute;top:24px;right:24px;width:40px;height:40px;padding:0;border-radius:10px;border:2px solid var(--btn-borda);background:var(--superficie);display:flex;align-items:center;justify-content:center;transition:border-color .15s}
.mi-fechar:hover{border-color:var(--btn-borda-hover)}
.mi-tut-topo{display:flex;gap:36px;align-items:flex-start}
.mi-tut-cena{position:relative;flex:none;width:380px;height:300px;border-radius:16px;background:var(--superficie-2);overflow:hidden;animation:mi-fade .2s ease-out}
.mi-tut-progresso{position:absolute;left:0;right:0;bottom:0;height:4px;background:${TEAL};transform-origin:0 50%;animation:mi-tut-prog var(--dur) linear infinite}
.mi-tut-texto{flex:1;min-width:0;padding-top:6px;animation:mi-fade .2s ease-out}
.mi-tut-texto h2{margin:0;padding-right:48px;font-size:26px;line-height:1.25}
.mi-tut-linha{height:2px;margin:14px 0 16px;border-radius:1px;background:var(--card-borda)}
.mi-tut-texto p{margin:0 0 12px}
.mi-tut-texto b{font-weight:700;color:var(--texto-forte)}
.mi-tut-lista{list-style:none;margin:0 0 12px;padding:0;font-size:14px;line-height:1.7;color:var(--texto-corpo)}
.mi-tut-dica{font-size:13px!important;color:var(--texto-2)!important}
.mi-tut-nav{display:flex;align-items:center;justify-content:center;gap:28px}
.mi-tut-nav .mi-btn{width:170px}
.mi-btn:disabled{opacity:.4;cursor:default}
.mi-btn:disabled:hover{border-color:var(--btn-borda)}
.mi-tut-pag{min-width:44px;text-align:center;font-size:15px;font-weight:700;color:var(--texto-2)}
.mi-c-legenda{position:absolute;left:0;right:0;bottom:26px;text-align:center;font-size:13px;font-weight:700;color:var(--texto-2)}
.mi-c-cursor{position:absolute;left:0;top:0;opacity:0;pointer-events:none}
.mi-tut-cena *{animation-duration:var(--dur);animation-iteration-count:infinite}
@keyframes mi-tut-prog{from{transform:scaleX(0)}to{transform:scaleX(1)}}
/* cena 1: as poções aparecem uma a uma */
.mi-c1-linha{position:absolute;left:0;right:0;top:78px;display:flex;justify-content:center;gap:12px}
.mi-c1-item{position:relative;width:76px;height:106px}
.mi-c1-sil,.mi-c1-cor{position:absolute;inset:0}
.mi-c1-sil{filter:var(--silhueta);opacity:var(--silhueta-op)}
.mi-c1-cor{animation-name:mi-c1-revela;animation-timing-function:ease-out}
@keyframes mi-c1-revela{0%{opacity:0;transform:scale(.85)}10%{opacity:1;transform:scale(1.07)}16%{transform:scale(1)}76%{opacity:1}86%,100%{opacity:0;transform:scale(1)}}
/* cena 2: os ingredientes e as doses de 1 a 3 */
.mi-c2{position:absolute;inset:22px 30px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}
.mi-c2-item{display:flex;flex-direction:column;align-items:center;gap:4px}
.mi-c2-garrafa svg{width:58px;height:76px;display:block}
.mi-c2-garrafa{transform-origin:50% 90%;animation-name:mi-c2-pulso;animation-timing-function:ease-out}
.mi-c2-nome{font-size:13px;font-weight:700}
.mi-c2-doses{display:flex;gap:5px}
.mi-c2-doses span{width:9px;height:9px;border-radius:50%;animation-name:mi-c2-dose}
@keyframes mi-c2-pulso{0%,100%{transform:scale(1)}6%{transform:scale(1.12) rotate(-4deg)}12%{transform:scale(1)}}
@keyframes mi-c2-dose{0%{opacity:.18;transform:scale(.7)}4%{opacity:1;transform:scale(1.25)}8%{transform:scale(1)}70%{opacity:1}80%,100%{opacity:.18;transform:scale(.7)}}
/* cena 3: arrastar e segurar em cima do frasco */
.mi-c3-frasco{position:absolute;left:200px;top:84px}
.mi-c3-garrafa{position:absolute;left:40px;top:170px;transform-origin:35px 45.75px;animation-name:mi-c3-garrafa;animation-timing-function:ease-in-out}
.mi-c3-cursor{left:63px;top:196px;animation-name:mi-c3-cursor;animation-timing-function:ease-in-out}
.mi-c3-filete{position:absolute;left:259px;top:78px;width:6px;height:74px;border-radius:3px;background:${'#2BC454'};transform-origin:50% 0;transform:scaleY(0)}
.mi-c3-filete{animation-name:mi-c3-filete}
.mi-c3 .mi-camada:nth-child(1){animation-name:mi-c3-camada1}
.mi-c3 .mi-camada:nth-child(2){animation-name:mi-c3-camada2}
.mi-c3 .mi-camada:nth-child(3){animation-name:mi-c3-camada3}
.mi-c3 .mi-superficie{animation-name:mi-c3-superficie}
@keyframes mi-c3-garrafa{0%,6%{transform:none}14%{transform:translate(70px,-110px) rotate(10deg)}22%{transform:translate(145.5px,-157px) rotate(115deg)}78%{transform:translate(145.5px,-157px) rotate(115deg)}88%{transform:translate(70px,-60px) rotate(-8deg)}96%,100%{transform:none}}
@keyframes mi-c3-cursor{0%{opacity:0;transform:none}5%{opacity:1;transform:none}14%{transform:translate(70px,-110px)}22%,78%{opacity:1;transform:translate(145.5px,-157px)}88%{transform:translate(70px,-60px)}96%{opacity:1;transform:none}100%{opacity:0;transform:none}}
@keyframes mi-c3-filete{0%,22%{transform:scaleY(0);opacity:1}27%{transform:scaleY(1)}76%{transform:scaleY(1);opacity:1}80%,100%{transform:scaleY(1);opacity:0}}
@keyframes mi-c3-camada1{0%,28%{transform:scaleY(0);opacity:1}36%{transform:scaleY(1)}90%{opacity:1}97%,100%{transform:scaleY(1);opacity:0}}
@keyframes mi-c3-camada2{0%,44%{transform:scaleY(0);opacity:1}52%{transform:scaleY(1)}90%{opacity:1}97%,100%{transform:scaleY(1);opacity:0}}
@keyframes mi-c3-camada3{0%,60%{transform:scaleY(0);opacity:1}68%{transform:scaleY(1)}90%{opacity:1}97%,100%{transform:scaleY(1);opacity:0}}
@keyframes mi-c3-superficie{0%,64%{opacity:0}70%{opacity:1}90%{opacity:1}97%,100%{opacity:0}}
/* cena 4: o olho mostra a receita, preparar enche o frasco */
.mi-c4-item{position:absolute;left:20px;top:46px;width:340px}
.mi-c4-linha{position:relative;height:13px}
.mi-c4-escondida,.mi-c4-receita{position:absolute;left:0;top:0}
.mi-c4-escondida{font-size:10.5px;font-weight:700;color:var(--texto-2);opacity:0;animation-name:mi-c4-some}
.mi-c4-receita{animation-name:mi-c4-aparece}
.mi-c4-olho{position:relative}
.mi-c4-fechado,.mi-c4-aberto{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
.mi-c4-fechado{opacity:0;animation-name:mi-c4-some}
.mi-c4-aberto{animation-name:mi-c4-aparece}
.mi-c4-preparar{display:flex;align-items:center;animation-name:mi-c4-preparar}
.mi-c4-frasco{position:absolute;left:150px;top:118px}
.mi-c4 .mi-camada,.mi-c4 .mi-superficie{animation-name:mi-c4-enche}
.mi-c4-cursor{left:180px;top:250px;animation-name:mi-c4-cursor;animation-timing-function:ease-in-out}
@keyframes mi-c4-some{0%,30%{opacity:1}32%,94%{opacity:0}97%,100%{opacity:1}}
@keyframes mi-c4-aparece{0%,30%{opacity:0}33%,94%{opacity:1}97%,100%{opacity:0}}
@keyframes mi-c4-preparar{0%,30%{opacity:0}34%{opacity:1}62%{transform:none;opacity:1}64%{transform:scale(.92)}67%{transform:none}94%{opacity:1}97%,100%{opacity:0}}
@keyframes mi-c4-enche{0%,66%{opacity:0;transform:scaleY(0)}76%{opacity:1;transform:scaleY(1)}92%{opacity:1}97%,100%{opacity:0}}
@keyframes mi-c4-cursor{0%{opacity:0;transform:none}6%{opacity:1;transform:none}24%{transform:translate(60px,-182px)}28%{transform:translate(60px,-182px) scale(.85)}31%{transform:translate(60px,-182px) scale(1)}52%{transform:translate(60px,-182px)}60%{transform:translate(124px,-182px)}64%{transform:translate(124px,-182px) scale(.85)}67%{transform:translate(124px,-182px) scale(1)}84%{opacity:1;transform:translate(150px,-40px)}92%,100%{opacity:0;transform:translate(150px,-40px)}}
/* cena 5: misturar, virar poção, ir para o catálogo */
.mi-c5-frasco{position:absolute;left:40px;top:34px;transform-origin:50% 90%;animation-name:mi-c5-frasco}
.mi-c5-botao{position:absolute;left:34px;top:240px;width:130px;height:30px;border-radius:9px;background:${TEAL};box-shadow:0 3px 0 ${TEAL_SOMBRA};color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:4px;animation-name:mi-c5-botao}
.mi-c5-botao svg{width:14px;height:14px}
.mi-c5-flash{position:absolute;left:-1.5px;top:27px;width:200px;height:200px;border-radius:50%;opacity:0;animation-name:mi-c5-flash;animation-timing-function:ease-out}
.mi-c5-carta{position:absolute;left:250px;top:56px;width:100px;height:150px;border-radius:12px;border:2px solid var(--btn-borda);background:var(--painel);display:flex;align-items:center;justify-content:center;animation-name:mi-c5-carta}
.mi-c5-interroga{font-size:40px;font-weight:700;color:var(--btn-borda);opacity:0;animation-name:mi-c5-interroga}
.mi-c5-pocao{position:absolute;left:55.5px;top:72px;transform:translate(201.5px,9px) scale(.72);animation-name:mi-c5-pocao;animation-timing-function:ease-in-out}
@keyframes mi-c5-botao{0%,3%{transform:none}5%{transform:translateY(2px);box-shadow:0 1px 0 ${TEAL_SOMBRA}}9%,100%{transform:none}}
@keyframes mi-c5-frasco{0%,6%{transform:none;opacity:1}9%{transform:rotate(-2deg)}12%{transform:rotate(2.5deg)}15%{transform:rotate(-3.5deg)}18%{transform:rotate(4deg)}21%{transform:rotate(-4deg)}24%{transform:rotate(2deg)}26%{transform:none;opacity:1}30%,94%{opacity:0;transform:none}100%{opacity:1;transform:none}}
@keyframes mi-c5-flash{0%,26%{opacity:0;transform:scale(.3)}32%{opacity:.95;transform:scale(1)}44%,100%{opacity:0;transform:scale(1.7)}}
@keyframes mi-c5-pocao{0%,30%{opacity:0;transform:scale(.5)}40%{opacity:1;transform:scale(1.08)}46%{transform:scale(1)}58%{transform:translate(0,0) scale(1)}74%{transform:translate(201.5px,9px) scale(.72)}92%{opacity:1;transform:translate(201.5px,9px) scale(.72)}97%,100%{opacity:0;transform:translate(201.5px,9px) scale(.72)}}
@keyframes mi-c5-carta{0%,72%{border-color:var(--btn-borda)}76%,92%{border-color:${TEAL}}97%,100%{border-color:var(--btn-borda)}}
@keyframes mi-c5-interroga{0%,70%{opacity:1}74%,95%{opacity:0}98%,100%{opacity:1}}
.mi-camada,.mi-frasco-corpo{transform-box:fill-box;transform-origin:50% 100%}
.mi-onda{transform-box:fill-box;transform-origin:50% 50%}
.mi-ondas{animation:mi-ondas 2.6s linear infinite}
.mi-liq-nivel{transform-box:view-box;transform-origin:45.5px 73px;transform:rotate(var(--liq,0deg))}
.mi-liq-agita{transform-box:view-box;transform-origin:45.5px 53px;transform:scaleY(calc(1 + var(--agita,0)))}
.mi-liq-frente{animation:mi-liq-dir 3.2s linear infinite}
.mi-liq-tras{animation:mi-liq-esq 4.6s linear infinite}
.mi-fantasma .mi-liq-frente{animation-duration:1.4s}
.mi-fantasma .mi-liq-tras{animation-duration:2s}
@keyframes mi-liq-dir{from{transform:translateX(0)}to{transform:translateX(91px)}}
@keyframes mi-liq-esq{from{transform:translateX(0)}to{transform:translateX(-91px)}}
@keyframes mi-ondas{from{transform:translateX(0)}to{transform:translateX(60px)}}

.mi-fundir{animation:mi-fade .3s ease-out}
.mi-trans{position:absolute;inset:0;z-index:6;cursor:pointer}
.mi-trans>div{position:absolute;left:0;top:0;pointer-events:none}
.mi-trans-pocao{transform-origin:0 0;width:210px;height:290px}
.mi-trans-pocao>div{position:absolute;inset:0}
.mi-trans-pocao>div>div{position:absolute;inset:0}
.mi-modal.chegando{animation:mi-fade .25s ease-out}
.mi-modal-pocao svg{display:block}
.mi-pocao-viva{position:relative;transform-origin:50% 100%;animation:mi-respirar 3.2s ease-in-out infinite alternate}
.mi-pocao-luz{position:absolute;inset:0;overflow:hidden;pointer-events:none;mask-size:contain;mask-position:center;mask-repeat:no-repeat;-webkit-mask-size:contain;-webkit-mask-position:center;-webkit-mask-repeat:no-repeat}
.mi-luz-faixa{position:absolute;top:-10%;bottom:-10%;left:0;width:34%;background:linear-gradient(100deg,transparent 0%,rgba(255,255,255,.42) 50%,transparent 100%);transform:translateX(-130%) skewX(-14deg);animation:mi-luz 5s ease-in-out .8s infinite}
.mi-bolha-arte{transform-box:fill-box;transform-origin:50% 50%;animation:mi-bolha-arte 3s ease-in-out infinite}
@keyframes mi-respirar{from{transform:scale(1)}to{transform:scale(1.02,1.012)}}
@keyframes mi-luz{0%{transform:translateX(-130%) skewX(-14deg)}22%,100%{transform:translateX(330%) skewX(-14deg)}}
@keyframes mi-bolha-arte{0%{transform:translate(0,0) scale(1);opacity:1}40%{transform:translate(var(--balanco),calc(var(--sobe) * .45)) scale(1)}78%{transform:translate(0,var(--sobe)) scale(1);opacity:1}86%{transform:translate(0,var(--sobe)) scale(.4);opacity:0}87%{transform:translate(0,0) scale(.2);opacity:0}100%{transform:translate(0,0) scale(1);opacity:1}}
.mi-agitar{animation:mi-agitar .45s ease-in-out 2;transform-origin:50% 90%}
.mi-bolha{animation:mi-subir 1s ease-in infinite}
@keyframes mi-fade{from{opacity:0}to{opacity:1}}
@keyframes mi-pop{from{opacity:0;transform:scale(.88)}to{opacity:1;transform:scale(1)}}
@keyframes mi-agitar{0%,100%{transform:rotate(0)}25%{transform:rotate(-4deg)}75%{transform:rotate(4deg)}}
@keyframes mi-subir{0%{transform:translateY(0);opacity:0}20%{opacity:.9}100%{transform:translateY(-150px);opacity:0}}
@media (prefers-reduced-motion:reduce){.mi-root *{animation:none!important;transition:none!important}}

.mi-p-ing{left:57px;width:345px}
.mi-p-frasco{left:438px;width:468px}
.mi-p-rec{left:942px;width:345px}
.mi-root button,.mi-garrafa{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.mi-garrafa{touch-action:none}
.mi-girar{display:none}
@media (orientation:landscape) and (max-height:500px) and (pointer:coarse){.mi-girar{position:absolute;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;background:var(--fundo);color:var(--texto);font-size:16px;font-weight:700;text-align:center}}

/* ---------- em pé (celular e tablet): palco de 430 × 880, receitas em cima, frasco no centro, ingredientes embaixo */
.mi-root.retrato .mi-stage{width:430px;height:880px}
.mi-root.retrato .mi-tema{left:12px;top:12px}
.mi-root.retrato .mi-som{left:96px;top:12px}
.mi-root.retrato .mi-abas{left:146px;top:10px;width:224px;height:44px;padding:4px;gap:4px;border-radius:13px}
.mi-root.retrato .mi-aba{font-size:13.5px;gap:6px;border-radius:9px}
.mi-root.retrato .mi-aba svg{width:18px;height:18px}
.mi-root.retrato .mi-topo-btn{right:12px;top:12px;width:40px;height:40px;padding:0;justify-content:center;font-size:0;gap:0}
.mi-root.retrato .mi-painel{left:14px;width:402px;border-width:2.5px;border-radius:16px}
.mi-root.retrato .mi-p-rec{top:68px;height:224px}
.mi-root.retrato .mi-p-frasco{top:304px;height:346px}
.mi-root.retrato .mi-p-ing{top:662px;height:206px}
/* em pé, receitas e ingredientes ficam com a borda cinza: o frasco do centro (borda cheia) é o destaque */
.mi-root.retrato :is(.mi-p-rec,.mi-p-ing){border-color:var(--contorno-2)}
.mi-root.retrato .mi-titulo{left:14px;top:12px;font-size:13px;gap:8px}
.mi-root.retrato .mi-titulo svg{width:18px;height:18px}
.mi-rec-grade{position:absolute;left:12px;right:12px;top:40px;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:62px;gap:8px}
.mi-rec-item{border:2px solid var(--card-borda);border-radius:10px;background:var(--superficie);color:var(--texto);font-family:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:3px 4px;transition:border-color .15s,background .15s}
.mi-rec-item.ativa{border-color:${TEAL};background:var(--selo-fundo)}
.mi-rec-item .mi-item-ico{width:24px;height:29px}
.mi-rec-nome{font-size:9.5px;font-weight:700;line-height:1.1;letter-spacing:-.2px;text-align:center}
.mi-rec-detalhe{position:absolute;left:14px;right:12px;top:178px;height:30px;display:flex;align-items:center;gap:10px}
.mi-rec-detalhe .mi-item-nome{flex:none;font-size:12px}
.mi-rec-detalhe .mi-receita{font-size:12px;gap:8px}
.mi-rec-detalhe .mi-preparar{margin-left:auto;height:30px;padding:0 14px}
.mi-rec-vazio{width:100%;font-size:11px;color:var(--texto-2);text-align:center}
@media (hover:hover){.mi-rec-item:not(.ativa):hover{border-color:var(--btn-borda-hover)}}
.mi-root.retrato .mi-centro-h{top:12px;font-size:18px}
.mi-root.retrato .mi-centro-sub{top:38px;left:14px;right:14px;font-size:11px}
.mi-root.retrato .mi-frasco{top:58px}
.mi-root.retrato .mi-esvaziar{right:10px;top:56px;height:28px}
.mi-root.retrato .mi-misturar{bottom:14px;width:230px;height:42px}
.mi-root.retrato .mi-dica{left:auto;right:14px;top:14px;font-size:10px}
.mi-root.retrato .mi-grade-ing{left:12px;right:12px;top:38px;grid-template-columns:repeat(4,1fr);grid-auto-rows:156px;gap:8px}
.mi-root.retrato .mi-ing{padding-top:8px;border-radius:12px}
.mi-root.retrato .mi-garrafa>svg{display:block;width:63px;height:82px}
.mi-root.retrato .mi-ing-nome{margin-top:3px;font-size:12.5px}
.mi-root.retrato .mi-ing-sub{display:none}
.mi-root.retrato .mi-qtd{top:5px;right:5px;min-width:24px;height:19px;padding:0 5px;font-size:11px}
.mi-root.retrato .mi-botoes{margin-top:7px;gap:5px}
.mi-root.retrato .mi-add,.mi-root.retrato .mi-botoes.com-rem .mi-add{width:42px;height:28px;padding:0;gap:0;font-size:0}
.mi-root.retrato .mi-rem{width:30px;height:28px}
.mi-root.retrato .mi-catalogo{left:14px;top:68px;grid-template-columns:repeat(2,196px);grid-auto-rows:192px;gap:10px}
.mi-root.retrato .mi-carta{padding-top:8px;border-width:2.5px}
.mi-root.retrato .mi-carta>svg{width:140px;height:137px}
.mi-root.retrato .mi-carta-nome{bottom:14px;font-size:14px}
.mi-root.retrato .mi-interroga{top:52px;font-size:38px}
.mi-root.retrato .mi-modal{width:404px;min-height:0;max-height:850px;overflow:auto;flex-direction:column;gap:14px;padding:22px 20px;border-radius:20px}
.mi-root.retrato .mi-modal-arte{width:auto}
.mi-root.retrato .mi-modal-pocao .mi-pocao-viva{width:116px!important;height:160px!important}
.mi-root.retrato .mi-modal-pocao svg{width:116px;height:160px}
.mi-root.retrato .mi-halo{padding:6px 18px}
/* com uma janela aberta, tema e som ficam embaixo do escurecido (em pé eles cairiam em cima da janela) */
.mi-root.retrato:has(.mi-modal-fundo) :is(.mi-tema,.mi-som){z-index:auto}
.mi-root.retrato .mi-halo>svg{width:auto;height:170px}
.mi-root.retrato .mi-modal-corpo{width:100%}
.mi-root.retrato .mi-modal h2{font-size:24px}
.mi-root.retrato .mi-modal p{margin-bottom:12px;font-size:13px;line-height:1.55}
.mi-root.retrato .mi-modal ol{font-size:12.5px}
.mi-root.retrato .mi-acoes{flex-wrap:wrap;gap:8px}
.mi-root.retrato .mi-btn{height:42px;padding:0 16px;font-size:14px}
.mi-root.retrato .mi-fechar{top:16px;right:16px;width:36px;height:36px}
.mi-root.retrato .mi-modal.pequeno{width:380px;padding:24px 22px}
.mi-root.retrato .mi-modal.mi-tut{min-height:620px;padding:22px 18px 18px;gap:16px}
.mi-root.retrato .mi-tut-topo{flex-direction:column-reverse;align-items:center;gap:14px}
.mi-root.retrato .mi-tut-cena{zoom:.93}
.mi-root.retrato .mi-tut-texto{width:100%;padding-top:0}
.mi-root.retrato .mi-tut-texto h2{padding-right:44px;font-size:21px}
.mi-root.retrato .mi-tut-lista{font-size:13px;line-height:1.6}
.mi-root.retrato .mi-tut-nav{gap:14px}
.mi-root.retrato .mi-tut-nav .mi-btn{width:120px}
.mi-root.retrato .mi-capa-titulo{top:70px;font-size:52px}
.mi-root.retrato .mi-capa-sub{top:142px;left:36px;right:36px;font-size:15px;line-height:1.45}
.mi-root.retrato .mi-capa-brilho{left:15px;top:178px;width:400px;height:400px}
.mi-root.retrato .mi-capa-frasco{left:125px;top:222px}
.mi-root.retrato .mi-capa-comecar{left:85px;top:560px;width:260px;height:56px}
.mi-root.retrato .mi-capa-rodape{bottom:22px;font-size:12px}
`;
