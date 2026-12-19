/**
 * Google Apps Script Web App for MidwestHCI Contact / Feedback Collection
 *
 * SETUP INSTRUCTIONS:
 * 1. Open the MidwestHCI responses spreadsheet (or create one), then:
 *    Extensions > Apps Script.
 * 2. Delete any default code, paste this entire file, and click Save.
 * 3. Deploy > New deployment > Web app.
 * 4. Execute as: Me. Who has access: Anyone.
 * 5. Deploy, grant permissions, and copy the Web app URL (ends in /exec).
 * 6. Paste that URL into GOOGLE_SCRIPT_WEBHOOK_URL in contact-widget.js.
 *
 * Spreadsheet ID (fallback when this script is not bound to a sheet):
 * 1SVDWwV4BQY9uzopgbUd-0uM5bcsafba7rUWtxsNBG_0
 */

var MIDWESTHCI_SPREADSHEET_ID = "1SVDWwV4BQY9uzopgbUd-0uM5bcsafba7rUWtxsNBG_0";

function doPost(e) {
  try {
    // 1. Parse incoming payload
    var data = {};
    if (e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        data = e.parameter || {};
      }
    } else {
      data = e.parameter || {};
    }

    // 2. MISUSE GUARD: Honeypot field check
    // Real users never see 'company_website'; spam bots fill every input.
    if (data.company_website && String(data.company_website).trim() !== "") {
      return createJsonResponse({ status: "success", message: "Received" });
    }

    // 3. MISUSE GUARD: Message content validation
    var rawMessage = (data.message || data.question || "").trim();
    if (!rawMessage) {
      return createJsonResponse({ status: "error", message: "Message content is required." });
    }

    // 4. MISUSE GUARD: Rate limiting via Google CacheService (25s throttle)
    var cache = CacheService.getScriptCache();
    var clientSignature = (data.user_agent || "") + "_" + (data.email || data.affiliation || "");
    var clientKey =
      "mwchi_" +
      Utilities.base64Encode(
        Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, clientSignature)
      );
    if (cache.get(clientKey)) {
      return createJsonResponse({
        status: "error",
        message: "Rate limit: please wait a moment between submissions.",
      });
    }
    cache.put(clientKey, "1", 25);

    // 5. MISUSE GUARD: Formula / CSV Injection sanitization
    // If text starts with =, +, -, or @, prepend a single quote so Sheets won't execute formulas
    var sanitize = function (val, maxLen) {
      if (!val) return "";
      var str = String(val).trim().slice(0, maxLen);
      if (/^[=+\-@]/.test(str)) {
        str = "'" + str;
      }
      return str;
    };

    var name = sanitize(data.name || "Anonymous", 80);
    // Prefer email; fall back to affiliation for older clients
    var email = sanitize(data.email || data.affiliation || "Not provided", 120);
    var topic = sanitize(data.topic || "General Q&A", 80);
    var message = sanitize(rawMessage, 1500);
    var userAgent = sanitize(data.user_agent || "", 180);

    // 6. Open spreadsheet (bound sheet preferred; otherwise open by ID)
    var ss =
      SpreadsheetApp.getActiveSpreadsheet() ||
      SpreadsheetApp.openById(MIDWESTHCI_SPREADSHEET_ID);
    var sheet = ss.getActiveSheet();

    // Auto-create bold frozen header row if sheet is empty
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Timestamp", "Name", "Email", "Topic", "Message", "User Agent"]);
      sheet.getRange(1, 1, 1, 6).setFontWeight("bold").setBackground("#f4ede4");
      sheet.setFrozenRows(1);
    }

    // 7. MISUSE GUARD: Maximum row cap (prevents runaway flooding)
    if (sheet.getLastRow() >= 5000) {
      return createJsonResponse({
        status: "error",
        message: "Response limit reached. Please contact organizers directly.",
      });
    }

    sheet.appendRow([new Date(), name, email, topic, message, userAgent]);

    return createJsonResponse({
      status: "success",
      message: "Feedback submitted successfully.",
    });
  } catch (error) {
    return createJsonResponse({ status: "error", message: error.toString() });
  }
}

function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doGet(e) {
  return ContentService.createTextOutput(
    JSON.stringify({
      status: "active",
      name: "MidwestHCI Contact Webhook",
    })
  ).setMimeType(ContentService.MimeType.JSON);
}
