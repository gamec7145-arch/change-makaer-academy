// =====================================================
// CHANGE MAKER ACADEMY - NEXA AI (Home page)
// POST /api/nexa
//
// Power Messages-er Nexa-r shathe hubohu same — duitai
// api/_nexa-core.js theke ashe (prompt/model/limit/streaming).
// Ekmatro parthokko: Home-e guest-o cholbe, login badhyo na.
// Login thakle frontend token pathay, per-user rate limit lage.
// =====================================================

const { createHandler } = require("./_nexa-core");

module.exports = createHandler({ requireAuth: false });
module.exports.config = { maxDuration: 60 };
