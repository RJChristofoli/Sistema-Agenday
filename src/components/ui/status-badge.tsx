import { cn } from '@/lib/utils';

type StatusType = 
  | 'scheduled' 
  | 'confirmed' 
  | 'completed' 
  | 'cancelled' 
  | 'no-show'
  | 'pending'
  | 'paid'
  | 'partial'
  | 'active'
  | 'inactive';

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

const statusConfig: Record<StatusType, { label: string; className: string }> = {
  scheduled: { label: 'Agendado', className: 'bg-info/10 text-info' },
  confirmed: { label: 'Confirmado', className: 'bg-success/10 text-success' },
  completed: { label: 'Concluído', className: 'bg-muted text-muted-foreground' },
  cancelled: { label: 'Cancelado', className: 'bg-destructive/10 text-destructive' },
  'no-show': { label: 'Faltou', className: 'bg-warning/10 text-warning' },
  pending: { label: 'Pendente', className: 'bg-warning/10 text-warning' },
  paid: { label: 'Pago', className: 'bg-success/10 text-success' },
  partial: { label: 'Parcial', className: 'bg-info/10 text-info' },
  active: { label: 'Ativo', className: 'bg-success/10 text-success' },
  inactive: { label: 'Inativo', className: 'bg-muted text-muted-foreground' },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <span className={cn("badge-status", config.className, className)}>
      {config.label}
    </span>
  );
}
