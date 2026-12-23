import { useCallback, useEffect, useState } from 'react';
import { getActiveRoles } from '../../config';
import { ACTIVE_ROLES_CHANGED } from '../../constants';
import useSiteEvent from './useSiteEvent';

/**
 * The roles that are active right now: those of the matched routes and those of the widgets on the page. The
 * component renders again when they change.
 */
const useActiveRoles = () => {
  const [roles, setRoles] = useState<string[]>(getActiveRoles());
  /* Stabilize the callback so useSiteEvent doesn't unsubscribe + resubscribe on every render.
     Every Slot in the tree subscribes via this hook, so the churn would be tree-wide. */
  const onChange = useCallback(() => {
    /* Keep the same array when the roles are the same, so that nothing renders again. */
    setRoles((current) => {
      const next = getActiveRoles();
      return hasSameRoles(current, next) ? current : next;
    });
  }, []);
  useSiteEvent(ACTIVE_ROLES_CHANGED, onChange);

  /* The roles can change between this component's render and its subscription above, which only
     starts in an effect: a widget with a role that mounts in the same commit activates it in an
     effect of its own, and that event is gone by then.  Read them once more after subscribing. */
  useEffect(onChange, [onChange]);

  return roles;
};

function hasSameRoles(current: string[], next: string[]) {
  return current.length === next.length && current.every((role, index) => role === next[index]);
}

export default useActiveRoles;
