// ═══════════════════════════════════════════════════════════════
// BESTLINK — SERVICE DATA
// ═══════════════════════════════════════════════════════════════
// 每个服务有:
//   slug     → 固定 URL 名 (用于 /go/slug)
//   title    → 显示名
//   desc     → 描述
//   cat      → 大类别
//   fiverr   → Fiverr 页面路径（会和 config 的 affiliate ID 合并）
//   emoji    → 图标
//   rating   → 评分
//   price    → 起价
//   delivery → 交付时间
//   grad     → 卡片渐变色
// ═══════════════════════════════════════════════════════════════

const SERVICES = [
  { slug:'logo-design', title:'Logo Design', desc:'Professional logo designers for brands, startups & businesses.', cat:'Graphics & Design', fiverr:'/categories/graphics-design/creative-logo-design', emoji:'🎨', rating:'4.9', price:'$5', delivery:'24h', grad:'from-purple-600 to-pink-500' },
  { slug:'web-development', title:'Web Development', desc:'Custom websites, web apps, landing pages & e-commerce stores.', cat:'Programming & Tech', fiverr:'/categories/programming-tech/web-development', emoji:'💻', rating:'4.8', price:'$10', delivery:'3 days', grad:'from-blue-600 to-cyan-500' },
  { slug:'video-editing', title:'Video Editing', desc:'Professional video editing, post-production & motion graphics.', cat:'Video & Animation', fiverr:'/categories/video-animation/video-editing', emoji:'🎬', rating:'4.9', price:'$15', delivery:'2 days', grad:'from-red-600 to-rose-500' },
  { slug:'branding', title:'Branding Design', desc:'Complete brand identity kits: logo, palette, typography & guidelines.', cat:'Graphics & Design', fiverr:'/categories/graphics-design/branding-design', emoji:'🚀', rating:'4.8', price:'$20', delivery:'5 days', grad:'from-violet-600 to-purple-500' },
  { slug:'social-media', title:'Social Media Marketing', desc:'Grow followers, manage posts & ad campaigns across platforms.', cat:'Digital Marketing', fiverr:'/categories/digital-marketing/social-media-marketing', emoji:'📈', rating:'4.7', price:'$20', delivery:'5 days', grad:'from-fuchsia-600 to-pink-500' },
  { slug:'seo', title:'SEO Services', desc:'Rank higher on Google with expert SEO audits & link building.', cat:'Digital Marketing', fiverr:'/categories/digital-marketing/seo-services', emoji:'🔍', rating:'4.8', price:'$25', delivery:'7 days', grad:'from-emerald-600 to-teal-500' },
  { slug:'voice-over', title:'Voice Over', desc:'Professional voice talent in any language & accent.', cat:'Music & Audio', fiverr:'/categories/music-audio/voice-over', emoji:'🎤', rating:'4.9', price:'$10', delivery:'24h', grad:'from-amber-600 to-orange-500' },
  { slug:'illustration', title:'Illustration', desc:'Custom illustrations, character design & digital art.', cat:'Graphics & Design', fiverr:'/categories/graphics-design/creative-design/illustrations', emoji:'✏️', rating:'4.9', price:'$15', delivery:'3 days', grad:'from-indigo-600 to-blue-500' },
  { slug:'copywriting', title:'Copywriting', desc:'Compelling ad copy, website content & product descriptions.', cat:'Writing & Translation', fiverr:'/categories/writing-translation/copywriting', emoji:'📝', rating:'4.8', price:'$10', delivery:'2 days', grad:'from-teal-600 to-cyan-500' },
  { slug:'app-development', title:'Mobile App Development', desc:'iOS, Android & cross-platform mobile app development.', cat:'Programming & Tech', fiverr:'/categories/programming-tech/mobile-apps', emoji:'📱', rating:'4.7', price:'$50', delivery:'7 days', grad:'from-slate-600 to-gray-500' },
  { slug:'wordpress', title:'WordPress Development', desc:'Custom WordPress sites, themes & plugins.', cat:'Programming & Tech', fiverr:'/categories/programming-tech/wordpress-services', emoji:'🌐', rating:'4.8', price:'$15', delivery:'3 days', grad:'from-blue-600 to-indigo-500' },
  { slug:'business-cards', title:'Business Card Design', desc:'Modern, professional business card designs that impress.', cat:'Graphics & Design', fiverr:'/categories/graphics-design/business-cards', emoji:'💳', rating:'4.8', price:'$5', delivery:'24h', grad:'from-rose-600 to-pink-500' },
  { slug:'3d-modeling', title:'3D Modeling & Rendering', desc:'3D models, product renders & architectural visualization.', cat:'Graphics & Design', fiverr:'/categories/graphics-design/3d-modeling', emoji:'🧊', rating:'4.8', price:'$25', delivery:'4 days', grad:'from-cyan-600 to-blue-500' },
  { slug:'podcast-editing', title:'Podcast Editing', desc:'Podcast audio editing, mixing & production services.', cat:'Music & Audio', fiverr:'/categories/music-audio/podcast-editing', emoji:'🎙️', rating:'4.8', price:'$15', delivery:'2 days', grad:'from-orange-600 to-amber-500' },
  { slug:'email-marketing', title:'Email Marketing', desc:'Email campaigns, automation & newsletters that convert.', cat:'Digital Marketing', fiverr:'/categories/digital-marketing/email-marketing', emoji:'📧', rating:'4.7', price:'$15', delivery:'3 days', grad:'from-purple-600 to-indigo-500' },
];

