// SOURCE OF TRUTH: text extracted verbatim from https://innovexa.in/ (see CONTENT_INVENTORY.md)
// Images are self-hosted from /public/uploads (copied from the original site). To hot-link the originals instead,
// set VITE_ASSET_BASE=https://innovexa.in/wp-content/uploads/ in .env
import { TRAINING_GALLERY, HERO_SLIDES, MENU, TRAINING, SOFTWARE, MARKETING_SECTIONS, HOSTING_SECTIONS } from './offerings.js';
const U = import.meta.env?.VITE_ASSET_BASE || '/uploads/';

export const SITE = {
  name: 'Innovexa',
  logo: U + '2025/12/logo-final.png',
  phone: '+91 7396494242',
  phoneHref: 'tel:+917396494242',
  email: 'info@innovexa.in',
  address: ['Plot 20, HUDA Techno Enclave,', 'Hitec City, Hyderabad,', 'Telangana, 500081.'],
  kovilpatti: { name: 'Kovilpatti Branch', lines: ['1231/6E1, Annamalai Nagar 4th Street,', 'Manthithoppu Road, Kovilpatti – 628502,', 'Thoothukudi District, Tamil Nadu.'], inline: '1231/6E1, Annamalai Nagar 4th Street, Manthithoppu Road, Kovilpatti – 628502, Thoothukudi District, Tamil Nadu.' },
  hydName: 'Head Office, Hyderabad',
  addressInline: 'Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad, Telangana, 500081.',
  footerAddress: 'Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad, Telangana, 500081.',
  whatsapp: 'https://wa.me/917396494242?text=Hi%20Innovexa,%20I%20want%20to%20discuss%20a%20project',
  instagram: 'https://www.instagram.com/innovexa_official/',
  facebook: 'https://www.facebook.com/fb.innovexa',
  // Google Maps links built from the office coordinates already used by the embedded map (17°26'45.6"N 78°23'04.9"E)
  mapsLink: 'https://www.google.com/maps/search/?api=1&query=17.44600,78.38469',
  directionsLink: 'https://www.google.com/maps/dir/?api=1&destination=17.44600,78.38469',
  mapEmbed: 'https://maps.google.com/maps?q=17%C2%B026%2745.6%22N%2078%C2%B023%2704.9%22E&t=m&z=10&output=embed&iwloc=near',
  copyright: '©2026. innovexa. All Rights Reserved.',
  footerAbout:
    'Innovexa is a technology and design company delivering smart digital solutions through expert web and mobile application development, website design, and innovative digital experiences.',
};

export const NAV = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about-us/' },
  { label: 'Services', children: MENU },
  { label: 'Training & Placements', to: '/training-placement/' },
  { label: 'Contact Us', to: '/contact-us/' },
];

export const FOOTER_LINKS = [
  { label: 'Website Design & Development', to: '/website-designing-services/' },
  { label: 'Web & Mobile Application', to: '/software-development/' },
  { label: 'AI Agents & WhatsApp Automation', to: '/ai-agents-whatsapp-automation/' },
  { label: 'Digital Marketing Services', to: '/digital-marketing-services/' },
  { label: 'Domain And Hosting Providers', to: '/domain-hosting-services/' },
];

