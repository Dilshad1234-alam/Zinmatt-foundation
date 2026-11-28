import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { defaultAboutConfig } from '../lib/defaultAboutConfig';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Container from '../components/ui/Container';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import GradientIconBox from '../components/ui/GradientIconBox';
import SectionHeader from '../components/ui/SectionHeader';
import MobileCardCarousel from '../components/ui/MobileCardCarousel';
import SmoothImage from '../components/ui/SmoothImage';
import {
  Heart,
  Eye,
  HeartHandshake,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Award,
  Target,
  CheckCircle2,
  Download,
  FileText,
  TrendingUp,
  BookOpen,
  MapPin,
  Compass,
  Layers,
  Sprout,
} from 'lucide-react';

const EMPTY_ABOUT_CONFIG = defaultAboutConfig;

export default function AboutUs() {
  const [aboutConfig, setAboutConfig] = useState(() => {
    try {
      const cached = localStorage.getItem('zinmatt_about_page_config');
      if (
        cached &&
        !cached.includes('photo-1580582932707') &&
        !cached.includes('photo-1503676260728') &&
        !cached.includes('photo-1576765608535') &&
        !cached.includes('photo-1542601906990') &&
        !cached.includes('11445244')
      ) {
        return { ...EMPTY_ABOUT_CONFIG, ...JSON.parse(cached) };
      }
      return EMPTY_ABOUT_CONFIG;
    } catch {
      return EMPTY_ABOUT_CONFIG;
    }
  });

  useEffect(() => {
    let isMounted = true;
    api
      .get('/api/about-config')
      .then((res) => {
        const c = res?.config || res?.data?.config;
        if (isMounted && c) {
          setAboutConfig((prev) => ({
            ...prev,
            ...c,
            hero: { ...prev?.hero, ...(c.hero || {}) },
            philosophy: { ...prev?.philosophy, ...(c.philosophy || {}) },
            milestonesSection: { ...prev?.milestonesSection, ...(c.milestonesSection || {}) },
            actionPillarsSection: { ...prev?.actionPillarsSection, ...(c.actionPillarsSection || {}) },
            governance: { ...prev?.governance, ...(c.governance || {}) },
            teamSection: { ...prev?.teamSection, ...(c.teamSection || {}) },
            bottomCta: { ...prev?.bottomCta, ...(c.bottomCta || {}) },
          }));
          try {
            localStorage.setItem('zinmatt_about_page_config', JSON.stringify(c));
          } catch {}
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  // Icon Resolver
  const resolveIcon = (iconName, fallback = Sparkles) => {
    if (!iconName) return fallback;
    if (typeof iconName !== 'string') return iconName;
    const map = {
      Eye,
      Target,
      HeartHandshake,
      ShieldCheck,
      Sparkles,
      BookOpen,
      TrendingUp,
      Award,
      CheckCircle2,
      Heart,
      Compass,
      Layers,
      Sprout,
    };
    return map[iconName] || fallback;
  };

  // Section safe accessors
  const hero = aboutConfig.hero || {};
  const philosophy = aboutConfig.philosophy || {};
  const philosophyCards = Array.isArray(philosophy.cards) ? philosophy.cards : [];

  const milestonesSection = aboutConfig.milestonesSection || {};
  const milestones = Array.isArray(milestonesSection.milestones) ? milestonesSection.milestones : [];

  const actionPillarsSection = aboutConfig.actionPillarsSection || {};
  const pillars = Array.isArray(actionPillarsSection.pillars) ? actionPillarsSection.pillars : [];

  const governance = aboutConfig.governance || {};
  const complianceCards = Array.isArray(governance.complianceCards) ? governance.complianceCards : [];

  const teamSection = aboutConfig.teamSection || {};
  const teamMembers = Array.isArray(teamSection.teamMembers) ? teamSection.teamMembers : [];

  const bottomCta = aboutConfig.bottomCta || {};

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex flex-col font-sans antialiased text-[#666666] selection:bg-[#FFF0E8] selection:text-[#FB7336] overflow-x-hidden w-full">
      {/* Navbar */}
      <Navbar />

      <main className="flex-1 w-full overflow-x-hidden">
        {/* ========================================================================= */}
        {/* 1. TOP HERO: CENTERED EDITORIAL HEADER + WIDE PHOTO (#FFF9F5)              */}
        {/* ========================================================================= */}
        <section className="w-full bg-[#FFF9F5] pt-5 pb-3 sm:pt-5 sm:pb-4 border-b border-[#EEEEEE]">
          <Container size="full" className="px-4 sm:px-6 lg:px-8">
            {/* Centered Editorial Header */}
            <div className="text-center max-w-4xl mx-auto space-y-3 sm:space-y-4 mb-6 sm:mb-8">
              {/* Bold Arial H1 */}
              <h1 className="font-['Arial',_Helvetica,_sans-serif] text-[#242424] font-bold text-3xl sm:text-4xl lg:text-[46px] leading-tight tracking-tight">
                {hero.headline || 'Creating Opportunities. Spreading Hope.'}
              </h1>

              {/* Concise Inter Subtitle */}
              <p className="font-sans text-[#666666] text-sm sm:text-base lg:text-[17px] leading-relaxed max-w-3xl mx-auto">
                {hero.subheadline || hero.story || ''}
              </p>
            </div>

            {/* Full-Width Wide Rounded Classroom/Community Photograph */}
            <div className="relative rounded-xl overflow-hidden shadow-lg border border-[#EEEEEE] bg-[#FFF9F5] w-full">
              <SmoothImage
                src={hero.bannerImageUrl || hero.imageUrl}
                alt={hero.headline || 'About ZINMATT Foundation'}
                priority={true}
                fallbackSrc="https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200"
                containerClassName="w-full h-[300px] sm:h-[400px] md:h-[480px] lg:h-[560px] xl:h-[600px] rounded-xl"
              />
            </div>
          </Container>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 2: OUR VISION, MISSION & GUIDING PHILOSOPHY (#FFFFFF)              */}
        {/* ========================================================================= */}
        <section className="w-full pt-4 sm:pt-6 lg:pt-8 pb-4 sm:pb-5 lg:pb-6 bg-[#FFFFFF]">
          <Container>
            <SectionHeader
              tag={philosophy.pillTag || 'ORGANIZATIONAL ARCHITECTURE'}
              title={philosophy.heading || 'Our Vision, Mission & Guiding Philosophy'}
              subtitle={
                philosophy.subheading ||
                'A structured blueprint balancing ambitious long-term systemic transformation with day-to-day compassion, transparency, and accountability.'
              }
              align="center"
            />

            <MobileCardCarousel
              items={philosophyCards}
              desktopGridClassName="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-6 w-full"
              renderItem={(item) => {
                const IconComponent = resolveIcon(item.icon, Eye);
                return (
                  <Card
                    key={item.id}
                    surface="white"
                    className="p-6 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between border border-[#EEEEEE] h-full"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <GradientIconBox icon={IconComponent} size="md" />
                        <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#FB7336] bg-[#FFF0E8] px-2.5 py-1 rounded-full">
                          {item.tag || item.badge}
                        </span>
                      </div>

                      <h3 className="font-['Arial',_Helvetica,_sans-serif] text-lg sm:text-xl font-bold text-[#242424]">
                        {item.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-5">
                      <div className="w-full h-px bg-[#EEEEEE] mb-3.5" />
                      <Link
                        to={item.linkTo || '/our-initiatives'}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#FB7336] hover:text-[#e05e24] group transition-colors"
                      >
                        <span>{item.linkText || item.linkLabel || 'Learn More'}</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </Card>
                );
              }}
            />
          </Container>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 3: HOW IT ALL BEGAN (#FFF9F5 Milestones & Evolution)              */}
        {/* ========================================================================= */}
        <section className="w-full py-5 sm:py-6 lg:py-7 bg-[#FFF9F5] border-y border-[#EEEEEE]">
          <Container>
            {/* Centered Section Header with Fieldwork Badge */}
            <div className="text-center max-w-3xl mx-auto mb-4 sm:mb-5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0E8] border border-[#FB7336]/20 text-[#FB7336] text-xs font-semibold tracking-wider uppercase mb-2 select-none">
                <span>{milestonesSection.pillTag || 'MILESTONES & EVOLUTION'}</span>
              </div>
              <h2 className="font-['Arial',_Helvetica,_sans-serif] text-[#242424] font-bold text-3xl sm:text-[36px] lg:text-[40px] leading-tight tracking-tight">
                {milestonesSection.heading || 'How It All Began'}
              </h2>
              <p className="font-sans text-[#666666] text-sm sm:text-base leading-relaxed mt-2 max-w-2xl mx-auto">
                {milestonesSection.subheading ||
                  'From an informal weekend teaching circle under a banyan tree to a multi-state humanitarian initiative reaching tens of thousands.'}
              </p>

              {/* Centered Pill Badge */}
              {milestonesSection.highlightPill && (
                <div className="mt-3 inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border border-[#EEEEEE] shadow-sm select-none">
                  <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241] animate-pulse" />
                  <span className="font-['Arial'] font-bold text-xs sm:text-sm text-[#242424]">
                    {milestonesSection.highlightPill}
                  </span>
                </div>
              )}
            </div>

            {/* 4-Column Timeline Cards */}
            <MobileCardCarousel
              items={milestones}
              desktopGridClassName="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-6 w-full"
              renderItem={(item) => (
                <Card
                  key={item.id}
                  surface="white"
                  className="p-6 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between border border-[#EEEEEE] relative overflow-hidden h-full"
                >
                  <div className="space-y-3.5">
                    {/* Top Row: Year + Phase Badge */}
                    <div className="flex items-center justify-between">
                      <span className="font-['Arial'] font-bold text-2xl sm:text-3xl bg-gradient-to-r from-[#FB7336] to-[#FCC241] bg-clip-text text-transparent">
                        {item.year}
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#FB7336] bg-[#FFF0E8] px-2.5 py-0.5 rounded-full">
                        {item.phase}
                      </span>
                    </div>

                    <h3 className="font-['Arial',_Helvetica,_sans-serif] text-lg font-bold text-[#242424] pt-1">
                      {item.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Bottom Milestone Summary */}
                  <div className="pt-4 mt-4 border-t border-[#EEEEEE]/80">
                    <div className="text-[11px] sm:text-xs font-semibold text-[#FB7336] flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0 text-[#FB7336]" />
                      <span>{item.metric || item.footerStat}</span>
                    </div>
                  </div>
                </Card>
              )}
            />
          </Container>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 4: ACTION PILLARS DRIVING MEASURABLE CHANGE (#FFFFFF)              */}
        {/* ========================================================================= */}
        <section className="w-full pt-6 sm:pt-8 pb-3 sm:pb-4 lg:pb-4 bg-[#FFFFFF]">
          <Container>
            <SectionHeader
              tag={actionPillarsSection.pillTag || 'ACTION PILLARS'}
              title={actionPillarsSection.heading || 'Action Pillars Driving Measurable Change'}
              subtitle={
                actionPillarsSection.subheading ||
                'Holistic, interconnected grassroots programs designed to lift families out of despair and create enduring dignity.'
              }
              align="center"
            />

            <MobileCardCarousel
              items={pillars}
              desktopGridClassName="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 w-full"
              renderItem={(pillar) => {
                const bulletList =
                  pillar.bullets && pillar.bullets.length > 0
                    ? pillar.bullets
                    : [pillar.bullet1, pillar.bullet2].filter(Boolean);

                const progressPct =
                  typeof pillar.progressPercent === 'string' && pillar.progressPercent.includes('%')
                    ? pillar.progressPercent
                    : `${pillar.progressPercent || 90}%`;

                return (
                  <Card
                    key={pillar.id}
                    surface="white"
                    padding="none"
                    className="rounded-2xl border border-[#EEEEEE] shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between h-full"
                  >
                    <div>
                      {/* Top Landscape Image with Floating Pillar Badge */}
                      <div className="relative h-48 sm:h-52 md:h-56 w-full bg-[#FFF9F5] overflow-hidden">
                        <SmoothImage
                          src={pillar.image || pillar.imageUrl}
                          alt={pillar.title || 'Pillar photo'}
                          fallbackSrc="https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200"
                          containerClassName="w-full h-full"
                          className="transition-transform duration-500 hover:scale-105"
                        />
                        {/* Top-Left Floating Badge */}
                        <div className="absolute top-3 left-3 inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/95 backdrop-blur-md shadow-md border border-[#EEEEEE]">
                          <span className="font-['Arial'] font-bold text-[11px] bg-gradient-to-r from-[#FB7336] to-[#FCC241] bg-clip-text text-transparent">
                            {pillar.number || pillar.pillarTag || 'Pillar'}
                          </span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-4 space-y-2">
                        <h3 className="font-['Arial',_Helvetica,_sans-serif] text-base font-bold text-[#242424] leading-snug line-clamp-1">
                          {pillar.title}
                        </h3>

                        <p className="text-xs text-[#666666] leading-relaxed line-clamp-2">
                          {pillar.description}
                        </p>

                        {/* Bullet Highlights */}
                        <div className="space-y-1 pt-0.5">
                          {bulletList.map((bullet, idx) => (
                            <div key={idx} className="flex items-center gap-1.5 text-[11px] sm:text-xs text-[#242424]">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#FB7336] flex-shrink-0" />
                              <span className="truncate">{bullet}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Progress Accent Bar */}
                    <div className="px-4 pb-3.5 pt-1">
                      <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-semibold text-[#666666] mb-1">
                        <span className="truncate pr-2">{pillar.progressLabel || pillar.metricLabel}</span>
                        <span className="text-[#FB7336] font-bold">{progressPct}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#FFF0E8] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#FB7336] to-[#FCC241]"
                          style={{ width: progressPct }}
                        />
                      </div>
                    </div>
                  </Card>
                );
              }}
            />
          </Container>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 5: ETHICAL GOVERNANCE & FINANCIAL TRANSPARENCY (#FFF0E8)           */}
        {/* ========================================================================= */}
        <section className="w-full py-4 sm:py-5 lg:py-5 bg-[#FFF0E8] border-y border-[#FB7336]/20">
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center w-full">
              {/* Left Column (5 Cols): Narrative + Where Every ₹100 Goes Card + Action Buttons */}
              <div className="lg:col-span-5 space-y-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#FB7336]/30 text-[#FB7336] text-xs font-semibold tracking-wider uppercase mb-2 select-none shadow-xs">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{governance.pillTag || 'UNCOMPROMISING TRUST'}</span>
                  </div>
                  <h2 className="font-['Arial',_Helvetica,_sans-serif] text-[#242424] font-bold text-2xl sm:text-3xl lg:text-[32px] leading-tight tracking-tight">
                    {governance.heading || 'Ethical Governance & Financial Transparency'}
                  </h2>
                </div>

                <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">
                  {governance.description ||
                    'Every rupee is audited by independent Chartered Accountants. We uphold radical honesty, ensuring 88% of funds directly power on-ground humanitarian aid.'}
                </p>

                {/* Elevated "Where Every ₹100 Goes" Card */}
                <div className="rounded-2xl p-4 sm:p-5 bg-white border border-[#EEEEEE] shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="font-['Arial'] font-bold text-sm sm:text-base text-[#242424]">
                      Where Every ₹100 Goes
                    </div>
                    <span className="text-[11px] font-bold text-[#FB7336] bg-[#FFF0E8] px-2.5 py-0.5 rounded-full border border-[#FB7336]/20">
                      {governance.auditCycleLabel || 'Audited FY 2023-24'}
                    </span>
                  </div>

                  {/* Segmented Gradient Bar */}
                  <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-gray-100 shadow-inner">
                    <div
                      className="h-full bg-gradient-to-r from-[#FB7336] to-[#FCC241]"
                      style={{ width: `${governance.directAidPercent || 88}%` }}
                      title={`${governance.directAidPercent || 88}% Direct Program Aid`}
                    />
                    <div
                      className="h-full bg-[#242424]"
                      style={{ width: `${governance.fieldOpsPercent || 8}%` }}
                      title={`${governance.fieldOpsPercent || 8}% Field Audit & Operations`}
                    />
                    <div
                      className="h-full bg-[#FCC241]"
                      style={{ width: `${governance.adminPercent || 4}%` }}
                      title={`${governance.adminPercent || 4}% Admin & Reserves`}
                    />
                  </div>

                  {/* 3 Metric Pills */}
                  <div className="grid grid-cols-3 gap-2 pt-0.5 text-center">
                    <div className="p-2 rounded-xl bg-[#FFF9F5] border border-[#FB7336]/20">
                      <div className="font-['Arial'] font-bold text-base text-[#FB7336] leading-none">
                        {governance.directAidPercent || 88}%
                      </div>
                      <div className="text-[10px] text-[#666666] font-medium leading-tight mt-1">Direct Aid</div>
                    </div>
                    <div className="p-2 rounded-xl bg-gray-50 border border-[#EEEEEE]">
                      <div className="font-['Arial'] font-bold text-base text-[#242424] leading-none">
                        {governance.fieldOpsPercent || 8}%
                      </div>
                      <div className="text-[10px] text-[#666666] font-medium leading-tight mt-1">Field Ops</div>
                    </div>
                    <div className="p-2 rounded-xl bg-gray-50 border border-[#EEEEEE]">
                      <div className="font-['Arial'] font-bold text-base text-[#666666] leading-none">
                        {governance.adminPercent || 4}%
                      </div>
                      <div className="text-[10px] text-[#666666] font-medium leading-tight mt-1">Admin</div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-0.5">
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Download}
                    iconPosition="left"
                    onClick={() => window.open(governance.annualReportUrl || '#', '_blank')}
                    className="shadow-sm hover:shadow"
                  >
                    {governance.annualReportLabel || 'Annual Report 2023-24 (PDF)'}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={FileText}
                    iconPosition="left"
                    onClick={() => window.open(governance.auditedStatementsUrl || '#', '_blank')}
                    className="bg-white hover:bg-gray-50"
                  >
                    {governance.auditedStatementsLabel || 'Audited Statements'}
                  </Button>
                </div>
              </div>

              {/* Right Column (7 Cols): 2x2 Grid of Enhanced Compliance Cards */}
              <div className="lg:col-span-7">
                <MobileCardCarousel
                  items={complianceCards}
                  desktopGridClassName="hidden md:grid md:grid-cols-2 gap-3.5 sm:gap-4 w-full"
                  renderItem={(card) => {
                    const CardIcon = resolveIcon(card.icon, Award);
                    return (
                      <Card
                        key={card.id}
                        surface="white"
                        className="p-4 sm:p-5 rounded-2xl shadow-sm border border-[#EEEEEE] hover:border-[#FB7336]/40 hover:shadow-md transition-all duration-300 flex flex-col justify-between group h-full"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <GradientIconBox icon={CardIcon} size="sm" />
                            <span className="text-[10px] sm:text-[11px] font-bold text-[#FB7336] bg-[#FFF0E8] border border-[#FB7336]/20 px-2 py-0.5 rounded-full">
                              {card.badge}
                            </span>
                          </div>

                          <div>
                            <h3 className="font-['Arial',_Helvetica,_sans-serif] text-base font-bold text-[#242424] group-hover:text-[#FB7336] transition-colors">
                              {card.title}
                            </h3>
                            <p className="text-xs text-[#666666] leading-relaxed mt-1">
                              {card.description}
                            </p>
                          </div>
                        </div>

                        <div className="pt-2.5 mt-2 border-t border-[#EEEEEE] flex items-center justify-between text-[11px]">
                          <span className="text-emerald-700 flex items-center gap-1 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Statutory Verified</span>
                          </span>
                          <span className="text-[10px] text-gray-400 font-medium">{card.code}</span>
                        </div>
                      </Card>
                    );
                  }}
                />
              </div>
            </div>
          </Container>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 6: MEET THE PEOPLE DRIVING CHANGE (#FFFFFF)                        */}
        {/* ========================================================================= */}
        <section className="w-full pt-4 sm:pt-5 lg:pt-6 pb-6 sm:pb-8 lg:pb-8 bg-[#FFFFFF]">
          <Container>
            <SectionHeader
              tag={teamSection.pillTag || 'OUR TEAM & VOLUNTEERS'}
              title={teamSection.heading || 'Meet the People Driving Change'}
              subtitle={
                teamSection.subheading ||
                'Governed by educators, social workers, and civic organizers passionate about grassroots equity.'
              }
              align="center"
            />

            <MobileCardCarousel
              items={teamMembers}
              desktopGridClassName="hidden md:grid md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 w-full text-center"
              renderItem={(member) => {
                const pointsList =
                  member.points && member.points.length > 0
                    ? member.points
                    : [member.bullet1, member.bullet2].filter(Boolean);

                return (
                  <div
                    key={member.id}
                    className="rounded-2xl p-4 sm:p-5 border border-[#EEEEEE] bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-[#FB7336]/40 transition-all duration-300 space-y-3 flex flex-col items-center justify-between group h-full"
                  >
                    {/* Top Pinpoint Location Badge */}
                    <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF0E8] border border-[#FB7336]/25 text-[#FB7336] text-[10px] font-bold uppercase tracking-wider select-none">
                      <MapPin className="w-3 h-3 text-[#FB7336]" />
                      <span>{member.location || member.locationTag || 'Grassroots'}</span>
                    </div>

                    {/* Circular Portrait with Warm Ring */}
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-3 border-[#FFF0E8] ring-2 ring-[#FB7336]/35 overflow-hidden shadow-sm flex-shrink-0 bg-[#FFF9F5] group-hover:scale-105 transition-transform duration-300">
                      <SmoothImage
                        src={member.image || member.avatarUrl}
                        alt={member.name || 'Team member'}
                        fallbackSrc="https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80"
                        containerClassName="w-full h-full rounded-full"
                        className="object-top"
                      />
                    </div>

                    {/* Name & Role */}
                    <div className="space-y-0.5">
                      <h3 className="font-['Arial',_Helvetica,_sans-serif] text-sm sm:text-base font-bold text-[#242424] group-hover:text-[#FB7336] transition-colors line-clamp-1">
                        {member.name}
                      </h3>
                      <div className="text-[11px] font-semibold text-[#FB7336] line-clamp-1">
                        {member.role}
                      </div>
                    </div>

                    {/* Pinpoint Key Highlights */}
                    <div className="w-full pt-2.5 border-t border-[#EEEEEE] space-y-1 text-left">
                      {pointsList.map((pt, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-[11px] text-[#666666]">
                          <CheckCircle2 className="w-3 h-3 text-[#FB7336] flex-shrink-0" />
                          <span className="truncate">{pt}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }}
            />
          </Container>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 7: FINAL CALL TO ACTION BANNER (Bottom Band)                      */}
        {/* ========================================================================= */}
        <section className="relative w-full py-12 sm:py-14 lg:py-16 bg-gradient-to-r from-[#FB7336] to-[#FCC241] overflow-hidden text-center shadow-inner">
          {/* Ambient Background Light Glows */}
          <div className="absolute -top-28 -left-28 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-28 -right-28 w-80 h-80 rounded-full bg-white/15 blur-3xl pointer-events-none" />

          <Container>
            <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6 relative z-10">
              {/* White Contrast Arial H2 */}
              <h2 className="font-['Arial',_Helvetica,_sans-serif] font-bold text-2xl sm:text-3xl lg:text-[42px] text-white leading-tight drop-shadow-sm">
                {bottomCta.headline || 'Together, We Can Make a Difference.'}
              </h2>

              {/* Supporting Copy */}
              <p className="font-sans text-white/95 text-sm sm:text-base lg:text-[17px] max-w-2xl mx-auto leading-relaxed font-medium">
                {bottomCta.description ||
                  'Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.'}
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
                <Link to={bottomCta.primaryBtnLink || '/get-involved'}>
                  <Button variant="white" size="lg">
                    {bottomCta.primaryBtnLabel || 'Join Our Mission'}
                  </Button>
                </Link>
                <Link to={bottomCta.secondaryBtnLink || '/contact'}>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="bg-white/90 hover:bg-white text-[#242424] border-white/40 shadow-sm"
                  >
                    {bottomCta.secondaryBtnLabel || 'Contact Our Team'}
                  </Button>
                </Link>
              </div>
            </div>
          </Container>
        </section>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
