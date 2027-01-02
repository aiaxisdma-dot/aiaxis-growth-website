import type { ServiceSlug } from '../lib/routing';
import type { EventItem } from '../lib/events';

export const BRAND_MEDIA = {
  studioInterior: '/assets/webp/about_studio.webp',
  brandConcept: '/assets/webp/brand_concept.webp',
  digitalMarketing: '/assets/webp/stack_convert_marketing.webp',
  serviceMarketing: '/assets/webp/service_marketing.webp',
  aiAutomation: '/assets/webp/stack_automate_ai.webp',
  serviceAutomation: '/assets/webp/service_automation.webp',
  webShowcase: '/assets/webp/stack_build_web.webp',
  webOptimization: '/assets/webp/stack_optimize_speed.webp',
  strategyBoard: '/assets/webp/service_web_dev.webp',
  seoAnalytics: '/assets/webp/stack_rank_seo.webp',
  editorialDesk: '/assets/webp/service_seo_search.webp',
  creativeShoot: '/assets/webp/service_creative_shoot.webp',
  productionMonitor: '/assets/webp/work_creative_production.webp',
  leadGeneration: '/assets/webp/service_lead_gen.webp',
  workWebDemo: '/assets/webp/work_web_demo.webp',
  workWorkflowDemo: '/assets/webp/work_workflow_demo.webp',
  workSeoFramework: '/assets/webp/work_seo_framework.webp',
  workLeadPipeline: '/assets/webp/work_lead_pipeline.webp',
  serviceWebDev: '/assets/webp/service_web_dev.webp',
  serviceSeoSearch: '/assets/webp/service_seo_search.webp',
  ecommerceDemo: '/assets/webp/work_ecommerce_demo.webp',
  founderPortrait: '/assets/webp/founder_portrait.webp',
  heroPhoto: '/assets/webp/hero_founder_led.webp',
} as const;

export const SITE_INFO = {
  name: 'AiAxis',
  positioning: 'Digital Growth Agency',
  tagline: 'Build → Optimize → Rank → Convert → Automate',
  founder: 'B Maalik',
  founderRole: 'Founder & Digital Growth Strategist',
  website: 'https://aiaxisdma.com',
  email: 'aiaxisdma@gmail.com',
  whatsappDisplay: '+92 330 4062910',
  whatsappIntl: '923304062910',
  founderMessage:
    'My goal is to help businesses build a stronger digital presence through practical strategies, modern technology and solutions that support long-term growth.',
} as const;

export type SocialPlatform =
  | 'facebook'
  | 'instagram'
  | 'tiktok'
  | 'threads'
  | 'x'
  | 'linkedin'
  | 'youtube';

export interface SocialLinkItem {
  id: SocialPlatform;
  label: string;
  handle: string;
  url: string;
}

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'facebook',
    label: 'Facebook',
    handle: 'Aiaxis1',
    url: 'https://www.facebook.com/Aiaxis1',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@aiaxis1',
    url: 'https://www.instagram.com/aiaxis1/',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    handle: '@aiaxis1',
    url: 'https://www.tiktok.com/@aiaxis1',
  },
  {
    id: 'threads',
    label: 'Threads',
    handle: '@aiaxis1',
    url: 'https://www.threads.com/@aiaxis1',
  },
  {
    id: 'x',
    label: 'X (Twitter)',
    handle: '@aiaxisdma',
    url: 'https://x.com/aiaxisdma',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'aiaxis',
    url: 'https://www.linkedin.com/in/aiaxis',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    handle: '@aiaxisdma',
    url: 'https://www.youtube.com/channel/UCTke127k8695_k3H3THvcVA',
  },
];

export const MAIN_NAV = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about/' },
  { label: 'Services', path: '/services/', hasDropdown: true },
  { label: 'Portfolio', path: '/portfolio/' },
  { label: 'Events', path: '/events/' },
  { label: 'Founder', path: '/founder/' },
  { label: 'Contact', path: '/contact/' },
] as const;

export interface ServiceItem {
  index: string;
  slug: ServiceSlug;
  title: string;
  shortTitle: string;
  summary: string;
  intro: string;
  accent: 'navy' | 'royal' | 'bright' | 'lime';
  heroImage: string;
  heroImageAlt: string;
  layoutVariant:
    | 'split-editorial'
    | 'blueprint-dark'
    | 'device-monograph'
    | 'search-index'
    | 'reel-gallery'
    | 'outreach-pipeline';
  included: string[];
  problems: { title: string; detail: string }[];
  approach: { step: string; title: string; detail: string }[];
  suitableFor: string[];
  faqs: { question: string; answer: string }[];
}