export const POSTS = [
  {
    slug: 'how-to-choose',
    path: '/2026/02/25/how-to-choose-the-best-website-designing-company-in-india/',
    title: 'How To Choose The Best Website Designing Company In India',
    pageTitle: 'How to Choose the Best Website Designing Company in India',
    excerpt: 'Introduction In today’s digital world, your website is the first…',
    image: U + '2026/01/wd.webp',
    imageAlt: 'How to Choose the Best Website Designing Company in India',
    thumb: U + '2026/01/wd-80x60.webp',
    date: 'Feb 25, 2026',
    category: 'Technology',
    hasMeta: true,
    blocks: [
      ['h', 'Introduction'],
      ['p', 'In today’s digital world, your website is the first impression of your business. Whether you run a startup, small business, or established company, choosing the right website designing company in India can significantly impact your online success. A professionally designed website not only looks attractive but also helps generate leads, improve credibility, and increase conversions.'],
      ['p', 'But with so many agencies available, how do you choose the best one?'],
      ['p', 'This guide will help you make the right decision.'],
      ['h', 'Understand Your Business Requirements'],
      ['p', 'Before selecting a website designing company, clearly define your goals:'],
      ['ul', ['Do you need a business website or an eCommerce store?', 'Do you want lead generation or online sales?', 'Do you need SEO optimization?', 'Do you require domain and hosting services?']],
      ['p', 'Knowing your requirements helps you choose a company that specializes in your needs.'],
      ['h', 'Check Their Portfolio'],
      ['p', 'A reliable website designing company should have a strong portfolio.'],
      ['p', 'Look for:'],
      ['ul', ['Modern and responsive designs', 'Fast-loading websites', 'Mobile-friendly layouts', 'Industry-specific experience']],
      ['p', 'Reviewing past projects gives you confidence in their skills and creativity.'],
      ['h', 'Ensure SEO-Friendly Website Design'],
      ['p', 'Many businesses make the mistake of choosing design over performance.'],
      ['p', 'A good website must be:'],
      ['ul', ['SEO optimized', 'Fast loading', 'Mobile responsive', 'Secure (HTTPS enabled)', 'Structured properly with headings']],
      ['p', 'Without SEO-friendly structure, your website may never rank on Google.'],
      ['p', 'That’s why choosing a company that also offers SEO services is important.'],
      ['h', 'Check Technical Expertise'],
      ['p', 'A professional agency should offer:'],
      ['ul', ['Custom website development', 'WordPress development', 'eCommerce solutions', 'Secure hosting setup', 'Domain management']],
      ['p', 'Technical expertise ensures your website runs smoothly without errors.'],
      ['h', 'Ask About Digital Marketing Support'],
      ['p', 'A website alone is not enough.'],
      ['p', 'After launch, you need:'],
      ['ul', ['SEO services', 'Social media marketing', 'Google Ads', 'Content marketing']],
      ['p', 'Choosing a company that provides complete digital marketing services saves time and ensures consistent growth.'],
      ['h', 'Compare Pricing & Transparency'],
      ['p', 'The best website designing company in India will offer:'],
      ['ul', ['Clear pricing structure', 'No hidden charges', 'Transparent communication', 'Ongoing support']],
      ['p', 'Avoid companies offering extremely cheap packages with unrealistic promises.'],
      ['p', 'Quality always matters more than price.'],
      ['h', 'Check Client Reviews & Testimonials'],
      ['p', 'Reviews show real customer experiences.'],
      ['p', 'Look for:'],
      ['ul', ['Positive feedback', 'Long-term clients', 'Case studies', 'Proven results']],
      ['p', 'Trustworthy companies proudly display client testimonials.'],
      ['h', 'Why Choose Innovexa?'],
      ['p', 'Innovexa is a professional website designing and digital marketing company in India, offering:'],
      ['ul', ['Responsive website designing services', 'SEO-optimized website development', 'Digital marketing strategies', 'Domain & hosting solutions', 'Performance-driven results']],
      ['p', 'Our team focuses on building websites that not only look good but also rank higher on Google and generate real business growth.'],
      ['h', 'Conclusion'],
      ['p', 'Choosing the best website designing company in India requires careful research. Focus on experience, SEO knowledge, technical expertise, and transparency.'],
      ['p', 'A professionally designed website is an investment that helps your business grow online.'],
      ['p', 'If you’re looking for reliable website designing, SEO, and digital marketing services, Innovexa is here to help.'],
    ],
  },
  {
    slug: 'transforming',
    path: '/2021/01/04/insurance-habit-among-people/',
    title: 'Transforming The Way We Live And Work',
    pageTitle: 'Transforming the Way We Live and Work',
    excerpt: 'Artificial Intelligence (AI) is no longer a concept of the…',
    image: U + '2021/01/ai.webp',
    imageAlt: 'Transforming the Way We Live and Work',
    thumb: U + '2021/01/ai-80x60.webp',
    hasMeta: false, // the live page renders only the article body (no header/meta)
    blocks: [
      ['p', 'Artificial Intelligence (AI) is no longer a concept of the future—it is shaping our present in powerful ways. From smartphones and smart assistants to healthcare and business automation, AI is transforming how we live, work, and make decisions.'],
      ['p', 'AI refers to machines and software that can think, learn, and perform tasks that normally require human intelligence. Technologies such as machine learning, natural language processing, and computer vision allow AI systems to analyze data, recognize patterns, and improve over time.'],
      ['p', 'One of the biggest impacts of AI is in business and productivity. Companies are using AI to automate routine tasks, improve customer service through chatbots, analyze customer behavior, and make faster, data-driven decisions. This not only saves time and costs but also improves efficiency and accuracy.'],
      ['p', 'AI is also making a difference in healthcare and education. In healthcare, AI helps doctors detect diseases earlier, analyze medical images, and personalize treatments. In education, AI-powered tools support personalized learning, online tutoring, and skill development, making education more accessible.'],
      ['p', 'However, along with opportunities come challenges. Ethical concerns, data privacy, and the need for responsible AI usage are important discussions today. Human oversight, transparency, and proper regulation are essential to ensure AI benefits society as a whole.'],
      ['p', 'In conclusion, Artificial Intelligence is a powerful tool that continues to evolve rapidly. When used responsibly, AI has the potential to drive innovation, create new opportunities, and improve the quality of life across industries. Staying informed and adaptable is the key to embracing the AI-driven future.'],
    ],
  },
  {
    slug: 'creating-videos',
    path: '/2021/01/04/start-a-better-future-with-our-policy/',
    title: 'Creating Videos Using AI',
    pageTitle: 'Creating Videos Using AI',
    excerpt: 'Video content has become one of the most powerful ways…',
    image: U + '2021/01/aiv.webp',
    imageAlt: 'Creating Videos Using AI',
    thumb: U + '2021/01/aiv-80x60.webp',
    heroImage: U + '2021/01/aiv-902x550.webp',
    date: 'Jan 4, 2021',
    category: 'Technology',
    tags: ['AI', 'Ai Videos', 'Create Videos'],
    hasMeta: true,
    blocks: [
      ['p', 'Video content has become one of the most powerful ways to communicate ideas, promote brands, and engage audiences. With the rise of Artificial Intelligence (AI), creating high-quality videos is now faster, easier, and more affordable than ever before.'],
      ['p', 'AI-powered video creation tools allow users to generate videos without advanced editing skills. By simply providing text, images, or voice inputs, AI can automatically create scripts, add visuals, generate voiceovers, apply animations, and even suggest background music. This has opened new opportunities for businesses, educators, and content creators.'],
      ['p', 'One major advantage of using AI for video creation is time efficiency. Traditional video production often takes days or weeks, but AI tools can produce professional-looking videos in minutes. This helps brands maintain consistency and respond quickly to trends.'],
      ['p', 'AI is also transforming marketing and social media. Companies can create promotional videos, product demos, reels, and explainer videos tailored for different platforms. AI analyzes audience behavior to optimize video length, style, and messaging for better engagement.'],
      ['p', 'In education and training, AI-generated videos are being used for online courses, tutorials, and skill development programs. Personalized video content improves learning experiences and makes complex topics easier to understand.'],
      ['p', 'While AI simplifies video creation, creativity and human input remain essential. AI works best as a supportive tool—helping creators focus more on ideas and storytelling rather than technical challenges.'],
      ['p', 'In conclusion, AI-driven video creation is redefining content production. By combining human creativity with AI technology, anyone can create impactful videos and stay competitive in the digital world.'],
    ],
  },
];

