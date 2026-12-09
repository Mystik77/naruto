// Hōsenka: five small shots fanned out and staggered. Resolves when the first one lands, so the hit lands once.
import { volleyShots, VOLLEY_COUNT } from "../geometry";
import type { Motion } from "./kit";

export const volley: Motion = {
  hits: true,
  async run(kit, vfx, caster, target) {
    await kit.windUp(caster);
    const from = caster.handPoint();
    const flights = volleyShots(VOLLEY_COUNT, target.center()).map(async (shot) => {
      await kit.wait(shot.delayMs);
      await kit.flyTo(vfx, caster.facing, from, shot.to, 0.6);
    });
    await flights[0];
  },
};
