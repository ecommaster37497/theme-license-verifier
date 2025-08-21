import { supabase } from "../utils/supabase.js";

export default async function handler(req, res) {
  // CORS
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }
  res.setHeader("Access-Control-Allow-Origin", "*");

  try {
    const key = (req.query.key || "").trim();
    const domain = (req.query.domain || "").trim().toLowerCase();

    if (!key || !domain) {
      return res.status(400).json({ valid: false, message: "Missing key or domain" });
    }

    // Look up exact match (key + domain must match one row and be active)
    const { data, error } = await supabase
      .from("licenses")
      .select("id, license_key, domain, active")
      .eq("license_key", key)
      .eq("domain", domain)
      .eq("active", true)
      .single();

    if (error || !data) {
      return res.status(401).json({
        valid: false,
        message: "Invalid license or domain. Contact support if you think this is a mistake."
      });
    }

    // OK
    return res.status(200).json({ valid: true, message: "License verified ✅" });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ valid: false, message: "Server error" });
  }
}
