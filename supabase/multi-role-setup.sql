-- Multi-role: ekta account-e ekadhik permission (Admin + Creator + ...)
-- community_creator_roles-er PRIMARY KEY chilo shudhu (user_id) — tai
-- ekjon user-er shudhu ekta role thakte parto (Admin dile Creator chole
-- jeto, Creator dile Admin chole jeto).
-- PK-ta (user_id, role) kore dile prottek role-er jonno alada row thakbe.
-- Agekar data (Jihan — admin) thik thakbe, kichu muchbe na.

alter table public.community_creator_roles
  drop constraint community_creator_roles_pkey;

alter table public.community_creator_roles
  add constraint community_creator_roles_pkey primary key (user_id, role);

-- Verify: PK ekhon (user_id, role)
-- select conname, pg_get_constraintdef(oid) as def
-- from pg_constraint
-- where conrelid = 'public.community_creator_roles'::regclass;
