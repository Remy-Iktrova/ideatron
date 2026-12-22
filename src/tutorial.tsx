/*
 * Tutorial paginado e as cenas animadas de cada página.
 */
import { ContextoIdioma, useTextos } from './i18n/idioma';
import { useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ING, INGREDIENTES, METODO } from './dados';
import type { Ing, MetodoId } from './dados';
import { FrascoIngrediente, FrascoPrincipal } from './frascos';
import { IconeBrilho, IconeCursor, IconeFechar, IconeIng, IconeOlho } from './icones';
import { Pocao } from './pocoes';
import { tocar } from './som';

/* ---------------------------------------------------------------- tutorial */
/*
 * Pop-up paginado (como as telas de personagem das referências): à esquerda
 * uma cena em loop feita com as peças do próprio jogo, com uma barra de
 * progresso embaixo; à direita o título e o texto; embaixo anterior/próximo.
 * As cenas são só CSS: com movimento reduzido ficam paradas numa imagem que
 * já explica o passo (o estado "final" de cada cena é o estilo padrão).
 */

type PaginaTutorial = { titulo: string; dur: number; cena: ReactNode; texto: ReactNode };

function CenaPocoes() {
  const t = useTextos();
  return (
    <div className="mi-c1">
      <div className="mi-c1-linha">
        {(['crazy8', 'mapas', 'scamper', 'fiction'] as MetodoId[]).map((id, k) => (
          <div className="mi-c1-item" key={id}>
            <div className="mi-c1-sil">
              <Pocao id={id} w={76} h={106} />
            </div>
            <div className="mi-c1-cor" style={{ animationDelay: `${k * 0.45}s` }}>
              <Pocao id={id} w={76} h={106} />
            </div>
          </div>
        ))}
      </div>
      <div className="mi-c-legenda">{t.legenda}</div>
    </div>
  );
}

