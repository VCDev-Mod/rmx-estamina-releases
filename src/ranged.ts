// Bow and slingshot stamina follows Link's ranged animation lifecycle.
// Animation states start/stop the hold; shooting animation or ammo decrease charges a shot.
// Controller buttons are deliberately not used to decide stamina costs.

export type RangedWeapon = "slingshot" | "bow";

export type RangedEvent =
  | { type: "hold-start"; weapon: RangedWeapon }
  | { type: "drain-stop"; weapon: RangedWeapon }
  | { type: "shot"; weapon: RangedWeapon; signal: "animation" | "ammo" }
  | { type: "hold-release"; weapon: RangedWeapon }
  | { type: "stow"; weapon: RangedWeapon };

export interface RangedAmmoSnapshot {
  slingshot: number | null;
  bow: number | null;
}

interface RangedSets {
  readonly slingshotCharge: readonly string[];
  readonly bowCharge: readonly string[];
  readonly shoot: readonly string[];
}

// A short missing-animation grace bridges one-frame animation transitions. The upper
// charge animation is also tracked so walking and dodging do not end a loaded session.
const PULL_ANIMATION_GRACE = 0.35;

export class RangedTracker {
  private lastPulling = false;
  private lastShooting = false;
  private projectileLoaded = false;
  private draining = false;
  private loadedWeapon: RangedWeapon | null = null;
  private lastAmmo: RangedAmmoSnapshot | null = null;
  private waitForPullReset = false;
  private missingPullSeconds = 0;
  private shotPending = false;
  private pendingShotWeapon: RangedWeapon | null = null;

  constructor(private readonly sets: RangedSets) {}

  isDraining(): boolean { return this.draining; }
  hasLoadedProjectile(): boolean { return this.projectileLoaded || this.shotPending; }
  getLoadedWeapon(): RangedWeapon | null { return this.loadedWeapon ?? this.pendingShotWeapon; }

  private stopSession(out: RangedEvent[]): void {
    if (this.draining && this.loadedWeapon !== null) {
      out.push({ type: "drain-stop", weapon: this.loadedWeapon });
    }
    this.projectileLoaded = false;
    this.draining = false;
    this.loadedWeapon = null;
    this.missingPullSeconds = 0;
  }

  // B is an explicit stow action, not a stamina trigger.
  stowProjectile(): RangedEvent[] {
    const out: RangedEvent[] = [];
    const weapon = this.loadedWeapon ?? this.pendingShotWeapon;
    const wasLoaded = this.projectileLoaded || this.shotPending;
    this.stopSession(out);
    if (wasLoaded && weapon !== null) {
      this.waitForPullReset = true;
      this.shotPending = false;
      this.pendingShotWeapon = null;
      out.push({ type: "stow", weapon });
    }
    return out;
  }

  update(
    bodyName: string,
    allSlotNames: readonly string[] = [],
    ammo: RangedAmmoSnapshot | null = null,
    weaponHint: RangedWeapon | null = null,
    dt = 0,
  ): RangedEvent[] {
    const out: RangedEvent[] = [];
    const names = [bodyName, ...allSlotNames];
    const slingshotPullingNow = names.some((name) => this.sets.slingshotCharge.includes(name));
    const bowPullingNow = names.some((name) => this.sets.bowCharge.includes(name));
    const pullingNow = slingshotPullingNow || bowPullingNow;
    const shootingNow = names.some((name) => this.sets.shoot.includes(name));
    const shootingStarted = shootingNow && !this.lastShooting;
    this.lastShooting = shootingNow;

    const previousAmmo = this.lastAmmo;
    const ammoWeapon = this.loadedWeapon ?? this.pendingShotWeapon;
    const ammoDropped = (this.projectileLoaded || this.shotPending) && ammoWeapon !== null &&
      ammo !== null && previousAmmo !== null &&
      (ammoWeapon === "slingshot"
        ? ammo.slingshot !== null && previousAmmo.slingshot !== null && ammo.slingshot < previousAmmo.slingshot
        : ammo.bow !== null && previousAmmo.bow !== null && ammo.bow < previousAmmo.bow);
    if (ammo !== null) this.lastAmmo = { ...ammo };

    // Charge exactly once when a projectile is fired. Holding a drawn projectile may
    // accumulate the separate per-second drain, but drawing/stowing is not a shot.
    if (!this.waitForPullReset && (shootingStarted || ammoDropped)) {
      const weapon = this.loadedWeapon ?? this.pendingShotWeapon ?? weaponHint;
      this.stopSession(out);
      this.shotPending = false;
      this.pendingShotWeapon = null;
      if (weapon !== null) {
        out.push({
          type: "shot", weapon,
          signal: shootingNow ? "animation" : "ammo",
        });
      }
      this.waitForPullReset = true;
      this.lastPulling = pullingNow;
      return out;
    }

    // Keep a loaded projectile through movement/dodging as long as the ranged charge
    // animation (including its upper-body layer) remains present. If all pull states
    // disappear for longer than the grace, treat it as a released aim and stop draining.
    if (this.projectileLoaded) {
      if (pullingNow) this.missingPullSeconds = 0;
      else this.missingPullSeconds += Math.max(0, dt);
      this.lastPulling = pullingNow;
      if (this.missingPullSeconds >= PULL_ANIMATION_GRACE) {
        const weapon = this.loadedWeapon;
        this.stopSession(out);
        if (weapon !== null) out.push({ type: "hold-release", weapon });
        this.waitForPullReset = false;
      }
      return out;
    }

    if (this.waitForPullReset) {
      if (!shootingNow && !pullingNow) this.waitForPullReset = false;
      this.lastPulling = pullingNow;
      return out;
    }

    const enteredPull = pullingNow && !this.lastPulling;
    this.lastPulling = pullingNow;
    if (enteredPull) {
      this.projectileLoaded = true;
      this.draining = true;
      this.loadedWeapon = weaponHint ?? this.pendingShotWeapon ?? (slingshotPullingNow ? "slingshot" : "bow");
      this.shotPending = true;
      this.pendingShotWeapon = this.loadedWeapon;
      this.missingPullSeconds = 0;
      out.push({ type: "hold-start", weapon: this.loadedWeapon });
    }
    return out;
  }

  reset(): void {
    this.lastPulling = false;
    this.lastShooting = false;
    this.projectileLoaded = false;
    this.draining = false;
    this.loadedWeapon = null;
    this.lastAmmo = null;
    this.waitForPullReset = false;
    this.missingPullSeconds = 0;
    this.shotPending = false;
    this.pendingShotWeapon = null;
  }
}

// BowCharge/BowShoot are shared animation names in the observed child-Link session.
// Weapon identity is resolved from the equipped ranged item in main.ts.
export const BOW_SETS: RangedSets = {
  slingshotCharge: ["SlingshotCharge", "SlingShotCharge"],
  bowCharge: ["BowCharge", "BowChargeUpper"],
  shoot: ["BowShoot", "BowShootEnd", "BowShootNext", "SlingshotShoot", "SlingShotShoot"],
};
