// =====================================================
// CHANGE MAKER ACADEMY - NEXA AI CHAT (Community Messages)
// POST /api/nexa-chat
//
// Power Home-er Nexa-r shathe hubohu same — duitai
// api/_nexa-core.js theke ashe (prompt/model/limit/streaming).
// Ekmatro parthokko: Messages login-gated, tai ekhane Supabase
// session token badhyo, login chara 401 (Gemini quota khoroch hoy na).
// =====================================================

const { createHandler } = require("./_nexa-core");

module.exports = createHandler({ requireAuth: true });
module.exports.config = { maxDuration: 60 };
