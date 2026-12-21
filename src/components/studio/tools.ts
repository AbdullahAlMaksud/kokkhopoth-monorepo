export async function studioTool(
  name: "plan" | "render" | "wan",
  input: object,
  signal?: AbortSignal,
) {
  const response = await fetch("/api/studio/" + name, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
    signal,
  });
  if (response.status === 403) throw new Error("আবার লগইন করুন।");
  if (!response.ok)
    throw new Error(
      name === "plan"
        ? "মডেল লোড হয়নি। আবার চেষ্টা করুন বা নিজে ফুটেজ বাছুন।"
        : "কাজটি শেষ হয়নি। সংযোগ ও সার্ভারের সেটিংস দেখুন।",
    );
  return response;
}
