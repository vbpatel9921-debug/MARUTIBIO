import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_BANNER_SETTINGS,
  DEFAULT_COMPANY_SETTINGS,
  DEFAULT_PRODUCTS,
  DEFAULT_SEO_SETTINGS,
} from '../data/defaults';
import { db, handleFirestoreError, OperationType, PRIMARY_ADMIN_EMAIL } from '../lib/firebase';
import type {
  BannerSettings,
  CompanySettings,
  Enquiry,
  EnquiryStatus,
  Product,
  SeoSettings,
} from '../types';

export function sanitizeSafeUrl(url: string, fallback = ''): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digits = (whatsappNumber || '919876543210').replace(/\D/g, '');
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${digits}?text=${encoded}`;
}

export async function fetchPublicCatalogAndSettings(): Promise<{
  products: Product[];
  company: CompanySettings;
  banner: BannerSettings;
  seo: SeoSettings;
  fromFirestore: boolean;
}> {
  let products: Product[] = DEFAULT_PRODUCTS;
  let company: CompanySettings = DEFAULT_COMPANY_SETTINGS;
  let banner: BannerSettings = DEFAULT_BANNER_SETTINGS;
  let seo: SeoSettings = DEFAULT_SEO_SETTINGS;
  let fromFirestore = false;

  try {
    const productsQuery = query(collection(db, 'products'), orderBy('sortOrder', 'asc'), limit(50));
    const productSnap = await getDocs(productsQuery);
    if (!productSnap.empty) {
      products = productSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Product, 'id'>),
      }));
      fromFirestore = true;
    }
  } catch (error) {
    console.warn('Products read fell back to defaults:', error);
  }

  try {
    const settingsSnap = await getDocs(query(collection(db, 'site_settings'), limit(10)));
    if (!settingsSnap.empty) {
      settingsSnap.forEach((d) => {
        const payload = d.data() as { section?: string; data?: Record<string, unknown> };
        if (d.id === 'company' && payload.data) {
          company = { ...DEFAULT_COMPANY_SETTINGS, ...(payload.data as Partial<CompanySettings>) };
          fromFirestore = true;
        } else if (d.id === 'banner' && payload.data) {
          banner = { ...DEFAULT_BANNER_SETTINGS, ...(payload.data as Partial<BannerSettings>) };
          fromFirestore = true;
        } else if (d.id === 'seo' && payload.data) {
          seo = { ...DEFAULT_SEO_SETTINGS, ...(payload.data as Partial<SeoSettings>) };
          fromFirestore = true;
        }
      });
    }
  } catch (error) {
    console.warn('Settings read fell back to defaults:', error);
  }

  return { products, company, banner, seo, fromFirestore };
}

export async function submitEnquiry(input: {
  customerName: string;
  companyName: string;
  mobileNumber: string;
  email: string;
  city: string;
  productName: string;
  requiredQuantity: string;
  message: string;
}): Promise<string> {
  const path = 'enquiries';
  const payload = {
    customerName: input.customerName.trim().slice(0, 100),
    companyName: input.companyName.trim().slice(0, 150),
    mobileNumber: input.mobileNumber.trim().slice(0, 25),
    email: input.email.trim().slice(0, 150),
    city: input.city.trim().slice(0, 100),
    productName: input.productName.trim().slice(0, 120),
    requiredQuantity: input.requiredQuantity.trim().slice(0, 80),
    message: (input.message || '').trim().slice(0, 2000),
    status: 'new' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, path), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function checkIsAdminUser(uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email === PRIMARY_ADMIN_EMAIL) return true;
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch (error) {
    console.warn('Admin check failed:', error);
    return false;
  }
}

export async function seedInitialDatabase(): Promise<void> {
  const batch = writeBatch(db);
  for (const product of DEFAULT_PRODUCTS) {
    const ref = doc(db, 'products', product.id);
    batch.set(ref, {
      name: product.name,
      slug: product.slug,
      category: product.category,
      shortDescription: product.shortDescription,
      fullDescription: product.fullDescription,
      imageUrl: product.imageUrl,
      imageAlt: product.imageAlt,
      whatsappMessage: product.whatsappMessage,
      applications: product.applications,
      specifications: product.specifications,
      sortOrder: product.sortOrder,
      isActive: product.isActive,
      updatedAt: serverTimestamp(),
    });
  }

  batch.set(doc(db, 'site_settings', 'company'), {
    section: 'company',
    data: DEFAULT_COMPANY_SETTINGS,
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'site_settings', 'banner'), {
    section: 'banner',
    data: DEFAULT_BANNER_SETTINGS,
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'site_settings', 'seo'), {
    section: 'seo',
    data: DEFAULT_SEO_SETTINGS,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products+site_settings');
  }
}

export async function saveProduct(product: Product): Promise<void> {
  const cleanId = product.id
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 100);
  const cleanSlug = (product.slug || cleanId)
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 100);
  const path = `products/${cleanId}`;

  const payload = {
    name: product.name.trim().slice(0, 120),
    slug: cleanSlug,
    category: product.category.trim().slice(0, 60),
    shortDescription: product.shortDescription.trim().slice(0, 300),
    fullDescription: product.fullDescription.trim().slice(0, 2500),
    imageUrl: sanitizeSafeUrl(product.imageUrl, '/src/assets/images/product_90mm_briquettes_hq_1797487315048.jpg').slice(0, 500),
    imageAlt: product.imageAlt.trim().slice(0, 200),
    whatsappMessage: product.whatsappMessage.trim().slice(0, 500),
    applications: product.applications
      .map((a) => a.trim().slice(0, 120))
      .filter(Boolean)
      .slice(0, 12),
    specifications: product.specifications
      .map((s) => ({
        label: s.label.trim().slice(0, 100),
        value: s.value.trim().slice(0, 200),
      }))
      .filter((s) => s.label && s.value)
      .slice(0, 20),
    sortOrder: Math.max(0, Math.min(1000, Number(product.sortOrder) || 0)),
    isActive: Boolean(product.isActive),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'products', cleanId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSiteSetting(
  section: 'company' | 'banner' | 'seo',
  data: CompanySettings | BannerSettings | SeoSettings
): Promise<void> {
  const path = `site_settings/${section}`;
  try {
    await setDoc(doc(db, 'site_settings', section), {
      section,
      data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchEnquiries(): Promise<Enquiry[]> {
  const path = 'enquiries';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Enquiry, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateEnquiryStatus(
  enquiryId: string,
  status: EnquiryStatus,
  adminNotes: string
): Promise<void> {
  const path = `enquiries/${enquiryId}`;
  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), {
      status,
      adminNotes: adminNotes.trim().slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeEnquiry(enquiryId: string): Promise<void> {
  const path = `enquiries/${enquiryId}`;
  try {
    await deleteDoc(doc(db, 'enquiries', enquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
