
export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user" | "store_owner";
  address?: string;
}

// Rating type for stores
export interface Rating {
  id: number;
  userName: string;
  rating: number;
}

// Store type
export interface Store {
  id: number;
  name: string;
  email?: string;
  address?: string;
  averageRating?: number;
  ratings?: Rating[];
}

// Stats for user dashboard
export interface UserStats {
  totalStores: number;
  submittedRatings: number;
}

// Generic API Response type
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}
