import { useSyncedState } from '@/src/hooks/useSyncedState';
import { useResolvedTheme } from '@/src/hooks/useResolvedTheme';
import { EnglishGrammar } from './EnglishGrammar';

// The side panel's shell. It owns storage the same way PopupPage does, because
// Chrome keeps this page alive across tab switches while the popup is destroyed
// on every focus loss -- so neither page can be the other's source of truth.
export function EnglishGrammarPanel(): React.JSX.Element {
  const { state, dispatch } = useSyncedState();

  useResolvedTheme(state.settings.theme);

  return <EnglishGrammar state={state} dispatch={dispatch} />;
}
