import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

/**
 * End-user & organisation playbook — a separate docs instance from the technical docs.
 * Task-oriented, plain language. Served at /guide/.
 */
const sidebars: SidebarsConfig = {
  guideSidebar: [
    'welcome',
    {
      type: 'category',
      label: 'For organisations',
      collapsed: false,
      items: [
        'organisations/getting-set-up',
        'organisations/roles-and-separation-of-duties',
      ],
    },
    {
      type: 'category',
      label: 'For users',
      collapsed: false,
      items: ['users/find-your-role'],
    },
    {
      type: 'category',
      label: 'Workflows',
      collapsed: false,
      items: [
        'workflows/onboard-a-vendor',
        'workflows/run-an-assessment',
        'workflows/approve-and-decide',
        'workflows/govern-risk-and-exit',
        'workflows/register-and-reporting',
      ],
    },
    {
      type: 'category',
      label: 'Reference',
      collapsed: false,
      items: ['reference/glossary-and-statuses'],
    },
  ],
};

export default sidebars;
