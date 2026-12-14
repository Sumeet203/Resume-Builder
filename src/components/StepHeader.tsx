interface Props {
  step: number;
  totalSteps?: number;
}

export default function StepHeader({ step, totalSteps = 5 }: Props) {
  const percentage = (step / totalSteps) * 100;

  return (
    <div className="mb-6">
      <div className="flex justify-between mb-2 font-label text-xs font-medium text-on-surface-variant">
        <span>
          Step {step} of {totalSteps}
        </span>
        <span className="font-mono text-secondary tabular-nums">
          {Math.round(percentage)}%
        </span>
      </div>

      <div className="h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
