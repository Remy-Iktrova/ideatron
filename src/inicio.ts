import { lerIdioma } from './armazenamento';

// Traduz o carregamento antes de baixar o React e as ilustrações.
const idioma = lerIdioma();
document.documentElement.lang = idioma;
if (idioma === 'en-US') {
  document.querySelector('.inicio span')!.textContent = 'Getting the lab ready…';
  document.querySelector('.inicio a')!.textContent = 'Try again';
}
void import('./main');
