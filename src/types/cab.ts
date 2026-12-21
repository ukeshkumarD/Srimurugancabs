export type AppTab = 'home' | 'book' | 'history' | 'offers' | 'profile' | 'settings';

export type VehicleCategory = 'All' | 'Sedan' | 'SUV' | 'Innova' | 'Tempo';

export type TripType = 'local' | 'outstation' | 'airport' | 'railway';

export interface Vehicle {
  id: string;
  name: string;
  detailTitle: string;
  category: Exclude<VehicleCategory, 'All'>;
  tagline: string;
  modelExamples: string;
  ratePerKm: number;
  baseFare: number;
  driverAllowancePerDay: number;
  rating: number;
  reviewCountLabel: string;
  seats: number;
  bags: number;
  ac: boolean;
  studioImage: string;
  heroImage: string;
  isHeroTempleBackdrop?: boolean;
  highlights: string[];
  popularFor: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  subtitle: string;
  tripType: TripType;
  recommendedCategory: VehicleCategory;
  image: string;
  imagePosition: string;
  description: string;
  startingFare: string;
}

export interface PromoOffer {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: 'percent' | 'flat';
  discountValue: number;
  maxDiscount?: number;
  minTripFare: number;
  validUntil: string;
  applicableTrip: TripType | 'all';
}

export interface RoutePreset {
  id: string;
  from: string;
  to: string;
  distanceKm: number;
  duration: string;
  tripType: TripType;
  recommendedVehicleId: string;
}

export type BookingStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  vehicleId: string;
  vehicleName: string;
  vehicleImage: string;
  tripType: TripType;
  roundTrip: boolean;
  pickup: string;
  dropoff: string;
  date: string;
  time: string;
  distanceKm: number;
  ratePerKm: number;
  baseFare: number;
  discountAmount: number;
  promoCode?: string;
  totalFare: number;
  status: BookingStatus;
  otp: string;
  driverName: string;
  driverRating: number;
  driverPhone: string;
  plateNumber: string;
  createdAt: string;
  ownerId?: string;
  customerName?: string;
  customerEmail?: string;
  syncedToCloud?: boolean;
  liveLat?: number;
  liveLng?: number;
  liveHeading?: number;
  liveUpdatedAt?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timeAgo: string;
  read: boolean;
  actionTab?: AppTab;
}
