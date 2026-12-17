// Client-requested content (Web & Mobile Application as main business goal, updated services, training).
// Copy in this file is new draft text written for the client brief; review before publishing.
const IMG = (import.meta.env?.VITE_ASSET_BASE || '/uploads/') + '2026/10/';

export const MENU = [
  { label: 'Web & Mobile Application', to: '/software-development/', img: IMG + 'photo-software.jpg', featured: true,
    desc: 'Our main business goal: custom web and mobile applications, with AI and automation, built around your business.' },
  { label: 'AI Agents & WhatsApp Automation', to: '/ai-agents-whatsapp-automation/', img: IMG + 'photo-ai-hero.jpg', featured: true,
    desc: 'AI agents, agentic AI and WhatsApp automation that answer customers and run business workflows.' },
  { label: 'AI-Powered Website Design & Development', to: '/website-designing-services/', img: IMG + 'photo-web.jpg',
    desc: 'SEO, AEO and GEO-ready websites with an AI agent and WhatsApp automation.' },
  { label: 'Digital Marketing', to: '/digital-marketing-services/', img: IMG + 'photo-marketing.jpg',
    desc: 'SEO, AEO and GEO, social media and ads that bring qualified leads.' },
  { label: 'Domains & Hosting', to: '/domain-hosting-services/', img: IMG + 'photo-hosting.jpg',
    desc: 'Domain registration and reliable hosting, set up and managed on GoDaddy, Hostinger and more.' },
  { label: 'School ERP Software', to: '/school-erp-software/', img: IMG + 'photo-school.jpg',
    desc: 'School management with AI training, WhatsApp automation and admission growth.' },
];

export const MAIN_GOAL = {
  tag: 'Our Main Business Goal',
  heading: 'Web & Mobile Application',
  paras: [
    'Web and mobile application development is the heart of Innovexa. We design, build and maintain web applications and mobile apps that solve real business problems, from customer portals and internal tools to e-commerce platforms and Android and iOS apps.',
    'Our work is built on modern technology and is increasingly powered by AI and workflow automation, so your business spends less time on repetitive tasks and more time on growth.',
  ],
  button: 'Explore Web & Mobile Application',
  img: IMG + 'photo-software.jpg',
  imgAlt: 'Web and mobile application development by Innovexa',
};

export const SOFTWARE = {
  title: 'Web & Mobile Application',
  metaTitle: 'Web & Mobile Application – Innovexa',
  crumb: 'Web & Mobile Application',
  paras: [
    'Innovexa is a web and mobile application development company based in Hitec City, Hyderabad. Our team builds custom web applications, Android and iOS apps and business software for businesses in Hyderabad that need a dependable technology partner. We also work with businesses in Visakhapatnam (Vizag), Vijayawada and Guntur.',
    'Web and mobile application development is Innovexa’s main business goal. We design, build and maintain web applications and mobile apps that solve real business problems, from customer portals and internal tools to e-commerce platforms and Android and iOS apps.',
    'Our team works with modern technologies including React, Node.js, Python, .NET and Flutter, and brings AI and workflow automation, using tools such as n8n and Claude, into the applications we build.',
    'Every project follows a clear process of discovery, design, development, testing, launch and long-term support, with regular updates so you always know where your project stands.',
  ],
  image: IMG + 'photo-software.jpg', imageAlt: 'Developer building a web application on a laptop',
  sectionsHeading: 'What We Build',
  sections: [
    { title: 'Web Applications', text: 'Secure, scalable web applications your customers and team can use anywhere.',
      items: ['React front ends', 'Node.js, Python and .NET back ends', 'APIs and databases', 'Cloud deployment'] },
    { title: 'Mobile Apps', text: 'Smooth mobile apps for Android and iOS from a single codebase.',
      items: ['Flutter and cross-platform apps', 'App store publishing', 'Push notifications', 'Ongoing updates'] },
    { title: 'Custom Business Applications', text: 'Tailor-made web and mobile applications shaped around the way your business actually works.',
      items: ['Business and internal tools', 'Customer and vendor portals', 'Dashboards and reporting', 'Integrations with the tools you already use'] },
    { title: 'AI & Automation', text: 'Practical AI and automation that removes repetitive work.',
      items: ['Workflow automation with n8n', 'Claude-powered assistants and agents', 'Document and data automation', 'AI features inside existing applications'] },
    { title: 'ERP & Management Systems', text: 'Management software that keeps every department on the same page.',
      items: ['School ERP software', 'Admissions, attendance and fees', 'Role-based access', 'Reports for owners and managers'] },
    { title: 'Maintenance & Support', text: 'We stay with you after launch so your applications keep performing.',
      items: ['Bug fixes and updates', 'Performance monitoring', 'Security patches', 'Feature roadmap support'] },
  ],
  faq: {
    heading: 'Frequently Asked Questions',
    items: [
      ['Which company in Hyderabad builds mobile apps and web applications?', 'Innovexa, based at Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad, builds Android and iOS mobile apps, web applications and custom business software using React, Node.js, Python, .NET and Flutter.'],
      ['Does Innovexa build mobile apps for businesses in Vizag, Vijayawada and Guntur?', 'Yes. Innovexa builds Android and iOS apps, web applications and business software for businesses in Hyderabad and also serves Visakhapatnam (Vizag), Vijayawada and Guntur. Innovexa’s offices are in Hyderabad (head office) and Kovilpatti; Vizag, Vijayawada and Guntur are service areas, not office locations.'],
      ['How can I contact Innovexa in Hyderabad about an app project?', 'Call +91 7396494242, email info@innovexa.in or use the enquiry form on the Contact Us page. Tell us what you want to build and we will help you plan it.'],
      ['What types of applications does Innovexa build?', 'We build web applications, Android and iOS mobile apps, custom business applications such as internal tools, customer and vendor portals and dashboards, AI and automation solutions, and ERP and management systems including School ERP software.'],
      ['Which technologies does Innovexa use?', 'Our team works with React, Node.js, Python, .NET and Flutter, and brings AI and workflow automation, using tools such as n8n and Claude, into the applications we build.'],
      ['Can one mobile app run on both Android and iOS?', 'Yes. With Flutter and other cross-platform approaches we build mobile apps for Android and iOS from a single codebase, including app store publishing, push notifications and ongoing updates.'],
      ['How does an Innovexa app project work?', 'Every project follows a clear process: discover, design, build, test and launch, then support. You see wireframes and designs before we build, and regular demos along the way so you know where your project stands.'],
      ['Do you support the application after launch?', 'Yes. Maintenance and support covers bug fixes and updates, performance monitoring, security patches and feature roadmap support.'],
    ],
  },
  stepsHeading: 'How We Work',
  steps: [
    ['Discover', 'We learn your goals, users and constraints.'],
    ['Design', 'Wireframes and interface designs you approve before we build.'],
    ['Build', 'Iterative development with regular demos.'],
    ['Test & Launch', 'Thorough testing, then a smooth go-live.'],
    ['Support', 'Monitoring, fixes and improvements after launch.'],
  ],
  cta: { heading: 'Have A Web Or Mobile App In Mind?', text: 'Tell us what you want to build and we will help you plan it.', button: 'Talk To Innovexa' },
};

