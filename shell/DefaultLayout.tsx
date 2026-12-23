import { Slot } from '../runtime';
import DefaultMain from './DefaultMain';

export default function DefaultLayout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      {/* The header slots' widgets are children of the page's column, with no wrapper of their own: a
          `position: sticky` bar can only stick within its parent, and this one is as long as the page. */}
      <Slot id="org.openedx.frontend.slot.header.main.v1" />
      <Slot id="org.openedx.frontend.slot.header.masqueradeBar.v1" />
      <Slot id="org.openedx.frontend.slot.header.courseNavigationBar.v1" />
      <div id="main-content" className="flex-grow-1">
        <Slot id="org.openedx.frontend.slot.content.main.v1" layout={DefaultMain} />
      </div>
      <div className="flex-grow-0 flex-shrink-0">
        <Slot id="org.openedx.frontend.slot.footer.main.v1" />
      </div>
    </div>
  );
}
