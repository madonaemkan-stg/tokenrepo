import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, AlertCircle, Clock, ShieldAlert, ArrowRightLeft, LogOut } from 'lucide-react';

interface StatusBadgeProps {
  status: string;
  type?: 'user' | 'tenant' | 'event';
  className?: string;
}

export function StatusBadge({ status, type = 'user', className }: StatusBadgeProps) {
  const normalizedStatus = status.toLowerCase();

  if (type === 'event') {
    switch (normalizedStatus) {
      case 'login_succeeded':
        return (
          <Badge className={`bg-emerald-500/10 text-emerald-500 border-emerald-500/20 ${className}`}>
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Login OK
          </Badge>
        );
      case 'refresh_succeeded':
        return (
          <Badge className={`bg-blue-500/10 text-blue-400 border-blue-500/20 ${className}`}>
            <ArrowRightLeft className="w-3 h-3 mr-1" />
            Refresh OK
          </Badge>
        );
      case 'login_failed':
      case 'refresh_failed':
        return (
          <Badge className={`bg-amber-500/10 text-amber-500 border-amber-500/20 ${className}`}>
            <AlertCircle className="w-3 h-3 mr-1" />
            Failed
          </Badge>
        );
      case 'tenant_denied':
      case 'user_denied':
        return (
          <Badge className={`bg-rose-500/10 text-rose-500 border-rose-500/20 ${className}`}>
            <ShieldAlert className="w-3 h-3 mr-1" />
            Denied
          </Badge>
        );
      case 'logout':
        return (
          <Badge className={`bg-slate-500/10 text-slate-500 border-slate-500/20 ${className}`}>
            <LogOut className="w-3 h-3 mr-1" />
            Logout
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className={className}>
            <ArrowRightLeft className="w-3 h-3 mr-1" />
            {status}
          </Badge>
        );
    }
  }

  // User / Tenant statuses
  switch (normalizedStatus) {
    case 'active':
      return (
        <Badge className={`bg-emerald-500/10 text-emerald-500 border-emerald-500/20 ${className}`}>
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Active
        </Badge>
      );
    case 'suspended':
    case 'revoked':
      return (
        <Badge className={`bg-rose-500/10 text-rose-500 border-rose-500/20 ${className}`}>
          <XCircle className="w-3 h-3 mr-1" />
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Badge>
      );
    case 'pending':
    case 'expired':
      return (
        <Badge className={`bg-amber-500/10 text-amber-500 border-amber-500/20 ${className}`}>
          <Clock className="w-3 h-3 mr-1" />
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Badge>
      );
    default:
      return <Badge variant="outline" className={className}>{status}</Badge>;
  }
}
