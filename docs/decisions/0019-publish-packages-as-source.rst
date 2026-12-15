Publish Packages as Source
##########################

Status
======

Proposed


Context
=======

`ADR 0010`_ has frontend-base and apps compile their TypeScript before
publishing.  Its reason was the ``@src`` path alias: a TypeScript path alias
in a dependency's source cannot be resolved in the consumer's build.

Compiling does not resolve the alias either, so ``tsc-alias`` rewrites the
output afterwards.  Between the two steps ``dist/`` is broken, and a site with
the app mounted sees it on every rebuild.  Two builds running at once can
corrupt ``dist/`` outright (`frontend-template-site#45`_).  Every change to a
mounted app also waits for a full ``tsc`` run before the site picks it up.

Node's `subpath imports`_ are an alias mechanism that TypeScript, webpack and
Jest all resolve natively, and that is scoped to the package declaring it.  An
alias declared this way does not leak into a consumer.


Decision
========

1. A package made for frontend-base sites is published as source
----------------------------------------------------------------

A package that declares ``@openedx/frontend-base`` as a peer dependency is
published as source, provided it follows sections 2 to 4.  Its ``exports``
point at its source, wherever the package keeps it, and ``files`` ships that
source without its tests.  For a package that keeps its source in ``src/``::

    "exports": {
      ".": "./src/index.ts"
    },
    "files": [
      "/src",
      "!**/*.test.*",
      "!**/__mocks__"
    ]

Such a package has no ``build``, ``prepack`` or ``watch:build`` script, and no
``dist/``.  Stylesheets and assets ship as they are, next to the code that
imports them.

The site compiles the package together with its own code.  It recognizes the
package by that peer dependency, not by where its files are.

Code that Node runs directly, such as frontend-base's ``tools/``, is still
compiled before publishing.  Node can run TypeScript, but not from under
``node_modules``, which is where an installed package lives.

2. A package aliases its own code with a subpath import
-------------------------------------------------------

A package that aliases its own code does so through ``#src``, declared in
``package.json``.  For source kept in ``src/``::

    "imports": {
      "#src/*": ["./src/*", "./src/*.js", "./src/*/index.js"]
    }

All three entries are needed: TypeScript does not add extensions or look for
index files on ``imports`` targets, while webpack and Jest only read the first
entry.

The ``@src`` path alias goes away, and with it the ``paths`` entry in
``tsconfig.json``, the ``moduleNameMapper`` entry in ``jest.config.js`` and
``tsc-alias``.

The package leaves ``type`` unset in ``package.json``: with ``"type":
"module"``, webpack would require file extensions on imports made from its
``.js`` files.

3. What a package exports is TypeScript
---------------------------------------

Every module that the package's entry points re-export is a ``.ts`` or
``.tsx`` file, with the types of its exported props and return values written
out.

Otherwise its consumers lose those types.  Inside ``node_modules``, TypeScript
does not load ``.js`` files imported by relative path, so an export that comes
from one, or that infers its type from one, is ``any``.

4. A package type-checks itself
-------------------------------

The package has a ``typecheck`` script, and runs it in CI.

A site does not check it: it reads a dependency's source for its types, but
does not report the type errors located there.

Another package that depends on it does.  Its own ``typecheck`` reads that
source too, and reports every error it finds.  So the code reachable from a
package's entry points type-checks without ambient declarations that the
package does not ship.

5. Apps go first
----------------

Every frontend app is published as source.  Apps migrate one at a time: apps
published as source and apps published as compiled output work side by side in
a site.

frontend-base keeps ``tsconfig-paths-webpack-plugin`` for apps that still use
``@src``.

frontend-base's runtime and shell stay compiled until they meet section 3.

This ADR does not change how Paragon or brand-openedx are built.


Consequences
============

* For a package published as source, this supersedes decision 1 of
  `ADR 0010`_.  The rest of that ADR stands.

* A change to a mounted app reaches the site without a package build, and is
  hot-reloaded.

