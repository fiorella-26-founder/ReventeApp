export type UserRole = 'USER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  fullName: string | null;
  username: string | null;
  profileImageUrl: string | null;
  role: UserRole;
  verified: boolean;
  profileComplete: boolean;
  twoFactorEnabled: boolean;
}

export interface AuthResponse {
  token?: string;
  user?: User;
  twoFactorRequired?: boolean;
  challengeId?: string;
}

export type EventCategory = 'CONCERT' | 'SPORTS' | 'THEATER';
export type EventStatus = 'ACTIVE' | 'PAST' | 'CANCELLED';

export interface EventItem {
  id: string;
  title: string;
  description: string | null;
  location: string;
  eventDate: string;
  category: EventCategory;
  imageUrl: string | null;
  status: EventStatus;
}

export type TicketStatus =
  | 'AVAILABLE'
  | 'PAUSED'
  | 'WITHDRAWN'
  | 'PENDING_PAYMENT'
  | 'SOLD'
  | 'VALIDATED';

export interface Seller {
  id: string;
  username: string | null;
  fullName: string | null;
  avgRating: number | null;
  verified: boolean;
}

export interface Ticket {
  id: string;
  eventId: string;
  eventTitle: string;
  section: string;
  rowSeat: string;
  originalPrice: number;
  listingPrice: number;
  quantity: number;
  status: TicketStatus;
  hasFile: boolean;
  seller: Seller;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
