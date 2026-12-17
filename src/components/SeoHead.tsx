import { useEffect } from 'react';
import type { CompanySettings, Product, RoutePath, SeoSettings } from '../types';

interface SeoHeadProps {
  seo: SeoSettings;
  company: CompanySettings;
  products: Product[];
  route: RoutePath;
}

export function SeoHead({ seo, company, products, route }: SeoHeadProps) {
  useEffect(() => {
    let pageTitle = seo.metaTitle;
    let pageDescription = seo.metaDescription;

    if (route.page === 'products') {
      pageTitle = `Biomass Briquette Products | ${company.companyName}`;
      pageDescription =
        'Explore 90 MM Biomass Briquettes, 16 MM Biomass Briquettes, and 8 MM Biomass Briquettes manufactured in Gujarat, India for industrial boilers.';
    } else if (route.page === 'product-detail') {
      const product = products.find((p) => p.slug === route.slug);
      if (product) {
        pageTitle = `${product.name} | ${company.companyName}`;
        pageDescription = product.shortDescription;
      }
    } else if (route.page === 'about') {
      pageTitle = `About Us | ${company.companyName} – Gujarat, India`;
      pageDescription = company.overviewText;
    } else if (route.page === 'process') {
      pageTitle = `Manufacturing Process | ${company.companyName}`;
      pageDescription =
        '6-stage biomass briquette manufacturing process from raw material collection and drying to high-pressure compaction and dispatch.';
    } else if (route.page === 'contact') {
      pageTitle = `Contact & Enquiry | ${company.companyName}`;
      pageDescription = `Request industrial biomass briquette pricing, bulk supply availability, and delivery details from ${company.companyName} in Gujarat.`;
    } else if (route.page === 'admin') {
      pageTitle = `Admin Console | ${company.companyName}`;
    }

    document.title = pageTitle;

    const setMeta = (selector: string, attr: string, value: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        if (selector.includes('name=')) {
          const nameVal = selector.match(/name="([^"]+)"/)?.[1];
          if (nameVal) el.setAttribute('name', nameVal);
        } else if (selector.includes('property=')) {
          const propVal = selector.match(/property="([^"]+)"/)?.[1];
          if (propVal) el.setAttribute('property', propVal);
        }
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };

    setMeta('meta[name="description"]', 'content', pageDescription);
    setMeta('meta[name="keywords"]', 'content', seo.keywords);
    setMeta('meta[property="og:title"]', 'content', pageTitle);
    setMeta('meta[property="og:description"]', 'content', pageDescription);
    setMeta('meta[property="og:image"]', 'content', seo.ogImageUrl);
    setMeta('meta[name="twitter:title"]', 'content', pageTitle);
    setMeta('meta[name="twitter:description"]', 'content', pageDescription);

    const canonicalHref = seo.canonicalUrl
      ? `${seo.canonicalUrl.replace(/\/$/, '')}${window.location.pathname}`
      : `${window.location.origin}${window.location.pathname}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalHref);

    const schemaScript = document.getElementById('mbe-schema-org');
    if (schemaScript) {
      const schemaPayload = {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: company.companyName,
        description: company.overviewText,
        email: company.email,
        telephone: company.phone,
        address: {
          '@type': 'PostalAddress',
          streetAddress: company.address,
          addressRegion: 'Gujarat',
          addressCountry: 'IN',
        },
        makesOffer: products
          .filter((p) => p.isActive)
          .map((p) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Product',
              name: p.name,
              description: p.shortDescription,
              category: p.category,
            },
          })),
      };
      schemaScript.textContent = JSON.stringify(schemaPayload);
    }
  }, [seo, company, products, route]);

  return null;
}
