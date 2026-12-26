-- ============================================================
-- CMA security fix (2026-12-26, Stage 4): cma_msg_reactions RLS
--
-- Problem: public.cma_msg_reactions chilo 86 ta public table-er
-- modhye ekmatro RLS OFF table. RLS off thakay anon/authenticated
-- grant diye keu onner reaction porte/likhte/muchhte parto.
--
-- Code kivabe use kore (js/cma-community/cma-community-messaging.js):
--   - cma_react / cma_get_reactions RPC live-e nai, tai shobshomoy
--     direct table fallback chole:
--       SELECT message_id,user_id,reaction WHERE conversation_id=?
--       UPSERT (message_id, conversation_id, user_id, reaction)
--         ON CONFLICT (message_id, user_id)   <- insert + update
--       DELETE WHERE message_id=? AND user_id=myId
--   - Realtime postgres_changes subscription-o ache
--     (conversation_id filter), tai authenticated SELECT lagbei.
--
-- Policy pattern onno reaction table-er motoi
-- (cma_community_reactions / cma_community_comment_reactions):
--   SELECT  : nijer row ba conversation member
--             (cma_mrx_select policy age thekei chilo, RLS off
--              thakay kaj korto na; cma_is_member(text) security
--              definer, cast error-er risk nai)
--   INSERT  : shudhu nijer row (auth.uid() = user_id)
--   UPDATE  : shudhu nijer row (upsert-er conflict update-er jonno)
--   DELETE  : shudhu nijer row
--
-- Idempotent: bar bar run korleo khoti nai. Data drop hoy na.
-- ============================================================

alter table public.cma_msg_reactions enable row level security;

-- Broad select thakle member-check policy orthohin hoye jay, tai nai.
drop policy if exists "cma_msg_reactions_select" on public.cma_msg_reactions;
drop policy if exists "cma_mrx_select" on public.cma_msg_reactions;
create policy "cma_mrx_select"
  on public.cma_msg_reactions
  for select
  to authenticated
  using ((user_id = auth.uid()) or public.cma_is_member(conversation_id));

drop policy if exists "cma_msg_reactions_insert_own" on public.cma_msg_reactions;
create policy "cma_msg_reactions_insert_own"
  on public.cma_msg_reactions
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "cma_msg_reactions_update_own" on public.cma_msg_reactions;
create policy "cma_msg_reactions_update_own"
  on public.cma_msg_reactions
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "cma_msg_reactions_delete_own" on public.cma_msg_reactions;
create policy "cma_msg_reactions_delete_own"
  on public.cma_msg_reactions
  for delete
  to authenticated
  using (auth.uid() = user_id);