export const HOME = {
  slides: HERO_SLIDES,
  intro: {
    heading: 'Innovative Software & Web Solutions For Growing Businesses.',
    button: 'Let’s Start Our Journey',
    points: [
      { title: 'Why Us?', text: 'We turn ideas into powerful digital products using modern technologies and creative thinking. At Innovexa, we focus on quality, transparency, and results you can trust.' },
      { title: 'Vision', text: 'To become a trusted global technology partner by delivering innovative, scalable, and impactful digital solutions that empower businesses to grow and succeed in a digital-first world.' },
      { title: 'Mission', text: 'To design and develop high-quality software and digital solutions using modern technologies, creative thinking, and customer-focused strategies' },
    ],
  },
  webHeading: 'Website Designing Services In Hyderabad',
  webLinkLabel: 'Web Design',
  webPara:
    'Looking for a professional website designing service in Hyderabad? At Innovexa, we create responsive, modern, and SEO-optimized websites that help your business stand out online. Whether you need a corporate website, e-commerce platform, or custom web solution, our team of expert designers delivers high-quality results tailored to your needs.',
  about: {
    tag: 'About Us',
    heading: 'Builds Technology That Empowers Businesses For The Future.',
    image: U + '2026/01/sri.webp',
    imageAlt: 'Founder of Innovexa website design company in Hyderabad',
    paras: [
      'Innovexa is a software and web design company dedicated to building smart digital solutions. We specialize in web and mobile application development, website design, and creative digital experiences. Our team blends innovation, technology, and strategy to deliver measurable results. We help businesses grow, adapt, and succeed in a digital-first world.',
      'Innovexa is headquartered at Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad, Telangana 500081, with a branch in Kovilpatti, Tamil Nadu. We serve businesses in Hyderabad with website design, web and mobile application development, AI agents and WhatsApp automation, digital marketing, and domain and hosting services. We also work with businesses in Visakhapatnam (Vizag), Vijayawada and Guntur.',
      'We partner with businesses to create reliable software and visually impactful designs. Our solutions are tailored, scalable, and aligned with real business goals. From concept to launch, we deliver technology that drives growth and trust.',
    ],
    button: 'More About Us',
  },
  best: {
    tag: 'What We’re Best At',
    heading: 'Delivering Innovation Through Technology, Design, And Strategy.',
    cards: [
      { title: 'Web & Mobile Application', img: U + '2026/10/photo-software.jpg', alt: 'Web and mobile application services in Hyderabad by Innovexa' },
      { title: 'Web Designing', img: U + '2026/10/photo-web.jpg', alt: 'Website designing services in Hyderabad by Innovexa' },
      { title: 'Web Applications', img: U + '2026/10/photo-webapp.jpg', alt: 'Web application development services in Hyderabad by Innovexa' },
      { title: 'SEO & GEO', img: U + '2026/10/photo-seo.jpg', alt: 'SEO services in Hyderabad by Innovexa' },
      { title: 'Digital Marketing', img: U + '2026/10/photo-marketing.jpg', alt: 'Digital Marketing services in Hyderabad by Innovexa' },
      { title: 'Mobile Apps', img: U + '2026/10/photo-mobile.jpg', alt: 'Mobile App services in Hyderabad by Innovexa' },
    ],
  },
  expertise: {
    tag: 'Expertise That Drives Results',
    heading: 'Smart Solutions Crafted To Help Your Business Grow Faster.',
    para:
      'Smart solutions crafted to help your business grow faster, we combine technology, creativity, and strategy to deliver impactful digital results. Our team builds reliable software and engaging web experiences tailored to your business goals. We focus on performance, scalability, and user experience at every stage of development. Every solution we create is designed to support long-term growth and success.',
    image: U + '2026/01/unnamed.webp',
    imageAlt: 'Corporate Office of innovexa in Hyderabad',
    tech: [
      ['1.jpg', 'React JS development by Innovexa, Hyderabad'],
      ['@n8n', 'n8n workflow automation by Innovexa'],
      ['3.jpg', 'Flutter app development by Innovexa, Hyderabad'],
      ['4.jpg', 'Bootstrap website design by Innovexa, Hyderabad'],
      ['5.jpg', 'WordPress website design by Innovexa, Hyderabad'],
      ['@claude', 'Claude AI integration by Innovexa'],
      ['7.jpg', 'Python development by Innovexa, Hyderabad'],
      ['8.jpg', '.NET development by Innovexa, Hyderabad'],
    ].map(([f, alt]) => ({ src: f[0] === '@' ? U + '2026/10/tech-' + f.slice(1) + '.svg' : U + '2025/12/' + f, alt })),
  },
  counters: [
    { to: 40, suffix: '+', label: 'Employees' },
    { to: 20, suffix: '+', label: 'Experience' },
    { to: 300, suffix: '+', label: 'Happy Clients' },
    { to: 2, suffix: '', label: 'Our Branches' },
  ],
  why: {
    heading: 'Why Choose Innovexa For Your Website Design?',
    items: [
      'Experienced web designers in Hyderabad',
      'Fully responsive & mobile-friendly websites',
      'SEO-friendly designs to boost Google rankings',
      'Affordable pricing without compromising quality',
      'Fast turnaround & dedicated support',
    ],
  },
  servicesList: {
    heading: 'Our Website Design Services In Hyderabad',
    items: [
      ['Corporate Website Design:', 'Showcase your brand professionally.'],
      ['E-commerce Website Design:', 'Sell your products online with ease.'],
      ['Custom Web Applications:', 'Tailored solutions for unique business needs.'],
      ['Website Maintenance & Support:', 'Keep your website running smoothly.'],
    ],
  },
  cta: {
    heading: 'Ready To Build Your Dream Website?',
    text: 'Contact Innovexa today to discuss your project and get a free consultation.',
    button: 'Contact',
  },
  faq: {
    heading: 'Frequently Asked Questions',
    items: [
      ['Which cities does Innovexa serve?', 'Innovexa is based in Hitec City, Hyderabad, which is our primary location, and also has a branch in Kovilpatti. We serve businesses in Hyderabad, Visakhapatnam (Vizag), Vijayawada and Guntur. Innovexa’s offices are in Hyderabad (head office) and Kovilpatti; Vizag, Vijayawada and Guntur are service areas, not office locations.'],
      ['Which IT company in Hitec City, Hyderabad builds websites and mobile apps?', 'Innovexa is a technology and design company at Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad. We design websites and build web and mobile applications, AI agents and WhatsApp automation, and also provide digital marketing and hosting for businesses in Hyderabad.'],
      ['How do I get directions to Innovexa’s Hyderabad office?', 'Our head office is at Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad, Telangana 500081. Use the Get Directions link in the contact section of this page or on our Contact Us page to open it in Google Maps.'],
      ['What does Innovexa do?', 'Innovexa is a technology and design company in Hyderabad. We build web and mobile applications, design and develop websites, create AI agents and WhatsApp automation, run digital marketing including SEO, AEO and GEO, provide domain and hosting services, build School ERP software and offer full stack and AI automation training.'],
      ['Where is Innovexa located?', 'Our head office is at Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad, Telangana 500081. We also have a branch at 1231/6E1, Annamalai Nagar 4th Street, Manthithoppu Road, Kovilpatti 628502, Thoothukudi District, Tamil Nadu.'],
      ['Does Innovexa build websites and mobile apps?', 'Yes. We design responsive websites and build web applications and Android and iOS mobile apps using technologies such as React, Node.js, Python, .NET and Flutter, with AI and workflow automation added where it helps.'],
      ['What are SEO, AEO and GEO?', 'SEO (Search Engine Optimisation) helps your pages rank on search engines such as Google. AEO (Answer Engine Optimisation) structures your content so voice assistants, featured snippets and AI answers can quote it. GEO (Generative Engine Optimisation) improves how your brand appears in answers from AI tools. These improve your technical and content foundations, but no one can guarantee rankings or inclusion in AI answers.'],
      ['How can I contact Innovexa?', 'Call +91 7396494242, email info@innovexa.in or use the enquiry form on our Contact Us page.'],
    ],
  },
  blog: {
    tag: 'Our News & Articles',
    heading: 'Latest Blog Posts',
    text: 'Our latest blogs bring you expert perspectives on web technologies, digital growth strategies, and innovative solutions for modern businesses.',
    readMore: 'Read More',
  },
  contact: {
    tag: 'Contact Us',
    heading: 'Get In Touch & Reach Us',
    phoneLabel: 'Phone Number',
    phoneText: 'Mobile no : +91 7396494242',
    addressLabel: 'Our Address',
    emailLabel: 'Email Address',
  },
};

