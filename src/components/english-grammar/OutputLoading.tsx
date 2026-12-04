export const LOADING_STEPS = ['Reading your text…', 'Checking grammar…', 'Polishing wording…', 'Almost done…'];
const SKELETON_WIDTHS = ['92%', '78%', '85%', '54%'];

type OutputLoadingProps = {
  loadingStep: number;
};

export function OutputLoading({ loadingStep }: OutputLoadingProps) {
  return (
    <div className="gai-loading">
      <div className="gai-dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p key={loadingStep} className="gai-caption">
        {LOADING_STEPS[loadingStep]}
      </p>
      <div className="gai-skeleton" aria-hidden="true">
        {SKELETON_WIDTHS.map((width) => {
          return <span key={width} style={{ width }} />;
        })}
      </div>
    </div>
  );
}
