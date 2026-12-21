import test from "node:test";
import assert from "node:assert/strict";
import { Texture, Vector3 } from "three";
import { cameraPath, ease } from "../src/lib/studio/motion/camera.ts";
import { createModel, disposeModel } from "../src/lib/studio/motion/models.ts";
import {
  library,
  models,
  moves,
  shotsFor,
} from "../src/lib/studio/motion/plan.ts";
import { localDirector } from "../src/server/studio/local-llm.mjs";
import { storyboard } from "../src/lib/studio/storyboard.mjs";

const scenes = storyboard(
  "পৃথিবী থেকে চাঁদ দেখি।\nপানির অণুতে অক্সিজেন আছে।\nডিএনএ দেখতে প্যাঁচানো সিঁড়ির মতো।",
);
test("Bengali scene selection and AI shot IDs map only to supported 3D tools", () => {
  assert.deepEqual(
    shotsFor(scenes).map((s) => s.model),
    ["lunar", "water", "helix"],
  );
  assert.equal(shotsFor(scenes, ["moon", "bond", "dna"])[1].focus, "shift");
  for (const ids of [["moon"], ["moon", "unknown", "dna"]])
    assert.throws(() => shotsFor(scenes, ids));
  for (const { model, move } of library) {
    assert(Object.hasOwn(models, model));
    assert(Object.hasOwn(moves, move));
  }
});
test("3D director calls the catalog first and feeds the result to the shot tool", async () => {
  const names = [];
  const call = async (messages, tool) => {
    names.push(tool.name);
    if (names.length === 2) {
      assert.deepEqual(JSON.parse(messages.at(-1).content), library);
      assert.equal(tool.parameters.properties.clips.maxItems, scenes.length);
    }
    return {
      tool_calls: [
        {
          id: "1",
          function: {
            name: tool.name,
            arguments: JSON.stringify({ clips: ["moon", "water", "dna"] }),
          },
        },
      ],
    };
  };
  const ids = await localDirector(scenes, library, call, true);
  assert.deepEqual(names, ["list3DShots", "compose3DScenes"]);
  assert.equal(shotsFor(scenes, ids).length, 3);
  await assert.rejects(
    localDirector(
      scenes,
      library,
      async () => ({ tool_calls: [{ function: { name: "other" } }] }),
      true,
    ),
  );
});
test("camera motion, focus and zoom are repeatable when scrubbing", () => {
  for (const move of Object.keys(moves)) {
    const shot = { ...shotsFor(scenes)[0], move, focus: "wide", zoom: 125 };
    const first = cameraPath(shot, 0),
      last = cameraPath(shot, 1);
    assert.equal(first.zoom, 1.25);
    if (move === "still") assert.deepEqual(first, last);
    else assert.notDeepEqual(first, last);
    if (move === "push") assert(last.distance < first.distance);
    if (move === "pull") assert(last.distance > first.distance);
    assert.deepEqual(cameraPath(shot, 0), first);
  }
  const shift = shotsFor(scenes, ["moon", "bond", "dna"])[1];
  assert.deepEqual(
    [0, 0.49, 1].map((t) => cameraPath(shift, t).shift),
    [0, 0.5, 1],
  );
  assert.deepEqual([-1, 0, 0.5, 1, 2].map(ease), [0, 0, 0.5, 1, 1]);
});
test("all models in all styles reproduce a seeked frame with finite mesh coordinates", () => {
  const maps = { earth: new Texture(), moon: new Texture() };
  for (const name of Object.keys(models))
    for (const theme of ["orbit", "dawn", "pulse"]) {
      const model = createModel(name, theme, maps);
      const pose = (t) => {
        model.animate(t);
        model.group.updateMatrixWorld(true);
        const data = [];
        model.group.traverse((node) => data.push(...node.matrixWorld.elements));
        assert(data.length > 48 && data.every(Number.isFinite));
        return data;
      };
      const start = pose(1.25);
      assert.notDeepEqual(pose(3.5), start);
      assert.deepEqual(pose(1.25), start);
      if (name === "lunar")
        assert(
          Math.abs(
            model.detail.getWorldPosition(new Vector3()).length() - 1.89,
          ) < 0.00001,
        );
      disposeModel(model.group);
    }
});