export const WEB_EXTRA = {
  image: IMG + 'photo-web.jpg', imageAlt: 'Website layouts on a designer’s screen',
  heading: 'Beyond Design: Full Stack, Front End And AI Engineering',
  sections: [
    { title: 'Full Stack Development', text: 'End-to-end web applications, from the database and APIs to the interface your customers use.',
      items: ['React and Next.js front ends', 'Node.js, Python and .NET back ends', 'REST APIs with MySQL, PostgreSQL or MongoDB', 'Deployment, hosting and CI/CD'] },
    { title: 'Front-End Development', text: 'Fast, accessible and responsive interfaces that look right on every screen.',
      items: ['React, HTML5, CSS3, JavaScript and Bootstrap', 'Pixel-accurate builds from your designs', 'Performance and Core Web Vitals tuning', 'Accessibility and cross-browser testing'] },
    { title: 'AI Engineering', text: 'Practical AI features added to your website or business software.',
      items: ['AI chat assistants powered by models such as Claude', 'Workflow automation with n8n', 'Document search, summarising and data extraction', 'Secure AI API integration into existing systems'] },
  ],
};

export const MARKETING_SECTIONS = {
  image: IMG + 'photo-marketing.jpg', imageAlt: 'Marketing team planning a campaign together',
  heading: 'SEO, AEO And GEO',
  sub: 'Be found on search engines, quoted by answer engines, and recommended by AI.',
  sections: [
    { title: 'SEO', sub: 'Search Engine Optimisation', text: 'Rank higher on Google and bring in visitors who are ready to buy.',
      items: ['Keyword research and competitor analysis', 'On-page and technical SEO', 'Content planning and link building', 'Local SEO and Google Business Profile'] },
    { title: 'AEO', sub: 'Answer Engine Optimisation', text: 'Structure your content so voice assistants, featured snippets and AI answers can quote your business.',
      items: ['FAQ content and schema markup', 'Clear, direct answers to customer questions', 'Featured snippet and People Also Ask targeting', 'Consistent business information across the web'] },
    { title: 'GEO', sub: 'Generative Engine Optimisation', text: 'Earn visibility and trust inside answers generated by AI tools such as ChatGPT, Gemini, Claude and Perplexity.',
      items: ['Authoritative, well-sourced content', 'Brand mentions and profile consistency', 'Structured data and AI-crawlable pages', 'Tracking how AI tools describe your brand'] },
  ],
};

export const HOSTING_SECTIONS = {
  image: IMG + 'photo-hosting.jpg', imageAlt: 'Server racks in a data centre',
  heading: 'Domains And Hosting Platforms',
  sub: 'We help you choose, set up and manage your domain and hosting on trusted platforms.',
  sections: [
    { title: 'GoDaddy', text: 'Domain registration, DNS, business email and shared hosting.',
      items: ['Domain search and registration', 'DNS and email setup', 'SSL certificates', 'Renewal management'] },
    { title: 'Hostinger', text: 'Fast and affordable shared, cloud and WordPress hosting.',
      items: ['Shared and cloud hosting', 'WordPress hosting', 'Website migration', 'Backups and uptime checks'] },
    { title: 'Cloud & VPS', text: 'For applications that need more power, control and scale.',
      items: ['VPS and cloud server setup', 'Deployment and security hardening', 'Monitoring and backups', 'Scaling as you grow'] },
  ],
};

export const TRAINING = {
  image: IMG + 'photo-training.jpg', imageAlt: 'Students learning on computers in a training lab',
  heading: 'Industry-Ready Training',
  sub: 'Hands-on courses taught through real projects.',
  sections: [
    { title: 'Full Stack Development', text: 'Learn to build complete web applications from front end to back end.',
      items: ['HTML, CSS and JavaScript', 'React for modern interfaces', 'Node.js and Express back ends', 'MySQL and MongoDB databases', 'Git, deployment and a capstone project'] },
    { title: 'AI Automation', text: 'Learn to automate real business work with AI and workflow tools.',
      items: ['Prompt engineering', 'Claude and large-language-model APIs', 'n8n workflows and integrations', 'AI agents and assistants', 'Automating real business tasks'] },
    { title: 'Placement Support', text: 'Practical preparation to help you start your career.',
      items: ['Resume and portfolio building', 'Mock technical and HR interviews', 'Live project experience', 'Interview and communication skills'] },
  ],
  note: 'Placement assistance depends on each learner’s performance; no job guarantee is made.',
};

