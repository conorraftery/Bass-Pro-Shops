import type { RequestHandler } from "express";

export const getSegmentProfile: RequestHandler = async (req, res) => {
  try {
    const userId = String(req.query.userId || "").trim();
    const spaceId = process.env.SEGMENT_SPACE_ID;
    const token = process.env.SEGMENT_PROFILE_TOKEN; // Profiles API token

    if (!spaceId || !token) {
      return res.status(501).json({
        error: "Server not configured",
        message:
          "SEGMENT_SPACE_ID and SEGMENT_PROFILE_TOKEN env vars are required to query Segment Profiles API.",
      });
    }
    if (!userId) {
      return res.status(400).json({ error: "Missing userId" });
    }

    const url = `https://profiles.segment.com/v1/spaces/${encodeURIComponent(
      spaceId,
    )}/collections/users/profiles/user_id:${encodeURIComponent(userId)}/traits`;

    const resp = await fetch(url, {
      headers: {
        Authorization: `Basic ${Buffer.from(token + ":").toString("base64")}`,
        Accept: "application/json",
      },
    });

    if (!resp.ok) {
      const text = await resp.text();
      return res.status(resp.status).json({ error: "Segment error", details: text });
    }

    const data = (await resp.json()) as any;
    res.json({ traits: data.traits ?? data });
  } catch (e: any) {
    res.status(500).json({ error: "Internal error", message: e?.message });
  }
};
