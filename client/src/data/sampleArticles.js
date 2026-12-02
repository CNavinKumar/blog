import { sampleAuthors } from './sampleAuthors';

const authorByUsername = Object.fromEntries(sampleAuthors.map((a) => [a.username, a]));

export const sampleArticles = [
  {
    id: 'art-1',
    title: 'Modular Architecture Patterns for Growing React Codebases',
    slug: 'modular-architecture-patterns-for-growing-react-codebases',
    excerpt:
      'How engineering teams structure shared UI primitives, feature folders, and API service layers to keep large React applications maintainable.',
    content:
      '<h2>1. Why Feature Boundaries Matter</h2><p>As a React application grows past a dozen pages, grouping files strictly by technical type makes related changes harder to trace. Separating shared design primitives from domain-specific modules keeps pull requests focused and predictable.</p><h2>2. Separating Transport From State</h2><p>Routing all HTTP calls through a single request helper ensures consistent authentication headers, clean error messages, and effortless base-URL switching between local development and production.</p><h2>3. Practical Checklist for Teams</h2><p>Keep route definitions declarative, isolate reusable UI components, and document API payload contracts alongside service modules.</p>',
    featuredImage: '/images/articles/software-development.jpg',
    category: { name: 'Software Development', slug: 'software-development' },
    author: authorByUsername['babumani'],
    tags: [
      { name: 'React', slug: 'react' },
      { name: 'Architecture', slug: 'architecture' },
    ],
    publishedAt: '2026-11-28T09:00:00.000Z',
    readTime: 4,
    views: 1420,
    isFeatured: true,
  },
  {
    id: 'art-2',
    title: 'Evaluating Hybrid Search Pipelines for Enterprise Knowledge Bases',
    slug: 'evaluating-hybrid-search-pipelines-for-enterprise-knowledge-bases',
    excerpt:
      'Combining keyword matching with vector similarity scoring to improve precision on technical documentation and internal support portals.',
    content:
      '<h2>1. Limits of Single-Method Retrieval</h2><p>Pure keyword search struggles when users phrase questions differently from documentation headings, while pure semantic vectors can miss exact error codes and product identifiers.</p><h2>2. Blending Sparse and Dense Scores</h2><p>Running lexical filtering alongside dense embeddings and normalizing scores before ranking gives engineers reliable recall across both acronyms and conceptual queries.</p><h2>3. Measuring Retrieval Quality</h2><p>Track top-5 precision and click-through feedback on real queries before tuning chunk sizes or re-ranking thresholds.</p>',
    featuredImage: '/images/articles/ai-ml.jpg',
    category: {
      name: 'Artificial Intelligence & Machine Learning',
      slug: 'artificial-intelligence-machine-learning',
    },
    author: authorByUsername['harikaransasi'],
    tags: [
      { name: 'Machine Learning', slug: 'machine-learning' },
      { name: 'Architecture', slug: 'architecture' },
    ],
    publishedAt: '2026-11-25T11:30:00.000Z',
    readTime: 5,
    views: 1290,
    isFeatured: true,
  },
  {
    id: 'art-3',
    title: 'Building Responsive Web and Mobile Workflows With Shared API Contracts',
    slug: 'building-responsive-web-and-mobile-workflows-with-shared-api-contracts',
    excerpt:
      'Designing REST endpoints, pagination envelopes, and media upload pipelines that serve both desktop browsers and mobile clients cleanly.',
    content:
      '<h2>1. Consistent Pagination and Filtering</h2><p>Returning uniform metadata fields such as total counts, current page, and total pages lets both web tables and mobile infinite lists render accurately without client-side guesswork.</p><h2>2. Media Optimization Across Viewports</h2><p>Use responsive aspect ratios, lazy image loading, and validated upload limits so mobile readers on constrained networks receive fast page loads.</p><h2>3. Shared Validation Rules</h2><p>Mirror field length constraints and clear status messages between client forms and Express middleware.</p>',
    featuredImage: '/images/articles/web-mobile-dev.jpg',
    category: {
      name: 'Web and Mobile App Development',
      slug: 'web-and-mobile-app-development',
    },
    author: authorByUsername['navinkumar'],
    tags: [
      { name: 'React', slug: 'react' },
      { name: 'Mobile Engineering', slug: 'mobile-engineering' },
    ],
    publishedAt: '2026-11-22T10:15:00.000Z',
    readTime: 4,
    views: 1185,
    isFeatured: true,
  },
  {
    id: 'art-4',
    title: 'Hardening Express.js APIs with Strict CORS, Helmet, and JWT Guards',
    slug: 'hardening-expressjs-apis-with-strict-cors-helmet-and-jwt-guards',
    excerpt:
      'A practical security checklist for MERN stack backends covering environment secrets, bearer token validation, and safe file upload filters.',
    content:
      '<h2>1. Explicit Cross-Origin Policies</h2><p>Production APIs should whitelist exact frontend origins from environment configuration rather than leaving wildcard access open across every route.</p><h2>2. Protecting Administrative Endpoints</h2><p>Every content mutation route must verify bearer tokens via middleware before touching MongoDB models, and password hashes should stay excluded from default queries.</p><h2>3. Safe File Uploads</h2><p>Validate both file extensions and MIME types, enforce maximum byte limits, and sanitize upload paths before persisting media.</p>',
    featuredImage: '/images/articles/cybersecurity.jpg',
    category: { name: 'Cybersecurity', slug: 'cybersecurity' },
    author: authorByUsername['sriram'],
    tags: [
      { name: 'Cybersecurity', slug: 'cybersecurity' },
      { name: 'Node.js', slug: 'nodejs' },
    ],
    publishedAt: '2026-11-18T14:00:00.000Z',
    readTime: 4,
    views: 980,
    isFeatured: false,
  },
  {
    id: 'art-5',
    title: 'Deploying Zero-Downtime MERN Workloads Across Vercel and Render',
    slug: 'deploying-zero-downtime-mern-workloads-across-vercel-and-render',
    excerpt:
      'Configuring production environment variables, health checks, MongoDB Atlas networking, and SPA rewrites for reliable cloud hosting.',
    content:
      '<h2>1. Separating Frontend and API Runtimes</h2><p>Serving static React bundles on a global CDN like Vercel while running the Express API on Render keeps builds independent and easy to scale.</p><h2>2. Health Checks and Cold Starts</h2><p>Expose a dedicated health endpoint that reports database readiness without crashing the process if an environment variable needs rotation.</p><h2>3. Client-Side Routing Rewrites</h2><p>Always configure SPA fallback rewrites on static hosts so direct visits to nested article URLs resolve cleanly.</p>',
    featuredImage: '/images/articles/cloud-computing.jpg',
    category: { name: 'Cloud Computing', slug: 'cloud-computing' },
    author: authorByUsername['mahesh'],
    tags: [
      { name: 'Cloud Native', slug: 'cloud-native' },
      { name: 'Node.js', slug: 'nodejs' },
    ],
    publishedAt: '2026-11-15T08:45:00.000Z',
    readTime: 5,
    views: 1120,
    isFeatured: false,
  },
  {
    id: 'art-6',
    title: 'How Edge Caching and Lightweight Tooling Accelerate Modern Publishing',
    slug: 'how-edge-caching-and-lightweight-tooling-accelerate-modern-publishing',
    excerpt:
      'Exploring practical engineering innovations that shorten build times, reduce server latency, and improve reader retention on content platforms.',
    content:
      '<h2>1. Rethinking Publishing Latency</h2><p>Readers expect technical documentation and engineering blogs to load instantaneously regardless of region. Caching static assets close to users dramatically cuts time-to-first-byte.</p><h2>2. Incremental Improvements Over Full Rewrites</h2><p>Adopting focused upgrades—such as structured database indexes and lean CSS tokens—delivers measurable speed gains without disrupting active teams.</p>',
    featuredImage: '/images/articles/technology-innovation.jpg',
    category: { name: 'Technology & Innovation', slug: 'technology-and-innovation' },
    author: authorByUsername['gokul'],
    tags: [
      { name: 'Architecture', slug: 'architecture' },
      { name: 'Cloud Native', slug: 'cloud-native' },
    ],
    publishedAt: '2026-11-11T12:20:00.000Z',
    readTime: 3,
    views: 845,
    isFeatured: false,
  },
  {
    id: 'art-7',
    title: 'Measuring Developer Productivity Without Vanity Metrics',
    slug: 'measuring-developer-productivity-without-vanity-metrics',
    excerpt:
      'Why high-performing engineering organizations track deployment reliability, review turnaround, and defect recovery instead of raw commit counts.',
    content:
      '<h2>1. Moving Beyond Output Volume</h2><p>Counting lines of code or daily commits incentivizes fragmented changes rather than thoughtful architecture. Balanced teams look at lead time for changes and production stability.</p><h2>2. Documentation as a Force Multiplier</h2><p>Clear internal engineering blogs and post-incident writeups reduce onboarding friction and prevent teams from repeating solved mistakes.</p>',
    featuredImage: '/images/articles/industry-insights.jpg',
    category: { name: 'Industry Insights', slug: 'industry-insights' },
    author: authorByUsername['yogesh'],
    tags: [{ name: 'Engineering Leadership', slug: 'engineering-leadership' }],
    publishedAt: '2026-11-08T16:10:00.000Z',
    readTime: 3,
    views: 910,
    isFeatured: false,
  },
];