export const ABOUT = {
  heroBg: U + '2026/01/abt.webp',
  pageTitle: 'About Us',
  tagline: 'Innovexa – Web Designing, SEO & Digital Marketing Experts',
  tag: 'Introduction About Us',
  heading: ['Driven By Innovation.', 'Built By Innovexa.'],
  intro: [
    'Innovexa is headquartered at Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad, Telangana 500081, and has a branch in Kovilpatti, Thoothukudi District, Tamil Nadu. It is a web and mobile application development, web design and AI automation company serving businesses in Hyderabad, and also works with businesses in Visakhapatnam (Vizag), Vijayawada and Guntur.',
    'Innovexa is a young and dynamic web and mobile application development and web designing company established in 2026, started by a passionate young woman entrepreneur with a vision to deliver smart, reliable, and affordable digital solutions. We focus on helping businesses build a strong online presence through innovative technology, creative design, and user-friendly applications. Our goal is to transform ideas into powerful digital experiences that support growth and long-term success.',
    'From the beginning, our mission has been to bridge the gap between innovative technology and practical business needs. We understand that in today’s digital era, a strong online presence is not just an advantage—it is a necessity. That’s why we focus on helping businesses establish, enhance, and grow their digital identity through cutting-edge technology, creative design strategies, and highly user-friendly applications.',
  ],
  vision: {
    title: 'Our Vision',
    paras: [
      'At Innovexa, our vision is to become a trusted global partner in digital transformation by delivering innovative, reliable, and future-ready technology solutions. We aspire to empower businesses of all sizes to harness the full potential of the digital world, enabling them to compete confidently in an ever-evolving marketplace. By combining creativity, advanced technology, and strategic thinking, we aim to build solutions that not only meet today’s demands but also anticipate tomorrow’s opportunities.',
      'We envision a future where businesses thrive through seamless digital experiences, strong online identities, and intelligent systems that drive efficiency and growth. Our goal is to continuously innovate, nurture talent, and maintain the highest standards of quality and integrity, ensuring that every solution we create contributes to long-term success and meaningful impact for our clients and communities.',
    ],
  },
  mission: {
    title: 'Our Mission',
    paras: [
      'At Innovexa, our mission is to deliver high-quality web and mobile application development and web design solutions that help businesses grow in the digital world. We focus on understanding each client’s unique requirements and transforming them into reliable, scalable, and user-friendly digital products. Through creativity, technology, and commitment, we aim to provide solutions that truly add value to our clients.',
      'We are dedicated to building long-term partnerships by offering transparent communication, timely delivery, and cost-effective services. By continuously improving our skills and adopting modern technologies, Innovexa strives to exceed expectations and support businesses with dependable digital solutions they can trust.',
    ],
  },
  faq: {
    heading: 'Frequently Asked Questions',
    items: [
      ['What is Innovexa?', 'Innovexa is a web and mobile application development and web design company that builds smart, reliable and affordable digital solutions, combining technology, creative design and user-friendly applications to help businesses grow online.'],
      ['What is Innovexa’s mission?', 'Our mission is to deliver high-quality web and mobile application development and web design solutions that help businesses grow in the digital world, through transparent communication, timely delivery and cost-effective services.'],
      ['Where are Innovexa’s offices?', 'Innovexa’s head office is at Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad, Telangana 500081. It also has a branch in Kovilpatti, Thoothukudi District, Tamil Nadu.'],
      ['Is Innovexa a software company in Hitec City, Hyderabad?', 'Yes. Innovexa is a web and mobile application development, web design and AI automation company with its head office in Hitec City, Hyderabad.'],
    ],
  },
};

