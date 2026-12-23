import { Container } from '@openedx/paragon';
import { ReactNode } from 'react';

import useIsFullWidth from './useIsFullWidth';

interface ChromeContainerProps {
  className?: string;
  children: ReactNode;
}

/**
 * The container for a row of the shell's chrome: the header, the bars under it and the footer.
 * Its content keeps to the usual maximum width, or takes the whole window on a full-width page.
 */
export default function ChromeContainer({ className, children }: ChromeContainerProps) {
  const isFullWidth = useIsFullWidth();

  return (
    <Container fluid size={isFullWidth ? undefined : 'xl'} className={className}>
      {children}
    </Container>
  );
}
