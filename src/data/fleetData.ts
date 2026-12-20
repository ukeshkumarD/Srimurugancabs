import {
  Booking,
  NotificationItem,
  PromoOffer,
  RoutePreset,
  ServiceItem,
  Vehicle,
} from '../types/cab';

export const BRAND_LOGO_URL =
  '/assets/aistudio/sm_cabs_logo_transparent.png';

export const HERO_TEMPLE_SEDAN_URL =
  '/src/assets/images/hero_temple_sedan_1796647956247.jpg';

export const SCENIC_OUTSTATION_URL =
  '/src/assets/images/scenic_outstation_banner_1796647959787.jpg';

export const VEHICLES: Vehicle[] = [
  {
    id: 'sedan',
    name: 'Sedan',
    detailTitle: 'Sedan Ride',
    category: 'Sedan',
    tagline: 'Comfort Ride',
    modelExamples: 'Toyota Etios · Dzire · Amaze',
    ratePerKm: 12,
    baseFare: 160,
    driverAllowancePerDay: 350,
    rating: 4.8,
    reviewCountLabel: '12k reviews',
    seats: 4,
    bags: 2,
    ac: true,
    studioImage: '/src/assets/images/car_sedan_studio_1796647956303.jpg',
    heroImage: HERO_TEMPLE_SEDAN_URL,
    isHeroTempleBackdrop: true,
    highlights: [
      'Clean plush fabric seating with rear AC vents',
      'Ideal for airport transfers, city errands & solo/couple trips',
      'Verified Tamil & English-speaking chauffeur',
    ],
    popularFor: 'City & Airport Transfers',
  },
  {
    id: 'suv',
    name: 'SUV',
    detailTitle: 'SUV Ride',
    category: 'SUV',
    tagline: 'Spacious Ride',
    modelExamples: 'Urban Cruiser · Ertiga · XUV',
    ratePerKm: 15,
    baseFare: 220,
    driverAllowancePerDay: 400,
    rating: 4.9,
    reviewCountLabel: '8.4k reviews',
    seats: 6,
    bags: 4,
    ac: true,
    studioImage: '/src/assets/images/car_suv_studio_1796647959226.jpg',
    heroImage: '/src/assets/images/car_suv_studio_1796647959226.jpg',
    highlights: [
      'Elevated ground clearance for Western Ghats hill roads',
      'Generous legroom & dual-zone cabin cooling',
      'Extra trunk capacity for family luggage',
    ],
    popularFor: 'Hill Stations & Family Trips',
  },
  {
    id: 'innova',
    name: 'Innova',
    detailTitle: 'Innova Ride',
    category: 'Innova',
    tagline: 'Family Travel',
    modelExamples: 'Toyota Innova Crysta · Hycross',
    ratePerKm: 18,
    baseFare: 300,
    driverAllowancePerDay: 450,
    rating: 4.9,
    reviewCountLabel: '9.6k reviews',
    seats: 7,
    bags: 5,
    ac: true,
    studioImage: '/src/assets/images/car_innova_studio_1796647958240.jpg',
    heroImage: '/src/assets/images/car_innova_studio_1796647958240.jpg',
    highlights: [
      'Captain seats with recline support for long highway journeys',
      'Whisper-quiet suspension built for Tamil Nadu highways',
      'Complimentary bottled water & phone charging ports',
    ],
    popularFor: 'Temple Circuits & Executive Travel',
  },
  {
    id: 'tempo',
    name: 'Tempo Traveller',
    detailTitle: 'Tempo Traveller',
    category: 'Tempo',
    tagline: 'Group Travel',
    modelExamples: 'Force Traveller 12-Seater Executive',
    ratePerKm: 25,
    baseFare: 500,
    driverAllowancePerDay: 600,
    rating: 4.7,
    reviewCountLabel: '4.2k reviews',
    seats: 12,
    bags: 10,
    ac: true,
    studioImage: '/src/assets/images/car_tempo_studio_1796647959749.jpg',
    heroImage: '/src/assets/images/car_tempo_studio_1796647959749.jpg',
    highlights: [
      'Individual push-back seats with panoramic sightseeing windows',
      'Dedicated luggage carrier & overhead cabin racks',
      'Perfect for weddings, pilgrimages & corporate retreats',
    ],
    popularFor: 'Pilgrimages & Group Tours',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'local-rides',
    title: 'Local Rides',
    subtitle: 'Quick & Reliable',
    tripType: 'local',
    recommendedCategory: 'Sedan',
    image: HERO_TEMPLE_SEDAN_URL,
    imagePosition: 'object-[76%_28%]',
    description: 'Point-to-point city rides & flexible 4hr / 8hr hourly packages.',
    startingFare: 'From ₹12/km',
  },
  {
    id: 'outstation-trips',
    title: 'Outstation Trips',
    subtitle: 'Explore More',
    tripType: 'outstation',
    recommendedCategory: 'Innova',
    image: SCENIC_OUTSTATION_URL,
    imagePosition: 'object-[68%_55%]',
    description: 'One-way drops & multi-day road trips across Tamil Nadu & South India.',
    startingFare: 'From ₹12/km',
  },
  {
    id: 'airport-transfers',
    title: 'Airport Transfer',
    subtitle: 'Flight-Tracked Pickup',
    tripType: 'airport',
    recommendedCategory: 'Sedan',
    image: '/src/assets/images/car_sedan_studio_1796647956303.jpg',
    imagePosition: 'object-center',
    description: 'Zero waiting fee for flight delays at Chennai, Coimbatore & Trichy.',
    startingFare: 'Flat ₹499+',
  },
  {
    id: 'temple-tours',
    title: 'Temple Tours',
    subtitle: 'Sacred Circuits',
    tripType: 'outstation',
    recommendedCategory: 'Tempo',
    image: '/src/assets/images/car_innova_studio_1796647958240.jpg',
    imagePosition: 'object-center',
    description: 'Curated Arupadai Veedu, Madurai, Palani & Rameshwaram darshan itineraries.',
    startingFare: 'Packages from ₹2,400',
  },
];

