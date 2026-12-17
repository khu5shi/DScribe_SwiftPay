import { CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import { PAYMENT_STATUSES } from '../../constants/payment';
import { Badge } from '../common/Badge';

const STATUS_META = {
  [PAYMENT_STATUSES.SUCCESS]: {
    label: 'Success',
    variant: 'success',
    Icon: CheckCircle2,
  },
  [PAYMENT_STATUSES.FAILED]: {
    label: 'Failed',
    variant: 'danger',
    Icon: XCircle,
  },
  [PAYMENT_STATUSES.TIMEOUT]: {
    label: 'Timed out',
    variant: 'warning',
    Icon: Clock,
  },
  [PAYMENT_STATUSES.PROCESSING]: {
    label: 'Processing',
    variant: 'primary',
    Icon: Loader2,
  },
  [PAYMENT_STATUSES.IDLE]: {
    label: 'Pending',
    variant: 'neutral',
    Icon: Clock,
  },
};

/**
 * Status badge pairing semantic color with an icon and text label.
 * @param {{ status: import('../../types/payment').PaymentStatus }} props
 */
export function StatusBadge({ status }) {
  const meta = STATUS_META[status] ?? STATUS_META[PAYMENT_STATUSES.IDLE];
  const { Icon, label, variant } = meta;

  return (
    <Badge variant={variant}>
      <Icon
        className={`h-3.5 w-3.5 ${status === PAYMENT_STATUSES.PROCESSING ? 'animate-spin' : ''}`}
        aria-hidden="true"
      />
      <span>{label}</span>
    </Badge>
  );
}
