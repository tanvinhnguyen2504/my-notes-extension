type OutputActionsProps = {
  copied: boolean;
  onCopy(): void;
  onRetry(): void;
  onUseAsInput(): void;
};

export function OutputActions({ copied, onCopy, onRetry, onUseAsInput }: OutputActionsProps) {
  return (
    <div className="gai-actions">
      <button id="btn-grammar-copy" className="gai-btn gai-btn-primary" type="button" onClick={onCopy}>
        {copied ? '✓ Copied' : 'Copy'}
      </button>
      <button id="btn-grammar-retry" className="gai-btn" type="button" onClick={onRetry}>
        Try another
      </button>
      <button id="btn-grammar-use" className="gai-btn" type="button" onClick={onUseAsInput}>
        Use as input
      </button>
    </div>
  );
}
