import { useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../services/firestoreService';
import type { CompanySettings, Product, RoutePath } from '../types';
import { SafeImage } from './SafeImage';

interface ProductsPageProps {
  products: Product[];
  company: CompanySettings;
  onNavigate: (route: RoutePath) => void;
}

export function ProductsPage({ products, company, onNavigate }: ProductsPageProps) {
  const activeProducts = products
    .filter((p) => p.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const categories = ['All', ...Array.from(new Set(activeProducts.map((p) => p.category)))];
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filtered =
    selectedCategory === 'All'
      ? activeProducts
      : activeProducts.filter((p) => p.category === selectedCategory);

  return (
    <div className="bg-[#F4F7F5] min-h-screen">
      {/* Page Header */}
      <section className="bg-[#0A1F16] text-white py-14 sm:py-20 border-b border-[#1A4732]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-xs font-semibold tracking-wider uppercase text-[#4ADE80] mb-3">
            {company.companyName} · Industrial Biofuel Catalog
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-balance max-w-3xl mb-4">
            Biomass Briquettes & Industrial Fuel Products
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
            Explore our 90 MM Briquettes, 8 MM Briquettes, and Plate Briquettes manufactured in Gujarat for industrial thermal systems.
          </p>
        </div>
      </section>

      {/* Filter & Grid */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Interactive Category Filter */}
          <div className="flex flex-wrap items-center gap-2 mb-10">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#123324] text-white border-[#123324]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
              <p className="text-slate-600 text-sm">No products match the selected category.</p>
            </div>
          ) : (
            <div className="space-y-8">
              {filtered.map((product, index) => (
                <article
                  key={product.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
                >
                  <div className="lg:col-span-5 bg-slate-100 min-h-[260px] border-b lg:border-b-0 lg:border-r border-slate-200">
                    <SafeImage
                      src={product.imageUrl}
                      alt={product.imageAlt}
                      className="w-full h-full object-cover"
                      fallbackLabel={product.name}
                    />
                  </div>
                  <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-medium text-slate-500 mb-2">
                        {String(index + 1).padStart(2, '0')} · {product.category}
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#123324] mb-3">
                        {product.name}
                      </h2>
                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                        {product.fullDescription}
                      </p>

                      {product.specifications.length > 0 && (
                        <div className="mb-6">
                          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                            Specifications
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 border-t border-slate-200 pt-3">
                            {product.specifications.map((spec, sIdx) => (
                              <div
                                key={sIdx}
                                className="flex items-baseline justify-between gap-3 py-1.5 border-b border-slate-100 text-xs sm:text-sm"
                              >
                                <span className="text-slate-500">{spec.label}</span>
                                <span className="font-medium text-slate-900 font-mono-tabular text-right">
                                  {spec.value}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={() => onNavigate({ page: 'product-detail', slug: product.slug })}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#123324] hover:bg-[#1A4732] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>Full Product Details</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <a
                        href={buildWhatsAppUrl(company.whatsappNumber, product.whatsappMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>WhatsApp Enquiry</span>
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({ page: 'contact', preselectedProduct: product.name })
                        }
                        className="px-5 py-2.5 bg-white border border-slate-300 hover:border-[#123324] text-[#123324] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Request Quote
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
