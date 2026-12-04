import * as Popover from '@radix-ui/react-popover';
import { useId, useState } from 'react';
import { AIProviderType } from '@/src/features/grammar/main';
import { KeyStatus, ProviderOption } from './types';

type KeyPanelProps = {
  provider: ProviderOption;
  keyStatus: KeyStatus;
  onSaved: () => void;
  onSaveKey: (key: string) => Promise<void>;
  onRemoveKey: () => void;
};

// Mounted only while the popover is open, so every close discards the draft.
const KeyPanel = ({ provider, keyStatus, onSaved, onSaveKey, onRemoveKey }: KeyPanelProps) => {
  const [isReplacing, setIsReplacing] = useState(false);
  const [draft, setDraft] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const isEntry = !keyStatus.hasKey || isReplacing;
  const trimmed = draft.trim();

  const save = async (): Promise<void> => {
    if (trimmed === '' || isSaving) {
      return;
    }
    setIsSaving(true);
    setError('');
    try {
      await onSaveKey(trimmed);
      setIsSaving(false);
      onSaved();
    } catch (caught) {
      setIsSaving(false);
      setDraft('');
      setError(caught instanceof Error ? caught.message : 'This key could not be saved.');
    }
  };

  return (
    <>
      <div className="gai-pop-head">
        <span className="gai-pop-title">{provider.name} API key</span>
        <a className="gai-link" href={provider.keyUrl} target="_blank" rel="noreferrer">
          Get a key ↗
        </a>
      </div>

      {isEntry ? (
        <>
          <div className="gai-key-field">
            <input
              className="gai-key-input"
              type={isVisible ? 'text' : 'password'}
              aria-label={`${provider.name} API key`}
              aria-invalid={error !== ''}
              placeholder={provider.keyPlaceholder}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              autoFocus
              readOnly={isSaving}
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  void save();
                }
              }}
            />
            <button
              className="gai-key-toggle"
              type="button"
              aria-pressed={isVisible}
              onClick={() => {
                setIsVisible(!isVisible);
              }}
            >
              {isVisible ? 'Hide' : 'Show'}
            </button>
          </div>

          {error !== '' ? (
            <p className="gai-key-error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="gai-pop-actions">
            {keyStatus.hasKey ? (
              <button
                className="gai-btn"
                type="button"
                disabled={isSaving}
                onClick={() => {
                  setIsReplacing(false);
                  setDraft('');
                  setError('');
                }}
              >
                Cancel
              </button>
            ) : null}
            <button
              id="btn-grammar-save-key"
              className="gai-btn gai-btn-primary"
              type="button"
              disabled={trimmed === '' || isSaving}
              onClick={() => {
                void save();
              }}
            >
              {isSaving ? (
                <>
                  <span className="gai-spinner gai-spinner-sm" aria-hidden="true" />
                  Checking…
                </>
              ) : (
                'Save key'
              )}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="gai-saved-row">
            <span className="gai-dot" aria-hidden="true" />
            Saved key <span className="gai-key-mask">••••{keyStatus.last4}</span>
          </div>
          <div className="gai-pop-actions">
            <button
              id="btn-grammar-replace-key"
              className="gai-btn"
              type="button"
              onClick={() => {
                setIsReplacing(true);
              }}
            >
              Replace
            </button>
            <button id="btn-grammar-remove-key" className="gai-btn gai-btn-danger" type="button" onClick={onRemoveKey}>
              Remove
            </button>
          </div>
        </>
      )}

      <p className="gai-pop-foot">Stored only in this browser. Sent only to {provider.name}.</p>
    </>
  );
};

type GrammarToolbarProps = {
  providers: ProviderOption[];
  provider: ProviderOption;
  keyStatus: KeyStatus;
  isOnDeviceReady: boolean;
  isKeyOpen: boolean;
  onKeyOpenChange: (isOpen: boolean) => void;
  onProviderChange: (provider: AIProviderType) => void;
  onSaveKey: (key: string) => Promise<void>;
  onRemoveKey: () => void;
};

export const GrammarToolbar = ({
  providers,
  provider,
  keyStatus,
  isOnDeviceReady,
  isKeyOpen,
  onKeyOpenChange,
  onProviderChange,
  onSaveKey,
  onRemoveKey,
}: GrammarToolbarProps) => {
  const selectId = useId();

  return (
    <div className="gai-toolbar">
      <div className="gai-provider">
        <label htmlFor={selectId} className="gai-sr-only">
          Provider
        </label>
        <select
          id={selectId}
          className="gai-select"
          value={provider.id}
          onChange={(event) => {
            const next = providers.find((item) => {
              return item.id === event.target.value;
            });
            if (next && next.isEnabled) {
              onProviderChange(next.id);
            }
          }}
        >
          {providers.map((item) => {
            return (
              <option key={item.id} value={item.id} disabled={!item.isEnabled}>
                {item.isEnabled ? item.name : `${item.name} (soon)`}
              </option>
            );
          })}
        </select>
      </div>

      {provider.requiresKey ? (
        // No Portal: the content stays inside .gai, so its scoped tokens reach it.
        <Popover.Root open={isKeyOpen} onOpenChange={onKeyOpenChange}>
          <Popover.Trigger asChild>
            <button id="btn-grammar-key" className="gai-key-chip" type="button" data-status={keyStatus.hasKey ? 'ok' : 'missing'}>
              <span className="gai-dot" aria-hidden="true" />
              {keyStatus.hasKey ? (
                <>
                  Key <span className="gai-key-mask">••{keyStatus.last4}</span>
                </>
              ) : (
                'Add API key'
              )}
            </button>
          </Popover.Trigger>
          <Popover.Content className="gai-pop" align="end" sideOffset={6} collisionPadding={12}>
            <KeyPanel
              provider={provider}
              keyStatus={keyStatus}
              onSaved={() => {
                onKeyOpenChange(false);
              }}
              onSaveKey={onSaveKey}
              onRemoveKey={onRemoveKey}
            />
          </Popover.Content>
        </Popover.Root>
      ) : (
        <span
          className="gai-key-chip gai-key-chip-static"
          data-status={isOnDeviceReady ? 'ok' : 'missing'}
          title={isOnDeviceReady ? 'Runs on this device, no key needed' : 'This browser has no built-in AI model available'}
        >
          <span className="gai-dot" aria-hidden="true" />
          {isOnDeviceReady ? 'On-device' : 'On-device unavailable'}
        </span>
      )}
    </div>
  );
};