export const SERVICE_PAGES = {
  marketing: {
    title: 'Digital Marketing',
    faq: {
      heading: 'Frequently Asked Questions',
      items: [
        ['Does Innovexa provide digital marketing for businesses in Vizag, Vijayawada and Guntur?', 'Yes. Innovexa offers SEO, AEO and GEO, social media, Google Ads and content marketing to businesses in Hyderabad, Visakhapatnam (Vizag), Vijayawada and Guntur. Innovexa’s offices are in Hyderabad (head office) and Kovilpatti; Vizag, Vijayawada and Guntur are service areas, not office locations. No ranking or AI visibility result is guaranteed.'],
      ['Does Innovexa provide SEO and digital marketing in Hyderabad?', 'Yes. Innovexa offers SEO, AEO and GEO, social media marketing, Google Ads and content marketing from its head office in Hitec City, Hyderabad, including local SEO and Google Business Profile support for Hyderabad businesses.'],
      ['What digital marketing services does Innovexa offer?', 'We offer SEO, AEO and GEO, social media marketing, Google Ads, content marketing, email campaigns and online branding, planned around your market, competitors and audience.'],
        ['What is the difference between SEO, AEO and GEO?', 'SEO helps your pages rank on search engines. AEO structures your content with clear answers, FAQs and schema markup so featured snippets, voice assistants and AI answers can quote it. GEO builds authoritative, well-structured content and consistent brand information so AI tools such as ChatGPT, Gemini, Claude and Perplexity can describe your business accurately.'],
        ['Can Innovexa guarantee first-page Google rankings?', 'No. Rankings and inclusion in AI-generated answers depend on many factors outside anyone’s control. We improve your technical foundations, content and visibility, and share transparent reports so you can see what is working.'],
        ['Do you help with local SEO and Google Business Profile?', 'Yes. Our SEO work includes keyword research, competitor analysis, on-page and technical SEO, content planning, link building, local SEO and Google Business Profile support.'],
        ['How do you track results?', 'We optimise continuously and report transparently. For GEO we also track how AI tools describe your brand, alongside the traffic and enquiries from your search and advertising campaigns.'],
      ],
    },
    metaTitle: 'Digital Marketing – Innovexa',
    crumb: 'Digital Marketing',
    extra: MARKETING_SECTIONS,
    paras: [
      'Innovexa provides digital marketing in Hyderabad from its head office in Hitec City, including SEO, AEO and GEO, social media, Google Ads and content, with local SEO and Google Business Profile support for Hyderabad businesses. We also support businesses in Visakhapatnam (Vizag), Vijayawada and Guntur.',
      'Innovexa is a full-service digital marketing company helping businesses build strong online presence and connect with the right audience. In today’s competitive world, digital marketing is essential for brand growth, and our strategies are designed to attract, engage, and convert customers effectively.',
      'We offer complete digital marketing solutions including SEO, social media marketing, Google Ads, content marketing, email campaigns, and online branding. Our team combines creativity with data-driven techniques to ensure your business reaches more people and generates quality leads.',
      'At Innovexa, we focus on targeted marketing and measurable results. We analyze your market, competitors, and audience to create customized campaigns that improve visibility, increase traffic, and boost sales across all digital platforms.',
      'We believe digital marketing is not just promotion — it’s growth. With continuous optimization, transparent reporting, and dedicated support, Innovexa helps your business stand out in the digital space. Partner with Innovexa for smart digital marketing strategies that deliver real success.',
    ],
  },
  hosting: {
    title: 'Domains & Hosting',
    faq: {
      heading: 'Frequently Asked Questions',
      items: [
        ['Can Innovexa set up domain and hosting for my business in Hyderabad?', 'Yes. Our team in Hitec City, Hyderabad helps you choose and register a domain and sets up and manages hosting, SSL, business email and backups on GoDaddy, Hostinger or cloud and VPS servers.'],
      ['What do Innovexa’s domain and hosting services include?', 'We help you choose, register and manage your domain, and handle server configuration, email hosting, SSL certificates and regular backups, whether you are launching a new website or moving an existing one.'],
        ['Which hosting platforms do you work with?', 'We set up and manage domains and hosting on GoDaddy and Hostinger, as well as cloud and VPS servers for applications that need more power, control and scale.'],
        ['Can you move my existing website to new hosting?', 'Yes. Our team handles website migration so the move is smooth and hassle-free.'],
        ['Do you set up SSL and business email?', 'Yes. SSL certificates, DNS and business email setup are part of our domain and hosting service. Contact us to confirm what your plan covers.'],
      ],
    },
    metaTitle: 'Domains & Hosting – Innovexa',
    crumb: 'Domains & Hosting',
    extra: HOSTING_SECTIONS,
    paras: [
      'From our office in Hitec City, Hyderabad, Innovexa helps businesses register domains and set up and manage hosting, SSL, business email and backups on GoDaddy, Hostinger and cloud servers.',
      'Innovexa provides reliable domain registration and hosting services to help businesses establish a strong online identity. Your domain name is your digital address, and we help you choose, register, and manage the perfect domain that represents your brand professionally.',
      'We offer secure and high-performance web hosting solutions suitable for personal websites, business portals, and e-commerce platforms. Our hosting services ensure fast loading speed, maximum uptime, and strong security so your website runs smoothly without interruptions.',
      'At Innovexa, we handle everything from domain setup to server configuration, email hosting, SSL certificates, and regular backups. Whether you’re launching a new site or migrating an existing one, our team ensures a seamless and hassle-free experience.',
      'With Innovexa, you get affordable plans, expert support, and scalable hosting solutions that grow with your business. We focus on reliability and performance so you can concentrate on your business while we manage your domain and hosting needs professionally.',
    ],
  },
  erp: { title: 'School ERP Software', metaTitle: 'School ERP Software – Innovexa', crumb: 'School ERP Software', paras: [] },
  training: { faq: {
    heading: 'Frequently Asked Questions',
    items: [
      ['How can I enquire about Innovexa’s training and placement programmes in Hyderabad?', 'Use the enquiry form on this page, call +91 7396494242 or email info@innovexa.in. Innovexa’s head office is at Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad, and the team will reply with batch timings, fees and next steps.'],
      ['What courses does Innovexa offer?', 'We offer Full Stack Development, AI Automation and Placement Support, all taught through real projects by working developers.'],
      ['What will I learn in the Full Stack Development course?', 'You will learn HTML, CSS and JavaScript, React for modern interfaces, Node.js and Express back ends, MySQL and MongoDB databases, plus Git, deployment and a capstone project.'],
      ['What does the AI Automation course cover?', 'It covers prompt engineering, Claude and large-language-model APIs, n8n workflows and integrations, AI agents and assistants, and automating real business tasks.'],
      ['Do you guarantee a job after the training?', 'No. Placement assistance depends on each learner’s performance and no job guarantee is made. We support you with resume and portfolio building, mock technical and HR interviews, live project experience and communication skills.'],
      ['How do I ask about batches and fees?', 'Use the enquiry form on this page. Choose a course and tell us a little about yourself, and our team will reply with batch timings, fees and the next steps.'],
    ],
  }, gallery: TRAINING_GALLERY, enquiry: { heading: 'Place Your Training Program', text: 'Choose a course and tell us a little about yourself. Our team will get back to you with batch timings, fees and the next steps.', courses: ['Full Stack Development', 'AI Automation', 'Placement Support'] }, title: 'Training & Placements', metaTitle: 'Training & Placements – Innovexa', crumb: 'Training & Placements', extra: TRAINING, note: TRAINING.note, paras: [
    'Innovexa, a technology company based in Hitec City, Hyderabad, offers hands-on full stack development and AI automation training in Hyderabad with placement support. Use the enquiry form on this page to ask about batches and fees.',
    'Innovexa training programmes combine classroom learning with real projects, so learners finish with practical skills and a portfolio they can show to employers.',
    'Our courses cover full stack web development and AI automation, taught by working developers, and are backed by placement support including resume building and mock interviews.',
  ] },
  software: SOFTWARE,
};