// ---- AI Agents, Agentic AI & WhatsApp Automation (client-supplied copy; brand name set to Innovexa) ----
export const AI_PAGE = {
  metaTitle: 'AI Agents, Agentic AI & WhatsApp Automation – Innovexa',
  title: 'AI Agents, Agentic AI & WhatsApp Automation',
  crumb: 'AI Agents & WhatsApp Automation',
  heroBg: IMG + 'photo-ai-hero.jpg',
  subtitle: 'Transform Your Business with Intelligent AI Automation',
  intro: ['Innovexa is an AI automation company in Hitec City, Hyderabad. We build AI agents and WhatsApp Business automation for businesses in Hyderabad that want to answer customers faster and automate routine work. We also work with businesses in Visakhapatnam (Vizag), Vijayawada and Guntur.', 'Build smarter business operations with AI-powered agents that understand customer needs, automate repetitive tasks, and streamline workflows. From intelligent customer support to autonomous multi-step business processes, Innovexa helps businesses reduce manual effort, improve response times, and scale efficiently.'],
  tags: ['AI Engineering', 'Intelligent Agents', 'Workflow Automation', 'WhatsApp Business Automation'],
  ctas: ['Book a Free Consultation', 'Talk to Our AI Experts'],
  blocks: [
    {
      no: '01', tag: 'AI Agent Development', title: 'Intelligent AI Assistants for Your Business', img: IMG + 'photo-ai-agent.jpg', imgAlt: 'A robotic arm handing a cup to a person, representing an AI agent assisting people',
      paras: [
        'Our AI agents go beyond simple chatbots. They understand user queries, retrieve relevant information, provide contextual responses, and connect with your business systems to help customers and employees get things done faster.',
        'We design AI agents tailored to your business requirements, knowledge base, workflows, and applications.',
      ],
      featuresTitle: 'Key Features',
      features: [
        'AI-powered customer support and virtual assistants', 'Natural language understanding and contextual conversations', 'Business knowledge base integration using your documents and data',
        'Website chat assistants for customer enquiries', 'Lead qualification and customer information collection', 'Integration with CRM, ERP, databases, and third-party APIs',
        'Multilingual support based on your business requirements', 'Human handover for complex or sensitive enquiries', 'Conversation history, analytics, and performance monitoring',
      ],
      listTitle: 'Use Cases',
      list: ['Customer support and FAQs', 'Sales and lead qualification', 'Employee helpdesk and internal knowledge assistants', 'Education, healthcare administration, real estate, and e-commerce', 'Product recommendations and service enquiries'],
      cta: 'Build Your AI Agent',
    },
    {
      no: '02', tag: 'Agentic AI Solutions', title: 'From Answering Questions to Executing Workflows', img: IMG + 'photo-ai-agentic.jpg', imgAlt: 'Glowing blue network of connected nodes, representing connected AI workflows', flip: true,
      paras: [
        'Agentic AI systems can plan and execute multi-step tasks toward a defined goal. Depending on the configuration, they can use tools, retrieve information, interact with connected applications, evaluate results, and continue through a workflow with appropriate permissions and safeguards.',
        'Innovexa develops agentic AI solutions that connect intelligent decision-making with practical business execution.',
      ],
      featuresTitle: 'Key Features',
      features: [
        'Goal-oriented AI workflows', 'Multi-step task planning and execution', 'Tool and API integrations', 'Multi-agent collaboration for specialized tasks',
        'Automated data collection, processing, and reporting', 'Business workflow orchestration', 'Approval checkpoints for sensitive actions',
        'Execution logs, monitoring, and error handling', 'Human-in-the-loop controls and configurable permissions',
      ],
      listTitle: 'Business Applications',
      list: [
        'Sales agents that research leads and prepare follow-ups', 'Operations agents that coordinate routine workflows', 'Research agents that collect, summarize, and organize information',
        'Reporting agents that compile business data into actionable summaries', 'Recruitment agents that assist with candidate screening workflows', 'Support agents that classify requests and route them to the right team',
      ],
      workflowTitle: 'Example Workflow',
      workflow: ['A new customer enquiry arrives', 'AI analyses the request', 'checks relevant business information', 'qualifies the lead', 'updates the CRM', 'drafts a follow-up message', 'requests approval when required'],
      cta: 'Automate Your Business Workflows',
    },
    {
      no: '03', tag: 'WhatsApp Automation with AI', title: 'Turn WhatsApp Conversations into Business Opportunities', img: IMG + 'photo-ai-whatsapp.jpg', imgAlt: 'Hand holding a smartphone showing WhatsApp',
      paras: [
        'Make WhatsApp a smarter customer engagement channel with automated responses, intelligent AI conversations, lead management, notifications, and follow-ups.',
        'Innovexa implements WhatsApp Business Platform integrations and AI-powered automation to help businesses respond faster, manage enquiries efficiently, and maintain consistent customer communication.',
      ],
      featuresTitle: 'Key Features',
      features: [
        'Automated responses to customer enquiries', 'AI-powered WhatsApp conversational agents', 'Product, service, pricing, and FAQ assistance', 'Lead capture and qualification',
        'Automated follow-up messages and reminders', 'Appointment, booking, and enquiry management', 'Order and application status notifications', 'Integration with CRM, website forms, and business applications',
        'Campaign messaging using approved templates and applicable consent', 'Human agent handover when needed', 'Delivery, response, and campaign analytics where supported',
      ],
      listTitle: 'Industry-Specific Solutions',
      list: [
        'Schools & Colleges: Admission enquiries, fee reminders, exam schedules, and holiday notifications', 'Real Estate: Property enquiries, lead qualification, site-visit scheduling, and follow-ups',
        'Healthcare: Appointment requests, reminders, and administrative communication', 'Retail & E-commerce: Product enquiries, order updates, and customer support',
        'Service Businesses: Booking confirmations, quotations, reminders, and service updates',
      ],
      cta: 'Automate WhatsApp for Your Business',
    },
  ],
  why: {
    heading: 'Why Choose Innovexa?',
    items: [
      ['Business-Focused AI', 'Solutions designed around your actual business processes.'],
      ['Custom Integrations', 'Connect AI with your existing websites, CRM, ERP, databases, and APIs.'],
      ['End-to-End Implementation', 'From requirements and development to deployment and optimization.'],
      ['Responsible Automation', 'Configurable permissions, human approvals, and monitoring for critical workflows.'],
      ['Scalable Architecture', 'Build a foundation that can expand as your business grows.'],
      ['Measurable Outcomes', 'Track response times, lead handling, workflow completion, and operational efficiency.'],
    ],
  },
  process: {
    heading: 'Our Implementation Process',
    steps: [
      ['Discover', 'Understand your business goals, challenges, and existing systems.'],
      ['Design', 'Define the AI solution, integrations, workflows, and safeguards.'],
      ['Develop', 'Build and configure agents, automations, and integrations.'],
      ['Test', 'Validate accuracy, workflow execution, permissions, and failure handling.'],
      ['Deploy', 'Launch the solution and integrate it into your business operations.'],
      ['Optimize', 'Monitor performance and improve the solution using feedback and analytics.'],
    ],
  },
  faq: {
    heading: 'Frequently Asked Questions',
    items: [
      ['Can Innovexa set up WhatsApp automation for businesses in Vizag, Vijayawada and Guntur?', 'Yes. Innovexa sets up AI agents and WhatsApp Business automation for businesses in Hyderabad, Visakhapatnam (Vizag), Vijayawada and Guntur. Innovexa’s offices are in Hyderabad (head office) and Kovilpatti; Vizag, Vijayawada and Guntur are service areas, not office locations.'],
      ['Does Innovexa offer AI agent and WhatsApp automation services in Hyderabad?', 'Yes. Innovexa builds AI agents, agentic AI workflows and WhatsApp Business automation from its head office at Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad. Call +91 7396494242 or use the Contact Us page to discuss your requirements.'],
      ['What is the difference between an AI agent and Agentic AI?', 'An AI agent typically performs a defined task, such as answering questions or retrieving information. Agentic AI focuses on planning and executing multi-step tasks toward a goal, often using multiple tools and connected systems.'],
      ['Can AI agents integrate with our existing website or CRM?', 'Yes. Integration is possible through supported APIs, webhooks, databases, and other compatible interfaces. The exact scope depends on your existing technology and access permissions.'],
      ['Can WhatsApp automation handle customer enquiries 24/7?', 'AI-powered WhatsApp agents can handle supported enquiries at any time, subject to service availability, integration reliability, and configured escalation rules.'],
      ['Can the AI agent transfer a conversation to a human?', 'Yes. Human handover can be configured for complex questions, customer requests, sensitive matters, or cases requiring approval.'],
      ['Is every business automation fully autonomous?', 'No. The appropriate level of autonomy depends on the task, risk, and business requirements. Sensitive actions can require human approval, and execution can be restricted by permissions and rules.'],
    ],
  },
  final: {
    heading: 'Let’s Build Your AI-Powered Business',
    text: 'Ready to automate customer conversations, improve operational efficiency, and create intelligent business workflows? Innovexa can help you identify the right AI solution for your business.',
    ctas: ['Request a Consultation', 'Discuss Your Requirements', 'Contact Innovexa'],
    line: 'AI Engineering | AI Automation | Digital Products | Digital Growth',
  },
};

