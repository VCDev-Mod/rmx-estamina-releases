// Bow and slingshot stamina follows the loaded-projectile lifecycle.
// The pull animation charges one segment and starts continuous drain. Walking and
// dodge animations do not end that session; the shot animation or B stow does.
// A shot never has a separate cost: the initial pull is the one-time segment charge.

export type RangedEvent =
  | { type: "hold-start" }   // charge 1 segment and begin the continuous hold drain
  | { type: "drain-stop" };  // stop the continuous drain; no additional shot cost

interface RangedSets {
  readonly charge: readonly string[];
  readonly shoot: readonly string[];
}

export class RangedTracker {
  private lastPulling = false;
  private lastShooting = false;
  private projectileLoaded = false;
  private draining = false;

  constructor(private readonly sets: RangedSets) {}

  isDraining(): boolean {
    return this.draining;
  }

  hasLoadedProjectile(): boolean {
    return this.projectileLoaded;
  }

  private stopSession(out: RangedEvent[]): void {
    if (this.draining) out.push({ type: "drain-stop" });
    this.projectileLoaded = false;
    this.draining = false;
  }

  // B puts away the loaded projectile without requiring Link to leave the aim state.
  stowProjectile(): RangedEvent[] {
    const out: RangedEvent[] = [];
    this.stopSession(out);
    return out;
  }

  // Check all animation slots: movement may remain in the body slot while a ranged
  // pull or shot animation is layered into another slot.
  update(bodyName: string, allSlotNames: readonly string[] = []): RangedEvent[] {
    const out: RangedEvent[] = [];
    const names = [bodyName, ...allSlotNames];
    const pullingNow = names.some((name) => this.sets.charge.includes(name));
    const shootingNow = names.some((name) => this.sets.shoot.includes(name));
    const enteredPull = pullingNow && !this.lastPulling;
    const enteredShot = shootingNow && !this.lastShooting;

    this.lastPulling = pullingNow;
    this.lastShooting = shootingNow;

    // The shot ends the previous loaded-projectile session. It does not charge another
    // segment; charging happens only when the next pull animation begins.
    if (enteredShot) {
      this.stopSession(out);
      return out;
    }

    // Start one session per pull animation. Do not stop it on LockOnMove, walking,
    // BackFlip, SideStep or Jump: these animations can occur with the projectile loaded.
    if (enteredPull && !this.projectileLoaded && !shootingNow) {
      this.projectileLoaded = true;
      this.draining = true;
      out.push({ type: "hold-start" });
    }

    return out;
  }

  // Called outside gameplay (title/menu/boost); clears edges as well as the active session.
  reset(): void {
    this.lastPulling = false;
    this.lastShooting = false;
    this.projectileLoaded = false;
    this.draining = false;
  }
}

// Bow and slingshot use the same Link animations in the supported game build.
export const BOW_SETS: RangedSets = {
  charge: ["BowCharge", "SlingshotCharge", "SlingShotCharge"],
  shoot: ["BowShoot", "SlingshotShoot", "SlingShotShoot"],
};
