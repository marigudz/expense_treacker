import { Progress } from '@/components/ui/progress';

export default function ProgressBar({ percent, tone }) {
  const safePercent = Math.max(0, percent ?? 0);
  const visiblePercent = Math.min(100, safePercent);

  return (
    <Progress
      className={`progress progress--${tone}`}
      value={visiblePercent}
      aria-valuetext={`${safePercent} % от лимита`}
      indicatorClassName="progress__fill"
      indicatorStyle={{ width: `${visiblePercent}%`, transform: 'none' }}
    >
      <span className="progress__target" aria-hidden="true" />
    </Progress>
  );
}