const rowLabels = [
  'Pages', 'Responsive Design', 'Custom Business Design', 'WhatsApp', 'Contact Form', 'Google Maps',
  'Social Media', 'Gallery', 'Services', 'Projects / Portfolio', 'Testimonials', 'Blog / News', 'Basic SEO',
  'Google Search Console', 'Google Analytics', 'Domain', 'Hosting', 'SSL', 'Revisions',
];
const Y = '✓', N = '—';
export const WEB = {
  title: 'Web Designing',
  metaTitle: 'Web Designing – Innovexa',
  paras: [
    'Innovexa is a creative website designing company dedicated to building strong digital identities for businesses. We understand that a website is the first impression of your brand, and we focus on designing visually appealing, user-friendly, and responsive websites that perform perfectly on all devices.',
    'At Innovexa, we combine creativity with technology to deliver modern and functional website designs. We develop everything from simple business websites to advanced e-commerce platforms, ensuring each project reflects your brand while offering smooth navigation and fast performance.',
    'We are experts in modern web designing technologies such as WordPress, HTML, CSS, JavaScript, and responsive frameworks. Our team builds SEO-friendly, secure, and speed-optimized websites that help your business attract more visitors and convert them into customers.',
    'We don’t just design websites — we create digital experiences. With Innovexa, you receive reliable support, affordable pricing, and quality results. Whether you’re a startup or an established business, Innovexa helps you stand out in the competitive digital world with professional website designing services that grow your brand.',
  ],
  kicker: 'Whatever your business needs digitally, we provide the solution.',
  heading: 'Your Digital Partner For Every Business',
  sub: 'Professional, responsive and business-focused websites designed to build your online presence.',
  pricingHeading: 'Need A Website? Start Here.',
  rowLabels,
  plans: [
    { emoji: '🟢', name: 'Starter', blurb: 'Perfect for small businesses and startups.', price: '₹10,000', note: 'One-time website design', cta: 'Get Started',
      values: ['Up to 5', Y, Y, Y, Y, Y, Y, Y, Y, N, N, N, 'Basic', N, N, '1 Year', '1 Year', '1 Year', '1 Round'] },
    { emoji: '🔵', badge: 'Most Popular', name: 'Business', blurb: 'Ideal for growing businesses and professionals.', price: '₹15,000', note: 'One-time website design', cta: 'Choose Business',
      values: ['Up to 10', Y, Y, Y, Y, Y, Y, Y, Y, Y, Y, N, Y, Y, Y, '1 Year', '1 Year', '1 Year', '2 Rounds'] },
    { emoji: '🟣', name: 'Professional', blurb: 'For established businesses needing a stronger online presence.', price: '₹20,000', note: 'One-time website design', cta: 'Go Professional',
      values: ['Up to 15', Y, Y, Y, Y, Y, Y, Y, Y, Y, Y, Y, Y, Y, Y, '1 Year', '1 Year', '1 Year', '3 Rounds'] },
  ],
  renewal: 'Annual Renewal: Domain + Hosting + SSL — ₹5,000 / year',
  expertiseHeading: 'Our Areas Of Expertise',
  expertise: [
    ['html5.webp', 'HTML 5 Website Designers in Hyderabad by Innovexa'],
    ['css.webp', 'HTML 5 and CSS Website Designers in Hyderabad by Innovexa'],
    ['wordpress.webp', 'Best WordPress Website Designing services in Hyderabad'],
    ['js.webp', 'Best Java Script Programmers in Hyderabad'],
    ['bootstrap.webp', 'Bootstrap Designers in Hyderabad by Innovexa'],
  ].map(([f, alt]) => ({ src: U + '2026/02/' + f, alt })),
};

