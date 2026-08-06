"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button, Card, Input, Label, PageHeader, Select, Skeleton, Textarea } from "@/components/ui";

type ProfilePayload = {
  driver: {
    status: string;
    statusLabel: string;
    statusDetail: string | null;
    rejectionReason: string | null;
    bio: string | null;
    isOnline: boolean;
    ratingAvg: number;
    ratingCount: number;
    community: { name: string };
    badges?: { id: string; label: string; earnedAt: string }[];
  };
  user: {
    fullName: string;
    email: string | null;
    phone: string | null;
    avatarUrl: string | null;
  };
  vehicle: {
    id: string;
    make: string;
    model: string;
    colour: string;
    plateNumber: string;
    year: number | null;
    rideClass: string;
    rideClassLabel: string;
    isActive: boolean;
  } | null;
  hasVehicle: boolean;
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

export default function DriverSettingsPage() {
  const [profile, setProfile] = useState<ProfilePayload | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [colour, setColour] = useState("");
  const [plate, setPlate] = useState("");
  const [year, setYear] = useState("");
  const [rideClass, setRideClass] = useState("SEDAN");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [profileBusy, setProfileBusy] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);
  const [pwBusy, setPwBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function applyProfile(data: ProfilePayload) {
    setProfile(data);
    setFullName(data.user.fullName || "");
    setPhone(data.user.phone || "");
    setBio(data.driver.bio || "");
    if (data.vehicle) {
      setMake(data.vehicle.make);
      setModel(data.vehicle.model);
      setColour(data.vehicle.colour);
      setPlate(data.vehicle.plateNumber);
      setYear(data.vehicle.year ? String(data.vehicle.year) : "");
      setRideClass(data.vehicle.rideClass);
    }
  }

  async function load() {
    const res = await fetch("/api/v1/driver/profile");
    const data = await res.json();
    if (res.ok) applyProfile(data);
  }

  useEffect(() => {
    void load();
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileErr(null);
    setProfileMsg(null);
    setProfileBusy(true);
    try {
      const res = await fetch("/api/v1/driver/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim() || null,
          bio: bio.trim() || null,
          vehicle: {
            make: make.trim(),
            model: model.trim(),
            colour: colour.trim(),
            plateNumber: plate.trim(),
            year: year.trim() ? Number(year) : null,
            rideClass,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save profile");
      applyProfile(data);
      setProfileMsg("Profile saved");
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : "Could not save profile");
    } finally {
      setProfileBusy(false);
    }
  }

  async function uploadAvatar(file: File) {
    setProfileErr(null);
    setProfileMsg(null);
    setAvatarBusy(true);
    try {
      const form = new FormData();
      form.set("avatar", file);
      const res = await fetch("/api/v1/driver/profile", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      applyProfile(data);
      setProfileMsg("Photo updated — riders see this on trip");
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setAvatarBusy(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwErr(null);
    setPwMsg(null);
    if (newPassword !== confirmPassword) {
      setPwErr("New passwords do not match");
      return;
    }
    setPwBusy(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not change password");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwMsg("Password updated");
    } catch (err) {
      setPwErr(err instanceof Error ? err.message : "Could not change password");
    } finally {
      setPwBusy(false);
    }
  }

  if (!profile) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const { driver, user, vehicle } = profile;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Your profile"
        description="How riders see you — photo, intro, contact, and your car."
      />

      {/* Identity hero */}
      <Card elevated className="overflow-hidden p-0">
        <div className="bg-gradient-to-br from-mustard/40 via-paper to-silver px-5 py-6 sm:px-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={avatarBusy}
              className="relative mx-auto h-24 w-24 shrink-0 overflow-hidden rounded-full border-4 border-paper bg-ink shadow-lg sm:mx-0"
              aria-label="Change profile photo"
            >
              {user.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center font-display text-2xl font-bold text-mustard">
                  {initials(user.fullName)}
                </span>
              )}
              <span className="absolute inset-x-0 bottom-0 bg-ink/70 py-1 text-center text-[10px] font-semibold text-paper">
                {avatarBusy ? "…" : "Edit"}
              </span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void uploadAvatar(f);
                e.target.value = "";
              }}
            />
            <div className="min-w-0 flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <h2 className="font-display text-2xl font-bold tracking-tight text-ink">{user.fullName}</h2>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    driver.status === "APPROVED"
                      ? "bg-mustard text-ink"
                      : driver.status === "PENDING"
                        ? "bg-silver text-ink"
                        : "bg-danger/15 text-danger"
                  }`}
                >
                  {driver.statusLabel}
                </span>
              </div>
              <p className="mt-1 text-sm text-text-secondary">
                ★ {Number(driver.ratingAvg).toFixed(1)}
                {driver.ratingCount > 0 ? ` · ${driver.ratingCount} ratings` : " · new driver"}
                {" · "}
                {driver.community.name}
                {driver.isOnline ? " · Online now" : ""}
              </p>
              {driver.bio ? (
                <p className="mt-3 text-sm leading-relaxed text-ink">{driver.bio}</p>
              ) : (
                <p className="mt-3 text-sm text-text-muted">Add a short intro below so riders know who you are.</p>
              )}
              {driver.badges && driver.badges.length > 0 ? (
                <div className="mt-3 flex flex-wrap justify-center gap-1.5 sm:justify-start">
                  {driver.badges.map((b) => (
                    <span
                      key={b.id}
                      className="rounded-full bg-mustard px-2.5 py-1 text-[11px] font-semibold text-ink"
                    >
                      {b.label}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-xs text-text-muted">
                  Complete Driver Academy courses to earn badges riders see on your trips.
                </p>
              )}
              {driver.statusDetail ? (
                <p className="mt-2 text-xs text-text-muted">{driver.statusDetail}</p>
              ) : null}
              {driver.rejectionReason ? (
                <p className="mt-1 text-sm text-danger">{driver.rejectionReason}</p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="grid gap-3 border-t border-border/60 bg-paper p-5 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium text-text-muted">Cell</p>
            <p className="mt-0.5 font-medium text-ink">{user.phone || "Not set"}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-text-muted">Vehicle</p>
            <p className="mt-0.5 font-medium text-ink">
              {vehicle
                ? `${vehicle.colour} ${vehicle.make} ${vehicle.model}`
                : "No vehicle — add below or on Documents"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-text-muted">Plate · class</p>
            <p className="mt-0.5 font-medium text-ink">
              {vehicle ? `${vehicle.plateNumber} · ${vehicle.rideClassLabel}` : "—"}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Link
          href="/driver/academy"
          className="rounded-2xl border border-border/70 bg-paper px-3 py-3 text-center text-sm font-semibold text-ink shadow-sm"
        >
          Academy
        </Link>
        <Link
          href="/driver/earnings"
          className="rounded-2xl border border-border/70 bg-paper px-3 py-3 text-center text-sm font-semibold text-ink shadow-sm"
        >
          Earnings
        </Link>
        <Link
          href="/driver/lost-property"
          className="rounded-2xl border border-border/70 bg-paper px-3 py-3 text-center text-sm font-semibold text-ink shadow-sm"
        >
          Lost property
        </Link>
        <Link
          href="/driver/documents"
          className="rounded-2xl border border-border/70 bg-paper px-3 py-3 text-center text-sm font-semibold text-ink shadow-sm"
        >
          Documents
        </Link>
        <Link
          href="/driver/support"
          className="rounded-2xl border border-border/70 bg-paper px-3 py-3 text-center text-sm font-semibold text-ink shadow-sm"
        >
          Help
        </Link>
      </div>

      <form onSubmit={saveProfile} className="space-y-6">
        <Card elevated className="space-y-4 p-5">
          <h3 className="font-display text-lg font-semibold text-ink">About you</h3>
          <div>
            <Label htmlFor="fullName">Full name</Label>
            <Input
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              minLength={2}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="phone">Cell number</Label>
            <Input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+27 …"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={user.email || ""} disabled className="mt-1 opacity-70" />
            <p className="mt-1 text-xs text-text-muted">Login email — contact support to change it.</p>
          </div>
          <div>
            <Label htmlFor="bio">Short intro</Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={280}
              rows={3}
              placeholder="e.g. Local driver · clean car · school runs welcome"
              className="mt-1"
            />
            <p className="mt-1 text-xs text-text-muted">{bio.length}/280</p>
          </div>
        </Card>

        <Card elevated className="space-y-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-semibold text-ink">Your vehicle</h3>
              <p className="mt-1 text-sm text-text-secondary">
                {vehicle?.isActive ? "Active · shown to riders on trip" : "Add details so dispatch can match you"}
              </p>
            </div>
            <Link href="/driver/documents" className="mc-link shrink-0 text-sm">
              Documents →
            </Link>
          </div>
          <div>
            <Label>Vehicle type</Label>
            <Select className="mt-1" value={rideClass} onChange={(e) => setRideClass(e.target.value)}>
              <option value="HATCHBACK">Hatchback</option>
              <option value="SEDAN">Sedan</option>
              <option value="SEVEN_SEATER">7-seater</option>
            </Select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Make</Label>
              <Input className="mt-1" value={make} onChange={(e) => setMake(e.target.value)} required />
            </div>
            <div>
              <Label>Model</Label>
              <Input className="mt-1" value={model} onChange={(e) => setModel(e.target.value)} required />
            </div>
            <div>
              <Label>Colour</Label>
              <Input className="mt-1" value={colour} onChange={(e) => setColour(e.target.value)} required />
            </div>
            <div>
              <Label>Plate</Label>
              <Input className="mt-1" value={plate} onChange={(e) => setPlate(e.target.value)} required />
            </div>
            <div>
              <Label>Year</Label>
              <Input
                className="mt-1"
                inputMode="numeric"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2019"
              />
            </div>
          </div>
        </Card>

        {profileErr ? <p className="text-sm text-danger">{profileErr}</p> : null}
        {profileMsg ? <p className="text-sm text-success">{profileMsg}</p> : null}
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={profileBusy}>
          {profileBusy ? "Saving…" : "Save profile"}
        </Button>
      </form>

      <Card elevated className="p-5">
        <h3 className="font-display text-lg font-semibold text-ink">Password</h3>
        <form onSubmit={changePassword} className="mt-4 space-y-4">
          <div>
            <Label htmlFor="currentPassword">Current password</Label>
            <Input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="newPassword">New password</Label>
            <Input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="confirmPassword">Confirm new password</Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
              className="mt-1"
            />
          </div>
          {pwErr ? <p className="text-sm text-danger">{pwErr}</p> : null}
          {pwMsg ? <p className="text-sm text-success">{pwMsg}</p> : null}
          <Button type="submit" disabled={pwBusy}>
            {pwBusy ? "Updating…" : "Update password"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
