import { useState, useEffect } from 'react';
import {
  FileText, Printer, Send, Edit3, Eye, Trash2, Plus, X, Building, User, Mail, Phone, Calendar, Check, Save, Sparkles, Globe, Megaphone, CheckCircle, XCircle, Clock
} from 'lucide-react';
import { quotationsAPI } from '../../api';
import Swal from 'sweetalert2';
import { HIVERIFT_LOGO_BASE64 } from '../../assets/logoBase64';

export const PROPOSAL_CATEGORIES = [
  {
    id: 'website_dev',
    title: '1. Website & Development',
    icon: '🌐',
    subtitle: 'Custom Web Apps, E-Commerce Stores, IT Software & Landing Pages',
    color: '#016139',
    bgColor: '#E8F5F0',
    templates: [
      'custom_web_app',
      'ecommerce_website',
      'it_software_dev',
      'landing_page',
      'portfolio_website',
    ]
  },
  {
    id: 'social_ads',
    title: '2. Social Media & Advertisement',
    icon: '📣',
    subtitle: 'Meta Ads, Google Ads, Multi-Platform Advertising & Local SEO Lead Gen',
    color: '#2563EB',
    bgColor: '#EAF3FF',
    templates: [
      'facebook_instagram_ads',
      'google_ads',
      'multi_platform_ads',
      'seo_local_lead_gen',
      'seo_growth_marketing',
    ]
  }
];

export const TEMPLATE_OPTIONS = [
  // CATEGORY 1: WEBSITE & DEVELOPMENT
  {
    id: 'custom_web_app',
    category: 'website_dev',
    title: 'Custom Web Application Website Proposal',
    headerTitle: 'CUSTOM WEB APPLICATION WEBSITE PROPOSAL',
    subTitle: 'Custom Business Software, Workflows & Digital Solutions',
    headline: 'Custom Functionality • User Roles • Admin Panel • Automation',
    defaultServices: [
      {
        name: 'Custom Web Application Design & Development',
        description: 'Custom Business Modules, Workflow Automation, Multi-role RBAC & Admin Panel',
        quantity: 1,
        rate: 45000,
        amount: 45000
      },
      {
        name: 'Hosting / Server – 1 Year',
        description: 'High-speed cloud server, SSL certificate configuration, database backup & maintenance',
        quantity: 1,
        rate: 0,
        amount: 0
      },
      {
        name: 'Third-Party API & Gateway Integrations',
        description: 'Payment gateway, WhatsApp API, Email/SMS notifications & Google analytics setup',
        quantity: 1,
        rate: 0,
        amount: 0
      }
    ],
    defaultExecutiveSummary: 'HiveRift Softwares Pvt. Ltd. proposes to design and develop a custom web application built around the client\'s specific business processes, operational requirements and growth objectives. Unlike a standard website, the proposed web application includes custom business functionality, user roles, administrative controls, automated workflows, third-party integrations and scalable database architecture.',
    defaultNotes: '1. 100% Advance Payment required before project initiation.\n2. Timeline: Estimated 15–30 Working Days based on approved scope.\n3. Complimentary 30 days post-deployment technical support & bug fixing included.',
    defaultTerms: '1. Payment Terms: 100% Advance Payment required before project initiation.\n2. Scope Approval: Final modules, user roles, workflows and tech stack confirmed post requirement analysis.\n3. Intellectual Property: 100% source code and admin credentials handed over upon completion.\n4. Exclusions: Domain renewal, paid third-party API/gateway fees and ongoing monthly server costs beyond included package.',
    defaultQuote: '"Build a secure and scalable web-based business solution that simplifies operations and centralizes workflows."'
  },
  {
    id: 'ecommerce_website',
    category: 'website_dev',
    title: 'E-Commerce Website Proposal',
    headerTitle: 'E-COMMERCE WEBSITE PROPOSAL',
    subTitle: 'Complete Online Store & E-Commerce Solution',
    headline: 'Online Store • Product Catalogue • Shopping Cart • Order Management',
    defaultServices: [
      {
        name: 'E-Commerce Website Design & Development',
        description: 'Product Catalogue, Shopping Cart, Wishlist, User Accounts & Responsive UI',
        quantity: 1,
        rate: 35000,
        amount: 35000
      },
      {
        name: 'Hosting – 1 Year',
        description: 'Secure SSL, 1 Year Web Hosting & Server Setup',
        quantity: 1,
        rate: 0,
        amount: 0
      },
      {
        name: 'Online Payment Gateway & Shipping Setup',
        description: 'UPI, Credit/Debit Cards, NetBanking, Order Management & Invoice Generator',
        quantity: 1,
        rate: 0,
        amount: 0
      }
    ],
    defaultExecutiveSummary: 'HiveRift Softwares Pvt. Ltd. proposes to design and develop a professional, secure and responsive E-Commerce Website. The solution provides a complete online shopping platform where customers can discover products, view details, add to cart, place orders, pay online and receive automated order updates.',
    defaultNotes: '1. Payment Terms: 30% Advance for project initiation, 70% Final Payment before final handover/go-live.\n2. Delivery Timeline: 10–20 Working Days.\n3. Includes 30 Days bug fixes & basic admin handover training.',
    defaultTerms: '1. Payment Terms: 30% Advance to start, 70% before go-live.\n2. Catalogue Upload: Basic product upload included; bulk uploading available as add-on.\n3. Third-Party Gateway: Payment gateway account setup & transaction fees billed directly by payment provider.\n4. Support: 30 Days technical warranty post launch.',
    defaultQuote: '"Build a scalable online store focused on product discovery, customer experience, secure transactions and online sales."'
  },
  {
    id: 'it_software_dev',
    category: 'website_dev',
    title: 'IT & Software Website Proposal',
    headerTitle: 'IT & SOFTWARE DEVELOPMENT PROPOSAL',
    subTitle: 'IT Solutions, Software Development & Technology Services',
    headline: 'Software Development • Web Applications • Mobile Apps • IT Solutions',
    defaultServices: [
      {
        name: 'IT / Software Development & Web Application',
        description: 'Custom Enterprise Software, Web App, Portal & Modular Business System',
        quantity: 1,
        rate: 50000,
        amount: 50000
      },
      {
        name: 'Hosting / Server – 1 Year',
        description: 'High-availability server infrastructure, SSL & database configuration',
        quantity: 1,
        rate: 0,
        amount: 0
      },
      {
        name: 'Third-Party API & System Integration',
        description: 'CRM/ERP connectors, WhatsApp API, Payment Gateway & Custom Webhooks',
        quantity: 1,
        rate: 0,
        amount: 0
      }
    ],
    defaultExecutiveSummary: 'HiveRift Softwares Pvt. Ltd. provides professional IT & Software Development solutions for businesses requiring reliable technology systems, custom software, web applications, mobile applications and digital platforms tailored to business objectives, user roles, integrations and future scalability.',
    defaultNotes: '1. 100% Advance Payment required before project initiation.\n2. Timeline: Determined after technical scope approval.\n3. Includes Admin Handover, SSL & Technical Support as per package.',
    defaultTerms: '1. Payment Terms: 100% Advance Payment before project initiation.\n2. Deliverables: Full admin panel, database architecture, user credentials and source code handover.\n3. Maintenance: Post-launch bug fixing & maintenance included as per contract agreement.',
    defaultQuote: '"Deliver a reliable, secure and scalable technology solution that supports business operations and digital growth."'
  },
  {
    id: 'landing_page',
    category: 'website_dev',
    title: 'Landing Page Website Proposal',
    headerTitle: 'LANDING PAGE WEBSITE PROPOSAL',
    subTitle: 'High-Converting Sales & Lead Generation Landing Page',
    headline: 'Lead Generation • High Conversion • Mobile Responsive • Fast Loading',
    defaultServices: [
      {
        name: 'High-Converting Landing Page Design & Development',
        description: 'Single-Page Conversion Funnel, Hero Section, CTA, Reviews & Lead Capture Form',
        quantity: 1,
        rate: 15000,
        amount: 15000
      },
      {
        name: 'Hosting & SSL – 1 Year',
        description: 'Fast cloud hosting, SSL security & speed optimization',
        quantity: 1,
        rate: 0,
        amount: 0
      },
      {
        name: 'Lead Capture Form & WhatsApp API Integration',
        description: 'Direct email notifications, WhatsApp instant chat & Meta Pixel/GTM tracking',
        quantity: 1,
        rate: 0,
        amount: 0
      }
    ],
    defaultExecutiveSummary: 'HiveRift Softwares Pvt. Ltd. proposes to build a high-speed, high-converting Landing Page specifically engineered to capture lead data, boost ad conversion rates, and showcase key products/services with maximum impact.',
    defaultNotes: '1. Payment: 50% Advance, 50% on Completion.\n2. Timeline: 5–7 Working Days.\n3. Complimentary 30 Days support & form testing.',
    defaultTerms: '1. Payment Schedule: 50% Advance to start, 50% on live handover.\n2. Content: Client to provide text content & logos (copywriting available as add-on).\n3. Integrations: WhatsApp click-to-chat & lead form email alerts included.',
    defaultQuote: '"Maximize ad campaign conversions with ultra-fast, mobile-optimized lead generation landing pages."'
  },
  {
    id: 'portfolio_website',
    category: 'website_dev',
    title: 'Portfolio Website Proposal',
    headerTitle: 'PORTFOLIO WEBSITE PROPOSAL',
    subTitle: 'Personal, Professional & Corporate Portfolio Website',
    headline: 'Brand Showcase • Work Portfolio • Responsive Design • Lead Capture',
    defaultServices: [
      {
        name: 'Professional Portfolio Website Design & Development',
        description: 'Dynamic Project Showcase, Gallery, About Section, Client Testimonials & Contact Form',
        quantity: 1,
        rate: 18000,
        amount: 18000
      },
      {
        name: 'Hosting & SSL – 1 Year',
        description: '1 Year premium web hosting, SSL certificate & custom domain setup support',
        quantity: 1,
        rate: 0,
        amount: 0
      },
      {
        name: 'Dynamic Project Showcase & Contact Integration',
        description: 'Interactive work filter, case study popups & WhatsApp / Email lead capture',
        quantity: 1,
        rate: 0,
        amount: 0
      }
    ],
    defaultExecutiveSummary: 'HiveRift Softwares Pvt. Ltd. proposes to design a stunning, modern Portfolio Website for showcasing individual or company projects, client testimonials, services, and creative achievements to win new clients and establish elite brand authority.',
    defaultNotes: '1. Payment: 50% Advance, 50% on Handover.\n2. Timeline: 7–10 Working Days.\n3. Includes 30 Days post-launch support.',
    defaultTerms: '1. Payment Terms: 50% Advance, 50% before final handover.\n2. Asset Submission: Client to provide project images & text details.\n3. Mobile Responsive: 100% fluid design across mobiles, tablets & laptops.',
    defaultQuote: '"Showcase your work, build trust, and turn visitors into high-paying clients with a premium portfolio."'
  },

  // CATEGORY 2: SOCIAL MEDIA & ADVERTISEMENT
  {
    id: 'facebook_instagram_ads',
    category: 'social_ads',
    title: 'Facebook & Instagram Ads Proposal',
    headerTitle: 'FACEBOOK & INSTAGRAM ADS PROPOSAL',
    subTitle: 'Meta Advertising, Lead Generation & Brand Awareness Campaigns',
    headline: 'Meta Ads • Targeted Campaigns • Lead Generation • Creative Ad Strategy',
    defaultServices: [
      {
        name: 'Facebook & Instagram Ads Management (Monthly)',
        description: 'Audience Research, Campaign Setup, Daily Optimization & Budget Allocation',
        quantity: 1,
        rate: 12000,
        amount: 12000
      },
      {
        name: 'Creative Ad Copies, Banners & Reels Design',
        description: 'High-converting ad copy, visual design, promo banners & reel ad creatives',
        quantity: 1,
        rate: 0,
        amount: 0
      },
      {
        name: 'Meta Pixel, Lead Forms & Conversion Tracking',
        description: 'Custom lead forms, retargeting audience setup & Meta Pixel integration',
        quantity: 1,
        rate: 0,
        amount: 0
      }
    ],
    defaultExecutiveSummary: 'HiveRift Softwares Pvt. Ltd. offers end-to-end performance marketing on Facebook & Instagram designed to build brand authority and generate qualified business leads through hyper-targeted ad funnels, A/B testing, and data-driven audience optimization.',
    defaultNotes: '1. Monthly Management Fee is payable 100% in advance.\n2. Meta Ad spend budget is separate and billed directly to client\'s Meta Ad Account.\n3. Recommended minimum commitment of 3 months for optimal ROI.',
    defaultTerms: '1. Payment: Monthly retainer fee payable 100% in advance.\n2. Ad Budget: Meta ad spend budget is paid directly by client to Meta.\n3. Access: Client will grant partner access to Facebook Page, Instagram & Meta Ad Manager.\n4. Reporting: Transparent monthly analytics & performance summaries.',
    defaultQuote: '"Empowering growing businesses through targeted Meta ad campaigns and creative audience funnels."'
  },
  {
    id: 'google_ads',
    category: 'social_ads',
    title: 'Google Ads Proposal',
    headerTitle: 'GOOGLE ADS (PPC) CAMPAIGN PROPOSAL',
    subTitle: 'Search, Display & Performance Max Campaigns for High-Intent Leads',
    headline: 'High-Intent Search Ads • Display & Video • Conversion Tracking • ROI Focus',
    defaultServices: [
      {
        name: 'Google Search & Display Ads Setup & Optimization (Monthly)',
        description: 'Keyword Research, Search Ads, Display Banners, Negative Keywords & Bidding Strategy',
        quantity: 1,
        rate: 15000,
        amount: 15000
      },
      {
        name: 'Keyword Research & High-CTR Copywriting',
        description: 'In-depth buyer intent keyword analysis, negative keywords list & ad extensions',
        quantity: 1,
        rate: 0,
        amount: 0
      },
      {
        name: 'Google Tag Manager & Conversion Tracking Setup',
        description: 'Call tracking, lead form submit tracking & Analytics goal setup',
        quantity: 1,
        rate: 0,
        amount: 0
      }
    ],
    defaultExecutiveSummary: 'HiveRift Softwares Pvt. Ltd. provides ROI-driven Google Ads management to capture customers at the exact moment they search for your services. We build high-intent Search, Display, and Performance Max campaigns with precision tracking.',
    defaultNotes: '1. Management Fee payable 100% in advance each month.\n2. Google Ad spend budget is paid directly to Google by client.\n3. Monthly performance analytics & keyword reports provided.',
    defaultTerms: '1. Retainer: Monthly fee paid 100% in advance.\n2. Ad Spend: Direct payment to Google via client\'s billing profile.\n3. Optimization: Weekly bid, keyword & negative keyword optimizations.',
    defaultQuote: '"Capture high-intent buyers on Google Search at the precise moment they are looking for your services."'
  },
  {
    id: 'multi_platform_ads',
    category: 'social_ads',
    title: 'Multi-Platform Advertising Proposal',
    headerTitle: 'MULTI-PLATFORM ADVERTISING & DIGITAL GROWTH PROPOSAL',
    subTitle: 'Meta Ads, Google Ads, LinkedIn & Omnichannel Marketing',
    headline: 'Meta Ads • Google Ads • LinkedIn • Omnichannel Funnel & Lead Gen',
    defaultServices: [
      {
        name: 'Multi-Platform Ad Campaign Strategy & Management (Monthly)',
        description: 'Omnichannel campaign management across Meta, Google & LinkedIn Ads',
        quantity: 1,
        rate: 25000,
        amount: 25000
      },
      {
        name: 'Multi-Channel Ad Creatives, Copies & Video Ads',
        description: 'Cross-platform graphics, copy variants, video ad edits & banner sizing',
        quantity: 1,
        rate: 0,
        amount: 0
      },
      {
        name: 'Cross-Platform Conversion Funnel & Daily Optimization',
        description: 'Unified tracking, retargeting funnels, A/B testing & weekly optimizations',
        quantity: 1,
        rate: 0,
        amount: 0
      }
    ],
    defaultExecutiveSummary: 'HiveRift Softwares Pvt. Ltd. delivers an aggressive 360-degree digital advertising strategy across Facebook, Instagram, Google Search, YouTube, and LinkedIn to maximize lead volume, lower cost-per-lead, and build dominant market presence.',
    defaultNotes: '1. Monthly retainer fee payable 100% in advance.\n2. Platform ad spend budgets are paid directly by client to respective platforms.\n3. Includes weekly performance updates & monthly strategic reviews.',
    defaultTerms: '1. Retainer: Paid 100% in advance monthly.\n2. Budget Allocation: Managed across platforms based on real-time cost-per-lead performance.\n3. Reports: Comprehensive multi-channel ROI reporting dashboard.',
    defaultQuote: '"Dominate your industry with a synchronized multi-platform advertising funnel."'
  },
  {
    id: 'seo_local_lead_gen',
    category: 'social_ads',
    title: 'SEO Growth & Local SEO Lead Generation Proposal',
    headerTitle: 'SEO GROWTH, LOCAL SEO & LEAD GENERATION PROPOSAL',
    subTitle: 'Rank Higher on Google, Google Business Profile & Local Customer Growth',
    headline: 'Organic Rankings • Local SEO • GMB Optimization • High Intent Leads',
    defaultServices: [
      {
        name: 'Local SEO & Google Business Profile Optimization (Monthly)',
        description: 'GMB Optimization, Local Maps Ranking, Citation Building & Local Keyword SEO',
        quantity: 1,
        rate: 10000,
        amount: 10000
      },
      {
        name: 'On-Page SEO & Local Directory Citations',
        description: 'Meta tags, local schema markup, Geo-tagged image optimization & directory listings',
        quantity: 1,
        rate: 0,
        amount: 0
      },
      {
        name: 'Monthly Keyword Ranking & Search Console Analytics',
        description: 'Google Maps rank tracking, organic call/lead tracking & monthly performance report',
        quantity: 1,
        rate: 0,
        amount: 0
      }
    ],
    defaultExecutiveSummary: 'HiveRift Softwares Pvt. Ltd. specializes in Local SEO & Google Business Profile optimization to get your business in the Top 3 Google Map Pack results, driving organic local phone calls, store visits, and high-intent customer enquiries.',
    defaultNotes: '1. Monthly Retainer payable 100% in advance.\n2. Recommended 3-6 months commitment for stable organic Google Maps ranking.\n3. Includes monthly keyword position tracking reports.',
    defaultTerms: '1. Payment: Paid 100% in advance on monthly cycle.\n2. Commitment: 3-6 months recommended for search engine ranking growth.\n3. Deliverables: GMB posts, local citations, review strategy & technical schema.',
    defaultQuote: '"Dominate local search results and get discovered by nearby customers when they need your services."'
  },
  {
    id: 'seo_growth_marketing',
    category: 'social_ads',
    title: 'SEO Growth & Marketing Proposal',
    headerTitle: 'SEO GROWTH & CONTENT MARKETING PROPOSAL',
    subTitle: 'Comprehensive Organic Traffic, Backlinks & Authority Building',
    headline: 'Organic Traffic • Keyword Authority • Backlink Building • Technical SEO',
    defaultServices: [
      {
        name: 'Enterprise SEO Growth & Technical Optimization (Monthly)',
        description: 'In-Depth Technical SEO Audit, On-Page Optimization, Site Speed & Keyword Mapping',
        quantity: 1,
        rate: 20000,
        amount: 20000
      },
      {
        name: 'Content Marketing & High DA Backlink Acquisition',
        description: 'SEO-optimized articles/blogs, guest posts, high-authority backlink outreach',
        quantity: 1,
        rate: 0,
        amount: 0
      },
      {
        name: 'Speed & Traffic Growth Reports',
        description: 'Core Web Vitals tuning, monthly organic traffic breakdown & position tracking',
        quantity: 1,
        rate: 0,
        amount: 0
      }
    ],
    defaultExecutiveSummary: 'HiveRift Softwares Pvt. Ltd. delivers long-term organic growth and domain authority through technical website SEO, strategic content marketing, high-DA backlink building, and mobile performance optimization.',
    defaultNotes: '1. Payable 100% in advance monthly.\n2. 6-month recommended campaign for sustainable organic traffic growth.\n3. Monthly Google Search Console & Analytics reporting included.',
    defaultTerms: '1. Retainer: Monthly advance payment.\n2. Deliverables: Technical audit fixes, on-page SEO, content creation & high DA link building.\n3. Results: Long-term compounding organic traffic without ongoing ad spend.',
    defaultQuote: '"Build permanent organic search engine authority that delivers high-intent leads day after day."'
  }
];

