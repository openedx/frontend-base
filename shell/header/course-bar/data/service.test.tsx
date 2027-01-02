import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { IntlProvider } from '../../../../runtime/i18n';
import * as runtime from '../../../../runtime';
import * as shellExports from '../../../index';
import CourseTabsNavigation from '../navigation/CourseTabsNavigation';
import { getCourseHomeCourseMetadata } from './service';

jest.mock('../../../../runtime', () => {
  const actual = jest.requireActual('../../../../runtime');
  return {
    ...actual,
    getSiteConfig: jest.fn(() => ({ lmsBaseUrl: 'https://lms.example.com' })),
    getAuthenticatedHttpClient: jest.fn(),
  };
});

jest.mock('@openedx/frontend-base', () => jest.requireActual('../../../../runtime'), { virtual: true });

jest.mock('../utils', () => ({
  isClientRoute: jest.fn(() => false),
}));

const COURSE_ID = 'course-v1:edX+DemoX+Demo';

const rawResponseWithStreak = {
  tabs: [
    { tab_id: 'courseware', title: 'Course', url: `https://lms.example.com/courses/${COURSE_ID}/course/` },
    { tab_id: 'progress', title: 'Progress', url: `https://lms.example.com/courses/${COURSE_ID}/progress` },
  ],
  celebrations: {
    streak_length_to_celebrate: 7,
    streak_discount_enabled: false,
  },
  some_future_field: 'kept',
};

const rawResponseWithoutStreak = {
  tabs: rawResponseWithStreak.tabs,
  celebrations: {
    streak_length_to_celebrate: null,
    streak_discount_enabled: false,
  },
  some_future_field: 'kept',
};

describe('shared course-home metadata (issue #362)', () => {
  const mockGet = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (runtime.getAuthenticatedHttpClient as jest.Mock).mockReturnValue({ get: mockGet });
    jest.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({
      timeZone: 'Africa/Cairo',
    } as Intl.ResolvedDateTimeFormatOptions);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('preserves non-tabs fields (camelCased) and normalizes courseware tab id to outline', async () => {
    mockGet.mockResolvedValue({ data: rawResponseWithStreak });

    const result = await getCourseHomeCourseMetadata(COURSE_ID);

    expect(result.tabs[0].tabId).toBe('outline');
    expect(result.celebrations).toEqual({
      streakLengthToCelebrate: 7,
      streakDiscountEnabled: false,
    });
    expect(result.someFutureField).toBe('kept');
  });

  it('sends browser_timezone query param matching the browser timezone', async () => {
    mockGet.mockResolvedValue({ data: rawResponseWithStreak });

    await getCourseHomeCourseMetadata(COURSE_ID);

    expect(mockGet).toHaveBeenCalledWith(
      `https://lms.example.com/api/course_home/course_metadata/${COURSE_ID}`,
      expect.objectContaining({
        params: { browser_timezone: 'Africa/Cairo' },
      }),
    );
  });

  it('exports shared query key, query options, and hook from shell index', () => {
    const exportsMap = shellExports as Record<string, unknown>;
    expect(typeof exportsMap.courseHomeCourseMetadataQueryKey).toBe('function');
    expect(typeof exportsMap.courseHomeCourseMetadataQueryOptions).toBe('function');
    expect(typeof exportsMap.useCourseHomeCourseMetadata).toBe('function');
  });

  it('dedupes course bar + app consumer into one request and preserves one-shot streak payload', async () => {
    const { useCourseHomeCourseMetadata: useMeta } = shellExports;
    expect(typeof useMeta).toBe('function');

    let callCount = 0;
    mockGet.mockImplementation(async () => {
      callCount += 1;
      return { data: callCount === 1 ? rawResponseWithStreak : rawResponseWithoutStreak };
    });

    const ProbeConsumer = ({ courseId }: { courseId: string }) => {
      const { data } = useMeta(courseId);
      const celebrations = data?.celebrations as { streakLengthToCelebrate?: number } | undefined;
      return <div data-testid="streak">{celebrations?.streakLengthToCelebrate ?? 'none'}</div>;
    };

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { rerender } = render(
      <QueryClientProvider client={queryClient}>
        <IntlProvider locale="en">
          <MemoryRouter initialEntries={[`/courses/${COURSE_ID}/course/`]}>
            <Routes>
              <Route
                path="/courses/:courseId/*"
                element={(
                  <>
                    <CourseTabsNavigation />
                    <ProbeConsumer courseId={COURSE_ID} />
                  </>
                )}
              />
            </Routes>
          </MemoryRouter>
        </IntlProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Course')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByTestId('streak')).toHaveTextContent('7');
    });
    expect(callCount).toBe(1);

    // Remounting the consumer must not refetch and overwrite the one-shot celebration
    rerender(
      <QueryClientProvider client={queryClient}>
        <IntlProvider locale="en">
          <MemoryRouter initialEntries={[`/courses/${COURSE_ID}/course/`]}>
            <Routes>
              <Route
                path="/courses/:courseId/*"
                element={(
                  <>
                    <CourseTabsNavigation />
                    <ProbeConsumer key="remounted" courseId={COURSE_ID} />
                  </>
                )}
              />
            </Routes>
          </MemoryRouter>
        </IntlProvider>
      </QueryClientProvider>,
    );

    expect(screen.getByTestId('streak')).toHaveTextContent('7');
    expect(callCount).toBe(1);
  });
});
