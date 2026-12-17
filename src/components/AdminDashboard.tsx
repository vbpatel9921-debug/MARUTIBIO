import { useCallback, useEffect, useState } from 'react';
import { getRedirectResult, signInWithPopup, signInWithRedirect, signOut } from 'firebase/auth';
import {
  Check,
  Code2,
  Copy,
  Database,
  Download,
  ExternalLink,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { AVAILABLE_STUDIO_IMAGES } from '../data/defaults';
import { auth, googleProvider, PRIMARY_ADMIN_EMAIL } from '../lib/firebase';
import {
  buildWhatsAppUrl,
  checkIsAdminUser,
  fetchEnquiries,
  removeEnquiry,
  removeProduct,
  saveProduct,
  saveSiteSetting,
  seedInitialDatabase,
  updateEnquiryStatus,
} from '../services/firestoreService';
import type {
  BannerSettings,
  CompanySettings,
  Enquiry,
  EnquiryStatus,
  Product,
  ProductSpec,
  RoutePath,
  SeoSettings,
} from '../types';
import { generateBlogspotHtml } from '../utils/blogspotExport';
import { SafeImage } from './SafeImage';

interface AdminDashboardProps {
  products: Product[];
  company: CompanySettings;
  banner: BannerSettings;
  seo: SeoSettings;
  fromFirestore: boolean;
  onRefreshPublicData: () => Promise<void>;
  onNavigate: (route: RoutePath) => void;
}

type AdminTab = 'enquiries' | 'products' | 'company' | 'banners' | 'seo';

export function AdminDashboard({
  products,
  company,
  banner,
  seo,
  fromFirestore,
  onRefreshPublicData,
  onNavigate,
}: AdminDashboardProps) {
  const [authReady, setAuthReady] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('enquiries');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Enquiries state
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);
  const [enquiryFilter, setEnquiryFilter] = useState<'all' | EnquiryStatus>('all');
  const [enquirySearch, setEnquirySearch] = useState('');
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<EnquiryStatus>('new');

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);

  // Settings drafts
  const [companyDraft, setCompanyDraft] = useState<CompanySettings>(company);
  const [bannerDraft, setBannerDraft] = useState<BannerSettings>(banner);
  const [seoDraft, setSeoDraft] = useState<SeoSettings>(seo);
  const [savingSettings, setSavingSettings] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [copiedBlogspot, setCopiedBlogspot] = useState(false);

  useEffect(() => {
    setCompanyDraft(company);
  }, [company]);
  useEffect(() => {
    setBannerDraft(banner);
  }, [banner]);
  useEffect(() => {
    setSeoDraft(seo);
  }, [seo]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4500);
  };

  const loadAdminEnquiries = useCallback(async () => {
    setEnquiriesLoading(true);
    try {
      const list = await fetchEnquiries();
      setEnquiries(list);
    } catch (err) {
      console.error(err);
      showToast('error', 'Failed to load enquiries from Firestore.');
    } finally {
      setEnquiriesLoading(false);
    }
  }, []);

  useEffect(() => {
    getRedirectResult(auth).catch((err) => {
      console.warn('Redirect sign-in note:', err);
    });

    const unsub = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        setUserEmail(null);
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }
      setUserEmail(user.email);
      const ok = await checkIsAdminUser(user.uid, user.email, user.emailVerified);
      setIsAdmin(ok);
      setAuthReady(true);
      if (ok) {
        loadAdminEnquiries();
      }
    });
    return unsub;
  }, [loadAdminEnquiries]);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      const msg = err instanceof Error ? err.message : String(err);
      console.error('Google Sign-In error:', code, msg);

      if (code === 'auth/popup-blocked' || code === 'auth/cancelled-popup-request') {
        setAuthError(
          'Your browser or preview frame blocked the sign-in popup. Click "Open Admin in New Tab" below to sign in directly, or allow popups for this site.'
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setAuthError(
          'The Google sign-in window was closed before completing login. If you are inside an embedded preview frame, try "Open Admin in New Tab" below.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `Domain "${window.location.hostname}" is not authorized in Firebase Authentication. Add this domain under Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else {
        setAuthError(`Sign-in failed (${code || 'unknown'}): ${msg}`);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRedirectSignIn = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setAuthError(`Redirect sign-in failed: ${msg}`);
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setEnquiries([]);
    setSelectedEnquiry(null);
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    try {
      await seedInitialDatabase();
      await onRefreshPublicData();
      showToast('success', 'Default products and site settings saved to Firestore.');
    } catch (err) {
      console.error(err);
      showToast('error', 'Failed to initialize Firestore records.');
    } finally {
      setSeeding(false);
    }
  };

  // Enquiry actions
  const handleSelectEnquiry = (enq: Enquiry) => {
    setSelectedEnquiry(enq);
    setStatusDraft(enq.status);
    setNoteDraft(enq.adminNotes || '');
  };

  const handleSaveEnquiryUpdate = async () => {
    if (!selectedEnquiry) return;
    try {
      await updateEnquiryStatus(selectedEnquiry.id, statusDraft, noteDraft);
      await loadAdminEnquiries();
      setSelectedEnquiry({ ...selectedEnquiry, status: statusDraft, adminNotes: noteDraft });
      showToast('success', 'Enquiry status updated.');
    } catch (err) {
      console.error(err);
      showToast('error', 'Could not update enquiry.');
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    try {
      await removeEnquiry(id);
      if (selectedEnquiry?.id === id) setSelectedEnquiry(null);
      await loadAdminEnquiries();
      showToast('success', 'Enquiry deleted.');
    } catch (err) {
      console.error(err);
      showToast('error', 'Could not delete enquiry.');
    }
  };

  const handleExportEnquiriesCsv = () => {
    const headers = [
      'Customer Name',
      'Company',
      'Mobile',
      'Email',
      'City',
      'Product',
      'Required Quantity',
      'Status',
      'Message',
      'Admin Notes',
    ];
    const rows = enquiries.map((e) =>
      [
        e.customerName,
        e.companyName,
        e.mobileNumber,
        e.email,
        e.city,
        e.productName,
        e.requiredQuantity,
        e.status,
        e.message,
        e.adminNotes || '',
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'maruti-bio-energy-enquiries.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Product actions
  const startNewProduct = () => {
    const nextOrder = products.length + 1;
    setEditingProduct({
      id: `biomass-briquettes-${Date.now().toString().slice(-4)}`,
      name: '',
      slug: '',
      category: 'Industrial Biomass Fuel',
      shortDescription: '',
      fullDescription: '',
      imageUrl: AVAILABLE_STUDIO_IMAGES[2].url,
      imageAlt: 'Maruti Bio Energy Biomass Briquettes',
      whatsappMessage:
        'Hello Maruti Bio Energy, I am interested in this biomass briquette product. Please share product details, pricing and availability.',
      applications: ['Industrial Steam Boilers'],
      specifications: [
        { label: 'Format / Size', value: '' },
        { label: 'Gross Calorific Value (GCV)', value: '' },
        { label: 'Moisture Content', value: '' },
        { label: 'Ash Content', value: '' },
      ],
      sortOrder: nextOrder,
      isActive: true,
    });
  };

  const handleSaveProduct = async () => {
    if (!editingProduct) return;
    if (editingProduct.name.trim().length < 2) {
      showToast('error', 'Product name must be at least 2 characters.');
      return;
    }
    if (editingProduct.shortDescription.trim().length < 5) {
      showToast('error', 'Short description must be at least 5 characters.');
      return;
    }
    if (editingProduct.fullDescription.trim().length < 10) {
      showToast('error', 'Full description must be at least 10 characters.');
      return;
    }

    const generatedSlug =
      editingProduct.slug.trim() ||
      editingProduct.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    setSavingProduct(true);
    try {
      await saveProduct({
        ...editingProduct,
        slug: generatedSlug,
      });
      await onRefreshPublicData();
      setEditingProduct(null);
      showToast('success', 'Product saved to Firestore.');
    } catch (err) {
      console.error(err);
      showToast('error', 'Failed to save product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await removeProduct(productId);
      await onRefreshPublicData();
      if (editingProduct?.id === productId) setEditingProduct(null);
      showToast('success', 'Product deleted from catalog.');
    } catch (err) {
      console.error(err);
      showToast('error', 'Could not delete product.');
    }
  };

  const updateSpecRow = (idx: number, field: keyof ProductSpec, value: string) => {
    if (!editingProduct) return;
    const next = [...editingProduct.specifications];
    next[idx] = { ...next[idx], [field]: value };
    setEditingProduct({ ...editingProduct, specifications: next });
  };

  const addSpecRow = () => {
    if (!editingProduct || editingProduct.specifications.length >= 20) return;
    setEditingProduct({
      ...editingProduct,
      specifications: [...editingProduct.specifications, { label: '', value: '' }],
    });
  };

  const removeSpecRow = (idx: number) => {
    if (!editingProduct) return;
    setEditingProduct({
      ...editingProduct,
      specifications: editingProduct.specifications.filter((_, i) => i !== idx),
    });
  };

  const handleSaveSettings = async (
    section: 'company' | 'banner' | 'seo',
    payload: CompanySettings | BannerSettings | SeoSettings
  ) => {
    setSavingSettings(true);
    try {
      await saveSiteSetting(section, payload);
      await onRefreshPublicData();
      showToast('success', `${section.toUpperCase()} settings updated successfully.`);
    } catch (err) {
      console.error(err);
      showToast('error', `Failed to save ${section} settings.`);
    } finally {
      setSavingSettings(false);
    }
  };

  const blogspotHtml = generateBlogspotHtml({
    company: companyDraft,
    banner: bannerDraft,
    seo: seoDraft,
    products,
    hostedBaseUrl: typeof window !== 'undefined' ? window.location.origin : '',
  });

  const handleCopyBlogspot = async () => {
    await navigator.clipboard.writeText(blogspotHtml);
    setCopiedBlogspot(true);
    window.setTimeout(() => setCopiedBlogspot(false), 3000);
  };

  const handleDownloadBlogspot = () => {
    const blob = new Blob([blogspotHtml], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'maruti-bio-energy-blogspot.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredEnquiries = enquiries.filter((e) => {
    if (enquiryFilter !== 'all' && e.status !== enquiryFilter) return false;
    if (enquirySearch.trim()) {
      const q = enquirySearch.toLowerCase();
      return (
        e.customerName.toLowerCase().includes(q) ||
        e.companyName.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q) ||
        e.productName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  if (!authReady) {
    return (
      <div className="min-h-[70vh] bg-[#F4F7F5] flex items-center justify-center p-6">
        <div className="text-sm text-slate-600">Checking administrator session...</div>
      </div>
    );
  }

  if (!userEmail) {
    return (
      <div className="min-h-[75vh] bg-[#F4F7F5] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8">
          <div className="flex items-center gap-3 mb-4">
            <ShieldCheck className="w-7 h-7 text-[#16A34A]" />
            <h1 className="font-display text-2xl font-bold text-[#123324]">
              Admin Console Login
            </h1>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            Sign in with your authorized Google account ({PRIMARY_ADMIN_EMAIL}) to manage products, specifications, customer enquiries, WhatsApp settings, banners, and SEO.
          </p>
          {authError && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {authError}
            </div>
          )}
          <button
            type="button"
            disabled={authLoading}
            onClick={handleGoogleSignIn}
            className="w-full py-3 px-5 bg-[#123324] hover:bg-[#1A4732] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            {authLoading ? 'Opening Google Sign-In...' : 'Sign in with Google'}
          </button>

          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href={typeof window !== 'undefined' ? window.location.href : '/admin'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#F4F7F5] hover:bg-slate-200 border border-slate-200 text-[#123324] text-xs font-semibold rounded-lg transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Admin in New Tab</span>
            </a>
            <button
              type="button"
              disabled={authLoading}
              onClick={handleRedirectSignIn}
              className="py-2.5 px-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Use Redirect Sign-In
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="w-full mt-4 py-2 px-4 text-sm text-slate-600 hover:text-[#123324] cursor-pointer"
          >
            ← Return to Website
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] bg-[#F4F7F5] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-amber-600 mx-auto mb-3" />
          <h1 className="font-display text-xl font-bold text-[#123324] mb-2">
            Administrator Access Required
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Signed in as <span className="font-semibold text-slate-900">{userEmail}</span>, which is not listed as an administrator for {company.companyName}.
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full py-2.5 px-4 bg-[#123324] text-white text-sm font-semibold rounded-lg hover:bg-[#1A4732] cursor-pointer"
            >
              Sign Out & Switch Account
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="w-full py-2.5 px-4 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Return to Public Site
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7F5]">
      {/* Admin Header Bar */}
      <div className="bg-[#0A1F16] text-white border-b border-[#1A4732]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#4ADE80] mb-1">
              Maruti Bio Energy · Authenticated Admin Console
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold">
              Operations, Catalog & Enquiry Management
            </h1>
            <p className="text-xs text-slate-300 mt-0.5">
              Signed in as {userEmail} · Database: {fromFirestore ? 'Firestore Live' : 'Ready to Initialize'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!fromFirestore && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedDatabase}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                <span>{seeding ? 'Initializing...' : 'Initialize Firestore Data'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onRefreshPublicData();
                loadAdminEnquiries();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Site</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/10 hover:bg-red-600/80 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto pb-3">
          {(
            [
              { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
              { id: 'products', label: `Products & Specs (${products.length})` },
              { id: 'company', label: 'Company & WhatsApp' },
              { id: 'banners', label: 'Website Banners' },
              { id: 'seo', label: 'SEO & Blogspot Export' },
            ] as { id: AdminTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-[#123324]'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Toast Feedback */}
      {toast && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div
            className={`px-4 py-3 rounded-lg text-sm font-medium border ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {toast.text}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* TAB 1: ENQUIRIES */}
        {activeTab === 'enquiries' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'new', 'in_review', 'quoted', 'closed'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setEnquiryFilter(st)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize cursor-pointer ${
                      enquiryFilter === st
                        ? 'bg-[#123324] text-white'
                        : 'bg-[#F4F7F5] text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {st.replace('_', ' ')}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <div className="relative flex-1 md:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={enquirySearch}
                    onChange={(e) => setEnquirySearch(e.target.value)}
                    placeholder="Search company, city, product..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#16A34A]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleExportEnquiriesCsv}
                  disabled={enquiries.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
                {enquiriesLoading ? (
                  <div className="p-10 text-center text-sm text-slate-500">
                    Loading customer enquiries...
                  </div>
                ) : filteredEnquiries.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-500">
                    No customer enquiries found. Enquiries submitted on the Contact page will appear here immediately.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {filteredEnquiries.map((enq) => (
                      <button
                        key={enq.id}
                        type="button"
                        onClick={() => handleSelectEnquiry(enq)}
                        className={`w-full text-left p-5 hover:bg-[#F4F7F5]/70 transition-colors cursor-pointer ${
                          selectedEnquiry?.id === enq.id ? 'bg-[#F4F7F5]' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4 mb-1.5">
                          <div>
                            <div className="font-display font-bold text-sm text-[#123324]">
                              {enq.companyName}
                            </div>
                            <div className="text-xs text-slate-500">
                              {enq.customerName} · {enq.city} · {enq.mobileNumber}
                            </div>
                          </div>
                          <span className="text-xs font-semibold uppercase tracking-wide text-[#16A34A] shrink-0">
                            {enq.status.replace('_', ' ')}
                          </span>
                        </div>
                        <div className="text-xs text-slate-700 font-medium">
                          {enq.productName} · Qty: <span className="font-mono-tabular">{enq.requiredQuantity}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5">
                {selectedEnquiry ? (
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                    <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#123324]">
                          {selectedEnquiry.companyName}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {selectedEnquiry.customerName} · {selectedEnquiry.city}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteEnquiry(selectedEnquiry.id)}
                        className="p-2 text-slate-400 hover:text-red-600 rounded-lg cursor-pointer"
                        aria-label="Delete enquiry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between gap-3">
                        <span className="text-slate-500">Product:</span>
                        <span className="font-semibold text-slate-900">{selectedEnquiry.productName}</span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-slate-500">Quantity:</span>
                        <span className="font-mono-tabular font-semibold text-slate-900">
                          {selectedEnquiry.requiredQuantity}
                        </span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-slate-500">Mobile:</span>
                        <span className="font-mono-tabular text-slate-900">{selectedEnquiry.mobileNumber}</span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-slate-500">Email:</span>
                        <span className="text-slate-900 break-all">{selectedEnquiry.email}</span>
                      </div>
                    </div>

                    <div className="bg-[#F4F7F5] border border-slate-200 rounded-lg p-3.5 text-sm text-slate-700">
                      <div className="text-xs font-semibold text-slate-500 mb-1">Customer Message</div>
                      {selectedEnquiry.message || 'No additional message provided.'}
                    </div>

                    <div className="space-y-3 pt-2 border-t border-slate-200">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Status
                        </label>
                        <select
                          value={statusDraft}
                          onChange={(e) => setStatusDraft(e.target.value as EnquiryStatus)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                        >
                          <option value="new">New</option>
                          <option value="in_review">In Review</option>
                          <option value="quoted">Quoted</option>
                          <option value="closed">Closed</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Internal Admin Notes
                        </label>
                        <textarea
                          rows={3}
                          maxLength={1000}
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="Add pricing quoted, dispatch schedule, or follow-up notes..."
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={handleSaveEnquiryUpdate}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#123324] hover:bg-[#1A4732] text-white text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save Status</span>
                        </button>
                        <a
                          href={buildWhatsAppUrl(
                            selectedEnquiry.mobileNumber,
                            `Hello ${selectedEnquiry.customerName}, regarding your enquiry at ${company.companyName} for ${selectedEnquiry.productName} (${selectedEnquiry.requiredQuantity}).`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold rounded-lg"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Reply on WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                    Select an enquiry from the list to inspect details, update status, or reply via WhatsApp.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS & SPECS */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl p-5">
              <div>
                <h2 className="font-display text-lg font-bold text-[#123324]">
                  Product Catalog & Editable Technical Specifications
                </h2>
                <p className="text-xs text-slate-500">
                  Add, edit, or delete biomass briquette products, update product imagery, and enter actual lab-tested specifications.
                </p>
              </div>
              <button
                type="button"
                onClick={startNewProduct}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#123324] hover:bg-[#1A4732] text-white text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>

            {editingProduct ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <h3 className="font-display text-xl font-bold text-[#123324]">
                    {editingProduct.name ? `Editing: ${editingProduct.name}` : 'Create New Biomass Product'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="text-sm text-slate-500 hover:text-slate-900 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      value={editingProduct.name}
                      onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                      placeholder="e.g. 90 MM Briquettes"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      URL Slug (lowercase, hyphens)
                    </label>
                    <input
                      type="text"
                      value={editingProduct.slug}
                      onChange={(e) => setEditingProduct({ ...editingProduct, slug: e.target.value })}
                      placeholder="90-mm-biomass-briquettes"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Category *
                    </label>
                    <input
                      type="text"
                      value={editingProduct.category}
                      onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Product Image URL or Studio Asset
                    </label>
                    <input
                      type="text"
                      value={editingProduct.imageUrl}
                      onChange={(e) => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm mb-2"
                    />
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) {
                          setEditingProduct({ ...editingProduct, imageUrl: e.target.value });
                        }
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-[#F4F7F5] text-xs text-slate-700"
                    >
                      <option value="">Choose from built-in factory/product photography...</option>
                      {AVAILABLE_STUDIO_IMAGES.map((img) => (
                        <option key={img.url} value={img.url}>
                          {img.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      SEO Image Alt Text
                    </label>
                    <input
                      type="text"
                      value={editingProduct.imageAlt}
                      onChange={(e) => setEditingProduct({ ...editingProduct, imageAlt: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm mb-3"
                    />
                    <div className="flex items-center gap-6">
                      <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingProduct.isActive}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, isActive: e.target.checked })
                          }
                          className="rounded border-slate-300"
                        />
                        <span>Visible on Public Website</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-600">Order:</span>
                        <input
                          type="number"
                          min={0}
                          max={1000}
                          value={editingProduct.sortOrder}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              sortOrder: Number(e.target.value) || 0,
                            })
                          }
                          className="w-20 px-2.5 py-1.5 rounded border border-slate-300 text-sm font-mono-tabular"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Short Description (Card Summary) *
                  </label>
                  <textarea
                    rows={2}
                    maxLength={300}
                    value={editingProduct.shortDescription}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, shortDescription: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Full Industrial Description *
                  </label>
                  <textarea
                    rows={4}
                    maxLength={2500}
                    value={editingProduct.fullDescription}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, fullDescription: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    WhatsApp Auto-Generated Enquiry Message
                  </label>
                  <input
                    type="text"
                    maxLength={500}
                    value={editingProduct.whatsappMessage}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, whatsappMessage: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Industrial Applications (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={editingProduct.applications.join('\n')}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        applications: e.target.value.split('\n'),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>

                {/* Editable Technical Specifications */}
                <div className="border-t border-slate-200 pt-5">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-display text-sm font-bold text-[#123324]">
                        Technical Specifications (Actual Company Data)
                      </h4>
                      <p className="text-xs text-slate-500">
                        Enter verified calorific value, moisture percentage, ash content, raw material, and capacity.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addSpecRow}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#F4F7F5] border border-slate-300 rounded-lg hover:bg-slate-200 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Spec Row</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {editingProduct.specifications.map((spec, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-3 items-center">
                        <input
                          type="text"
                          value={spec.label}
                          onChange={(e) => updateSpecRow(idx, 'label', e.target.value)}
                          placeholder="Parameter (e.g. Gross Calorific Value)"
                          className="col-span-5 px-3 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                        <input
                          type="text"
                          value={spec.value}
                          onChange={(e) => updateSpecRow(idx, 'value', e.target.value)}
                          placeholder="Actual verified value"
                          className="col-span-6 px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-tabular"
                        />
                        <button
                          type="button"
                          onClick={() => removeSpecRow(idx)}
                          className="col-span-1 flex justify-center p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                          aria-label="Remove specification row"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
                  <button
                    type="button"
                    disabled={savingProduct}
                    onClick={handleSaveProduct}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#123324] hover:bg-[#1A4732] disabled:opacity-60 text-white text-sm font-semibold rounded-lg cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{savingProduct ? 'Saving Product...' : 'Save Product to Database'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="px-5 py-3 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] bg-slate-100 border-b border-slate-200">
                        <SafeImage
                          src={product.imageUrl}
                          alt={product.imageAlt}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-5">
                        <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                          <span>{product.category}</span>
                          <span className={product.isActive ? 'text-[#16A34A] font-semibold' : 'text-amber-600 font-semibold'}>
                            {product.isActive ? 'Active' : 'Hidden'}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-[#123324] mb-2">
                          {product.name}
                        </h3>
                        <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                          {product.shortDescription}
                        </p>
                        <div className="text-xs text-slate-500 font-mono-tabular">
                          {product.specifications.length} specifications · Order #{product.sortOrder}
                        </div>
                      </div>
                    </div>
                    <div className="px-5 pb-5 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setEditingProduct(product)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#123324] hover:bg-[#1A4732] text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        <Package className="w-3.5 h-3.5" />
                        <span>Edit Product & Specs</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product.id)}
                        className="p-2.5 border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 rounded-lg cursor-pointer"
                        aria-label={`Delete ${product.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: COMPANY & WHATSAPP SETTINGS */}
        {activeTab === 'company' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-xl font-bold text-[#123324]">
              Company Details & WhatsApp Configuration
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Company Name
                </label>
                <input
                  type="text"
                  value={companyDraft.companyName}
                  onChange={(e) => setCompanyDraft({ ...companyDraft, companyName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Location Label
                </label>
                <input
                  type="text"
                  value={companyDraft.locationShort}
                  onChange={(e) =>
                    setCompanyDraft({ ...companyDraft, locationShort: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  WhatsApp Number (with country code, e.g. 919876543210)
                </label>
                <input
                  type="text"
                  value={companyDraft.whatsappNumber}
                  onChange={(e) =>
                    setCompanyDraft({ ...companyDraft, whatsappNumber: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono-tabular"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Contact Person Name
                </label>
                <input
                  type="text"
                  value={companyDraft.contactPerson || ''}
                  onChange={(e) =>
                    setCompanyDraft({ ...companyDraft, contactPerson: e.target.value })
                  }
                  placeholder="e.g. Litesh Patel"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Call Now Phone Number
                </label>
                <input
                  type="text"
                  value={companyDraft.phone}
                  onChange={(e) => setCompanyDraft({ ...companyDraft, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Business Email Address
                </label>
                <input
                  type="email"
                  value={companyDraft.email}
                  onChange={(e) => setCompanyDraft({ ...companyDraft, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Factory Address
              </label>
              <input
                type="text"
                value={companyDraft.address}
                onChange={(e) => setCompanyDraft({ ...companyDraft, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Google Maps Link URL
                </label>
                <input
                  type="url"
                  value={companyDraft.googleMapsUrl}
                  onChange={(e) =>
                    setCompanyDraft({ ...companyDraft, googleMapsUrl: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Google Maps Embed Iframe URL
                </label>
                <input
                  type="url"
                  value={companyDraft.googleMapsEmbedUrl}
                  onChange={(e) =>
                    setCompanyDraft({ ...companyDraft, googleMapsEmbedUrl: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Company Overview
                </label>
                <textarea
                  rows={3}
                  value={companyDraft.overviewText}
                  onChange={(e) =>
                    setCompanyDraft({ ...companyDraft, overviewText: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Quality Commitment
                </label>
                <textarea
                  rows={3}
                  value={companyDraft.qualityText}
                  onChange={(e) =>
                    setCompanyDraft({ ...companyDraft, qualityText: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Our Mission
                </label>
                <textarea
                  rows={3}
                  value={companyDraft.missionText}
                  onChange={(e) =>
                    setCompanyDraft({ ...companyDraft, missionText: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Our Vision
                </label>
                <textarea
                  rows={3}
                  value={companyDraft.visionText}
                  onChange={(e) =>
                    setCompanyDraft({ ...companyDraft, visionText: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={savingSettings}
              onClick={() => handleSaveSettings('company', companyDraft)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#123324] hover:bg-[#1A4732] disabled:opacity-60 text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{savingSettings ? 'Saving...' : 'Save Company & WhatsApp Settings'}</span>
            </button>
          </div>
        )}

        {/* TAB 4: WEBSITE BANNERS */}
        {activeTab === 'banners' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-xl font-bold text-[#123324]">
              Website Banners & Facility Visuals
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Hero Main Headline
                </label>
                <input
                  type="text"
                  value={bannerDraft.heroHeadline}
                  onChange={(e) =>
                    setBannerDraft({ ...bannerDraft, heroHeadline: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Hero Subtitle
                </label>
                <input
                  type="text"
                  value={bannerDraft.heroSubtitle}
                  onChange={(e) =>
                    setBannerDraft({ ...bannerDraft, heroSubtitle: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Primary CTA Label
                </label>
                <input
                  type="text"
                  value={bannerDraft.primaryCtaLabel}
                  onChange={(e) =>
                    setBannerDraft({ ...bannerDraft, primaryCtaLabel: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Secondary CTA Label
                </label>
                <input
                  type="text"
                  value={bannerDraft.secondaryCtaLabel}
                  onChange={(e) =>
                    setBannerDraft({ ...bannerDraft, secondaryCtaLabel: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Hero Factory Banner Image URL
                </label>
                <input
                  type="text"
                  value={bannerDraft.heroImageUrl}
                  onChange={(e) =>
                    setBannerDraft({ ...bannerDraft, heroImageUrl: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs mb-2"
                />
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setBannerDraft({ ...bannerDraft, heroImageUrl: e.target.value });
                  }}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-[#F4F7F5] text-xs text-slate-700 mb-2"
                >
                  <option value="">Choose built-in photo...</option>
                  {AVAILABLE_STUDIO_IMAGES.map((img) => (
                    <option key={img.url} value={img.url}>{img.label}</option>
                  ))}
                </select>
                <div className="aspect-[16/9] rounded-lg overflow-hidden border border-slate-200">
                  <SafeImage src={bannerDraft.heroImageUrl} alt="Hero banner preview" className="w-full h-full object-cover" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Process Facility Image URL
                </label>
                <input
                  type="text"
                  value={bannerDraft.processImageUrl}
                  onChange={(e) =>
                    setBannerDraft({ ...bannerDraft, processImageUrl: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs mb-2"
                />
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setBannerDraft({ ...bannerDraft, processImageUrl: e.target.value });
                  }}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-[#F4F7F5] text-xs text-slate-700 mb-2"
                >
                  <option value="">Choose built-in photo...</option>
                  {AVAILABLE_STUDIO_IMAGES.map((img) => (
                    <option key={img.url} value={img.url}>{img.label}</option>
                  ))}
                </select>
                <div className="aspect-[16/9] rounded-lg overflow-hidden border border-slate-200">
                  <SafeImage src={bannerDraft.processImageUrl} alt="Process visual preview" className="w-full h-full object-cover" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Quality & Dispatch Image URL
                </label>
                <input
                  type="text"
                  value={bannerDraft.qualityImageUrl}
                  onChange={(e) =>
                    setBannerDraft({ ...bannerDraft, qualityImageUrl: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs mb-2"
                />
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setBannerDraft({ ...bannerDraft, qualityImageUrl: e.target.value });
                  }}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-[#F4F7F5] text-xs text-slate-700 mb-2"
                >
                  <option value="">Choose built-in photo...</option>
                  {AVAILABLE_STUDIO_IMAGES.map((img) => (
                    <option key={img.url} value={img.url}>{img.label}</option>
                  ))}
                </select>
                <div className="aspect-[16/9] rounded-lg overflow-hidden border border-slate-200">
                  <SafeImage src={bannerDraft.qualityImageUrl} alt="Quality bay preview" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-5">
              <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 mb-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bannerDraft.showAnnouncement}
                  onChange={(e) =>
                    setBannerDraft({ ...bannerDraft, showAnnouncement: e.target.checked })
                  }
                />
                <span>Show Top Announcement Strip</span>
              </label>
              <input
                type="text"
                value={bannerDraft.announcementText}
                onChange={(e) =>
                  setBannerDraft({ ...bannerDraft, announcementText: e.target.value })
                }
                placeholder="Announcement message..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <button
              type="button"
              disabled={savingSettings}
              onClick={() => handleSaveSettings('banner', bannerDraft)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#123324] hover:bg-[#1A4732] disabled:opacity-60 text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{savingSettings ? 'Saving...' : 'Save Website Banners'}</span>
            </button>
          </div>
        )}

        {/* TAB 5: SEO & BLOGSPOT EXPORT */}
        {activeTab === 'seo' && (
          <div className="space-y-8">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-xl font-bold text-[#123324]">
                SEO Metadata & Open Graph Configuration
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    SEO Meta Title
                  </label>
                  <input
                    type="text"
                    value={seoDraft.metaTitle}
                    onChange={(e) => setSeoDraft({ ...seoDraft, metaTitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Canonical Base URL (optional, e.g. https://marutibioenergy.blogspot.com)
                  </label>
                  <input
                    type="text"
                    value={seoDraft.canonicalUrl}
                    onChange={(e) => setSeoDraft({ ...seoDraft, canonicalUrl: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  SEO Meta Description
                </label>
                <textarea
                  rows={2}
                  value={seoDraft.metaDescription}
                  onChange={(e) => setSeoDraft({ ...seoDraft, metaDescription: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Target Keywords
                </label>
                <textarea
                  rows={2}
                  value={seoDraft.keywords}
                  onChange={(e) => setSeoDraft({ ...seoDraft, keywords: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <button
                type="button"
                disabled={savingSettings}
                onClick={() => handleSaveSettings('seo', seoDraft)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#123324] hover:bg-[#1A4732] disabled:opacity-60 text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{savingSettings ? 'Saving...' : 'Save SEO Settings'}</span>
              </button>
            </div>

            {/* Blogspot / Blogger Export Section */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#16A34A] uppercase tracking-wider mb-1">
                    <Code2 className="w-4 h-4" />
                    <span>Blogger / Blogspot.com Upload Ready</span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#123324]">
                    Export Self-Contained HTML for Blogspot.com
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Copy or download this self-contained HTML snippet (with inline styles, live products, specifications, and WhatsApp enquiry links) and paste it directly into a Blogger Page/Post (HTML View) or HTML/JavaScript gadget on blogspot.com.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyBlogspot}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#123324] hover:bg-[#1A4732] text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    {copiedBlogspot ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedBlogspot ? 'Copied HTML' : 'Copy Blogspot HTML'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadBlogspot}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download .html</span>
                  </button>
                </div>
              </div>

              <textarea
                readOnly
                rows={12}
                value={blogspotHtml}
                className="w-full p-4 rounded-lg border border-slate-200 bg-slate-50 font-mono text-xs text-slate-700"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
