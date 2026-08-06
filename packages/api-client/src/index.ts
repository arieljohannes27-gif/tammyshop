import type { SessionPayload } from "@mitchellscab/types";

export type ApiError = { error: string; status: number; code?: string };

export type LoginResponse = {
  token: string;
  tokenType: "Bearer";
  expiresAt: string;
  user: SessionPayload;
  redirect: string;
};

export type FeatureFlagSnapshot = Record<string, boolean>;

export type Community = {
  id: string;
  name: string;
  slug: string;
  city: string;
  centerLat: number;
  centerLng: number;
  radiusKm: number;
  services: Array<{
    serviceType: string;
    label: string;
    isLive: boolean;
    eligibleVehicles: string[];
  }>;
};

type TokenStore = {
  getToken: () => Promise<string | null>;
  setToken: (token: string | null) => Promise<void>;
};

export type ApiClientOptions = {
  baseUrl: string;
  tokenStore: TokenStore;
};

export class ApiClient {
  private baseUrl: string;
  private tokenStore: TokenStore;

  constructor(opts: ApiClientOptions) {
    this.baseUrl = opts.baseUrl.replace(/\/$/, "");
    this.tokenStore = opts.tokenStore;
  }

  async request<T>(
    path: string,
    init: RequestInit & { auth?: boolean } = {},
  ): Promise<T> {
    const { auth = true, headers, ...rest } = init;
    const h = new Headers(headers);
    if (!h.has("Content-Type") && rest.body) h.set("Content-Type", "application/json");
    if (auth) {
      const token = await this.tokenStore.getToken();
      if (token) h.set("Authorization", `Bearer ${token}`);
    }

    const res = await fetch(`${this.baseUrl}${path}`, { ...rest, headers: h });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err: ApiError = {
        error: (data as { error?: string }).error || res.statusText || "Request failed",
        status: res.status,
        code: (data as { code?: string }).code,
      };
      throw err;
    }
    return data as T;
  }

  health() {
    return this.request<{ ok: boolean; features?: FeatureFlagSnapshot }>("/api/v1/health", {
      auth: false,
    });
  }

  flags() {
    return this.request<{ features: FeatureFlagSnapshot; enabled: string[] }>("/api/v1/flags", {
      auth: false,
    });
  }

  communities() {
    return this.request<{ communities: Community[] }>("/api/v1/communities", { auth: false });
  }

  login(email: string, password: string) {
    return this.request<LoginResponse>("/api/auth/login", {
      method: "POST",
      auth: false,
      body: JSON.stringify({ email, password }),
    }).then(async (data) => {
      await this.tokenStore.setToken(data.token);
      return data;
    });
  }

  async logout() {
    try {
      await this.request<{ ok: boolean }>("/api/auth/logout", { method: "POST" });
    } finally {
      await this.tokenStore.setToken(null);
    }
  }

  me() {
    return this.request<{ user: SessionPayload }>("/api/auth/me");
  }

  quote(body: {
    communityId: string;
    pickup: { lat: number; lng: number; address: string };
    dropoff: { lat: number; lng: number; address: string };
    promoCode?: string;
    serviceType?: string;
    vehicleCategory?: string;
    rideClass?: string;
  }) {
    return this.request<{
      quote: {
        estimatedFareCents: number;
        distanceMeters: number;
        durationSeconds: number;
        discountCents?: number;
        rideClass?: string;
      };
    }>("/api/v1/pricing/quote", {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  requestRide(body: {
    communityId: string;
    paymentMethod: "CASH" | "CARD";
    pickup: { lat: number; lng: number; address: string };
    dropoff: { lat: number; lng: number; address: string };
    serviceType?: "RIDE";
    vehicleCategory?: "CAR";
    rideClass?: string;
  }) {
    return this.request<{ trip: { id: string; status: string }; request: unknown }>(
      "/api/v1/trips/requests",
      {
        method: "POST",
        body: JSON.stringify({ ...body, serviceType: "RIDE", vehicleCategory: "CAR" }),
      },
    );
  }

  rideClasses() {
    return this.request<{
      rideClasses: Array<{
        id: string;
        label: string;
        shortLabel: string;
        description: string;
        seats: number;
      }>;
    }>("/api/v1/ride-classes");
  }

  driverProfile() {
    return this.request<{
      driver: {
        status: string;
        statusLabel: string;
        statusDetail: string | null;
        bio: string | null;
        isOnline: boolean;
        ratingAvg: number;
        ratingCount: number;
        community: { name: string };
      };
      user: {
        fullName: string;
        email: string | null;
        phone: string | null;
        avatarUrl: string | null;
      };
      vehicle: {
        make: string;
        model: string;
        colour: string;
        plateNumber: string;
        rideClassLabel: string;
        isActive: boolean;
      } | null;
      hasVehicle: boolean;
    }>("/api/v1/driver/profile");
  }

  updateDriverProfile(body: {
    fullName?: string;
    phone?: string | null;
    bio?: string | null;
    vehicle?: {
      make?: string;
      model?: string;
      colour?: string;
      plateNumber?: string;
      year?: number | null;
      rideClass?: string;
    };
  }) {
    return this.request<Record<string, unknown>>("/api/v1/driver/profile", {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  }

  trip(id: string) {
    return this.request<{ trip: Record<string, unknown> }>(`/api/v1/trips/${id}`);
  }

  driverOffers() {
    return this.request<{
      offers: Array<{
        id: string;
        fareCents: number;
        youEarnCents: number;
        pickupMeters: number | null;
        secondsLeft: number;
        tripRequest: {
          pickupAddress: string;
          dropoffAddress: string;
          estimatedFareCents: number;
        };
        expiresAt: string;
      }>;
      activeTrip: { id: string; status: string } | null;
      driver: { isOnline: boolean; status: string };
      hasVehicle: boolean;
    }>("/api/v1/driver/offers");
  }

  setOnline(online: boolean, lat?: number, lng?: number) {
    return this.request<{ driver: { isOnline: boolean } }>("/api/v1/driver/online", {
      method: "POST",
      body: JSON.stringify({ online, lat, lng }),
    });
  }

  acceptOffer(offerId: string) {
    return this.request<{ trip: { id: string } }>(`/api/v1/driver/offers/${offerId}/accept`, {
      method: "POST",
    });
  }

  declineOffer(offerId: string) {
    return this.request<{ ok: boolean }>(`/api/v1/driver/offers/${offerId}/decline`, {
      method: "POST",
    });
  }

  earnings(days = 14) {
    return this.request<{
      wallet?: { availableCents?: number; balanceCents?: number } | null;
      earnings?: { dayCents: number; weekCents: number; monthCents: number };
      youKeptTotalCents?: number;
      dailySeries?: Array<{
        date: string;
        label: string;
        youKeptCents: number;
        platformCents: number;
        fareCents: number;
        tripCount: number;
      }>;
    }>(`/api/v1/driver/earnings?days=${days}`);
  }

  updateProfile(body: { fullName?: string; phone?: string | null }) {
    return this.request<{ user: Record<string, unknown> }>("/api/auth/me", {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  }

  changePassword(body: { currentPassword: string; newPassword: string }) {
    return this.request<{ ok: boolean }>("/api/auth/change-password", {
      method: "POST",
      body: JSON.stringify(body),
    });
  }
}

export function createApiClient(opts: ApiClientOptions) {
  return new ApiClient(opts);
}
