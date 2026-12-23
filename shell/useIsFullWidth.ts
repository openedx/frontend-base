import { useMemo } from 'react';

import { getProvidesAsStrings } from '../runtime';
import useActiveRoles from '../runtime/react/hooks/useActiveRoles';
import { providesFullWidthRolesId } from './constants';

/**
 * Whether the current page is a full-width one: true while a role that an app lists under
 * `providesFullWidthRolesId` is active.  The shell's header, bars and footer go by it, and a bar
 * an app adds to them can do the same to line up with the rest.
 */
export default function useIsFullWidth(): boolean {
  const activeRoles = useActiveRoles();

  return useMemo(() => {
    const fullWidthRoles = getProvidesAsStrings(providesFullWidthRolesId);
    return fullWidthRoles.some(role => activeRoles.includes(role));
  }, [activeRoles]);
}
