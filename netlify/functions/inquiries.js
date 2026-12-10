const { ObjectId } = require("mongodb");
const { getInquiriesCollection } = require("../../lib/mongo");
const { readSession } = require("../../lib/admin-session");

function json(statusCode, payload) {
  return {
    statusCode: statusCode,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    body: JSON.stringify(payload)
  };
}

function parseBody(event) {
  try { return JSON.parse(event.body || "{}"); }
  catch (_) { return null; }
}

function validText(value, min, max) {
  return typeof value === "string" && value.trim().length >= min && value.trim().length <= max;
}

exports.handler = async function (event) {
  if (!process.env.MONGODB_URI || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || !process.env.ADMIN_SESSION_SECRET) {
    return json(503, { error: "The enquiry inbox is not configured yet." });
  }

  if (event.httpMethod === "POST") {
    const input = parseBody(event);
    if (!input) return json(400, { error: "Please check the form and try again." });
    if (String(input.website || "").trim()) return json(200, { ok: true });

    const name = String(input.name || "").trim();
    const email = String(input.email || "").trim();
    const company = String(input.company || "").trim();
    const service = String(input.service || "").trim();
    const budget = String(input.budget || "").trim();
    const message = String(input.message || "").trim();

    if (!validText(name, 2, 120)) return json(400, { error: "Please enter a valid name." });
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json(400, { error: "Please enter a valid email address." });
    if (!validText(company, 2, 160)) return json(400, { error: "Please enter a valid company or brand name." });
    if (!validText(service, 1, 160)) return json(400, { error: "Please choose a service." });
    if (budget.length > 120) return json(400, { error: "Please shorten the budget field." });
    if (!validText(message, 20, 6000)) return json(400, { error: "Please provide a message between 20 and 6000 characters." });

    try {
      const collection = await getInquiriesCollection();
      await collection.insertOne({
        created_at: new Date(),
        name: name,
        email: email,
        company: company,
        service: service,
        budget: budget,
        message: message,
        status: "new"
      });
      return json(201, { ok: true });
    } catch (error) {
      console.error("Could not save inquiry:", error && error.name ? error.name : "database error");
      return json(502, { error: "We couldn’t save your enquiry just now. Please try again." });
    }
  }

  if (event.httpMethod === "GET" || event.httpMethod === "PATCH") {
    if (!readSession(event)) return json(401, { error: "Please sign in to view enquiries." });

    try {
      const collection = await getInquiriesCollection();
      if (event.httpMethod === "GET") {
        const rows = await collection.find({}, {
          projection: { name: 1, email: 1, company: 1, service: 1, budget: 1, message: 1, status: 1, created_at: 1 }
        }).sort({ created_at: -1 }).limit(500).toArray();
        return json(200, rows.map(function (row) {
          return {
            id: String(row._id),
            created_at: row.created_at,
            name: row.name,
            email: row.email,
            company: row.company,
            service: row.service,
            budget: row.budget,
            message: row.message,
            status: row.status
          };
        }));
      }

      const input = parseBody(event);
      if (!input || !ObjectId.isValid(String(input.id || "")) || !["new", "contacted", "archived"].includes(input.status)) {
        return json(400, { error: "That enquiry update is not valid." });
      }
      const result = await collection.updateOne(
        { _id: new ObjectId(input.id) },
        { $set: { status: input.status } }
      );
      if (!result.matchedCount) return json(404, { error: "That enquiry could not be found." });
      return json(200, { ok: true });
    } catch (error) {
      console.error("Could not manage enquiries:", error && error.name ? error.name : "database error");
      return json(502, { error: "Enquiries could not be loaded or updated. Please try again." });
    }
  }

  return json(405, { error: "Method not allowed." });
};