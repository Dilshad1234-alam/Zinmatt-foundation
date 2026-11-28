import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Container from '../components/ui/Container';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import GradientIconBox from '../components/ui/GradientIconBox';
import SectionHeader from '../components/ui/SectionHeader';
import MobileCardCarousel from '../components/ui/MobileCardCarousel';
import SmoothImage from '../components/ui/SmoothImage';
import api from '../lib/api';
import {
  Heart,
  GraduationCap,
  Eye,
  HeartHandshake,
  Leaf,
  Sparkles,
  HeartPulse,
  Award,
  ArrowRight,
  CheckCircle2,
  Quote,
} from 'lucide-react';

/**
 * Our Impact Page for ZINMATT Foundation
 * Matches exact reference layout:
 * 1. Full-Width Dark Banner + 4-Item Horizontal Strip (#FFF0E8)
 * 2. How Our Mission Translates Into Action — 2x2 Photo Cards (#FFFFFF)
 * 3. Why This Mission Matters — 3 Testimonial Cards (#FFF9F5)
 * 4. Honest Reporting. Real Community Participation. (#FFFFFF)
 * 5. Final Call to Action Banner (#FB7336 -> #FCC241) & Footer
 */
// Helper icon map for dynamic impact icons
const IMPACT_ICON_MAP = {
  GraduationCap,
  Eye,
  HeartHandshake,
  Leaf,
  Heart,
  Sparkles,
  HeartPulse,
  Award,
  CheckCircle2,
};

const DEFAULT_SUMMARY_STRIP = [
  {
    id: 'strip-1',
    icon: GraduationCap,
    title: 'Children Supported',
    subtitle: 'Expanding access to education for all children.',
  },
  {
    id: 'strip-2',
    icon: Eye,
    title: 'Educational Resources Distributed',
    subtitle: 'Books, learning kits & accessible aids.',
  },
  {
    id: 'strip-3',
    icon: HeartHandshake,
    title: 'Elderly People Reached',
    subtitle: 'Dignity, companionship & community care.',
  },
  {
    id: 'strip-4',
    icon: Leaf,
    title: 'Cleanliness Drives Conducted',
    subtitle: 'Cleaner, greener local neighborhoods.',
  },
];