export const TAMIL_NADU_LOCATIONS: string[] = [
  'Chennai International Airport (MAA)',
  'Chennai Central Railway Station',
  'T. Nagar, Chennai',
  'Madurai Meenakshi Amman Temple',
  'Palani Arulmigu Murugan Temple',
  'Coimbatore Junction',
  'Ooty Botanical Gardens',
  'Pondicherry White Town',
  'Rameshwaram Temple Corridor',
  'Trichy International Airport',
  'Thanjavur Brihadeeswarar Temple',
  'Kodaikanal Lake',
  'Kanyakumari Vivekananda Rock',
  'Vellore Golden Temple',
];

export const POPULAR_ROUTES: RoutePreset[] = [
  {
    id: 'chennai-pondicherry',
    from: 'T. Nagar, Chennai',
    to: 'Pondicherry White Town',
    distanceKm: 158,
    duration: '3h 15m',
    tripType: 'outstation',
    recommendedVehicleId: 'sedan',
  },
  {
    id: 'madurai-palani',
    from: 'Madurai Meenakshi Amman Temple',
    to: 'Palani Arulmigu Murugan Temple',
    distanceKm: 122,
    duration: '2h 40m',
    tripType: 'outstation',
    recommendedVehicleId: 'innova',
  },
  {
    id: 'coimbatore-ooty',
    from: 'Coimbatore Junction',
    to: 'Ooty Botanical Gardens',
    distanceKm: 88,
    duration: '2h 55m',
    tripType: 'outstation',
    recommendedVehicleId: 'suv',
  },
  {
    id: 'chennai-airport-tnagar',
    from: 'Chennai International Airport (MAA)',
    to: 'T. Nagar, Chennai',
    distanceKm: 16,
    duration: '35m',
    tripType: 'airport',
    recommendedVehicleId: 'sedan',
  },
  {
    id: 'madurai-rameshwaram',
    from: 'Madurai Meenakshi Amman Temple',
    to: 'Rameshwaram Temple Corridor',
    distanceKm: 174,
    duration: '3h 25m',
    tripType: 'outstation',
    recommendedVehicleId: 'tempo',
  },
];

