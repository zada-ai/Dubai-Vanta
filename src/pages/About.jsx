import React from 'react';
import { Link } from 'react-router-dom';
import Breadcrumb from '../components/Breadcrumb';
import { useApp } from '../context/AppContext';
import {
  RiArrowRightLine,
  RiCompass3Line,
  RiFileList2Line,
  RiPriceTag3Line,
  RiSmartphoneLine,
  RiHeartPulseLine,
  RiHome4Line
} from 'react-icons/ri';

// Icons follow the order of the content: values (purpose, information, value), collections
const VALUE_ICONS = [RiCompass3Line, RiFileList2Line, RiPriceTag3Line];
const COLLECTION_ICONS = [RiSmartphoneLine, RiHeartPulseLine, RiHome4Line];

const Label = ({ children }) =>
  children ? (
    <span className="text-xs font-bold tracking-widest text-primary-600 dark:text-primary-400 uppercase">{children}</span>
  ) : null;

// About page. All text is edited in Admin > Pages > About (defaults: src/data/pageContentDefaults.js).
const About = () => {
  const { pageContent } = useApp();
  const c = pageContent.about;
  // A blank line in the admin text starts a new paragraph
  const paragraphs = String(c.storyText || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const values = Array.isArray(c.values) ? c.values : [];
  const collections = Array.isArray(c.collections) ? c.collections.filter((x) => x && x.title) : [];
  const team = Array.isArray(c.team) ? c.team.filter((m) => m && m.name) : [];

  return (
    <div className="flex flex-col gap-12 md:gap-16 py-2">
      {/* Breadcrumb + banner (H1) */}
      <div>
        <Breadcrumb items={[{ name: 'About Us', path: '/about' }]} />
        <div className="relative overflow-hidden rounded-3xl min-h-44 md:min-h-56 flex items-center bg-slate-900 text-white mb-4">
          {c.bannerImage && (
            <img src={c.bannerImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-45" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent" />
          <div className="relative z-10 px-6 md:px-12 py-8 text-left">
            {c.bannerLabel && (
              <span className="inline-block mb-2 text-[11px] font-bold tracking-[0.2em] uppercase text-[#D9A441]">
                {c.bannerLabel}
              </span>
            )}
            <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-2">{c.bannerTitle}</h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-md font-medium leading-relaxed">{c.bannerSubtitle}</p>
          </div>
        </div>
      </div>

      {/* Our story */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center text-left">
        <div className="flex flex-col gap-4">
          <Label>{c.storyLabel}</Label>
          <h2 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white leading-tight">{c.storyTitle}</h2>
          {paragraphs.map((p, i) => (
            <p key={i} className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed whitespace-pre-line">
              {p}
            </p>
          ))}
        </div>
        {c.storyImage && (
          <div className="h-[280px] md:h-[380px] rounded-3xl overflow-hidden shadow-md bg-slate-100 dark:bg-slate-900">
            <img src={c.storyImage} alt="" className="w-full h-full object-cover" loading="lazy" />
          </div>
        )}
      </section>

      {/* Our collections: each card links to its category page */}
      {collections.length > 0 && (
        <section className="flex flex-col gap-6 text-left">
          <div>
            <Label>{c.collectionsLabel}</Label>
            <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1">{c.collectionsTitle}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {collections.map((item, i) => {
              const Icon = COLLECTION_ICONS[i % COLLECTION_ICONS.length];
              const body = (
                <>
                  <div className="p-3 bg-[#35152F] text-[#D9A441] rounded-xl w-fit mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed whitespace-pre-line">{item.text}</p>
                  {item.link && (
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary-600 dark:text-primary-400">
                      Shop this collection <RiArrowRightLine className="w-4 h-4" />
                    </span>
                  )}
                </>
              );
              const cardClass =
                'flex flex-col p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl shadow-xs';
              return item.link ? (
                <Link key={i} to={item.link} className={`${cardClass} hover:shadow-md hover:border-primary-300 transition`}>
                  {body}
                </Link>
              ) : (
                <div key={i} className={cardClass}>
                  {body}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Mission and values */}
      <section className="flex flex-col gap-6 text-left">
        <div className="max-w-3xl">
          <Label>{c.valuesLabel}</Label>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1">{c.valuesTitle}</h2>
          {c.mission && (
            <p className="mt-3 text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">{c.mission}</p>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {values.map((v, i) => {
            const Icon = VALUE_ICONS[i % VALUE_ICONS.length];
            return (
              <div key={i} className="p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl shadow-xs">
                <div className="p-3 bg-primary-50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400 rounded-xl w-fit mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-2">{v.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed whitespace-pre-line">{v.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Team (only when real members are added in the admin) */}
      {team.length > 0 && (
        <section className="flex flex-col gap-6 text-left">
          <div>
            <Label>{c.teamLabel}</Label>
            <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1">{c.teamTitle}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((member) => (
              <div key={member.name} className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-xs">
                <div className="aspect-square bg-slate-100 dark:bg-slate-950 overflow-hidden flex items-center justify-center">
                  {member.image ? (
                    <img src={member.image} alt={member.name} className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <span className="text-5xl font-black text-slate-300 dark:text-slate-700">{member.name.charAt(0)}</span>
                  )}
                </div>
                <div className="p-5 flex flex-col items-start">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{member.name}</h3>
                  <span className="text-[10px] uppercase font-bold text-primary-600 mt-0.5 mb-3">{member.role}</span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Closing call to action */}
      {c.ctaTitle && (
        <section className="rounded-3xl bg-gradient-to-r from-[#35152F] via-[#A83E68] to-[#D9A441] px-6 md:px-12 py-10 md:py-12 text-left text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl md:text-3xl font-black tracking-tight">{c.ctaTitle}</h2>
            {c.ctaText && <p className="mt-2 text-sm md:text-base text-white/85 leading-relaxed">{c.ctaText}</p>}
          </div>
          {c.ctaButton && (
            <Link
              to={c.ctaLink || '/shop'}
              className="shrink-0 inline-flex items-center gap-2 rounded-full bg-white text-[#35152F] px-6 py-3 text-sm md:text-base font-extrabold shadow-lg hover:bg-[#F7F5F1] transition"
            >
              {c.ctaButton} <RiArrowRightLine className="w-4 h-4" />
            </Link>
          )}
        </section>
      )}
    </div>
  );
};

export default About;
