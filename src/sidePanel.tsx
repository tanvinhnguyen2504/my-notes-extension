import { createRoot } from 'react-dom/client';
import './styles.css';
import { EnglishGrammarPanel } from './components/english-grammar/EnglishGrammarPanel';

const host = document.getElementById('root');
if (!host) {
  throw new Error('missing element #root');
}

createRoot(host).render(<EnglishGrammarPanel />);
