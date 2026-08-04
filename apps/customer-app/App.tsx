import { useCallback, useEffect, useState } from "react";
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

export default function App() {
  const [screen, setScreen] = useState<Screen>("boot");
  const [user, setUser] = useState<SessionPayload | null>(null);
  const [email, setEmail] = useState("customer@mitchellscab.co.za");
  const [password, setPassword] = useState("Demo1234!");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [community, setCommunity] = useState<Community | null>(null);
  const [rideLive, setRideLive] = useState(true);
  const [quoteCents, setQuoteCents] = useState<number | null>(null);
  const [tripId, setTripId] = useState<string | null>(null);
  const [pickupAddress, setPickupAddress] = useState("Town Centre, Mitchells Plain");
  const [dropoffAddress, setDropoffAddress] = useState("Westgate Mall, Mitchells Plain");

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
    const [{ communities }, flags] = await Promise.all([api.communities(), api.flags()]);
    const c =
      communities.find((x) => x.slug === "mitchells-plain") || communities[0] || null;
    setCommunity(c);
    setRideLive(Boolean(flags.features.RIDE));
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
      });
      setQuoteCents(quote.estimatedFareCents);
    } catch (e) {
      setError((e as ApiError).error || "Quote failed");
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
        paymentMethod: "CASH",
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
        <Text style={styles.sub}>Customer · Book a Ride. API: {API_URL}</Text>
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

  return (
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      <Text style={styles.brand}>MitchellsCAB</Text>
      <Text style={styles.sub}>
        Hi {user?.fullName}. {community ? `${community.name} · ${community.city}` : "Loading area…"}
      </Text>

      {!rideLive ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Ride is not live</Text>
          <Text style={styles.cardBody}>Feature flag RIDE is off on the API.</Text>
        </View>
      ) : (
        <>
          <Text style={styles.label}>Pickup</Text>
          <TextInput style={styles.input} value={pickupAddress} onChangeText={setPickupAddress} />
          <Text style={styles.label}>Drop-off</Text>
          <TextInput style={styles.input} value={dropoffAddress} onChangeText={setDropoffAddress} />

          <Pressable
            style={[styles.btn, busy && styles.btnDisabled]}
            disabled={busy || !community}
            onPress={() => void onQuote()}
          >
            <Text style={styles.btnText}>Get fare estimate</Text>
          </Pressable>

          {quoteCents != null ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Estimate {formatRand(quoteCents)}</Text>
              <Text style={styles.cardBody}>Cash payment · car · Ride</Text>
              <Pressable
                style={[styles.btn, busy && styles.btnDisabled]}
                disabled={busy}
                onPress={() => void onRequest()}
              >
                <Text style={styles.btnText}>Book a Ride</Text>
              </Pressable>
            </View>
          ) : null}

          {tripId ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Request sent</Text>
              <Text style={styles.cardBody}>Trip {tripId}</Text>
            </View>
          ) : null}
        </>
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable style={styles.btnGhost} onPress={() => void onLogout()}>
        <Text style={styles.btnGhostText}>Sign out</Text>
      </Pressable>
      <StatusBar style="dark" />
    </ScrollView>
  );
}
