import { queryOptions, useQuery } from '@tanstack/react-query';
import { matchPath } from 'react-router-dom';
import { getSiteConfig, getAuthenticatedHttpClient, camelCaseObject } from '../../../../runtime';

// Raw API response from /api/course_home/course_metadata/
interface RawCourseTab {
  tab_id: string;
  title: string;
  url: string;
}

interface RawCourseHomeCourseMetadata {
  tabs?: RawCourseTab[];
  [key: string]: unknown;
}

export interface CourseTab {
  tabId: string;
  title: string;
  url: string;
}

export interface CourseHomeCourseMetadata {
  tabs: CourseTab[];
  [key: string]: unknown;
}

function getBrowserTimezone(): string | undefined {
  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return timeZone || undefined;
  } catch {
    return undefined;
  }
}

function normalizeCourseHomeCourseMetadata(metadata: RawCourseHomeCourseMetadata): CourseHomeCourseMetadata {
  const data = camelCaseObject(metadata) as Record<string, unknown> & { tabs?: CourseTab[] };
  return {
    ...data,
    tabs: (data.tabs || []).map((tab: CourseTab) => ({
      tabId: tab.tabId === 'courseware' ? 'outline' : tab.tabId,
      title: tab.title,
      url: tab.url,
    })),
  };
}

export async function getCourseHomeCourseMetadata(courseId: string): Promise<CourseHomeCourseMetadata> {
  const browserTimezone = getBrowserTimezone();
  const config = browserTimezone ? { params: { browser_timezone: browserTimezone } } : undefined;
  const { data } = await getAuthenticatedHttpClient().get(
    `${getSiteConfig().lmsBaseUrl}/api/course_home/course_metadata/${courseId}`,
    config,
  );

  return normalizeCourseHomeCourseMetadata(data);
}

export function courseHomeCourseMetadataQueryKey(courseId: string): [string, string] {
  return ['org.openedx.frontend.app.header.courseMeta', courseId];
}

/**
 * Shared query options for `/api/course_home/course_metadata/<courseId>`.
 *
 * Apps must consume this shared query (via `useCourseHomeCourseMetadata` or
 * `queryClient.fetchQuery(courseHomeCourseMetadataQueryOptions(courseId))`)
 * instead of fetching the endpoint separately. The LMS returns one-shot daily
 * streak celebration data to the first request only, so duplicate requests
 * risk discarding that celebration.
 */
export function courseHomeCourseMetadataQueryOptions(courseId: string) {
  return queryOptions({
    queryKey: courseHomeCourseMetadataQueryKey(courseId),
    queryFn: () => getCourseHomeCourseMetadata(courseId),
    retry: 2,
    enabled: !!courseId,
    // Prevent late-mounting or remounting consumers from refetching and wiping
    // out a one-shot streak celebration. Explicit invalidations (e.g. masquerade)
    // still force a fresh refetch.
    staleTime: Infinity,
  });
}

/**
 * Shared hook for `/api/course_home/course_metadata/<courseId>`.
 * Apps should use this instead of fetching the endpoint separately so the
 * course bar and app share one cached response (preserving one-shot streak
 * celebration data).
 */
export function useCourseHomeCourseMetadata(courseId: string) {
  return useQuery(courseHomeCourseMetadataQueryOptions(courseId));
}

/*
 * Returns the tab whose URL pathname is the longest prefix match against
 * `pathname`, or null if none match.  Used by the navigation bar to mark the
 * active tab and by the masquerade redirect to decide whether the demoted
 * user can still see the page they're on.
 */
export function findActiveTab(tabs: CourseTab[], pathname: string): CourseTab | null {
  let best: { tab: CourseTab; length: number } | null = null;
  for (const tab of tabs) {
    const tabPathname = new URL(tab.url).pathname;
    const match = matchPath({ path: `${tabPathname}/*`, end: false }, pathname);
    if (match && (!best || tabPathname.length > best.length)) {
      best = { tab, length: tabPathname.length };
    }
  }
  return best?.tab ?? null;
}