function CenaIngredientes() {
  const t = useTextos();
  return (
    <div className="mi-c2">
      {INGREDIENTES.map((ing, k) => (
        <div className="mi-c2-item" key={ing.id}>
          <div className="mi-c2-garrafa" style={{ animationDelay: `${k * 0.9}s` }}>
            <FrascoIngrediente ing={ing} marola={k * 0.85} />
          </div>
          <div className="mi-c2-nome" style={{ color: ing.cor }}>
            {t.ingredientes[ing.id].nome}
          </div>
          <div className="mi-c2-doses">
            {[0, 1, 2].map((j) => (
              <span key={j} style={{ background: ing.cor, animationDelay: `${k * 0.9 + 0.25 + j * 0.22}s` }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function CenaDespejo() {
  const doses = [0, 1, 2].map((id) => ({ id, ing: 'quantidade' as Ing }));
  return (
    <div className="mi-c3">
      <div className="mi-c3-frasco">
        <FrascoPrincipal doses={doses} altura={200} />
      </div>
      <span className="mi-c3-filete" />
      <div className="mi-c3-garrafa">
        <FrascoIngrediente ing={ING.quantidade} />
      </div>
      <span className="mi-c-cursor mi-c3-cursor">
        <IconeCursor />
      </span>
    </div>
  );
}

function CenaReceitas() {
  const t = useTextos();
  const m = METODO.crazy8;
  const doses = m.receita.flatMap(([i, n], a) => Array.from({ length: n }, (_, b) => ({ id: a * 10 + b, ing: i })));
  return (
    <div className="mi-c4">
      <div className="mi-item mi-c4-item">
        <span className="mi-item-ico oculto">
          <Pocao id={m.id} w={30} h={36} />
        </span>
        <div className="mi-item-txt">
          <span className="mi-item-nome">{m.nome}</span>
          <span className="mi-c4-linha">
            <span className="mi-c4-escondida">{t.oculta}</span>
            <span className="mi-receita mi-c4-receita">
              {m.receita.map(([i, n]) => (
                <span key={i}>
                  <IconeIng ing={i} c={ING[i].cor} s={12} />
                  {n}
                </span>
              ))}
            </span>
          </span>
        </div>
        <span className="mi-olho mi-c4-olho">
          <span className="mi-c4-fechado">
            <IconeOlho fechado />
          </span>
          <span className="mi-c4-aberto">
            <IconeOlho fechado={false} />
          </span>
        </span>
        <span className="mi-preparar mi-c4-preparar">{t.preparar}</span>
      </div>
      <div className="mi-c4-frasco">
        <FrascoPrincipal doses={doses} altura={128} />
      </div>
      <span className="mi-c-cursor mi-c4-cursor">
        <IconeCursor />
      </span>
    </div>
  );
}

function CenaMistura() {
  const t = useTextos();
  const m = METODO.crazy8;
  const doses = Array.from({ length: 7 }, (_, id) => ({ id, ing: 'rapidez' as Ing }));
  return (
    <div className="mi-c5">
      <div className="mi-c5-frasco">
        <FrascoPrincipal doses={doses} cor={m.cor} altura={190} />
      </div>
      <span className="mi-c5-botao">
        <IconeBrilho /> {t.misturar} {t.pocao}
      </span>
      <span className="mi-c5-flash" style={{ background: `radial-gradient(closest-side, #fff 0%, #fff 35%, ${m.cor}88 62%, transparent 100%)` }} />
      <div className="mi-c5-carta">
        <span className="mi-c5-interroga">?</span>
      </div>
      <div className="mi-c5-pocao">
        <Pocao id={m.id} w={86} h={118} />
      </div>
    </div>
  );
}

function paginasTutorial(en: boolean): PaginaTutorial[] {
  return [
    {
      titulo: en ? 'welcome to Ideatron' : 'bem-vindo ao Ideatron',
      dur: 4.8,
      cena: <CenaPocoes />,
      texto: en ? (
        <p>In the ideation stage of Design Thinking, you come up with lots of ideas before choosing one. Each potion represents an <b>ideation method</b>. Mix the right ingredients to learn how it works and collect all eight.</p>
      ) : (
        <p>
          Na etapa de ideação do Design Thinking, a meta é gerar muitas ideias antes de escolher uma. Aqui, cada poção é um <b>método de ideação</b>.
          Acerte a receita para descobrir como cada método funciona e colecione os 8 no catálogo.
        </p>
      ),
    },
    {
      titulo: en ? 'the ingredients' : 'os ingredientes',
      dur: 4.6,
      cena: <CenaIngredientes />,
      texto: en ? (
        <>
          <p>Each ingredient represents a quality of the method.</p>
          <ul className="mi-tut-lista">
            <li><b style={{ color: ING.rapidez.cor }}>Speed</b> is how fast it is.</li>
            <li><b style={{ color: ING.qualidade.cor }}>Quality</b> is how deeply you explore ideas.</li>
            <li><b style={{ color: ING.quantidade.cor }}>Quantity</b> is how many ideas you generate.</li>
            <li><b style={{ color: ING.interacao.cor }}>Interaction</b> is how much people collaborate.</li>
          </ul>
          <p>Each recipe calls for one to three doses of each ingredient.</p>
        </>
      ) : (
        <>
          <p>Cada ingrediente é uma característica do método:</p>
          <ul className="mi-tut-lista">
            <li>
              <b style={{ color: ING.rapidez.cor }}>rapidez</b>: quanto tempo ele leva
            </li>
            <li>
              <b style={{ color: ING.qualidade.cor }}>qualidade</b>: o quanto ele aprofunda as ideias
            </li>
            <li>
              <b style={{ color: ING.quantidade.cor }}>quantidade</b>: quantas ideias ele gera
            </li>
            <li>
              <b style={{ color: ING.interacao.cor }}>interação</b>: o quanto as pessoas trocam entre si
            </li>
          </ul>
          <p>Cada receita usa de 1 a 3 doses de cada ingrediente.</p>
        </>
      ),
    },
    {
      titulo: en ? 'build your mix' : 'monte a mistura',
      dur: 5,
      cena: <CenaDespejo />,
      texto: en ? (
        <p>Tap <b>+ add</b> or drag a bottle to the flask. Hold the bottle over the flask to keep pouring. Tap <b>−</b> to remove the last dose of that ingredient. The flask holds 12 doses.</p>
      ) : (
        <p>
          Clique em <b>+ adicionar</b> ou arraste a garrafinha até o frasco. Se você segurar a garrafinha em cima do frasco, ela continua despejando,
          dose após dose. O botão <b>−</b> tira a última dose daquele ingrediente, e o frasco cabe 12 doses.
        </p>
      ),
    },
    {
      titulo: en ? 'the recipes' : 'as receitas',
      dur: 5.2,
      cena: <CenaReceitas />,
      texto: en ? (
        <p>Recipes start out hidden. Tap the <b>eye</b> to see the ingredients for a method. Choose <b>prepare</b> to fill the flask automatically. Potions you haven’t discovered yet appear dimmed.</p>
      ) : (
        <p>
          A lista de receitas começa escondida. Clique no <b>olho</b> para ver do que cada método precisa, ou em <b>preparar</b> para o frasco se encher
          sozinho com a receita. O ícone de um método que você ainda não descobriu fica apagado na lista.
        </p>
      ),
    },
    {
      titulo: en ? 'mix and collect' : 'misture e colecione',
      dur: 5,
      cena: <CenaMistura />,
      texto: en ? (
        <>
          <p>Tap <b>mix potion!</b> If the recipe matches, your mix becomes a potion in your collection. You’ll see how the method works and how to try it with your group. If it doesn’t match, adjust the doses and try again.</p>
          <p className="mi-tut-dica">Tip: try filling the flask with just one ingredient.</p>
        </>
      ) : (
        <>
          <p>
            Com a mistura pronta, clique em <b>misturar poção!</b> Se a receita bater, a mistura vira a poção do método e vai para o catálogo, com a
            explicação e o passo a passo para usar com seu grupo. Se não bater, o frasco avisa e você pode ajustar as doses.
          </p>
          <p className="mi-tut-dica">Curiosidade: tente encher o frasco inteiro com um ingrediente só.</p>
        </>
      ),
    },
  ];
}

export function JanelaTutorial({ fechar }: { fechar: () => void }) {
  const en = useContext(ContextoIdioma) === 'en-US';
  const t = useTextos();
  const paginas = useMemo(() => paginasTutorial(en), [en]);
  const [pag, setPag] = useState(0);
  const total = paginas.length;
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setPag((p) => (p < total - 1 ? (tocar('pagina'), p + 1) : p));
      if (e.key === 'ArrowLeft') setPag((p) => (p > 0 ? (tocar('pagina'), p - 1) : p));
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [total]);
  const p = paginas[pag];
  const ultima = pag === total - 1;
  return (
    <div className="mi-modal mi-tut" role="dialog" aria-modal="true" aria-label={t.ajuda} onClick={(e) => e.stopPropagation()}>
      <button className="mi-fechar" onClick={fechar} aria-label={t.fecharAjuda}>
        <IconeFechar />
      </button>
      <div className="mi-tut-topo" key={pag}>
        <div className="mi-tut-cena" key={`cena-${pag}`} style={{ '--dur': `${p.dur}s` } as React.CSSProperties} aria-hidden>
          {p.cena}
          <span className="mi-tut-progresso" />
        </div>
        <div className="mi-tut-texto" key={`texto-${pag}`}>
          <h2>{p.titulo}</h2>
          <div className="mi-tut-linha" />
          {p.texto}
        </div>
      </div>
      <div className="mi-tut-nav">
        <button
          className="mi-btn"
          disabled={pag === 0}
          onClick={() => {
            tocar('pagina');
            setPag(pag - 1);
          }}
        >
          {t.anterior}
        </button>
        <span className="mi-tut-pag" aria-live="polite">
          {pag + 1}/{total}
        </span>
        {ultima ? (
          <button className="mi-btn primario" onClick={fechar} autoFocus>
            {t.comecar}!
          </button>
        ) : (
          <button
            className="mi-btn primario"
            onClick={() => {
              tocar('pagina');
              setPag(pag + 1);
            }}
            autoFocus
          >
            {t.proximo}
          </button>
        )}
      </div>
    </div>
  );
}
