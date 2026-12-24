import { CircleCheck } from 'lucide-react'

type ActivityHeadingProps = {
  number: string
  label: string
  primaryMetric?: string
  secondaryMetric?: string
}

export function ActivityHeading({
  number,
  label,
  primaryMetric,
  secondaryMetric,
}: ActivityHeadingProps) {
  return (
    <div className="activity-heading">
      <div>
        <span className="activity-number">{number}</span>
        <span className="activity-label">{label}</span>
      </div>
      {(primaryMetric || secondaryMetric) && (
        <div className="score-group">
          {primaryMetric && (
            <span>
              <CircleCheck size={16} />
              {primaryMetric}
            </span>
          )}
          {secondaryMetric && <span>{secondaryMetric}</span>}
        </div>
      )}
    </div>
  )
}