// ---- AI-Powered Website Design & Development (client-supplied copy; replaces the old Web Designing page) ----
export const WEB_PAGE = {
  metaTitle: 'AI-Powered Website Design & Development – Innovexa',
  title: 'AI-Powered Website Design & Development',
  crumb: 'Website Design & Development',
  heroBg: IMG + 'photo-web.jpg',
  subtitle: 'Modern Websites. Intelligent AI Agents. Automated Customer Engagement.',
  headline: 'SEO, AEO & GEO-Ready Websites with AI Agent and WhatsApp Automation',
  intro: [
    'Innovexa designs and develops websites for businesses in Hyderabad from its office in Hitec City, combining responsive design, SEO, AEO and GEO foundations, an AI agent and WhatsApp automation. We also design websites for businesses in Visakhapatnam (Vizag), Vijayawada and Guntur.',
    'At Innovexa, we transform traditional static websites into modern, intelligent digital experiences. We build responsive, high-performance websites using React and modern web technologies, with Python-powered backend services and AI integrations wherever required.',
    'Our solutions combine professional website design, SEO, AEO, GEO readiness, AI agents, and WhatsApp automation to help businesses establish their online presence, improve discoverability, engage customers, and generate more enquiries.',
    'Whether you are a startup, small business, educational institution, or growing enterprise, Innovexa helps you build a website designed for today’s digital landscape.',
  ],
  tags: ['Website Design', 'SEO', 'AEO', 'GEO', 'AI Agent', 'WhatsApp Automation'],
  ctas: ['Get a Free Consultation', 'Request a Website Quote'],
  topic: 'AI-Powered Website Design & Development',
  blocks: [
    { no: '01', tag: 'Website Design & Development', title: 'Modern Website Design & Development', img: IMG + 'photo-web.jpg', imgAlt: 'Website design shown on a laptop screen',
      paras: ['Upgrade your traditional WordPress website or build a new website using modern technologies.'],
      features: ['Responsive website design for mobile, tablet, and desktop.', 'Modern frontend development using React and Vite.', 'Python-powered backend development where required.', 'Professional UI/UX design aligned with your brand identity.', 'Fast-loading, performance-focused website architecture.', 'Business profile, products, services, and landing pages.', 'Contact forms, enquiry forms, and lead capture.', 'Domain, hosting, SSL, and deployment assistance.', 'Integration with analytics and relevant business tools.'],
      cta: 'Request a Website Quote' },
    { no: '02', tag: 'SEO', title: 'SEO-Ready Website Development', img: IMG + 'photo-seo.jpg', imgAlt: 'Search engine optimization analytics', flip: true,
      paras: ['Build a strong technical foundation to help search engines discover, crawl, understand, and index your website.'],
      features: ['SEO-friendly website architecture and URL structure.', 'Page titles, meta descriptions, and heading optimization.', 'Keyword-focused content structure.', 'Image optimization and descriptive alt text.', 'XML sitemap and robots.txt configuration.', 'Mobile responsiveness and performance optimization.', 'Technical SEO and indexing readiness.', 'Relevant schema markup implementation.', 'Google Search Console and analytics integration.'],
      cta: 'Get a Free Consultation' },
    { no: '03', tag: 'AEO', title: 'AEO – Answer Engine Optimization', img: IMG + 'photo-marketing.jpg', imgAlt: 'Team planning content strategy',
      paras: ['Structure website content to make it easier for search engines and AI-powered answer platforms to understand and present relevant information.'],
      features: ['FAQ sections based on customer search intent.', 'Clear answers to frequently asked questions.', 'Question-based headings and semantic content organization.', 'Relevant organization, product, and service structured data.', 'Content designed to support answer-oriented search results.', 'Consistent business information across relevant online platforms.', 'Content that directly addresses customer needs and queries.'],
      cta: 'Get a Free Consultation' },
    { no: '04', tag: 'GEO', title: 'GEO – Generative Engine Optimization', img: IMG + 'photo-ai-agentic.jpg', imgAlt: 'Connected network representing AI search', flip: true,
      paras: ['Prepare your website content for discoverability across AI-powered search and generative answer experiences.'],
      features: ['Clear descriptions of your business, products, and services.', 'Structured, factual, and context-rich content.', 'Relevant entities, industry terminology, and topical coverage.', 'Credibility signals, expertise, and supporting evidence.', 'Case studies and informative business content where appropriate.', 'Consistent brand information across digital platforms.', 'Technical accessibility for eligible search and AI crawlers.', 'Content structured for easier interpretation by AI systems.'],
      cta: 'Get a Free Consultation' },
    { no: '05', tag: 'AI Agent', title: 'AI Agent Integration', img: IMG + 'photo-ai-agent.jpg', imgAlt: 'Robotic arm assisting a person, representing an AI agent',
      paras: ['Transform your website into an intelligent customer engagement platform with an AI agent that can assist visitors around the clock.'],
      features: ['AI chatbot integration directly into your website.', 'Automated responses to common customer questions.', 'Product, service, pricing, and business information assistance.', 'Intelligent customer enquiry handling.', 'Lead capture and qualification.', 'Service recommendations and customer guidance.', 'Business-specific knowledge base integration.', 'Escalation to human support when required.', 'Custom AI workflows and integrations based on business needs.'],
      cta: 'Get a Free Consultation' },
    { no: '06', tag: 'WhatsApp Automation', title: 'WhatsApp Business Automation', img: IMG + 'photo-ai-whatsapp.jpg', imgAlt: 'Smartphone showing WhatsApp', flip: true,
      paras: ['Connect your website with WhatsApp to simplify customer communication and streamline enquiry management.'],
      features: ['Website-to-WhatsApp integration.', 'Automated responses to common customer enquiries.', 'AI-powered WhatsApp conversations.', 'Customer lead capture and enquiry tracking.', 'Automated follow-up workflows, subject to consent and applicable policies.', 'Appointment, consultation, and demo enquiry handling.', 'Business alerts and workflow notifications.', 'Integration with the WhatsApp Business Platform.', 'CRM and other business system integrations where required.'],
      cta: 'Get a Free Consultation' },
  ],
  why: { heading: 'Why Choose Innovexa?', list: ['Modern website development using React and suitable backend technologies.', 'Website design combined with SEO, AEO, and GEO foundations.', 'Integrated AI agent and WhatsApp automation solutions.', 'Improved customer engagement and enquiry management.', 'Performance-focused, responsive website experiences.', 'Scalable architecture for future business requirements.', 'Custom solutions aligned with your business goals and budget.'] },
  process: {
    heading: 'Our Development Process',
    flow: 'Discover → Design → Develop → Optimize → Integrate AI → Test → Deploy',
    steps: [
      ['Requirement Analysis', 'Understand your business, audience, and objectives.'],
      ['UI/UX Design', 'Create a professional, responsive website experience.'],
      ['Website Development', 'Build the website using appropriate modern technologies.'],
      ['Search Optimization', 'Implement SEO fundamentals and AEO/GEO-oriented content structures.'],
      ['AI Integration', 'Configure the website AI agent and WhatsApp automation as agreed.'],
      ['Testing & Deployment', 'Test functionality, responsiveness, performance, and technical readiness before launch.'],
    ],
  },
  faq: {
    heading: 'Frequently Asked Questions',
    items: [
      ['How do I get a website quote from a Hyderabad website design company?', 'Use the Request a Website Quote button on this page, call +91 7396494242 or email info@innovexa.in. Innovexa is based at Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad.'],
      ['Can Innovexa design a website for my business in Vizag, Vijayawada or Guntur?', 'Yes. Innovexa is based in Hyderabad and designs websites for businesses in Visakhapatnam (Vizag), Vijayawada and Guntur as well, with discovery calls, reviews and delivery handled online or by phone. Innovexa’s offices are in Hyderabad (head office) and Kovilpatti; Vizag, Vijayawada and Guntur are service areas, not office locations.'],
      ['Does Innovexa design websites in Hyderabad?', 'Yes. Innovexa is based in Hitec City, Hyderabad and designs and develops responsive websites for startups, small businesses, educational institutions and growing enterprises, using React and modern web technologies with Python-powered back ends where required.'],
      ['What is an AI-powered website?', 'It is a website that goes beyond a static brochure. Alongside professional design and development, it can include an AI agent that answers visitors’ common questions and captures leads, and WhatsApp automation that streamlines enquiry handling, with escalation to a person when required.'],
      ['Will an SEO-ready website guarantee Google rankings?', 'No. SEO, AEO and GEO readiness improve the technical and content foundations of your site, but they cannot guarantee search rankings or inclusion in AI-generated answers.'],
      ['Can you connect my website to WhatsApp?', 'Yes. We can integrate your website with WhatsApp, including automated replies to common enquiries, lead capture and enquiry tracking. Automated follow-ups are subject to consent and applicable policies.'],
      ['Do you help with domain, hosting and SSL?', 'Yes. Domain, hosting, SSL and deployment assistance is part of our website design and development service.'],
    ],
  },
  final: {
    kicker: 'One Smart Digital Solution for Your Business',
    sub: 'Website Design & Development + SEO + AEO + GEO + AI Agent + WhatsApp Automation',
    heading: 'Build Your Next-Generation Business Website with Innovexa',
    text: 'Move beyond a traditional static website. Build a modern digital platform designed to strengthen your online presence, answer customer questions, automate communication, and support business growth. Give your customers a better online experience with a modern website that combines discoverability, intelligent assistance, and automated engagement.',
    ctas: ['Get Started with Innovexa', 'Get a Free Consultation', 'Request a Website Quote'],
  },
  note: 'Technical note: React is suitable for the website frontend; Python is used where backend or AI services are needed. SEO, AEO, and GEO readiness improve technical and content foundations but cannot guarantee search rankings or inclusion in AI-generated answers.',
};

