import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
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

type Screen = "boot" | "login" | "home" | "profile";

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

type DriverProfile = {
  driver: {
    status: string;
    statusLabel: string;
    statusDetail: string | null;
    bio: string | null;
    isOnline: boolean;
    ratingAvg: number;
    ratingCount: number;
    community: { name: string };
    badges?: { id: string; label: string }[];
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
};

/**
 * D1 — Driver Expo: approved profile strip + offers home + edit profile.
 */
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
  const [profile, setProfile] = useState<DriverProfile | null>(null);
  const [bio, setBio] = useState("");
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");

  const refresh = useCallback(async () => {
    const [offersRes, earnings, prof] = await Promise.all([
      api.driverOffers(),
      api.earnings(),
      api.driverProfile().catch(() => null),
    ]);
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
    if (prof) {
      setProfile(prof as DriverProfile);
      setBio(prof.driver.bio || "");
      setPhone(prof.user.phone || "");
      setFullName(prof.user.fullName || "");
    }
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

  async function saveProfile() {
    setBusy(true);
    setError(null);
    try {
      await api.updateDriverProfile({
        fullName: fullName.trim(),
        phone: phone.trim() || null,
        bio: bio.trim() || null,
      });
      await refresh();
      setScreen("home");
    } catch (e) {
      setError((e as ApiError).error || "Could not save");
    } finally {
      setBusy(false);
    }
  }

  async function onLogout() {
    await api.logout();
    setUser(null);
    setOffers([]);
    setProfile(null);
    setScreen("login");
  }

  function absoluteUrl(path: string | null | undefined) {
    if (!path) return null;
    if (path.startsWith("http")) return path;
    return `${API_URL}${path}`;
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
        <Text style={styles.sub}>Driver · Go online · earn 90%</Text>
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

  if (screen === "profile") {
    return (
      <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
        <Text style={styles.brand}>Your profile</Text>
        <Text style={styles.sub}>Photo upload is on the web Settings screen for now.</Text>
        <Text style={styles.label}>Full name</Text>
        <TextInput style={styles.input} value={fullName} onChangeText={setFullName} />
        <Text style={styles.label}>Cell</Text>
        <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Text style={styles.label}>Short intro</Text>
        <TextInput
          style={[styles.input, { minHeight: 88, textAlignVertical: "top" }]}
          value={bio}
          onChangeText={setBio}
          multiline
          maxLength={280}
          placeholder="Local · safe · on time"
        />
        {profile?.vehicle ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Vehicle</Text>
            <Text style={styles.cardBody}>
              {profile.vehicle.colour} {profile.vehicle.make} {profile.vehicle.model}
              {"\n"}
              {profile.vehicle.plateNumber} · {profile.vehicle.rideClassLabel}
              {profile.vehicle.isActive ? " · Active" : ""}
            </Text>
          </View>
        ) : null}
        {profile?.driver.badges && profile.driver.badges.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Academy badges</Text>
            <Text style={styles.cardBody}>
              {profile.driver.badges.map((b) => b.label).join(" · ")}
            </Text>
          </View>
        ) : (
          <Pressable
            style={styles.card}
            onPress={() => void Linking.openURL(`${API_URL}/driver/academy`)}
          >
            <Text style={styles.cardTitle}>Driver Academy</Text>
            <Text style={styles.cardBody}>
              Complete courses to earn badges riders see on your trips.
            </Text>
          </Pressable>
        )}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable
          style={[styles.btn, busy && styles.btnDisabled]}
          disabled={busy}
          onPress={() => void saveProfile()}
        >
          <Text style={styles.btnText}>{busy ? "Saving…" : "Save"}</Text>
        </Pressable>
        <Pressable style={styles.btnGhost} onPress={() => setScreen("home")}>
          <Text style={styles.btnGhostText}>Back to Drive</Text>
        </Pressable>
        <StatusBar style="dark" />
      </ScrollView>
    );
  }

  const avatar = absoluteUrl(profile?.user.avatarUrl);
  const d = profile?.driver;

  return (
    <ScrollView contentContainerStyle={[styles.screen, { backgroundColor: colors.silver }]}>
      <Pressable onPress={() => setScreen("profile")} style={[styles.card, { backgroundColor: colors.paper }]}>
        <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
          {avatar ? (
            <Image source={{ uri: avatar }} style={{ width: 64, height: 64, borderRadius: 32 }} />
          ) : (
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: colors.ink,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ color: colors.mustard, fontWeight: "800", fontSize: 20 }}>
                {(profile?.user.fullName || user?.fullName || "D")
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join("")
                  .toUpperCase()}
              </Text>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{profile?.user.fullName || user?.fullName}</Text>
            <Text style={styles.cardBody}>
              {d?.statusLabel || "Driver"}
              {d ? ` · ★ ${Number(d.ratingAvg).toFixed(1)}` : ""}
              {online ? " · Online" : " · Offline"}
            </Text>
            {d?.bio ? (
              <Text style={[styles.cardBody, { marginTop: 4 }]} numberOfLines={2}>
                {d.bio}
              </Text>
            ) : (
              <Text style={[styles.cardBody, { marginTop: 4 }]}>Tap to add intro · cell · vehicle</Text>
            )}
            {d?.badges && d.badges.length > 0 ? (
              <Text style={[styles.cardBody, { marginTop: 6 }]}>
                {d.badges.map((b) => b.label).join(" · ")}
              </Text>
            ) : null}
          </View>
        </View>
        {profile?.vehicle ? (
          <Text style={[styles.cardBody, { marginTop: 12 }]}>
            {profile.vehicle.colour} {profile.vehicle.make} {profile.vehicle.model} ·{" "}
            {profile.vehicle.plateNumber} · {profile.vehicle.rideClassLabel}
          </Text>
        ) : null}
        {walletCents != null ? (
          <Text style={[styles.cardBody, { marginTop: 6 }]}>Wallet {formatRand(walletCents)}</Text>
        ) : null}
      </Pressable>

      <Pressable
        style={[online ? styles.btnSecondary : styles.btn, busy && styles.btnDisabled]}
        disabled={busy || (d != null && d.status !== "APPROVED" && profile != null)}
        onPress={() => void toggleOnline()}
      >
        <Text style={online ? styles.btnSecondaryText : styles.btnText}>
          {online ? "Go offline" : "Go online"}
        </Text>
      </Pressable>

      <Pressable
        style={[styles.btnSecondary, { marginTop: 10 }]}
        onPress={() => void Linking.openURL(`${API_URL}/driver/academy`)}
      >
        <Text style={styles.btnSecondaryText}>Driver Academy · earn more</Text>
      </Pressable>

      {activeTripId ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Active trip</Text>
          <Text style={styles.cardBody}>{activeTripId}</Text>
        </View>
      ) : null}

      <Text style={[styles.label, { marginTop: 24 }]}>Incoming requests</Text>
      {offers.length === 0 ? (
        <View style={[styles.card, { backgroundColor: colors.paper }]}>
          <Text style={styles.cardTitle}>{online ? "Waiting for a rider" : "You’re offline"}</Text>
          <Text style={styles.cardBody}>
            {online
              ? "When someone books near you, Accept / Decline appears here."
              : "Go online to receive requests."}
          </Text>
        </View>
      ) : (
        offers.map((o) => (
          <View key={o.id} style={[styles.card, { backgroundColor: colors.paper }]}>
            <Text style={styles.cardTitle}>
              You earn {formatRand(o.youEarnCents)} · {o.secondsLeft}s left
            </Text>
            <Text style={styles.cardBody}>
              {o.tripRequest.pickupAddress}
              {"\n"}→ {o.tripRequest.dropoffAddress}
              {o.pickupMeters != null ? `\n~${(o.pickupMeters / 1000).toFixed(1)} km to pickup` : ""}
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
