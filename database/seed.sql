-- ============================================================================
-- Kavin Portfolio — Seed Data
-- ============================================================================

USE `kavin_portfolio`;

INSERT INTO `profile` (
  `id`, `full_name`, `tagline`, `headline`, `bio`, `location`, `email`,
  `availability_status`, `github_url`, `linkedin_url`, `instagram_url`, `resume_url`,
  `years_experience`, `projects_completed`, `happy_clients`
) VALUES (
  1,
  'Kavin',
  'Full-Stack Engineer & UI Architect',
  'Crafting resilient web systems and editorial digital experiences.',
  'I partner with founders and product teams to design and engineer fast, memorable web applications—bridging refined Next.js interfaces with rock-solid PHP & MySQL architectures.',
  'Bengaluru, India',
  'kavinrajk238@gmail.com',
  'Available for Q1/Q2 2027 collaborations',
  'https://github.com/kavin-dev',
  'https://www.linkedin.com/in/kavinraj-k-3299b63a1',
  'https://www.instagram.com/s_k.kavin',
  '#contact',
  5,
  34,
  22
) ON DUPLICATE KEY UPDATE
  `full_name` = VALUES(`full_name`),
  `tagline` = VALUES(`tagline`),
  `headline` = VALUES(`headline`),
  `bio` = VALUES(`bio`);

INSERT INTO `projects` (
  `slug`, `title`, `subtitle`, `description`, `full_case_study`, `category`,
  `tech_stack`, `live_url`, `repo_url`, `gradient_from`, `gradient_to`, `metrics`, `featured`, `sort_order`
) VALUES
(
  'velora-commerce-engine',
  'Velora Commerce Engine',
  'Headless multi-vendor storefront with real-time inventory sync',
  'A high-conversion luxury retail platform built with Next.js App Router on the edge and a custom PHP 8 + MySQL transactional ledger handling thousands of concurrent checkouts.',
  'Architected a decoupled storefront delivering sub-120ms TTFB across global regions. Designed row-level locking in MySQL InnoDB for flash-sale inventory reservations, alongside an intuitive vendor analytics studio.',
  'Full-Stack',
  JSON_ARRAY('Next.js', 'TypeScript', 'PHP 8', 'MySQL', 'Tailwind CSS', 'Redis'),
  'https://velora.example.com',
  'https://github.com/kavin-dev/velora-commerce',
  '#6366f1',
  '#06b6d4',
  JSON_ARRAY('99.98% Uptime', '115ms Avg TTFB', '+42% Conversion'),
  1,
  1
),
(
  'pulseboard-telemetry',
  'PulseBoard Studio',
  'Real-time SaaS analytics & revenue observability suite',
  'Interactive financial and product telemetry dashboard transforming raw MySQL event streams into fluid visual stories with custom SVG charting and role-based workspaces.',
  'Led both interface design and query optimization. Indexed composite time-series tables in MySQL to cut P95 reporting latency from 2.4s down to 95ms while delivering a zero-clutter dark studio UI.',
  'Frontend',
  JSON_ARRAY('Next.js', 'React', 'TypeScript', 'Framer Motion', 'PHP API'),
  'https://pulseboard.example.com',
  'https://github.com/kavin-dev/pulseboard',
  '#ec4899',
  '#f59e0b',
  JSON_ARRAY('95ms P95 Query', '50k+ Daily Events', '4.9/5 UX Score'),
  1,
  2
),
(
  'aether-design-system',
  'Aether UI System',
  'Accessible token-driven component architecture for product teams',
  'A comprehensive multi-brand design system with 45+ accessible primitives, automated contrast auditing, and live interactive documentation built in TypeScript.',
  'Standardized typography, elevation, and motion curves across four flagship web products, reducing front-end delivery time by 35% and achieving WCAG 2.1 AA compliance out of the box.',
  'UI/UX',
  JSON_ARRAY('TypeScript', 'Tailwind CSS', 'Radix Primitives', 'Figma Tokens', 'Storybook'),
  'https://aether.example.com',
  'https://github.com/kavin-dev/aether-ui',
  '#10b981',
  '#3b82f6',
  JSON_ARRAY('45+ Components', '100% WCAG AA', '35% Faster Shipping'),
  1,
  3
),
(
  'chronos-booking-core',
  'Chronos Booking Core',
  'High-throughput appointment & clinic scheduling API',
  'Fault-tolerant PHP 8 REST engine backed by MySQL with timezone-aware slot generation, automated reminders, and conflict-free calendar synchronization.',
  'Built an atomic reservation pipeline preventing double bookings under burst traffic, complete with webhook signing, audit trails, and a clean admin portal.',
  'Backend',
  JSON_ARRAY('PHP 8.2', 'MySQL 8', 'PDO', 'REST API', 'Docker'),
  'https://chronos.example.com',
  'https://github.com/kavin-dev/chronos-core',
  '#8b5cf6',
  '#ec4899',
  JSON_ARRAY('12k+ Bookings/mo', '0 Double-Bookings', '18ms API Latency'),
  0,
  4
),
(
  'lumina-editorial-cms',
  'Lumina Editorial CMS',
  'Bespoke publishing workspace for independent digital magazines',
  'Minimalist distraction-free publishing suite featuring live MDX previews, scheduled releases, and SEO metadata orchestration powered by Next.js & PHP.',
  'Crafted a split-pane editorial workflow with instant draft previews, revision snapshots in MySQL, and automatic OpenGraph card generation.',
  'Full-Stack',
  JSON_ARRAY('Next.js', 'TypeScript', 'PHP', 'MySQL', 'Tailwind CSS'),
  'https://lumina.example.com',
  'https://github.com/kavin-dev/lumina-cms',
  '#f43f5e',
  '#8b5cf6',
  JSON_ARRAY('98 Lighthouse', '3x Author Velocity', 'Zero-Downtime Deploys'),
  0,
  5
);

