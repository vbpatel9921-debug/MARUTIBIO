import { ArrowRight } from 'lucide-react';
import { MANUFACTURING_STEPS } from '../data/defaults';
import type { BannerSettings, CompanySettings, RoutePath } from '../types';
import { SafeImage } from './SafeImage';

interface ProcessPageProps {
  company: CompanySettings;
  banner: BannerSettings;
  onNavigate: (route: RoutePath) => void;
}

export function ProcessPage({ company, banner, onNavigate }: ProcessPageProps) {
  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#0A1F16] text-white py-14 sm:py-20 border-b border-[#1A4732]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-xs font-semibold tracking-wider uppercase text-[#4ADE80] mb-3">
            {company.companyName} · Production Engineering
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-balance max-w-3xl mb-4">
            Biomass Briquette Manufacturing Process
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
            Six disciplined production stages converting loose agricultural residues into high-density 90 MM, 16 MM, and 8 MM biomass fuel.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-[#F4F7F5] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="aspect-[16/9] max-h-[480px] w-full rounded-xl overflow-hidden border border-slate-200 bg-white mb-12">
            <SafeImage
              src={banner.processImageUrl}
              alt="Maruti Bio Energy rotary dryer and briquetting press line"
              className="w-full h-full object-cover"
              fallbackLabel="Manufacturing Process Line"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {MANUFACTURING_STEPS.map((stage) => (
              <div
                key={stage.step}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono-tabular text-xs font-bold uppercase tracking-wider text-[#16A34A]">
                      Stage {stage.step}
                    </span>
                    <svg
                      width="28"
                      height="28"
                      viewBox="0 0 28 28"
                      fill="none"
                      aria-hidden="true"
                      className="text-[#123324]"
                    >
                      <rect x="2" y="2" width="24" height="24" rx="6" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.2" />
                      <path d="M8 14h12M15 9l5 5-5 5" stroke="#16A34A" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#123324] mb-2.5">
                    {stage.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {stage.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#123324] mb-4">
              Quality Inspection & Scheduled Plant Dispatch
            </h2>
            <p className="text-slate-600 leading-relaxed mb-6">
              {company.qualityText}
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'products' })}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#123324] hover:bg-[#1A4732] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                <span>View Finished Briquettes</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'contact' })}
                className="px-5 py-3 border border-slate-300 hover:border-[#123324] text-[#123324] text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Schedule Plant Visit / Enquiry
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200">
              <SafeImage
                src={banner.qualityImageUrl}
                alt="Quality inspection and dispatch warehouse bay"
                className="w-full h-full object-cover"
                fallbackLabel="Quality Inspection Bay"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
