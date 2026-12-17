import { ArrowLeft, Check, MessageCircle, Phone } from 'lucide-react';
import { buildWhatsAppUrl } from '../services/firestoreService';
import type { CompanySettings, Product, RoutePath } from '../types';
import { SafeImage } from './SafeImage';

interface ProductDetailPageProps {
  product?: Product;
  allProducts: Product[];
  company: CompanySettings;
  onNavigate: (route: RoutePath) => void;
}

export function ProductDetailPage({
  product,
  allProducts,
  company,
  onNavigate,
}: ProductDetailPageProps) {
  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#123324] mb-3">
          Product Not Found
        </h1>
        <p className="text-slate-600 mb-6">
          The requested biomass briquette product could not be located.
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'products' })}
          className="px-5 py-2.5 bg-[#123324] text-white text-sm font-semibold rounded-lg hover:bg-[#1A4732] transition-colors cursor-pointer"
        >
          Back to All Products
        </button>
      </div>
    );
  }

  const related = allProducts.filter((p) => p.isActive && p.id !== product.id);

  return (
    <div className="bg-white min-h-screen">
      {/* Breadcrumb Bar */}
      <div className="bg-[#F4F7F5] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'products' })}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#123324] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Products</span>
          </button>
          <span className="text-xs text-slate-500">
            {company.companyName} · {product.category}
          </span>
        </div>
      </div>

      {/* Main Product Section */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Image */}
            <div className="lg:col-span-6">
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-[#F4F7F5]">
                <SafeImage
                  src={product.imageUrl}
                  alt={product.imageAlt}
                  className="w-full h-full object-cover"
                  fallbackLabel={product.name}
                />
              </div>
            </div>

            {/* Info */}
            <div className="lg:col-span-6">
              <div className="text-xs font-semibold tracking-wider uppercase text-[#16A34A] mb-2">
                {product.category}
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#123324] tracking-tight mb-4">
                {product.name}
              </h1>
              <p className="text-base sm:text-lg text-slate-700 leading-relaxed mb-4">
                {product.shortDescription}
              </p>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-8">
                {product.fullDescription}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 pb-8 border-b border-slate-200">
                <a
                  href={buildWhatsAppUrl(company.whatsappNumber, product.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enquire on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ page: 'contact', preselectedProduct: product.name })
                  }
                  className="px-6 py-3.5 bg-[#123324] hover:bg-[#1A4732] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Submit Formal Enquiry
                </button>
                <a
                  href={`tel:${company.phone.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center gap-2 px-5 py-3.5 bg-[#F4F7F5] hover:bg-slate-200 text-[#123324] border border-slate-200 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Sales</span>
                </a>
              </div>

              {/* Applications */}
              {product.applications.length > 0 && (
                <div className="pt-7">
                  <h2 className="font-display text-base font-bold text-[#123324] mb-4">
                    Industrial Fuel Applications
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {product.applications.map((appItem, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <Check className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                        <span>{appItem}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Specifications Table */}
          <div className="mt-14 pt-12 border-t border-slate-200">
            <div className="max-w-3xl mb-6">
              <h2 className="font-display text-2xl font-bold text-[#123324] mb-2">
                Product Specifications
              </h2>
              <p className="text-sm text-slate-600">
                Parameters below are maintained directly by {company.companyName}. Batch test reports are provided along with industrial supply orders.
              </p>
            </div>
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F4F7F5] border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    <th className="py-3.5 px-6">Parameter</th>
                    <th className="py-3.5 px-6">Details / Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {product.specifications.map((spec, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-6 font-medium text-slate-700 w-1/3">
                        {spec.label}
                      </td>
                      <td className="py-3.5 px-6 text-slate-900 font-mono-tabular">
                        {spec.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Other Products */}
          {related.length > 0 && (
            <div className="mt-16 pt-12 border-t border-slate-200">
              <h2 className="font-display text-2xl font-bold text-[#123324] mb-6">
                Other Biomass Fuel Formats
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {related.map((item) => (
                  <div
                    key={item.id}
                    className="border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row gap-5 items-center bg-[#F4F7F5]/50"
                  >
                    <div className="w-full sm:w-40 aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 shrink-0">
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.imageAlt}
                        className="w-full h-full object-cover"
                        fallbackLabel={item.name}
                      />
                    </div>
                    <div className="flex-1">
                      <div className="text-xs text-slate-500 mb-1">{item.category}</div>
                      <h3 className="font-display text-lg font-bold text-[#123324] mb-1.5">
                        {item.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mb-3 line-clamp-2">
                        {item.shortDescription}
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigate({ page: 'product-detail', slug: item.slug })}
                        className="text-sm font-semibold text-[#16A34A] hover:text-[#123324] transition-colors cursor-pointer"
                      >
                        View {item.name} →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