export const CORE_SERVICES: ServiceItem[] = [
  {
    index: '01',
    slug: 'digital-marketing-social-media',
    title: 'Digital Marketing & Social Media',
    shortTitle: 'Digital Marketing',
    summary:
      'Consistent brand presence, targeted social campaigns, and sharp visual identity built to capture attention and convert followers into real enquiries.',
    intro:
      'Small businesses rarely struggle because their offer lacks value — they struggle because their online presence looks inconsistent or disconnected from how customers actually discover them. We align your brand voice, social channels, and paid campaigns around measurable enquiries.',
    accent: 'royal',
    heroImage: BRAND_MEDIA.serviceMarketing,
    heroImageAlt:
      'Strategist arranging printed campaign grid cards beside a tablet, smartphone, and navy strategy notebook on an oak desk',
    layoutVariant: 'split-editorial',
    included: [
      'Social Media Management',
      'Facebook Marketing',
      'Instagram Marketing',
      'LinkedIn Marketing',
      'TikTok Marketing',
      'Paid Advertising',
      'Branding',
      'Graphic Design',
    ],
    problems: [
      {
        title: 'Inconsistent posting with no direction',
        detail: 'Publishing random updates leaves audiences unsure what your business offers or why they should reach out.',
      },
      {
        title: 'Ad budgets spent without clear enquiry paths',
        detail: 'Running boosted posts without focused audience targeting or clean landing steps wastes spend quickly.',
      },
      {
        title: 'Disconnected visual identity',
        detail: 'Mismatched graphics across Facebook, Instagram, LinkedIn, and TikTok weaken trust before a conversation begins.',
      },
    ],
    approach: [
      {
        step: '01',
        title: 'Channel & Brand Audit',
        detail: 'Review existing profiles, audience fit, messaging gaps, and visual consistency.',
      },
      {
        step: '02',
        title: 'Identity & Content System',
        detail: 'A cohesive visual grid and practical monthly posting plan tailored to your active platforms.',
      },
      {
        step: '03',
        title: 'Targeted Campaigns',
        detail: 'Structured organic storytelling supported by focused paid advertising where demand exists.',
      },
      {
        step: '04',
        title: 'Review & Refine',
        detail: 'Evaluate engagement, enquiry quality, and creative response to sharpen each cycle.',
      },
    ],
    suitableFor: [
      'Retail & Local Businesses',
      'Restaurants & Hospitality',
      'Clinics & Healthcare',
      'Real Estate Agencies',
      'E-commerce Brands',
      'Startups',
    ],
    faqs: [
      {
        question: 'Do we need to be active on every social platform?',
        answer: 'No. We focus first on the platforms where your buyers spend time — Instagram and TikTok for local retail or food, and LinkedIn for B2B services and export businesses.',
      },
      {
        question: 'Can you handle both branding visuals and ongoing posting?',
        answer: 'Yes. Branding, graphic design, social media management, and paid campaign creatives are planned together so your channels stay cohesive.',
      },
      {
        question: 'How is pricing structured for social media?',
        answer: 'Scope depends on how many platforms, monthly creatives, and ad campaigns you need. Share your goals on the Contact page for a tailored proposal.',
      },
    ],
  },
  {
    index: '02',
    slug: 'ai-automation-chatbots',
    title: 'AI Automation & Chatbots',
    shortTitle: 'AI Automation',
    summary:
      'Responsive WhatsApp AI chatbots and smart workflow automation that greet leads instantly, answer repeat questions, and save daily team hours.',
    intro:
      'Every unanswered WhatsApp message or delayed enquiry reply risks losing an interested customer. AiAxis builds fast, reliable automation flows that capture essential details instantly and hand qualified conversations straight to your team.',
    accent: 'lime',
    heroImage: BRAND_MEDIA.serviceAutomation,
    heroImageAlt:
      'Minimalist studio reception desk with a sleek tablet displaying clean automated chat reply cards in natural daylight',
    layoutVariant: 'blueprint-dark',
    included: [
      'WhatsApp AI Chatbots',
      'AI-Based Customer Support',
      'Automated Customer Enquiries',
      'Workflow Automation',
      'Business Process Automation',
    ],
    problems: [
      {
        title: 'Slow responses after business hours',
        detail: 'Customers message at night or on weekends and move on when no one replies for hours.',
      },
      {
        title: 'Teams buried in repetitive questions',
        detail: 'Staff repeatedly copy-paste pricing basics, locations, timings, and booking steps.',
      },
      {
        title: 'Manual enquiry tracking between tools',
        detail: 'Leads get forgotten across WhatsApp chats, emails, and spreadsheets with no follow-up system.',
      },
    ],
    approach: [
      {
        step: '01',
        title: 'Map Your Conversation Flow',
        detail: 'Document frequent customer questions, booking steps, and escalation rules.',
      },
      {
        step: '02',
        title: 'Design Guardrailed Responses',
        detail: 'Clear prompts, structured reply menus, and instant human handoff whenever nuance matters.',
      },
      {
        step: '03',
        title: 'Connect Enquiry Workflows',
        detail: 'Link website forms, WhatsApp enquiries, sheets, or CRM notifications so nothing slips through.',
      },
      {
        step: '04',
        title: 'Test & Improve Accuracy',
        detail: 'Verify real dialogue edge cases before launch and refine replies from real enquiries.',
      },
    ],
    suitableFor: [
      'Clinics & Healthcare',
      'Real Estate Teams',
      'Education Institutes',
      'Restaurants & Delivery',
      'E-commerce Stores',
      'Service Businesses',
    ],
    faqs: [
      {
        question: 'Will a chatbot replace my team completely?',
        answer: 'No. The goal is to handle common questions, capture enquiry details instantly, and hand genuine conversations to your staff cleanly.',
      },
      {
        question: 'Can it work with WhatsApp enquiries from my website?',
        answer: 'Yes. We design connected paths where website visitors launch a structured WhatsApp enquiry directly into your workflow.',
      },
      {
        question: 'What if a customer asks something unusual?',
        answer: 'We always build a polite fallback that gathers their question and alerts a team member rather than guessing.',
      },
    ],
  },
  {
    index: '03',
    slug: 'web-design-development',
    title: 'Web Design & Development',
    shortTitle: 'Web Design',
    summary:
      'Distinctive, high-speed, mobile-ready business websites and editable WordPress builds structured so you can update everything with zero lock-in.',
    intro:
      'Your website should act as your sharpest digital asset. We pair bold modern visual hierarchy with clean speed, mobile responsiveness, and editable WordPress / Elementor architecture so your team manages content effortlessly.',
    accent: 'navy',
    heroImage: BRAND_MEDIA.serviceWebDev,
    heroImageAlt:
      'Web developer workstation with laptop code editor and widescreen monitor showing deep navy and royal blue responsive website layouts',
    layoutVariant: 'device-monograph',
    included: [
      'Business Website Development',
      'WordPress Website Development',
      'Elementor Website Design',
      'E-commerce Website Development',
      'Website Redesign',
      'Website Optimization',
    ],
    problems: [
      {
        title: 'Outdated templates that blend in',
        detail: 'Generic layouts make credible businesses look interchangeable or unestablished.',
      },
      {
        title: 'Slow mobile loading and clunky navigation',
        detail: 'Mobile visitors leave fast when menus wrap awkwardly or heavy assets stall rendering.',
      },
      {
        title: 'Sites locked behind developers',
        detail: 'You should be able to edit headings, images, services, and portfolio projects right inside WordPress.',
      },
    ],
    approach: [
      {
        step: '01',
        title: 'Structure & Wireframing',
        detail: 'Clear sitemap, conversion flow, and hierarchy built around what visitors need first.',
      },
      {
        step: '02',
        title: 'Modern Visual Direction',
        detail: 'Expressive typography, balanced whitespace, and tailored desktop-to-mobile layouts.',
      },
      {
        step: '03',
        title: 'Editable WordPress & Elementor Build',
        detail: 'Clean Astra Free + Elementor Free compatible components with global colors and typography.',
      },
      {
        step: '04',
        title: 'Speed, SEO & Handover',
        detail: 'Responsive QA, image optimization, semantic headings, and practical editing guidance.',
      },
    ],
    suitableFor: [
      'Small Businesses',
      'Professional Services',
      'Manufacturing & Export',
      'E-commerce Retailers',
      'Real Estate & Education',
      'Website Redesigns',
    ],
    faqs: [
      {
        question: 'Can I edit text and images myself after launch?',
        answer: 'Yes. WordPress builds use Astra and Elementor global design systems so headings, photos, services, and pages stay editable from your dashboard.',
      },
      {
        question: 'Do you redesign existing websites that feel outdated?',
        answer: 'Yes. We restructure legacy websites for sharper modern design, faster mobile loading, and clearer enquiry paths.',
      },
      {
        question: 'Will my website work smoothly on mobile phones?',
        answer: 'Every layout is designed across desktop, laptop, tablet, and mobile screens with clear contrast and comfortable tap targets.',
      },
    ],
  },
  {
    index: '04',
    slug: 'seo-ai-search-optimization',
    title: 'SEO & AI Search Optimization',
    shortTitle: 'SEO & AI Search',
    summary:
      'Sharp local SEO, technical site audits, clean on-page structure, and AI search visibility so buyers find accurate answers about your business.',
    intro:
      'Search discovery now spans Google results, Google Maps local listings, and AI-assisted answer engines. We eliminate technical friction, optimize your Google Business Profile, and structure pages clearly for both search crawlers and real people.',
    accent: 'bright',
    heroImage: BRAND_MEDIA.serviceSeoSearch,
    heroImageAlt:
      'Search strategist analyzing organic traffic trends and keyword visibility charts on a widescreen monitor in a sunlit studio',
    layoutVariant: 'search-index',
    included: [
      'Local SEO',
      'Google Business Profile Optimization',
      'Technical SEO Audits',
      'On-Page SEO',
      'Website SEO Optimization',
      'AI Search Visibility',
    ],
    problems: [
      {
        title: 'Invisible when local customers search',
        detail: 'An incomplete Google Business Profile or thin service pages keep nearby buyers from discovering you.',
      },
      {
        title: 'Hidden technical issues hurting crawlability',
        detail: 'Broken headings, heavy unoptimized media, slow pages, and indexing errors quietly suppress visibility.',
      },
      {
        title: 'Content written without clear structure',
        detail: 'Modern search and AI tools favor clear entity definitions, direct answers, and trustworthy service details.',
      },
    ],
    approach: [
      {
        step: '01',
        title: 'Technical & Local Baseline Audit',
        detail: 'Inspect site architecture, heading order, speed bottlenecks, indexing health, and local listings.',
      },
      {
        step: '02',
        title: 'Intent & Page Mapping',
        detail: 'Organize service pages around real customer questions instead of repetitive keyword stuffing.',
      },
      {
        step: '03',
        title: 'On-Page & Profile Optimization',
        detail: 'Refine titles, meta descriptions, internal links, and Google Business Profile accuracy.',
      },
      {
        step: '04',
        title: 'AI Search Clarity & Care',
        detail: 'Keep factual pages concise, well-structured, and ready for modern search summaries.',
      },
    ],
    suitableFor: [
      'Clinics & Healthcare',
      'Retail & Local Shops',
      'Restaurants',
      'Professional Services',
      'Real Estate',
      'Manufacturing & Export',
    ],
    faqs: [
      {
        question: 'Can you guarantee a #1 ranking on Google?',
        answer: 'No honest agency can guarantee specific rankings because search algorithms evolve constantly. We focus on clean technical foundations, helpful content, and steady local optimization.',
      },
      {
        question: 'What is AI search visibility?',
        answer: 'It means structuring your website copy, FAQs, and business details clearly so AI-powered search summaries understand and represent what your business offers accurately.',
      },
      {
        question: 'Is Local SEO included for small businesses?',
        answer: 'Yes. Local SEO and Google Business Profile optimization are core parts of helping nearby customers call, visit, or message you.',
      },
    ],
  },
  {
    index: '05',
    slug: 'content-creative-production',
    title: 'Content & Creative Production',
    shortTitle: 'Creative Production',
    summary:
      'High-impact video editing, motion graphics, promotional videos, and campaign visuals that stop the scroll and sharpen your brand.',
    intro:
      'Great strategy needs visual punch to hold attention. We produce crisp video edits, kinetic motion pieces, social creatives, and marketing campaign visuals crafted directly around your brand palette and business offer.',
    accent: 'navy',
    heroImage: BRAND_MEDIA.creativeShoot,
    heroImageAlt:
      'Creative director adjusting a cinema camera on a tripod aimed at a minimalist product shoot with softbox diffuser and navy backdrop',
    layoutVariant: 'reel-gallery',
    included: [
      'Video Editing',
      'Motion Graphics',
      'Promotional Videos',
      'Social Media Creatives',
      'Graphic Design',
      'Marketing Campaign Visuals',
    ],
    problems: [
      {
        title: 'Raw footage sitting unused',
        detail: 'Short clips filmed on phones never become sharp, paced promotional videos ready to publish.',
      },
      {
        title: 'Visuals that disappear in busy feeds',
        detail: 'Overused templates make announcements easy to scroll right past without reading.',
      },
      {
        title: 'Slow turnaround before launches',
        detail: 'Seasonal offers and product drops lose momentum when campaign visuals arrive late or off-brand.',
      },
    ],
    approach: [
      {
        step: '01',
        title: 'Creative Brief & Hook',
        detail: 'Clarify the single message, target format (reel, story, banner, web), and desired action.',
      },
      {
        step: '02',
        title: 'Visual Direction & Grid',
        detail: 'Apply official brand colors, bold typography, and clear visual contrast to every frame.',
      },
      {
        step: '03',
        title: 'Edit, Animate & Export',
        detail: 'Tight pacing, crisp motion graphics, clean audio, and aspect ratios sized for each channel.',
      },
      {
        step: '04',
        title: 'Campaign Rollout Pack',
        detail: 'Deliver organized graphic sets ready for social feeds, ads, websites, and presentations.',
      },
    ],
    suitableFor: [
      'E-commerce Brands',
      'Restaurants & Food',
      'Retail & Local Shops',
      'Product Startups',
      'Education Institutes',
      'Real Estate Developments',
    ],
    faqs: [
      {
        question: 'Can you edit footage we film on smartphones?',
        answer: 'Yes. With clean daylight and simple framing guidance, smartphone clips edit cleanly into punchy promotional videos with motion graphics and captions.',
      },
      {
        question: 'Do you design single campaign assets or ongoing sets?',
        answer: 'Both options are available depending on whether you are launching a promotion or need steady monthly creatives.',
      },
      {
        question: 'Which formats do you deliver?',
        answer: 'Assets are exported properly for vertical video platforms, square and portrait social feeds, widescreen websites, and ad placements.',
      },
    ],
  },
  {
    index: '06',
    slug: 'lead-generation-outreach',
    title: 'Lead Generation & Outreach',
    shortTitle: 'Lead Generation',
    summary:
      'Focused business prospecting, verified lead research, tailored outreach campaigns, and guest blogging outreach workflows built for real replies.',
    intro:
      'Waiting passively for inbound traffic slows growth. We build curated, respectful prospecting lists, research actual business fit, craft concise outreach campaigns, and run structured digital PR and guest blogging outreach workflows — zero spam blasts.',
    accent: 'royal',
    heroImage: BRAND_MEDIA.leadGeneration,
    heroImageAlt:
      'Business founder and growth consultant in focused B2B strategy discussion across a sunlit wooden meeting table with laptop and notes',
    layoutVariant: 'outreach-pipeline',
    included: [
      'Business Prospecting',
      'Lead Research',
      'Outreach Campaigns',
      'Guest Blogging Outreach',
      'Digital PR & Outreach Workflows',
    ],
    problems: [
      {
        title: 'Unfocused contact lists with poor fit',
        detail: 'Messaging broad, unresearched lists wastes effort and weakens your sender reputation.',
      },
      {
        title: 'No structured follow-up workflow',
        detail: 'Promising conversations go cold simply because outreach stops after one note.',
      },
      {
        title: 'Generic pitches that get ignored',
        detail: 'Decision-makers ignore template blasts that fail to reflect their real business needs.',
      },
    ],
    approach: [
      {
        step: '01',
        title: 'Define Ideal Prospect Criteria',
        detail: 'Clarify sector, geography, company profile, and the problem your offer solves.',
      },
      {
        step: '02',
        title: 'Verified Lead Research',
        detail: 'Organize clean prospect sheets with real business context before outreach begins.',
      },
      {
        step: '03',
        title: 'Tailored Outreach Sequencing',
        detail: 'Write concise, human-sounding introductions built for B2B partnerships or editorial placements.',
      },
      {
        step: '04',
        title: 'Editorial & PR Workflow Tracking',
        detail: 'Manage outreach replies, guest blogging outreach pitches, and digital PR follow-ups cleanly.',
      },
    ],
    suitableFor: [
      'Manufacturing & Export',
      'Professional Services',
      'B2B Startups',
      'Consultancies',
      'Education Providers',
      'Growing Service Brands',
    ],
    faqs: [
      {
        question: 'Is this a public guest post marketplace or publisher directory?',
        answer: 'No. AiAxis does not operate a marketplace or publisher directory. Guest blogging outreach and digital PR are managed strictly as tailored agency outreach workflows.',
      },
      {
        question: 'How do you keep outreach respectful and relevant?',
        answer: 'We prioritize smaller, well-researched prospect lists and concise, human messages over high-volume spam blasts.',
      },
      {
        question: 'Can lead generation connect with our website or WhatsApp?',
        answer: 'Yes. Replies and qualified prospects can route directly into your preferred follow-up sheet, inbox, or WhatsApp workflow.',
      },
    ],
  },
];

