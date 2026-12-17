export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  imageUrl: string;
  imageAlt: string;
  whatsappMessage: string;
  applications: string[];
  specifications: ProductSpec[];
  sortOrder: number;
  isActive: boolean;
  updatedAt?: unknown;
}

export type EnquiryStatus = 'new' | 'in_review' | 'quoted' | 'closed';

export interface Enquiry {
  id: string;
  customerName: string;
  companyName: string;
  mobileNumber: string;
  email: string;
  city: string;
  productName: string;
  requiredQuantity: string;
  message: string;
  status: EnquiryStatus;
  adminNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CompanySettings {
  companyName: string;
  contactPerson?: string;
  tagline: string;
  locationShort: string;
  address: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;
  overviewText: string;
  missionText: string;
  visionText: string;
  infrastructureText: string;
  qualityText: string;
}

export interface BannerSettings {
  heroHeadline: string;
  heroSubtitle: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  heroImageUrl: string;
  processImageUrl: string;
  qualityImageUrl: string;
  announcementText: string;
  showAnnouncement: boolean;
}

export interface SeoSettings {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  canonicalUrl: string;
}

export type RoutePath =
  | { page: 'home' }
  | { page: 'products' }
  | { page: 'product-detail'; slug: string }
  | { page: 'about' }
  | { page: 'process' }
  | { page: 'contact'; preselectedProduct?: string }
  | { page: 'admin' };