INSERT INTO `skills` (`name`, `category`, `proficiency`, `years_used`, `sort_order`) VALUES
('Next.js & React', 'Frontend', 96, '4+ yrs', 1),
('TypeScript (TSX)', 'Frontend', 95, '4+ yrs', 2),
('Tailwind CSS & Motion', 'Frontend', 94, '4+ yrs', 3),
('UI/UX Architecture', 'Frontend', 90, '5 yrs', 4),
('PHP 8+ (REST & OOP)', 'Backend', 93, '5 yrs', 1),
('RESTful API Design', 'Backend', 94, '5 yrs', 2),
('Auth & Security (JWT/PDO)', 'Backend', 90, '4+ yrs', 3),
('Node.js Tooling', 'Backend', 86, '3+ yrs', 4),
('MySQL 8 & Query Tuning', 'Database & Cloud', 92, '5 yrs', 1),
('Schema & Index Design', 'Database & Cloud', 91, '5 yrs', 2),
('Docker & Nginx', 'Database & Cloud', 84, '3 yrs', 3),
('Git & CI/CD Workflows', 'Database & Cloud', 90, '5 yrs', 4);

INSERT INTO `experiences` (`role`, `company`, `location`, `period`, `is_current`, `summary`, `highlights`, `sort_order`) VALUES
(
  'Senior Full-Stack Engineer',
  'Northstar Digital Studio',
  'Bengaluru / Remote',
  '2024 — Present',
  1,
  'Leading architecture for client-facing Next.js web platforms and high-reliability PHP/MySQL microservices.',
  JSON_ARRAY(
    'Architected 8+ production Next.js + PHP/MySQL platforms with sub-150ms response times',
    'Built an internal design system that halved UI turnaround across client engagements',
    'Mentored 4 engineers on TypeScript strictness, SQL indexing, and accessible UI craft'
  ),
  1
),
(
  'Full-Stack Web Developer',
  'Kinetix Labs',
  'Chennai, India',
  '2022 — 2024',
  0,
  'Engineered B2B SaaS dashboards, billing integrations, and custom MySQL reporting pipelines.',
  JSON_ARRAY(
    'Migrated legacy server-rendered views to a typed Next.js frontend backed by clean PHP JSON APIs',
    'Reduced database report generation time by 78% via composite indexing and query refactoring',
    'Implemented automated contact, CRM lead routing, and webhook verification services'
  ),
  2
),
(
  'UI Engineer & PHP Developer',
  'Studio Craftworks',
  'Coimbatore, India',
  '2021 — 2022',
  0,
  'Crafted bespoke brand websites, interactive landing experiences, and custom CMS backends.',
  JSON_ARRAY(
    'Delivered 14 responsive client websites with 95+ Lighthouse performance scores',
    'Developed reusable PHP PDO CRUD modules and MySQL backup automation scripts'
  ),
  3
);