export const WHY_AIAXIS = [
  {
    index: '01',
    title: 'All six digital disciplines under one roof',
    detail: 'Websites, social marketing, SEO, creative production, outreach, and AI automation aligned in one focused plan.',
  },
  {
    index: '02',
    title: 'Built for real business outcomes',
    detail: 'Every layout, visual, and workflow starts from one question: how does this turn attention into genuine enquiries?',
  },
  {
    index: '03',
    title: 'Modern tools & creative technology',
    detail: 'Clean WordPress systems, sharp visual production, AI search readiness, and practical automation that save time.',
  },
  {
    index: '04',
    title: 'Straightforward communication',
    detail: 'Direct updates, plain language, and honest timelines — no inflated jargon or hidden complexity.',
  },
  {
    index: '05',
    title: 'Flexible scope as you scale',
    detail: 'Start with a single priority — like a website redesign or WhatsApp enquiry flow — and expand when ready.',
  },
  {
    index: '06',
    title: 'Long-term asset ownership',
    detail: 'Editable sites, brand systems, and workflows your business actually owns and controls.',
  },
];

export const PROCESS_STEPS = [
  {
    index: '01',
    title: 'Discover',
    verb: 'Understand',
    summary: 'Learn your business model, audience, current channels, and sharpest growth priorities.',
  },
  {
    index: '02',
    title: 'Plan',
    verb: 'Structure',
    summary: 'Map page flow, visual direction, search focus, and realistic workflow steps before building.',
  },
  {
    index: '03',
    title: 'Build',
    verb: 'Create',
    summary: 'Design and assemble your website, creative visuals, campaigns, outreach lists, or AI automation.',
  },
  {
    index: '04',
    title: 'Optimize',
    verb: 'Sharpen',
    summary: 'Tune mobile speed, clarity, search hygiene, and enquiry friction so every step feels effortless.',
  },
  {
    index: '05',
    title: 'Grow',
    verb: 'Scale',
    summary: 'Keep momentum moving with clear reporting, smart updates, and practical ongoing improvements.',
  },
];

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  projectType: 'Demo Project' | 'Concept Study' | 'Client Work';
  summary: string;
  fullBrief: string;
  services: string[];
  image: string;
  imageAlt: string;
  deliverables: string[];
  notes: string;
}

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'floating-web-system-demo',
    title: 'Next-Gen Agency & Service Web System',
    category: 'Web Design',
    projectType: 'Demo Project',
    summary: 'Layered modern web interface pairing bold cobalt blocks, crisp typography, and electric lime accents for fast mobile conversion.',
    fullBrief:
      'A demonstration design system showing how modern small businesses can move away from dated flat templates toward bold, memorable, editable WordPress / Elementor layouts.',
    services: ['Web Design & Development', 'Elementor Website Design', 'Website Optimization'],
    image: BRAND_MEDIA.workWebDemo,
    imageAlt: 'Minimalist agency workstation monitor displaying a modern navy, royal blue, and white business website',
    deliverables: ['Responsive hero architecture', 'Modern Bento service grid', 'Global typography & color system', 'Mobile-first navigation'],
    notes: 'Internal demo project created by AiAxis. Not an external client engagement.',
  },
  {
    id: 'ai-neural-workflow-demo',
    title: 'Automated WhatsApp & Enquiry Engine',
    category: 'AI Automation',
    projectType: 'Demo Project',
    summary: 'Visual architecture concept illustrating instant lead greetings, guided intake routing, and reliable human handoff.',
    fullBrief:
      'A practical workflow blueprint engineered for service businesses, clinics, and retailers who want fast 24/7 enquiry capture without losing the human touch.',
    services: ['WhatsApp AI Chatbots', 'Automated Customer Enquiries', 'Workflow Automation'],
    image: BRAND_MEDIA.workWorkflowDemo,
    imageAlt: 'Small-business owner reviewing an automated enquiry dashboard on a laptop beside a sunlit window',
    deliverables: ['Conversation decision flow', 'Guardrailed FAQ replies', 'Escalation & handoff triggers', 'Enquiry capture structure'],
    notes: 'Workflow demonstration blueprint — configured individually for each business channel.',
  },
  {
    id: 'kinetic-brand-motion-demo',
    title: 'Social & Campaign Visual Direction',
    category: 'Creative Production',
    projectType: 'Concept Study',
    summary: 'High-contrast video editing and art direction built for social campaigns, launch promos, and brand reels.',
    fullBrief:
      'Explores bold editorial pacing, deep navy depth, vibrant royal blue saturation, and disciplined chartreuse lime highlights to help brands stand out in crowded social feeds.',
    services: ['Motion Graphics', 'Digital Marketing & Social Media', 'Marketing Campaign Visuals'],
    image: BRAND_MEDIA.productionMonitor,
    imageAlt: 'Studio color-grading monitor showing navy, blue, and lime campaign bars beside a cinema lens and notebook',
    deliverables: ['Campaign key visuals', 'Motion storyboard pacing', 'Social safe-zone layouts', 'Brand color contrast presets'],
    notes: 'Internal visual direction study — zero fabricated client metrics.',
  },
  {
    id: 'optical-seo-framework-demo',
    title: 'Search & AI Discovery Clarity Blueprint',
    category: 'SEO & Search',
    projectType: 'Concept Study',
    summary: 'Structured search clarity concept covering local SEO foundations, clean technical audits, and AI search readability.',
    fullBrief:
      'Demonstrates how clean URL taxonomy, crisp heading hierarchy, direct FAQs, and complete Google Business Profile metadata help search engines and AI answers understand a business accurately.',
    services: ['Local SEO', 'Technical SEO Audits', 'AI Search Visibility'],
    image: BRAND_MEDIA.workSeoFramework,
    imageAlt: 'Printed website sitemap diagram beside a tablet showing a structured search hierarchy checklist',
    deliverables: ['Site hierarchy map', 'On-page heading checklist', 'Local profile audit sheet', 'AI-readable FAQ framework'],
    notes: 'Internal methodology demonstration — no fabricated ranking claims.',
  },
  {
    id: 'growth-outreach-system-demo',
    title: 'Precision B2B Outreach Architecture',
    category: 'Lead Generation',
    projectType: 'Concept Study',
    summary: 'Focused prospecting and guest blogging outreach workflow emphasizing fit and relevance over bulk spam lists.',
    fullBrief:
      'Maps how businesses identify ideal prospects, verify contact context, run concise outreach campaigns, and track replies and digital PR placements smoothly.',
    services: ['Business Prospecting', 'Lead Research', 'Guest Blogging Outreach'],
    image: BRAND_MEDIA.workLeadPipeline,
    imageAlt: 'Small business founder presenting a royal blue and white sales lead pipeline board on a tablet in a bright studio',
    deliverables: ['Prospect fit rubric', 'Verified research pipeline', 'Tailored outreach sequence', 'Reply tracking checklist'],
    notes: 'Internal agency workflow concept — AiAxis does not operate a marketplace.',
  },
  {
    id: 'retail-storefront-demo',
    title: 'Minimal Retail E-Commerce Concept',
    category: 'Web Design',
    projectType: 'Demo Project',
    summary: 'Clean modern online storefront built to showcase physical goods with crisp spacing and quick mobile browsing.',
    fullBrief:
      'Demonstrates how product packaging, tablet-ready catalog grids, and calm typography work together for small retail brands selling online via WooCommerce or WordPress.',
    services: ['E-commerce Website Development', 'Web Design & Development', 'Branding'],
    image: BRAND_MEDIA.ecommerceDemo,
    imageAlt: 'Matte navy and white packaging boxes beside a tablet showing an online storefront inside a retail boutique',
    deliverables: ['Homepage & collection grid', 'Product card hierarchy', 'Mobile cart flow', 'Palette & typography presets'],
    notes: 'Internal e-commerce demonstration layout built for WordPress / WooCommerce.',
  },
];

