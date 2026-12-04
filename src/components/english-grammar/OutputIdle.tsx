type OutputIdleProps = {
  needsKey: boolean;
  providerName: string;
  onAddKey(): void;
};

export function OutputIdle({ needsKey, providerName, onAddKey }: OutputIdleProps) {
  if (needsKey) {
    return (
      <div className="gai-empty">
        <span className="gai-empty-icon" aria-hidden="true">
          🔑
        </span>
        <p>Connect {providerName} with your own API key. It stays on this device.</p>
        <button id="btn-grammar-add-key" className="gai-btn gai-btn-primary" type="button" onClick={onAddKey}>
          Add API key
        </button>
      </div>
    );
  }

  return (
    <div className="gai-empty">
      <span className="gai-empty-icon" aria-hidden="true">
        ✦
      </span>
      <p>Your polished text appears here, with every change highlighted.</p>
    </div>
  );
}
