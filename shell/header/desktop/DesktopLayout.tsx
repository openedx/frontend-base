import classNames from 'classnames';
import { useMediaQuery } from 'react-responsive';
import { Slot } from '../../../runtime';
import ChromeContainer from '../../ChromeContainer';

export default function DesktopLayout() {
  const isMobile = useMediaQuery({ maxWidth: 768 });

  return (
    <ChromeContainer
      className={classNames(
        'align-items-center justify-content-between',
        isMobile ? 'd-none' : 'd-flex'
      )}
    >
      <div className="d-flex flex-grow-1 align-items-center">
        <Slot id="org.openedx.frontend.slot.header.desktopLeft.v1" />
      </div>
      <div className="d-flex align-items-center">
        <Slot id="org.openedx.frontend.slot.header.desktopRight.v1" />
      </div>
    </ChromeContainer>
  );
}
