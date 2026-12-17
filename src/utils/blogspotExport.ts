import { INDUSTRIES_LIST, MANUFACTURING_STEPS } from '../data/defaults';
import { buildWhatsAppUrl } from '../services/firestoreService';
import type { BannerSettings, CompanySettings, Product, SeoSettings } from '../types';

function escapeHtml(text: string): string {
  return (text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateBlogspotHtml(params: {
  company: CompanySettings;
  banner: BannerSettings;
  seo: SeoSettings;
  products: Product[];
  hostedBaseUrl: string;
}): string {
  const { company, banner, seo, products, hostedBaseUrl } = params;
  const activeProducts = products
    .filter((p) => p.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const resolveImg = (url: string) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    if (url.startsWith('/') && hostedBaseUrl) {
      return `${hostedBaseUrl.replace(/\/$/, '')}${url}`;
    }
    return url;
  };

  const productCardsHtml = activeProducts
    .map((p) => {
      const specsHtml = p.specifications
        .map(
          (s) =>
            `<tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:13px;">${escapeHtml(
              s.label
            )}</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-weight:600;font-size:13px;text-align:right;">${escapeHtml(
              s.value
            )}</td></tr>`
        )
        .join('');
      const waUrl = buildWhatsAppUrl(company.whatsappNumber, p.whatsappMessage);
      return `
      <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <img src="${escapeHtml(resolveImg(p.imageUrl))}" alt="${escapeHtml(
        p.imageAlt
      )}" style="width:100%;height:220px;object-fit:cover;display:block;" />
          <div style="padding:20px;">
            <div style="font-size:12px;color:#16a34a;font-weight:700;text-transform:uppercase;margin-bottom:6px;">${escapeHtml(
              p.category
            )}</div>
            <h3 style="margin:0 0 10px;font-size:20px;color:#123324;">${escapeHtml(p.name)}</h3>
            <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#475569;">${escapeHtml(
              p.shortDescription
            )}</p>
            <table style="width:100%;border-collapse:collapse;margin-bottom:14px;">${specsHtml}</table>
          </div>
        </div>
        <div style="padding:0 20px 20px;">
          <a href="${escapeHtml(
            waUrl
          )}" target="_blank" rel="noopener noreferrer" style="display:block;text-align:center;background:#16a34a;color:#ffffff;text-decoration:none;padding:12px 16px;border-radius:8px;font-weight:700;font-size:14px;">Enquire on WhatsApp</a>
        </div>
      </div>`;
    })
    .join('\n');

  const stepsHtml = MANUFACTURING_STEPS.map(
    (s) => `
      <div style="background:#f4f7f5;border:1px solid #d1fae5;border-radius:10px;padding:18px;">
        <div style="font-weight:700;color:#16a34a;font-size:13px;margin-bottom:6px;">Step ${escapeHtml(
          s.step
        )}</div>
        <h3 style="margin:0 0 8px;font-size:17px;color:#123324;">${escapeHtml(s.title)}</h3>
        <p style="margin:0;font-size:14px;line-height:1.55;color:#475569;">${escapeHtml(
          s.description
        )}</p>
      </div>`
  ).join('\n');

  const industriesHtml = INDUSTRIES_LIST.map(
    (ind) =>
      `<li style="background:#1a4732;padding:14px 16px;border-radius:8px;border:1px solid rgba(255,255,255,0.12);"><strong style="color:#ffffff;display:block;margin-bottom:4px;">${escapeHtml(
        ind.name
      )}</strong><span style="color:#cbd5e1;font-size:13px;">${escapeHtml(
        ind.description
      )}</span></li>`
  ).join('\n');

  return `<!-- MARUTI BIO ENERGY — BLOGSPOT / BLOGGER READY HTML -->
<!-- Paste into Blogger.com -> Pages/Posts (HTML View) or Layout HTML Gadget -->
<div id="maruti-bio-energy-site" style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;background:#ffffff;line-height:1.6;">
  <!-- Meta Reference: ${escapeHtml(seo.metaTitle)} -->
  <header style="background:#ffffff;border-bottom:1px solid #e2e8f0;padding:16px 24px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;">
    <div style="display:flex;align-items:center;gap:12px;">
      <img src="${escapeHtml(
        resolveImg('/assets/aistudio/2023-07-30_26cf0211.jpg')
      )}" alt="${escapeHtml(company.companyName)} Logo" style="width:42px;height:42px;object-fit:contain;border-radius:6px;border:1px solid #e2e8f0;" />
      <strong style="font-size:20px;color:#123324;">${escapeHtml(company.companyName)}</strong>
    </div>
    <nav style="display:flex;flex-wrap:wrap;gap:18px;font-size:14px;font-weight:600;">
      <a href="#mbe-about" style="color:#123324;text-decoration:none;">About</a>
      <a href="#mbe-products" style="color:#123324;text-decoration:none;">Products</a>
      <a href="#mbe-process" style="color:#123324;text-decoration:none;">Process</a>
      <a href="#mbe-industries" style="color:#123324;text-decoration:none;">Industries</a>
      <a href="#mbe-contact" style="color:#16a34a;text-decoration:none;">Contact</a>
    </nav>
  </header>

  <section style="background:#0a1f16;color:#ffffff;padding:56px 24px;background-image:linear-gradient(rgba(10,31,22,0.82),rgba(10,31,22,0.88)),url('${escapeHtml(
    resolveImg(banner.heroImageUrl)
  )}');background-size:cover;background-position:center;">
    <div style="max-width:1100px;margin:0 auto;">
      <div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#4ade80;font-weight:700;margin-bottom:12px;">${escapeHtml(
        company.companyName
      )} · ${escapeHtml(company.locationShort)}</div>
      <h1 style="margin:0 0 16px;font-size:36px;line-height:1.15;color:#ffffff;max-width:780px;">${escapeHtml(
        banner.heroHeadline
      )}</h1>
      <p style="margin:0 0 28px;font-size:18px;color:#e2e8f0;max-width:650px;">${escapeHtml(
        banner.heroSubtitle
      )}</p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;">
        <a href="#mbe-products" style="background:#16a34a;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:700;font-size:14px;">${escapeHtml(
          banner.primaryCtaLabel
        )}</a>
        <a href="${escapeHtml(
          buildWhatsAppUrl(
            company.whatsappNumber,
            `Hello ${company.companyName}, I would like to enquire about industrial biomass briquettes.`
          )
        )}" target="_blank" rel="noopener noreferrer" style="background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.35);color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:700;font-size:14px;">${escapeHtml(
    banner.secondaryCtaLabel
  )}</a>
      </div>
    </div>
  </section>

  <section id="mbe-about" style="max-width:1100px;margin:0 auto;padding:48px 24px;">
    <h2 style="margin:0 0 14px;font-size:28px;color:#123324;">About ${escapeHtml(
      company.companyName
    )}</h2>
    <p style="font-size:16px;color:#334155;margin:0 0 12px;">${escapeHtml(
      company.overviewText
    )}</p>
    <p style="font-size:15px;color:#475569;margin:0;">${escapeHtml(
      company.infrastructureText
    )}</p>
  </section>

  <section id="mbe-products" style="background:#f4f7f5;padding:48px 24px;">
    <div style="max-width:1100px;margin:0 auto;">
      <h2 style="margin:0 0 24px;font-size:28px;color:#123324;">Our Biomass Briquette Products</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;">
        ${productCardsHtml}
      </div>
    </div>
  </section>

  <section id="mbe-process" style="max-width:1100px;margin:0 auto;padding:48px 24px;">
    <h2 style="margin:0 0 24px;font-size:28px;color:#123324;">Manufacturing Process</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;">
      ${stepsHtml}
    </div>
  </section>

  <section id="mbe-industries" style="background:#123324;color:#ffffff;padding:48px 24px;">
    <div style="max-width:1100px;margin:0 auto;">
      <h2 style="margin:0 0 20px;font-size:28px;color:#ffffff;">Industries We Serve</h2>
      <ul style="list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;">
        ${industriesHtml}
      </ul>
    </div>
  </section>

  <section id="mbe-contact" style="max-width:1100px;margin:0 auto;padding:48px 24px;">
    <div style="background:#f4f7f5;border:1px solid #cbd5e1;border-radius:12px;padding:28px;">
      <h2 style="margin:0 0 12px;font-size:26px;color:#123324;">Contact ${escapeHtml(
        company.companyName
      )}</h2>
      <p style="margin:0 0 8px;font-size:15px;color:#334155;"><strong>Address:</strong> ${escapeHtml(
        company.address
      )}</p>
      <p style="margin:0 0 8px;font-size:15px;color:#334155;"><strong>Contact:</strong> ${escapeHtml(
        company.contactPerson ? `${company.contactPerson} — ${company.phone}` : company.phone
      )}</p>
      <p style="margin:0 0 18px;font-size:15px;color:#334155;"><strong>Email:</strong> ${escapeHtml(
        company.email
      )}</p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;">
        <a href="tel:${escapeHtml(
          company.phone.replace(/[^+\d]/g, '')
        )}" style="background:#123324;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:700;font-size:14px;">Call Now</a>
        <a href="${escapeHtml(
          buildWhatsAppUrl(
            company.whatsappNumber,
            `Hello ${company.companyName}, I am interested in your biomass briquettes. Please share pricing and availability.`
          )
        )}" target="_blank" rel="noopener noreferrer" style="background:#16a34a;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:700;font-size:14px;">WhatsApp Enquiry</a>
      </div>
    </div>
  </section>
</div>`;
}
