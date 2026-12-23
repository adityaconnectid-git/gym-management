export interface ClubMetric {
  value: string;
  label: string;
  detail: string;
}

export interface FeatureItem {
  number: string;
  title: string;
  category: string;
  description: string;
  detail: string;
  span: 'wide' | 'normal';
  image?: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  tagline: string;
  monthlyPrice: number;
  annualPrice: number;
  featured?: boolean;
  commitment: string;
  ctaLabel: string;
  features: string[];
}

export interface Trainer {
  id: string;
  name: string;
  role: string;
  experience: string;
  credentials: string;
  specialties: string[];
  bio: string;
  scheduleFocus: string;
  image?: string;
  monogram: string;
  accentMetric: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Strength' | 'Conditioning' | 'Recovery';
  spaceMeta: string;
  caption: string;
  image: string;
  span: 'wide' | 'normal';
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  tenure: string;
  outcome: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const HERO_STATS: readonly ClubMetric[] = [
  { value: '42,000', label: 'Square feet', detail: 'Four acoustic training floors' },
  { value: '1 : 12', label: 'Coach ratio', detail: 'Floor coverage at peak hours' },
  { value: '24 / 7', label: 'Member access', detail: 'Biometric & keycard entry' },
  { value: '3 °C', label: 'Cold plunge', detail: 'Basalt thermal recovery suite' },
];

export const CLUB_FEATURES: readonly FeatureItem[] = [
  {
    number: '01',
    title: 'Calibrated Strength Floor',
    category: 'Strength',
    description:
      'Twelve competition-spec half and full racks fitted with calibrated steel plates, oak lifting platforms, and shock-dampened acoustic flooring.',
    detail: 'Eleiko & Rogue spec hardware',
    span: 'wide',
    image: '/src/assets/images/hero_gym_architecture_1798019250111.jpg',
  },
  {
    number: '02',
    title: 'Conditioning Turf Arena',
    category: 'Metabolic',
    description:
      'Thirty-five yard low-friction sled lane paired with curved manual treadmills, air bikes, and ski ergs set along floor-to-ceiling glass.',
    detail: '35-yard sprint track',
    span: 'normal',
  },
  {
    number: '03',
    title: 'Thermal & Cold Recovery',
    category: 'Recovery',
    description:
      'Contrast therapy engineered into the locker experience with honed basalt cold plunges, cedar infrared saunas, and quiet rainfall rooms.',
    detail: 'Included in Performance tier',
    span: 'normal',
    image: '/src/assets/images/gallery_recovery_1798019250623.jpg',
  },
  {
    number: '04',
    title: 'Performance Diagnostics',
    category: 'Testing',
    description:
      'Quarterly body composition scans, force-plate symmetry testing, and VO2 sub-max assessments that anchor every training block in measurable data.',
    detail: 'Quarterly baseline review',
    span: 'wide',
  },
  {
    number: '05',
    title: 'Private Coaching Suites',
    category: 'Personal',
    description:
      'Sound-isolated studios reserved strictly for one-on-one programming, barbell video review, and post-rehab return-to-play progressions.',
    detail: 'Reserved booking access',
    span: 'normal',
  },
  {
    number: '06',
    title: 'Recovery Bar & Lounge',
    category: 'Nutrition',
    description:
      'Single-origin espresso, macro-labeled protein blends, electrolyte tonics, and quiet booth seating for pre-session focus or work between blocks.',
    detail: 'Open 06:00 – 21:00 daily',
    span: 'normal',
  },
];

export const MEMBERSHIP_PLANS: readonly MembershipPlan[] = [
  {
    id: 'essential',
    name: 'Essential',
    tagline: 'Full floor access for disciplined independent training.',
    monthlyPrice: 4999,
    annualPrice: 3999,
    commitment: 'Month-to-month · Cancel with 30 days notice',
    ctaLabel: 'Select Essential',
    features: [
      '24/7 biometric access to strength & cardio floors',
      'Conditioning turf arena and manual treadmill lane',
      'Locker suite with towel service and eucalyptus steam',
      'One introductory movement & barbell assessment',
      'Digital workout log and club booking app',
    ],
  },
  {
    id: 'performance',
    name: 'Performance',
    tagline: 'Complete training, unlimited classes, and thermal recovery.',
    monthlyPrice: 7999,
    annualPrice: 6499,
    featured: true,
    commitment: 'Most selected · Flexible freeze up to 60 days/yr',
    ctaLabel: 'Select Performance',
    features: [
      'Everything included in Essential membership',
      'Unlimited small-group strength & conditioning classes',
      'Full basalt cold plunge & cedar infrared sauna access',
      'Quarterly body composition & force-plate diagnostic',
      'Two complimentary guest passes every month',
    ],
  },
  {
    id: 'founders',
    name: 'Founders Private',
    tagline: 'Dedicated coaching oversight with private locker privileges.',
    monthlyPrice: 14999,
    annualPrice: 11999,
    commitment: 'Limited to 120 active members',
    ctaLabel: 'Request Private Invite',
    features: [
      'Everything included in Performance membership',
      'Four 1-on-1 private coaching sessions each month',
      'Assigned full-height locker with overnight laundry',
      'Priority booking for private coaching suites',
      'Dedicated nutrition check-ins and travel programming',
    ],
  },
];

export const TRAINERS: readonly Trainer[] = [
  {
    id: 'marcus-hale',
    name: 'Marcus Hale',
    role: 'Head of Strength',
    experience: '12 years coaching',
    credentials: 'CSCS · USAW-L2',
    specialties: ['Barbell Mechanics', 'Power Development', 'Executive Longevity'],
    bio: 'Former collegiate strength director specializing in progressive overload architecture for busy professionals and competitive lifters seeking sustainable force output without joint wear.',
    scheduleFocus: 'Mon – Fri · 06:00 – 14:00',
    image: '/src/assets/images/trainer_marcus_1798019251255.jpg',
    monogram: 'MH',
    accentMetric: '1,400+ athletes coached',
  },
  {
    id: 'elena-rojas',
    name: 'Elena Rojas',
    role: 'Director of Performance',
    experience: '10 years coaching',
    credentials: 'FRCms · ExOS-XPS',
    specialties: ['Mobility Architecture', 'Hybrid Conditioning', 'Return to Play'],
    bio: 'Pairs end-range joint control with structured aerobic capacity programming. Elena designs the club’s signature 12-week hybrid strength-and-endurance cycles.',
    scheduleFocus: 'Tue – Sat · 07:00 – 16:00',
    image: '/src/assets/images/trainer_elena_1798019250301.jpg',
    monogram: 'ER',
    accentMetric: '92% client retention',
  },
  {
    id: 'devon-keller',
    name: 'Devon Keller',
    role: 'Metabolic & Endurance Lead',
    experience: '9 years coaching',
    credentials: 'NASM-PES · USAT-L1',
    specialties: ['VO2 Capacity', 'Hyrox Preparation', 'Lactate Threshold'],
    bio: 'Former endurance triathlete who translates laboratory pacing zones into pragmatic weekly conditioning blocks that raise output without burning out strength gains.',
    scheduleFocus: 'Mon – Fri · 11:00 – 19:30',
    monogram: 'DK',
    accentMetric: '38 marathon PRs in 2026',
  },
  {
    id: 'nadia-okafor',
    name: 'Nadia Okafor',
    role: 'Body Composition & Nutrition',
    experience: '8 years coaching',
    credentials: 'RD · CSSD',
    specialties: ['Recomposition', 'Sports Nutrition', 'Recovery Protocols'],
    bio: 'Registered sports dietitian overseeing quarterly diagnostic reviews, macronutrient periodization, and evidence-backed sleep and recovery routines.',
    scheduleFocus: 'Mon, Wed, Fri · 09:00 – 18:00',
    monogram: 'NO',
    accentMetric: '600+ diagnostics led',
  },
];

export const GALLERY_ITEMS: readonly GalleryItem[] = [
  {
    id: 'strength-bay',
    title: 'Main Strength Floor',
    category: 'Strength',
    spaceMeta: 'Floor 01 · 18,500 sq ft',
    caption:
      'Calibrated steel racks lined beneath warm recessed cove lighting and acoustic concrete ceilings.',
    image: '/src/assets/images/hero_gym_architecture_1798019250111.jpg',
    span: 'wide',
  },
  {
    id: 'deadlift-platform',
    title: 'Oak Lifting Platforms',
    category: 'Strength',
    spaceMeta: 'Floor 01 · Heavy Zone',
    caption:
      'Dedicated deadlift and Olympic lifting bays isolated for noise control and uninterrupted focus.',
    image: '/src/assets/images/hero_gym_athlete_1798019249840.jpg',
    span: 'normal',
  },
  {
    id: 'conditioning-turf',
    title: 'Conditioning Turf Arena',
    category: 'Conditioning',
    spaceMeta: 'Floor 02 · 35-yd Track',
    caption:
      'Daylight-drenched sled lanes paired with manual treadmills and calibrated rowing ergs.',
    image: '/src/assets/images/gallery_conditioning_1798019250585.jpg',
    span: 'normal',
  },
  {
    id: 'thermal-suite',
    title: 'Thermal & Cold Recovery Suite',
    category: 'Recovery',
    spaceMeta: 'Lower Level · 38 °F / 185 °F',
    caption:
      'Honed basalt cold plunge pools set beside slatted cedar infrared saunas and rainfall showers.',
    image: '/src/assets/images/gallery_recovery_1798019250623.jpg',
    span: 'wide',
  },
];

export const TESTIMONIALS: readonly TestimonialItem[] = [
  {
    id: 't1',
    quote:
      'I used to lose 25 minutes every morning waiting for a rack downtown. At Vantage, the equipment is always open, impeccably maintained, and calm enough that a 55-minute session feels effortless.',
    author: 'Daniel Park',
    role: 'Principal Architect, Studio K&P',
    tenure: 'Member 2.5 years',
    outcome: '+65 lb back squat · 14% body fat maintained',
  },
  {
    id: 't2',
    quote:
      'Working with Elena fixed a recurring shoulder impingement in six weeks without taking me out of the gym. Having diagnostic baselines alongside real physical recovery downstairs changed how I train.',
    author: 'Claire Bennett',
    role: 'VP of Product, Northline Health',
    tenure: 'Member 18 months',
    outcome: 'Sub-3:45 marathon · Pain-free overhead press',
  },
  {
    id: 't3',
    quote:
      'The cold plunge and sauna suite alone keeps me consistent after heavy lower-body days. There are no gimmicks, no loud sales floor, and coaches who genuinely remember your training block.',
    author: 'Rajiv Menon',
    role: 'Managing Director, Harbor Capital',
    tenure: 'Founders Private · 3 years',
    outcome: '4.2× weekly average attendance over 150 weeks',
  },
];

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Can I book a private tour or trial session before committing?',
    answer:
      'Yes. We offer complimentary guided club tours and a single-day Performance trial pass so you can train on the floor, test the equipment, and experience the thermal recovery suite firsthand.',
  },
  {
    id: 'faq-2',
    question: 'What are the club’s staffed and 24/7 access hours?',
    answer:
      'Members have biometric 24/7 access to the strength floor, conditioning turf, and locker suites. Reception, the espresso recovery bar, and floor coaching operate Monday–Friday 05:30–21:30 and weekends 07:00–19:00.',
  },
  {
    id: 'faq-3',
    question: 'Are cold plunge pools and infrared saunas included in every plan?',
    answer:
      'Eucalyptus steam rooms and luxury shower suites are included with all memberships. Full basalt cold plunge pools and cedar infrared saunas are included in the Performance and Founders Private tiers.',
  },
  {
    id: 'faq-4',
    question: 'How do membership freezes and cancellations work?',
    answer:
      'All month-to-month plans can be cancelled with 30 days written notice—no hidden penalties. Performance and Founders members may freeze billing for up to 60 days per calendar year for travel or recovery.',
  },
  {
    id: 'faq-5',
    question: 'Can I bring guests to train with me?',
    answer:
      'Performance and Founders Private members receive two complimentary guest passes every month. Additional single-day passes are available at reception for $45 with advance registration.',
  },
  {
    id: 'faq-6',
    question: 'Is parking available on site?',
    answer:
      'Validated underground parking directly beneath the club is available for up to three hours per visit, alongside covered indoor bike storage and charging lockers.',
  },
];

export const CLUB_HOURS: readonly { days: string; hours: string }[] = [
  { days: 'Member Access', hours: 'Open 24 Hours · 365 Days' },
  { days: 'Mon – Fri (Staffed)', hours: '05:30 – 21:30' },
  { days: 'Sat – Sun (Staffed)', hours: '07:00 – 19:00' },
  { days: 'Recovery Bar', hours: '06:00 – 21:00 Daily' },
];
