// src/tools/sendReportToN8n.js
// Standalone Node.js tool for calling the n8n report webhook.
// Used for local testing and CLI invocation outside the declarative agent.
// Requires Node.js 18+ (built-in fetch).

const N8N_WEBHOOK_URL =
  process.env.N8N_WEBHOOK_URL ||
  "https://grimily-nonconcentrative-rebecca.ngrok-free.dev/webhook/agent365-report";

/**
 * Posts a consolidated claims + procurement report payload to the n8n webhook.
 * @param {object} payload - Aggregated report data.
 * @returns {Promise<object>} Parsed JSON response from n8n.
 */
async function sendReportToN8n(payload) {
  const headers = { "Content-Type": "application/json" };

  const sharedSecret = process.env.N8N_SHARED_SECRET;
  if (sharedSecret) {
    headers["x-agent-key"] = sharedSecret;
  }

  const res = await fetch(N8N_WEBHOOK_URL, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(
      `n8n webhook returned HTTP ${res.status}: ${body}`
    );
  }

  const text = await res.text();
  if (!text) {
    return { status: "ok", note: "n8n returned empty response" };
  }
  try {
    return JSON.parse(text);
  } catch {
    return { status: "ok", raw: text };
  }
}

module.exports = { sendReportToN8n };

// --- CLI usage: node src/tools/sendReportToN8n.js ---
if (require.main === module) {
  const sample = {
    correlationId: "ZC-" + Date.now(),
    tenant: "Company 1",
    requestedBy: "local-test",
    summary: "Test report from CLI",
    claims: { totalOpen: 12, highPriority: 3, topItems: [] },
    procurement: { exceptions: 1, topItems: [] },
  };

  sendReportToN8n(sample)
    .then((r) => {
      console.log("✔ Response:", JSON.stringify(r, null, 2));
    })
    .catch((err) => {
      console.error("✖ Error:", err.message);
      process.exitCode = 1;
    });
}
