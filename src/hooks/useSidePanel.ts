import { useEffect, useRef } from 'react';

// `chrome.sidePanel.open()` is gesture-gated, and an `await` before it spends
// the gesture: resolving the window id inside the click handler fails with
// "may only be called in response to a user gesture". So the id is resolved on
// mount and the click handler stays synchronous.
export function useSidePanel(): () => void {
  const windowIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.windows) {
      return;
    }
    chrome.windows.getCurrent().then(
      (window) => {
        if (window.id === undefined) {
          return;
        }
        windowIdRef.current = window.id;
      },
      () => {
        // Rejects only where there is no window to attach a panel to, which is
        // also where opening one would be meaningless.
      },
    );
  }, []);

  const openSidePanel = (): void => {
    const windowId = windowIdRef.current;
    if (windowId === null) {
      return;
    }

    // Absent rather than throwing when the `sidePanel` permission was not
    // granted at load time -- which is what a manifest change looks like until
    // the extension is reloaded in chrome://extensions, HMR included.
    if (!chrome.sidePanel) {
      throw new Error('chrome.sidePanel is unavailable: reload the extension so the sidePanel permission is granted.');
    }

    chrome.sidePanel.open({ windowId });
  };

  return openSidePanel;
}
