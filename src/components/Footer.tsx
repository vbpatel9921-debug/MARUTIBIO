import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { COMPANY_LOGO_PATH } from '../data/defaults';
import { buildWhatsAppUrl } from '../services/firestoreService';
import type { CompanySettings, Product, RoutePath } from '../types';

interface FooterProps {
  company: CompanySettings;
  products: Product[];
  onNavigate: (route: RoutePath) => void;
}

export function Footer({ company, products, onNavigate }: FooterProps) {
  const activeProducts = products.filter((p) => p.isActive).slice(0, 6);
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0A1F16] text-slate-300 border-t border-[#1A4732]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img
                src={COMPANY_LOGO_PATH}
                alt={`${company.companyName} emblem`}
                referrerPolicy="no-referrer"
                className="w-10 h-10 object-contain rounded bg-white p-0.5"
              />
              <div>
                <div className="font-display text-lg font-bold text-white">
                  {company.companyName}
                </div>
                <div className="text-xs text-emerald-300/90">{company.locationShort}</div>
              </div>
            </div>
            <p className="text-sm text-slate-300/90 leading-relaxed mb-5">
              {company.overviewText}
            </p>
            <a
              href={buildWhatsAppUrl(
                company.whatsappNumber,
                `Hello ${company.companyName}, I would like to enquire about industrial biomass briquettes.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 text-xs font-semibold text-[#0A1F16] bg-[#4ADE80] hover:bg-[#22C55E] rounded-lg transition-colors whitespace-nowrap"
            >
              WhatsApp Sales Team
            </a>
          </div>

          {/* Navigation Column */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'home' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'about' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About Maruti Bio Energy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'process' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Manufacturing Process
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'products' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  All Biomass Products
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'contact' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact & Enquiries
                </button>
              </li>
            </ul>
          </div>

          {/* Products Column */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Biomass Fuel Products
            </h3>
            <ul className="space-y-2.5 text-sm">
              {activeProducts.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
                    className="hover:text-white transition-colors text-left cursor-pointer"
                  >
                    {product.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Plant & Contact
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />
                <span className="text-slate-300 leading-relaxed">{company.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#4ADE80] shrink-0" />
                <a
                  href={`tel:${company.phone.replace(/[^+\d]/g, '')}`}
                  className="hover:text-white transition-colors"
                >
                  {company.contactPerson ? `${company.contactPerson} · ` : ''}
                  <span className="font-mono-tabular">{company.phone}</span>
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#4ADE80] shrink-0" />
                <a
                  href={`mailto:${company.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {company.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {currentYear} {company.companyName}. All rights reserved. {company.locationShort}.
          </p>
          <div className="flex items-center gap-6">
            <a href="/sitemap.xml" className="hover:text-white transition-colors">
              Sitemap
            </a>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'admin' })}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#4ADE80]" />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