export const PROMO_OFFERS: PromoOffer[] = [
  {
    id: 'offer-sm15',
    code: 'SMCABS15',
    title: '15% Off First Outstation Trip',
    description: 'Enjoy smooth inter-city travel across Tamil Nadu with up to ₹450 instant savings.',
    discountType: 'percent',
    discountValue: 15,
    maxDiscount: 450,
    minTripFare: 800,
    validUntil: '31 Dec 2026',
    applicableTrip: 'outstation',
  },
  {
    id: 'offer-airport',
    code: 'AIRPORT150',
    title: 'Flat ₹150 Off Airport Transfers',
    description: 'Guaranteed on-time terminal pickup at Chennai, Coimbatore, Madurai & Trichy airports.',
    discountType: 'flat',
    discountValue: 150,
    minTripFare: 300,
    validUntil: '31 Dec 2026',
    applicableTrip: 'airport',
  },
  {
    id: 'offer-temple',
    code: 'MURUGAN20',
    title: '20% Off Temple Circuit Packages',
    description: 'Special family fare on Innova & Tempo Traveller bookings for Palani, Madurai & Thiruchendur.',
    discountType: 'percent',
    discountValue: 20,
    maxDiscount: 650,
    minTripFare: 1200,
    validUntil: '15 Jan 2027',
    applicableTrip: 'all',
  },
  {
    id: 'offer-local',
    code: 'SMOOTH100',
    title: 'Flat ₹100 Off City & Railway Rides',
    description: 'Quick point-to-point local cabs and station pickups with zero surge pricing.',
    discountType: 'flat',
    discountValue: 100,
    minTripFare: 250,
    validUntil: '31 Dec 2026',
    applicableTrip: 'all',
  },
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'SM-84920',
    vehicleId: 'sedan',
    vehicleName: 'Sedan Ride',
    vehicleImage: '/src/assets/images/car_sedan_studio_1796647956303.jpg',
    tripType: 'airport',
    roundTrip: false,
    pickup: 'T. Nagar, Chennai',
    dropoff: 'Chennai International Airport (MAA)',
    date: '2026-12-09',
    time: '06:30',
    distanceKm: 16,
    ratePerKm: 12,
    baseFare: 160,
    discountAmount: 100,
    promoCode: 'SMOOTH100',
    totalFare: 252,
    status: 'upcoming',
    otp: '4829',
    driverName: 'Karthikeyan R.',
    driverRating: 4.9,
    driverPhone: '+91 98402 41920',
    plateNumber: 'TN 09 SM 4821',
    createdAt: '2026-12-07T04:10:00Z',
  },
  {
    id: 'SM-83114',
    vehicleId: 'innova',
    vehicleName: 'Innova Ride',
    vehicleImage: '/src/assets/images/car_innova_studio_1796647958240.jpg',
    tripType: 'outstation',
    roundTrip: true,
    pickup: 'Madurai Meenakshi Amman Temple',
    dropoff: 'Palani Arulmigu Murugan Temple',
    date: '2026-11-24',
    time: '07:00',
    distanceKm: 244,
    ratePerKm: 18,
    baseFare: 300,
    discountAmount: 450,
    promoCode: 'SMCABS15',
    totalFare: 4242,
    status: 'completed',
    otp: '7310',
    driverName: 'Senthil Murugan',
    driverRating: 5.0,
    driverPhone: '+91 94431 78210',
    plateNumber: 'TN 58 SM 9012',
    createdAt: '2026-11-22T11:30:00Z',
  },
  {
    id: 'SM-81905',
    vehicleId: 'suv',
    vehicleName: 'SUV Ride',
    vehicleImage: '/src/assets/images/car_suv_studio_1796647959226.jpg',
    tripType: 'outstation',
    roundTrip: false,
    pickup: 'Coimbatore Junction',
    dropoff: 'Ooty Botanical Gardens',
    date: '2026-10-18',
    time: '09:15',
    distanceKm: 88,
    ratePerKm: 15,
    baseFare: 220,
    discountAmount: 0,
    totalFare: 1540,
    status: 'completed',
    otp: '6194',
    driverName: 'Aravindhan K.',
    driverRating: 4.8,
    driverPhone: '+91 97890 33104',
    plateNumber: 'TN 37 SM 2245',
    createdAt: '2026-10-17T14:20:00Z',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Airport Pickup Assigned',
    body: 'Karthikeyan R. (TN 09 SM 4821) is confirmed for your 6:30 AM Chennai Airport transfer.',
    timeAgo: '18m ago',
    read: false,
    actionTab: 'history',
  },
  {
    id: 'notif-2',
    title: 'Save 20% on Palani & Madurai Trips',
    body: 'Use code MURUGAN20 on Innova & Tempo Traveller bookings this festive season.',
    timeAgo: '3h ago',
    read: false,
    actionTab: 'offers',
  },
  {
    id: 'notif-3',
    title: 'Zero Waiting Fee at Airports',
    body: 'We automatically track your flight arrival at MAA, CJB & TRZ terminals.',
    timeAgo: '1d ago',
    read: true,
    actionTab: 'book',
  },
];

export function estimateDistanceKm(pickup: string, dropoff: string): number {
  if (!pickup || !dropoff || pickup === dropoff) return 15;

  const exactPreset = POPULAR_ROUTES.find(
    (r) =>
      (r.from === pickup && r.to === dropoff) ||
      (r.from === dropoff && r.to === pickup)
  );
  if (exactPreset) return exactPreset.distanceKm;

  const pairKey = [pickup.toLowerCase(), dropoff.toLowerCase()].sort().join('|');
  const cityChecks: Array<[string, string, number]> = [
    ['chennai', 'chennai', 18],
    ['chennai', 'pondicherry', 158],
    ['chennai', 'vellore', 138],
    ['chennai', 'madurai', 462],
    ['chennai', 'trichy', 332],
    ['chennai', 'coimbatore', 505],
    ['madurai', 'palani', 122],
    ['madurai', 'rameshwaram', 174],
    ['madurai', 'kodaikanal', 118],
    ['madurai', 'kanyakumari', 245],
    ['madurai', 'trichy', 134],
    ['coimbatore', 'ooty', 88],
    ['coimbatore', 'palani', 112],
    ['trichy', 'thanjavur', 58],
  ];

  for (const [a, b, km] of cityChecks) {
    if (pairKey.includes(a) && pairKey.includes(b)) {
      if (a === b) {
        const count = pairKey.split(a).length - 1;
        if (count >= 2) return km;
      } else {
        return km;
      }
    }
  }

  let hash = 0;
  for (let i = 0; i < pairKey.length; i++) {
    hash = (hash * 31 + pairKey.charCodeAt(i)) % 280;
  }
  return Math.max(24, hash + 35);
}