// ---- School ERP Software: AI, Automation & WhatsApp Transformation (client-supplied proposal; brand set to Innovexa, pricing omitted) ----
const L = (title, items) => ({ title, items });
export const SCHOOL_PAGE = {
  metaTitle: 'School ERP Software – AI, Automation & WhatsApp Transformation – Innovexa',
  title: 'School ERP Software',
  crumb: 'School ERP Software',
  heroBg: IMG + 'photo-school.jpg',
  subtitle: 'School AI, Automation & WhatsApp Transformation',
  headline: 'One Partner for AI Learning, School Automation and Every Parent Conversation',
  intro: [
    'Innovexa works with schools from its head office in Hitec City, Hyderabad. School discovery and demo sessions can be held at your campus or online, and we also support schools in Visakhapatnam (Vizag), Vijayawada and Guntur.',
    'One partner to help your school learn AI, automate teacher and office work, and run every parent conversation through one intelligent, bilingual WhatsApp channel.',
    'Innovexa partners with your school to introduce practical Artificial Intelligence, Automation and Digital Technology for students, teachers, parents and management — beginning with training and growing into a complete communication and operations platform.',
  ],
  tags: ['AI for Students & Teachers', 'WhatsApp Automation', 'Admissions & Digital Growth', 'Train', 'Automate', 'Transform'],
  ctas: ['Book a Discovery & Demo Session', 'Request a Consultation'],
  topic: 'School ERP Software',
  blocks: [
    { no: '01', tag: 'Overview', title: 'One Partnership, from First AI Class to a Fully Automated School', img: IMG + 'photo-school.jpg', imgAlt: 'Teacher and students in a classroom',
      paras: ['Start small with AI training, then expand into teacher automation, WhatsApp communication, admission automation, software and long-term technology support.'],
      featuresTitle: 'Six Areas of Partnership',
      features: ['AI Training for Students: Future-ready skills through hands-on AI projects, Classes 6–12.', 'Teacher Productivity: Cut repetitive work — papers, reports, feedback — with AI.', 'WhatsApp Automation: Attendance, fees, homework, exams and leave — sent automatically.', 'AI Parent Assistant: 24/7 answers in English and தமிழ், with human escalation.', 'Admission & Digital Growth: Capture, nurture and convert every enquiry; website and SEO.', 'Software & Tech Support: Websites, ERP integration, dashboards and maintenance.'],
      workflowTitle: 'The Journey We Take Together', workflow: ['Learn AI', 'Apply AI', 'Automate Work', 'Connect Parents', 'Transform Operations'],
      cta: 'Book a Discovery & Demo Session' },
    { no: '02', tag: 'For Students', title: 'AI Future Skills Program — Learning by Doing', img: IMG + 'photo-training.jpg', imgAlt: 'Students learning together', flip: true,
      paras: ['Practical exposure to Artificial Intelligence and modern digital tools. Students build real outputs in every session rather than studying theory alone.'],
      featuresTitle: 'Key Topics',
      features: ['Introduction to AI', 'Generative AI', 'ChatGPT, Gemini and Claude', 'Prompt Engineering', 'AI for Education', 'AI Research', 'AI Image Generation', 'AI Presentation Creation', 'AI Video Creation', 'AI Productivity Tools', 'Responsible AI Usage', 'AI Career Awareness'],
      listTitle: 'Practical Projects Students Create',
      list: ['AI Presentations', 'AI Posters', 'AI Videos', 'AI Quizzes', 'AI Study Assistants', 'Simple AI Apps'],
      more: [
        L('Level 1 · AI Awareness (Classes 6–8)', ['AI Basics', 'Generative AI', 'AI Creativity', 'Prompt Basics', 'Responsible AI']),
        L('Level 2 · AI Productivity (Classes 9–10)', ['Prompt Engineering', 'AI Research', 'Presentations', 'Content Creation', 'AI Projects']),
        L('Level 3 · AI & Technology (Classes 11–12)', ['Advanced Prompt Engineering', 'Python & AI APIs', 'Automation', 'AI Applications', 'Real-world Projects']),
      ],
      callout: { title: 'How the Sessions Run', text: 'Format: hands-on lab sessions in the school’s computer lab or with a projector and shared devices. Outcome: every student leaves each level with a portfolio of work they made themselves. Safety: responsible AI, academic honesty and privacy are taught in every level, not bolted on.' },
      note: 'The final curriculum is customised to the school’s requirements and academic calendar.',
      cta: 'Request a Consultation' },
    { no: '03', tag: 'For Teachers', title: 'Teachers Learn AI — and We Automate the Work Behind It', img: IMG + 'photo-ai-agent.jpg', imgAlt: 'Robotic arm assisting a person',
      paras: ['Training shows teachers how AI reduces repetitive effort. Innovexa then automates those workflows altogether, so the time saving is permanent rather than personal.'],
      featuresTitle: 'Productivity Training',
      features: ['Lesson plan and question paper creation', 'MCQs, worksheets and answer keys', 'Student feedback and assessment support', 'Report writing and presentations', 'Educational content creation', 'தமிழ் ↔ English translation', 'Parent communication', 'Exam prep and classroom activity planning'],
      listTitle: 'Teacher AI Automation',
      list: ['Student performance analysis', 'Automated report generation', 'Question paper and worksheet generation', 'Parent communication', 'Assignment reminders', 'Attendance communication', 'Academic progress summaries'],
      workflowTitle: 'Example — Marks Become a Parent-Friendly Report', workflow: ['Student marks', 'AI analysis', 'Weak areas', 'Feedback', 'Parent report'],
      more: [
        L('Question Papers', ['A term’s worth of MCQs, worksheets and answer keys drafted in minutes, then reviewed by the teacher.']),
        L('Progress Notes', ['Marks become readable progress notes for parents — in English or தமிழ்.']),
        L('Classroom Planning', ['Lesson plans, activities and revision schedules aligned to your syllabus and calendar.']),
      ],
      callout: { title: 'The Teacher Stays in Control', text: 'AI becomes a teaching and productivity assistant — the teacher stays in control of what is finally sent home.' },
      note: 'Automations are finalised after understanding the school’s existing workflow.',
      cta: 'Request a Consultation' },
    { no: '04', tag: 'Communication Platform', title: 'Make WhatsApp the Heart of Your School Communication', img: IMG + 'photo-ai-whatsapp.jpg', imgAlt: 'Hand holding a smartphone showing WhatsApp', flip: true,
      paras: ['Parents already live on WhatsApp. Our platform turns it into a centralised, automated channel for attendance, fees, homework, exams, leave, admissions and parent support — all managed from one simple admin dashboard.'],
      featuresTitle: 'What We Aim to Achieve',
      features: ['Reduce repetitive calls to the school office', 'Improve parent communication and trust', 'Automate routine notifications', 'Reduce manual administrative work', 'Respond faster to parents, around the clock', 'Improve admission enquiry follow-up', 'Centralise all communication management', 'Support தமிழ் and English conversations'],
      listTitle: 'Why WhatsApp Rather Than Another School App',
      list: ['Nothing to install: Parents use the app already on their phone. No downloads, no passwords, no training.', 'Actually read: A circular in a chat thread is read the same day; a notice in a diary often is not.', 'Two-way: Parents can reply, confirm attendance and apply for leave in the same thread.'],
      more: [
        L('School Data', ['Student and parent data', 'Attendance', 'Fees', 'Timetable and exams', 'ERP or existing database']),
        L('Innovexa Platform', ['Automation and scheduler', 'AI Parent Assistant (EN / தமிழ்)', 'Templates and campaigns', 'Admin dashboard', 'React · FastAPI · MongoDB / PostgreSQL · Cloud']),
        L('WhatsApp Users', ['Parents: alerts, queries, leave', 'Teachers: homework, approvals', 'Admin and counsellors: leads, escalations']),
        L('WhatsApp Business API Integration', ['Official school WhatsApp number', 'Automated incoming and outgoing messages', 'Meta-approved message templates', 'Interactive buttons and quick replies', 'Documents, images and links', 'Delivery status tracking', 'Full communication history', 'Bulk and scheduled sending']),
        L('Your Number, Your Data', ['The WhatsApp Business account and the school’s data remain the property of the school throughout.', 'Start from an Excel sheet of students and parents; connect to your ERP later when access is available.', 'Sender, recipient, time and delivery status are logged for every message.']),
      ],
      callout: { title: 'Targeting That Matches How a School Actually Works', text: 'School → Class → Section → Student → Parent. Send one circular to the whole school, a homework note to a single section, or a fee reminder to one parent — from the same screen.' },
      cta: 'Automate WhatsApp for Your School' },
    { no: '05', tag: 'Core Automation', title: 'Alerts, Circulars, Fee Reminders, Homework and Leave — Sent Automatically', img: IMG + 'photo-mobile.jpg', imgAlt: 'Mobile phone showing notifications',
      paras: ['Send targeted communication to the right audience, trigger attendance alerts from your attendance data, and chase fees politely — without lifting the phone. Teachers publish once; parents are informed instantly, and apply for leave in a guided chat.'],
      featuresTitle: 'Alerts & Reminders',
      features: ['Circulars, holidays and emergency or event notices', 'Bulk and scheduled messages', 'Daily attendance, absent and late alerts, confirmation workflow', 'Upcoming, due and overdue fee reminders', 'Pending amount and pay link', 'Payment and receipt notices'],
      listTitle: 'Scheduled Messaging',
      list: ['Fee reminder 5 days before due date', 'Exam reminder 1 day before', 'PTA reminder 2 days before', 'Homework reminder at a set time each evening'],
      more: [
        L('Homework Automation', ['Class-wise and subject-wise homework', 'Submission deadlines and reminders', 'PDF and study-material sharing']),
        L('Examination Automation', ['Timetable and subject reminders', 'Hall-ticket info and instructions', 'Result-publication notification']),
        L('Leave Request Workflow', ['Parent messages school', 'Student verified', 'Date and reason', 'Teacher / admin approval', 'Parent gets status']),
        L('Status Tracking', ['Pending, Approved and Rejected statuses', 'Student verification before any request is accepted', 'Teachers or admins approve or reject from WhatsApp or the dashboard', 'Every request is logged for reports and audits']),
      ],
      callout: { title: 'Nothing Goes Out Without the School’s Approval', text: 'Every template is drafted by Innovexa, approved by the school and registered with Meta before it can be used. Automated rules decide when a message is sent — the school always decides what it says. No more leave letters at the gate: half-day requests, medical leave and early pick-up are each verified, approved and recorded without a single phone call.' },
      cta: 'Request a Consultation' },
    { no: '06', tag: 'Admissions & Digital Presence', title: 'A 24/7 Admission Desk That Never Misses a Lead', img: IMG + 'photo-marketing.jpg', imgAlt: 'Team planning admissions campaigns',
      paras: ['Every WhatsApp enquiry gets an instant answer, structured details are captured automatically, and your counsellor is alerted to follow up while the parent is still interested.', 'Most admission enquiries are lost not to competitors but to delay. An instant reply, a captured number and a reminded counsellor turn the same marketing spend into more confirmed seats.'],
      featuresTitle: 'What the Assistant Answers',
      features: ['Classes and process', 'Fees and documents', 'Facilities', 'Transport and hostel', 'Timings and location', 'Campus visit'],
      listTitle: 'What We Capture on Every Lead',
      list: ['Parent name and mobile number', 'Student name and current class', 'Required class and location', 'Admission requirement', 'Preferred callback time'],
      workflowTitle: 'Lead Flow', workflow: ['Website / Facebook / Instagram', 'WhatsApp', 'AI Admission Assistant', 'Details captured', 'Admission info', 'Campus visit', 'Counsellor follow-up'],
      more: [
        L('PTA & Events', ['PTA invitations, confirmations, reminders and response tracking', 'Annual Day, Sports Day, trips and workshops: invite, register, remind']),
        L('Transport & Feedback', ['Routes, pickup points, timings, delay and arrival alerts', 'Teacher, event, transport and satisfaction surveys', 'Real-time GPS bus tracking can be added as a separate integration']),
        L('School Website', ['Academics, facilities, faculty', 'Events, gallery, circulars', 'Admission enquiry and contact', 'Google Maps and WhatsApp click-to-chat', 'AI FAQ assistant on the site']),
        L('Digital Growth', ['Website development and SEO', 'Google Business Profile', 'Facebook, Instagram, YouTube', 'Admission campaigns', 'Creatives, reels and videos', 'Parent testimonials']),
      ],
      callout: { title: 'One Number, One Brand, One Experience', text: 'A parent who sees your campaign, messages the same WhatsApp number, books a campus visit and later receives their child’s attendance alert never has to switch channels — and your school never has to re-explain itself.' },
      cta: 'Request a Consultation' },
    { no: '07', tag: 'Admin Dashboard, Security & Integrations', title: 'Total Control from a Simple Web Dashboard', img: IMG + 'photo-software.jpg', imgAlt: 'Developer working on a dashboard application', flip: true,
      paras: ['A responsive dashboard lets authorised staff send campaigns, manage templates, approve leave, follow up leads and read reports — from desktop or mobile. It is built around the three or four things school staff do every day, and training is included, in person, until the team is comfortable.'],
      featuresTitle: 'Dashboard Modules',
      features: ['Students & Parents', 'Classes & Sections', 'Teachers', 'Messages, Templates, Campaigns and Scheduled', 'Attendance and Fees', 'Homework and Exams', 'Leave Requests', 'Admission Leads', 'Events and Feedback', 'History and Reports'],
      listTitle: 'Role-Based Access',
      list: ['Super Admin: Full system, schools, users and configuration', 'School Admin: Students, messaging, templates, campaigns, reports', 'Teacher: Own classes — homework, announcements, leave approvals', 'Admission Counsellor: Admission leads and follow-ups only', 'Other authorised staff: Limited modules as assigned by the school'],
      more: [
        L('Integration Possibilities', ['School ERP', 'Student Information System', 'Attendance System', 'Fee Management', 'Payment Gateway', 'Transport / GPS', 'Existing school database', 'Where APIs or suitable data access are available']),
        L('Student and Parent Data, Handled Carefully', ['Access: role-based permissions; a teacher sees only their own classes', 'Audit: every message, approval and lead action is logged against a named user', 'Ownership: the data stays the school’s and can be exported at any time']),
        L('Reports & History', ['Sent, delivered and failed messages', 'Attendance, fees, leads and leave', 'Responses and campaign performance', 'Recipient, type, date and time, delivery and read status']),
      ],
      callout: { title: 'Built for the Person at the Front Desk', text: 'Sending a circular to Class 8 should take less time than finding the register. Requirements are evaluated before implementation; integration depends on available technical access.' },
      cta: 'Book a Discovery & Demo Session' },
  ],
  why: {
    heading: 'What Each Group Gains',
    items: [
      ['Students', 'Future-ready AI skills, practical project experience, digital literacy and career awareness.'],
      ['Teachers', 'Reduced repetitive work, faster content creation and AI-assisted teaching.'],
      ['Parents', 'Faster communication, WhatsApp-based support, automated reminders and easy information.'],
      ['Management', 'Reduced administrative workload, improved admission follow-up and technology-enabled operations.'],
    ],
  },
  panels: [
    { heading: 'Start with the Essentials, Grow into Advanced Automation',
      cards: [
        L('Phase 1 · Core Implementation', ['WhatsApp Business integration', 'Parent communication', 'Attendance alerts and fee reminders', 'Homework and exam notifications', 'PTA notifications', 'Leave request automation', 'Admission enquiry and AI Parent Assistant', 'Admin dashboard, message templates and scheduled messages', 'Communication history and basic reports', 'AI training for students and teachers']),
        L('Phase 2 · Advanced Automation', ['School ERP integration', 'Online fee payment', 'Advanced transport tracking', 'AI voice assistant', 'Automated result analysis', 'Student performance alerts', 'AI-generated parent reports', 'Advanced analytics', 'Mobile application', 'Multi-school and multi-branch management', 'Student AI innovation program']),
      ],
      callout: { title: 'Pilot with One Class, Scale to the Whole School', text: 'Begin with a single class or section to validate the flows, then roll out school-wide — a low-risk start.' } },
    { heading: 'Clear Expectations on Both Sides',
      cards: [
        L('School Provides', ['School information', 'Student and parent data', 'Class and section information', 'Fee information', 'School FAQs', 'WhatsApp Business account access', 'Existing ERP / API access, if integration is required', 'Message content and approval', 'Authorised staff details']),
        L('Third-party Costs (Charged Separately, If Applicable)', ['WhatsApp Business / Meta messaging charges', 'WhatsApp API provider charges', 'AI API usage charges', 'Cloud hosting', 'SMS services', 'Payment gateway charges', 'GPS / map services', 'Third-party software subscriptions']),
      ],
      callout: { title: 'Scope', text: 'The final implementation scope depends on the school’s existing infrastructure, data availability, WhatsApp Business API capabilities and third-party integrations. Packages and pricing are shared after a discovery session, and a formal quotation follows.' } },
  ],
  process: {
    heading: 'Typical Journey',
    flow: 'AI Awareness → AI Productivity → WhatsApp Automation → Admission Automation → School AI Platform → AI Innovation Program',
    steps: [
      ['Discover', 'Map your data, FAQs and current communication process.'],
      ['Set Up', 'Connect the WhatsApp Business API.'],
      ['Build', 'Configure the modules your school needs.'],
      ['Approve', 'Draft templates, approve them and register with Meta.'],
      ['Train', 'In-person training for admin staff and teachers.'],
      ['Go Live', 'Launch with ongoing support and periodic workshops.'],
    ],
  },
  faq: {
    heading: 'Frequently Asked Questions',
    items: [
      ['Does Innovexa offer school ERP and WhatsApp automation for schools in Hyderabad?', 'Yes. Innovexa is based in Hitec City, Hyderabad and offers school AI training, WhatsApp automation for parent communication and admissions, and an admin dashboard. The discovery and demo session can be held at your campus or online.'],
      ['What does Innovexa’s school solution include?', 'The core phase includes WhatsApp Business integration, parent communication, attendance alerts, fee reminders, homework and exam notifications, leave request automation, admission enquiry handling with an AI Parent Assistant, and an admin dashboard. AI training for students and teachers can be added.'],
      ['Can our school start with a small pilot?', 'Yes. You can begin with a single class or section to validate the flows, then roll out school-wide.'],
      ['Who approves the messages sent to parents?', 'The school does. Innovexa drafts each template, the school approves it and it is registered with Meta before use. Automated rules decide when a message is sent, but the school always decides what it says.'],
      ['Are WhatsApp and AI usage costs included?', 'Third-party costs, such as WhatsApp Business and Meta messaging charges, API provider charges, AI API usage, cloud hosting, SMS and payment gateway charges, are charged separately where applicable. Packages and pricing are shared after a discovery session, followed by a formal quotation.'],
      ['What is the first step?', 'A School AI Discovery & Demo Session of about 45 minutes, at your campus or online, followed by a customised implementation plan and quotation, and then a pilot with one class.'],
    ],
  },
  final: {
    kicker: 'Recommended First Step',
    sub: 'School AI Discovery & Demo Session — in one sitting we map your school’s current position across eight areas: communication, teacher activities, parent challenges, admissions, existing software, digital presence, IT requirements and AI automation opportunities.',
    heading: 'Let’s Turn AI and WhatsApp into Your School’s Smartest Advantage',
    text: 'Less manual work. Faster communication. Better parent experience. Future-ready students. Smarter school operations. We automate today. You lead tomorrow.',
    ctas: ['Book a Discovery & Demo Session', 'Request a Consultation', 'Contact Innovexa'],
    line: 'Step 1: a 45-minute discovery and demo session at your campus or online · Step 2: a customised implementation plan and quotation · Step 3: a pilot with one class — live within weeks, not terms.',
  },
  note: 'Timelines are confirmed after data availability, template approvals and integration access are agreed with the school. Sample figures and illustrations are indicative; final screens are tailored to the school.',
};

