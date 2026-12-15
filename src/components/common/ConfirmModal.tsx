import { LucideIcon, AlertTriangle } from 'lucide-react';
import { FormModal } from './FormModal';

interface ConfirmModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  icon?: LucideIcon;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  isLoading?: boolean;
  isDestructive?: boolean;
}

export const ConfirmModal = ({
  open,
  onOpenChange,
  title,
  description,
  icon: Icon = AlertTriangle,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  isLoading = false,
  isDestructive = true,
}: ConfirmModalProps) => {
  return (
    <FormModal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      onSubmit={onConfirm}
      submitLabel={confirmLabel}
      cancelLabel={cancelLabel}
      isLoading={isLoading}
      isDestructive={isDestructive}
      size="sm"
    >
      <div className="flex flex-col items-center text-center">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${
          isDestructive ? 'bg-destructive/10' : 'bg-primary/10'
        }`}>
          <Icon className={`w-6 h-6 ${isDestructive ? 'text-destructive' : 'text-primary'}`} />
        </div>
        <p className="text-muted-foreground">{description}</p>
      </div>
    </FormModal>
  );
};
