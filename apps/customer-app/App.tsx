import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import type { SessionPayload } from "@mitchellscab/types";
import type { ApiError, Community } from "@mitchellscab/api-client";
import { api, API_URL, formatRand } from "./src/api";
import { colors, styles } from "./src/theme";

type Screen = "boot" | "login" | "home";

type RideClass = {
  id: string;
  label: string;
  description: string;
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function firstName(full?: string | null) {
  if (!full?.trim()) return null;
  return full.trim().split(/\s+/)[0];
}

/**
 * D1 — Customer Expo book CX closer to website /customer:
 * greeting · places · ride class · cash/card · fare before confirm.
 */
export default function App() {
  const [screen, setScreen] = useState<Screen>("boot");
  const [user, setUser] = useState<SessionPayload | null>(null);
  const [email, setEmail] = useState("customer@mitchellscab.co.za");
  const [password, setPassword] = useState("Demo1234!");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [community, setCommunity] = useState<Community | null>(null);
  const [rideLive, setRideLive] = useState(true);
  const [rideClasses, setRideClasses] = useState<RideClass[]>([]);
  const [rideClass, setRideClass] = useState("SEDAN");
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CARD">("CASH");
  const [quoteCents, setQuoteCents] = useState<number | null>(null);
  const [quoteMeta, setQuoteMeta] = useState<{ km: string; eta: string } | null>(null);
  const [tripId, setTripId] = useState<string | null>(null);
  const [pickupAddress, setPickupAddress] = useState("Town Centre, Mitchells Plain");
  const [dropoffAddress, setDropoffAddress] = useState("Westgate Mall, Mitchells Plain");
  const hello = useMemo(() => greeting(), []);

  const bootstrap = useCallback(async () => {
    try {
      const me = await api.me();
      if (me.user.role !== "CUSTOMER") {
        await api.logout();
        setError("Use a customer account in this app.");
        setScreen("login");
        return;
      }
      setUser(me.user);
      setScreen("home");
      await loadHome();
    } catch {
      setScreen("login");
    }
  }, []);

  async function loadHome() {
    const [{ communities }, flags, classesRes] = await Promise.all([
      api.communities(),
      api.flags(),
      api.rideClasses().catch(() => ({ rideClasses: [] as RideClass[] })),
    ]);
    const c =
      communities.find((x) => x.slug === "mitchells-plain") || communities[0] || null;
    setCommunity(c);
    setRideLive(Boolean(flags.features.RIDE));
    const list = classesRes.rideClasses || [];
    setRideClasses(list);
    if (list.length && !list.some((x) => x.id === "SEDAN")) {
      setRideClass(list[0]!.id);
    }
  }

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  async function onLogin() {
    setBusy(true);
    setError(null);
    try {
      const res = await api.login(email.trim(), password);
      if (res.user.role !== "CUSTOMER") {
        await api.logout();
        setError("Use a customer account in this app.");
        return;
      }
      setUser(res.user);
      setScreen("home");
      await loadHome();
    } catch (e) {
      setError((e as ApiError).error || "Login failed");
    } finally {
      setBusy(false);
    }
  }

  async function onQuote() {
    if (!community) return;
    setBusy(true);
    setError(null);
    setTripId(null);
    try {
      const { quote } = await api.quote({
        communityId: community.id,
        pickup: {
          lat: community.centerLat,
          lng: community.centerLng,
          address: pickupAddress,
        },
        dropoff: {
          lat: community.centerLat + 0.012,
          lng: community.centerLng + 0.008,
          address: dropoffAddress,
        },
        serviceType: "RIDE",
        vehicleCategory: "CAR",
        rideClass,
      });
      setQuoteCents(quote.estimatedFareCents);
      setQuoteMeta({
        km: `${(quote.distanceMeters / 1000).toFixed(1)} km`,
        eta: `~${Math.max(1, Math.round(quote.durationSeconds / 60))} min`,
      });
    } catch (e) {
      setError((e as ApiError).error || "Quote failed");
      setQuoteCents(null);
      setQuoteMeta(null);
    } finally {
      setBusy(false);
    }
  }

  async function onRequest() {
    if (!community) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api.requestRide({
        communityId: community.id,
        paymentMethod,
        pickup: {
          lat: community.centerLat,
          lng: community.centerLng,
          address: pickupAddress,
        },
        dropoff: {
          lat: community.centerLat + 0.012,
          lng: community.centerLng + 0.008,
          address: dropoffAddress,
        },
        rideClass,
      });
      setTripId(res.trip.id);
    } catch (e) {
      setError((e as ApiError).error || "Request failed");
    } finally {
      setBusy(false);
    }
  }

  async function onLogout() {
    await api.logout();
    setUser(null);
    setQuoteCents(null);
    setQuoteMeta(null);
    setTripId(null);
    setScreen("login");
  }

  if (screen === "boot") {
    return (
      <View style={[styles.screen, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator color={colors.ink} />
        <StatusBar style="dark" />
      </View>
    );
  }

  if (screen === "login") {
    return (
      <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
        <Text style={styles.brand}>MitchellsCAB</Text>
        <Text style={styles.sub}>Book a Ride · {API_URL.replace(/^https?:\/\//, "")}</Text>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable
          style={[styles.btn, busy && styles.btnDisabled]}
          disabled={busy}
          onPress={() => void onLogin()}
        >
          <Text style={styles.btnText}>{busy ? "Signing in…" : "Sign in"}</Text>
        </Pressable>
        <StatusBar style="dark" />
      </ScrollView>
    );
  }

  const name = firstName(user?.fullName);

  return (
    <ScrollView
      contentContainerStyle={[styles.screen, { backgroundColor: colors.silver }]}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.sub}>
        {hello}
        {name ? `, ${name}` : ""}
      </Text>
      <Text style={[styles.brand, { marginTop: 4 }]}>Where are we taking you today?</Text>
      <Text style={styles.sub}>
        {community ? community.name : "Loading area…"}
        {community?.city ? ` · ${community.city}` : ""}
      </Text>

      {!rideLive ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Ride is not live</Text>
          <Text style={styles.cardBody}>Feature flag RIDE is off on the API.</Text>
        </View>
      ) : (
        <View style={[styles.card, { backgroundColor: colors.paper }]}>
          <Text style={styles.label}>Pickup</Text>
          <TextInput style={styles.input} value={pickupAddress} onChangeText={setPickupAddress} />
          <Text style={styles.label}>Drop-off</Text>
          <TextInput style={styles.input} value={dropoffAddress} onChangeText={setDropoffAddress} />

          {rideClasses.length > 0 ? (
            <>
              <Text style={styles.label}>Vehicle</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
                {rideClasses.map((c) => {
                  const on = rideClass === c.id;
                  return (
                    <Pressable
                      key={c.id}
                      onPress={() => {
                        setRideClass(c.id);
                        setQuoteCents(null);
                        setQuoteMeta(null);
                      }}
                      style={{
                        flexGrow: 1,
                        minWidth: "28%",
                        borderRadius: 16,
                        borderWidth: 1,
                        borderColor: on ? colors.mustard : colors.border,
                        backgroundColor: on ? "rgba(255,199,44,0.35)" : colors.silver,
                        padding: 12,
                      }}
                    >
                      <Text style={{ fontWeight: "700", color: colors.ink, fontSize: 13 }}>{c.label}</Text>
                      <Text style={{ marginTop: 2, fontSize: 11, color: colors.textSecondary }}>
                        {c.description}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          ) : null}

          <Text style={styles.label}>Pay with</Text>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 4 }}>
            {(["CASH", "CARD"] as const).map((m) => {
              const on = paymentMethod === m;
              return (
                <Pressable
                  key={m}
                  onPress={() => setPaymentMethod(m)}
                  style={{
                    flex: 1,
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: on ? colors.mustard : colors.border,
                    backgroundColor: on ? "rgba(255,199,44,0.3)" : colors.silver,
                    paddingVertical: 14,
                    alignItems: "center",
                  }}
                >
                  <Text style={{ fontWeight: "600", color: colors.ink }}>
                    {m === "CASH" ? "Cash" : "Card"}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            style={[styles.btn, busy && styles.btnDisabled]}
            disabled={busy || !community}
            onPress={() => void onQuote()}
          >
            <Text style={styles.btnText}>{busy ? "Getting fare…" : "Get fare estimate"}</Text>
          </Pressable>

          {quoteCents != null ? (
            <View style={[styles.card, { marginTop: 16, backgroundColor: colors.silver }]}>
              <Text style={[styles.brand, { fontSize: 28 }]}>{formatRand(quoteCents)}</Text>
              <Text style={styles.cardBody}>
                {quoteMeta ? `${quoteMeta.km} · ${quoteMeta.eta}` : "Estimate"}
                {" · "}
                {paymentMethod === "CASH" ? "Cash" : "Card"}
              </Text>
              <Pressable
                style={[styles.btn, busy && styles.btnDisabled]}
                disabled={busy}
                onPress={() => void onRequest()}
              >
                <Text style={styles.btnText}>Confirm ride</Text>
              </Pressable>
            </View>
          ) : null}

          {tripId ? (
            <View style={[styles.card, { marginTop: 12, backgroundColor: colors.silver }]}>
              <Text style={styles.cardTitle}>Request sent</Text>
              <Text style={styles.cardBody}>
                Drivers nearby will get your offer. Trip {tripId.slice(0, 8)}…
              </Text>
            </View>
          ) : null}
        </View>
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable style={styles.btnGhost} onPress={() => void onLogout()}>
        <Text style={styles.btnGhostText}>Sign out</Text>
      </Pressable>
      <StatusBar style="dark" />
    </ScrollView>
  );
}