// ---- Home: services accordion, expertise strip text, ratings ----
export const HOME_SERVICES = {
  tag: 'What We Offer',
  heading: 'Our Services',
  text: 'From custom software and AI automation to websites, digital marketing and hosting — everything your business needs to build, launch and grow online, from one team.',
  items: [
    { label: 'Web & Mobile Application', to: '/software-development/', img: IMG + 'photo-software.jpg', alt: 'Developer writing code on a laptop',
      desc: 'Our main business goal: custom web and mobile applications built around your business.',
      points: ['Full stack web applications', 'Mobile apps with Flutter', 'AI and automation built in', 'Maintenance and long-term support'] },
    { label: 'AI Agents & WhatsApp Automation', to: '/ai-agents-whatsapp-automation/', img: IMG + 'photo-ai-hero.jpg', alt: 'Friendly robot on a blue network background',
      desc: 'AI agents, agentic AI and WhatsApp automation that answer customers and run business workflows.',
      points: ['AI agents for customer support', 'Agentic AI for multi-step workflows', 'WhatsApp Business automation', 'Human handover and approvals'] },
    { label: 'Website Design & Development', to: '/website-designing-services/', img: IMG + 'photo-web.jpg', alt: 'Website design on a laptop screen',
      desc: 'Modern, responsive websites with SEO, AEO and GEO foundations, an AI agent and WhatsApp automation.',
      points: ['Corporate and e-commerce websites', 'React front end, Python back end', 'SEO, AEO and GEO-ready structure', 'Domain, hosting and SSL assistance'] },
    { label: 'Digital Marketing', to: '/digital-marketing-services/', img: IMG + 'photo-marketing.jpg', alt: 'Team planning a digital marketing campaign',
      desc: 'SEO, AEO and GEO, social media and ads that bring qualified leads.',
      points: ['Search engine optimization', 'Answer and generative engine optimization', 'Social media and content', 'Google and social ads'] },
    { label: 'Domains & Hosting', to: '/domain-hosting-services/', img: IMG + 'photo-hosting.jpg', alt: 'Rows of web servers',
      desc: 'Domain registration and reliable hosting, set up and managed on GoDaddy, Hostinger and more.',
      points: ['Domain registration', 'Shared, VPS and cloud hosting', 'SSL, email and backups', 'Setup and migration'] },
    { label: 'School ERP Software', to: '/school-erp-software/', img: IMG + 'photo-school.jpg', alt: 'Teacher and students in a classroom',
      desc: 'School management with AI training, WhatsApp automation and admission growth.',
      points: ['Attendance, fees and homework alerts', 'Admission enquiry automation', 'Teacher productivity with AI', 'Admin dashboard and reports'] },
    { label: 'Training & Placements', to: '/training-placement/', img: IMG + 'photo-training.jpg', alt: 'Students learning in a computer lab',
      desc: 'Industry-ready training in full stack development and AI automation, with placement support.',
      points: ['Full stack development', 'AI automation with n8n and Claude', 'Live project experience', 'Resume and interview preparation'] },
  ],
};

