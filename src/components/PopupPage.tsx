import * as Tabs from '@radix-ui/react-tabs';
import { useEffect, useState } from 'react';
import { WIDE_WIDTH_PROPERTY, WIDTH, clampWideWidth } from '@/src/core/utils';
import { useResolvedTheme } from '@/src/hooks/useResolvedTheme';
import { useSidePanel } from '@/src/hooks/useSidePanel';
import { useSyncedState } from '@/src/hooks/useSyncedState';
import { useWidthDrag } from '@/src/hooks/useWidthDrag';
import { EnglishPage } from './EnglishPage';
import { HintMode, HintToast } from './HintToast';
import { MemosPage } from './MemoPage';
import { SettingDetailsPanel } from './SettingDetailsPanel';
import { CHIP_HOVER, CHIP_ICON } from './TaskHeader';
import { WidthGrip } from './WidthGrip';
import { Tab } from './Tab';
import { TasksPage } from './TasksPage';
import { PopupMode } from '../core/types';

// Radix unmounts the inactive panel, which is fine: no page owns storage.
const PANEL = 'flex-1 min-h-0 flex flex-col';

const HINT_MS = 8000;

export function PopupPage(): React.JSX.Element {
  const { state, dispatch } = useSyncedState();

  const openSidePanel = useSidePanel();

  // Resolves SYSTEM, follows the OS live, and owns both `data-theme` and
  // `color-scheme` on <html>.
  useResolvedTheme(state.settings.theme);

  // On <html>, not a wrapper: Radix portals menus to document.body.
  useEffect(() => {
    document.documentElement.dataset.width = state.settings.width;
    document.documentElement.style.setProperty(WIDE_WIDTH_PROPERTY, `${state.settings.wideWidth}px`);
  }, [state.settings.width, state.settings.wideWidth]);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);

  useEffect(() => {
    setHintOpen(false);
  }, [state.settings.mode]);

  useEffect(() => {
    if (!hintOpen) {
      return;
    }
    const timer = setTimeout(() => {
      setHintOpen(false);
    }, HINT_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [hintOpen]);

  const gripHandlers = useWidthDrag({
    width: state.settings.wideWidth,
    clamp: clampWideWidth,
    onCommit: (next: number) => {
      dispatch({ type: 'SET_WIDE_WIDTH', width: next });
    },
  });

  const isWide = state.settings.width === WIDTH.WIDE;

  // Grammar moved to the side panel, so a saved `english-grammar` mode from
  // before that has no tab to select here and would leave the popup blank.
  const activeMode: PopupMode = state.settings.mode === 'english-grammar' ? 'tasks' : state.settings.mode;
  const hintMode = activeMode === 'tasks' ? null : (activeMode satisfies HintMode);

  const isInvalidTab = (value: PopupMode): boolean => {
    const validTabs = ['tasks', 'memos', 'english'];
    return !validTabs.includes(value);
  };

  return (
    <>
      {isWide ? <WidthGrip side="left" handlers={gripHandlers('left')} /> : null}
      {isWide ? <WidthGrip side="right" handlers={gripHandlers('right')} /> : null}

      <Tabs.Root
        className="relative flex-1 min-h-0 flex flex-col"
        value={activeMode}
        onValueChange={(value: string) => {
          if (isInvalidTab(value as PopupMode)) {
            return;
          }
          dispatch({ type: 'SET_MODE', mode: value as PopupMode });
        }}
      >
        <div className="sticky top-0 z-10 flex items-center gap-[10px] px-[16px] pt-[12px] pb-[10px] bg-surface">
          <Tab />
          <button
            id="btn-side-panel"
            className={`${CHIP_ICON} ${CHIP_HOVER}`}
            type="button"
            title="Open English Grammar in the side panel"
            aria-label="Open English Grammar in the side panel"
            onClick={openSidePanel}
          >
            ✦
          </button>
          {hintMode ? (
            <button
              id="btn-hint"
              className={`${CHIP_ICON} ${CHIP_HOVER}`}
              type="button"
              title="How to use this tab"
              aria-label="How to use this tab"
              aria-expanded={hintOpen}
              aria-controls="hint-toast"
              onClick={() => {
                setHintOpen(!hintOpen);
              }}
            >
              ?
            </button>
          ) : null}
          <button
            id="btn-settings"
            className={`${CHIP_ICON} ${CHIP_HOVER}`}
            type="button"
            title="Settings"
            aria-label="Settings"
            aria-expanded={settingsOpen}
            aria-controls="settings-panel"
            onClick={() => {
              setSettingsOpen(!settingsOpen);
            }}
          >
            ⚙
          </button>
        </div>

        {hintOpen && hintMode ? (
          <HintToast
            mode={hintMode}
            onClose={() => {
              setHintOpen(false);
            }}
          />
        ) : null}

        {settingsOpen ? (
          <SettingDetailsPanel
            state={state}
            onPickTheme={(preference) => {
              dispatch({ type: 'SET_THEME', theme: preference });
            }}
            onToggleWidth={() => {
              dispatch({ type: 'SET_WIDTH' });
            }}
            onToggleReminder={() => {
              dispatch({ type: 'SET_REMINDER_ENABLED' });
            }}
            onPickReminderTime={(time) => {
              dispatch({ type: 'SET_REMINDER_TIME', time });
            }}
          />
        ) : null}
        {activeMode === 'tasks' ? (
          <Tabs.Content className={PANEL} value="tasks">
            <TasksPage state={state} dispatch={dispatch} />
          </Tabs.Content>
        ) : null}
        {activeMode === 'memos' ? (
          <Tabs.Content className={PANEL} value="memos">
            <MemosPage state={state} dispatch={dispatch} />
          </Tabs.Content>
        ) : null}
        {activeMode === 'english' ? (
          <Tabs.Content className={PANEL} value="english">
            <EnglishPage state={state} dispatch={dispatch} />
          </Tabs.Content>
        ) : null}
      </Tabs.Root>
    </>
  );
}
