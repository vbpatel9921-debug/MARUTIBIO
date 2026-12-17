import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { buildWhatsAppUrl, sanitizeSafeUrl, submitEnquiry } from '../services/firestoreService';
import type { CompanySettings, Product } from '../types';

interface ContactPageProps {
  company: CompanySettings;
  products: Product[];
  preselectedProduct?: string;
}

export function ContactPage({ company, products, preselectedProduct }: ContactPageProps) {
  const activeProducts = products.filter((p) => p.isActive);
  const defaultProduct =
    preselectedProduct || activeProducts[0]?.name || '90 MM Briquettes';

  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [productName, setProductName] = useState(defaultProduct);
  const [requiredQuantity, setRequiredQuantity] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (customerName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!companyName.trim()) {
      setErrorMsg('Please enter your company or plant name.');
      return;
    }
    const cleanPhone = mobileNumber.replace(/\D/g, '');
    if (cleanPhone.length < 7) {
      setErrorMsg('Please enter a valid mobile or phone number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (city.trim().length < 2) {
      setErrorMsg('Please enter your city or industrial estate.');
      return;
    }
    if (!requiredQuantity.trim()) {
      setErrorMsg('Please specify your required quantity (e.g., 20 MT / month).');
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitEnquiry({
        customerName,
        companyName,
        mobileNumber,
        email,
        city,
        productName,
        requiredQuantity,
        message,
      });
      setSubmittedId(id);
    } catch (err) {
      console.error(err);
      setErrorMsg(
        'Could not save your enquiry right now. Please try again or contact us directly via WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setCustomerName('');
    setCompanyName('');
    setMobileNumber('');
    setEmail('');
    setCity('');
    setRequiredQuantity('');
    setMessage('');
    setSubmittedId(null);
    setErrorMsg('');
  };

  const whatsappDirectMsg = `Hello ${company.companyName}, I am interested in ${productName}. Required Quantity: ${
    requiredQuantity || 'Bulk Industrial Supply'
  }. Please share pricing and availability.`;

  const safeMapEmbed = sanitizeSafeUrl(company.googleMapsEmbedUrl);
  const safeMapLink = sanitizeSafeUrl(
    company.googleMapsUrl,
    'https://maps.google.com/?q=Tikar+Road,+GJ+SH+321,+Halvad,+Gujarat+363330'
  );

  return (
    <div className="bg-[#F4F7F5] min-h-screen">
      <section className="bg-[#0A1F16] text-white py-14 sm:py-20 border-b border-[#1A4732]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-xs font-semibold tracking-wider uppercase text-[#4ADE80] mb-3">
            {company.companyName} · Sales & Bulk Dispatch
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-balance max-w-3xl mb-4">
            Contact Our Biomass Supply Team
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
            Submit your industrial fuel requirements for pricing, batch details, and delivery scheduling across Gujarat and India.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold text-[#123324] mb-2">
                Industrial Fuel Enquiry Form
              </h2>
              <p className="text-sm text-slate-600 mb-6">
                Fill in your plant and quantity details below. Our team responds promptly with availability and commercial terms.
              </p>

              {submittedId ? (
                <div className="bg-[#F4F7F5] border border-[#16A34A]/40 rounded-xl p-6 sm:p-8 text-center">
                  <CheckCircle2 className="w-12 h-12 text-[#16A34A] mx-auto mb-4" />
                  <h3 className="font-display text-xl font-bold text-[#123324] mb-2">
                    Enquiry Submitted Successfully
                  </h3>
                  <p className="text-sm text-slate-600 mb-2">
                    Thank you, <span className="font-semibold text-slate-900">{customerName}</span>. Your enquiry for{' '}
                    <span className="font-semibold text-slate-900">{productName}</span> ({requiredQuantity}) has been recorded.
                  </p>
                  <p className="text-xs font-mono-tabular text-slate-500 mb-6">
                    Reference ID: {submittedId}
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <a
                      href={buildWhatsAppUrl(company.whatsappNumber, whatsappDirectMsg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold rounded-lg transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Follow Up on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-5 py-2.5 bg-white border border-slate-300 hover:border-[#123324] text-[#123324] text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  {errorMsg && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="customerName" className="block text-sm font-medium text-slate-700 mb-1.5">
                        Customer Name *
                      </label>
                      <input
                        id="customerName"
                        type="text"
                        required
                        maxLength={100}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. Rajesh Patel"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#16A34A]"
                      />
                    </div>
                    <div>
                      <label htmlFor="companyName" className="block text-sm font-medium text-slate-700 mb-1.5">
                        Company Name *
                      </label>
                      <input
                        id="companyName"
                        type="text"
                        required
                        maxLength={150}
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Gujarat Textile Mills Pvt. Ltd."
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#16A34A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="mobileNumber" className="block text-sm font-medium text-slate-700 mb-1.5">
                        Mobile Number *
                      </label>
                      <input
                        id="mobileNumber"
                        type="tel"
                        required
                        maxLength={25}
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono-tabular focus:outline-none focus:border-[#16A34A]"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        id="email"
                        type="email"
                        required
                        maxLength={150}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="procurement@company.com"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#16A34A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div>
                      <label htmlFor="city" className="block text-sm font-medium text-slate-700 mb-1.5">
                        City *
                      </label>
                      <input
                        id="city"
                        type="text"
                        required
                        maxLength={100}
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g. Ahmedabad / Surat"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#16A34A]"
                      />
                    </div>
                    <div>
                      <label htmlFor="productName" className="block text-sm font-medium text-slate-700 mb-1.5">
                        Product Selection *
                      </label>
                      <select
                        id="productName"
                        value={productName}
                        onChange={(e) => setProductName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#16A34A]"
                      >
                        {activeProducts.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name}
                          </option>
                        ))}
                        <option value="Multiple / Custom Biomass Fuel">
                          Multiple / Custom Biomass Fuel
                        </option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="requiredQuantity" className="block text-sm font-medium text-slate-700 mb-1.5">
                        Required Quantity *
                      </label>
                      <input
                        id="requiredQuantity"
                        type="text"
                        required
                        maxLength={80}
                        value={requiredQuantity}
                        onChange={(e) => setRequiredQuantity(e.target.value)}
                        placeholder="e.g. 50 MT / Month"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#16A34A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Message & Delivery Requirements
                    </label>
                    <textarea
                      id="message"
                      rows={4}
                      maxLength={2000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your boiler type, delivery location, packaging preference (loose/jumbo bag), or schedule..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#16A34A]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-[#123324] hover:bg-[#1A4732] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}</span>
                    </button>
                    <a
                      href={buildWhatsAppUrl(company.whatsappNumber, whatsappDirectMsg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold rounded-lg transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Quick WhatsApp Enquiry</span>
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right: Direct Contact Info & Google Maps */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-[#123324] mb-1">
                  Direct Contact Details
                </h2>
                <p className="text-sm text-slate-600">
                  Reach {company.companyName} directly for urgent industrial dispatches.
                </p>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#123324]">Company Address</div>
                    <div className="text-slate-600 leading-relaxed mt-0.5">{company.address}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#123324]">
                      Contact Person & Phone
                    </div>
                    <div className="text-slate-700 mt-0.5">
                      {company.contactPerson ? `${company.contactPerson} · ` : ''}
                      <span className="font-mono-tabular">{company.phone}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#123324]">Email Address</div>
                    <a
                      href={`mailto:${company.email}`}
                      className="text-slate-700 hover:text-[#16A34A] transition-colors mt-0.5 block break-all"
                    >
                      {company.email}
                    </a>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-200">
                <a
                  href={`tel:${company.phone.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#123324] hover:bg-[#1A4732] text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Now</span>
                </a>
                <a
                  href={buildWhatsAppUrl(
                    company.whatsappNumber,
                    `Hello ${company.companyName}, I would like to discuss biomass briquette pricing and availability.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Now</span>
                </a>
              </div>
            </div>

            {/* Google Maps Location */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-base font-bold text-[#123324]">
                    Factory Location
                  </h3>
                  <p className="text-xs text-slate-500">{company.locationShort}</p>
                </div>
                <a
                  href={safeMapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#16A34A] hover:text-[#123324] whitespace-nowrap"
                >
                  Open in Google Maps →
                </a>
              </div>
              {safeMapEmbed ? (
                <iframe
                  title={`${company.companyName} Location Map`}
                  src={safeMapEmbed}
                  className="w-full h-64 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="p-8 text-center text-sm text-slate-500">
                  Location map URL can be configured in Admin Settings.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