export const EXPERTISE_STRIP = {
  tag: 'Our Technology Stack',
  heading: 'We Expertise In',
  text: 'From React, Flutter and WordPress to Python and .NET — and AI automation with n8n and Claude — our team builds fast, secure and scalable products on the tools modern businesses trust.',
};

// Hero slides: one per service, auto-advancing
export const HERO_SLIDES = [
  { bg: IMG + 'photo-software.jpg', title: 'Web & Mobile Application Development', subtitle: 'Web, Mobile And AI-Powered Applications',
    desc: 'We design and build reliable software around your business — fast, secure and ready to scale.', to: '/software-development/', cta: 'Explore Web & Mobile Application' },
  { bg: IMG + 'photo-ai-hero.jpg', title: 'AI Agents & WhatsApp Automation', subtitle: 'Intelligent Automation For Your Business',
    desc: 'Answer customers around the clock, capture leads and run multi-step workflows with AI agents and WhatsApp automation.', to: '/ai-agents-whatsapp-automation/', cta: 'Explore AI Automation' },
  { bg: IMG + 'photo-web.jpg', title: 'AI-Powered Website Design & Development', subtitle: 'SEO, AEO And GEO-Ready Websites',
    desc: 'Modern, responsive websites with search optimization foundations, an AI agent and WhatsApp automation.', to: '/website-designing-services/', cta: 'Explore Website Design' },
  { bg: IMG + 'photo-marketing.jpg', title: 'Digital Marketing That Grows Your Business', subtitle: 'SEO, AEO, GEO And Social Media',
    desc: 'Get found on search engines and AI answer platforms, and turn visitors into qualified enquiries.', to: '/digital-marketing-services/', cta: 'Explore Digital Marketing' },
  { bg: IMG + 'photo-hosting.jpg', title: 'Domains & Hosting', subtitle: 'Reliable Hosting, Managed For You',
    desc: 'Domain registration and dependable hosting, set up and managed on GoDaddy, Hostinger and more.', to: '/domain-hosting-services/', cta: 'Explore Domains & Hosting' },
];

