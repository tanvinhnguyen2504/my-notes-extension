export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  title?: string;
};

type SegmentedProps<T extends string> = {
  label: string;
  options: SegmentedOption<T>[];
  value: T;
  className?: string;
  onChange: (value: T) => void;
};

export const Segmented = <T extends string>({ label, options, value, className, onChange }: SegmentedProps<T>) => {
  return (
    <div className={className ? `gai-seg ${className}` : 'gai-seg'} role="radiogroup" aria-label={label}>
      {options.map((option) => {
        return (
          <button
            key={option.value}
            className="gai-seg-btn"
            type="button"
            role="radio"
            aria-checked={option.value === value}
            title={option.title}
            onClick={() => {
              onChange(option.value);
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
};
