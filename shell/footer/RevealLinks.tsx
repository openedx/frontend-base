import { Button, Collapsible } from '@openedx/paragon';
import { ExpandLess, ExpandMore } from '@openedx/paragon/icons';
import { ReactNode, useState } from 'react';

import { useIntl, useLayoutOptions, useWidgets } from '../../runtime';
import { getItemLabel } from '../menus/data/utils';
import messages from '../Shell.messages';

export default function RevealLinks() {
  const intl = useIntl();
  const widgets = useWidgets();
  const options = useLayoutOptions();

  const label = getItemLabel(options.label ?? messages['footer.revealLinks.more'], intl);

  if (widgets.length === 0) {
    return (
      <div className="border-top" />
    );
  }

  // The panel keeps whether it is open, and only exists while the slot has widgets: it comes back closed.
  return <RevealPanel label={label}>{widgets}</RevealPanel>;
}

interface RevealPanelProps {
  label: ReactNode;
  children: ReactNode;
}

// The button toggles the panel itself: Collapsible.Trigger renders an element with the button role, and a
// button inside it would be an interactive control nested in another.
function RevealPanel({ label, children }: RevealPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Collapsible.Advanced open={isOpen}>
      <div className="d-flex align-items-center">
        <div className="border-top mr-2 flex-grow-1" />
        <Button
          data-testid="helpToggleButton"
          variant="outline-primary"
          size="sm"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((wasOpen) => !wasOpen)}
        >
          <span className="pr-1">{label}</span>
          <Collapsible.Visible whenClosed><ExpandMore /></Collapsible.Visible>
          <Collapsible.Visible whenOpen><ExpandLess /></Collapsible.Visible>
        </Button>
        <div className="border-top ml-2 flex-grow-1" />
      </div>
      <Collapsible.Body>
        <div className="d-flex justify-content-center gap-3 align-items-center my-3">
          {children}
        </div>
      </Collapsible.Body>
    </Collapsible.Advanced>
  );
}
