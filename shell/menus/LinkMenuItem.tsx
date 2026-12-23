import { Dropdown, Hyperlink, NavDropdown, NavLink } from '@openedx/paragon';
import { ComponentProps } from 'react';
import { useIntl } from 'react-intl';
import { useLocation } from 'react-router-dom';

import { useActiveRoles } from '../../runtime';
import { getLinkProps, resolveRouteByRole } from '../../runtime/routing';
import {
  MenuItemName
} from '../../types';
import messages from '../Shell.messages';
import {
  getItemLabel
} from './data/utils';

interface LinkMenuItemProps {
  /** The link element's `id`, a stable hook for tests and styles. */
  id?: string;
  label: MenuItemName;
  role?: string;
  url?: string;
  variant?: 'hyperlink' | 'navLink' | 'navDropdownItem' | 'dropdownItem';
  /**
   * The roles of the link's section, for the `navLink` variant. The link is current on its own URL, and also while
   * any of these roles is active: a tab that stays lit on every page under it.
   */
  sectionRoles?: string[];
  /** Where to open the link, such as `_blank` for a new tab. */
  target?: React.HTMLAttributeAnchorTarget;
  /** Link relationship, passed through unchanged. */
  rel?: string;
}

export default function LinkMenuItem({ id, label, role, url, variant = 'hyperlink', sectionRoles = [], target, rel }: LinkMenuItemProps) {
  const intl = useIntl();
  const location = useLocation();
  const activeRoles = useActiveRoles();
  const finalLabel = getItemLabel(label, intl);

  let finalUrl: string | null | undefined;
  if (role !== undefined) {
    finalUrl = resolveRouteByRole(role)?.url;
  } else if (url !== undefined) {
    finalUrl = url;
  }

  // The URL will only be null if the item is an "app" menu item, and if the app is not loaded.
  // We automatically hide the link if this is the case.
  if (!finalUrl) {
    return null;
  }

  // A path in this site is a react-router Link, so the navigation stays in the client; anything
  // else is a plain anchor.
  const linkProps = {
    ...getLinkProps(finalUrl),
    id,
    // Paragon types Hyperlink's target as '_blank' | '_self', but it passes any value through to
    // the anchor. Casting here keeps one source of truth for every variant.
    target: target as ComponentProps<typeof Hyperlink>['target'],
    rel,
  };

  // Hyperlink announces new tabs itself. The other variants render the label as is, so they get
  // the same cue as screen-reader-only text.
  const newTabCue = target === '_blank' ? (
    <span className="sr-only"> {intl.formatMessage(messages['menu.link.opens.in.new.tab'])}</span>
  ) : null;

  if (variant === 'hyperlink') {
    return (
      <Hyperlink {...linkProps}>
        {finalLabel}
      </Hyperlink>
    );
  } else if (variant === 'navLink') {
    const isCurrent = location.pathname.replace(/\/$/, '') === finalUrl.replace(/\/$/, '')
      || sectionRoles.some((sectionRole) => activeRoles.includes(sectionRole));

    return (
      <NavLink {...linkProps} active={isCurrent} aria-current={isCurrent ? 'page' : undefined}>
        {finalLabel}{newTabCue}
      </NavLink>
    );
  } else if (variant === 'navDropdownItem') {
    return (
      <NavDropdown.Item {...linkProps}>
        {finalLabel}{newTabCue}
      </NavDropdown.Item>
    );
  } else if (variant === 'dropdownItem') {
    return (
      <Dropdown.Item {...linkProps}>
        {finalLabel}{newTabCue}
      </Dropdown.Item>
    );
  }

  // Just return null if the item is something we haven't accounted for above.
  return null;
}
