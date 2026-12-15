import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { ConfirmModal } from '@/components/common';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface LogoutModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const LogoutModal = ({ open, onOpenChange }: LogoutModalProps) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  async function handleLogout() {
    await logout();
    toast({
      title: 'Logged out',
      description: 'You have been successfully logged out.',
    });
    navigate('/login');
    onOpenChange(false);
  }

  return (
    <ConfirmModal
      open={open}
      onOpenChange={onOpenChange}
      title="Confirm Logout"
      description="Are you sure you want to log out? You will need to sign in again to access your account."
      confirmLabel="Log Out"
      onConfirm={handleLogout}
      icon={LogOut}
      isDestructive={true}
    />
  );
};
