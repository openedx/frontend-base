import { AvatarButton, Dropdown } from '@openedx/paragon';

import {
  Slot,
  useAuthenticatedUser
} from '../../runtime';

interface AuthenticatedMenuProps {
  className?: string;
}

export default function AuthenticatedMenu({ className }: AuthenticatedMenuProps) {
  const authenticatedUser = useAuthenticatedUser();

  const displayUserName = authenticatedUser?.name || authenticatedUser?.username;

  return (
    <Dropdown className={className}>
      <Dropdown.Toggle
        as={AvatarButton}
        id="user-nav-dropdown"
        variant="tertiary"
        src={authenticatedUser?.avatar}
        aria-label={displayUserName}
      >
        {/* Below sm the avatar stands alone, so a long user name cannot push the
            header wider than the window; the aria-label keeps the toggle named.
            The cap does the same job for long names at wider widths. */}
        <span
          className="d-none d-sm-inline-block text-truncate align-middle"
          style={{ maxWidth: '7rem' }}
        >
          {displayUserName}
        </span>
      </Dropdown.Toggle>
      <Dropdown.Menu>
        <Slot id="org.openedx.frontend.slot.header.authenticatedMenu.v1" />
      </Dropdown.Menu>
    </Dropdown>
  );
}
