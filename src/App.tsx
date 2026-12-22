import { useLayoutEffect, useState } from 'react';
import { gravarIdioma, lerIdioma } from './armazenamento';
import { ContextoIdioma } from './i18n/idioma';
import Ideatron from './Ideatron';

export default function App() {
  const [idioma, setIdioma] = useState(lerIdioma);
  useLayoutEffect(() => {
    document.documentElement.lang = idioma;
    document.querySelector('meta[name="description"]')?.setAttribute('content', idioma === 'en-US'
      ? 'Ideatron is a mini-game about Design Thinking. Mix ingredients and discover ideation methods.'
      : 'Ideatron: um minijogo sobre a etapa de ideação do Design Thinking. Misture ingredientes e descubra os métodos de ideação.');
  }, [idioma]);
  return (
    <ContextoIdioma.Provider value={idioma}>
      <Ideatron mudarIdioma={novo => {
        gravarIdioma(novo);
        setIdioma(novo);
      }} />
    </ContextoIdioma.Provider>
  );
}
