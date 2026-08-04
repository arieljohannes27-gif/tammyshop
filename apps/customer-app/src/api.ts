import * as SecureStore from "expo-secure-store";
import { createApiClient } from "@mitchellscab/api-client";

const TOKEN_KEY = "mitchellscab_access_token";

/** API base — set EXPO_PUBLIC_API_URL to your machine LAN IP when testing on device. */
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:3000";

export const api = createApiClient({
  baseUrl: API_URL,
  tokenStore: {
    getToken: () => SecureStore.getItemAsync(TOKEN_KEY),
    setToken: async (token) => {
      if (token) await SecureStore.setItemAsync(TOKEN_KEY, token);
      else await SecureStore.deleteItemAsync(TOKEN_KEY);
    },
  },
});

export function formatRand(cents: number) {
  return `R ${(cents / 100).toFixed(2)}`;
}
