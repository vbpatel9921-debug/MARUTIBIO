import { ArrowRight, Check, Factory, Flame, Leaf, Mail, MapPin, MessageCircle, Phone, ShieldCheck, Truck } from 'lucide-react';
import {
  INDUSTRIES_LIST,
  MANUFACTURING_STEPS,
} from '../data/defaults';
import { buildWhatsAppUrl } from '../services/firestoreService';
import type { BannerSettings, CompanySettings, Product, RoutePath } from '../types';
import { SafeImage } from './SafeImage';

interface HomePageProps {
  products: Product[];
  company: CompanySettings;
  banner: BannerSettings;
  onNavigate: (route: RoutePath) => void;
}

export function HomePage({ products, company, banner, onNavigate }: HomePageProps) {
  const activeProducts = products.filter((p) => p.isActive).sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative bg-[#0A1F16] text-white overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={banner.heroImageUrl}
            alt="Maruti Bio Energy biomass briquettes manufacturing factory in Gujarat, India"
            className="w-full h-full object-cover"
            fallbackLabel="Maruti Bio Energy Manufacturing Plant"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A1F16]/95 via-[#0A1F16]/80 to-[#0A1F16]/45" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-medium tracking-wider uppercase text-[#4ADE80] mb-4">
              {company.companyName} · {company.locationShort} · Biomass Briquettes Manufacturing
            </p>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white text-balance mb-6">
              {banner.heroHeadline}
            </h1>
            <p className="text-lg sm:text-xl text-slate-200 leading-relaxed max-w-2xl mb-10">
              {banner.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'products' })}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#16A34A] hover:bg-[#15803D] text-white text-sm sm:text-base font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{banner.primaryCtaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'contact' })}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-white/10 hover:bg-white/20 border border-white/30 backdrop-blur-sm text-white text-sm sm:text-base font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{banner.secondaryCtaLabel}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT MARUTI BIO ENERGY */}
      <section className="py-16 sm:py-24 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="text-xs font-semibold tracking-wider uppercase text-[#16A34A] mb-3">
                About {company.companyName}
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#123324] tracking-tight text-balance mb-5">
                Clean Biomass Fuel Solutions for Modern Industry
              </h2>
              <p className="text-base sm:text-lg text-slate-700 leading-relaxed mb-5">
                {company.overviewText}
              </p>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-8">
                {company.infrastructureText}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-slate-200">
                <div>
                  <h3 className="font-display text-sm font-bold text-[#123324] mb-1">
                    Our Mission
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {company.missionText}
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-[#123324] mb-1">
                    Our Vision
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {company.visionText}
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'about' })}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#123324] hover:text-[#16A34A] transition-colors cursor-pointer"
                >
                  <span>Read full company profile</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-xl overflow-hidden border border-slate-200 bg-[#F4F7F5]">
                <SafeImage
                  src={banner.processImageUrl}
                  alt="Maruti Bio Energy industrial rotary dryer and briquette extrusion line"
                  className="w-full h-full object-cover"
                  fallbackLabel="Industrial Briquetting Line"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR PRODUCTS */}
      <section className="py-16 sm:py-24 bg-[#F4F7F5] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold tracking-wider uppercase text-[#16A34A] mb-2">
                Industrial Fuel Range
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#123324] tracking-tight text-balance">
                Our Biomass Briquette Products
              </h2>
              <p className="text-slate-600 mt-3 text-base">
                Engineered in Gujarat for steady boiler combustion, convenient feeding, and lower dependency on fossil fuels.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'products' })}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-300 hover:border-[#123324] text-[#123324] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
            >
              <span>View All Products</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {activeProducts.map((product, index) => (
              <article
                key={product.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden border-b border-slate-200">
                    <SafeImage
                      src={product.imageUrl}
                      alt={product.imageAlt}
                      className="w-full h-full object-cover"
                      fallbackLabel={product.name}
                    />
                  </div>
                  <div className="p-6">
                    <div className="text-xs font-medium text-slate-500 mb-2">
                      {String(index + 1).padStart(2, '0')} · {product.category}
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#123324] mb-2.5">
                      {product.name}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-5">
                      {product.shortDescription}
                    </p>

                    {product.specifications.length > 0 && (
                      <div className="border-t border-slate-100 pt-4 space-y-2">
                        {product.specifications.slice(0, 3).map((spec, sIdx) => (
                          <div key={sIdx} className="flex items-baseline justify-between gap-3 text-xs">
                            <span className="text-slate-500 shrink-0">{spec.label}</span>
                            <span className="font-medium text-slate-800 text-right font-mono-tabular truncate max-w-[60%]">
                              {spec.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
                    className="flex-1 px-4 py-2.5 text-sm font-semibold text-[#123324] bg-[#F4F7F5] hover:bg-slate-200/80 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    View Specifications
                  </button>
                  <a
                    href={buildWhatsAppUrl(company.whatsappNumber, product.whatsappMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Enquire Now</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. MANUFACTURING PROCESS */}
      <section className="py-16 sm:py-24 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold tracking-wider uppercase text-[#16A34A] mb-2">
                Production Workflow
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#123324] tracking-tight text-balance">
                Six-Stage Manufacturing Process
              </h2>
              <p className="text-slate-600 mt-3 text-base">
                Every stage from agro-residue intake to final briquette dispatch is structured for clean compaction and consistent moisture control.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'process' })}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#123324] hover:text-[#16A34A] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Explore Process Details</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {MANUFACTURING_STEPS.map((item) => (
              <div
                key={item.step}
                className="p-6 rounded-xl border border-slate-200 bg-[#F4F7F5]/60 flex flex-col justify-between"
              >
                <div>
                  <div className="font-mono-tabular text-sm font-bold text-[#16A34A] mb-3">
                    Step {item.step}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#123324] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE US & INDUSTRIES WE SERVE */}
      <section className="py-16 sm:py-24 bg-[#123324] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Why Choose Us */}
            <div className="lg:col-span-5">
              <div className="text-xs font-semibold tracking-wider uppercase text-[#4ADE80] mb-2">
                Why Choose Us
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance mb-6">
                Built for Industrial Reliability
              </h2>
              <div className="space-y-5">
                <div className="flex items-start gap-3.5">
                  <Leaf className="w-5 h-5 text-[#4ADE80] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-base font-semibold text-white">
                      Sustainable Agro-Biomass Sourcing
                    </h3>
                    <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                      Converts regional agricultural residues into clean industrial solid biofuel without chemical binders.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Factory className="w-5 h-5 text-[#4ADE80] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-base font-semibold text-white">
                      Multiple Industrial Formats
                    </h3>
                    <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                      Dedicated lines for 90 MM briquettes, 8 MM briquettes, and Plate briquettes tailored to different boiler feed systems.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <ShieldCheck className="w-5 h-5 text-[#4ADE80] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-base font-semibold text-white">
                      Batch Quality Inspection
                    </h3>
                    <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                      Each production batch is inspected for compaction integrity and moisture consistency before loading.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Truck className="w-5 h-5 text-[#4ADE80] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-base font-semibold text-white">
                      Dependable Gujarat & Pan-India Dispatch
                    </h3>
                    <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                      Flexible loose bulk, jumbo bag, and palletized dispatch schedules aligned with factory fuel inventories.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Industries We Serve */}
            <div className="lg:col-span-7">
              <div className="text-xs font-semibold tracking-wider uppercase text-[#4ADE80] mb-2">
                Industries We Serve
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance mb-6">
                Thermal Fuel Across Industrial Sectors
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {INDUSTRIES_LIST.map((sector) => (
                  <div
                    key={sector.name}
                    className="p-4 rounded-xl bg-white/5 border border-white/10"
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <Flame className="w-4 h-4 text-[#4ADE80] shrink-0" />
                      <h3 className="font-display text-sm font-bold text-white">
                        {sector.name}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {sector.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. QUALITY ASSURANCE */}
      <section className="py-16 sm:py-24 bg-[#F4F7F5] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] rounded-xl overflow-hidden border border-slate-200 bg-white">
                <SafeImage
                  src={banner.qualityImageUrl}
                  alt="Maruti Bio Energy quality inspection and bulk biomass briquette dispatch bay"
                  className="w-full h-full object-cover"
                  fallbackLabel="Quality Inspection & Dispatch"
                />
              </div>
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="text-xs font-semibold tracking-wider uppercase text-[#16A34A] mb-2">
                Quality Assurance
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#123324] tracking-tight text-balance mb-5">
                Controlled Moisture, Clean Compaction, Verified Dispatch
              </h2>
              <p className="text-base text-slate-700 leading-relaxed mb-6">
                {company.qualityText}
              </p>
              <ul className="space-y-3 text-sm text-slate-700 mb-8">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>Pre-processing screening to remove foreign stones, dust, and metallic debris</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>Moisture inspection prior to mechanical compression</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>Covered warehouse stacking and weighbridge-documented vehicle dispatch</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>Actual batch laboratory test details shared transparently on customer enquiry</span>
                </li>
              </ul>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'contact' })}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#123324] hover:bg-[#1A4732] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Request Batch Details & Pricing</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CONTACT CTA SECTION */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#0A1F16] text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold tracking-wider uppercase text-[#4ADE80] mb-2">
                Industrial Supply & Enquiries
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance mb-3">
                Ready to Source Biomass Briquettes for Your Plant?
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                Connect with our Gujarat manufacturing team for bulk pricing, trial consignments, and scheduled monthly fuel supply.
              </p>
              <div className="flex flex-wrap gap-6 text-xs sm:text-sm text-slate-300">
                <span className="inline-flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#4ADE80]" />
                  <span>
                    {company.contactPerson ? `${company.contactPerson} · ` : ''}
                    <span className="font-mono-tabular">{company.phone}</span>
                  </span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#4ADE80]" />
                  <span>{company.email}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#4ADE80]" />
                  <span>{company.locationShort}</span>
                </span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'contact' })}
                className="px-6 py-3.5 bg-white text-[#123324] hover:bg-slate-100 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Submit Fuel Enquiry
              </button>
              <a
                href={buildWhatsAppUrl(
                  company.whatsappNumber,
                  `Hello ${company.companyName}, I would like to discuss biomass briquette supply for our factory.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Enquiry</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
