// ═══════════════════════════════════════════════════════════════
// BESTLINK — AFFILIATE CONFIG CENTER
// ═══════════════════════════════════════════════════════════════
// 只需要改这里一处！全站所有 Fiverr 推广链接自动更新。
// 
// USAGE:
//   1. 加入 Fiverr Affiliate Program → 拿到一个 affiliate ID /tracking 参数
//   2. 把 AFFILIATE_ID 改成你的 ID
//   3. 所有链接会自动加上你的 affiliate tracking 参数
// ═══════════════════════════════════════════════════════════════

const AFFILIATE_CONFIG = {
  // ═─ 你的 Fiverr Affiliate ID ─═
  // 注册地址: https://www.fiverr.com/affiliate_program
  // 拿到后填入这里 — 留空则用普通 Fiverr 链接（无 affiliate 追踪）
  fiverr_affiliate_id: '',

  // ═─ Fiverr affiliate tracking 参数名 ─═
  // Fiverr 用 "ga" 或自定义 tracking param
  // 如果你的 affiliate link 格式是 fiverr.com/xxx?aff=YOUR_ID，就填 'aff'
  // 如果是 fiverr.com/categories?source=YOUR_ID，就填 'source'
  tracking_param: 'aff',

  // ═─ 跳转延迟（毫秒） ─═
  // /go/[category] 页面加载后几毫秒自动跳转
  redirect_delay: 1500,

  // ═─ Pinterest 推广来源标识（用于 UTM 追踪） ─═
  // 从 Pinterest 发 pin 时，链接中的 utm_source
  traffic_source: 'pinterest',
};

// ═─ 构建带 affiliate tracking 的 Fiverr URL ─═
function buildFiverrUrl(baseFiverrPath) {
  const base = 'https://www.fiverr.com';
  const path = baseFiverrPath.startsWith('/') ? baseFiverrPath : '/' + baseFiverrPath;
  
  if (!AFFILIATE_CONFIG.fiverr_affiliate_id) {
    // 没有 affiliate ID — 返回普通链接
    return base + path;
  }
  
  // 加上 affiliate tracking
  const sep = path.includes('?') ? '&' : '?';
  return base + path + sep + AFFILIATE_CONFIG.tracking_param + '=' + AFFILIATE_CONFIG.fiverr_affiliate_id;
}

// ═─ 构建 /go/ 内部跳转 URL（你发 Pinterest pin 时用的固定链接） ─═
// 例: vic999.com/BestLink/go/logo-design
function buildGoLink(slug) {
  const base = window.location.origin + '/BestLink';
  return base + '/go/' + slug + '.html';
}

// 导出
if (typeof window !== 'undefined') {
  window.AFFILIATE_CONFIG = AFFILIATE_CONFIG;
  window.buildFiverrUrl = buildFiverrUrl;
  window.buildGoLink = buildGoLink;
}
