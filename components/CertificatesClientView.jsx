"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import SiteLayout from './SiteLayout';
import FadeUp from './FadeUp';
import BreadcrumbJsonLd from './BreadcrumbJsonLd';
import PagePagination from './PagePagination';

export default function CertificatesClientView({ certificates, jsonLd }) {
  const [selectedImage, setSelectedImage] = useState(null);

  // Background warm-up of certificate images into browser memory cache
  useEffect(() => {
    if (typeof window !== 'undefined' && Array.isArray(certificates)) {
      certificates.forEach((cert) => {
        if (cert.img) {
          const img = new window.Image();
          img.src = cert.img;
        }
      });
    }
  }, [certificates]);

  return (
    <SiteLayout selectedImage={selectedImage} setSelectedImage={setSelectedImage}>
      {({ theme, isDark }) => (
        <>
          <BreadcrumbJsonLd items={[{ name: 'Home', path: '/' }, { name: 'Certificates', path: '/certificates' }]} />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
          />

          <FadeUp>
            <section id="certificates" className={`pt-36 sm:pt-40 subpage-container pb-24 px-4 sm:px-8 lg:px-12 w-full ${theme.bg}`}>
              <div className="max-w-7xl mx-auto w-full">
                <div className="mb-10 max-w-[750px]">
                  <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-semibold mb-4 flex items-center gap-3.5 text-[#0F172A] dark:text-[#F9FAFB] tracking-tight">
                    <span className="text-[#065F46] dark:text-[#34D399]">/</span> Certificates
                  </h1>
                  <p className="text-[17px] sm:text-[18px] leading-[1.7] text-[#334155] dark:text-[#A7B0BE]">
                    Verified technical certifications, masterclasses, and specialized credentials completed by Dipesh Sapkota across graphic design, motion graphics, DaVinci Resolve color science, and web development technologies.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  {certificates.map((cert, idx) => (
                    <button
                      type="button"
                      aria-label={`Open certificate: ${cert.title}, issued by ${cert.org}`}
                      key={cert.id}
                      className="photo-skeleton group relative w-full aspect-[7/5] rounded-xl overflow-hidden border border-[#CBD5E1] dark:border-[#222933] bg-white dark:bg-[#0F1216] shadow-sm hover:shadow-md cursor-pointer transition-shadow"
                      onClick={() => setSelectedImage({
                        src: cert.img,
                        title: cert.title,
                        org: cert.org,
                        desc: `Issued by ${cert.org}`,
                        subtitle: `${cert.org} • ${cert.skills || cert.category || 'Verified Credential'}`,
                        isCertificate: true,
                        items: certificates.map((c) => ({
                          src: c.img,
                          title: c.title,
                          org: c.org,
                          desc: `Issued by ${c.org}`,
                          subtitle: `${c.org} • ${c.skills || c.category || 'Verified Credential'}`,
                          isCertificate: true,
                        })),
                        index: idx,
                      })}
                    >
                      <Image
                        src={cert.img}
                        alt={`Certificate for ${cert.title} issued by ${cert.org}`}
                        width="640"
                        height="457"
                        loading="lazy"
                        decoding="async"
                        unoptimized={true}
                        className="w-full h-full object-cover smooth-img-zoom"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex flex-col justify-between p-4 sm:p-6">
                        <div className="self-end w-8 h-8 rounded-full bg-[#065F46] dark:bg-[#34D399] text-white dark:text-[#090B0E] flex items-center justify-center shadow-sm">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" /></svg>
                        </div>
                        <p className="text-[#F9FAFB] text-xs sm:text-sm font-semibold text-center">
                          {cert.title}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>

                <PagePagination 
                  prev={{ label: 'Engineering Articles', path: '/blog' }} 
                  next={{ label: 'Resume & Journey', path: '/resume' }} 
                />
              </div>
            </section>
          </FadeUp>
        </>
      )}
    </SiteLayout>
  );
}