// Reviews: fill in real values. Ratings and quotes are shown only when provided — nothing here is invented.
export const REVIEWS = {
  tag: 'Testimonials',
  heading: 'What Our Clients Say',
  text: 'Trusted by businesses and learners. Read our reviews or share your own experience with Innovexa.',
  platforms: [
    { name: 'Google', rating: null, count: null, url: 'https://www.google.com/search?q=Innovexa+Hyderabad+reviews', cta: 'Review Us On Google' },
    { name: 'Justdial', rating: null, count: null, url: 'https://www.justdial.com/Hyderabad/Innovexa-Hitech-City/040PXX40-XX40-260320221355-U5S6_BZDET', cta: 'Review Us On Justdial' },
  ],
  items: [
    // { name: 'Client Name', role: 'Company, City', text: 'Their real review text…', rating: 5 },
  ],
};

// Training & Placements photo gallery (client-supplied photos of sessions and events)
export const TRAINING_GALLERY = {
  heading: 'Training In Action',
  text: 'A look at our hands-on lab sessions, seminars and events with students and colleges across Tamil Nadu.',
  photos: [
    { src: IMG + 'training-1.jpg', alt: 'Students working on laptops in a hands-on training lab', cap: 'Hands-on lab session — Akshaya College of Engineering and Technology, Coimbatore' },
    { src: IMG + 'training-2.jpg', alt: 'Seminar on Digital Intelligence in Product Design', cap: 'Seminar on Digital Intelligence in Product Design' },
    { src: IMG + 'training-3.jpg', alt: 'Group photo on stage at an AI event', cap: 'AI event — Nehru Institute of Technology, Coimbatore' },
    { src: IMG + 'training-4.jpg', alt: 'Students attending a session in a large hall', cap: 'Guest session with students in a college auditorium' },
    { src: IMG + 'training-5.jpg', alt: 'Students learning with a trainer in a computer lab', cap: 'Trainer-led practice in the computer lab' },
    { src: IMG + 'training-6.jpg', alt: 'Audience at a Startup TN programme', cap: 'Startup TN programme — Ramanathapuram' },
  ],
};
