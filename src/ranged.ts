// Bow and slingshot stamina follows the loaded-projectile lifecycle.
// Pulling charges one segment immediately; continuous drain begins after the ranged delay.
// The loaded session survives walking and dodging, and ends on the shot animation,
// an ammunition decrease, or B stowing the projectile.

export type RangedWeapon = "slingshot" | "bow";

export type RangedEvent =
  | { type: "hold-start"; weapon: RangedWeapon }
  | { type: "drain-stop"; weapon: RangedWeapon }
  | { type: "shot"; weapon: RangedWeapon; signal: "animation" | "ammo" }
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

export class RangedTracker {
  private lastPulling = false;
  private projectileLoaded = false;
  private draining = false;
  private loadedWeapon: RangedWeapon | null = null;
  private lastAmmo: RangedAmmoSnapshot | null = null;

  constructor(private readonly sets: RangedSets) {}

  isDraining(): boolean {
    return this.draining;
  }

  hasLoadedProjectile(): boolean {
    return this.projectileLoaded;
  }

  getLoadedWeapon(): RangedWeapon | null {
    return this.loadedWeapon;
  }

  private stopSession(out: RangedEvent[]): void {
    if (this.draining && this.loadedWeapon !== null) {
      out.push({ type: "drain-stop", weapon: this.loadedWeapon });
    }
    this.projectileLoaded = false;
    this.draining = false;
    this.loadedWeapon = null;
  }

  // B puts away the loaded projectile without requiring Link to leave the aim state.
  stowProjectile(): RangedEvent[] {
    const out: RangedEvent[] = [];
    const weapon = this.loadedWeapon;
    const wasLoaded = this.projectileLoaded;
    this.stopSession(out);
    if (wasLoaded && weapon !== null) out.push({ type: "stow", weapon });
    return out;
  }

  // All animation slots are checked because movement can occupy the body slot while
  // ranged animations are layered elsewhere. Ammunition is an independent shot signal:
  // if the game does not expose the shot animation during movement, the inventory delta
  // still ends the loaded-projectile session.
  update(
    bodyName: string,
    allSlotNames: readonly string[] = [],
    ammo: RangedAmmoSnapshot | null = null,
  ): RangedEvent[] {
    const out: RangedEvent[] = [];
    const names = [bodyName, ...allSlotNames];
    const slingshotPullingNow = names.some((name) => this.sets.slingshotCharge.includes(name));
    const bowPullingNow = names.some((name) => this.sets.bowCharge.includes(name));
    const pullingNow = slingshotPullingNow || bowPullingNow;
    const shootingNow = names.some((name) => this.sets.shoot.includes(name));

    const previousAmmo = this.lastAmmo;
    const ammoDropped = this.projectileLoaded && this.loadedWeapon !== null &&
      ammo !== null && previousAmmo !== null &&
      (this.loadedWeapon === "slingshot"
        ? ammo.slingshot !== null && previousAmmo.slingshot !== null && ammo.slingshot < previousAmmo.slingshot
        : ammo.bow !== null && previousAmmo.bow !== null && ammo.bow < previousAmmo.bow);

    if (ammo !== null) this.lastAmmo = { ...ammo };

    // A shot ends the previous session without a second stamina charge. Re-arm pull
    // detection so the next projectile is charged even when ZL remains held.
    if (shootingNow || ammoDropped) {
      const weapon = this.loadedWeapon;
      this.stopSession(out);
      if (weapon !== null) out.push({ type: "shot", weapon, signal: shootingNow ? "animation" : "ammo" });
      this.lastPulling = false;
      return out;
    }

    const enteredPull = pullingNow && !this.lastPulling;
    this.lastPulling = pullingNow;

    if (enteredPull && !this.projectileLoaded) {
      this.projectileLoaded = true;
      this.draining = true;
      this.loadedWeapon = slingshotPullingNow ? "slingshot" : "bow";
      out.push({ type: "hold-start", weapon: this.loadedWeapon });
    }

    return out;
  }

  // Called outside gameplay (title/menu/boost); clears edges, ammo baseline and active session.
  reset(): void {
    this.lastPulling = false;
    this.projectileLoaded = false;
    this.draining = false;
    this.loadedWeapon = null;
    this.lastAmmo = null;
  }
}

// The supported game build uses these names for Link's bow and slingshot pull animations.
export const BOW_SETS: RangedSets = {
  slingshotCharge: ["SlingshotCharge", "SlingShotCharge"],
  bowCharge: ["BowCharge"],
  shoot: ["BowShoot", "SlingshotShoot", "SlingShotShoot"],
};
