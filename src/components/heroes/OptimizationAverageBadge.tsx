import { Info } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'

interface OptimizationAverageBadgeProps {
  label: string
  description: string
}

export function OptimizationAverageBadge({ label, description }: OptimizationAverageBadgeProps) {
  return (
    <Badge variant="cyan" title={description} className="cursor-help">
      {label}
      <Info size={11} aria-hidden="true" className="opacity-70" />
    </Badge>
  )
}