export const HOME_FAQS = [
  {
    question: 'What types of businesses does AiAxis work with?',
    answer:
      'AiAxis focuses on small businesses — local shops, clinics, restaurants, real estate agencies, education institutes, service firms, export businesses, e-commerce brands, and early-stage startups.',
  },
  {
    question: 'How do pricing enquiries work?',
    answer:
      'Scope varies depending on whether you need a website, ongoing marketing, SEO, creative production, outreach, or AI automation. Send a short enquiry through Contact or WhatsApp for a tailored, transparent proposal.',
  },
  {
    question: 'Can we start with just one service?',
    answer:
      'Yes. You can begin with a focused priority — such as a modern website redesign, WhatsApp AI chatbot, or local SEO cleanup — and expand as your business grows.',
  },
  {
    question: 'Will I be able to edit my website myself in WordPress?',
    answer:
      'Yes. Every layout is planned specifically for clean WordPress recreation using Astra Free and Elementor Free so you can update text, visuals, services, and portfolio items from your dashboard.',
  },
  {
    question: 'How does AI automation help practically?',
    answer:
      'Practical automation greets WhatsApp enquiries immediately, answers common basic questions, collects useful project details, and passes serious conversations straight to you.',
  },
  {
    question: 'Are the portfolio items real client projects?',
    answer:
      'To stay completely honest, internal designs and visual systems are clearly labeled as Demo Projects or Concept Studies. Real client work is shared only when approved.',
  },
];

