export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { phone, amount } = req.body || {};

    if (!/^254[17]\d{8}$/.test(String(phone)) ||
        !Number.isInteger(Number(amount)) ||
        Number(amount) < 1 || Number(amount) > 100000) {
      return res.status(400).json({ error: "Invalid phone or amount" });
    }

    const key = process.env.MPESA_CONSUMER_KEY;
    const secret = process.env.MPESA_CONSUMER_SECRET;

    if (!key || !secret) {
      return res.status(500).json({ error: "Payment setup incomplete" });
    }

    const credentials = Buffer.from(`${key}:${secret}`).toString("base64");

    const tokenResponse = await fetch(
      "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      { headers: { Authorization: `Basic ${credentials}` } }
    );

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.access_token) {
      return res.status(502).json({ error: "Could not connect to payment service" });
    }

    return res.status(501).json({
      error: "Payment callback and Passkey setup are still required."
    });
  } catch {
    return res.status(500).json({ error: "Payment service unavailable" });
  }
}