export const CONTACT = {
  heroBg: U + '2026/01/contact.jpg',
  sideImage: U + '2026/02/google.jpg',
  pageTitle: 'Contact Us',
  tag: 'Contact Us',
  heading: 'Hire Us & Get In Touch',
  text: 'Have a project in mind? We’re ready to help you design, develop, and grow your business with smart technology.',
  address: 'Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad, Telangana, 500081.',
  kovilpattiAddress: '1231/6E1, Annamalai Nagar 4th Street, Manthithoppu Road, Kovilpatti – 628502, Thoothukudi District, Tamil Nadu.',
  addressLabel: 'Find Us',
  phone: 'Office :+91 7396494242',
  phoneLabel: 'Make a Call',
  email: 'info@innovexa.in',
  emailLabel: 'Drop Us a Line',
  faq: {
    heading: 'Frequently Asked Questions',
    items: [
      ['How do I get directions to Innovexa’s office in Hyderabad?', 'Use the Get Directions link on this page to open our Hitec City office in Google Maps, or search for Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad, Telangana 500081.'],
      ['Does Innovexa have offices in Vizag, Vijayawada or Guntur?', 'No. Innovexa’s offices are in Hitec City, Hyderabad (head office) and Kovilpatti. Vizag, Vijayawada and Guntur are cities we serve; call +91 7396494242 or use the enquiry form to discuss your project.'],
      ['Where can I find Innovexa’s offices?', 'Our head office is at Plot 20, HUDA Techno Enclave, Hitec City, Hyderabad, Telangana 500081. Our Kovilpatti branch is at 1231/6E1, Annamalai Nagar 4th Street, Manthithoppu Road, Kovilpatti 628502, Thoothukudi District, Tamil Nadu.'],
      ['How can I reach Innovexa?', 'Call the office on +91 7396494242, email info@innovexa.in, or send an enquiry using the form on this page.'],
      ['What can I enquire about?', 'You can ask about web and mobile application development, website design, AI agents and WhatsApp automation, digital marketing, domain and hosting, School ERP software, or our training and placement programmes.'],
    ],
  },
};

export const SEO_META = {
  home: { title: 'Innovexa – Leading Website Designing & SEO Company in India' },
  about: { title: 'About Us – Innovexa' },
  contact: { title: 'Contact Us – Innovexa' },
};
