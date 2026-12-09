// Shock Wave, Mud Flow: a wave rises at the caster's hand, rolls to the target and collapses.
import { stopShortX } from "../geometry";
import { drawWave } from "../shapes/ground";
import type { Motion } from "./kit";

export const wave: Motion = {
  hits: true,
  async run(kit, vfx, caster, target) {
    const start = caster.handPoint().x;
    const finish = stopShortX(start, target.x, caster.facing);
    const shape = drawWave(vfx);
    kit.placeOnGround(shape, start, target, caster.facing);
    shape.scale.y = 0;

    await kit.tweens.add(120, (v) => {
      shape.scale.y = v;
    });

    await kit.tweens.add(vfx.travelMs, (v) => {
      shape.x = start + (finish - start) * v;
    });

    kit.fadeAway(shape, { shrink: true });
  },
};
