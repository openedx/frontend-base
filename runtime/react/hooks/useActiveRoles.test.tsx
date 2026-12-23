import { act, render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { addActiveWidgetRole, removeActiveWidgetRole, setActiveRouteRoles } from '../../config';
import useActiveRoles from './useActiveRoles';

const routeRole = 'org.openedx.frontend.role.useActiveRolesTest.route';
const widgetRole = 'org.openedx.frontend.role.useActiveRolesTest.widget';

function Roles({ onRender }: { onRender?: () => void }) {
  const roles = useActiveRoles();
  onRender?.();
  return <div data-testid="roles">{roles.join(' ')}</div>;
}

/* Activates a role as it mounts, in an effect, as a widget with a role does. */
function ActivatesRole({ role }: { role: string }) {
  useEffect(() => {
    addActiveWidgetRole(role);
    return () => removeActiveWidgetRole(role);
  }, [role]);
  return null;
}

describe('useActiveRoles', () => {
  afterEach(() => {
    act(() => setActiveRouteRoles([]));
  });

  it('returns the roles that are active, and follows them as they change', () => {
    act(() => setActiveRouteRoles([routeRole]));
    render(<Roles />);
    expect(screen.getByTestId('roles').textContent).toBe(routeRole);

    act(() => setActiveRouteRoles([]));
    expect(screen.getByTestId('roles').textContent).toBe('');
  });

  it('sees a role that became active while it was mounting', () => {
    render(
      <>
        <ActivatesRole role={widgetRole} />
        <Roles />
      </>
    );

    expect(screen.getByTestId('roles').textContent).toBe(widgetRole);
  });

  it('renders once when nothing changed while it was mounting', () => {
    act(() => setActiveRouteRoles([routeRole]));
    const onRender = jest.fn();

    render(<Roles onRender={onRender} />);

    expect(onRender).toHaveBeenCalledTimes(1);
  });
});
