import { useCallback, useEffect, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { AdminDashboard } from './components/AdminDashboard';
import { ContactPage } from './components/ContactPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { ProcessPage } from './components/ProcessPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { ProductsPage } from './components/ProductsPage';
import { SeoHead } from './components/SeoHead';
import {
  DEFAULT_BANNER_SETTINGS,
  DEFAULT_COMPANY_SETTINGS,
  DEFAULT_PRODUCTS,
  DEFAULT_SEO_SETTINGS,
} from './data/defaults';
import { fetchPublicCatalogAndSettings } from './services/firestoreService';
import type {
  BannerSettings,
  CompanySettings,
  Product,
  RoutePath,
  SeoSettings,
} from './types';

function parseLocationToRoute(pathname: string): RoutePath {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '') return { page: 'home' };
  if (clean === '/products') return { page: 'products' };
  if (clean.startsWith('/products/')) {
    return { page: 'product-detail', slug: clean.replace('/products/', '') };
  }
  if (clean === '/about') return { page: 'about' };
  if (clean === '/process') return { page: 'process' };
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/admin') return { page: 'admin' };
  return { page: 'home' };
}

function routeToPath(route: RoutePath): string {
  switch (route.page) {
    case 'home':
      return '/';
    case 'products':
      return '/products';
    case 'product-detail':
      return `/products/${route.slug}`;
    case 'about':
      return '/about';
    case 'process':
      return '/process';
    case 'contact':
      return '/contact';
    case 'admin':
      return '/admin';
  }
}

export default function App() {
  const [route, setRoute] = useState<RoutePath>(() =>
    parseLocationToRoute(window.location.pathname)
  );
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [company, setCompany] = useState<CompanySettings>(DEFAULT_COMPANY_SETTINGS);
  const [banner, setBanner] = useState<BannerSettings>(DEFAULT_BANNER_SETTINGS);
  const [seo, setSeo] = useState<SeoSettings>(DEFAULT_SEO_SETTINGS);
  const [fromFirestore, setFromFirestore] = useState(false);

  const loadData = useCallback(async () => {
    const data = await fetchPublicCatalogAndSettings();
    setProducts(data.products);
    setCompany(data.company);
    setBanner(data.banner);
    setSeo(data.seo);
    setFromFirestore(data.fromFirestore);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseLocationToRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigate = (nextRoute: RoutePath) => {
    const targetPath = routeToPath(nextRoute);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      <SeoHead seo={seo} company={company} products={products} route={route} />
      <div className="min-h-screen flex flex-col bg-white text-slate-900">
        <Header
          company={company}
          banner={banner}
          route={route}
          onNavigate={handleNavigate}
        />

        <main className="flex-1">
          {route.page === 'home' && (
            <HomePage
              products={products}
              company={company}
              banner={banner}
              onNavigate={handleNavigate}
            />
          )}
          {route.page === 'products' && (
            <ProductsPage
              products={products}
              company={company}
              onNavigate={handleNavigate}
            />
          )}
          {route.page === 'product-detail' && (
            <ProductDetailPage
              product={products.find((p) => p.slug === route.slug)}
              allProducts={products}
              company={company}
              onNavigate={handleNavigate}
            />
          )}
          {route.page === 'about' && (
            <AboutPage
              company={company}
              banner={banner}
              onNavigate={handleNavigate}
            />
          )}
          {route.page === 'process' && (
            <ProcessPage
              company={company}
              banner={banner}
              onNavigate={handleNavigate}
            />
          )}
          {route.page === 'contact' && (
            <ContactPage
              company={company}
              products={products}
              preselectedProduct={route.preselectedProduct}
            />
          )}
          {route.page === 'admin' && (
            <AdminDashboard
              products={products}
              company={company}
              banner={banner}
              seo={seo}
              fromFirestore={fromFirestore}
              onRefreshPublicData={loadData}
              onNavigate={handleNavigate}
            />
          )}
        </main>

        <Footer company={company} products={products} onNavigate={handleNavigate} />

        {route.page !== 'admin' && (
          <FloatingWhatsApp
            whatsappNumber={company.whatsappNumber}
            companyName={company.companyName}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}