export const FOUNDER_EXPERTISE = [
  {
    title: 'Digital Growth Strategy',
    detail: 'Connecting websites, search visibility, social channels, and enquiry workflows into one focused growth plan.',
  },
  {
    title: 'Modern Web & WordPress Systems',
    detail: 'Structuring fast, responsive, editable websites built for Astra Free and Elementor Free.',
  },
  {
    title: 'SEO & AI Search Visibility',
    detail: 'Local SEO foundations, on-page structure, Google Business Profile clarity, and AI-ready copy.',
  },
  {
    title: 'AI Automation & Chatbots',
    detail: 'Designing practical WhatsApp enquiry flows and lightweight process automation that save team time.',
  },
  {
    title: 'Creative Direction & Visual Identity',
    detail: 'Building bold, distinctive visual systems that leave generic templates behind.',
  },
  {
    title: 'Structured Outreach Workflows',
    detail: 'Running thoughtful prospecting, lead research, guest blogging outreach, and digital PR workflows.',
  },
];

export const DESIGN_DIRECTIONS_RECORD = [
  {
    name: 'Modern Creative-Tech Bento (Active)',
    summary:
      'Bold Manrope display typography on crisp white canvas (#FFFFFF), soft rounded media & Bento showcases, dramatic custom 3D creative-tech visuals, rich deep Navy (#051635) & Royal Blue (#0037B1) anchor sections, and electric Lime (#DFFA05) focal cues.',
    whyChosen:
      'Delivers immediate modern visual punch while staying light, airy (45%+ white canvas), and recreatable inside WordPress + Astra Free + Elementor Free Flex Containers.',
  },
  {
    name: 'Flat Editorial Wireframe Grid (Previous Draft)',
    summary: 'Sharp-cornered hairline boxes with understated studio photography.',
    whyChosen:
      'Replaced after user feedback requesting bolder modern design energy and higher-impact creative-tech graphics.',
  },
  {
    name: 'Fully Dark Console Theme',
    summary: 'All-dark navy canvas with heavy neon borders.',
    whyChosen:
      'Skipped so the primary site remains crisp, welcoming, and balanced around white as requested.',
  },
];

