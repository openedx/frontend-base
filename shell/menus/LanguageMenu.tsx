import { Dropdown, Icon, Toast } from '@openedx/paragon';
import { Language } from '@openedx/paragon/icons';
import classNames from 'classnames';
import { useId } from 'react';

import { getLocalizedLanguageName, useIntl } from '../../runtime';

import LanguageMenuItem from './LanguageMenuItem';
import messages from './messages';
import useLanguageSelection from './useLanguageSelection';

interface LanguageMenuProps {
  className?: string;
}

export default function LanguageMenu({ className }: LanguageMenuProps) {
  const { formatMessage } = useIntl();
  // Both header layouts and the footer mount at once, so the id has to be unique per instance.
  const toggleId = useId();
  const {
    languages,
    locale,
    activeLocale,
    pendingLanguage,
    errorMessage,
    selectLanguage,
    dismissError,
  } = useLanguageSelection();

  // Hide the menu if there's only one language.
  if (languages.length === 1) {
    return null;
  }

  const toggleLabel = getLocalizedLanguageName(activeLocale);

  return (
    <>
      <Dropdown className={classNames('mx-2', className)}>
        <Dropdown.Toggle
          id={toggleId}
          variant="tertiary"
          className="d-flex align-items-center"
          aria-label={formatMessage(messages.languageMenuToggle, { language: toggleLabel })}
        >
          <Icon src={Language} size="sm" />
          {/* Below lg the globe stands alone, so the header fits narrower windows;
              the aria-label names the language at every width. The cap keeps a long
              language name from pushing the header wider than the window. */}
          <span
            lang={activeLocale}
            className="d-none d-lg-inline-block text-truncate align-middle ml-2"
            style={{ maxWidth: '6rem' }}
          >
            {toggleLabel}
          </span>
        </Dropdown.Toggle>
        <Dropdown.Menu className="overflow-auto" style={{ maxHeight: '320px' }}>
          {languages.map((language) => (
            <LanguageMenuItem
              key={language.code}
              language={language}
              disabled={pendingLanguage !== null}
              isActive={language.code === locale}
              onSelect={selectLanguage}
            />
          ))}
        </Dropdown.Menu>
      </Dropdown>
      {errorMessage && (
        <Toast
          show
          onClose={dismissError}
        >
          {errorMessage}
        </Toast>
      )}
    </>
  );
}
