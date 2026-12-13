import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'Retrieva Documentation',
  tagline: 'DORA Compliance Intelligence Platform for Financial Entities',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  // Docs publish to the retrieva-app org repo's GitHub Pages (retrieva-app/documentation).
  // GitHub Pages paths are case-sensitive: the repo serves at /documentation/, so baseUrl
  // must match exactly.
  url: 'https://retrieva-app.github.io',
  baseUrl: '/documentation/',

  organizationName: 'retrieva-app',
  projectName: 'documentation',
  trailingSlash: false,
  deploymentBranch: 'gh-pages',

  onBrokenLinks: 'throw',

  // Render ```mermaid fenced blocks as diagrams (architecture docs rely on it).
  markdown: {
    mermaid: true,
  },
  themes: ['@docusaurus/theme-mermaid'],

  i18n: {
    defaultLocale: 'en',
    // 'fr' enabled 2026-12-05. Pages without a French copy under
    // i18n/fr/docusaurus-plugin-content-docs/current/ fall back to English under /fr/.
    locales: ['en', 'fr'],
    localeConfigs: {
      en: { label: 'English' },
      fr: { label: 'Français' },
    },
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          routeBasePath: '/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    // Second docs instance: the end-user & organisation Playbook, kept separate from the
    // technical docs above. Served at /guide/ with its own sidebar + navbar entry.
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'guide',
        path: 'user-guide',
        routeBasePath: 'guide',
        sidebarPath: './sidebars-guide.ts',
      },
    ],
  ],

  themeConfig: {
    image: 'img/rag-social-card.jpg',
    colorMode: {
      defaultMode: 'dark',
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Retrieva',
      logo: {
        alt: 'Retrieva Logo',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          docsPluginId: 'guide',
          sidebarId: 'guideSidebar',
          position: 'left',
          label: 'User Guide',
        },
        {
          type: 'docSidebar',
          sidebarId: 'docsSidebar',
          position: 'left',
          label: 'Documentation',
        },
        {
          type: 'docSidebar',
          sidebarId: 'apiSidebar',
          position: 'left',
          label: 'API Reference',
        },
        {
          to: '/openwiki',
          label: 'OpenWiki',
          position: 'left',
        },
        {
          type: 'localeDropdown',
          position: 'right',
        },
        {
          href: 'https://github.com/retrieva-app/documentation',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Documentation',
          items: [
            {
              label: 'User Guide (Playbook)',
              to: '/guide',
            },
            {
              label: 'Getting Started',
              to: '/getting-started',
            },
            {
              label: 'Architecture',
              to: '/architecture/overview',
            },
            {
              label: 'API Reference',
              to: '/api/overview',
            },
          ],
        },
        {
          title: 'Guides',
          items: [
            {
              label: 'Backend Development',
              to: '/backend/overview',
            },
            {
              label: 'Frontend Development',
              to: '/frontend/overview',
            },
            {
              label: 'Deployment',
              to: '/deployment/docker',
            },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'Security',
              to: '/security/overview',
            },
            {
              label: 'Contributing',
              to: '/contributing',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Retrieva. Built with Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'json', 'typescript', 'javascript'],
    },
    tableOfContents: {
      minHeadingLevel: 2,
      maxHeadingLevel: 4,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
