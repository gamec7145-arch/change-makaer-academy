-- ============================================================
-- CHANGE MAKER ACADEMY — CONVERSATION DELETE (PERMANENT)
-- Supabase Dashboard → SQL Editor → ei file er content Run koro.
--
-- SOMOSSA: Conversation Delete korle inbox theke chole jeto,
-- kintu back kore fire ashle abar dekha jeto. Karon: delete
-- korar somoy cma_conversation_participants theke nijer row-ta
-- sorate hoy, kintu RLS-te DELETE policy chilo na — tai delete
-- "success" dekhaleo asole 0 row muchto (Supabase RLS-blocked
-- delete-e kono error dey na), ar inbox reload hole abar ashto.
--
-- FIX: User shudhu NIJER participant row-ta delete korte parbe
-- (onno karor row na). Eita sudhu nijeke conversation theke
-- soray; onno jon-er kache conversation thakbei.
-- ============================================================

drop policy if exists "cma_conversation_participants_delete_own" on public.cma_conversation_participants;
create policy "cma_conversation_participants_delete_own" on public.cma_conversation_participants
  for delete using (auth.uid() = user_id);