export default function OurImpact() {
  const [impactConfig, setImpactConfig] = useState(null);

  useEffect(() => {
    let isMounted = true;
    api
      .get('/api/impact-config')
      .then((res) => {
        if (isMounted && (res?.config || res?.data?.config)) {
          setImpactConfig(res.config || res.data.config);
        }
      })
      .catch((err) => {
        console.warn('Failed to load impact-config:', err.message);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Compute dynamic summaryStrip from MongoDB impactConfig if available
  const summaryStrip =
    impactConfig?.counters && impactConfig.counters.length > 0
      ? impactConfig.counters
          .filter((c) => c.visible !== false && c.enabled !== false)
          .map((item, idx) => ({
            id: item.id || `counter-${idx}`,
            icon: IMPACT_ICON_MAP[item.icon] || GraduationCap,
            title: item.title || item.label || 'Impact Metric',
            subtitle: item.subtitle || (item.value ? `${item.value} verified` : ''),
          }))
      : DEFAULT_SUMMARY_STRIP;

  // Dynamic Action Cards from MongoDB
  const actionCards =
    Array.isArray(impactConfig?.actionCards) && impactConfig.actionCards.length > 0
      ? impactConfig.actionCards.map((card, idx) => ({
          id: card.id || `action-${idx}`,
          title: card.title || 'Grassroots Initiative',
          description: card.description || '',
          icon: IMPACT_ICON_MAP[card.icon] || GraduationCap,
          image: card.image || card.imageUrl || 'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          fallbackImage: card.fallbackImage || 'https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200',
          link: card.link || '/initiatives',
        }))
      : [];

  const testimonials =
    impactConfig?.quotes && impactConfig.quotes.length > 0
      ? impactConfig.quotes.map((q, idx) => ({
          id: q.id || `quote-${idx}`,
          quote: q.quote || '',
          name: q.name || 'Community Member',
          role: q.role || 'Volunteer & Supporter',
          image:
            q.avatar ||
            q.avatarUrl ||
            'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
          fallbackImage:
            'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
        }))
      : [];

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex flex-col font-['Inter',_sans-serif] text-[#242424] antialiased overflow-x-hidden w-full">
      {/* 1. Global Navigation */}
      <Navbar />

      <main className="flex-grow overflow-x-hidden w-full">
        {/* =========================================================================
            SECTION 1: Full-Width Vibrant Hero Banner + 4-Item Horizontal Strip
            ========================================================================= */}
        <section className="relative overflow-hidden bg-[#1E1E1E]">
          {/* Background Photograph - Clear, Vibrant, and Prominently Visible */}
          <div className="absolute inset-0 z-0">
            <SmoothImage
              src={impactConfig?.hero?.bannerImage || "https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=1600"}
              alt={impactConfig?.hero?.alt || "Community impact background"}
              priority={true}
              fallbackSrc="https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200"
              containerClassName="w-full h-full"
              className="brightness-95 saturate-105"
            />
            {/* Subtle light scrim - no heavy black blur */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/60" />
          </div>

          {/* Banner Content - Larger, Taller Hero Banner */}
          <div className="relative z-10 py-20 sm:py-28 lg:py-36 min-h-[380px] sm:min-h-[460px] md:min-h-[520px] flex flex-col justify-center text-center text-white px-4 sm:px-6">
            <Container size="default">
              {/* Bold Arial H1 */}
              <h1 className="font-['Arial',_Helvetica,_sans-serif] text-white font-bold text-3xl sm:text-5xl lg:text-[52px] leading-[1.2] tracking-tight mb-4 max-w-4xl mx-auto drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
                {impactConfig?.hero?.headline || 'Creating Meaningful, Lasting Change.'}
              </h1>

              {/* Concise Inter Subtitle */}
              <p className="font-['Inter',_sans-serif] text-white text-base sm:text-lg lg:text-xl max-w-3xl mx-auto leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] font-medium">
                {impactConfig?.hero?.subheadline || 'Every step we take is guided by honesty, compassion, and a firm commitment to uplifting lives across education, inclusive care, elderly welfare, and environmental cleanliness.'}
              </p>
            </Container>
          </div>
        </section>

        {/* --- Full-Width #FFF0E8 Horizontal 4-Item Summary Strip --- */}
        <section className="bg-[#FFF0E8] border-b border-[#FB7336]/20 mt-3 py-4 sm:py-5">
          <Container size="default">
            <MobileCardCarousel
              items={summaryStrip}
              desktopGridClassName="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 items-start w-full"
              renderItem={(item) => {
                const IconComponent = item.icon;
                return (
                  <div key={item.id} className="flex items-start gap-3.5 bg-white md:bg-transparent p-4 md:p-0 rounded-2xl border border-[#FB7336]/15 md:border-0 shadow-xs md:shadow-none h-full">
                    <GradientIconBox icon={IconComponent} size="sm" className="mt-0.5 shrink-0" />
                    <div>
                      <h3 className="font-['Arial',_Helvetica,_sans-serif] text-[#242424] font-bold text-base leading-snug mb-1">
                        {item.title}
                      </h3>
                      <p className="font-['Inter',_sans-serif] text-[#666666] text-xs sm:text-sm leading-relaxed">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                );
              }}
            />
          </Container>
        </section>

        {/* =========================================================================
            SECTION 2: How Our Mission Translates Into Action — 4 Cards in Line 1 & Line 2 (#FFFFFF)
            ========================================================================= */}
        <section className="pt-5 sm:pt-6 pb-4 sm:pb-5 bg-[#FFFFFF] border-b border-[#EEEEEE]/70">
          <Container size="default">
            <SectionHeader
              tag="WORKING ON THE GROUND"
              title="How Our Mission Translates Into Action"
              subtitle="Our foundational, grassroots actions dedicated to making immediate positive impacts on society."
              align="center"
              className="mb-4 sm:mb-5"
            />

            {/* 4x2 Grid (4 Cards per Line on Desktop) */}
            <MobileCardCarousel
              items={actionCards}
              desktopGridClassName="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 max-w-[1760px] mx-auto w-full"
              renderItem={(card) => (
                <Card
                  key={card.id}
                  surface="white"
                  padding="none"
                  className="overflow-hidden flex flex-col group border border-[#EEEEEE] hover:border-[#FB7336]/30 transition-all duration-300 shadow-sm hover:shadow-md h-full"
                >
                  {/* Card Top Image */}
                  <div className="relative w-full h-44 sm:h-48 md:h-52 overflow-hidden bg-[#FFF9F5]">
                    <SmoothImage
                      src={card.image}
                      alt={card.alt || card.title || 'ZINMATT impact program'}
                      fallbackSrc={card.fallbackImage || "https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200"}
                      containerClassName="w-full h-full"
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  {/* Card Content */}
                  <div className="p-4 sm:p-5 flex flex-col flex-grow items-start">
                    <GradientIconBox icon={card.icon} size="md" className="mb-3" />
                    <h3 className="font-['Arial',_Helvetica,_sans-serif] text-[#242424] font-bold text-base sm:text-lg leading-snug mb-2">
                      {card.title}
                    </h3>
                    <p className="font-['Inter',_sans-serif] text-[#666666] text-xs sm:text-sm leading-relaxed mb-4 flex-grow">
                      {card.description}
                    </p>
                    <Link
                      to={card.link}
                      className="inline-flex items-center gap-1.5 font-bold text-xs sm:text-sm text-[#FB7336] hover:text-[#242424] transition-colors duration-200 mt-auto"
                    >
                      <span>Learn More</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </Card>
              )}
            />
          </Container>
        </section>

        {/* =========================================================================
            SECTION 3: Why This Mission Matters — Community Voices (#FFF9F5)
            ========================================================================= */}
        {impactConfig?.reportingControls?.showCommunityVoices !== false && (
          <section className="pt-4 sm:pt-5 pb-4 sm:pb-5 bg-[#FFF9F5] border-b border-[#EEEEEE]/70">
            <Container size="default">
              <SectionHeader
                tag="VOICES FROM THE FIELD"
                title="Why This Mission Matters"
                subtitle="Real perspectives from grassroots educators, volunteers, and the families whose lives are touched every day."
                align="center"
                className="mb-4 sm:mb-5"
              />

              {/* 5-Column Testimonial Grid */}
              <MobileCardCarousel
                items={testimonials}
                desktopGridClassName="hidden md:grid md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 max-w-[1760px] mx-auto w-full"
                renderItem={(item) => (
                  <Card
                    key={item.id}
                    surface="white"
                    className="p-5 sm:p-5 flex flex-col justify-between border border-[#EEEEEE] hover:border-[#FB7336]/30 shadow-sm hover:shadow-md transition-all duration-300 min-h-[290px] sm:min-h-[310px] h-full"
                  >
                    <div>
                      {/* Top Quote Badge */}
                      <div className="w-9 h-9 rounded-xl bg-[#FFF0E8] border border-[#FB7336]/20 flex items-center justify-center text-[#FB7336] mb-4 select-none">
                        <Quote className="w-4 h-4 fill-[#FB7336] text-[#FB7336]" />
                      </div>

                      {/* Quote Text */}
                      <p className="font-['Inter',_sans-serif] text-[#242424] text-xs sm:text-sm leading-relaxed italic mb-5 line-clamp-4">
                        &ldquo;{item.quote}&rdquo;
                      </p>
                    </div>

                    {/* Author Bio */}
                    <div className="flex items-center gap-3 pt-3.5 border-t border-[#EEEEEE]">
                      <div className="w-10 h-10 rounded-full overflow-hidden border border-[#FB7336]/30 flex-shrink-0 bg-[#FFF9F5]">
                        <SmoothImage
                          src={item.image}
                          alt={item.name || 'Author photo'}
                          fallbackSrc={item.fallbackImage || "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80"}
                          containerClassName="w-full h-full rounded-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-['Arial',_Helvetica,_sans-serif] text-[#242424] font-bold text-xs sm:text-sm leading-tight truncate">
                          {item.name}
                        </h4>
                        <p className="font-['Inter',_sans-serif] text-[#666666] text-[11px] mt-0.5 truncate">
                          {item.role}
                        </p>
                      </div>
                    </div>
                  </Card>
                )}
              />
            </Container>
          </section>
        )}

        {/* =========================================================================
            SECTION 4: Honest Reporting. Real Community Participation. (#FFFFFF)
            ========================================================================= */}
        <section className="py-6 sm:py-7 lg:py-8 bg-[#FFFFFF] border-b border-[#EEEEEE]/70">
          <Container size="default">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full">
              {/* Photo on Left (lg:col-span-6) */}
              <div className="lg:col-span-6">
                <div className="relative rounded-2xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.06)] border border-[#EEEEEE] group bg-[#FFF9F5]">
                  <SmoothImage
                    src="https://images.pexels.com/photos/8613089/pexels-photo-8613089.jpeg?auto=compress&cs=tinysrgb&w=1200"
                    alt="Community engagement and transparent fieldwork"
                    fallbackSrc="https://images.pexels.com/photos/8471835/pexels-photo-8471835.jpeg?auto=compress&cs=tinysrgb&w=1200"
                    containerClassName="w-full h-[340px] sm:h-[400px] lg:h-[460px]"
                  />
                  {/* Clean Bottom Caption Pill */}
                  <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-black/5 shadow-md flex items-center gap-2 select-none z-10">
                    <span className="w-2 h-2 rounded-full bg-[#FB7336]" />
                    <span className="text-xs font-bold text-[#242424] tracking-wide uppercase">
                      Verified Ground Audits
                    </span>
                  </div>
                </div>
              </div>

              {/* Content on Right (lg:col-span-6) */}
              <div className="lg:col-span-6 flex flex-col items-start lg:pl-4">
                {/* Pill Tag */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0E8] border border-[#FB7336]/20 text-[#FB7336] text-xs font-bold tracking-wider uppercase mb-3 select-none">
                  <span>OUR COMMITMENT TO TRANSPARENCY</span>
                </div>

                {/* Bold Arial H2 */}
                <h2 className="font-['Arial',_Helvetica,_sans-serif] text-[#242424] font-bold text-2xl sm:text-3xl lg:text-4xl leading-tight mb-4">
                  Honest Reporting. Real Community Participation.
                </h2>

                {/* Inter Paragraph */}
                <p className="font-['Inter',_sans-serif] text-[#666666] text-base leading-relaxed mb-6">
                  We believe public trust is earned through complete honesty. ZINMATT Foundation is committed to sharing only verified milestones, genuine community photographs, and transparent updates on how resources are spent.
                </p>

                {/* 3 Clean Checkmark Bullet Lines */}
                <div className="space-y-3.5 mb-8 w-full">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#FB7336] flex-shrink-0 mt-0.5" />
                    <span className="text-sm sm:text-base text-[#242424] font-medium">
                      <strong className="text-[#242424]">Verified program reporting</strong> &mdash; Every progress milestone is verified with ground evidence
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#FB7336] flex-shrink-0 mt-0.5" />
                    <span className="text-sm sm:text-base text-[#242424] font-medium">
                      <strong className="text-[#242424]">Respectful community engagement</strong> &mdash; Programs designed in direct consultation with beneficiaries
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#FB7336] flex-shrink-0 mt-0.5" />
                    <span className="text-sm sm:text-base text-[#242424] font-medium">
                      <strong className="text-[#242424]">Open volunteer participation</strong> &mdash; Ground and outreach opportunities with total operational transparency
                    </span>
                  </div>
                </div>

                {/* Explore Link */}
                <Link
                  to="/initiatives"
                  className="inline-flex items-center gap-1.5 font-bold text-sm sm:text-base text-[#FB7336] hover:text-[#242424] transition-colors duration-200"
                >
                  <span>Explore Our Initiatives</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </Container>
        </section>

        {/* =========================================================================
            SECTION 5: Final Call to Action Banner (#FB7336 -> #FCC241 Gradient)
            ========================================================================= */}
        <section className="relative py-8 sm:py-10 lg:py-12 overflow-hidden bg-gradient-to-r from-[#FB7336] to-[#FCC241] text-center text-white">
          <Container size="default" className="relative z-10 text-center">
            {/* Bold Arial H2 */}
            <h2 className="font-['Arial',_Helvetica,_sans-serif] text-white font-bold text-3xl sm:text-4xl lg:text-[42px] leading-tight mb-3 max-w-3xl mx-auto">
              Together, We Can Make a Difference.
            </h2>

            {/* Concise Supporting Copy */}
            <p className="font-['Inter',_sans-serif] text-white/95 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-8">
              Small actions can create meaningful change. Join ZINMATT Foundation in building a future where education, care, and civic environment are accessible to everyone.
            </p>

            {/* Action Button - Clean Single Line */}
            <div className="inline-flex justify-center">
              <Button
                as={Link}
                to="/get-involved"
                variant="white"
                size="lg"
                icon={ArrowRight}
                iconPosition="right"
                className="rounded-xl shadow-lg hover:shadow-xl font-bold whitespace-nowrap px-8 py-3.5"
              >
                Join Our Mission
              </Button>
            </div>
          </Container>
        </section>
      </main>

      {/* 6. Global Footer */}
      <Footer />
    </div>
  );
}
