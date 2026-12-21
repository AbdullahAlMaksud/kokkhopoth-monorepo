import { test } from "node:test";
import assert from "node:assert/strict";
import { looks, workflow, outputFile } from "../src/lib/studio/wan.mjs";
import { subtitles } from "../src/server/studio/captions.mjs";
import { localDirector } from "../src/server/studio/local-llm.mjs";

test("Wan binds prompt, style and orientation only to a fixed graph", () => {
  const prompts = new Set();
  for (const id of Object.keys(looks))
    for (const portrait of [true, false]) {
      const graph = workflow("An orbiting moon", id, portrait, 42);
      const { width, height } = graph[6].inputs;
      assert.equal(width / height, portrait ? 9 / 16 : 16 / 9);
      assert.equal(graph[11].class_type, "SaveVideo");
      assert.equal(graph[8].inputs.seed, 42);
      assert(graph[4].inputs.text.endsWith("An orbiting moon"));
      prompts.add(graph[4].inputs.text);
    }
  assert.equal(prompts.size, 4);
  assert.throws(() => workflow("scene", "prototype", false, 0));
});
test("Wan distinguishes pending and failed jobs and only retrieves its own MP4", () => {
  assert.equal(outputFile(undefined), null);
  assert.throws(() => outputFile({ status: { status_str: "error" } }));
  const record = (filename) => ({
    outputs: {
      11: { images: [{ filename, subfolder: "kokkhopoth", type: "output" }] },
    },
  });
  assert.equal(
    outputFile(record("shot_00001_.mp4")).get("filename"),
    "shot_00001_.mp4",
  );
  assert.throws(() => outputFile(record("../private.mp4")));
});
test("subtitle text cannot inject ASS commands or extra events", () => {
  const ass = subtitles(
    [{ text: "{\\pos(5,5)}\nআলো", credit: "NASA", seconds: 5 }],
    720,
    1280,
    "orbit",
  );
  assert(!ass.includes("\\pos("));
  assert.equal(ass.match(/Dialogue:/g).length, 3);
  assert(ass.includes("0:00:05.00"));
});
test("tool results are sent back to the model in order and unknown calls are refused", async () => {
  const called = [];
  const call = async (messages, tool) => {
    called.push(tool.name);
    if (called.length === 2)
      assert.equal(JSON.parse(messages.at(-1).content)[0].id, "sun");
    return {
      tool_calls: [
        {
          id: "1",
          function: {
            name: tool.name,
            arguments: JSON.stringify({ clips: ["sun"] }),
          },
        },
      ],
    };
  };
  const scene = [{ text: "সূর্য" }],
    clips = [{ id: "sun" }];
  assert.deepEqual(await localDirector(scene, clips, call), ["sun"]);
  assert.deepEqual(called, ["listFootage", "arrangeShots"]);
  await assert.rejects(
    localDirector(scene, clips, async () => ({
      tool_calls: [{ function: { name: "unknown" } }],
    })),
  );
});