const CATEGORIES = [
  { name:'Logo Design', slug:'logo-design', emoji:'🎨' },
  { name:'Web Development', slug:'web-development', emoji:'💻' },
  { name:'Branding', slug:'branding', emoji:'🚀' },
  { name:'Video Editing', slug:'video-editing', emoji:'🎬' },
  { name:'Illustration', slug:'illustration', emoji:'✏️' },
  { name:'Social Media', slug:'social-media', emoji:'📈' },
  { name:'SEO', slug:'seo', emoji:'🔍' },
  { name:'Voice Over', slug:'voice-over', emoji:'🎤' },
  { name:'Copywriting', slug:'copywriting', emoji:'📝' },
  { name:'App Dev', slug:'app-development', emoji:'📱' },
  { name:'WordPress', slug:'wordpress', emoji:'🌐' },
  { name:'3D Modeling', slug:'3d-modeling', emoji:'🧊' },
];

const FAQS = [
  { q:'What is BestLink?', a:'BestLink is a free directory of the best Fiverr freelance gigs. We curate top-rated freelancers across hundreds of creative categories so you can find and hire the right pro — fast.' },
  { q:'Is BestLink free to use?', a:'Yes! Browsing BestLink is completely free. You only pay when you order a gig on Fiverr. We may earn an affiliate commission when you make a purchase, at no extra cost to you.' },
  { q:'How do I hire a freelancer?', a:'Browse our categories, click any gig card, and you will be directed to Fiverr where you can compare freelancers, read reviews, and place your order — all with Fiverr\'s money-back guarantee.' },
  { q:'Why use BestLink instead of going directly to Fiverr?', a:'We save you hours of research by curating only the top-rated gigs. Every link on BestLink points to a carefully selected Fiverr category or service page — no sifting through thousands of mediocre gigs.' },
  { q:'Are the freelancers vetted?', a:'Yes. Fiverr has a rigorous review system. We recommend choosing freelancers with 4.5+ star ratings and proven delivery records. Every order is protected by Fiverr\'s money-back guarantee.' },
  { q:'How fast can I get my project done?', a:'Most freelancers deliver within 24-72 hours. Express delivery options are available for urgent projects. Check the delivery time on each gig before ordering.' },
];

if (typeof window !== 'undefined') {
  window.SERVICES = SERVICES;
  window.CATEGORIES = CATEGORIES;
  window.FAQS = FAQS;
}