export const COLOR_TOKENS = [
  { name: 'Navy', hex: '#051635', share: '25%', usage: 'Primary typography, dramatic feature cards, footer surface' },
  { name: 'Royal Blue', hex: '#0037B1', share: '15%', usage: 'High-impact CTA sections, active accents, key Bento cards' },
  { name: 'Bright Blue', hex: '#0062FD', share: '10%', usage: 'Interactive accents, modern icon highlights, focus rings' },
  { name: 'Lime', hex: '#DFFA05', share: '3%', usage: 'Electric contrast highlights strictly on Navy or Royal Blue' },
  { name: 'Light Grey', hex: '#EAEAEA', share: '2%', usage: 'Soft surfaces, subtle borders, neutral backdrops' },
  { name: 'White', hex: '#FFFFFF', share: '45%', usage: 'Primary airy modern canvas' },
];

export interface ClientReviewSlot {
  id: string;
  tag: string;
  service?: string;
  quote: string;
  roleLabel: string;
  avatarUrl?: string;
  tone: 'light' | 'navy' | 'royal';
  isUserSubmitted?: boolean;
}

/**
 * Sample client review cards (honestly labeled as Sample Reviews so no fake names or
 * fabricated ratings are presented). Visitors can submit real reviews directly on the site.
 */
