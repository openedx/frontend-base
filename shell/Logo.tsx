import { ReactNode } from 'react';
import { IntlProvider } from 'react-intl';
import { Hyperlink, Image } from '@openedx/paragon';
import classNames from 'classnames';
import { getSiteConfig } from '../runtime/config';
import { getLinkProps, resolveRouteByRole } from '../runtime/routing';
import { homeRole } from './constants';

interface LogoProps {
  imageUrl?: string;
  destinationUrl?: string;
  /**
   * The image's alternative text: the site's name, by default. As the image is the link's content, it also names
   * the link.
   */
  alt?: string;
  /** Extra classes for the link: to lay the image and the children out in a row, for instance. */
  className?: string;
  /** Content to show beside the image, inside the link: a wordmark, for instance. */
  children?: ReactNode;
}

/**
 * The site's logo, linking to the site's home. An app that needs the logo to say or go somewhere else on its own
 * pages (a wordmark beside it, another home) can render its own in place of the header's.
 */
export default function Logo({
  imageUrl = getSiteConfig().headerLogoImageUrl ?? 'https://edx-cdn.org/v3/default/logo.svg',
  destinationUrl = resolveRouteByRole(homeRole)?.url ?? '/',
  alt = getSiteConfig().siteName,
  className,
  children,
}: LogoProps) {
  const image = (
    <Image src={imageUrl} alt={alt} style={{ maxHeight: '2rem' }} />
  );

  if (destinationUrl === undefined) {
    return image;
  }

  // A path in this site is a react-router Link, so the navigation stays in the client.
  return (
    <IntlProvider locale="en">
      <Hyperlink
        {...getLinkProps(destinationUrl)}
        className={classNames('p-0', className)}
      >
        {image}
        {children}
      </Hyperlink>
    </IntlProvider>
  );
}