* A site's build and dev server no longer surface type errors in app code.

* A site cannot type-check itself with a bare ``tsc``, which would report
  errors in dependency source.

* A package published as source needs a frontend-base release that compiles
  dependency source and skips its type errors.  Its peer dependency range on
  ``@openedx/frontend-base`` starts there.

* The site also compiles packages that have the peer dependency and are
  published as compiled output.  That adds a few seconds to a site's build.

* Jest recognizes packages by path.  The shared configuration transforms the
  ``@openedx`` and ``@edx`` scopes, and a package whose tests import a source
  package from another scope adds that scope to ``transformIgnorePatterns``.

* Moving a package to source is not a breaking change under `ADR 0018`_, as
  long as the types it exports stay compatible: its exports keep their names,
  and the floor of that range rises within a major.

* Turborepo stays as it is, for the packages that still build.  It skips
  packages that have no ``build`` script.


Rejected alternatives
=====================

Compiled output that keeps ``#src``
-----------------------------------

``tsc`` leaves ``#src`` untouched, so the published ``imports`` would have to
point at ``dist/`` while the checkout's point at ``src/``.  That takes either
a condition named after each package, which a site lists for every mounted
app, or a script that rewrites ``package.json`` when packing.

Rejected because either one is extra machinery in every package, and the
build stays.

A staged, incremental build that keeps ``@src``
-----------------------------------------------

Building into a staging directory and syncing the result into ``dist/`` fixes
the broken ``dist/``, and brought a rebuild of Discussions down from 3.1
seconds to 1.4.

Rejected because it makes the build safer and faster, but does not remove it.
Every change to a mounted app would still go through a package build and a
watcher before the site sees it, and the staging step is more tooling to
maintain.

Letting the site type-check dependency source
---------------------------------------------

Having the site report type errors in dependency source would show a mistake
in a mounted app right in the site's dev server.  But the site would check
that code under its own compiler options and without the dependency's ambient
declarations, so code that is clean in its own repository could still fail in
a site.

It would also report errors that are not there.  TypeScript skips a package's
JavaScript sources inside ``node_modules`` (section 3), and code that relies
on their types then fails the check, but only in the site.

Rejected because type errors fail a production build: any of these would
break every site that uses the package.

Shipping declarations behind a ``types`` condition
--------------------------------------------------

Generating ``.d.ts`` files and exposing them through a ``types`` condition
would give a site the package's types without it reading the source, JavaScript
sources included.  But the declarations have to be generated before
publishing, and again on every change to a mounted package.

Rejected because that is the build step and the watcher this ADR removes.

Recognizing source packages by file extension
---------------------------------------------

The site could compile every ``.ts``, ``.tsx`` and ``.jsx`` file it bundles,
whatever package it comes from, and would then need no way to tell packages
apart.  But a source package's plain ``.js`` files would skip the compile
step that the site's own ``.js`` files go through.

Rejected because code would then ship differently depending on its file
extension: newer syntax would not be lowered for older browsers, and message
descriptions would stay in the bundle.


References
==========

* :doc:`ADR 0010: Compile TypeScript before publishing and adopt tgz-based local development <0010-typescript-compilation-and-local-dev-workflow>`
* :doc:`ADR 0018: What Counts as a Breaking Change for an App <0018-app-breaking-changes>`
* `frontend-base#370`_: Investigate subpath imports as a replacement for the ``@src`` alias
* `frontend-template-site#45`_
* `Subpath imports`_ in the Node.js documentation

.. _ADR 0010: 0010-typescript-compilation-and-local-dev-workflow.rst
.. _ADR 0018: 0018-app-breaking-changes.rst
.. _frontend-base#370: https://github.com/openedx/frontend-base/issues/370
.. _frontend-template-site#45: https://github.com/openedx/frontend-template-site/issues/45
.. _subpath imports: https://nodejs.org/api/packages.html#subpath-imports
