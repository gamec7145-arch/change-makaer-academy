-- Owner (Nirif, gamec7145@gmail.com, user_id 2aa21a22-e2ef-4d4e-9be1-fb84b1a97980)
-- ke shob permission dao (Admin + Creator + Developer + Moderator),
-- kintu hiddenly — Admin Panel-er Permission list/search-e tar account
-- kokhono dekhabe na (admin-panel.js-e OWNER_ID filter kora ache).
-- on conflict do nothing: age theke kono role thakle duplicate hobe na.

insert into public.community_creator_roles (user_id, role) values
  ('2aa21a22-e2ef-4d4e-9be1-fb84b1a97980', 'admin'),
  ('2aa21a22-e2ef-4d4e-9be1-fb84b1a97980', 'creator'),
  ('2aa21a22-e2ef-4d4e-9be1-fb84b1a97980', 'developer'),
  ('2aa21a22-e2ef-4d4e-9be1-fb84b1a97980', 'moderator')
on conflict (user_id, role) do nothing;

-- Verify: owner-er 4 ta role thakte hobe
-- select role from public.community_creator_roles
-- where user_id = '2aa21a22-e2ef-4d4e-9be1-fb84b1a97980' order by role;