export const resolveTemplateId = (id) => {
  if (id === 'sales_standard') return 'custom_web_app';
  if (id === 'social_media') return 'facebook_instagram_ads';
  return id || 'custom_web_app';
};

export default function ProposalCanvasModal({
  isOpen,
  onClose,
  quotation,
  initialIsEditing = false,
  leads = [],
  clients = [],
  onSaved,
  onSendEmail,
}) {
  const [isEditing, setIsEditing] = useState(initialIsEditing);
  const [saving, setSaving] = useState(false);

  // Category & Template State
  const [selectedCategory, setSelectedCategory] = useState('website_dev'); // 'website_dev' | 'social_ads'
  const [templateType, setTemplateType] = useState('custom_web_app');
  const [targetType, setTargetType] = useState('lead'); // 'lead' | 'client'
  const [selectedLeadId, setSelectedLeadId] = useState('');
  const [selectedClientId, setSelectedClientId] = useState('');

  // Editable Headings & Subtitles
  const [headerTitle, setHeaderTitle] = useState(TEMPLATE_OPTIONS[0].headerTitle);
  const [subTitle, setSubTitle] = useState(TEMPLATE_OPTIONS[0].subTitle);
  const [customClientHeading, setCustomClientHeading] = useState('');

  // Editable Section Titles
  const [section1Title, setSection1Title] = useState('1. EXECUTIVE SUMMARY & OBJECTIVES');
  const [section2Title, setSection2Title] = useState('2. SCOPE OF WORK & COMMERCIAL DELIVERABLES');
  const [section3Title, setSection3Title] = useState('3. OFFICIAL BANK DETAILS FOR WIRE / UPI TRANSFER');
  const [section4Title, setSection4Title] = useState('4. TERMS & CONDITIONS');
  const [section5Title, setSection5Title] = useState('5. ACCEPTANCE & AUTHORIZATION');

  // Editable Content Blocks
  const [executiveSummary, setExecutiveSummary] = useState(TEMPLATE_OPTIONS[0].defaultExecutiveSummary);
  const [notes, setNotes] = useState(TEMPLATE_OPTIONS[0].defaultNotes);
  const [termsAndConditions, setTermsAndConditions] = useState(TEMPLATE_OPTIONS[0].defaultTerms);
  const [footerQuote, setFooterQuote] = useState(TEMPLATE_OPTIONS[0].defaultQuote);

  // Editable Dates & Financials
  const [validUntil, setValidUntil] = useState(new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0]);
  const [discount, setDiscount] = useState(0);
  const [taxPercent, setTaxPercent] = useState(18);
  const [services, setServices] = useState(TEMPLATE_OPTIONS[0].defaultServices.map(s => ({ ...s })));

  const [lastLoadedId, setLastLoadedId] = useState(null);

  // Load quotation data or defaults
  useEffect(() => {
    if (!isOpen) {
      setLastLoadedId(null);
      return;
    }

    const currentId = quotation?._id || 'new';
    if (lastLoadedId !== currentId) {
      setLastLoadedId(currentId);
      setIsEditing(initialIsEditing || !quotation);

      if (quotation) {
        const isClient = !!quotation.client;
        setTargetType(isClient ? 'client' : 'lead');
        setSelectedLeadId(quotation.lead?._id || quotation.lead || '');
        setSelectedClientId(quotation.client?._id || quotation.client || '');

        // Detect template type
        const resolvedId = resolveTemplateId(quotation.templateType);
        const foundTpl = TEMPLATE_OPTIONS.find(t => t.id === resolvedId) || TEMPLATE_OPTIONS[0];

        setTemplateType(foundTpl.id);
        setSelectedCategory(foundTpl.category);
        setHeaderTitle(quotation.headerTitle || foundTpl.headerTitle);
        setSubTitle(quotation.subTitle || foundTpl.subTitle);
        setCustomClientHeading(
          quotation.customClientHeading ||
          (isClient ? quotation.client?.company || quotation.client?.name : quotation.lead?.company || quotation.lead?.name) ||
          ''
        );

        setSection1Title(quotation.section1Title || '1. EXECUTIVE SUMMARY & OBJECTIVES');
        setSection2Title(quotation.section2Title || '2. SCOPE OF WORK & COMMERCIAL DELIVERABLES');
        setSection3Title(quotation.section3Title || '3. OFFICIAL BANK DETAILS FOR WIRE / UPI TRANSFER');
        setSection4Title(quotation.section4Title || '4. TERMS & CONDITIONS');
        setSection5Title(quotation.section5Title || '5. ACCEPTANCE & AUTHORIZATION');

        setExecutiveSummary(quotation.executiveSummary || foundTpl.defaultExecutiveSummary);
        setNotes(quotation.notes || foundTpl.defaultNotes);
        setTermsAndConditions(quotation.termsAndConditions || foundTpl.defaultTerms);
        setFooterQuote(quotation.footerQuote || foundTpl.defaultQuote);

        setValidUntil(quotation.validUntil ? new Date(quotation.validUntil).toISOString().split('T')[0] : '');
        setDiscount(quotation.discount || 0);
        setTaxPercent(quotation.taxPercent !== undefined ? quotation.taxPercent : 18);

        if (quotation.services && quotation.services.length > 0) {
          setServices(quotation.services.map(s => ({
            name: s.name || '',
            description: s.description || '',
            quantity: Number(s.quantity) || 1,
            rate: Number(s.rate) || 0,
            amount: Number(s.amount) || ((Number(s.quantity) || 1) * (Number(s.rate) || 0))
          })));
        } else {
          setServices(foundTpl.defaultServices.map(s => ({ ...s })));
        }
      } else {
        // New proposal defaults
        const defaultTpl = TEMPLATE_OPTIONS[0];
        setTemplateType(defaultTpl.id);
        setSelectedCategory(defaultTpl.category);
        setTargetType('lead');
        setSelectedLeadId('');
        setSelectedClientId('');
        setHeaderTitle(defaultTpl.headerTitle);
        setSubTitle(defaultTpl.subTitle);
        setCustomClientHeading('');
        setSection1Title('1. EXECUTIVE SUMMARY & OBJECTIVES');
        setSection2Title('2. SCOPE OF WORK & COMMERCIAL DELIVERABLES');
        setSection3Title('3. OFFICIAL BANK DETAILS FOR WIRE / UPI TRANSFER');
        setSection4Title('4. TERMS & CONDITIONS');
        setSection5Title('5. ACCEPTANCE & AUTHORIZATION');
        setExecutiveSummary(defaultTpl.defaultExecutiveSummary);
        setNotes(defaultTpl.defaultNotes);
        setTermsAndConditions(defaultTpl.defaultTerms);
        setFooterQuote(defaultTpl.defaultQuote);
        setValidUntil(new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0]);
        setDiscount(0);
        setTaxPercent(18);
        setServices(defaultTpl.defaultServices.map(s => ({ ...s })));
      }
    }
  }, [isOpen, quotation, initialIsEditing, lastLoadedId]);

  if (!isOpen) return null;

  // Real-time calculations
  const subtotal = services.reduce((acc, s) => acc + ((Number(s.quantity) || 0) * (Number(s.rate) || 0)), 0);
  const discountVal = Number(discount) || 0;
  const taxableSubtotal = Math.max(0, subtotal - discountVal);
  const taxAmount = Math.round(taxableSubtotal * ((Number(taxPercent) || 0) / 100));
  const totalAmount = taxableSubtotal + taxAmount;

  // Selected Target Info
  const selectedLead = leads.find(l => l._id === selectedLeadId);
  const selectedClient = clients.find(c => c._id === selectedClientId);

  const autoTargetName = targetType === 'client'
    ? (selectedClient?.name || quotation?.client?.name || 'Valued Client')
    : (selectedLead?.name || quotation?.lead?.name || 'Valued Client');

  const autoTargetCompany = targetType === 'client'
    ? (selectedClient?.company || quotation?.client?.company || '')
    : (selectedLead?.company || quotation?.lead?.company || '');

  const displayClientHeading = customClientHeading || autoTargetCompany || autoTargetName;

  const targetEmail = targetType === 'client'
    ? (selectedClient?.email || quotation?.client?.email || '')
    : (selectedLead?.email || quotation?.lead?.email || '');

  const targetPhone = targetType === 'client'
    ? (selectedClient?.phone || quotation?.client?.phone || '')
    : (selectedLead?.phone || quotation?.lead?.phone || '');

  // Handle template switch
  const handleSwitchTemplate = (type) => {
    const resolved = resolveTemplateId(type);
    setTemplateType(resolved);
    const tpl = TEMPLATE_OPTIONS.find(t => t.id === resolved) || TEMPLATE_OPTIONS[0];
    setSelectedCategory(tpl.category);
    setHeaderTitle(tpl.headerTitle);
    setSubTitle(tpl.subTitle);
    setServices(tpl.defaultServices.map(s => ({ ...s })));
    setNotes(tpl.defaultNotes);
    setExecutiveSummary(tpl.defaultExecutiveSummary);
    setTermsAndConditions(tpl.defaultTerms);
    setFooterQuote(tpl.defaultQuote);
  };

  // Row operations
  const handleServiceChange = (index, field, value) => {
    const updated = [...services];
    updated[index][field] = value;
    if (field === 'quantity' || field === 'rate') {
      const q = Number(field === 'quantity' ? value : updated[index].quantity) || 0;
      const r = Number(field === 'rate' ? value : updated[index].rate) || 0;
      updated[index].amount = q * r;
    }
    setServices(updated);
  };

  const handleAddService = () => {
    setServices([...services, { name: '', description: '', quantity: 1, rate: 0, amount: 0 }]);
  };

  const handleRemoveService = (index) => {
    if (services.length === 1) return;
    setServices(services.filter((_, i) => i !== index));
  };

  // Save handler
  const handleSave = async () => {
    if (targetType === 'lead' && !selectedLeadId) {
      return Swal.fire({ icon: 'warning', title: 'Please select a Sales Lead', confirmButtonColor: '#016139' });
    }
    if (targetType === 'client' && !selectedClientId) {
      return Swal.fire({ icon: 'warning', title: 'Please select a Converted Client', confirmButtonColor: '#016139' });
    }
    if (services.length === 0 || !services[0].name.trim()) {
      return Swal.fire({ icon: 'warning', title: 'Please add at least one deliverable item', confirmButtonColor: '#016139' });
    }

    setSaving(true);
    try {
      const payload = {
        templateType,
        headerTitle: headerTitle.trim(),
        subTitle: subTitle.trim(),
        customClientHeading: customClientHeading.trim(),
        section1Title: section1Title.trim(),
        section2Title: section2Title.trim(),
        section3Title: section3Title.trim(),
        section4Title: section4Title.trim(),
        section5Title: section5Title.trim(),
        executiveSummary: executiveSummary.trim(),
        notes: notes.trim(),
        termsAndConditions: termsAndConditions.trim(),
        footerQuote: footerQuote.trim(),
        validUntil,
        discount: Number(discount) || 0,
        taxPercent: Number(taxPercent) || 0,
        services: services.map(s => ({
          name: s.name.trim(),
          description: s.description ? s.description.trim() : '',
          quantity: Number(s.quantity) || 1,
          rate: Number(s.rate) || 0,
          amount: (Number(s.quantity) || 1) * (Number(s.rate) || 0)
        }))
      };

      if (targetType === 'lead') {
        payload.lead = selectedLeadId;
      } else {
        payload.client = selectedClientId;
      }

      let savedDoc;
      if (quotation?._id) {
        const { data } = await quotationsAPI.update(quotation._id, payload);
        savedDoc = data.data || data;
        Swal.fire({
          icon: 'success',
          title: 'Proposal Updated!',
          text: `Quotation ${quotation.quotationNo} has been updated successfully.`,
          timer: 1500,
          showConfirmButton: false,
          iconColor: '#016139',
        });
      } else {
        const { data } = await quotationsAPI.create(payload);
        savedDoc = data.data || data;
        Swal.fire({
          icon: 'success',
          title: 'Proposal Generated!',
          text: 'New quotation proposal created & synced to Payments.',
          timer: 1500,
          showConfirmButton: false,
          iconColor: '#016139',
        });
      }

      if (onSaved) onSaved(savedDoc);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Save Failed',
        text: err.response?.data?.message || 'Failed to save proposal',
        confirmButtonColor: '#ef4444'
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    const prevTitle = document.title;
    const cleanNo = quotation ? quotation.quotationNo : 'Proposal';
    document.title = `HiveRift Quotation - ${cleanNo}`;
    window.print();
    setTimeout(() => {
      document.title = prevTitle;
    }, 1000);
  };

  const handleDownloadHtml = () => {
    const element = document.getElementById('printable-proposal-sheet');
    if (!element) return;

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>${quotation ? quotation.quotationNo : 'Quotation'}_${(headerTitle || 'Proposal').replace(/\s+/g, '_')}</title>
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; font-family: 'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif; background: #f8fafc; color: #212121; -webkit-text-size-adjust: 100%; }
  body { padding: 24px 12px; display: flex; justify-content: center; }
  .proposal-sheet-container { width: 100%; max-width: 860px; background: #ffffff; border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.08); overflow: hidden; }
  .table-responsive { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; margin-bottom: 16px; }
  table { width: 100%; border-collapse: collapse; word-break: break-word; }
  th, td { border: 1px solid #198754; padding: 8px 12px; vertical-align: top; }
  th { background-color: #e9f7ef; text-align: left; font-size: 13px; }
  img { max-width: 100%; height: auto; display: block; }
  
  /* Mobile Responsive Media Queries */
  @media (max-width: 680px) {
    body { padding: 6px 4px !important; }
    .proposal-sheet-container { border-radius: 6px !important; box-shadow: none !important; }
    .company-header-flex { flex-direction: column !important; align-items: center !important; text-align: center !important; gap: 12px !important; padding: 16px 12px !important; }
    .company-legal-info { text-align: center !important; }
    .proposal-body-padding { padding: 14px 10px !important; }
    .responsive-grid-2 { grid-template-columns: 1fr !important; gap: 14px !important; }
    .responsive-grid-3 { grid-template-columns: 1fr !important; gap: 14px !important; }
    th, td { padding: 6px 8px !important; font-size: 11px !important; }
    h1, .proposal-main-title { font-size: 16px !important; }
    h2, .proposal-section-title { font-size: 13.5px !important; }
  }
  
  @media print {
    body { background: #ffffff !important; padding: 0 !important; }
    .proposal-sheet-container { box-shadow: none !important; max-width: 100% !important; width: 100% !important; border-radius: 0 !important; }
    .table-responsive { overflow: visible !important; }
  }
</style>
</head>
<body>
  <div class="proposal-sheet-container">
    ${element.innerHTML}
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const cleanNo = quotation ? quotation.quotationNo : 'Proposal';
    const cleanTitle = (headerTitle || 'Quotation').replace(/[^a-zA-Z0-9_-]/g, '_');
    link.setAttribute('download', `${cleanNo}_${cleanTitle}.html`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const currentTemplateObj = TEMPLATE_OPTIONS.find(t => t.id === templateType) || TEMPLATE_OPTIONS[0];

  return (
    <div
      id="proposal-canvas-modal-overlay"
      className="modal-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1100,
        background: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        boxSizing: 'border-box',
        overflowY: 'auto',
      }}
    >
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          html, body {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            color: #000000 !important;
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            overflow: visible !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .crm-content > div > *:not(#proposal-canvas-modal-overlay) {
            display: none !important;
          }
          .no-print, .no-print * {
            display: none !important;
          }
          #printable-proposal-sheet,
          #printable-proposal-sheet * {
            visibility: visible !important;
          }
          #proposal-canvas-modal-overlay {
            position: static !important;
            inset: auto !important;
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            box-shadow: none !important;
            border: none !important;
            visibility: visible !important;
            overflow: visible !important;
            display: block !important;
            backdrop-filter: none !important;
          }
          #proposal-canvas-modal-overlay > div {
            position: static !important;
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            visibility: visible !important;
            overflow: visible !important;
            display: block !important;
          }
          #printable-proposal-sheet-wrapper {
            position: static !important;
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            visibility: visible !important;
            overflow: visible !important;
            display: block !important;
          }
          #printable-proposal-sheet {
            position: static !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 4mm 10mm 10mm 10mm !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            background: #ffffff !important;
            box-sizing: border-box !important;
            visibility: visible !important;
            overflow: visible !important;
            display: block !important;
          }
          .company-header-flex {
            padding-top: 8px !important;
            padding-bottom: 12px !important;
          }
          table {
            page-break-inside: auto !important;
          }
          tr, td, th {
            page-break-inside: avoid !important;
            page-break-after: auto !important;
          }
          h1, h2, h3, h4 {
            page-break-after: avoid !important;
          }
          img {
            max-width: 100% !important;
            height: auto !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          table, th, td, div, span, p, h1, h2, h3, h4, h5, h6 {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
      <div
        style={{
          width: '100%',
          maxWidth: 960,
          maxHeight: '94vh',
          background: '#ffffff',
          borderRadius: 16,
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.35)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'fadeIn 0.2s ease',
        }}
      >
        {/* Top Sticky Action Bar */}
        <div
          className="no-print"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 24px',
            background: '#014D3B',
            color: '#ffffff',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <FileText size={20} color="#34d399" />
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#ffffff', letterSpacing: '-0.3px' }}>
                {quotation ? quotation.quotationNo : 'Generate New Proposal'}
              </div>
              <div style={{ fontSize: 11, color: '#A7F3D0', fontWeight: 600 }}>
                {currentTemplateObj.title} {isEditing ? '• [Full Canvas Edit Mode]' : '• [Document Preview Mode]'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Mode Switcher */}
            <button
              type="button"
              onClick={() => setIsEditing(!isEditing)}
              style={{
                background: isEditing ? '#34d399' : 'rgba(255, 255, 255, 0.15)',
                color: isEditing ? '#014D3B' : '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                borderRadius: 8,
                padding: '6px 14px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                transition: 'all 0.15s',
              }}
            >
              {isEditing ? <Eye size={14} /> : <Edit3 size={14} />}
              {isEditing ? 'View Clean Preview' : '✏️ Edit Content & Headings'}
            </button>

            {/* Save Button in Edit Mode */}
            {isEditing && (
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                style={{
                  background: '#10B981',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 8,
                  padding: '6px 16px',
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: saving ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  boxShadow: '0 2px 8px rgba(16, 185, 129, 0.4)',
                }}
              >
                <Save size={14} />
                {saving ? 'Saving...' : quotation ? 'Update Proposal' : 'Save & Generate'}
              </button>
            )}

            {/* Print / Save PDF in View Mode */}
            {!isEditing && (
              <button
                type="button"
                onClick={handlePrint}
                style={{
                  background: '#ffffff',
                  color: '#016139',
                  border: 'none',
                  borderRadius: 8,
                  padding: '6px 14px',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
                }}
                title="Print or Save as PDF document"
              >
                <Printer size={14} /> Print / Save PDF
              </button>
            )}

            {/* Download HTML in View Mode */}
            {!isEditing && (
              <button
                type="button"
                onClick={handleDownloadHtml}
                style={{
                  background: '#10B981',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 8,
                  padding: '6px 14px',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  boxShadow: '0 2px 6px rgba(16, 185, 129, 0.3)',
                }}
                title="Download complete formatted HTML quotation proposal file"
              >
                <FileText size={14} /> Download HTML
              </button>
            )}

            {/* Email in View Mode */}
            {!isEditing && quotation && onSendEmail && (
              <button
                type="button"
                onClick={() => onSendEmail(quotation)}
                style={{
                  background: '#047857',
                  color: '#ffffff',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: 8,
                  padding: '6px 14px',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <Send size={13} /> Send Email
              </button>
            )}

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#ffffff',
                cursor: 'pointer',
                fontSize: 22,
                padding: '2px 6px',
                lineHeight: 1,
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Scrollable Document Canvas Container */}
        <div
          id="printable-proposal-sheet-wrapper"
          style={{
            background: '#f1f5f9',
            flex: 1,
            overflowY: 'auto',
            padding: '24px 16px',
            boxSizing: 'border-box',
          }}
        >
          {/* A4 Sheet Container */}
          <div
            id="printable-proposal-sheet"
            style={{
              maxWidth: 860,
              margin: '0 auto',
              background: '#ffffff',
              borderRadius: 8,
              boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
              overflow: 'hidden',
              fontFamily: `'Segoe UI', Arial, sans-serif`,
              color: '#212121',
              boxSizing: 'border-box',
            }}
          >
            {/* Top Emerald Accent Bar */}
            <div style={{ height: 8, background: '#198754' }} />

            {/* Company Legal Header */}
            <div className="company-header-flex" style={{ padding: '24px 36px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1.5px solid #198754' }}>
              <div>
                <img
                  src={HIVERIFT_LOGO_BASE64}
                  alt="HiveRift Logo"
                  style={{ maxHeight: 52, maxWidth: 200, objectFit: 'contain', display: 'block' }}
                />
              </div>
              <div className="company-legal-info" style={{ textAlign: 'right', fontSize: 11, color: '#334155', lineHeight: 1.45 }}>
                <strong style={{ fontSize: 12.5, color: '#0f172a', textTransform: 'uppercase', letterSpacing: 0.3 }}>
                  HIVERIFT SOFTWARES PRIVATE LIMITED
                </strong><br />
                CIN U63999DL2025PTC460443<br />
                2nd Floor, House No. 8577 (New) Plot No. XVI/6501 (Old), New Rohtak Road<br />
                Karol Bagh, New Delhi - 110005, India
              </div>
            </div>

            {/* Document Body Area */}
            <div className="proposal-body-padding" style={{ padding: '28px 44px' }}>

              {/* Category & Format Selector Bar in Edit Mode */}
              {isEditing && (
                <div style={{ marginBottom: 24, background: '#f8fafc', padding: 16, borderRadius: 12, border: '1px solid #cbd5e1', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>Select Proposal Domain & Category:</span>
                    <span style={{ fontSize: 11, background: '#198754', color: '#ffffff', padding: '3px 10px', borderRadius: 12, fontWeight: 800 }}>
                      10 Specialized Templates Available
                    </span>
                  </div>

                  {/* 2 Main Domain Option Cards */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                    {PROPOSAL_CATEGORIES.map(cat => {
                      const isSelected = selectedCategory === cat.id;
                      return (
                        <div
                          key={cat.id}
                          onClick={() => {
                            setSelectedCategory(cat.id);
                            if (!cat.templates.includes(templateType)) {
                              handleSwitchTemplate(cat.templates[0]);
                            }
                          }}
                          style={{
                            padding: '12px 14px',
                            borderRadius: 10,
                            cursor: 'pointer',
                            border: isSelected ? `2.5px solid ${cat.color}` : '1px solid #cbd5e1',
                            background: isSelected ? cat.bgColor : '#ffffff',
                            boxShadow: isSelected ? `0 4px 12px ${cat.color}22` : 'none',
                            transition: 'all 0.15s ease',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                          }}
                        >
                          <div style={{
                            width: 38,
                            height: 38,
                            borderRadius: 8,
                            background: isSelected ? cat.color : '#e2e8f0',
                            color: isSelected ? '#ffffff' : '#64748b',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 18,
                            flexShrink: 0
                          }}>
                            {cat.icon}
                          </div>
                          <div>
                            <div style={{ fontWeight: 800, fontSize: 13.5, color: isSelected ? cat.color : '#1e293b' }}>
                              {cat.title}
                            </div>
                            <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                              {cat.subtitle}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Dropdown for sub-templates under selected category */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>
                      Proposal Template Format:
                    </label>
                    <select
                      value={templateType}
                      onChange={(e) => handleSwitchTemplate(e.target.value)}
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        borderRadius: 8,
                        fontSize: 13,
                        fontWeight: 700,
                        border: '1.5px solid #198754',
                        background: '#ffffff',
                        color: '#0f172a',
                        outline: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      {(PROPOSAL_CATEGORIES.find(c => c.id === selectedCategory)?.templates || []).map(tId => {
                        const tpl = TEMPLATE_OPTIONS.find(t => t.id === tId);
                        if (!tpl) return null;
                        return (
                          <option key={tpl.id} value={tpl.id}>
                            📄 {tpl.title}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>
              )}

              {/* 1. Main Proposal Heading (Editable) */}
              {isEditing ? (
                <div style={{ marginBottom: 8 }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: 3 }}>
                    Proposal Main Heading:
                  </label>
                  <input
                    type="text"
                    value={headerTitle}
                    onChange={(e) => setHeaderTitle(e.target.value)}
                    placeholder="Proposal Heading..."
                    style={{
                      width: '100%',
                      textAlign: 'center',
                      fontSize: 18,
                      fontWeight: 800,
                      color: '#111',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                      padding: '6px 10px',
                      border: '1px dashed #198754',
                      borderRadius: 6,
                      background: '#f8fafc',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              ) : (
                <h1
                  style={{
                    textAlign: 'center',
                    fontSize: 20,
                    fontWeight: 800,
                    margin: '0 0 6px 0',
                    color: '#111',
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                  }}
                >
                  {headerTitle}
                </h1>
              )}

              {/* 2. Client / Target Title Heading (Editable) */}
              {isEditing ? (
                <div style={{ marginBottom: 8 }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: 3 }}>
                    Client / Target Name:
                  </label>
                  <input
                    type="text"
                    value={customClientHeading}
                    onChange={(e) => setCustomClientHeading(e.target.value)}
                    placeholder={autoTargetCompany || autoTargetName || 'Target Client Name'}
                    style={{
                      width: '100%',
                      textAlign: 'center',
                      fontSize: 16,
                      fontWeight: 700,
                      color: '#198754',
                      padding: '5px 10px',
                      border: '1px dashed #198754',
                      borderRadius: 6,
                      background: '#f8fafc',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              ) : (
                <h2
                  style={{
                    textAlign: 'center',
                    fontSize: 17,
                    fontWeight: 700,
                    color: '#198754',
                    margin: '0 0 4px 0',
                  }}
                >
                  {displayClientHeading}
                </h2>
              )}

              {/* 3. Subtitle / Service Scope line (Editable) */}
              {isEditing ? (
                <div style={{ marginBottom: 18 }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: 3 }}>
                    Proposal Subtitle / Category:
                  </label>
                  <input
                    type="text"
                    value={subTitle}
                    onChange={(e) => setSubTitle(e.target.value)}
                    placeholder="Subtitle..."
                    style={{
                      width: '100%',
                      textAlign: 'center',
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#555',
                      padding: '4px 10px',
                      border: '1px dashed #cbd5e1',
                      borderRadius: 6,
                      background: '#f8fafc',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              ) : (
                <p
                  style={{
                    textAlign: 'center',
                    fontSize: 13.5,
                    fontWeight: 600,
                    color: '#555',
                    margin: '0 0 22px 0',
                  }}
                >
                  {displayClientHeading ? `${displayClientHeading} – ` : ''}{subTitle}
                </p>
              )}

              {/* Key Info Meta Table */}
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  marginBottom: 24,
                  fontSize: 13,
                  border: '1px solid #198754',
                }}
              >
                <tbody>
                  {/* Submitted To Row */}
                  <tr>
                    <th
                      style={{
                        width: '24%',
                        border: '1px solid #198754',
                        padding: '10px 12px',
                        background: '#e9f7ef',
                        fontWeight: 700,
                        textAlign: 'left',
                        verticalAlign: 'top',
                      }}
                    >
                      Submitted To
                    </th>
                    <td style={{ border: '1px solid #198754', padding: '10px 12px', lineHeight: 1.6 }}>
                      {isEditing ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {/* Category Radio */}
                          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, color: '#016139', cursor: 'pointer' }}>
                              <input
                                type="radio"
                                name="targetTypeRadio"
                                checked={targetType === 'lead'}
                                onChange={() => setTargetType('lead')}
                              />
                              Sales Lead (Prospect)
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, color: '#016139', cursor: 'pointer' }}>
                              <input
                                type="radio"
                                name="targetTypeRadio"
                                checked={targetType === 'client'}
                                onChange={() => setTargetType('client')}
                              />
                              Client Profile
                            </label>
                          </div>

                          {/* Select Dropdown */}
                          {targetType === 'lead' ? (
                            <select
                              value={selectedLeadId}
                              onChange={(e) => setSelectedLeadId(e.target.value)}
                              style={{
                                width: '100%',
                                padding: '6px 10px',
                                border: '1px solid #cbd5e1',
                                borderRadius: 6,
                                fontSize: 13,
                                outline: 'none',
                                background: '#f8fafc',
                                color: '#0f172a',
                                fontWeight: 600,
                              }}
                            >
                              <option value="">-- Select Sales Lead --</option>
                              {leads.map(l => (
                                <option key={l._id} value={l._id}>
                                  {l.name} {l.company ? `(${l.company})` : ''} - {l.email || l.phone || ''}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <select
                              value={selectedClientId}
                              onChange={(e) => setSelectedClientId(e.target.value)}
                              style={{
                                width: '100%',
                                padding: '6px 10px',
                                border: '1px solid #cbd5e1',
                                borderRadius: 6,
                                fontSize: 13,
                                outline: 'none',
                                background: '#f8fafc',
                                color: '#0f172a',
                                fontWeight: 600,
                              }}
                            >
                              <option value="">-- Select Converted Client --</option>
                              {clients.map(c => (
                                <option key={c._id} value={c._id}>
                                  {c.name} {c.company ? `(${c.company})` : ''} - {c.email || c.phone || ''}
                                </option>
                              ))}
                            </select>
                          )}

                          {/* Live Target Summary Preview */}
                          <div style={{ fontSize: 12, color: '#334155', background: '#f1f5f9', padding: '6px 10px', borderRadius: 4, lineHeight: 1.5 }}>
                            <strong>Company:</strong> {displayClientHeading || 'N/A'} | <strong>Contact:</strong> {autoTargetName} | <strong>Email:</strong> {targetEmail || 'N/A'}
                          </div>
                        </div>
                      ) : (
                        <div>
                          <strong>{displayClientHeading}</strong><br />
                          <strong>Client Contact:</strong> {autoTargetName}<br />
                          {targetPhone && <><strong>Mobile:</strong> {targetPhone}<br /></>}
                          {targetEmail && <><strong>Email:</strong> {targetEmail}<br /></>}
                          <strong>Quotation Reference:</strong> {quotation ? quotation.quotationNo : 'NEW PROPOSAL'}
                        </div>
                      )}
                    </td>
                  </tr>

                  {/* Submitted By Row */}
                  <tr>
                    <th
                      style={{
                        border: '1px solid #198754',
                        padding: '10px 12px',
                        background: '#e9f7ef',
                        fontWeight: 700,
                        textAlign: 'left',
                        verticalAlign: 'top',
                      }}
                    >
                      Submitted By
                    </th>
                    <td style={{ border: '1px solid #198754', padding: '10px 12px', lineHeight: 1.6 }}>
                      <strong>HiveRift Softwares Pvt. Ltd.</strong><br />
                      Website Development | Custom CRM/ERP | Fullstack Web Apps | Cloud & Automation Solutions<br />
                      <strong>Contact:</strong> +91 88149 30229 • <strong>Email:</strong> info@hiverift.com<br />
                      <strong>Website:</strong> <a href="https://www.hiverift.com" target="_blank" rel="noreferrer" style={{ color: '#198754', fontWeight: 'bold', textDecoration: 'none' }}>www.hiverift.com</a>
                    </td>
                  </tr>

                  {/* Date & Validity Row */}
                  <tr>
                    <th
                      style={{
                        border: '1px solid #198754',
                        padding: '10px 12px',
                        background: '#e9f7ef',
                        fontWeight: 700,
                        textAlign: 'left',
                      }}
                    >
                      Date & Validity
                    </th>
                    <td style={{ border: '1px solid #198754', padding: '10px 12px' }}>
                      {isEditing ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <span><strong>Issue Date:</strong> {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                          <span>•</span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <strong>Valid Until:</strong>
                            <input
                              type="date"
                              value={validUntil}
                              onChange={(e) => setValidUntil(e.target.value)}
                              style={{
                                padding: '4px 8px',
                                fontSize: 12,
                                border: '1px solid #cbd5e1',
                                borderRadius: 4,
                                outline: 'none',
                              }}
                            />
                          </span>
                        </div>
                      ) : (
                        <div>
                          <strong>Issue Date:</strong> {new Date(quotation?.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} • <strong>Valid Until:</strong> {new Date(validUntil).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </div>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* DYNAMIC TEMPLATE RENDERER */}
              {templateType === 'custom_web_app' ? (
                <>
                  {/* 1. PROJECT OVERVIEW */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    1. PROJECT OVERVIEW
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    HiveRift Softwares Pvt. Ltd. proposes to design and develop a <strong>custom web application</strong> for <strong>{displayClientHeading || '[Client / Company Name]'}</strong>, built around the client's specific business processes, operational requirements and growth objectives.
                  </p>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 16px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Unlike a standard website, the proposed web application can include custom business functionality, user roles, administrative controls, workflows, integrations, automation and scalable architecture according to the approved project scope.
                  </p>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', outline: 'none' }}>
                    <strong>Primary Objective:</strong> Build a secure and scalable web-based business solution that simplifies operations, centralizes information and supports the client's specific business workflows.
                  </div>

                  {/* 2. CORE APPLICATION CAPABILITIES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    2. CORE APPLICATION CAPABILITIES
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Business Functionality</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>User Roles &amp; Permissions</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Admin Dashboard / Admin Panel</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Business Workflows</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Data Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Reports &amp; Dashboards</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search, Filters &amp; Data Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Notifications &amp; Alerts</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Third-Party API Integrations</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business Process Automation</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Secure Authentication &amp; Authorization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Responsive Web Interface</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Database Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Scalable Application Architecture</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Backup &amp; Security Configuration</li>
                  </ul>

                  {/* 3. CUSTOM BUSINESS FUNCTIONALITY */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    3. CUSTOM BUSINESS FUNCTIONALITY
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The application will be designed according to the client's business requirements. Custom modules may include:
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead / Customer Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Employee / Staff Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Vendor Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Inventory / Product Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Booking / Appointment Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Task &amp; Project Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Document Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Payment / Transaction Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Reports &amp; Analytics</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Content Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Other client-specific business modules</li>
                  </ul>

                  {/* 4. USER ROLES & PERMISSIONS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    4. USER ROLES & PERMISSIONS
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The application can support multiple user types with role-based access control. Typical roles may include:
                  </p>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>User Role</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Typical Access</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Super Admin</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Complete application and system management</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Admin</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business operations, users, records and reports</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Manager</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Assigned modules, approvals, monitoring and reports</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Staff / Employee</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Assigned tasks, records and operational functions</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer-specific services, records, requests and account information</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Vendor / Partner</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Vendor-specific operations and information, where required</td></tr>
                    </tbody>
                  </table>
                  <p style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic', margin: '0 0 20px 0' }}>
                    Final roles, permissions and access levels will be defined according to the approved business workflow.
                  </p>

                  {/* 5. ADMIN PANEL */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    5. ADMIN PANEL
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    A centralized administration panel can provide control over the application.
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Dashboard</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>User Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Role &amp; Permission Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business Data Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Module Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Workflow Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Reports &amp; Analytics</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Notifications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>System Settings</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Activity / Audit Logs, where required</li>
                  </ul>

                  {/* 6. BUSINESS WORKFLOWS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    6. BUSINESS WORKFLOWS
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Custom workflows can be developed according to the client's operational process. Examples include:
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead Assignment &amp; Follow-Up</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Approval Workflows</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Task Assignment</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Status-Based Processes</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer Onboarding</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Document Approval</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Order / Request Processing</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Escalation Workflows</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Internal Notifications</li>
                  </ul>

                  {/* 7. INTEGRATIONS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    7. INTEGRATIONS
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The application can integrate with suitable third-party platforms and APIs according to business requirements.
                  </p>
                  <ul style={{ margin: '0 0 14px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Payment Gateways</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp / WhatsApp API</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Email Services</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SMS Gateways</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CRM Systems</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>ERP Systems</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Accounting Platforms</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Services / Analytics</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Shipping / Logistics APIs</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Other Third-Party APIs</li>
                  </ul>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#fff3cd', borderLeft: '5px solid #ffc107', padding: 14, margin: '0 0 24px 0', borderRadius: 6, fontSize: 13, color: '#66512c', lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #ffc107', outline: 'none' }}>
                    <strong>Note:</strong> Third-party subscription, API, transaction or usage charges are separate unless specifically included in the quotation.
                  </div>

                  {/* 8. AUTOMATION */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    8. AUTOMATION
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Business processes can be automated to reduce repetitive manual work.
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Automated Email Notifications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp Notifications, where supported</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SMS Notifications, where supported</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Task Assignment Automation</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Status-Based Notifications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Approval Alerts</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Scheduled Reports</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Automated Data Processing</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Other Approved Business Automations</li>
                  </ul>

                  {/* 9. SECURITY */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    9. SECURITY
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Secure Login &amp; Authentication</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Role-Based Authorization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Password Protection</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SSL / HTTPS Configuration</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Input Validation</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Secure API Communication</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Database Security Practices</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Session Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Backup Configuration, where supported</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Activity / Audit Logging, where required</li>
                  </ul>

                  {/* 10. SCALABILITY */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    10. SCALABILITY
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The application architecture can be planned to support future business growth and additional functionality.
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Users</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Modules</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Business Locations</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Integrations</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Expanded Database Requirements</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Future Automation</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Reports &amp; Dashboards</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>API Expansion</li>
                  </ul>

                  {/* 11. APPLICATION DASHBOARDS & REPORTING */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    11. APPLICATION DASHBOARDS & REPORTING
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Custom dashboards can be created according to user roles and business requirements.
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>KPI Dashboard</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business Summary</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Operational Reports</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>User Activity Reports</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Sales / Revenue Reports, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead / Customer Reports</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Exportable Reports, where required</li>
                  </ul>

                  {/* 12. TECHNOLOGY */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    12. TECHNOLOGY
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The technology stack will be selected according to the application's functionality, security, scalability and business requirements. Possible technologies may include:
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>HTML5 / CSS3 / JavaScript</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>React.js / Next.js</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Node.js</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>PHP / Laravel</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>MySQL</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>MongoDB</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>REST APIs</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Other suitable technologies</li>
                  </ul>

                  {/* 13. TIMELINE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    13. TIMELINE
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Activity</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Estimated Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Requirement Gathering &amp; Business Analysis</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>2–5 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>System Planning &amp; Architecture</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>2–4 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>UI/UX Design</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>3–7 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Core Development</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>10–30+ Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Integrations &amp; Automation</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>3–10+ Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Testing &amp; Quality Assurance</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>3–7 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Deployment &amp; Handover</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1–3 Days</td></tr>
                    </tbody>
                  </table>
                  <p style={{ fontSize: 13, color: '#334155', margin: '0 0 20px 0' }}>
                    <strong>Estimated Timeline:</strong> Final timeline will be confirmed after requirement analysis and approval of the technical scope.
                  </p>

                  {/* 14. HOSTING & TECHNICAL SUPPORT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    14. HOSTING & TECHNICAL SUPPORT
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Service</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Inclusion</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Application Hosting</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1 Year*</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SSL</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Included</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Technical Support</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>As per Package</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Bug Fixes</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>As per Agreement</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Deployment</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Included</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Admin Handover</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Included</td></tr>
                    </tbody>
                  </table>
                  <p style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic', margin: '0 0 20px 0' }}>*Subject to the selected quotation/package and infrastructure requirements.</p>

                  {/* 15. COMMERCIALS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    15. COMMERCIALS
                  </div>
                </>
              ) : templateType === 'ecommerce_website' ? (
                <>
                  {/* 1. PROJECT OVERVIEW */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    1. PROJECT OVERVIEW
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    HiveRift Softwares Pvt. Ltd. proposes to design and develop a <strong>professional, secure and responsive E-Commerce Website</strong> for <strong>{displayClientHeading || '[Client / Company Name]'}</strong>.
                  </p>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 16px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The proposed solution will provide the business with a complete online shopping platform where customers can discover products, view product details, add items to cart, place orders, make online payments and receive order-related communication.
                  </p>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', outline: 'none' }}>
                    <strong>Primary Objective:</strong> Build a scalable online store focused on <strong>product discovery, customer experience, secure transactions and online sales.</strong>
                  </div>

                  {/* 2. E-COMMERCE FEATURES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    2. E-COMMERCE FEATURES
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Professional E-Commerce UI/UX Design</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Fully Responsive Website</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Mobile, Tablet &amp; Desktop Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Catalogue</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Categories &amp; Sub-Categories</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Search &amp; Filtering</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Detail Pages</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Variations, where required</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Shopping Cart</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Wishlist, where required</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer Registration &amp; Login</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Guest Checkout, where required</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Checkout System</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Online Payment Gateway Integration</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Order Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer Order History</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Coupon / Discount Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Shipping Configuration</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Email Notifications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp Integration</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Contact / Enquiry Forms</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Analytics &amp; Search Console</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Basic SEO Setup</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SSL &amp; Basic Security</li>
                  </ul>

                  {/* 3. PROPOSED WEBSITE STRUCTURE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    3. PROPOSED WEBSITE STRUCTURE
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '30%' }}>Page / Section</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Purpose</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Home</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Brand introduction, featured products, offers and primary shopping CTAs</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>About Us</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Company, brand and business information</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Shop</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Complete product catalogue with categories and filters</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Categories</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Organized product browsing by category/sub-category</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Detail</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Images, description, price, specifications, variations and purchase options</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Cart</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Review products, quantities and order value</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Checkout</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer details, shipping and payment</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>My Account</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer profile, addresses and order history</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Wishlist</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Save products for future purchase, if required</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Offers / Deals</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Promotions, discounts and featured campaigns</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Blog</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Articles, updates and SEO content, if required</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>FAQ</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Frequently asked questions</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Contact Us</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Contact information, enquiry form, map and communication options</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Policies</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Shipping, returns, refunds, privacy and terms pages</td></tr>
                    </tbody>
                  </table>

                  {/* 4. PRODUCT MANAGEMENT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    4. PRODUCT MANAGEMENT
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The store can support structured product management, including:
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Name</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Images / Gallery</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Description</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Price</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Sale Price</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SKU / Product Code</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Stock Availability</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Category</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Attributes</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Variations</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Specifications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Related Products</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Featured Products</li>
                  </ul>

                  {/* 5. SHOPPING CART & CHECKOUT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    5. SHOPPING CART &amp; CHECKOUT
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Add to Cart</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Update Quantity</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Remove Product</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Apply Coupon / Discount</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Calculate Subtotal</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Shipping Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Tax Calculation, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Order Total</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer Information</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Shipping Address</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Billing Information</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Payment Selection</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Order Confirmation</li>
                  </ul>

                  {/* 6. PAYMENT GATEWAY */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    6. PAYMENT GATEWAY
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The website can be integrated with a suitable payment gateway according to the client's business and operating region.
                  </p>
                  <ul style={{ margin: '0 0 14px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Online Payment</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>UPI Payments</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Credit / Debit Cards</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Net Banking</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Wallets, where supported</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Cash on Delivery, where applicable</li>
                  </ul>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#fff3cd', borderLeft: '5px solid #ffc107', padding: 14, margin: '0 0 24px 0', borderRadius: 6, fontSize: 13, color: '#66512c', lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #ffc107', outline: 'none' }}>
                    <strong>Note:</strong> Payment gateway account setup, transaction charges and third-party gateway fees are separate unless specifically included in the quotation.
                  </div>

                  {/* 7. ORDER MANAGEMENT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    7. ORDER MANAGEMENT
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The admin system can provide order management functionality such as:
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>View Orders</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Order Details</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Order Status Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Payment Status</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer Details</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Shipping Information</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Invoice / Order Summary</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Order Search &amp; Filtering</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Order Notifications</li>
                  </ul>

                  {/* 8. CUSTOMER ACCOUNT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    8. CUSTOMER ACCOUNT
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer Registration</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Login / Logout</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Forgot Password</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Profile Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Saved Addresses</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Order History</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Order Status</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Wishlist, where applicable</li>
                  </ul>

                  {/* 9. ADMIN & CONTENT MANAGEMENT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    9. ADMIN &amp; CONTENT MANAGEMENT
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Admin Dashboard</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Manage Products</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Manage Categories</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Manage Product Variations</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Manage Inventory / Stock, where supported</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Manage Orders</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Manage Customers</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Manage Coupons / Discounts</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Manage Banners / Promotions</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Manage Testimonials</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Manage Blog</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Manage Enquiries</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Manage Website Content</li>
                  </ul>

                  {/* 10. SHIPPING & DELIVERY */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    10. SHIPPING &amp; DELIVERY
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Shipping functionality can be configured according to the client's business model.
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Shipping Zones</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Flat-Rate Shipping</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Location-Based Shipping</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Free Shipping Rules</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Order Delivery Information</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Shipping Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Courier / Logistics Integration, where required</li>
                  </ul>

                  {/* 11. SEO & PERFORMANCE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    11. SEO &amp; PERFORMANCE
                  </div>
                  <ul style={{ margin: '0 0 12px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SEO-Friendly URLs</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Meta Titles &amp; Descriptions</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Heading Structure</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product SEO Structure</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Category SEO Structure</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Image ALT Tags</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>XML Sitemap</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Robots.txt</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Analytics</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Search Console</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Mobile Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Basic Speed Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SSL Configuration</li>
                  </ul>
                  <p style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic', margin: '0 0 20px 0' }}><strong>Note:</strong> Ongoing SEO and ranking services are available separately.</p>

                  {/* 12. SECURITY */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    12. SECURITY
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SSL Configuration</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Secure Admin Access</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Basic Firewall / Security Protection</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Spam Protection</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Database Security Practices</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Backup Configuration, where supported</li>
                  </ul>

                  {/* 13. TIMELINE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    13. TIMELINE
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Activity</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Estimated Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Requirement Gathering &amp; Planning</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1–2 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Sitemap &amp; Store Structure</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1 Day</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>UI/UX Design</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>2–3 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website &amp; Store Development</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>4–7 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product / Content Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1–3 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Payment &amp; Shipping Configuration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1–2 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Testing &amp; Quality Assurance</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1–2 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Final Corrections &amp; Deployment</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1 Day</td></tr>
                    </tbody>
                  </table>
                  <p style={{ fontSize: 13.5, color: '#334155', margin: '0 0 6px 0' }}><strong>Estimated Delivery:</strong> 10–20 Working Days.</p>
                  <p style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic', margin: '0 0 20px 0' }}>Timeline depends on product volume, integrations, content availability and client approvals. The timeline starts after advance payment and receipt of required materials.</p>

                  {/* 14. HOSTING & SUPPORT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    14. HOSTING &amp; SUPPORT
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Service</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Inclusion</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Hosting</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1 Year*</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SSL</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Included</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Technical Support</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>As per Package</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Bug Fixes</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>30 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Admin Handover</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Included</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Basic Training</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Included</td></tr>
                    </tbody>
                  </table>
                  <p style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic', margin: '0 0 20px 0' }}>*Subject to the selected quotation/package.</p>

                  {/* 15. COMMERCIALS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    15. COMMERCIALS
                  </div>
                </>
              ) : templateType === 'it_software_dev' ? (
                <>
                  {/* 1. PROJECT OVERVIEW */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    1. PROJECT OVERVIEW
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    HiveRift Softwares Pvt. Ltd. provides professional <strong>IT &amp; Software Development solutions</strong> for businesses that require reliable technology solutions, custom software, web applications, mobile applications, business systems and digital platforms.
                  </p>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 16px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Solutions are planned according to the client's business objectives, required functionality, technology requirements, user roles, integrations, security requirements and future scalability.
                  </p>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', outline: 'none' }}>
                    <strong>Primary Objective:</strong> Deliver a reliable, secure and scalable technology solution that supports the client's business operations and digital growth.
                  </div>

                  {/* 2. IT & SOFTWARE SERVICES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    2. IT &amp; SOFTWARE SERVICES
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Software Development</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Web Application Development</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business Management Software</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CRM Development</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>ERP Development</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Admin Panels</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer / Vendor Portals</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>API Development &amp; Integration</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business Automation</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Database Development</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Mobile Application Development</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Third-Party System Integration</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Dashboard &amp; Reporting Solutions</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Maintenance &amp; Technical Support</li>
                  </ul>

                  {/* 3. SOFTWARE DEVELOPMENT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    3. SOFTWARE DEVELOPMENT
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Software solutions can be developed according to the client's specific business requirements.
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Business Software</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Internal Business Management Systems</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Workflow-Based Applications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer Management Systems</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Employee / Staff Management Systems</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Inventory &amp; Operations Systems</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Booking / Appointment Systems</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Document Management Systems</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Reporting &amp; Analytics Systems</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom SaaS Platforms</li>
                  </ul>

                  {/* 4. WEB APPLICATION DEVELOPMENT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    4. WEB APPLICATION DEVELOPMENT
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Responsive Web Applications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Dashboards</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Admin Panels</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer Portals</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Vendor Portals</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Employee Portals</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Membership Platforms</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Booking Platforms</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Marketplace Platforms</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>API-Based Applications</li>
                  </ul>

                  {/* 5. MOBILE APPLICATION DEVELOPMENT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    5. MOBILE APPLICATION DEVELOPMENT
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Mobile applications can be developed according to the approved requirements and platform needs.
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Android Applications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>iOS Applications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Cross-Platform Applications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer Applications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business / Employee Applications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Service / Booking Applications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>API-Connected Mobile Applications</li>
                  </ul>

                  {/* 6. BUSINESS FUNCTIONALITY */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    6. BUSINESS FUNCTIONALITY
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The solution can include custom modules such as:
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead &amp; Customer Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Sales &amp; Operations Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Employee Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Vendor Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product / Inventory Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Task &amp; Project Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Booking / Appointment Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Document Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Payment / Transaction Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Reports &amp; Analytics</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Notifications &amp; Alerts</li>
                  </ul>

                  {/* 7. USER ROLES & ADMIN PANEL */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    7. USER ROLES &amp; ADMIN PANEL
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '30%' }}>User Role</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Typical Access</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Super Admin</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Complete system and configuration management</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Admin</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business operations, users, records and reports</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Manager</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Assigned modules, approvals and monitoring</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Staff / Employee</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Assigned operational functions and tasks</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer-specific account, requests and information</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Vendor / Partner</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Vendor-specific operations, where required</td></tr>
                    </tbody>
                  </table>
                  <p style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic', margin: '0 0 20px 0' }}>
                    The final roles, permissions and admin functionality will be defined according to the approved scope.
                  </p>

                  {/* 8. API & THIRD-PARTY INTEGRATIONS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    8. API &amp; THIRD-PARTY INTEGRATIONS
                  </div>
                  <ul style={{ margin: '0 0 14px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Payment Gateways</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp / WhatsApp API</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Email Services</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SMS Gateways</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CRM Systems</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>ERP Systems</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Accounting Platforms</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Services / Analytics</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Shipping / Logistics APIs</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Other Approved APIs</li>
                  </ul>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#fff3cd', borderLeft: '5px solid #ffc107', padding: 14, margin: '0 0 24px 0', borderRadius: 6, fontSize: 13, color: '#66512c', lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #ffc107', outline: 'none' }}>
                    <strong>Note:</strong> Third-party subscription, API, transaction or usage charges are separate unless specifically included in the quotation.
                  </div>

                  {/* 9. AUTOMATION & WORKFLOWS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    9. AUTOMATION &amp; WORKFLOWS
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business Process Automation</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Approval Workflows</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Task Assignment</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead Assignment &amp; Follow-Up</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Status-Based Notifications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Email Notifications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp / SMS Notifications, where supported</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Scheduled Reports</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Automated Data Processing</li>
                  </ul>

                  {/* 10. SECURITY & DATA PROTECTION */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    10. SECURITY &amp; DATA PROTECTION
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Secure Login &amp; Authentication</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Role-Based Authorization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SSL / HTTPS Configuration</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Secure API Communication</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Input Validation</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Database Security Practices</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Session Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Backup Configuration, where supported</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Activity / Audit Logs, where required</li>
                  </ul>

                  {/* 11. DASHBOARDS & REPORTING */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    11. DASHBOARDS &amp; REPORTING
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Management Dashboard</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>KPI Dashboard</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Operational Reports</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Sales / Revenue Reports, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead / Customer Reports</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>User Activity Reports</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Reports</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Exportable Reports, where required</li>
                  </ul>

                  {/* 12. TECHNOLOGY */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    12. TECHNOLOGY
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The technology stack will be selected according to project requirements. Possible technologies may include:
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>HTML5 / CSS3 / JavaScript</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>React.js / Next.js</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Node.js</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>PHP / Laravel</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>MySQL</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>MongoDB</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>REST APIs</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Flutter / React Native</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Other suitable technologies</li>
                  </ul>

                  {/* 13. PROJECT PROCESS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    13. PROJECT PROCESS
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '30%' }}>Stage</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Activity</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1. Requirement Analysis</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Understand business requirements, users, workflows and objectives</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>2. Planning</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Define modules, system structure and technical approach</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>3. UI/UX Design</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Create interface designs and user experience flow</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>4. Development</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Develop approved modules and functionality</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>5. Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Connect APIs, third-party services and required systems</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>6. Testing</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Functional, responsive and quality testing</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>7. Deployment</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Server deployment, configuration and final setup</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>8. Handover</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Credentials, documentation and basic training, where applicable</td></tr>
                    </tbody>
                  </table>

                  {/* 14. TIMELINE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    14. TIMELINE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The project timeline will depend on the approved scope, number of modules, integrations, design requirements, testing requirements and client approvals.
                  </p>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', outline: 'none' }}>
                    <strong>Estimated Timeline:</strong> Final timeline will be provided after requirement analysis and confirmation of the technical scope.
                  </div>

                  {/* 15. HOSTING & TECHNICAL SUPPORT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    15. HOSTING &amp; TECHNICAL SUPPORT
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Service</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Inclusion</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Hosting / Server</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1 Year*</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SSL</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Included</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Deployment</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Included</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Technical Support</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>As per Package</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Bug Fixes</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>As per Agreement</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Admin Handover</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Included</td></tr>
                    </tbody>
                  </table>
                  <p style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic', margin: '0 0 20px 0' }}>*Subject to selected infrastructure and quotation.</p>

                  {/* 16. COMMERCIALS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    16. COMMERCIALS
                  </div>
                </>
              ) : templateType === 'landing_page' ? (
                <>
                  {/* 1. PROJECT OVERVIEW */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    1. PROJECT OVERVIEW
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    HiveRift Softwares Pvt. Ltd. proposes to design and develop a <strong>professional, responsive and conversion-focused Landing Page</strong> for <strong>{displayClientHeading || '[Client / Company Name]'}</strong>.
                  </p>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 16px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The landing page will be designed around a specific business objective such as lead generation, service promotion, product promotion, advertising campaigns, event registration, consultation requests or customer enquiries.
                  </p>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', outline: 'none' }}>
                    <strong>Primary Objective:</strong> Create a focused digital experience that communicates the offer clearly and encourages visitors to take a specific <strong>Call-to-Action (CTA)</strong>.
                  </div>

                  {/* 2. KEY FEATURES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    2. KEY FEATURES
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Professional Landing Page UI/UX Design</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Fully Responsive Design</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Mobile, Tablet &amp; Desktop Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversion-Focused Layout</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Hero Banner / Main Offer Section</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Strong Call-to-Action Sections</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Service / Product Presentation</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Benefits &amp; Key Features Section</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead Generation Form</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp Integration</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Click-to-Call Button</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Testimonials / Reviews</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>FAQ Section</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Maps, where required</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Social Media Links</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Basic SEO Setup</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Analytics</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Search Console</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SSL &amp; Basic Security</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Basic Speed Optimization</li>
                  </ul>

                  {/* 3. LANDING PAGE STRUCTURE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    3. LANDING PAGE STRUCTURE
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '30%' }}>Section</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Purpose</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Hero Section</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Main headline, offer/value proposition and primary CTA</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>About / Introduction</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Brief company, brand, product or service introduction</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Services / Product</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Present the primary offering clearly</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Key Benefits</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Explain why the visitor should choose the offer</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Features / Highlights</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Show important features, inclusions or differentiators</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Portfolio / Results</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Previous work, achievements, case studies or results, where applicable</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Testimonials</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Build trust using customer reviews and feedback</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Offer / Pricing</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Display package, pricing or promotional offer, where required</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>FAQ</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Answer common customer questions</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead Form</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Capture visitor information and requirements</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Final CTA</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Encourage visitors to submit an enquiry, call or contact the business</td></tr>
                    </tbody>
                  </table>

                  {/* 4. LEAD GENERATION */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    4. LEAD GENERATION
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead Capture Forms</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Request a Quote</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Book a Consultation</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Get Started CTA</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Call Now Button</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp Enquiry</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Email Enquiry</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign-Specific CTAs</li>
                  </ul>

                  {/* 5. FORM & ENQUIRY MANAGEMENT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    5. FORM &amp; ENQUIRY MANAGEMENT
                  </div>
                  <ul style={{ margin: '0 0 12px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Name</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Mobile Number</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Email Address</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Service / Product Required</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Location</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Message / Requirement</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Other campaign-specific fields</li>
                  </ul>
                  <p style={{ fontSize: 13, color: '#334155', margin: '0 0 20px 0' }}>
                    Enquiries can be configured to reach the client's designated email and/or communication channel, subject to the approved setup.
                  </p>

                  {/* 6. WHATSAPP & COMMUNICATION */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    6. WHATSAPP &amp; COMMUNICATION
                  </div>
                  <ul style={{ margin: '0 0 14px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Floating WhatsApp Button</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Pre-filled WhatsApp Message</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Click-to-Call</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Email CTA</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Social Media Links</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Maps, where required</li>
                  </ul>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#fff3cd', borderLeft: '5px solid #ffc107', padding: 14, margin: '0 0 24px 0', borderRadius: 6, fontSize: 13, color: '#66512c', lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #ffc107', outline: 'none' }}>
                    <strong>Note:</strong> WhatsApp Business API, SMS, CRM or other third-party service charges are separate unless specifically included in the quotation.
                  </div>

                  {/* 7. ADVERTISING CAMPAIGN SUPPORT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    7. ADVERTISING CAMPAIGN SUPPORT
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The landing page can be structured specifically for paid advertising campaigns such as:
                  </p>
                  <ul style={{ margin: '0 0 12px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Facebook / Instagram Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>LinkedIn Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Other approved advertising campaigns</li>
                  </ul>
                  <p style={{ fontSize: 13, color: '#334155', margin: '0 0 20px 0' }}>
                    Campaign-specific landing pages can be created with focused messaging, relevant CTAs and lead forms. Advertising management and advertising budgets are separate services unless included in the quotation.
                  </p>

                  {/* 8. SEO & PERFORMANCE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    8. SEO &amp; PERFORMANCE
                  </div>
                  <ul style={{ margin: '0 0 12px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SEO-Friendly Page Structure</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Meta Title</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Meta Description</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Heading Structure</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Image ALT Tags</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Mobile Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Basic Speed Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Analytics</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Search Console</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SSL Configuration</li>
                  </ul>
                  <p style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic', margin: '0 0 20px 0' }}><strong>Note:</strong> Ongoing SEO and ranking services are available separately.</p>

                  {/* 9. TECHNOLOGY */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    9. TECHNOLOGY
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 20px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The landing page technology will be selected according to project requirements and may include HTML5, CSS3, JavaScript, React.js, Next.js, PHP, WordPress or another suitable technology.
                  </p>

                  {/* 10. TIMELINE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    10. TIMELINE
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '30%' }}>Activity</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Estimated Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Requirement Gathering &amp; Planning</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1 Day</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Content &amp; Page Structure</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1 Day</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>UI/UX Design</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1–2 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Landing Page Development</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1–2 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Form &amp; Integration Setup</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1 Day</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Testing &amp; Deployment</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1 Day</td></tr>
                    </tbody>
                  </table>
                  <p style={{ fontSize: 13.5, color: '#334155', margin: '0 0 6px 0' }}><strong>Estimated Delivery:</strong> 3–7 Working Days.</p>
                  <p style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic', margin: '0 0 20px 0' }}>Timeline starts after advance payment and receipt of all required content, images and campaign information.</p>

                  {/* 11. HOSTING & SUPPORT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    11. HOSTING &amp; SUPPORT
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Service</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Inclusion</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Hosting</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1 Year*</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SSL</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Included</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Technical Support</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>As per Package</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Bug Fixes</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>30 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Admin Handover</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Where Applicable</td></tr>
                    </tbody>
                  </table>
                  <p style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic', margin: '0 0 20px 0' }}>*Subject to the selected quotation/package.</p>

                  {/* 12. COMMERCIALS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    12. COMMERCIALS
                  </div>
                </>
              ) : templateType === 'portfolio_website' ? (
                <>
                  {/* 1. PROJECT OVERVIEW */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    1. PROJECT OVERVIEW
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    HiveRift Softwares Pvt. Ltd. proposes to design and develop a professional, responsive and modern <strong>showcase website</strong> for <strong>{displayClientHeading || '[Client / Company Name]'}</strong>.
                  </p>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 16px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The website will be customized according to the client's business and can be used to showcase products, services, portfolio/projects, achievements, testimonials, gallery and business information.
                  </p>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', outline: 'none' }}>
                    <strong>Primary Objective:</strong> Build a professional digital presence focused on <strong>brand presentation, product/service showcasing and lead generation.</strong>
                  </div>

                  {/* 2. KEY FEATURES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    2. KEY FEATURES
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Professional UI/UX Design</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Fully Responsive Website</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Mobile, Tablet &amp; Desktop Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Showcase</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Service Showcase</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Portfolio / Project Showcase</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product &amp; Service Detail Pages</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Categories, where required</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Contact / Enquiry Forms</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product &amp; Service Enquiry</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp Integration</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Click-to-Call</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Maps</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Social Media Integration</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Testimonials &amp; Gallery</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Basic Blog Section</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Basic SEO Setup</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Analytics &amp; Search Console</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SSL &amp; Basic Security</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Basic Speed Optimization</li>
                  </ul>

                  {/* 3. WEBSITE STRUCTURE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    3. WEBSITE STRUCTURE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The final website structure will be customized according to the client's requirements.
                  </p>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '30%' }}>Section</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Purpose</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Home</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Brand introduction, key services/products and primary call-to-actions</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>About</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Company, founder, professional or brand information</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Services</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Service categories and detailed service information</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Products</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product categories and catalogue-style showcase</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Portfolio / Projects</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Completed projects, previous work and case studies</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Testimonials</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer reviews and feedback</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Gallery</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business, product, project and work images</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Blog / Insights</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Articles, updates and SEO content, if required</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>FAQ</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Frequently asked questions, if required</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Contact</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Contact information, enquiry form, map and communication options</td></tr>
                    </tbody>
                  </table>

                  {/* 4. PRODUCT SHOWCASE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    4. PRODUCT SHOWCASE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    For product-based businesses, the website can display:
                  </p>
                  <ul style={{ margin: '0 0 14px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Categories</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Images</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Description</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Features &amp; Specifications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Applications</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Enquiry</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Request a Quote</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp Enquiry</li>
                  </ul>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#fff3cd', borderLeft: '5px solid #ffc107', padding: 14, margin: '0 0 24px 0', borderRadius: 6, fontSize: 13, color: '#66512c', lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #ffc107', outline: 'none' }}>
                    <strong>Note:</strong> This is a product showcase/catalogue, not an e-commerce store. Online payment, cart, checkout and order management are separate requirements.
                  </div>

                  {/* 5. SERVICE SHOWCASE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    5. SERVICE SHOWCASE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    For service-based businesses, the website can display:
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Service Categories</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Service Details</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Features &amp; Benefits</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Process / Workflow</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Related Projects</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Service Enquiry</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp / Call CTA</li>
                  </ul>

                  {/* 6. PORTFOLIO / PROJECT SHOWCASE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    6. PORTFOLIO / PROJECT SHOWCASE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The website can showcase:
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Completed Projects</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Previous Work</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Case Studies</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Project Images</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Project Details</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Client / Location Information</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Related Services or Products</li>
                  </ul>

                  {/* 7. ADMIN & CONTENT MANAGEMENT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    7. ADMIN &amp; CONTENT MANAGEMENT
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Where applicable, the website will provide admin access to manage:
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Products &amp; Product Categories</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Services</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Portfolio / Projects</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Testimonials</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Gallery</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Blog</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Enquiries</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Content</li>
                  </ul>

                  {/* 8. LEAD GENERATION & COMMUNICATION */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    8. LEAD GENERATION &amp; COMMUNICATION
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Contact Enquiry Forms</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Enquiry</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Service Enquiry</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Request a Quote</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp Enquiry Button</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Click-to-Call</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Email Enquiry</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Social Media Links</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Maps</li>
                  </ul>

                  {/* 9. SEO & PERFORMANCE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    9. SEO &amp; PERFORMANCE
                  </div>
                  <ul style={{ margin: '0 0 12px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SEO-Friendly URLs</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Meta Titles &amp; Descriptions</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Heading Structure</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Image ALT Tags</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>XML Sitemap</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Robots.txt</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Analytics</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Search Console</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Mobile Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Basic Speed Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SSL Configuration</li>
                  </ul>
                  <p style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic', margin: '0 0 20px 0' }}><strong>Note:</strong> Ongoing SEO and ranking services are available separately.</p>

                  {/* 10. TIMELINE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    10. TIMELINE
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '30%' }}>Activity</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Estimated Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Requirement Gathering &amp; Planning</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1 Day</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Sitemap &amp; Content Structure</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1 Day</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>UI/UX Design</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1–2 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Development</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>2–4 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product / Service / Portfolio Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1 Day</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Testing &amp; Quality Assurance</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1 Day</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Final Corrections &amp; Deployment</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1 Day</td></tr>
                    </tbody>
                  </table>
                  <p style={{ fontSize: 13.5, color: '#334155', margin: '0 0 6px 0' }}><strong>Estimated Delivery:</strong> 5–10 Working Days.</p>
                  <p style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic', margin: '0 0 20px 0' }}>Timeline starts after advance payment and receipt of all required content/materials.</p>

                  {/* 11. HOSTING & SUPPORT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    11. HOSTING &amp; SUPPORT
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Service</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Inclusion</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Hosting</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1 Year*</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SSL</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Included</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Technical Support</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>As per Package</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Bug Fixes</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>30 Days</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Admin Handover</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Included</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Basic Training</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Included</td></tr>
                    </tbody>
                  </table>
                  <p style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic', margin: '0 0 20px 0' }}>*Subject to the selected quotation/package.</p>

                  {/* 12. COMMERCIALS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    12. COMMERCIALS
                  </div>
                </>
              ) : templateType === 'facebook_instagram_ads' ? (
                <>
                  {/* 1. PROJECT OVERVIEW */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    1. PROJECT OVERVIEW
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    HiveRift Softwares Pvt. Ltd. proposes to manage and optimize <strong>Facebook &amp; Instagram advertising campaigns</strong> for <strong>{displayClientHeading || '[Client / Company Name]'}</strong>.
                  </p>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 16px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The service is designed to help businesses promote their products, services, offers or brand through paid social advertising, with a focus on relevant audience targeting, lead generation, campaign optimization and measurable performance.
                  </p>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', outline: 'none' }}>
                    <strong>Primary Objective:</strong> Create and manage targeted Facebook &amp; Instagram advertising campaigns focused on <strong>reach, engagement, leads, enquiries, conversions or sales</strong> according to the approved campaign objective.
                  </div>

                  {/* 2. CAMPAIGN MANAGEMENT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    2. CAMPAIGN MANAGEMENT
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign Planning</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign Objective Selection</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Audience Research</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Audience Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign Structure</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ad Set Configuration</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ad Creation / Setup</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Placement Selection</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Budget Allocation</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign Launch</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Performance Monitoring</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign Optimization</li>
                  </ul>

                  {/* 3. MONTHLY DELIVERABLES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    3. MONTHLY DELIVERABLES
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '25%' }}>Content Type</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '25%' }}>Quantity</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Posts</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>15 per month</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>High-quality images/videos with engaging captions</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Reels</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>5 per month</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Short-form video content (15–30 seconds)</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Stories</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>3–5 per week</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Behind-the-scenes, highlights, offers, updates and audience-focused content</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Engagement</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Daily</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Responding to comments and DMs</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Hashtag Strategy</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Optimized</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Industry-relevant hashtags designed to support maximum reach</td></tr>
                    </tbody>
                  </table>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#fff3cd', borderLeft: '5px solid #ffc107', padding: 14, margin: '0 0 24px 0', borderRadius: 6, fontSize: 13, color: '#66512c', lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #ffc107', outline: 'none' }}>
                    <strong>Note:</strong> These monthly social media deliverables cover organic content and engagement. Paid advertising spend and campaign management are handled separately according to the approved scope.
                  </div>

                  {/* 4. FACEBOOK & INSTAGRAM AD FORMATS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    4. FACEBOOK &amp; INSTAGRAM AD FORMATS
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Depending on the campaign objective, suitable ad formats may include:
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Image Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Carousel Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Video Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Reels Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Story Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Traffic Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Engagement Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversion / Sales Campaigns</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Remarketing Campaigns, where applicable</li>
                  </ul>

                  {/* 5. TARGETING & AUDIENCE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    5. TARGETING &amp; AUDIENCE
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Location-Based Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Age &amp; Gender Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Interest-Based Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Behavior-Based Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Audiences, where available</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lookalike Audiences, where available</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Visitors / Remarketing Audiences, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer / Lead-Based Audiences, where applicable</li>
                  </ul>

                  {/* 6. CREATIVE & AD COPY */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    6. CREATIVE &amp; AD COPY
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Ad creatives and copy can be developed according to the approved campaign strategy.
                  </p>
                  <ul style={{ margin: '0 0 12px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ad Headline</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Primary Ad Copy</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Call-to-Action</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Static Ad Creatives</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Carousel Creative</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Short-Form Video / Reel Creative, where included</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Offer / Promotional Creative</li>
                  </ul>
                  <p style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic', margin: '0 0 20px 0' }}>
                    The exact number of creatives, videos, revisions and content deliverables will be defined in the final quotation.
                  </p>

                  {/* 7. LEAD GENERATION */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    7. LEAD GENERATION
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Lead-generation campaigns can be configured using suitable conversion paths.
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Facebook / Instagram Lead Forms</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Lead Forms</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp Enquiries</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Call Enquiries</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Landing Page Campaigns</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Request-a-Quote Campaigns</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Consultation / Appointment Leads</li>
                  </ul>

                  {/* 8. TRACKING & SETUP */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    8. TRACKING &amp; SETUP
                  </div>
                  <ul style={{ margin: '0 0 14px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Meta Business / Ads Account Setup Assistance</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Facebook Page &amp; Instagram Account Connection</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Meta Pixel Setup, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversion Event Setup, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Domain Verification, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign Tracking</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>UTM Tracking, where required</li>
                  </ul>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#fff3cd', borderLeft: '5px solid #ffc107', padding: 14, margin: '0 0 24px 0', borderRadius: 6, fontSize: 13, color: '#66512c', lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #ffc107', outline: 'none' }}>
                    <strong>Note:</strong> Availability of tracking features depends on the client's website, Meta account configuration, permissions and applicable platform requirements.
                  </div>

                  {/* 9. CAMPAIGN OPTIMIZATION */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    9. CAMPAIGN OPTIMIZATION
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Performance Monitoring</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Audience Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Budget Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Creative Performance Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ad Set Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Underperforming Ad Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Testing of Approved Variations</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Scaling of Suitable Campaigns, where appropriate</li>
                  </ul>

                  {/* 10. REPORTING */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    10. REPORTING
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Performance reporting can include the following metrics, depending on the campaign objective:
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Reach</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Impressions</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Clicks</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CTR</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Leads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Cost Per Lead</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Engagement</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversions</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ad Spend</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign Performance Summary</li>
                  </ul>

                  {/* 11. CAMPAIGN MANAGEMENT PROCESS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    11. CAMPAIGN MANAGEMENT PROCESS
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '30%' }}>Stage</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Activity</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1. Requirement Analysis</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Understand business, offer, target audience and campaign objective</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>2. Strategy</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Define audience, campaign structure, messaging and conversion path</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>3. Creative Preparation</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Prepare approved ad creatives and copy</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>4. Campaign Setup</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Configure campaigns, audiences, placements and budget</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>5. Launch</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Launch approved campaigns</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>6. Monitoring</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monitor campaign performance and key metrics</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>7. Optimization</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Optimize targeting, creatives, budget and campaign structure</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>8. Reporting</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Provide performance summary according to the agreed reporting cycle</td></tr>
                    </tbody>
                  </table>

                  {/* 12. CAMPAIGN DURATION */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    12. CAMPAIGN DURATION
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Campaign duration will be based on the approved package, advertising strategy and business requirements.
                  </p>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', outline: 'none' }}>
                    <strong>Recommended Approach:</strong> Allow sufficient campaign time and budget for meaningful testing, optimization and performance evaluation. Results vary based on industry, offer, audience, creative quality, competition, landing page experience and advertising budget.
                  </div>

                  {/* 13. COMMERCIALS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    13. COMMERCIALS
                  </div>
                </>
              ) : templateType === 'google_ads' ? (
                <>
                  {/* 1. PROJECT OVERVIEW */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    1. PROJECT OVERVIEW
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    HiveRift Softwares Pvt. Ltd. proposes to manage and optimize <strong>Google Ads campaigns</strong> for <strong>{displayClientHeading || '[Client / Company Name]'}</strong>.
                  </p>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 16px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The service is designed to help businesses reach users actively searching for relevant products or services through paid search and other suitable Google advertising channels, with a focus on qualified traffic, enquiries, leads, conversions and measurable performance.
                  </p>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', outline: 'none' }}>
                    <strong>Primary Objective:</strong> Build and manage targeted Google Ads campaigns focused on <strong>qualified traffic, leads, enquiries, conversions or sales</strong> according to the approved campaign objective.
                  </div>

                  {/* 2. GOOGLE ADS CAMPAIGN MANAGEMENT */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    2. GOOGLE ADS CAMPAIGN MANAGEMENT
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign Planning &amp; Strategy</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword Research</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search Intent Analysis</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign Structure</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ad Group Planning</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ad Copy Creation / Setup</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword Match-Type Configuration</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Negative Keyword Management</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Location Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Budget Allocation</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign Launch</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Performance Monitoring</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign Optimization</li>
                  </ul>

                  {/* 3. MONTHLY DELIVERABLES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    3. MONTHLY DELIVERABLES
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '25%' }}>Activity</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '25%' }}>Frequency / Quantity</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monitoring, optimization and management of approved Google Ads campaigns</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword Research</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>As Required</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Research and refinement of relevant search terms and opportunities</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ad Copy</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>As Required</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search ad headlines and descriptions based on approved campaign strategy</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Negative Keywords</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ongoing</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Identify and add irrelevant search terms to improve traffic quality</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Optimization</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ongoing</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Budget, bids, keywords, ads and targeting optimization</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Reporting</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Performance summary with key campaign metrics and observations</td></tr>
                    </tbody>
                  </table>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#fff3cd', borderLeft: '5px solid #ffc107', padding: 14, margin: '0 0 24px 0', borderRadius: 6, fontSize: 13, color: '#66512c', lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #ffc107', outline: 'none' }}>
                    <strong>Note:</strong> The exact number of campaigns, ad groups, keywords, ads and landing pages will depend on the approved scope and advertising budget.
                  </div>

                  {/* 4. GOOGLE ADS CAMPAIGN TYPES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    4. GOOGLE ADS CAMPAIGN TYPES
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Search Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Display Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Remarketing Campaigns</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Performance Max Campaigns</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Call Campaigns, where available</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Shopping Campaigns, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>YouTube Advertising, where specifically included</li>
                  </ul>

                  {/* 5. KEYWORD & SEARCH STRATEGY */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    5. KEYWORD &amp; SEARCH STRATEGY
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword Research</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Commercial Intent Analysis</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search Intent Mapping</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword Grouping</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Match-Type Strategy</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Long-Tail Keyword Research</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Negative Keyword Research</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search Terms Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword Performance Optimization</li>
                  </ul>

                  {/* 6. AD COPY & CREATIVE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    6. AD COPY &amp; CREATIVE
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search Ad Headlines</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search Ad Descriptions</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Call-to-Action Messaging</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Offer / Promotional Messaging</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Display Creative Coordination, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ad Extensions / Assets, where applicable</li>
                  </ul>

                  {/* 7. TARGETING */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    7. TARGETING
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Location Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Language Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Audience Signals, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Device Targeting / Analysis</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Schedule / Time-Based Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search Intent Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Remarketing Audiences, where applicable</li>
                  </ul>

                  {/* 8. CONVERSION TRACKING & SETUP */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    8. CONVERSION TRACKING &amp; SETUP
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Ads Account Setup Assistance</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Analytics Integration, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversion Tracking Setup</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead Form Tracking</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Phone Call Tracking, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Conversion Tracking</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Tag Manager Setup, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>UTM Tracking, where required</li>
                  </ul>

                  {/* 9. LANDING PAGE & CONVERSION EXPERIENCE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    9. LANDING PAGE &amp; CONVERSION EXPERIENCE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Google Ads performance depends significantly on the quality and relevance of the landing page. Campaigns can be directed to an existing website, dedicated landing page or separately developed conversion page.
                  </p>
                  <ul style={{ margin: '0 0 12px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword-to-Landing-Page Relevance</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Clear Call-to-Action</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead Form Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Mobile-Friendly Experience</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Page Speed Considerations</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversion-Focused Content Recommendations</li>
                  </ul>
                  <p style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic', margin: '0 0 20px 0' }}>
                    Landing page design/development is available separately unless specifically included in the quotation.
                  </p>

                  {/* 10. CAMPAIGN OPTIMIZATION */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    10. CAMPAIGN OPTIMIZATION
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Negative Keyword Updates</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Bid / Budget Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ad Performance Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search Terms Analysis</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Location Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Device Performance Analysis</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Audience Performance Analysis</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversion Performance Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Underperforming Campaign / Ad Management</li>
                  </ul>

                  {/* 11. REPORTING */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    11. REPORTING
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Impressions</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Clicks</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CTR</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Average CPC</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversions</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Cost Per Conversion / Lead</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversion Rate</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ad Spend</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search Terms / Keyword Performance</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign Performance Summary</li>
                  </ul>

                  {/* 12. CAMPAIGN MANAGEMENT PROCESS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    12. CAMPAIGN MANAGEMENT PROCESS
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '30%' }}>Stage</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Activity</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1. Requirement Analysis</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Understand business, services/products, target market and campaign objective</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>2. Keyword Research</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Research relevant keywords, search intent and competition</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>3. Campaign Planning</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Define campaign, ad group, targeting and budget structure</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>4. Ad Setup</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Create approved ads, assets, keywords and targeting</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>5. Tracking</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Configure approved conversion and analytics tracking</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>6. Launch</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Launch approved campaigns</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>7. Monitoring</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monitor performance and key metrics</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>8. Optimization</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Optimize keywords, ads, bids, budget and targeting</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>9. Reporting</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Provide performance summary according to the agreed reporting cycle</td></tr>
                    </tbody>
                  </table>

                  {/* 13. CAMPAIGN DURATION */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    13. CAMPAIGN DURATION
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Campaign duration will be based on the approved package, advertising strategy and business requirements.
                  </p>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', outline: 'none' }}>
                    <strong>Recommended Approach:</strong> Allow sufficient campaign time and budget for meaningful testing, optimization and performance evaluation. Results vary based on industry, competition, search demand, offer quality, landing page experience and advertising budget.
                  </div>

                  {/* 14. COMMERCIALS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    14. COMMERCIALS
                  </div>
                </>
              ) : templateType === 'multi_platform_ads' ? (
                <>
                  {/* 1. PROJECT OVERVIEW */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    1. PROJECT OVERVIEW
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    HiveRift Softwares Pvt. Ltd. proposes to plan, manage and optimize <strong>multi-platform paid advertising campaigns</strong> for <strong>{displayClientHeading || '[Client / Company Name]'}</strong>.
                  </p>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 16px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The campaign strategy will use the most relevant advertising platforms according to the client's business objectives, target audience, industry, geography and approved advertising budget.
                  </p>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', outline: 'none' }}>
                    <strong>Primary Objective:</strong> Build an integrated paid advertising strategy focused on <strong>qualified traffic, leads, enquiries, conversions, sales or brand awareness</strong>.
                  </div>

                  {/* 2. ADVERTISING PLATFORMS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    2. ADVERTISING PLATFORMS
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '30%' }}>Platform</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Advertising Scope</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Facebook + Instagram</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Meta Ads, Lead Generation, Engagement, Traffic, Conversion &amp; Remarketing</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search Ads, Display Ads, Performance Max, Remarketing &amp; Conversion Campaigns</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>LinkedIn</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>B2B Lead Generation, Sponsored Content, Website Traffic &amp; Professional Audience Targeting</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Other Platforms</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advertising campaigns on additional platforms as required by the business</td></tr>
                    </tbody>
                  </table>

                  {/* 3. MONTHLY DELIVERABLES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    3. MONTHLY DELIVERABLES
                  </div>
                  <p style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a', margin: '0 0 8px 0' }}>Social Media Content</p>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '25%' }}>Content Type</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '25%' }}>Quantity</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Posts</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>15 per month</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>High-quality images/videos with engaging captions</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Reels</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>5 per month</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Short-form video content (15–30 seconds)</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Stories</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>3–5 per week</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Behind-the-scenes, class highlights, student spotlights</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Engagement</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Daily</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Responding to comments and DMs</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Hashtag Strategy</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Optimized</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Industry-relevant hashtags for maximum reach</td></tr>
                    </tbody>
                  </table>

                  <p style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a', margin: '16px 0 8px 0' }}>Paid Advertising Management</p>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '30%' }}>Activity</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '20%' }}>Frequency</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Management and optimization of approved campaigns across selected platforms</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Audience Research</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>As Required</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Audience, market and targeting research based on campaign objectives</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign Setup</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>As Required</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaigns, ad sets/ad groups, targeting, budgets and placements</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ad Copy</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>As Required</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Platform-specific headlines, descriptions and calls-to-action</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Creative Coordination</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>As Required</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ad creative planning and coordination according to the approved scope</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Optimization</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ongoing</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Budget, audience, keyword, creative and campaign optimization</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Reporting</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Performance summary with key metrics and recommendations</td></tr>
                    </tbody>
                  </table>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#fff3cd', borderLeft: '5px solid #ffc107', padding: 14, margin: '0 0 24px 0', borderRadius: 6, fontSize: 13, color: '#66512c', lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #ffc107', outline: 'none' }}>
                    <strong>Note:</strong> The exact number of campaigns, ad sets/ad groups, creatives, keywords, audiences and platforms will depend on the approved scope and advertising budget.
                  </div>

                  {/* 4. CAMPAIGN OBJECTIVES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    4. CAMPAIGN OBJECTIVES
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead Generation</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Traffic</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversions</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Online Sales</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Brand Awareness</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Engagement</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>App Promotion, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Remarketing</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Enquiry Generation</li>
                  </ul>

                  {/* 5. AUDIENCE & TARGETING */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    5. AUDIENCE &amp; TARGETING
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Location-Based Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Age &amp; Demographic Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Interest-Based Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Behavior-Based Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword / Search Intent Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Professional / Industry Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Audiences, where available</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lookalike Audiences, where available</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Visitor Audiences</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Remarketing Audiences</li>
                  </ul>

                  {/* 6. CREATIVE & AD COPY */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    6. CREATIVE &amp; AD COPY
                  </div>
                  <ul style={{ margin: '0 0 12px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Static Image Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Carousel Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Video Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Reels / Short-Form Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Story Ads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search Ad Copy</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Sponsored Content</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Headlines &amp; Descriptions</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Call-to-Action Messaging</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Offer / Promotional Messaging</li>
                  </ul>
                  <p style={{ fontSize: 12.5, color: '#64748b', fontStyle: 'italic', margin: '0 0 20px 0' }}>
                    The exact number of creatives, videos, revisions and content deliverables will be finalized in the quotation.
                  </p>

                  {/* 7. TRACKING & CONVERSION SETUP */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    7. TRACKING &amp; CONVERSION SETUP
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Meta Pixel / Conversion Tracking, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Ads Conversion Tracking</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Analytics Integration</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Tag Manager, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>LinkedIn Insight Tag, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead Form Tracking</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Conversion Tracking</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Phone Call Tracking, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>UTM Tracking</li>
                  </ul>

                  {/* 8. CAMPAIGN OPTIMIZATION */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    8. CAMPAIGN OPTIMIZATION
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Budget Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Audience Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Creative Performance Analysis</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ad Performance Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search Terms Analysis</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Placement Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Location Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Device Performance Analysis</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversion Performance Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Underperforming Campaign Management</li>
                  </ul>

                  {/* 9. REMARKETING */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    9. REMARKETING
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Remarketing campaigns can be implemented where suitable audiences and tracking data are available.
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Visitor Remarketing</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Engaged Audience Remarketing</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Customer / Lead Remarketing</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product / Service Remarketing, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Cross-Platform Remarketing Strategy, where supported</li>
                  </ul>

                  {/* 10. REPORTING */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    10. REPORTING
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Reach</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Impressions</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Clicks</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CTR</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CPC</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Leads</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Cost Per Lead</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversions</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversion Rate</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advertising Spend</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Campaign Performance Summary</li>
                  </ul>

                  {/* 11. CAMPAIGN MANAGEMENT PROCESS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    11. CAMPAIGN MANAGEMENT PROCESS
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '30%' }}>Stage</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Activity</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>1. Requirement Analysis</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Understand business, offer, target audience and campaign objectives</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>2. Strategy</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Select suitable platforms, audiences, campaign types and conversion paths</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>3. Setup</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Configure campaigns, targeting, budgets, tracking and creatives</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>4. Launch</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Launch approved campaigns across selected platforms</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>5. Monitoring</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monitor campaign performance and key metrics</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>6. Optimization</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Optimize budgets, targeting, creatives and campaign structure</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>7. Reporting</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Provide performance summary and recommendations</td></tr>
                    </tbody>
                  </table>

                  {/* 12. CAMPAIGN DURATION */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    12. CAMPAIGN DURATION
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    Campaign duration will be based on the approved package, advertising strategy, campaign objective and business requirements.
                  </p>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', outline: 'none' }}>
                    <strong>Recommended Approach:</strong> Allow sufficient campaign time and budget for testing, optimization and performance evaluation. Results vary based on industry, competition, audience, offer quality, creative quality, landing page experience and advertising budget.
                  </div>

                  {/* 13. COMMERCIALS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    13. COMMERCIALS
                  </div>
                </>
              ) : templateType === 'seo_local_lead_gen' ? (
                <>
                  {/* 1. PROJECT OVERVIEW */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    1. PROJECT OVERVIEW
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    HiveRift Softwares Pvt. Ltd. proposes a comprehensive <strong>SEO, Local SEO &amp; Lead Generation</strong> program for <strong>{displayClientHeading || '[Client / Company Name]'}</strong> to improve organic visibility, relevant traffic, local search presence, enquiries and long-term search performance.
                  </p>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', outline: 'none' }}>
                    <strong>Primary Objective:</strong> Build sustainable organic growth through technical SEO, keyword strategy, content optimization, local search optimization, authority building and conversion-focused lead generation.
                  </div>

                  {/* 2. SEO & GROWTH STRATEGY */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    2. SEO &amp; GROWTH STRATEGY
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business &amp; Competitor Analysis</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword Research</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search Intent Analysis</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>On-Page SEO</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Technical SEO</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Content Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Internal Linking</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Off-Page SEO / Authority Building</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Local SEO</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Commercial-Intent Keyword Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversion Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Performance Monitoring</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly Reporting</li>
                  </ul>

                  {/* 3. MONTHLY DELIVERABLES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    3. MONTHLY DELIVERABLES
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '30%' }}>Activity</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '25%' }}>Frequency</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword Research</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly / As Required</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Identify relevant primary, secondary, long-tail and commercial-intent keywords.</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>On-Page Optimization</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ongoing</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Optimize titles, descriptions, headings, content, URLs and internal links.</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Technical SEO</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Review crawlability, indexing, site structure, speed and technical issues.</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Content Optimization</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Optimize existing pages and create/plan SEO content according to the approved scope.</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Local SEO</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Improve local keyword targeting, location relevance, local pages and citations.</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Off-Page SEO</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Relevant authority-building and link acquisition activities according to the approved strategy.</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead Generation Optimization</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ongoing</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Improve commercial pages, calls-to-action, enquiry opportunities and conversion paths.</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Reporting</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Performance summary, keyword movement, traffic, leads and recommendations.</td></tr>
                    </tbody>
                  </table>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#fff3cd', borderLeft: '5px solid #ffc107', padding: 14, margin: '0 0 24px 0', borderRadius: 6, fontSize: 13, color: '#66512c', lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #ffc107', outline: 'none' }}>
                    <strong>Note:</strong> Exact monthly quantities for keywords, pages, blogs, backlinks and other deliverables will be defined in the final quotation according to the selected package.
                  </div>

                  {/* 4. ON-PAGE SEO */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    4. ON-PAGE SEO
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Meta Title Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Meta Description Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>H1–H6 Heading Structure</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword Placement</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Content Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Image ALT Text</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>URL Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Internal Linking</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Schema Markup, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Service / Product Page Optimization</li>
                  </ul>

                  {/* 5. TECHNICAL SEO */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    5. TECHNICAL SEO
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Crawl &amp; Indexing Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>XML Sitemap</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Robots.txt Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Canonicalization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>404 / Redirect Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Mobile Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Page Speed Recommendations</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Core Web Vitals Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>HTTPS / Security Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search Console Monitoring</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Technical Error Identification</li>
                  </ul>

                  {/* 6. CONTENT & KEYWORD GROWTH */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    6. CONTENT &amp; KEYWORD GROWTH
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Primary &amp; Secondary Keyword Research</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Long-Tail Keyword Research</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Commercial-Intent Keywords</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Topic Clustering</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SEO Blog Planning</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Service / Product Page Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Local Search Content</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Competitor Content Gap Analysis</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Content Recommendations Based on Search Intent</li>
                  </ul>

                  {/* 7. LOCAL SEO */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    7. LOCAL SEO
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The local SEO strategy is focused on increasing visibility for location-based searches and connecting the business with customers searching for relevant services in target cities, areas and service locations.
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Location-Based Keyword Research</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>City / Area Landing Pages</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Local Search Content Strategy</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Local Citation Strategy</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Local Directory Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>NAP Consistency Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Local Competitor Analysis</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Local Ranking Monitoring</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Service Area Optimization</li>
                  </ul>

                  {/* 8. OFF-PAGE SEO */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    8. OFF-PAGE SEO
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Authority Building</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Relevant Backlink Opportunities</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business / Industry Citations, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Brand Mention Opportunities</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Competitor Backlink Analysis</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Relevant Directory / Industry Listings</li>
                  </ul>

                  {/* 9. LEAD GENERATION & CONVERSION */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    9. LEAD GENERATION &amp; CONVERSION
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The SEO strategy can be connected directly with lead-generation objectives by prioritizing commercial-intent keywords, service pages, landing pages and measurable enquiry actions.
                  </p>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Commercial-Intent Keyword Targeting</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Service / Product Page Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Landing Page Recommendations</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead Form Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Call-to-Action Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp / Call Enquiry Opportunities</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Quote / Consultation Enquiry Opportunities</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversion Tracking, where available</li>
                  </ul>

                  {/* 10. ANALYTICS & REPORTING */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    10. ANALYTICS &amp; REPORTING
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Search Console</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Analytics</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword Rankings</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Organic Clicks &amp; Impressions</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Organic Traffic</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CTR</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversions / Leads, where tracking is available</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Local Search Performance, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly Recommendations</li>
                  </ul>

                  {/* 11. GROWTH APPROACH */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    11. GROWTH APPROACH
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 20px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The growth program combines technical SEO, content, local search visibility, authority development and conversion-focused optimization. Priority areas can be adjusted based on business goals, competition, search demand and monthly performance.
                  </p>

                  {/* 12. PROJECT TIMELINE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    12. PROJECT TIMELINE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    SEO is a continuous growth activity. Initial technical and strategic work may be completed during the first month, followed by ongoing optimization, content development, local SEO and authority-building activities.
                  </p>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', outline: 'none' }}>
                    <strong>Estimated Approach:</strong> Final milestones and delivery timelines will be confirmed according to the selected package, website condition, number of pages, target locations and approved scope.
                  </div>

                  {/* 13. COMMERCIALS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    13. COMMERCIALS
                  </div>
                </>
              ) : templateType === 'seo_growth_marketing' ? (
                <>
                  {/* 1. PROJECT OVERVIEW */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    1. PROJECT OVERVIEW
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    HiveRift Softwares Pvt. Ltd. proposes a structured <strong>SEO &amp; Growth Marketing</strong> program for <strong>{displayClientHeading || '[Client / Company Name]'}</strong> to improve organic visibility, relevant traffic, enquiries and long-term search performance.
                  </p>
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.6, border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', outline: 'none' }}>
                    <strong>Primary Objective:</strong> Build sustainable organic growth through technical SEO, keyword strategy, content optimization, authority building and performance monitoring.
                  </div>

                  {/* 2. SEO STRATEGY */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    2. SEO STRATEGY
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business &amp; Competitor Analysis</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword Research</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search Intent Analysis</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>On-Page SEO</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Technical SEO</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Content Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Internal Linking</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Off-Page SEO / Authority Building</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Performance Monitoring</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly Reporting</li>
                  </ul>

                  {/* 3. MONTHLY DELIVERABLES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    3. MONTHLY DELIVERABLES
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '30%' }}>Activity</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left', width: '25%' }}>Frequency</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword Research</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly / As Required</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Identify relevant keywords and search opportunities</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>On-Page Optimization</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ongoing</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Optimize titles, descriptions, headings, content, URLs and internal links</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Technical SEO</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Review crawlability, indexing, site structure, speed and technical issues</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Content Optimization</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Optimize existing pages and create/plan content according to the approved scope</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Off-Page SEO</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Relevant authority-building and link acquisition activities according to the approved strategy</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Reporting</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Performance summary, keyword movement, traffic and recommendations</td></tr>
                    </tbody>
                  </table>

                  {/* 4. ON-PAGE SEO */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    4. ON-PAGE SEO
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Meta Title Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Meta Description Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>H1–H6 Heading Structure</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword Placement</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Content Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Image ALT Text</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>URL Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Internal Linking</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Schema Markup, where applicable</li>
                  </ul>

                  {/* 5. TECHNICAL SEO */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    5. TECHNICAL SEO
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Crawl &amp; Indexing Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>XML Sitemap</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Robots.txt Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Canonicalization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>404 / Redirect Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Mobile Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Page Speed Recommendations</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Core Web Vitals Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>HTTPS / Security Review</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Search Console Monitoring</li>
                  </ul>

                  {/* 6. CONTENT & KEYWORD GROWTH */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    6. CONTENT &amp; KEYWORD GROWTH
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Primary &amp; Secondary Keyword Research</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Long-Tail Keyword Research</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Topic Clustering</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SEO Blog Planning</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Service / Product Page Optimization</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Local Search Content, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Competitor Content Gap Analysis</li>
                  </ul>

                  {/* 7. OFF-PAGE SEO */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    7. OFF-PAGE SEO
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Authority Building</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Relevant Backlink Opportunities</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business / Industry Citations, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Brand Mention Opportunities</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Competitor Backlink Analysis</li>
                  </ul>

                  {/* 8. ANALYTICS & REPORTING */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    8. ANALYTICS &amp; REPORTING
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Search Console</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Analytics</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Keyword Rankings</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Organic Clicks &amp; Impressions</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Organic Traffic</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CTR</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversions / Leads, where tracking is available</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Monthly Recommendations</li>
                  </ul>

                  {/* 9. GROWTH APPROACH */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    9. GROWTH APPROACH
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 20px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The growth program combines SEO with business-focused content, search visibility and conversion opportunities. Priority areas can be adjusted based on business goals, competition and monthly performance.
                  </p>

                  {/* 10. TIMELINE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    10. TIMELINE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 20px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    SEO is a continuous growth activity. Initial technical and strategic work may be completed during the first month, followed by ongoing optimization and content/authority development.
                  </p>

                  {/* 11. COMMERCIALS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    11. COMMERCIALS
                  </div>
                </>
              ) : (
                /* STANDARD TEMPLATE SECTION 1 */
                <div style={{ marginBottom: 12 }}>
                  {isEditing ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <div style={{ width: 5, height: 18, background: '#198754' }} />
                      <input
                        type="text"
                        value={section1Title}
                        onChange={(e) => setSection1Title(e.target.value)}
                        placeholder="Section 1 Heading"
                        style={{
                          fontSize: 15,
                          fontWeight: 700,
                          color: '#111',
                          border: '1px dashed #cbd5e1',
                          borderRadius: 4,
                          padding: '3px 8px',
                          outline: 'none',
                          width: '100%',
                          background: '#f8fafc',
                        }}
                      />
                    </div>
                  ) : (
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 700,
                        marginTop: 24,
                        marginBottom: 10,
                        paddingLeft: 10,
                        borderLeft: '5px solid #198754',
                        color: '#111',
                      }}
                    >
                      {section1Title}
                    </div>
                  )}

                  {isEditing ? (
                    <textarea
                      rows={4}
                      value={executiveSummary}
                      onChange={(e) => setExecutiveSummary(e.target.value)}
                      placeholder="Enter executive proposal summary..."
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        fontSize: 13,
                        border: '1px solid #cbd5e1',
                        borderRadius: 6,
                        outline: 'none',
                        lineHeight: 1.6,
                        color: '#334155',
                        boxSizing: 'border-box',
                        marginBottom: 20,
                      }}
                    />
                  ) : (
                    <p style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 20px 0', textAlign: 'justify' }}>
                      {executiveSummary}
                    </p>
                  )}
                </div>
              )}

              {/* 2. SCOPE OF WORK & COMMERCIAL DELIVERABLES */}
              <div style={{ marginBottom: 12 }}>
                {isEditing ? (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                      <div style={{ width: 5, height: 18, background: '#198754' }} />
                      <input
                        type="text"
                        value={section2Title}
                        onChange={(e) => setSection2Title(e.target.value)}
                        placeholder="Section 2 Heading"
                        style={{
                          fontSize: 15,
                          fontWeight: 700,
                          color: '#111',
                          border: '1px dashed #cbd5e1',
                          borderRadius: 4,
                          padding: '3px 8px',
                          outline: 'none',
                          width: '70%',
                          background: '#f8fafc',
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddService}
                      style={{
                        background: '#198754',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: 4,
                        padding: '4px 10px',
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Plus size={13} /> Add Deliverable Row
                    </button>
                  </div>
                ) : (
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      marginTop: 24,
                      marginBottom: 10,
                      paddingLeft: 10,
                      borderLeft: '5px solid #198754',
                      color: '#111',
                    }}
                  >
                    {section2Title}
                  </div>
                )}
              </div>

              {/* Deliverables Table */}
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  marginBottom: 20,
                  fontSize: 13.5,
                  border: '1px solid #198754',
                }}
              >
                <thead>
                  <tr style={{ background: '#e9f7ef' }}>
                    <th style={{ width: '40px', border: '1px solid #198754', padding: '10px 8px', textAlign: 'center' }}>#</th>
                    <th style={{ border: '1px solid #198754', padding: '10px 12px', textAlign: 'left' }}>Deliverable Description & Scope</th>
                    <th style={{ width: '70px', border: '1px solid #198754', padding: '10px 8px', textAlign: 'center' }}>Qty</th>
                    <th style={{ width: '120px', border: '1px solid #198754', padding: '10px 10px', textAlign: 'right' }}>Unit Rate (₹)</th>
                    <th style={{ width: '120px', border: '1px solid #198754', padding: '10px 10px', textAlign: 'right' }}>Amount (₹)</th>
                    {isEditing && <th style={{ width: '36px', border: '1px solid #198754', padding: '10px 4px', textAlign: 'center' }}></th>}
                  </tr>
                </thead>
                <tbody>
                  {services.map((item, idx) => (
                    <tr key={idx}>
                      <td style={{ border: '1px solid #198754', padding: '8px', textAlign: 'center', fontWeight: 700 }}>
                        {idx + 1}
                      </td>
                      <td style={{ border: '1px solid #198754', padding: '8px 10px' }}>
                        {isEditing ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) => handleServiceChange(idx, 'name', e.target.value)}
                              placeholder="Deliverable Name / Title"
                              style={{
                                width: '100%',
                                padding: '4px 8px',
                                fontSize: 13,
                                fontWeight: 700,
                                border: '1px solid #cbd5e1',
                                borderRadius: 4,
                                outline: 'none',
                                boxSizing: 'border-box',
                              }}
                            />
                            <textarea
                              rows={2}
                              value={item.description}
                              onChange={(e) => handleServiceChange(idx, 'description', e.target.value)}
                              placeholder="Scope specifications, tech stack, deliverables..."
                              style={{
                                width: '100%',
                                padding: '4px 8px',
                                fontSize: 12,
                                border: '1px solid #cbd5e1',
                                borderRadius: 4,
                                outline: 'none',
                                color: '#475569',
                                resize: 'vertical',
                                boxSizing: 'border-box',
                              }}
                            />
                          </div>
                        ) : (
                          <div>
                            <strong>{item.name}</strong>
                            {item.description && (
                              <div style={{ fontSize: 12, color: '#555', marginTop: 2, whiteSpace: 'pre-line' }}>
                                {item.description}
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                      <td style={{ border: '1px solid #198754', padding: '8px', textAlign: 'center' }}>
                        {isEditing ? (
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleServiceChange(idx, 'quantity', e.target.value)}
                            style={{
                              width: '50px',
                              padding: '4px 6px',
                              fontSize: 12.5,
                              textAlign: 'center',
                              border: '1px solid #cbd5e1',
                              borderRadius: 4,
                              outline: 'none',
                            }}
                          />
                        ) : (
                          item.quantity
                        )}
                      </td>
                      <td style={{ border: '1px solid #198754', padding: '8px 10px', textAlign: 'right' }}>
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            value={item.rate}
                            onChange={(e) => handleServiceChange(idx, 'rate', e.target.value)}
                            style={{
                              width: '95px',
                              padding: '4px 6px',
                              fontSize: 12.5,
                              textAlign: 'right',
                              border: '1px solid #cbd5e1',
                              borderRadius: 4,
                              outline: 'none',
                            }}
                          />
                        ) : (
                          `₹${Number(item.rate || 0).toLocaleString()}`
                        )}
                      </td>
                      <td style={{ border: '1px solid #198754', padding: '8px 10px', textAlign: 'right', fontWeight: 700, color: '#198754' }}>
                        ₹{Number(item.amount || (item.quantity * item.rate) || 0).toLocaleString()}
                      </td>
                      {isEditing && (
                        <td style={{ border: '1px solid #198754', padding: '4px', textAlign: 'center' }}>
                          <button
                            type="button"
                            onClick={() => handleRemoveService(idx)}
                            disabled={services.length === 1}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: services.length === 1 ? '#cbd5e1' : '#ef4444',
                              cursor: services.length === 1 ? 'not-allowed' : 'pointer',
                              padding: 2,
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}

                  {/* Subtotal Base Fee */}
                  <tr style={{ background: '#f8fafc', fontWeight: 600 }}>
                    <td colSpan={isEditing ? 5 : 4} style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'right' }}>
                      Subtotal Base Fee:
                    </td>
                    <td style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'right', fontWeight: 700 }}>
                      ₹{subtotal.toLocaleString()}
                    </td>
                  </tr>

                  {/* Discount */}
                  {(isEditing || discountVal > 0) && (
                    <tr style={{ background: '#ECFDF5', color: '#047857' }}>
                      <td colSpan={isEditing ? 5 : 4} style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'right', fontWeight: 600 }}>
                        {isEditing ? (
                          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8 }}>
                            <span>Special Promotional Discount (₹):</span>
                            <input
                              type="number"
                              min="0"
                              value={discount}
                              onChange={(e) => setDiscount(e.target.value)}
                              style={{ width: 80, padding: '3px 6px', fontSize: 12, border: '1px solid #a7f3d0', borderRadius: 4 }}
                            />
                          </div>
                        ) : (
                          'Special Promotional Discount:'
                        )}
                      </td>
                      <td style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'right', fontWeight: 700 }}>
                        -₹{discountVal.toLocaleString()}
                      </td>
                    </tr>
                  )}

                  {/* GST Tax */}
                  <tr>
                    <td colSpan={isEditing ? 5 : 4} style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'right', fontWeight: 600 }}>
                      {isEditing ? (
                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8 }}>
                          <span>GST Tax (%):</span>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={taxPercent}
                            onChange={(e) => setTaxPercent(e.target.value)}
                            style={{ width: 55, padding: '3px 6px', fontSize: 12, border: '1px solid #cbd5e1', borderRadius: 4 }}
                          />
                        </div>
                      ) : (
                        `GST Tax (${taxPercent}%):`
                      )}
                    </td>
                    <td style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'right', fontWeight: 700 }}>
                      +₹{taxAmount.toLocaleString()}
                    </td>
                  </tr>

                  {/* Total Project Investment */}
                  <tr style={{ background: '#d1e7dd', fontWeight: 800 }}>
                    <td colSpan={isEditing ? 5 : 4} style={{ border: '1px solid #198754', padding: '12px 14px', textAlign: 'right', fontSize: 15, color: '#0f5132' }}>
                      {templateType === 'social_media' ? 'Total Monthly Investment (incl. GST):' : 'Total Project Investment (incl. GST):'}
                    </td>
                    <td style={{ border: '1px solid #198754', padding: '12px 14px', textAlign: 'right', fontSize: 17, color: '#0f5132', fontWeight: 900 }}>
                      ₹{totalAmount.toLocaleString()}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Commercial Terms & Notes Box */}
              <div style={{ background: '#fff3cd', borderLeft: '5px solid #ffc107', padding: '14px 18px', borderRadius: 6, color: '#66512c', fontSize: 13, marginBottom: 24, lineHeight: 1.6 }}>
                <strong>Commercial Terms & Milestones:</strong><br />
                {isEditing ? (
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Milestone schedule, advance terms, warranty clauses..."
                    style={{
                      width: '100%',
                      marginTop: 6,
                      padding: '8px 10px',
                      fontSize: 12.5,
                      border: '1px solid #fde047',
                      borderRadius: 4,
                      outline: 'none',
                      background: '#fffbeb',
                      color: '#78350f',
                      boxSizing: 'border-box',
                    }}
                  />
                ) : (
                  <div style={{ whiteSpace: 'pre-line', marginTop: 4 }}>
                    {notes}
                  </div>
                )}
              </div>

              {/* 3. OFFICIAL BANK DETAILS */}
              <div style={{ marginBottom: 12 }}>
                {isEditing ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <div style={{ width: 5, height: 18, background: '#198754' }} />
                    <input
                      type="text"
                      value={section3Title}
                      onChange={(e) => setSection3Title(e.target.value)}
                      placeholder="Section 3 Heading"
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: '#111',
                        border: '1px dashed #cbd5e1',
                        borderRadius: 4,
                        padding: '3px 8px',
                        outline: 'none',
                        width: '100%',
                        background: '#f8fafc',
                      }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      marginTop: 24,
                      marginBottom: 10,
                      paddingLeft: 10,
                      borderLeft: '5px solid #198754',
                      color: '#111',
                    }}
                  >
                    {section3Title}
                  </div>
                )}
              </div>

              <div
                style={{
                  background: '#0f172a',
                  color: '#ffffff',
                  borderRadius: 8,
                  padding: 20,
                  marginBottom: 24,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                }}
              >
                <h3 style={{ margin: '0 0 12px 0', color: '#38bdf8', fontSize: 15, borderBottom: '1px solid #334155', paddingBottom: 8 }}>
                  HiveRift Softwares Pvt Ltd – Bank Details
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, fontSize: 13.5, color: '#f8fafc' }}>
                  <div>
                    <div style={{ color: '#94a3b8', fontSize: 11, textTransform: 'uppercase' }}>Account Holder Name</div>
                    <div style={{ fontWeight: 700, marginTop: 2 }}>HiveRift Software's Pvt Ltd</div>
                  </div>
                  <div>
                    <div style={{ color: '#94a3b8', fontSize: 11, textTransform: 'uppercase' }}>Bank Name</div>
                    <div style={{ fontWeight: 700, marginTop: 2 }}>ICICI Bank</div>
                  </div>
                  <div>
                    <div style={{ color: '#94a3b8', fontSize: 11, textTransform: 'uppercase' }}>Account Number</div>
                    <div style={{ fontWeight: 800, marginTop: 2, letterSpacing: 1, color: '#f8fafc', fontSize: 15 }}>755605000722</div>
                  </div>
                  <div>
                    <div style={{ color: '#94a3b8', fontSize: 11, textTransform: 'uppercase' }}>IFSC Code</div>
                    <div style={{ fontWeight: 800, marginTop: 2, letterSpacing: 0.5, color: '#f8fafc', fontSize: 15 }}>ICIC0007556</div>
                  </div>
                  <div style={{ gridColumn: 'span 2', borderTop: '1px solid #334155', paddingTop: 10 }}>
                    <div style={{ color: '#94a3b8', fontSize: 11, textTransform: 'uppercase' }}>Corporate UPI ID</div>
                    <div style={{ fontWeight: 700, color: '#38bdf8', marginTop: 2, fontSize: 15 }}>MSHIVERIFTSOFTWARESPVTLTD.eazypay@icici</div>
                  </div>
                </div>
              </div>

              {/* 4. TERMS & CONDITIONS */}
              <div style={{ marginBottom: 12 }}>
                {isEditing ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <div style={{ width: 5, height: 18, background: '#198754' }} />
                    <input
                      type="text"
                      value={section4Title}
                      onChange={(e) => setSection4Title(e.target.value)}
                      placeholder="Section 4 Heading"
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: '#111',
                        border: '1px dashed #cbd5e1',
                        borderRadius: 4,
                        padding: '3px 8px',
                        outline: 'none',
                        width: '100%',
                        background: '#f8fafc',
                      }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      marginTop: 24,
                      marginBottom: 10,
                      paddingLeft: 10,
                      borderLeft: '5px solid #198754',
                      color: '#111',
                    }}
                  >
                    {section4Title}
                  </div>
                )}

                {isEditing ? (
                  <textarea
                    rows={5}
                    value={termsAndConditions}
                    onChange={(e) => setTermsAndConditions(e.target.value)}
                    placeholder="Enter terms and conditions (one per line)..."
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      fontSize: 12.5,
                      border: '1px solid #cbd5e1',
                      borderRadius: 6,
                      outline: 'none',
                      lineHeight: 1.6,
                      color: '#334155',
                      boxSizing: 'border-box',
                      marginBottom: 20,
                    }}
                  />
                ) : (
                  <div style={{ paddingLeft: 10, fontSize: 13, color: '#334155', lineHeight: 1.8, marginBottom: 28, whiteSpace: 'pre-line' }}>
                    {termsAndConditions}
                  </div>
                )}
              </div>

              {/* 5. ACCEPTANCE & AUTHORIZATION SIGNATURES */}
              <div style={{ marginBottom: 12 }}>
                {isEditing ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <div style={{ width: 5, height: 18, background: '#198754' }} />
                    <input
                      type="text"
                      value={section5Title}
                      onChange={(e) => setSection5Title(e.target.value)}
                      placeholder="Section 5 Heading"
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: '#111',
                        border: '1px dashed #cbd5e1',
                        borderRadius: 4,
                        padding: '3px 8px',
                        outline: 'none',
                        width: '100%',
                        background: '#f8fafc',
                      }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      marginTop: 24,
                      marginBottom: 16,
                      paddingLeft: 10,
                      borderLeft: '5px solid #198754',
                      color: '#111',
                    }}
                  >
                    {section5Title}
                  </div>
                )}
              </div>
              {/* CUSTOM WEB APP EXTRA SECTIONS 16 to 19 */}
              {templateType === 'custom_web_app' && (
                <>
                  {/* 16. OPTIONAL SERVICES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    16. OPTIONAL SERVICES
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Service</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Pricing</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Module</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional User Role</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advanced Reporting Dashboard</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CRM Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>ERP Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Payment Gateway Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp API</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SMS Gateway</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>AI Chatbot / AI Features</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advanced Automation</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Mobile Application</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Cloud Infrastructure / DevOps</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Annual Maintenance Contract</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                    </tbody>
                  </table>

                  {/* 17. NOT INCLUDED */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    17. NOT INCLUDED
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Domain Registration/Renewal</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Third-Party Software / API Subscription Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Payment Gateway Transaction Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SMS / WhatsApp Usage Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Cloud / Server Usage Charges beyond the approved package</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>External Software Licensing Costs</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Mobile Application Development, unless included</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Major Features Added After Scope Approval</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ongoing Maintenance, unless specifically quoted</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Features outside the approved technical scope</li>
                  </ul>

                  {/* 18. IMPORTANT NOTE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    18. IMPORTANT NOTE
                  </div>
                  <div style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.7 }}>
                    This proposal is designed for businesses requiring a <strong>custom web application</strong> rather than a standard informational website.
                    <br /><br />
                    The final modules, user roles, workflows, integrations, automation, technology, timeline and pricing will be confirmed after requirement analysis and finalized in the project quotation / scope document.
                  </div>

                  {/* 19. ACCEPTANCE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    19. ACCEPTANCE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The project will be considered confirmed upon:
                  </p>
                  <ol style={{ margin: '0 0 24px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Approval of the proposal and technical scope</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Confirmation through Email, WhatsApp or other official communication</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Receipt of the 100% advance payment</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Submission of required business information, content and access credentials, where applicable</li>
                  </ol>
                </>
              )}

              {/* E-COMMERCE EXTRA SECTIONS 16 to 19 */}
              {templateType === 'ecommerce_website' && (
                <>
                  {/* 16. OPTIONAL SERVICES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    16. OPTIONAL SERVICES
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Service</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Pricing</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Pages</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Bulk Product Upload</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advanced Product Filters</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advanced Inventory Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Courier / Shipping API</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CRM Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>ERP Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp API</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>AI Chatbot</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advanced Analytics</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SEO Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Ads</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Facebook / Instagram Ads</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>LinkedIn Ads</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Photography</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product Content Writing</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                    </tbody>
                  </table>

                  {/* 17. NOT INCLUDED */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    17. NOT INCLUDED
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Domain Registration/Renewal</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Paid Stock Images</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Professional Product Photography</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Video Production</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Payment Gateway Transaction Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Courier / Shipping Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Paid Third-Party Plugins/APIs</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp API Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SMS Gateway Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advanced ERP / CRM Integration</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ongoing SEO</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advertising Budget</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Features outside the approved scope</li>
                  </ul>

                  {/* 18. IMPORTANT NOTE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    18. IMPORTANT NOTE
                  </div>
                  <div style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.7 }}>
                    This proposal is designed for businesses that require a complete <strong>online shopping platform</strong>.
                    The final scope will be customized according to the client's product catalogue, payment requirements, shipping model, integrations and business processes.
                    <br /><br />
                    Product quantity, catalogue upload, advanced integrations, custom modules and third-party services will be finalized in the final quotation.
                  </div>

                  {/* 19. ACCEPTANCE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    19. ACCEPTANCE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The project will be considered confirmed upon:
                  </p>
                  <ol style={{ margin: '0 0 24px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Approval of the proposal and project scope</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Confirmation through Email, WhatsApp or other official communication</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Receipt of the applicable advance payment</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Submission of required content, product information and branding materials</li>
                  </ol>
                </>
              )}

              {/* IT & SOFTWARE DEV EXTRA SECTIONS 17 to 20 */}
              {templateType === 'it_software_dev' && (
                <>
                  {/* 17. OPTIONAL SERVICES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    17. OPTIONAL SERVICES
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Service</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Pricing</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Module</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional User Role</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advanced Dashboard / Reporting</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CRM Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>ERP Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Payment Gateway</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp API</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SMS Gateway</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>AI Features / AI Chatbot</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advanced Automation</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Mobile Application</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Cloud Infrastructure / DevOps</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Annual Maintenance Contract</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                    </tbody>
                  </table>

                  {/* 18. NOT INCLUDED */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    18. NOT INCLUDED
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Domain Registration/Renewal</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Third-Party Software / API Subscription Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Payment Gateway Transaction Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SMS / WhatsApp Usage Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Cloud / Server Usage Charges beyond the approved package</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>External Software Licensing Costs</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Mobile Application Development, unless included</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Major Features Added After Scope Approval</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ongoing Maintenance, unless specifically quoted</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Features outside the approved technical scope</li>
                  </ul>

                  {/* 19. IMPORTANT NOTE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    19. IMPORTANT NOTE
                  </div>
                  <div style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.7 }}>
                    This proposal is designed as a universal <strong>IT &amp; Software Development solution</strong> for businesses requiring custom technology, software or application development.
                    <br /><br />
                    The final modules, technology, integrations, user roles, timeline and pricing will be confirmed after requirement analysis and finalized in the project quotation / scope document.
                  </div>

                  {/* 20. ACCEPTANCE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    20. ACCEPTANCE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The project will be considered confirmed upon:
                  </p>
                  <ol style={{ margin: '0 0 24px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Approval of the proposal and technical scope</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Confirmation through Email, WhatsApp or other official communication</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Receipt of the 100% advance payment</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Submission of required business information, content and access credentials, where applicable</li>
                  </ol>
                </>
              )}

              {/* LANDING PAGE EXTRA SECTIONS 13 to 16 */}
              {templateType === 'landing_page' && (
                <>
                  {/* 13. OPTIONAL SERVICES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    13. OPTIONAL SERVICES
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Service</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Pricing</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Landing Page</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Sections</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advanced Lead Form</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CRM Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp API</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>AI Chatbot</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Ads Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Facebook / Instagram Ads Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>LinkedIn Ads Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SEO Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Copywriting</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Professional Photography / Video</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                    </tbody>
                  </table>

                  {/* 14. NOT INCLUDED */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    14. NOT INCLUDED
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Domain Registration/Renewal</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Paid Stock Images</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Professional Photography</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Video Production</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Paid Third-Party Plugins/APIs</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp API Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CRM / Automation Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advertising Budget</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ongoing SEO</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advertising Management, unless quoted separately</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Features outside the approved scope</li>
                  </ul>

                  {/* 15. IMPORTANT NOTE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    15. IMPORTANT NOTE
                  </div>
                  <div style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.7 }}>
                    This proposal is designed for a focused <strong>Landing Page</strong> used for business promotion, lead generation, service/product campaigns, special offers, events or paid advertising.
                    <br /><br />
                    The final content, sections, integrations, campaign objective, timeline and pricing will be confirmed in the final quotation.
                  </div>

                  {/* 16. ACCEPTANCE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    16. ACCEPTANCE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The project will be considered confirmed upon:
                  </p>
                  <ol style={{ margin: '0 0 24px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Approval of the proposal and project scope</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Confirmation through Email, WhatsApp or other official communication</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Receipt of the 100% advance payment</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Submission of required content, images and campaign information</li>
                  </ol>
                </>
              )}

              {/* PORTFOLIO WEBSITE EXTRA SECTIONS 13 to 16 */}
              {templateType === 'portfolio_website' && (
                <>
                  {/* 13. OPTIONAL SERVICES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    13. OPTIONAL SERVICES
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Service</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Pricing</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Pages</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Products / Services</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>AI Chatbot</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp API</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CRM Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Payment Gateway</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>E-Commerce Functionality</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Appointment Booking</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advanced Admin Panel</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SEO Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google / Facebook / LinkedIn Ads</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Logo Design</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Company Profile</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Photography / Video Production</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                    </tbody>
                  </table>

                  {/* 14. NOT INCLUDED */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    14. NOT INCLUDED
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Domain Registration/Renewal</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Paid Stock Images</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Professional Photography</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Video Production</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Paid Third-Party Plugins/APIs</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp API Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>E-Commerce Functionality</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Payment Gateway Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advanced CRM/Automation</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Ongoing SEO</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advertising Budget</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Features outside the approved scope</li>
                  </ul>

                  {/* 15. IMPORTANT NOTE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    15. IMPORTANT NOTE
                  </div>
                  <div style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.7 }}>
                    This proposal is a <strong>universal showcase website solution</strong> and can be customized for <strong>Service-Based Business + Product-Based Business + Portfolio/Project-Based Business.</strong>
                    <br /><br />
                    The final scope, number of pages, products, services, portfolio items, integrations, timeline and pricing will be confirmed in the final quotation.
                  </div>

                  {/* 16. ACCEPTANCE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    16. ACCEPTANCE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The project will be considered confirmed upon:
                  </p>
                  <ol style={{ margin: '0 0 24px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Approval of the proposal/scope</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Confirmation through Email, WhatsApp or other official communication</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Receipt of the applicable advance payment</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Submission of required content and materials</li>
                  </ol>
                </>
              )}

              {/* FACEBOOK & INSTAGRAM ADS EXTRA SECTIONS 14 to 18 */}
              {templateType === 'facebook_instagram_ads' && (
                <>
                  {/* 14. OPTIONAL SERVICES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    14. OPTIONAL SERVICES
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Service</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Pricing</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Ad Creatives</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Video / Reel Production</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Landing Page Development</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Development</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp API Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CRM Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead Management / CRM</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Ads Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>LinkedIn Ads Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SEO Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Social Media Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Professional Photography</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                    </tbody>
                  </table>

                  {/* 15. NOT INCLUDED */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    15. NOT INCLUDED
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Facebook / Instagram Advertising Spend</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Third-Party Platform Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Professional Photography</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Professional Video Production, unless included</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Landing Page Development, unless included</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CRM / Automation Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp API Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Influencer / Creator Fees</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Development</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Guaranteed Leads, Sales or Revenue</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Services outside the approved scope</li>
                  </ul>

                  {/* 16. IMPORTANT NOTE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    16. IMPORTANT NOTE
                  </div>
                  <div style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.7 }}>
                    This proposal covers <strong>Facebook &amp; Instagram paid advertising management</strong>. Advertising results are influenced by market conditions, competition, offer quality, creative, audience, website/landing page experience, campaign budget and platform algorithms.
                    <br /><br />
                    HiveRift will focus on campaign strategy, setup, monitoring and optimization according to the approved scope. No fixed number of leads, sales, revenue or return on ad spend is guaranteed unless specifically agreed in writing.
                  </div>

                  {/* 17. CLIENT REQUIREMENTS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    17. CLIENT REQUIREMENTS
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Access to Meta Business / Ads Manager, where required</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Facebook Page &amp; Instagram Account Access</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business Information</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product / Service Information</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Offer / Pricing Details</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Target Location &amp; Audience Information</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Brand Logo &amp; Approved Brand Assets</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website / Landing Page Access, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Required approvals and campaign feedback</li>
                  </ul>

                  {/* 18. ACCEPTANCE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    18. ACCEPTANCE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The campaign will be considered confirmed upon:
                  </p>
                  <ol style={{ margin: '0 0 24px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Approval of the proposal and campaign scope</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Confirmation through Email, WhatsApp or other official communication</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Receipt of the 100% management fee advance</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Availability of required account access, business information and creative assets</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Availability of the approved advertising budget in the client's Meta advertising account</li>
                  </ol>
                </>
              )}

              {/* GOOGLE ADS EXTRA SECTIONS 15 to 19 */}
              {templateType === 'google_ads' && (
                <>
                  {/* 15. OPTIONAL SERVICES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    15. OPTIONAL SERVICES
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Service</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Pricing</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Campaigns</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Landing Page</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Landing Page Development</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Analytics Setup</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Tag Manager Setup</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Conversion Tracking</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Remarketing Setup</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Display Advertising</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>YouTube Advertising</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Facebook / Instagram Ads Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>LinkedIn Ads Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SEO Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CRM Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                    </tbody>
                  </table>

                  {/* 16. NOT INCLUDED */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    16. NOT INCLUDED
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Ads Advertising Spend</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Third-Party Platform Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Landing Page Development, unless included</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Professional Photography / Video Production</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CRM / Automation Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Third-Party Tracking Tools</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Development</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Guaranteed Leads, Sales or Revenue</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Guaranteed Search Position</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Services outside the approved scope</li>
                  </ul>

                  {/* 17. IMPORTANT NOTE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    17. IMPORTANT NOTE
                  </div>
                  <div style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.7 }}>
                    This proposal covers <strong>Google Ads paid advertising management</strong>. Advertising results are influenced by search demand, competition, keyword costs, offer quality, ad relevance, landing page experience, conversion tracking and advertising budget.
                    <br /><br />
                    HiveRift will focus on campaign strategy, setup, monitoring and optimization according to the approved scope. No fixed number of leads, sales, revenue, ranking position or return on ad spend is guaranteed unless specifically agreed in writing.
                  </div>

                  {/* 18. CLIENT REQUIREMENTS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    18. CLIENT REQUIREMENTS
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Access to Google Ads Account, where required</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Analytics / Tag Manager Access, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business Information</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product / Service Information</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Offer / Pricing Details</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Target Location &amp; Audience Information</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website / Landing Page Access, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Required approvals and campaign feedback</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Approved advertising budget in the client's Google Ads account</li>
                  </ul>

                  {/* 19. ACCEPTANCE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    19. ACCEPTANCE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The campaign will be considered confirmed upon:
                  </p>
                  <ol style={{ margin: '0 0 24px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Approval of the proposal and campaign scope</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Confirmation through Email, WhatsApp or other official communication</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Receipt of the 100% management fee advance</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Availability of required account access, business information and campaign assets</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Availability of the approved advertising budget in the client's Google Ads account</li>
                  </ol>
                </>
              )}

              {/* MULTI-PLATFORM ADVERTISING EXTRA SECTIONS 14 to 18 */}
              {templateType === 'multi_platform_ads' && (
                <>
                  {/* 14. OPTIONAL SERVICES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    14. OPTIONAL SERVICES
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Service</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Pricing</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Ad Creatives</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Video / Reel Production</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Landing Page Development</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Development</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CRM Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp API</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Lead Management System</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Ads Management Only</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Facebook / Instagram Ads Management Only</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>LinkedIn Ads Management Only</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SEO Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Social Media Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                    </tbody>
                  </table>

                  {/* 15. NOT INCLUDED */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    15. NOT INCLUDED
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Advertising Spend / Media Budget</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Third-Party Platform Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Professional Photography</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Professional Video Production, unless included</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Landing Page Development, unless included</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CRM / Automation Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp API Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Influencer / Creator Fees</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Development, unless included</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Guaranteed Leads, Sales or Revenue</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Services outside the approved scope</li>
                  </ul>

                  {/* 16. IMPORTANT NOTE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    16. IMPORTANT NOTE
                  </div>
                  <div style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.7 }}>
                    This proposal covers <strong>multi-platform paid advertising management</strong>. The final platforms, campaign types, number of campaigns, creative requirements, advertising budget and management fee will be finalized according to the approved quotation.
                    <br /><br />
                    Advertising performance is influenced by market conditions, competition, audience, offer quality, creative quality, landing page experience, platform algorithms and advertising budget. No fixed number of leads, sales, revenue or return on ad spend is guaranteed unless specifically agreed in writing.
                  </div>

                  {/* 17. CLIENT REQUIREMENTS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    17. CLIENT REQUIREMENTS
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Required advertising account access</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Facebook Page &amp; Instagram Account Access, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Ads Account Access, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>LinkedIn Campaign Manager Access, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business Information</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Product / Service Information</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Offer / Pricing Details</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Target Location &amp; Audience Information</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website / Landing Page Access, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Brand Logo &amp; Approved Brand Assets</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Required approvals and campaign feedback</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Approved advertising budget on selected platforms</li>
                  </ul>

                  {/* 18. ACCEPTANCE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    18. ACCEPTANCE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The campaign will be considered confirmed upon:
                  </p>
                  <ol style={{ margin: '0 0 24px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Approval of the proposal and campaign scope</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Confirmation through Email, WhatsApp or other official communication</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Receipt of the 100% management fee advance</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Availability of required account access and campaign assets</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Availability of the approved advertising budget on selected platforms</li>
                  </ol>
                </>
              )}

              {/* SEO GROWTH EXTRA SECTIONS 14 to 18 */}
              {templateType === 'seo_local_lead_gen' && (
                <>
                  {/* 14. OPTIONAL SERVICES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    14. OPTIONAL SERVICES
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Service</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Pricing</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional SEO Pages</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SEO Blog Writing</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional Location Pages</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Landing Page Development</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Development</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Ads Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Facebook / Instagram Ads</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>LinkedIn Ads</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Social Media Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>CRM Integration</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>WhatsApp API / Automation</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                    </tbody>
                  </table>

                  {/* 15. NOT INCLUDED */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    15. NOT INCLUDED
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Paid Advertising Budget</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Paid Third-Party Tools / Software</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Major Website Development</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Professional Photography / Video</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Paid API / Automation Charges</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Guaranteed Rankings, Leads or Revenue</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Major website redesign unless specifically quoted</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Services outside the approved scope</li>
                  </ul>

                  {/* 16. IMPORTANT NOTE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    16. IMPORTANT NOTE
                  </div>
                  <div style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.7 }}>
                    SEO performance depends on competition, website quality, content, authority, search demand, technical factors and search-engine algorithms. <strong>No fixed ranking, traffic, lead or revenue guarantee is provided.</strong>
                    <br /><br />
                    Final deliverables, keywords, target locations, content quantities, pages, timelines and pricing will be confirmed in the approved quotation.
                  </div>

                  {/* 17. CLIENT REQUIREMENTS */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    17. CLIENT REQUIREMENTS
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website / CMS Access, where required</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Search Console Access</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Analytics Access, where applicable</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Business Information</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Products / Services Information</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Target Locations</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Competitor Information, where available</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Brand Assets and Approved Content</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Required approvals and feedback</li>
                  </ul>

                  {/* 18. ACCEPTANCE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    18. ACCEPTANCE
                  </div>
                  <p contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 13.5, lineHeight: 1.7, color: '#334155', margin: '0 0 12px 0', border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '4px 8px' : '0', borderRadius: isEditing ? 4 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>
                    The SEO project will be considered confirmed upon:
                  </p>
                  <ol style={{ margin: '0 0 24px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Approval of the proposal and scope</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Confirmation through Email, WhatsApp or other official communication</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Receipt of the 100% advance payment</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Availability of required website, analytics and business access</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Submission of required business information and content</li>
                  </ol>
                </>
              )}

              {/* SEO GROWTH & CONTENT MARKETING EXTRA SECTIONS 12 to 15 */}
              {templateType === 'seo_growth_marketing' && (
                <>
                  {/* 12. OPTIONAL SERVICES */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    12. OPTIONAL SERVICES
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 13, border: '1px solid #198754' }}>
                    <thead>
                      <tr style={{ background: '#e9f7ef' }}>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Service</th>
                        <th style={{ border: '1px solid #198754', padding: '8px 12px', textAlign: 'left' }}>Pricing</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Additional SEO Pages</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>SEO Blog Writing</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Landing Page Development</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Website Development</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Google Ads Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Facebook / Instagram Ads</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>LinkedIn Ads</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                      <tr><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Social Media Management</td><td contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : '1px solid #198754', padding: '8px 12px', fontWeight: 600, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Custom Quote</td></tr>
                    </tbody>
                  </table>

                  {/* 13. NOT INCLUDED */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    13. NOT INCLUDED
                  </div>
                  <ul style={{ margin: '0 0 20px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Paid Advertising Budget</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Paid Third-Party Tools / Software</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Major Website Development</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Professional Photography / Video</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Guaranteed Rankings, Leads or Revenue</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Services outside the approved scope</li>
                  </ul>

                  {/* 14. IMPORTANT NOTE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    14. IMPORTANT NOTE
                  </div>
                  <div style={{ background: '#e9f7ef', borderLeft: '5px solid #198754', padding: 16, margin: '15px 0 24px 0', borderRadius: 6, fontSize: 13.5, lineHeight: 1.7 }}>
                    SEO performance depends on competition, website quality, content, authority, search demand, technical factors and search-engine algorithms. <strong>No fixed ranking, traffic, lead or revenue guarantee is provided.</strong> Final deliverables, keywords, pages and timelines will be confirmed in the approved quotation.
                  </div>

                  {/* 15. ACCEPTANCE */}
                  <div contentEditable={isEditing} suppressContentEditableWarning={true} style={{ fontSize: 16, fontWeight: 700, marginTop: 24, marginBottom: 10, paddingLeft: 10, borderLeft: '5px solid #198754', color: '#111', border: isEditing ? '1px dashed #198754' : 'none', borderLeft: '5px solid #198754', borderRadius: isEditing ? 4 : 0, outline: 'none', padding: isEditing ? '4px 8px' : '0 0 0 10px' }}>
                    15. ACCEPTANCE
                  </div>
                  <ol style={{ margin: '0 0 24px 0', paddingLeft: 20, fontSize: 13.5, color: '#334155', lineHeight: 1.7 }}>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Approval of the proposal and scope</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Confirmation through Email, WhatsApp or other official communication</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Receipt of the 100% advance payment</li>
                    <li contentEditable={isEditing} suppressContentEditableWarning={true} style={{ border: isEditing ? '1px dashed #198754' : 'none', padding: isEditing ? '2px 6px' : '0', borderRadius: isEditing ? 4 : 0, marginBottom: isEditing ? 3 : 0, outline: 'none', background: isEditing ? '#f8fafc' : 'transparent' }}>Availability of required website, analytics and business access</li>
                  </ol>
                </>
              )}

              <div className="responsive-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 30, borderTop: '2px dashed #cbd5e1', paddingTop: 24, marginTop: 16 }}>
                <div style={{ background: '#fafafa', border: '1px solid #e2e8f0', padding: 18, borderRadius: 8 }}>
                  <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: 35, fontSize: 13.5 }}>
                    For {displayClientHeading}
                  </div>
                  <div style={{ borderBottom: '1px solid #94a3b8', marginBottom: 8 }} />
                  <div style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.6 }}>
                    <strong>Client Authorized Signature & Stamp</strong><br />
                    <strong>Name:</strong> {autoTargetName}<br />
                    <strong>Date:</strong> ________________________
                  </div>
                </div>

                <div style={{ background: '#fafafa', border: '1px solid #e2e8f0', padding: 18, borderRadius: 8 }}>
                  <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: 35, fontSize: 13.5 }}>
                    For HiveRift Softwares Pvt. Ltd.
                  </div>
                  <div style={{ borderBottom: '1px solid #94a3b8', marginBottom: 8 }} />
                  <div style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.6 }}>
                    <strong>Authorized Signatory</strong><br />
                    <strong>Contact:</strong> +91 88149 30229<br />
                    <strong>Email:</strong> info@hiverift.com • <strong>Web:</strong> www.hiverift.com
                  </div>
                </div>
              </div>

              {/* Footer Quote (Editable) */}
              {isEditing ? (
                <div style={{ marginTop: 24 }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: 3 }}>
                    Footer Quote:
                  </label>
                  <input
                    type="text"
                    value={footerQuote}
                    onChange={(e) => setFooterQuote(e.target.value)}
                    style={{
                      width: '100%',
                      textAlign: 'center',
                      fontStyle: 'italic',
                      fontSize: 12,
                      color: '#64748b',
                      border: '1px dashed #cbd5e1',
                      borderRadius: 4,
                      padding: '4px 8px',
                      outline: 'none',
                      background: '#f8fafc',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              ) : (
                <div style={{ textAlign: 'center', fontStyle: 'italic', color: '#64748b', marginTop: 30, fontSize: 12.5 }}>
                  {footerQuote}
                </div>
              )}

              {/* Designed & Developed by HiveRift Footer Branding Line */}
              <div
                style={{
                  marginTop: 26,
                  paddingTop: 12,
                  borderTop: '1px solid #e2e8f0',
                  textAlign: 'center',
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: '#016139',
                  letterSpacing: '0.4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <span>Designed & Developed by</span>
                <strong style={{ color: '#014D3B', fontWeight: 800 }}>HiveRift Softwares Pvt. Ltd.</strong>
                <span>•</span>
                <span style={{ color: '#198754', fontWeight: 700 }}>
                  www.hiverift.com
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
