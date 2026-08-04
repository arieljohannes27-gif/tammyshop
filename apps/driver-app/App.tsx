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
import type { ApiError } from "@mitchellscab/api-client";
import { api, API_URL, formatRand } from "./src/api";
import { colors, styles } from "./src/theme";

type Screen = "boot" | "login" | "home";

type Offer = {
  id: string;
  fareCents: number;
  youEarnCents: number;
  pickupMeters: number | null;
  secondsLeft: number;
  tripRequest: {
    pickupAddress: string;
    dropoffAddress: string;
  };
};

export default function App() {
  const [screen, setScreen] = useState<Screen>("boot");
  const [user, setUser] = useState<SessionPayload | null>(null);
  const [email, setEmail] = useState("driver@mitchellscab.co.za");
  const [password, setPassword] = useState("Demo1234!");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [online, setOnline] = useState(false);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [activeTripId, setActiveTripId] = useState<string | null>(null);
  const [walletCents, setWalletCents] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    const [offersRes, earnings] = await Promise.all([api.driverOffers(), api.earnings()]);
    setOnline(Boolean(offersRes.driver?.isOnline));
    setOffers(offersRes.offers || []);
    setActiveTripId(offersRes.activeTrip?.id ?? null);
    const bal =
      typeof earnings.wallet?.availableCents === "number"
        ? earnings.wallet.availableCents
        : typeof earnings.wallet?.balanceCents === "number"
          ? earnings.wallet.balanceCents
          : null;
    setWalletCents(bal);
  }, []);

  const bootstrap = useCallback(async () => {
    try {
      const me = await api.me();
      if (me.user.role !== "DRIVER") {
        await api.logout();
        setError("Use a driver account in this app.");
        setScreen("login");
        return;
      }
      setUser(me.user);
      setScreen("home");
      await refresh();
    } catch {
      setScreen("login");
    }
  }, [refresh]);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    if (screen !== "home") return;
    const id = setInterval(() => {
      void refresh().catch(() => undefined);
    }, 8000);
    return () => clearInterval(id);
  }, [screen, refresh]);

  async function onLogin() {
    setBusy(true);
    setError(null);
    try {
      const res = await api.login(email.trim(), password);
      if (res.user.role !== "DRIVER") {
        await api.logout();
        setError("Use a driver account in this app.");
        return;
      }
      setUser(res.user);
      setScreen("home");
      await refresh();
    } catch (e) {
      setError((e as ApiError).error || "Login failed");
    } finally {
      setBusy(false);
    }
  }

  async function toggleOnline() {
    setBusy(true);
    setError(null);
    try {
      const next = !online;
      await api.setOnline(next);
      setOnline(next);
      await refresh();
    } catch (e) {
      setError((e as ApiError).error || "Could not update online status");
    } finally {
      setBusy(false);
    }
  }

  async function onAccept(id: string) {
    setBusy(true);
    setError(null);
    try {
      await api.acceptOffer(id);
      await refresh();
    } catch (e) {
      setError((e as ApiError).error || "Accept failed");
    } finally {
      setBusy(false);
    }
  }

  async function onDecline(id: string) {
    setBusy(true);
    setError(null);
    try {
      await api.declineOffer(id);
      await refresh();
    } catch (e) {
      setError((e as ApiError).error || "Decline failed");
    } finally {
      setBusy(false);
    }
  }

  async function onLogout() {
    await api.logout();
    setUser(null);
    setOffers([]);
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
        <Text style={styles.sub}>Driver · Go online. API: {API_URL}</Text>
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
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={styles.brand}>MitchellsCAB</Text>
      <Text style={styles.sub}>
        {user?.fullName} · {online ? "Online" : "Offline"}
        {walletCents != null ? ` · Wallet ${formatRand(walletCents)}` : ""}
      </Text>

      <Pressable
        style={[online ? styles.btnSecondary : styles.btn, busy && styles.btnDisabled]}
        disabled={busy}
        onPress={() => void toggleOnline()}
      >
        <Text style={online ? styles.btnSecondaryText : styles.btnText}>
          {online ? "Go offline" : "Go online"}
        </Text>
      </Pressable>

      {activeTripId ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Active trip</Text>
          <Text style={styles.cardBody}>{activeTripId}</Text>
        </View>
      ) : null}

      <Text style={[styles.label, { marginTop: 24 }]}>Offers</Text>
      {offers.length === 0 ? (
        <Text style={styles.sub}>No pending offers. Stay online near Mitchells Plain.</Text>
      ) : (
        offers.map((o) => (
          <View key={o.id} style={styles.card}>
            <Text style={styles.cardTitle}>
              You earn {formatRand(o.youEarnCents)} · {o.secondsLeft}s left
            </Text>
            <Text style={styles.cardBody}>
              {o.tripRequest.pickupAddress}
              {"\n"}→ {o.tripRequest.dropoffAddress}
              {o.pickupMeters != null ? `\n~${o.pickupMeters} m to pickup` : ""}
            </Text>
            <View style={styles.row}>
              <Pressable
                style={[styles.rowBtn, { backgroundColor: colors.mustard }]}
                disabled={busy}
                onPress={() => void onAccept(o.id)}
              >
                <Text style={styles.btnText}>Accept</Text>
              </Pressable>
              <Pressable
                style={[styles.rowBtn, { backgroundColor: colors.ink }]}
                disabled={busy}
                onPress={() => void onDecline(o.id)}
              >
                <Text style={styles.btnSecondaryText}>Decline</Text>
              </Pressable>
            </View>
          </View>
        ))
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable style={styles.btnGhost} onPress={() => void refresh()}>
        <Text style={styles.btnGhostText}>Refresh</Text>
      </Pressable>
      <Pressable style={styles.btnGhost} onPress={() => void onLogout()}>
        <Text style={styles.btnGhostText}>Sign out</Text>
      </Pressable>
      <StatusBar style="dark" />
    </ScrollView>
  );
}
