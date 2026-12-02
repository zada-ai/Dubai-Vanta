import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { FAQ_CATEGORIES } from '../data/pageContentDefaults';
import Breadcrumb from '../components/Breadcrumb';
import { RiQuestionLine } from 'react-icons/ri';

const FAQ = () => {
  const { pageContent } = useApp();
  const c = pageContent.faq;
  const faqs = Array.isArray(c.items) ? c.items : [];
  // FAQPage structured data (task D9): every question with a visible answer
  useEffect(() => {
    const answered = faqs.filter((q) => q.question?.trim() && q.answer?.trim());
    if (answered.length === 0) return undefined;
    const tag = document.createElement('script');
    tag.type = 'application/ld+json';
    tag.id = 'faq-schema-jsonld';
    tag.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: answered.map((q) => ({
        '@type': 'Question',
        name: q.question.trim(),
        acceptedAnswer: { '@type': 'Answer', text: q.answer.trim() }
      }))
    });
    document.getElementById('faq-schema-jsonld')?.remove();
    document.head.appendChild(tag);
    return () => tag.remove();
  }, [faqs]);

  // Group FAQs by category
  const categories = FAQ_CATEGORIES;

  const getFaqsByCategory = (cat) => {
    return faqs.filter((faq) => faq.category === cat);
  };

  return (
    <div className="flex flex-col gap-4 py-2">
      {/* Page Breadcrumb */}
      <div>
        <Breadcrumb items={[{ name: 'FAQs', path: '/faq' }]} />
        {/* Premium FAQ Header Banner */}
        <div className="relative overflow-hidden rounded-3xl h-44 md:h-56 flex items-center bg-slate-900 text-white mb-4">
          <img 
            src={c.bannerImage} 
            alt="FAQ support cover" 
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent" />
          <div className="relative z-10 px-6 md:px-12 text-left">
            <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-2">{c.bannerTitle}</h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-md font-medium leading-relaxed">
              {c.bannerSubtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Accordion Layout divided by Category */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-4 text-left">
        {/* Quick sidebar intro (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="p-6 bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl">
            <RiQuestionLine className="w-10 h-10 text-primary-600 mb-4" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{c.helpTitle}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
              {c.helpText}
            </p>
            <a
              href="/contact"
              className="inline-flex items-center justify-center w-full py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-bold hover:bg-slate-800 text-sm transition-colors cursor-pointer"
            >
              Contact Support
            </a>
          </div>
        </div>

        {/* FAQs Accordions list (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          {Object.entries(categories).map(([catKey, catName]) => {
            const catFaqs = getFaqsByCategory(catKey);
            if (catFaqs.length === 0) return null;

            return (
              <div key={catKey} className="flex flex-col gap-3">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1 pl-2">
                  {catName}
                </h3>
                <div className="flex flex-col gap-3">
                  {catFaqs.map((faq) => {
                    return (
                      <div
                        key={faq.id}
                        className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-xs"
                      >
                        {/* Question */}
                        <h4 className="p-4 md:p-5 pb-3 md:pb-3 text-sm font-bold text-slate-800 dark:text-slate-100">
                          {faq.question}
                        </h4>

                        {/* Answer: always visible, so readers and Google see it without clicking */}
                        <div className="px-4 md:px-5 pb-4 md:pb-5">
                          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium whitespace-pre-line">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FAQ;
