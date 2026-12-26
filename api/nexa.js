// =====================================================
// CHANGE MAKER ACADEMY - NEXA AI (Home page)
// POST /api/nexa
//
// Power Messages-er Nexa-r shathe hubohu same — duitai
// api/_nexa-core.js theke ashe (prompt/model/limit/streaming).
// Parthokko shudhu auth/quota: Home-e guest-o cholbe, login badhyo na,
// kintu guest hole stricter per-IP limit (4/min, 30/day) + trusted
// Origin/Referer badhyo. Login thakle token ashe, per-user limit lage.
// Answer-er power Messages-er shathe hubohu same.
// =====================================================

const { createHandler } = require("./_nexa-core");

module.exports = createHandler({ requireAuth: false });
module.exports.config = { maxDuration: 60 };
