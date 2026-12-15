import type { ReactNode } from 'react';
import {
  type PermissionAction,
  type SchoolRole,
  hasMinLevel,
  hasPermission,
} from '../types/permissions';

interface PermissionGateProps {
  role: SchoolRole;
  minRole?: SchoolRole;
  permission?: PermissionAction;
  fallback?: ReactNode;
  children: ReactNode;
}

export function PermissionGate({
  role,
  minRole,
  permission,
  fallback = null,
  children,
}: PermissionGateProps) {
  const levelOk = minRole ? hasMinLevel(role, minRole) : true;
  const permOk = permission ? hasPermission(role, permission) : true;

  if (!levelOk || !permOk) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
