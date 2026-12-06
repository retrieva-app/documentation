import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  docsSidebar: [
    'intro',
    'who-its-for',
    'product-principles',
    'getting-started',
    'openwiki',
    {
      type: 'category',
      label: 'Strategy & Positioning',
      collapsed: false,
      items: [
        'strategy/product-vision',
        'strategy/ai-native-service',
        'strategy/product-maturity',
        'strategy/unit-economics',
        'strategy/defensibility-and-moat',
        'strategy/yc-one-pager',
      ],
    },
    {
      type: 'category',
      label: 'Architecture',
      collapsed: false,
      items: [
        'architecture/overview',
        'architecture/solution-architecture',
        'architecture/agentic-assessment-orchestrator',
        'architecture/agentops-hitl-workspace',
        'architecture/rag-pipeline',
        'architecture/assessment-engine',
        'architecture/semantic-chunking',
        'architecture/multi-tenancy',
        'architecture/llm-model-selection',
        'architecture/ai-infrastructure',
        'architecture/multimodal-ingestion',
        'architecture/prompt-management',
        'architecture/concentration-graph',
        'architecture/dora-tprm-domain-model',
        'architecture/datastore-postgresql',
        'architecture/authorization-model',
      ],
    },
    {
      type: 'category',
      label: 'Backend',
      collapsed: false,
      items: [
        'backend/overview',
        'backend/services',
        'backend/workers',
        'backend/middleware',
        'backend/models',
        'backend/configuration',
      ],
    },
    {
      type: 'category',
      label: 'Frontend',
      collapsed: true,
      items: [
        'frontend/overview',
        'frontend/components',
        'frontend/pricing',
        'frontend/state-management',
        'frontend/hooks',
      ],
    },
    {
      type: 'category',
      label: 'Security',
      collapsed: true,
      items: [
        'security/overview',
        'security/threat-model',
        'security/identity-and-access',
        'security/authentication',
        'security/authorization',
        'security/llm-guardrails',
        'security/data-protection',
      ],
    },
    {
      type: 'category',
      label: 'Deployment',
      collapsed: true,
      items: [
        'deployment/deployment-modes',
        'deployment/docker',
        'deployment/environment-variables',
        'deployment/production-checklist',
        'deployment/database-capacity',
        'deployment/ci-cd',
        'deployment/product-release',
        'deployment/email-service',
        'deployment/observability',
      ],
    },
    'contributing',
  ],
  apiSidebar: [
    // Per-endpoint pages were removed (RTV-74): the authoritative, always-current
    // endpoint reference is the auto-generated OpenAPI spec served at /api-docs.
    // Only the overview (which points there) + cross-cutting guides remain.
    'api/overview',
    'api/error-handling',
    'api/rate-limiting',
  ],
};

export default sidebars;