export const CLIENT_REVIEWS: ClientReviewSlot[] = [
  {
    id: 'review-slot-web',
    tag: 'Sample Review',
    service: 'Web Design & Development',
    quote:
      'Our old site looked dated and loaded slowly on phones. AiAxis delivered a crisp, modern layout that makes it effortless for customers to understand our offer and reach out.',
    roleLabel: 'Website Client',
    tone: 'light',
  },
  {
    id: 'review-slot-ai',
    tag: 'Sample Review',
    service: 'AI Automation & Chatbots',
    quote:
      'Setting up instant WhatsApp replies took a huge weight off our team. New enquiries get clear answers right away, and serious leads reach us cleanly without back-and-forth.',
    roleLabel: 'Automation Client',
    tone: 'navy',
  },
  {
    id: 'review-slot-growth',
    tag: 'Sample Review',
    service: 'SEO & Digital Marketing',
    quote:
      'Instead of juggling three separate freelancers, everything from social visuals to search clarity finally follows one sharp direction — communication is fast and direct.',
    roleLabel: 'Growth Client',
    tone: 'royal',
  },
];

/**
 * Optional static events/workshops curated directly in repo (Option B — WebP images).
 * Live events added from mobile in /admin/ automatically appear alongside these.
 * Left empty by default so no fabricated events are shown.
 */
export const STATIC_EVENTS: EventItem[] = [
  {
    id: 'workshop-turn-words-into-money-2027-01',
    title: 'Turn the Words You Speak Into Money',
    category: 'workshop',
    status: 'upcoming',
    eventDate: '2027-01-02',
    location: '11:00 AM – 4:00 PM · AiAxis Office, Main Training Room / HQ',
    facilitator: 'Kashif Wazir, Growth Director',
    summary:
      'Join our on-site one-day training session on turning calls into clients. Learn • Strategize • Grow.',
    imageUrl: '/assets/webp/event_turn_words_money.webp',
    galleryUrls: [],
    videoUrl: '',
    registrationUrl: '',
    source: 'static',
  },
];


