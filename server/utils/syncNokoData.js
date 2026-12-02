const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Author = require('../models/Author');
const Tag = require('../models/Tag');
const Article = require('../models/Article');

const OLD_AUTHOR_NAMES = ['Rahul Sharma', 'Priya Sundaram', 'Karthik Raja'];
const OLD_ARTICLE_SLUGS = [
  'architecting-scalable-micro-frontends-react',
  'building-production-ready-rag-systems',
  'zero-trust-cloud-security-express-jwt',
  'optimizing-nodejs-event-loop-throughput',
  'react-native-fabric-vs-flutter-3',
  'multi-region-kubernetes-deployments',
];

async function syncData() {
  await connectDB();

  // 1. Backup existing collections before modifying records
  const backupDir = process.env.BACKUP_DIR || path.join(__dirname, '..', 'backups');
  fs.mkdirSync(backupDir, { recursive: true });
  const backupFile = path.join(backupDir, `db-backup-${Date.now()}.json`);

  const [users, categories, authors, tags, articles] = await Promise.all([
    User.find().select('-password').lean(),
    Category.find().lean(),
    Author.find().lean(),
    Tag.find().lean(),
    Article.find().lean(),
  ]);

  fs.writeFileSync(
    backupFile,
    JSON.stringify({ timestamp: new Date().toISOString(), users, categories, authors, tags, articles }, null, 2)
  );
  console.log(`[Backup] Saved pre-migration snapshot to ${backupFile}`);

  // 2. Upsert Demo Reviewer Account (for evaluation purposes)
  const demoEmail = 'demo@nokotech.com';
  let demoUser = await User.findOne({ email: demoEmail });
  if (!demoUser) {
    demoUser = await User.create({
      name: 'Demo Reviewer',
      email: demoEmail,
      password: process.env.DEMO_PASSWORD || 'demo1234',
      role: 'admin',
    });
    console.log('[Users] Created demo account: demo@nokotech.com');
  } else {
    console.log('[Users] Demo account already exists: demo@nokotech.com');
  }

  // 3. Upsert 7 Official Categories
  const categoryDefs = [
    {
      name: 'Software Development',
      slug: 'software-development',
      icon: '',
      description: 'Software architecture, design patterns, maintainable codebases, and engineering workflows.',
    },
    {
      name: 'Artificial Intelligence & Machine Learning',
      slug: 'artificial-intelligence-machine-learning',
      icon: '',
      description: 'Applied machine learning pipelines, model evaluation, vector retrieval, and data systems.',
    },
    {
      name: 'Web and Mobile App Development',
      slug: 'web-and-mobile-app-development',
      icon: '',
      description: 'Modern React web applications, responsive interfaces, and cross-platform mobile engineering.',
    },
    {
      name: 'Technology & Innovation',
      slug: 'technology-and-innovation',
      icon: '',
      description: 'Practical technology adoption, edge platforms, developer tooling, and engineering modernization.',
    },
    {
      name: 'Cybersecurity',
      slug: 'cybersecurity',
      icon: '',
      description: 'Application security, zero-trust API authentication, encryption standards, and threat defense.',
    },
    {
      name: 'Cloud Computing',
      slug: 'cloud-computing',
      icon: '',
      description: 'Cloud infrastructure, container orchestration, serverless workloads, and site reliability.',
    },
    {
      name: 'Industry Insights',
      slug: 'industry-insights',
      icon: '',
      description: 'Enterprise engineering culture, product delivery benchmarks, and technology leadership trends.',
    },
  ];

  const catBySlug = {};
  for (const cat of categoryDefs) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, new: true, runValidators: true }
    );
    catBySlug[cat.slug] = doc._id;
  }
  console.log(`[Categories] Upserted ${categoryDefs.length} official categories.`);

  // 4. Upsert 7 Official Authors
  const authorDefs = [
    {
      name: 'Babu Mani',
      username: 'babumani',
      email: 'babumani@nokotech.com',
      role: 'Principal Software Architect',
      avatar: '/images/authors/babu-mani.jpg',
      bio: 'Focuses on modular frontend platforms, clean domain boundaries, and long-term maintainability across large engineering teams.',
      linkedin: 'https://linkedin.com',
      github: 'https://github.com',
    },
    {
      name: 'Harikaran Sasi',
      username: 'harikaransasi',
      email: 'harikaransasi@nokotech.com',
      role: 'Lead AI & Machine Learning Engineer',
      avatar: '/images/authors/harikaran-sasi.jpg',
      bio: 'Designs reliable information retrieval pipelines, document indexing workflows, and measurable evaluation harnesses for ML systems.',
      linkedin: 'https://linkedin.com',
      github: 'https://github.com',
    },
    {
      name: 'Navin Kumar',
      username: 'navinkumar',
      email: 'navinkumar@nokotech.com',
      role: 'Full-Stack & Mobile Systems Lead',
      avatar: '/images/authors/navin-kumar.jpg',
      bio: 'Builds responsive MERN stack web applications and cross-platform mobile experiences with a focus on performance and accessibility.',
      linkedin: 'https://linkedin.com',
      github: 'https://github.com',
    },
    {
      name: 'Mahesh',
      username: 'mahesh',
      email: 'mahesh@nokotech.com',
      role: 'Principal Cloud & DevOps Architect',
      avatar: '/images/authors/mahesh.jpg',
      bio: 'Specializes in multi-region cloud deployments, container orchestration, infrastructure automation, and resilience testing.',
      linkedin: 'https://linkedin.com',
      github: 'https://github.com',
    },
    {
      name: 'Sriram',
      username: 'sriram',
      email: 'sriram@nokotech.com',
      role: 'Cybersecurity & Infrastructure Lead',
      avatar: '/images/authors/sriram.jpg',
      bio: 'Works on API authentication hardening, transport encryption, secret management, and defensive security auditing.',
      linkedin: 'https://linkedin.com',
      github: 'https://github.com',
    },
    {
      name: 'Gokul',
      username: 'gokul',
      email: 'gokul@nokotech.com',
      role: 'Technology & Innovation Strategist',
      avatar: '/images/authors/gokul.jpg',
      bio: 'Researches emerging developer platforms, edge compute runtimes, and practical architectural modernization paths.',
      linkedin: 'https://linkedin.com',
      github: 'https://github.com',
    },
    {
      name: 'Yogesh',
      username: 'yogesh',
      email: 'yogesh@nokotech.com',
      role: 'Engineering Insights & Strategy Editor',
      avatar: '/images/authors/yogesh.jpg',
      bio: 'Analyzes engineering productivity metrics, platform team topologies, and enterprise software delivery trends.',
      linkedin: 'https://linkedin.com',
      github: 'https://github.com',
    },
  ];

  const authorByUsername = {};
  for (const auth of authorDefs) {
    const doc = await Author.findOneAndUpdate(
      { username: auth.username },
      { $set: auth },
      { upsert: true, new: true, runValidators: true }
    );
    authorByUsername[auth.username] = doc._id;
  }
  console.log(`[Authors] Upserted ${authorDefs.length} official authors.`);

  // 5. Upsert Tags
  const tagDefs = [
    { name: 'React', slug: 'react' },
    { name: 'Node.js', slug: 'nodejs' },
    { name: 'Machine Learning', slug: 'machine-learning' },
    { name: 'Cloud Native', slug: 'cloud-native' },
    { name: 'Cybersecurity', slug: 'cybersecurity' },
    { name: 'Mobile Engineering', slug: 'mobile-engineering' },
    { name: 'Architecture', slug: 'architecture' },
    { name: 'Engineering Leadership', slug: 'engineering-leadership' },
  ];

  const tagBySlug = {};
  for (const t of tagDefs) {
    const doc = await Tag.findOneAndUpdate(
      { slug: t.slug },
      { $set: t },
      { upsert: true, new: true, runValidators: true }
    );
    tagBySlug[t.slug] = doc._id;
  }
  console.log(`[Tags] Upserted ${tagDefs.length} tags.`);

  // 6. Upsert NOKO Tech Articles
  const articleDefs = [
    {
      title: 'Modular Architecture Patterns for Growing React Codebases',
      slug: 'modular-architecture-patterns-for-growing-react-codebases',
      excerpt:
        'How engineering teams structure shared UI primitives, feature folders, and API service layers to keep large React applications maintainable.',
      content:
        '<h2>1. Why Feature Boundaries Matter</h2><p>As a React application grows past a dozen pages, grouping files strictly by technical type makes related changes harder to trace. Separating shared design primitives from domain-specific modules keeps pull requests focused and predictable.</p><h2>2. Separating Transport From State</h2><p>Routing all HTTP calls through a single request helper ensures consistent authentication headers, clean error messages, and effortless base-URL switching between local development and production.</p><h2>3. Practical Checklist for Teams</h2><p>Keep route definitions declarative, isolate reusable UI components, and document API payload contracts alongside service modules.</p>',
      featuredImage: '/images/articles/software-development.jpg',
      category: catBySlug['software-development'],
      author: authorByUsername['babumani'],
      tags: [tagBySlug['react'], tagBySlug['architecture']],
      status: 'published',
      isFeatured: true,
      views: 1420,
      readTime: 4,
      publishedAt: new Date('2026-11-28T09:00:00Z'),
      seo: {
        metaTitle: 'Modular Architecture Patterns for Growing React Codebases',
        metaDescription: 'Practical guidelines for structuring scalable React applications with clean service and component boundaries.',
      },
    },
    {
      title: 'Evaluating Hybrid Search Pipelines for Enterprise Knowledge Bases',
      slug: 'evaluating-hybrid-search-pipelines-for-enterprise-knowledge-bases',
      excerpt:
        'Combining keyword matching with vector similarity scoring to improve precision on technical documentation and internal support portals.',
      content:
        '<h2>1. Limits of Single-Method Retrieval</h2><p>Pure keyword search struggles when users phrase questions differently from documentation headings, while pure semantic vectors can miss exact error codes and product identifiers.</p><h2>2. Blending Sparse and Dense Scores</h2><p>Running lexical filtering alongside dense embeddings and normalizing scores before ranking gives engineers reliable recall across both acronyms and conceptual queries.</p><h2>3. Measuring Retrieval Quality</h2><p>Track top-5 precision and click-through feedback on real queries before tuning chunk sizes or re-ranking thresholds.</p>',
      featuredImage: '/images/articles/ai-ml.jpg',
      category: catBySlug['artificial-intelligence-machine-learning'],
      author: authorByUsername['harikaransasi'],
      tags: [tagBySlug['machine-learning'], tagBySlug['architecture']],
      status: 'published',
      isFeatured: true,
      views: 1290,
      readTime: 5,
      publishedAt: new Date('2026-11-25T11:30:00Z'),
      seo: {
        metaTitle: 'Hybrid Search Pipelines for Enterprise Knowledge Bases',
        metaDescription: 'Improve technical search precision by combining lexical indexing and vector similarity.',
      },
    },
    {
      title: 'Building Responsive Web and Mobile Workflows With Shared API Contracts',
      slug: 'building-responsive-web-and-mobile-workflows-with-shared-api-contracts',
      excerpt:
        'Designing REST endpoints, pagination envelopes, and media upload pipelines that serve both desktop browsers and mobile clients cleanly.',
      content:
        '<h2>1. Consistent Pagination and Filtering</h2><p>Returning uniform metadata fields such as total counts, current page, and total pages lets both web tables and mobile infinite lists render accurately without client-side guesswork.</p><h2>2. Media Optimization Across Viewports</h2><p>Use responsive aspect ratios, lazy image loading, and validated upload limits so mobile readers on constrained networks receive fast page loads.</p><h2>3. Shared Validation Rules</h2><p>Mirror field length constraints and clear status messages between client forms and Express middleware.</p>',
      featuredImage: '/images/articles/web-mobile-dev.jpg',
      category: catBySlug['web-and-mobile-app-development'],
      author: authorByUsername['navinkumar'],
      tags: [tagBySlug['react'], tagBySlug['mobile-engineering'], tagBySlug['nodejs']],
      status: 'published',
      isFeatured: true,
      views: 1185,
      readTime: 4,
      publishedAt: new Date('2026-11-22T10:15:00Z'),
      seo: {
        metaTitle: 'Shared API Contracts for Web and Mobile Apps',
        metaDescription: 'Design REST APIs and responsive UIs that work reliably across desktop and mobile.',
      },
    },
    {
      title: 'Hardening Express.js APIs with Strict CORS, Helmet, and JWT Guards',
      slug: 'hardening-expressjs-apis-with-strict-cors-helmet-and-jwt-guards',
      excerpt:
        'A practical security checklist for MERN stack backends covering environment secrets, bearer token validation, and safe file upload filters.',
      content:
        '<h2>1. Explicit Cross-Origin Policies</h2><p>Production APIs should whitelist exact frontend origins from environment configuration rather than leaving wildcard access open across every route.</p><h2>2. Protecting Administrative Endpoints</h2><p>Every content mutation route must verify bearer tokens via middleware before touching MongoDB models, and password hashes should stay excluded from default queries.</p><h2>3. Safe File Uploads</h2><p>Validate both file extensions and MIME types, enforce maximum byte limits, and sanitize upload paths before persisting media.</p>',
      featuredImage: '/images/articles/cybersecurity.jpg',
      category: catBySlug['cybersecurity'],
      author: authorByUsername['sriram'],
      tags: [tagBySlug['cybersecurity'], tagBySlug['nodejs']],
      status: 'published',
      isFeatured: false,
      views: 980,
      readTime: 4,
      publishedAt: new Date('2026-11-18T14:00:00Z'),
      seo: {
        metaTitle: 'Hardening Express.js APIs with CORS and JWT',
        metaDescription: 'Essential security practices for Node.js and Express REST backends.',
      },
    },
    {
      title: 'Deploying Zero-Downtime MERN Workloads Across Vercel and Render',
      slug: 'deploying-zero-downtime-mern-workloads-across-vercel-and-render',
      excerpt:
        'Configuring production environment variables, health checks, MongoDB Atlas networking, and SPA rewrites for reliable cloud hosting.',
      content:
        '<h2>1. Separating Frontend and API Runtimes</h2><p>Serving static React bundles on a global CDN like Vercel while running the Express API on Render keeps builds independent and easy to scale.</p><h2>2. Health Checks and Cold Starts</h2><p>Expose a dedicated health endpoint that reports database readiness without crashing the process if an environment variable needs rotation.</p><h2>3. Client-Side Routing Rewrites</h2><p>Always configure SPA fallback rewrites on static hosts so direct visits to nested article URLs resolve cleanly.</p>',
      featuredImage: '/images/articles/cloud-computing.jpg',
      category: catBySlug['cloud-computing'],
      author: authorByUsername['mahesh'],
      tags: [tagBySlug['cloud-native'], tagBySlug['nodejs']],
      status: 'published',
      isFeatured: false,
      views: 1120,
      readTime: 5,
      publishedAt: new Date('2026-11-15T08:45:00Z'),
      seo: {
        metaTitle: 'Deploying MERN Applications on Vercel and Render',
        metaDescription: 'Production checklist for deploying React and Express apps with MongoDB Atlas.',
      },
    },
    {
      title: 'How Edge Caching and Lightweight Tooling Accelerate Modern Publishing',
      slug: 'how-edge-caching-and-lightweight-tooling-accelerate-modern-publishing',
      excerpt:
        'Exploring practical engineering innovations that shorten build times, reduce server latency, and improve reader retention on content platforms.',
      content:
        '<h2>1. Rethinking Publishing Latency</h2><p>Readers expect technical documentation and engineering blogs to load instantaneously regardless of region. Caching static assets close to users dramatically cuts time-to-first-byte.</p><h2>2. Incremental Improvements Over Full Rewrites</h2><p>Adopting focused upgrades—such as structured database indexes and lean CSS tokens—delivers measurable speed gains without disrupting active teams.</p>',
      featuredImage: '/images/articles/technology-innovation.jpg',
      category: catBySlug['technology-and-innovation'],
      author: authorByUsername['gokul'],
      tags: [tagBySlug['architecture'], tagBySlug['cloud-native']],
      status: 'published',
      isFeatured: false,
      views: 845,
      readTime: 3,
      publishedAt: new Date('2026-11-11T12:20:00Z'),
      seo: {
        metaTitle: 'Edge Caching and Lightweight Tooling in Publishing',
        metaDescription: 'Practical performance innovations for modern web publishing platforms.',
      },
    },
    {
      title: 'Measuring Developer Productivity Without Vanity Metrics',
      slug: 'measuring-developer-productivity-without-vanity-metrics',
      excerpt:
        'Why high-performing engineering organizations track deployment reliability, review turnaround, and defect recovery instead of raw commit counts.',
      content:
        '<h2>1. Moving Beyond Output Volume</h2><p>Counting lines of code or daily commits incentivizes fragmented changes rather than thoughtful architecture. Balanced teams look at lead time for changes and production stability.</p><h2>2. Documentation as a Force Multiplier</h2><p>Clear internal engineering blogs and post-incident writeups reduce onboarding friction and prevent teams from repeating solved mistakes.</p>',
      featuredImage: '/images/articles/industry-insights.jpg',
      category: catBySlug['industry-insights'],
      author: authorByUsername['yogesh'],
      tags: [tagBySlug['engineering-leadership']],
      status: 'published',
      isFeatured: false,
      views: 910,
      readTime: 3,
      publishedAt: new Date('2026-11-08T16:10:00Z'),
      seo: {
        metaTitle: 'Measuring Developer Productivity Effectively',
        metaDescription: 'How engineering leaders evaluate software delivery health and team clarity.',
      },
    },
    {
      title: 'Draft: Optimizing MongoDB Text Indexes for Multi-Field Search',
      slug: 'optimizing-mongodb-text-indexes-for-multi-field-search',
      excerpt:
        'Working notes on compound indexes, weighted text scoring, and query projection tuning in Mongoose schemas.',
      content:
        '<h2>1. Designing Weighted Text Indexes</h2><p>Assigning higher weights to article titles than body text helps relevant guides surface at the top of search results without complex external search clusters.</p>',
      featuredImage: '/images/articles/software-development.jpg',
      category: catBySlug['software-development'],
      author: authorByUsername['babumani'],
      tags: [tagBySlug['nodejs'], tagBySlug['architecture']],
      status: 'draft',
      isFeatured: false,
      views: 0,
      readTime: 2,
    },
    {
      title: 'Upcoming: Automated Schema Validation Benchmarks in Express 5',
      slug: 'upcoming-automated-schema-validation-benchmarks',
      excerpt:
        'Scheduled overview comparing request payload validation patterns and error formatting strategies for Node.js APIs.',
      content:
        '<h2>1. Consistent Validation Envelopes</h2><p>Returning field-level validation feedback simplifies frontend form error handling across complex CMS workflows.</p>',
      featuredImage: '/images/articles/technology-innovation.jpg',
      category: catBySlug['technology-and-innovation'],
      author: authorByUsername['gokul'],
      tags: [tagBySlug['nodejs']],
      status: 'scheduled',
      scheduledAt: new Date('2027-01-15T09:00:00Z'),
      isFeatured: false,
      views: 0,
      readTime: 2,
    },
  ];

  for (const art of articleDefs) {
    await Article.findOneAndUpdate(
      { slug: art.slug },
      { $set: art },
      { upsert: true, new: true, runValidators: true }
    );
  }
  console.log(`[Articles] Upserted ${articleDefs.length} NOKO Tech articles.`);

  // 7. Safely remove only the outdated sample records
  const removedArticles = await Article.deleteMany({ slug: { $in: OLD_ARTICLE_SLUGS } });
  const removedAuthors = await Author.deleteMany({ name: { $in: OLD_AUTHOR_NAMES } });
  console.log(
    `[Cleanup] Removed ${removedArticles.deletedCount} outdated sample articles and ${removedAuthors.deletedCount} outdated sample authors.`
  );

  process.exit(0);
}

syncData().catch((err) => {
  console.error('[Sync Error]:', err);
  process.exit(1);
});
