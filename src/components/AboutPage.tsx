import { ArrowRight, Check, Factory, ShieldCheck, Target, Compass } from 'lucide-react';
import { COMPANY_LOGO_PATH, INDUSTRIES_LIST } from '../data/defaults';
import type { BannerSettings, CompanySettings, RoutePath } from '../types';
import { SafeImage } from './SafeImage';

interface AboutPageProps {
  company: CompanySettings;
  banner: BannerSettings;
  onNavigate: (route: RoutePath) => void;
}

export function AboutPage({ company, banner, onNavigate }: AboutPageProps) {
  return (
    <div className="bg-white min-h-screen">
      {/* Banner */}
      <section className="bg-[#0A1F16] text-white py-14 sm:py-20 border-b border-[#1A4732]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-xs font-semibold tracking-wider uppercase text-[#4ADE80] mb-3">
            Company Profile · {company.locationShort}
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-balance max-w-3xl mb-5">
            About {company.companyName}
          </h1>
          <p className="text-slate-200 text-base sm:text-xl max-w-3xl leading-relaxed">
            {company.overviewText}
          </p>
        </div>
      </section>

      {/* Company Overview */}
      <section className="py-16 sm:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#123324] mb-5">
                Company Overview
              </h2>
              <p className="text-base text-slate-700 leading-relaxed mb-4">
                {company.overviewText}
              </p>
              <p className="text-base text-slate-600 leading-relaxed mb-6">
                Operating from {company.locationShort}, {company.companyName} focuses on transforming dry agricultural and forestry biomass residues into standardized 90 MM briquettes, 8 MM briquettes, and Plate briquettes suited for industrial steam boilers, thermic fluid heaters, and process furnaces.
              </p>
              <div className="flex items-center gap-4 pt-4 border-t border-slate-200">
                <img
                  src={COMPANY_LOGO_PATH}
                  alt={`${company.companyName} official emblem`}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 object-contain rounded-lg border border-slate-200 p-1 bg-white"
                />
                <div>
                  <div className="font-display font-bold text-[#123324]">
                    {company.companyName}
                  </div>
                  <div className="text-sm text-slate-600">{company.address}</div>
                </div>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-[#F4F7F5]">
                <SafeImage
                  src={banner.heroImageUrl}
                  alt={`${company.companyName} manufacturing facility`}
                  className="w-full h-full object-cover"
                  fallbackLabel={company.companyName}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 sm:py-20 bg-[#F4F7F5] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white border border-slate-200 rounded-xl p-8">
              <Target className="w-6 h-6 text-[#16A34A] mb-4" />
              <h2 className="font-display text-2xl font-bold text-[#123324] mb-3">
                Our Mission
              </h2>
              <p className="text-slate-600 leading-relaxed">{company.missionText}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-8">
              <Compass className="w-6 h-6 text-[#16A34A] mb-4" />
              <h2 className="font-display text-2xl font-bold text-[#123324] mb-3">
                Our Vision
              </h2>
              <p className="text-slate-600 leading-relaxed">{company.visionText}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Manufacturing Infrastructure & Quality Commitment */}
      <section className="py-16 sm:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <Factory className="w-6 h-6 text-[#16A34A] mb-3" />
              <h2 className="font-display text-2xl font-bold text-[#123324] mb-4">
                Manufacturing Infrastructure
              </h2>
              <p className="text-slate-600 leading-relaxed mb-6">
                {company.infrastructureText}
              </p>
              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200">
                <SafeImage
                  src={banner.processImageUrl}
                  alt="Biomass briquetting manufacturing line"
                  className="w-full h-full object-cover"
                  fallbackLabel="Manufacturing Infrastructure"
                />
              </div>
            </div>

            <div>
              <ShieldCheck className="w-6 h-6 text-[#16A34A] mb-3" />
              <h2 className="font-display text-2xl font-bold text-[#123324] mb-4">
                Quality Commitment
              </h2>
              <p className="text-slate-600 leading-relaxed mb-6">
                {company.qualityText}
              </p>
              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200">
                <SafeImage
                  src={banner.qualityImageUrl}
                  alt="Quality inspection and dispatch warehouse"
                  className="w-full h-full object-cover"
                  fallbackLabel="Quality Commitment"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Industries */}
      <section className="py-16 sm:py-20 bg-[#F4F7F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#123324] mb-8">
            Industrial Sectors Supported
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
            {INDUSTRIES_LIST.map((sector) => (
              <div
                key={sector.name}
                className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3"
              >
                <Check className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display font-bold text-sm text-[#123324] mb-1">
                    {sector.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600">{sector.description}</p>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'contact' })}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#123324] hover:bg-[#1A4732] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <span>Connect With Our Team</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
