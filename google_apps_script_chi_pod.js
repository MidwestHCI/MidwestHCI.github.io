/**
 * Google Apps Script Web App for MidwestHCI CHI Pod Event Registration
 *
 * SETUP INSTRUCTIONS:
 * 1. Open the CHI Pod registrations sheet, then Extensions > Apps Script.
 * 2. Delete any default code, paste this entire file, and click Save.
 * 3. Deploy > New deployment > Web app.
 * 4. Execute as: Me. Who has access: Anyone.
 * 5. Deploy, grant permissions, and copy the Web app URL (ends in /exec).
 */

var CHI_POD_SPREADSHEET_ID = "1htgVH4INaIciJ82w0msFji3pzzoEwuil1T5ypjV_F38";
var MAX_ROWS = 1000;
var GLOBAL_BURST_LIMIT_PER_MIN = 15;

function doPost(e) {
  try {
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

    // 1. Honeypot check
    if (data.company_website && String(data.company_website).trim() !== "") {
      return createJsonResponse({ status: "success", message: "Received" });
    }

    // 2. Sanitize helper (formula / CSV injection guard + length cap)
    var sanitize = function (val, maxLen) {
      if (!val) return "";
      var str = String(val).trim().slice(0, maxLen);
      if (/^[=+\-@]/.test(str)) {
        str = "'" + str;
      }
      return str;
    };

    var fullName = sanitize(data.fullName || data.name || "", 120);
    var emailRaw = String(data.email || "").trim().toLowerCase().slice(0, 160);
    var email = sanitize(emailRaw, 160);
    var affiliation = sanitize(data.affiliation || "", 160);
    var role = sanitize(data.role || "", 80);
    var notes = sanitize(data.notes || "", 800);
    var userAgent = sanitize(data.user_agent || "", 180);

    // 3. Required field validation
    if (!fullName || !emailRaw || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw) || !affiliation || !role) {
      return createJsonResponse({ status: "error", message: "Missing or invalid required fields." });
    }

    // 4. Rate limiting (per-client 25s + global 15/min burst cap)
    var cache = CacheService.getScriptCache();
    var clientSig = (data.user_agent || "") + "_" + emailRaw;
    var clientKey =
      "chipod_" +
      Utilities.base64Encode(
        Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, clientSig)
      );
    if (cache.get(clientKey)) {
      return createJsonResponse({ status: "error", message: "Rate limit: please wait a moment." });
    }

    var burstCount = parseInt(cache.get("chipod_global_burst") || "0", 10);
    if (burstCount >= GLOBAL_BURST_LIMIT_PER_MIN) {
      return createJsonResponse({ status: "error", message: "Busy right now; please try again shortly." });
    }
    cache.put(clientKey, "1", 25);
    cache.put("chipod_global_burst", String(burstCount + 1), 60);

    // 5. Open spreadsheet (bound sheet preferred; otherwise open by ID)
    var ss =
      SpreadsheetApp.getActiveSpreadsheet() ||
      SpreadsheetApp.openById(CHI_POD_SPREADSHEET_ID);
    var sheet = ss.getActiveSheet();

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Timestamp", "Full Name", "Email", "Affiliation", "Role", "Notes", "User Agent"]);
      sheet.getRange(1, 1, 1, 7).setFontWeight("bold").setBackground("#f4ede4");
      sheet.setFrozenRows(1);
    }

    // 6. Hard row cap
    if (sheet.getLastRow() >= MAX_ROWS) {
      return createJsonResponse({ status: "error", message: "Registration capacity reached." });
    }

    // 7. Duplicate-email check (column C = Email)
    if (sheet.getLastRow() > 1) {
      var existingEmails = sheet.getRange(2, 3, sheet.getLastRow() - 1, 1).getValues();
      for (var i = 0; i < existingEmails.length; i++) {
        if (String(existingEmails[i][0] || "").trim().toLowerCase() === emailRaw) {
          return createJsonResponse({ status: "success", message: "Already registered." });
        }
      }
    }

    sheet.appendRow([new Date(), fullName, email, affiliation, role, notes, userAgent]);

    return createJsonResponse({ status: "success", message: "Registration recorded." });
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
      name: "MidwestHCI CHI Pod Registration Webhook",
    })
  ).setMimeType(ContentService.MimeType.JSON);
}
