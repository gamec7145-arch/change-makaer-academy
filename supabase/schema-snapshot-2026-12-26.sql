-- ============================================================
-- CMA base schema snapshot — 2026-12-26 (Stage 4)
-- Live Supabase project theke READ-ONLY neya reference snapshot.
--
-- *** REFERENCE SNAPSHOT — BLINDLY RUN KORO NA ***
-- Order guide: supabase/migrations/README.md dekho. Ei file-er
-- uddesho: Dashboard-e haate banano base table/function/policy
-- gula repo-te record rakha, jate hariye na jay / review kora jay.
--
-- Ki ache: 86 public table (column/type/default/not-null,
-- PK/unique/check inline), FK (guarded DO block), 72 index,
-- 35 function/RPC (security definer flag shoho), 23 trigger,
-- RLS on/off + 224 policy, realtime publication table list,
-- storage bucket list (naam/public shudhu, data na).
-- Ki nai: table data, auth user, storage object/policy, Edge
-- Function code (supabase/functions/ dekho), grant/ACL detail,
-- Dashboard webhook/cron setting, kono secret/key value.
--
-- Runnable kina: section gula motamuti idempotent kore sajano
-- (create table if not exists / drop policy if exists / guarded
-- FK+trigger), kintu puropuri fresh-project restore guarantee na:
-- extension (pg_net, pgcrypto...) age lagte pare, function body
-- onno table/type-er upor nirbhor korte pare, ar bucket/realtime
-- section reference-only comment. Fresh restore lagle age
-- migrations/README order + ei snapshot miliye plan korte hobe.
-- Secret scan: function body-te token-like string pele redact
-- kora hoyeche, niche flag ache. push_config-er moto table-e
-- secret DATA thakle sheta ei file-e ana-i hoy nai.
-- ============================================================

-- Extensions live-e chilo (reference): pg_net 0.20.4, pg_stat_statements 1.11, pgcrypto 1.3, plpgsql 1.0, supabase_vault 0.3.1, uuid-ossp 1.1

-- View/materialized/sequence (reference, definition ekhane nai):
--   S admission_comments_id_seq
--   S app_broadcasts_id_seq
--   S class_prep_mcq_posts_id_seq
--   S cma_exam_results_id_seq
--   S deposit_requests_id_seq
--   S guide_chapters_id_seq
--   S guide_items_id_seq
--   S guide_posts_id_seq
--   S orders_id_seq
--   S services_id_seq
--   S student_stories_id_seq
--   S wallet_transactions_id_seq

-- ============================================================
-- 1) TABLE (column + PK/unique/check inline; FK section 2-te)
-- ============================================================

create table if not exists public."admission_classes" (
  "id" uuid default gen_random_uuid() not null,
  "title" text not null,
  "description" text,
  "thumbnail_url" text,
  "youtube_url" text,
  "teacher_name" text,
  "teacher_photo_url" text,
  "sheet_title" text,
  "sheet_url" text,
  "group_key" text,
  "sort_order" integer default 0 not null,
  "is_active" boolean default true not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "admission_classes_pkey" PRIMARY KEY (id)
);

create table if not exists public."admission_comments" (
  "id" bigint generated always as identity not null,
  "class_id" uuid not null,
  "user_id" uuid not null,
  "user_name" text,
  "avatar_url" text,
  "content" text not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "admission_comments_content_check" CHECK (((char_length(content) >= 1) AND (char_length(content) <= 1000))),
  constraint "admission_comments_pkey" PRIMARY KEY (id)
);

create table if not exists public."admission_mcq_posts" (
  "id" uuid default gen_random_uuid() not null,
  "group_key" text,
  "subject" text not null,
  "chapter" text not null,
  "chapter_name" text,
  "title" text not null,
  "caption" text,
  "image_url" text,
  "duration" integer default 20 not null,
  "questions" jsonb default '[]'::jsonb not null,
  "sort_order" integer default 0 not null,
  "is_active" boolean default true not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "admission_mcq_posts_pkey" PRIMARY KEY (id)
);

create table if not exists public."admission_sheets" (
  "id" uuid default gen_random_uuid() not null,
  "title" text not null,
  "caption" text,
  "thumbnail_url" text,
  "image_url" text,
  "image_urls" text[],
  "pdf_url" text,
  "group_key" text,
  "sort_order" integer default 0 not null,
  "is_active" boolean default true not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "admission_sheets_pkey" PRIMARY KEY (id)
);

create table if not exists public."app_broadcasts" (
  "id" bigint generated always as identity not null,
  "title" text not null,
  "body" text not null,
  "page" text default '?'::text,
  "created_at" timestamp with time zone default now(),
  "source" text,
  "status" text,
  "sent_count" integer,
  "sent_at" timestamp with time zone,
  constraint "app_broadcasts_pkey" PRIMARY KEY (id)
);

create table if not exists public."banners" (
  "id" uuid default gen_random_uuid() not null,
  "image_url" text not null,
  "link_url" text,
  "alt_text" text,
  "sort_order" integer default 0,
  "is_active" boolean default true,
  "created_at" timestamp with time zone default now(),
  constraint "banners_pkey" PRIMARY KEY (id)
);

create table if not exists public."class_prep_mcq_posts" (
  "id" bigint default nextval('class_prep_mcq_posts_id_seq'::regclass) not null,
  "program" text not null,
  "class_no" integer not null,
  "group_key" text,
  "subject" text not null,
  "chapter" text not null,
  "chapter_name" text not null,
  "title" text not null,
  "caption" text,
  "duration" integer default 20 not null,
  "questions" jsonb default '[]'::jsonb not null,
  "image_url" text,
  "sort_order" integer default 0 not null,
  "is_active" boolean default true not null,
  "created_at" timestamp with time zone default now() not null,
  "updated_at" timestamp with time zone default now() not null,
  constraint "class_prep_mcq_posts_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_ad_requests" (
  "id" uuid default gen_random_uuid() not null,
  "title" text not null,
  "ad_text" text not null,
  "budget" numeric(12,2) default 0 not null,
  "status" text default 'pending'::text not null,
  "created_by" uuid not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_ad_requests_budget_check" CHECK ((budget >= (0)::numeric)),
  constraint "cma_ad_requests_status_check" CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text]))),
  constraint "cma_ad_requests_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_admin_users" (
  "user_id" uuid not null,
  "email" text not null,
  "created_at" timestamp with time zone default now(),
  constraint "cma_admin_users_pkey" PRIMARY KEY (user_id),
  constraint "cma_admin_users_email_key" UNIQUE (email)
);

create table if not exists public."cma_admins" (
  "user_id" uuid not null,
  constraint "cma_admins_pkey" PRIMARY KEY (user_id)
);

create table if not exists public."cma_ai_chats" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid not null,
  "title" text default 'New chat'::text not null,
  "created_at" timestamp with time zone default now() not null,
  "updated_at" timestamp with time zone default now() not null,
  constraint "cma_ai_chats_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_ai_messages" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid not null,
  "role" text not null,
  "content" text not null,
  "chat_id" uuid,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_ai_messages_role_check" CHECK ((role = ANY (ARRAY['user'::text, 'assistant'::text]))),
  constraint "cma_ai_messages_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_batch_students" (
  "id" uuid default gen_random_uuid() not null,
  "batch_id" uuid not null,
  "name" text not null,
  "phone" text,
  "roll" text,
  "created_by" uuid,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_batch_students_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_batches" (
  "id" uuid default gen_random_uuid() not null,
  "name" text not null,
  "class_name" text,
  "subject" text,
  "monthly_fee" numeric default 0 not null,
  "created_by" uuid,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_batches_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_blocked_users" (
  "id" uuid default gen_random_uuid() not null,
  "blocker_user_id" uuid not null,
  "blocked_user_id" uuid not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_blocked_users_check" CHECK ((blocker_user_id <> blocked_user_id)),
  constraint "cma_blocked_users_pkey" PRIMARY KEY (id),
  constraint "cma_blocked_users_blocker_user_id_blocked_user_id_key" UNIQUE (blocker_user_id, blocked_user_id)
);

create table if not exists public."cma_chat_settings" (
  "user_id" uuid not null,
  "conversation_id" uuid not null,
  "bg_url" text,
  "reaction" text default '👍'::text not null,
  "nickname_other" text,
  "nickname_me" text,
  constraint "cma_chat_settings_pkey" PRIMARY KEY (user_id, conversation_id)
);

create table if not exists public."cma_chat_themes" (
  "conversation_id" uuid not null,
  "bg_url" text,
  "updated_by" uuid,
  "updated_at" timestamp with time zone default now(),
  constraint "cma_chat_themes_pkey" PRIMARY KEY (conversation_id)
);

create table if not exists public."cma_click_events" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid,
  "user_email" text,
  "section" text not null,
  "label" text,
  "page" text,
  "created_at" timestamp with time zone default now() not null,
  "item" text,
  constraint "cma_click_events_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_community_comment_reactions" (
  "id" uuid default gen_random_uuid() not null,
  "comment_id" uuid not null,
  "user_id" uuid not null,
  "reaction_type" text not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_community_comment_reactions_reaction_type_check" CHECK ((reaction_type = ANY (ARRAY['like'::text, 'love'::text, 'haha'::text, 'wow'::text, 'sad'::text, 'angry'::text]))),
  constraint "cma_community_comment_reactions_pkey" PRIMARY KEY (id),
  constraint "cma_community_comment_reactions_comment_id_user_id_key" UNIQUE (comment_id, user_id)
);

create table if not exists public."cma_community_comments" (
  "id" uuid default gen_random_uuid() not null,
  "post_id" uuid not null,
  "user_id" uuid not null,
  "parent_id" uuid,
  "content" text not null,
  "created_at" timestamp with time zone default now() not null,
  "updated_at" timestamp with time zone default now() not null,
  constraint "cma_community_comments_content_check" CHECK ((length(TRIM(BOTH FROM content)) > 0)),
  constraint "cma_community_comments_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_community_friendships" (
  "id" uuid default gen_random_uuid() not null,
  "requester_id" uuid not null,
  "addressee_id" uuid not null,
  "status" text default 'pending'::text not null,
  "created_at" timestamp with time zone default now() not null,
  "updated_at" timestamp with time zone default now() not null,
  constraint "cma_community_friendships_status_check" CHECK ((status = ANY (ARRAY['pending'::text, 'accepted'::text]))),
  constraint "cma_friends_no_self" CHECK ((requester_id <> addressee_id)),
  constraint "cma_community_friendships_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_community_notifications" (
  "id" uuid default gen_random_uuid() not null,
  "recipient_id" uuid not null,
  "sender_id" uuid,
  "post_id" uuid,
  "target_user_id" uuid,
  "notification_type" text not null,
  "is_read" boolean default false not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_community_notifications_notification_type_check" CHECK ((notification_type = ANY (ARRAY['reaction'::text, 'comment'::text, 'reply'::text, 'friend_request'::text, 'friend_accept'::text]))),
  constraint "cma_community_notifications_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_community_posts" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid not null,
  "content" text default ''::text not null,
  "image_url" text,
  "created_at" timestamp with time zone default now() not null,
  "post_scope" text default 'community_home'::text not null,
  "media_type" text default 'image'::text not null,
  "tagged_user_ids" uuid[] default '{}'::uuid[] not null,
  "location" text,
  "sound_id" uuid,
  "description" text,
  "thumbnail_url" text,
  "hide_reactions" boolean default false not null,
  "video_overlays" jsonb,
  "video_filter" text,
  "video_effect" text,
  "comments_enabled" boolean default true not null,
  "made_for_kids" boolean default false not null,
  constraint "cma_community_posts_media_type_check" CHECK ((media_type = ANY (ARRAY['image'::text, 'video'::text]))),
  constraint "cma_community_posts_scope_check" CHECK ((post_scope = ANY (ARRAY['community_home'::text, 'creator_panel'::text]))),
  constraint "cma_community_posts_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_community_private_info" (
  "user_id" uuid not null,
  "mobile_number" text default ''::text,
  "address" text default ''::text,
  "updated_at" timestamp with time zone default now(),
  constraint "cma_community_private_info_pkey" PRIMARY KEY (user_id)
);

create table if not exists public."cma_community_profiles" (
  "user_id" uuid not null,
  "full_name" text default 'Community Member'::text not null,
  "short_description" text default ''::text,
  "institution" text default ''::text,
  "avatar_url" text default ''::text,
  "updated_at" timestamp with time zone default now(),
  "mobile_number_public" text,
  "address_public" text,
  "mobile_number_is_public" boolean default false not null,
  "address_is_public" boolean default false not null,
  "cover_url" text,
  "username" text,
  "date_of_birth" date,
  "last_seen" timestamp with time zone,
  constraint "cma_profiles_username_format" CHECK (((username IS NULL) OR (username ~ '^[a-z][a-z0-9_]{2,29}$'::text))),
  constraint "cma_community_profiles_pkey" PRIMARY KEY (user_id),
  constraint "cma_profiles_username_unique" UNIQUE (username)
);

create table if not exists public."cma_community_reactions" (
  "id" uuid default gen_random_uuid() not null,
  "post_id" uuid not null,
  "user_id" uuid not null,
  "reaction_type" text not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_community_reactions_type_check" CHECK ((reaction_type = ANY (ARRAY['like'::text, 'love'::text, 'haha'::text, 'wow'::text, 'sad'::text, 'angry'::text]))),
  constraint "cma_community_reactions_pkey" PRIMARY KEY (id),
  constraint "cma_community_reactions_post_id_user_id_key" UNIQUE (post_id, user_id)
);

create table if not exists public."cma_community_shares" (
  "id" uuid default gen_random_uuid() not null,
  "post_id" uuid not null,
  "user_id" uuid,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_community_shares_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_conversation_nicknames" (
  "id" uuid default gen_random_uuid() not null,
  "conversation_id" uuid not null,
  "setter_user_id" uuid not null,
  "target_user_id" uuid not null,
  "nickname" text not null,
  "updated_at" timestamp with time zone default now() not null,
  constraint "cma_conversation_nicknames_check" CHECK ((setter_user_id <> target_user_id)),
  constraint "cma_conversation_nicknames_pkey" PRIMARY KEY (id),
  constraint "cma_conversation_nicknames_conversation_id_setter_user_id_t_key" UNIQUE (conversation_id, setter_user_id, target_user_id)
);

create table if not exists public."cma_conversation_participants" (
  "id" uuid default gen_random_uuid() not null,
  "conversation_id" uuid not null,
  "user_id" uuid not null,
  "nickname" text,
  "joined_at" timestamp with time zone default now() not null,
  constraint "cma_conversation_participants_pkey" PRIMARY KEY (id),
  constraint "cma_conversation_participants_conversation_id_user_id_key" UNIQUE (conversation_id, user_id)
);

create table if not exists public."cma_conversation_settings" (
  "id" uuid default gen_random_uuid() not null,
  "conversation_id" uuid not null,
  "user_id" uuid not null,
  "theme_image_url" text,
  "default_reaction" text default '❤️'::text not null,
  "notifications_enabled" boolean default true not null,
  "created_at" timestamp with time zone default now() not null,
  "updated_at" timestamp with time zone default now() not null,
  constraint "cma_conversation_settings_pkey" PRIMARY KEY (id),
  constraint "cma_conversation_settings_conversation_id_user_id_key" UNIQUE (conversation_id, user_id)
);

create table if not exists public."cma_conversations" (
  "id" uuid default gen_random_uuid() not null,
  "created_at" timestamp with time zone default now() not null,
  "updated_at" timestamp with time zone default now() not null,
  "conversation_type" text default 'direct'::text not null,
  "direct_key" text,
  constraint "cma_conversations_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_course_codes" (
  "id" uuid default gen_random_uuid() not null,
  "course" text not null,
  "code" text not null,
  "is_active" boolean default true not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_course_codes_code_check" CHECK ((code ~ '^[0-9]{6}$'::text)),
  constraint "cma_course_codes_course_check" CHECK ((course = ANY (ARRAY['ssc'::text, 'hsc'::text, 'admission'::text]))),
  constraint "cma_course_codes_pkey" PRIMARY KEY (id),
  constraint "cma_course_codes_course_code_key" UNIQUE (course, code)
);

create table if not exists public."cma_course_settings" (
  "course" text not null,
  "value" numeric default 0 not null,
  "updated_at" timestamp with time zone default now() not null,
  constraint "cma_course_settings_course_check" CHECK ((course = ANY (ARRAY['ssc'::text, 'hsc'::text, 'admission'::text]))),
  constraint "cma_course_settings_value_check" CHECK ((value >= (0)::numeric)),
  constraint "cma_course_settings_pkey" PRIMARY KEY (course)
);

create table if not exists public."cma_events" (
  "id" uuid default gen_random_uuid() not null,
  "title" text not null,
  "event_date" date not null,
  "description" text,
  "created_by" uuid not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_events_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_exam_results" (
  "id" bigint generated always as identity not null,
  "user_id" uuid default auth.uid() not null,
  "exam_id" text not null,
  "exam_title" text not null,
  "section" text not null,
  "subject" text,
  "total" integer not null,
  "correct" integer not null,
  "wrong" integer default 0 not null,
  "skipped" integer default 0 not null,
  "seconds" integer default 0 not null,
  "answers" jsonb default '[]'::jsonb not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_exam_results_check" CHECK (((correct >= 0) AND (correct <= total))),
  constraint "cma_exam_results_total_check" CHECK ((total > 0)),
  constraint "cma_exam_results_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_fee_payments" (
  "id" uuid default gen_random_uuid() not null,
  "batch_id" uuid not null,
  "student_id" uuid not null,
  "student_name" text default ''::text not null,
  "month" text not null,
  "amount" numeric not null,
  "method" text default 'cash'::text not null,
  "receipt_no" text not null,
  "created_by" uuid,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_fee_payments_pkey" PRIMARY KEY (id),
  constraint "cma_fee_payments_receipt_no_key" UNIQUE (receipt_no)
);

create table if not exists public."cma_gift_claims" (
  "id" uuid default gen_random_uuid() not null,
  "gift_id" uuid not null,
  "user_id" uuid not null,
  "user_name" text,
  "user_email" text,
  "member_id" text,
  "gift_type" text not null,
  "class_no" text,
  "subject" text,
  "rank" integer,
  "details" jsonb,
  "status" text default 'pending'::text not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_gift_claims_status_check" CHECK ((status = ANY (ARRAY['pending'::text, 'reviewed'::text, 'done'::text]))),
  constraint "cma_gift_claims_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_groups" (
  "id" uuid default gen_random_uuid() not null,
  "name" text not null,
  "description" text,
  "created_by" uuid not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_groups_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_marketplace_items" (
  "id" uuid default gen_random_uuid() not null,
  "title" text not null,
  "price" numeric(12,2) default 0 not null,
  "description" text,
  "image_url" text,
  "created_by" uuid not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_marketplace_items_price_check" CHECK ((price >= (0)::numeric)),
  constraint "cma_marketplace_items_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_message_attachments" (
  "id" uuid default gen_random_uuid() not null,
  "message_id" uuid not null,
  "file_url" text not null,
  "file_name" text not null,
  "file_type" text,
  "file_size" bigint,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_message_attachments_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_message_hidden_for" (
  "id" uuid default gen_random_uuid() not null,
  "message_id" uuid not null,
  "user_id" uuid not null,
  "hidden_at" timestamp with time zone default now() not null,
  constraint "cma_message_hidden_for_pkey" PRIMARY KEY (id),
  constraint "cma_message_hidden_for_message_id_user_id_key" UNIQUE (message_id, user_id)
);

create table if not exists public."cma_message_reactions" (
  "id" uuid default gen_random_uuid() not null,
  "message_id" uuid not null,
  "user_id" uuid not null,
  "emoji" text not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_message_reactions_pkey" PRIMARY KEY (id),
  constraint "cma_message_reactions_message_id_user_id_key" UNIQUE (message_id, user_id)
);

create table if not exists public."cma_message_status" (
  "id" uuid default gen_random_uuid() not null,
  "message_id" uuid not null,
  "user_id" uuid not null,
  "delivered_at" timestamp with time zone,
  "seen_at" timestamp with time zone,
  constraint "cma_message_status_pkey" PRIMARY KEY (id),
  constraint "cma_message_status_message_id_user_id_key" UNIQUE (message_id, user_id)
);

create table if not exists public."cma_messages" (
  "id" uuid default gen_random_uuid() not null,
  "conversation_id" uuid not null,
  "sender_id" uuid not null,
  "message_type" text default 'text'::text not null,
  "content" text,
  "attachment_url" text,
  "attachment_name" text,
  "reply_to" uuid,
  "created_at" timestamp with time zone default now() not null,
  "edited_at" timestamp with time zone,
  "deleted_at" timestamp with time zone,
  "file_url" text,
  "file_name" text,
  "duration" integer,
  "status" text default 'sent'::text not null,
  "delivered_at" timestamp with time zone,
  "seen_at" timestamp with time zone,
  "reaction" text,
  "reactions" jsonb default '{}'::jsonb not null,
  constraint "cma_messages_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_msg_reactions" (
  "message_id" text not null,
  "conversation_id" text not null,
  "user_id" uuid default auth.uid() not null,
  "reaction" text not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_msg_reactions_pkey" PRIMARY KEY (message_id, user_id)
);

create table if not exists public."cma_omr_results" (
  "id" uuid default gen_random_uuid() not null,
  "exam_post_id" text not null,
  "exam_title" text default ''::text not null,
  "student_name" text not null,
  "roll" text,
  "answers" text default ''::text not null,
  "correct" integer default 0 not null,
  "total" integer default 0 not null,
  "percent" integer default 0 not null,
  "created_by" uuid,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_omr_results_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_pages" (
  "id" uuid default gen_random_uuid() not null,
  "name" text not null,
  "description" text,
  "created_by" uuid not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_pages_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_point_claims" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid not null,
  "source_type" text not null,
  "source_id" text not null,
  "points" integer not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_point_claims_pkey" PRIMARY KEY (id),
  constraint "cma_point_claims_user_id_source_type_source_id_key" UNIQUE (user_id, source_type, source_id)
);

create table if not exists public."cma_point_ledger" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid not null,
  "source_type" text,
  "source_id" text,
  "points" integer not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_point_ledger_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_point_redeems" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid not null,
  "user_email" text,
  "user_name" text,
  "points" integer not null,
  "taka" numeric not null,
  "method" text not null,
  "number" text not null,
  "status" text default 'pending'::text not null,
  "created_at" timestamp with time zone default now() not null,
  "decided_at" timestamp with time zone,
  constraint "cma_point_redeems_method_check" CHECK ((method = ANY (ARRAY['bkash'::text, 'nagad'::text]))),
  constraint "cma_point_redeems_status_check" CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'cancelled'::text]))),
  constraint "cma_point_redeems_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_point_settings" (
  "key" text not null,
  "value" numeric not null,
  "label" text default ''::text not null,
  "updated_at" timestamp with time zone default now() not null,
  constraint "cma_point_settings_value_check" CHECK ((value > (0)::numeric)),
  constraint "cma_point_settings_pkey" PRIMARY KEY (key)
);

create table if not exists public."cma_profile_views" (
  "id" uuid default gen_random_uuid() not null,
  "profile_id" uuid not null,
  "viewer_id" uuid not null,
  "viewed_at" timestamp with time zone default now() not null,
  constraint "cma_profile_views_pkey" PRIMARY KEY (id),
  constraint "cma_profile_views_profile_id_viewer_id_key" UNIQUE (profile_id, viewer_id)
);

create table if not exists public."cma_ranking_gifts" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid not null,
  "week_start" timestamp with time zone not null,
  "class_no" text not null,
  "subject" text not null,
  "rank" integer not null,
  "gift_type" text not null,
  "status" text default 'picked'::text not null,
  "picked_at" timestamp with time zone default now() not null,
  "claimed_at" timestamp with time zone,
  "claim_details" jsonb,
  "created_at" timestamp with time zone default now() not null,
  "updated_at" timestamp with time zone default now() not null,
  constraint "cma_ranking_gifts_gift_type_check" CHECK ((gift_type = ANY (ARRAY['points50'::text, 'creator'::text, 'points100'::text, 'discount50'::text, 'story'::text, 'banner'::text]))),
  constraint "cma_ranking_gifts_status_check" CHECK ((status = ANY (ARRAY['picked'::text, 'claimed'::text, 'expired'::text]))),
  constraint "cma_ranking_gifts_pkey" PRIMARY KEY (id),
  constraint "cma_ranking_gifts_user_id_week_start_class_no_subject_key" UNIQUE (user_id, week_start, class_no, subject)
);

create table if not exists public."cma_sounds" (
  "id" uuid default gen_random_uuid() not null,
  "title" text not null,
  "audio_url" text not null,
  "cover_url" text,
  "source_type" text default 'library'::text not null,
  "source_post_id" uuid,
  "author_id" uuid,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_sounds_source_type_check" CHECK ((source_type = ANY (ARRAY['library'::text, 'reel'::text]))),
  constraint "cma_sounds_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_stories" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid not null,
  "media_url" text not null,
  "media_type" text not null,
  "created_at" timestamp with time zone default now() not null,
  "expires_at" timestamp with time zone default (now() + '24:00:00'::interval) not null,
  constraint "cma_stories_media_type_check" CHECK ((media_type = ANY (ARRAY['image'::text, 'video'::text]))),
  constraint "cma_stories_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_story_views" (
  "id" uuid default gen_random_uuid() not null,
  "story_id" uuid not null,
  "user_id" uuid not null,
  "viewed_at" timestamp with time zone default now() not null,
  constraint "cma_story_views_pkey" PRIMARY KEY (id),
  constraint "cma_story_views_story_id_user_id_key" UNIQUE (story_id, user_id)
);

create table if not exists public."cma_teachers" (
  "id" uuid default gen_random_uuid() not null,
  "name" text not null,
  "subject" text default ''::text not null,
  "phone" text,
  "photo_url" text,
  "community_user_id" uuid,
  "sort_order" integer default 0 not null,
  "is_active" boolean default true not null,
  "created_at" timestamp with time zone default now() not null,
  "show_on_homepage" boolean default true not null,
  "show_on_teachers_page" boolean default true not null,
  constraint "cma_teachers_pkey" PRIMARY KEY (id)
);

create table if not exists public."cma_user_messaging_settings" (
  "user_id" uuid not null,
  "show_last_seen" boolean default true not null,
  "notifications_enabled" boolean default true not null,
  "last_seen_at" timestamp with time zone,
  "created_at" timestamp with time zone default now() not null,
  "updated_at" timestamp with time zone default now() not null,
  constraint "cma_user_messaging_settings_pkey" PRIMARY KEY (user_id)
);

create table if not exists public."cma_video_comments" (
  "id" uuid default gen_random_uuid() not null,
  "video_key" text not null,
  "user_id" uuid not null,
  "user_name" text,
  "content" text not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "cma_video_comments_pkey" PRIMARY KEY (id)
);

create table if not exists public."community_comments" (
  "id" uuid default gen_random_uuid() not null,
  "post_id" uuid not null,
  "user_id" uuid not null,
  "comment_text" text not null,
  "created_at" timestamp with time zone default now(),
  constraint "community_comments_pkey" PRIMARY KEY (id)
);

create table if not exists public."community_creator_roles" (
  "user_id" uuid not null,
  "role" text not null,
  "created_at" timestamp with time zone default now(),
  constraint "community_creator_roles_pkey" PRIMARY KEY (user_id, role)
);

create table if not exists public."community_notifications" (
  "id" uuid default gen_random_uuid() not null,
  "recipient_id" uuid not null,
  "sender_id" uuid,
  "post_id" uuid,
  "notification_type" text not null,
  "is_read" boolean default false,
  "created_at" timestamp with time zone default now(),
  constraint "community_notifications_notification_type_check" CHECK ((notification_type = ANY (ARRAY['reaction'::text, 'comment'::text]))),
  constraint "community_notifications_pkey" PRIMARY KEY (id)
);

create table if not exists public."community_posts" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid not null,
  "post_type" text default 'community'::text not null,
  "caption" text,
  "image_url" text,
  "created_at" timestamp with time zone default now(),
  "post_scope" text default 'community_home'::text not null,
  constraint "community_posts_post_scope_check" CHECK ((post_scope = ANY (ARRAY['community_home'::text, 'creator_panel'::text]))),
  constraint "community_posts_post_type_check" CHECK ((post_type = ANY (ARRAY['community'::text, 'creator'::text]))),
  constraint "community_posts_pkey" PRIMARY KEY (id)
);

create table if not exists public."community_private_profiles" (
  "user_id" uuid not null,
  "phone" text,
  "address" text,
  constraint "community_private_profiles_pkey" PRIMARY KEY (user_id)
);

create table if not exists public."community_profiles" (
  "user_id" uuid not null,
  "display_name" text,
  "avatar_url" text,
  "cover_url" text,
  "school" text,
  "created_at" timestamp with time zone default now(),
  "short_description" text,
  constraint "community_profiles_pkey" PRIMARY KEY (user_id)
);

create table if not exists public."community_reactions" (
  "id" uuid default gen_random_uuid() not null,
  "post_id" uuid not null,
  "user_id" uuid not null,
  "reaction" text not null,
  "created_at" timestamp with time zone default now(),
  "reaction_type" text default '👍'::text,
  constraint "community_reactions_pkey" PRIMARY KEY (id),
  constraint "community_reactions_post_id_user_id_key" UNIQUE (post_id, user_id)
);

create table if not exists public."deposit_requests" (
  "id" bigint generated always as identity not null,
  "user_id" uuid not null,
  "amount" numeric(12,2) not null,
  "payment_method" text not null,
  "transaction_id" text not null,
  "status" text default 'pending'::text not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "deposit_requests_amount_check" CHECK ((amount > (0)::numeric)),
  constraint "deposit_requests_payment_method_check" CHECK ((payment_method = ANY (ARRAY['bkash'::text, 'nagad'::text]))),
  constraint "deposit_requests_status_check" CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text]))),
  constraint "deposit_requests_pkey" PRIMARY KEY (id),
  constraint "deposit_requests_payment_method_transaction_id_key" UNIQUE (payment_method, transaction_id)
);

create table if not exists public."device_tokens" (
  "token" text not null,
  "user_id" uuid,
  "platform" text default 'android'::text,
  "updated_at" timestamp with time zone default now(),
  constraint "device_tokens_pkey" PRIMARY KEY (token)
);

create table if not exists public."free_chapters" (
  "id" uuid default gen_random_uuid() not null,
  "subject_id" uuid not null,
  "name" text not null,
  "thumbnail_url" text,
  "is_active" boolean default true not null,
  "sort_order" integer default 0 not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "free_chapters_pkey" PRIMARY KEY (id)
);

create table if not exists public."free_comments" (
  "id" uuid default gen_random_uuid() not null,
  "video_id" uuid not null,
  "user_id" uuid not null,
  "user_name" text not null,
  "avatar_url" text,
  "content" text not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "free_comments_content_check" CHECK (((char_length(content) >= 1) AND (char_length(content) <= 1000))),
  constraint "free_comments_pkey" PRIMARY KEY (id)
);

create table if not exists public."free_enrollments" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid,
  "batch" text not null,
  "student_name" text not null,
  "email" text not null,
  "phone_number" text not null,
  "institution" text not null,
  "created_at" timestamp with time zone default now() not null,
  "entry_pin" text,
  constraint "free_enrollments_batch_check" CHECK ((batch = ANY (ARRAY['ssc'::text, 'hsc'::text]))),
  constraint "free_enrollments_pkey" PRIMARY KEY (id)
);

create table if not exists public."free_subjects" (
  "id" uuid default gen_random_uuid() not null,
  "batch" text not null,
  "name" text not null,
  "thumbnail_url" text,
  "is_active" boolean default true not null,
  "sort_order" integer default 0 not null,
  "created_at" timestamp with time zone default now() not null,
  "group_key" text,
  constraint "free_subjects_batch_check" CHECK ((batch = ANY (ARRAY['ssc'::text, 'hsc'::text]))),
  constraint "free_subjects_pkey" PRIMARY KEY (id)
);

create table if not exists public."free_videos" (
  "id" uuid default gen_random_uuid() not null,
  "chapter_id" uuid,
  "title" text not null,
  "youtube_url" text,
  "thumbnail_url" text,
  "home_thumbnail_url" text,
  "teacher_name" text,
  "teacher_photo_url" text,
  "sheet_url" text,
  "sheet_title" text,
  "is_active" boolean default true not null,
  "sort_order" integer default 0 not null,
  "created_at" timestamp with time zone default now() not null,
  "is_homepage" boolean default false not null,
  "batch" text,
  constraint "free_videos_pkey" PRIMARY KEY (id)
);

create table if not exists public."guide_chapters" (
  "id" bigint default nextval('guide_chapters_id_seq'::regclass) not null,
  "subject_id" bigint not null,
  "title" text not null,
  "description" text,
  "image_url" text,
  "pdf_url" text,
  "sort_order" integer default 0 not null,
  "is_active" boolean default true not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "guide_chapters_pkey" PRIMARY KEY (id)
);

create table if not exists public."guide_items" (
  "id" bigint generated always as identity not null,
  "post_id" bigint not null,
  "title" text not null,
  "description" text default ''::text not null,
  "image_url" text default ''::text not null,
  "pdf_url" text default ''::text not null,
  "sort_order" integer default 0 not null,
  "is_active" boolean default true not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "guide_items_pkey" PRIMARY KEY (id)
);

create table if not exists public."guide_posts" (
  "id" bigint generated always as identity not null,
  "title" text not null,
  "description" text default ''::text not null,
  "image_url" text default ''::text not null,
  "sort_order" integer default 0 not null,
  "is_active" boolean default true not null,
  "created_at" timestamp with time zone default now() not null,
  "pdf_url" text,
  constraint "guide_posts_pkey" PRIMARY KEY (id)
);

create table if not exists public."orders" (
  "id" bigint generated always as identity not null,
  "user_id" uuid not null,
  "service_id" bigint not null,
  "link" text not null,
  "quantity" integer not null,
  "status" text default 'pending'::text not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "orders_quantity_check" CHECK ((quantity > 0)),
  constraint "orders_status_check" CHECK ((status = ANY (ARRAY['pending'::text, 'processing'::text, 'completed'::text, 'partial'::text, 'cancelled'::text, 'refunded'::text]))),
  constraint "orders_pkey" PRIMARY KEY (id)
);

create table if not exists public."profiles" (
  "id" uuid not null,
  "full_name" text,
  "created_at" timestamp with time zone default now() not null,
  constraint "profiles_pkey" PRIMARY KEY (id)
);

create table if not exists public."push_config" (
  "key" text not null,
  "value" text,
  constraint "push_config_pkey" PRIMARY KEY (key)
);

create table if not exists public."push_log" (
  "id" uuid default gen_random_uuid() not null,
  "broadcast_id" text,
  "sent_count" integer default 0 not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "push_log_pkey" PRIMARY KEY (id)
);

create table if not exists public."push_subscriptions" (
  "id" uuid default gen_random_uuid() not null,
  "user_id" uuid,
  "endpoint" text not null,
  "p256dh" text not null,
  "auth" text not null,
  "platform" text default 'web'::text not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "push_subscriptions_pkey" PRIMARY KEY (id),
  constraint "push_subscriptions_endpoint_key" UNIQUE (endpoint)
);

create table if not exists public."push_tokens" (
  "token" text not null,
  "user_id" uuid,
  "platform" text default 'android'::text,
  "updated_at" timestamp with time zone default now(),
  constraint "push_tokens_pkey" PRIMARY KEY (token)
);

create table if not exists public."services" (
  "id" bigint generated always as identity not null,
  "name" text not null,
  "category" text not null,
  "description" text,
  "price_per_1000" numeric(12,2) not null,
  "min_quantity" integer default 1 not null,
  "max_quantity" integer default 100000 not null,
  "active" boolean default true not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "services_check" CHECK ((max_quantity >= min_quantity)),
  constraint "services_min_quantity_check" CHECK ((min_quantity > 0)),
  constraint "services_price_per_1000_check" CHECK ((price_per_1000 >= (0)::numeric)),
  constraint "services_pkey" PRIMARY KEY (id)
);

create table if not exists public."student_stories" (
  "id" bigint default nextval('student_stories_id_seq'::regclass) not null,
  "title" text,
  "student_name" text,
  "class_label" text,
  "video_url" text not null,
  "thumbnail_url" text,
  "sort_order" integer default 0 not null,
  "is_active" boolean default true not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "student_stories_pkey" PRIMARY KEY (id)
);

create table if not exists public."user_roles" (
  "user_id" uuid not null,
  "role" text default 'customer'::text not null,
  "created_at" timestamp with time zone default now() not null,
  constraint "user_roles_role_check" CHECK ((role = ANY (ARRAY['customer'::text, 'admin'::text]))),
  constraint "user_roles_pkey" PRIMARY KEY (user_id)
);

create table if not exists public."wallet_transactions" (
  "id" bigint generated always as identity not null,
  "user_id" uuid not null,
  "amount" numeric(12,2) not null,
  "transaction_type" text not null,
  "reference" text,
  "note" text,
  "created_at" timestamp with time zone default now() not null,
  constraint "wallet_transactions_amount_check" CHECK ((amount <> (0)::numeric)),
  constraint "wallet_transactions_transaction_type_check" CHECK ((transaction_type = ANY (ARRAY['deposit'::text, 'order'::text, 'refund'::text, 'adjustment'::text]))),
  constraint "wallet_transactions_pkey" PRIMARY KEY (id)
);

-- ============================================================
-- 2) FOREIGN KEY (89 ta, guarded — table thakle tobei lagbe)
-- ============================================================
do $$ begin
  alter table public."admission_comments" add constraint "admission_comments_class_id_fkey" FOREIGN KEY (class_id) REFERENCES admission_classes(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."admission_comments" add constraint "admission_comments_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_ad_requests" add constraint "cma_ad_requests_created_by_fkey" FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_admin_users" add constraint "cma_admin_users_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_admins" add constraint "cma_admins_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_ai_chats" add constraint "cma_ai_chats_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_ai_messages" add constraint "cma_ai_messages_chat_id_fkey" FOREIGN KEY (chat_id) REFERENCES cma_ai_chats(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_ai_messages" add constraint "cma_ai_messages_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_batch_students" add constraint "cma_batch_students_batch_id_fkey" FOREIGN KEY (batch_id) REFERENCES cma_batches(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_blocked_users" add constraint "cma_blocked_users_blocked_user_id_fkey" FOREIGN KEY (blocked_user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_blocked_users" add constraint "cma_blocked_users_blocker_user_id_fkey" FOREIGN KEY (blocker_user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_chat_settings" add constraint "cma_chat_settings_conversation_id_fkey" FOREIGN KEY (conversation_id) REFERENCES cma_conversations(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_chat_settings" add constraint "cma_chat_settings_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_chat_themes" add constraint "cma_chat_themes_conversation_id_fkey" FOREIGN KEY (conversation_id) REFERENCES cma_conversations(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_comment_reactions" add constraint "cma_community_comment_reactions_comment_id_fkey" FOREIGN KEY (comment_id) REFERENCES cma_community_comments(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_comment_reactions" add constraint "cma_community_comment_reactions_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_comments" add constraint "cma_community_comments_parent_id_fkey" FOREIGN KEY (parent_id) REFERENCES cma_community_comments(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_comments" add constraint "cma_community_comments_post_id_fkey" FOREIGN KEY (post_id) REFERENCES cma_community_posts(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_comments" add constraint "cma_community_comments_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_friendships" add constraint "cma_community_friendships_addressee_id_fkey" FOREIGN KEY (addressee_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_friendships" add constraint "cma_community_friendships_requester_id_fkey" FOREIGN KEY (requester_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_notifications" add constraint "cma_community_notifications_post_id_fkey" FOREIGN KEY (post_id) REFERENCES cma_community_posts(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_notifications" add constraint "cma_community_notifications_recipient_id_fkey" FOREIGN KEY (recipient_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_notifications" add constraint "cma_community_notifications_sender_id_fkey" FOREIGN KEY (sender_id) REFERENCES auth.users(id) ON DELETE SET NULL;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_notifications" add constraint "cma_community_notifications_target_user_id_fkey" FOREIGN KEY (target_user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_posts" add constraint "cma_community_posts_sound_id_fkey" FOREIGN KEY (sound_id) REFERENCES cma_sounds(id) ON DELETE SET NULL;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_posts" add constraint "cma_community_posts_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_private_info" add constraint "cma_community_private_info_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_profiles" add constraint "cma_community_profiles_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_reactions" add constraint "cma_community_reactions_post_id_fkey" FOREIGN KEY (post_id) REFERENCES cma_community_posts(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_reactions" add constraint "cma_community_reactions_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_shares" add constraint "cma_community_shares_post_id_fkey" FOREIGN KEY (post_id) REFERENCES cma_community_posts(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_community_shares" add constraint "cma_community_shares_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_conversation_nicknames" add constraint "cma_conversation_nicknames_conversation_id_fkey" FOREIGN KEY (conversation_id) REFERENCES cma_conversations(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_conversation_nicknames" add constraint "cma_conversation_nicknames_setter_user_id_fkey" FOREIGN KEY (setter_user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_conversation_nicknames" add constraint "cma_conversation_nicknames_target_user_id_fkey" FOREIGN KEY (target_user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_conversation_participants" add constraint "cma_conversation_participants_conversation_id_fkey" FOREIGN KEY (conversation_id) REFERENCES cma_conversations(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_conversation_participants" add constraint "cma_conversation_participants_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_conversation_settings" add constraint "cma_conversation_settings_conversation_id_fkey" FOREIGN KEY (conversation_id) REFERENCES cma_conversations(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_conversation_settings" add constraint "cma_conversation_settings_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_events" add constraint "cma_events_created_by_fkey" FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_exam_results" add constraint "cma_exam_results_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_fee_payments" add constraint "cma_fee_payments_batch_id_fkey" FOREIGN KEY (batch_id) REFERENCES cma_batches(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_fee_payments" add constraint "cma_fee_payments_student_id_fkey" FOREIGN KEY (student_id) REFERENCES cma_batch_students(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_gift_claims" add constraint "cma_gift_claims_gift_id_fkey" FOREIGN KEY (gift_id) REFERENCES cma_ranking_gifts(id);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_groups" add constraint "cma_groups_created_by_fkey" FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_marketplace_items" add constraint "cma_marketplace_items_created_by_fkey" FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_message_attachments" add constraint "cma_message_attachments_message_id_fkey" FOREIGN KEY (message_id) REFERENCES cma_messages(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_message_hidden_for" add constraint "cma_message_hidden_for_message_id_fkey" FOREIGN KEY (message_id) REFERENCES cma_messages(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_message_hidden_for" add constraint "cma_message_hidden_for_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_message_reactions" add constraint "cma_message_reactions_message_id_fkey" FOREIGN KEY (message_id) REFERENCES cma_messages(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_message_reactions" add constraint "cma_message_reactions_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_message_status" add constraint "cma_message_status_message_id_fkey" FOREIGN KEY (message_id) REFERENCES cma_messages(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_message_status" add constraint "cma_message_status_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_messages" add constraint "cma_messages_conversation_id_fkey" FOREIGN KEY (conversation_id) REFERENCES cma_conversations(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_messages" add constraint "cma_messages_reply_to_fkey" FOREIGN KEY (reply_to) REFERENCES cma_messages(id) ON DELETE SET NULL;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_messages" add constraint "cma_messages_sender_id_fkey" FOREIGN KEY (sender_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_pages" add constraint "cma_pages_created_by_fkey" FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_profile_views" add constraint "cma_profile_views_profile_id_fkey" FOREIGN KEY (profile_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_profile_views" add constraint "cma_profile_views_viewer_id_fkey" FOREIGN KEY (viewer_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_sounds" add constraint "cma_sounds_source_post_id_fkey" FOREIGN KEY (source_post_id) REFERENCES cma_community_posts(id) ON DELETE SET NULL;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_stories" add constraint "cma_stories_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_story_views" add constraint "cma_story_views_story_id_fkey" FOREIGN KEY (story_id) REFERENCES cma_stories(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_story_views" add constraint "cma_story_views_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."cma_user_messaging_settings" add constraint "cma_user_messaging_settings_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."community_comments" add constraint "community_comments_post_id_fkey" FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."community_comments" add constraint "community_comments_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."community_creator_roles" add constraint "community_creator_roles_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."community_notifications" add constraint "community_notifications_post_id_fkey" FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."community_notifications" add constraint "community_notifications_recipient_id_fkey" FOREIGN KEY (recipient_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."community_notifications" add constraint "community_notifications_sender_id_fkey" FOREIGN KEY (sender_id) REFERENCES auth.users(id) ON DELETE SET NULL;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."community_posts" add constraint "community_posts_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."community_private_profiles" add constraint "community_private_profiles_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."community_profiles" add constraint "community_profiles_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."community_reactions" add constraint "community_reactions_post_id_fkey" FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."community_reactions" add constraint "community_reactions_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."deposit_requests" add constraint "deposit_requests_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE RESTRICT;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."free_chapters" add constraint "free_chapters_subject_id_fkey" FOREIGN KEY (subject_id) REFERENCES free_subjects(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."free_comments" add constraint "free_comments_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."free_comments" add constraint "free_comments_video_id_fkey" FOREIGN KEY (video_id) REFERENCES free_videos(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."free_enrollments" add constraint "free_enrollments_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."free_videos" add constraint "free_videos_chapter_id_fkey" FOREIGN KEY (chapter_id) REFERENCES free_chapters(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."guide_chapters" add constraint "guide_chapters_subject_id_fkey" FOREIGN KEY (subject_id) REFERENCES guide_items(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."guide_items" add constraint "guide_items_post_id_fkey" FOREIGN KEY (post_id) REFERENCES guide_posts(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."orders" add constraint "orders_service_id_fkey" FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE RESTRICT;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."orders" add constraint "orders_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE RESTRICT;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."profiles" add constraint "profiles_id_fkey" FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."user_roles" add constraint "user_roles_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public."wallet_transactions" add constraint "wallet_transactions_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE RESTRICT;
exception when duplicate_object then null; end $$;

-- ============================================================
-- 3) INDEX (72 ta; PK/unique backing index bad)
-- ============================================================
CREATE INDEX IF NOT EXISTS admission_comments_class_idx ON public.admission_comments USING btree (class_id, created_at DESC);
CREATE INDEX IF NOT EXISTS cma_banners_active_sort_idx ON public.banners USING btree (sort_order, id) WHERE (is_active = true);
CREATE INDEX IF NOT EXISTS class_prep_mcq_posts_feed_idx ON public.class_prep_mcq_posts USING btree (class_no, subject, sort_order, id) WHERE (is_active = true);
CREATE INDEX IF NOT EXISTS cma_ad_requests_created_by_idx ON public.cma_ad_requests USING btree (created_by, created_at DESC);
CREATE INDEX IF NOT EXISTS cma_ai_chats_user_idx ON public.cma_ai_chats USING btree (user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS cma_ai_messages_chat_idx ON public.cma_ai_messages USING btree (chat_id, created_at);
CREATE INDEX IF NOT EXISTS cma_ai_messages_user_idx ON public.cma_ai_messages USING btree (user_id, created_at);
CREATE INDEX IF NOT EXISTS cma_batch_students_batch_idx ON public.cma_batch_students USING btree (batch_id);
CREATE INDEX IF NOT EXISTS cma_blocked_users_blocker_idx ON public.cma_blocked_users USING btree (blocker_user_id);
CREATE INDEX IF NOT EXISTS cma_click_events_created_idx ON public.cma_click_events USING btree (created_at DESC);
CREATE INDEX IF NOT EXISTS cma_click_events_item_idx ON public.cma_click_events USING btree (item);
CREATE INDEX IF NOT EXISTS cma_click_events_section_idx ON public.cma_click_events USING btree (section);
CREATE INDEX IF NOT EXISTS cma_comments_parent_idx ON public.cma_community_comments USING btree (parent_id);
CREATE INDEX IF NOT EXISTS cma_comments_post_idx ON public.cma_community_comments USING btree (post_id, created_at);
CREATE INDEX IF NOT EXISTS cma_friends_addressee_idx ON public.cma_community_friendships USING btree (addressee_id, status);
CREATE INDEX IF NOT EXISTS cma_friends_requester_idx ON public.cma_community_friendships USING btree (requester_id, status);
CREATE UNIQUE INDEX IF NOT EXISTS cma_friends_unique_pair ON public.cma_community_friendships USING btree (LEAST(requester_id, addressee_id), GREATEST(requester_id, addressee_id));
CREATE INDEX IF NOT EXISTS cma_notifications_recipient_created_idx ON public.cma_community_notifications USING btree (recipient_id, created_at DESC);
CREATE INDEX IF NOT EXISTS cma_notifications_unread_idx ON public.cma_community_notifications USING btree (recipient_id, is_read);
CREATE INDEX IF NOT EXISTS cma_community_posts_created_at_idx ON public.cma_community_posts USING btree (created_at DESC);
CREATE INDEX IF NOT EXISTS cma_community_posts_media_type_idx ON public.cma_community_posts USING btree (media_type, created_at DESC);
CREATE INDEX IF NOT EXISTS cma_posts_sound_idx ON public.cma_community_posts USING btree (sound_id);
CREATE INDEX IF NOT EXISTS cma_community_profiles_last_seen_idx ON public.cma_community_profiles USING btree (last_seen);
CREATE UNIQUE INDEX IF NOT EXISTS cma_community_profiles_username_unique ON public.cma_community_profiles USING btree (lower(username)) WHERE ((username IS NOT NULL) AND (username <> ''::text));
CREATE INDEX IF NOT EXISTS cma_reactions_post_idx ON public.cma_community_reactions USING btree (post_id);
CREATE INDEX IF NOT EXISTS cma_community_shares_post_idx ON public.cma_community_shares USING btree (post_id);
CREATE INDEX IF NOT EXISTS cma_nicknames_conversation_idx ON public.cma_conversation_nicknames USING btree (conversation_id);
CREATE UNIQUE INDEX IF NOT EXISTS cma_conversation_participants_conversation_user_unique ON public.cma_conversation_participants USING btree (conversation_id, user_id);
CREATE INDEX IF NOT EXISTS cma_participants_user_idx ON public.cma_conversation_participants USING btree (user_id);
CREATE UNIQUE INDEX IF NOT EXISTS cma_conversations_direct_key_unique ON public.cma_conversations USING btree (direct_key) WHERE (direct_key IS NOT NULL);
CREATE INDEX IF NOT EXISTS cma_course_codes_course_idx ON public.cma_course_codes USING btree (course, code);
CREATE INDEX IF NOT EXISTS cma_events_event_date_idx ON public.cma_events USING btree (event_date);
CREATE INDEX IF NOT EXISTS cma_exam_results_created ON public.cma_exam_results USING btree (created_at DESC);
CREATE INDEX IF NOT EXISTS cma_fee_payments_batch_idx ON public.cma_fee_payments USING btree (batch_id);
CREATE INDEX IF NOT EXISTS cma_fee_payments_student_idx ON public.cma_fee_payments USING btree (student_id);
CREATE INDEX IF NOT EXISTS cma_gift_claims_status_idx ON public.cma_gift_claims USING btree (status, created_at DESC);
CREATE INDEX IF NOT EXISTS cma_gift_claims_user_idx ON public.cma_gift_claims USING btree (user_id);
CREATE INDEX IF NOT EXISTS cma_groups_created_at_idx ON public.cma_groups USING btree (created_at DESC);
CREATE INDEX IF NOT EXISTS cma_marketplace_items_created_at_idx ON public.cma_marketplace_items USING btree (created_at DESC);
CREATE INDEX IF NOT EXISTS cma_attachments_message_idx ON public.cma_message_attachments USING btree (message_id);
CREATE INDEX IF NOT EXISTS cma_message_hidden_user_idx ON public.cma_message_hidden_for USING btree (user_id, message_id);
CREATE INDEX IF NOT EXISTS cma_messages_conversation_created_idx ON public.cma_messages USING btree (conversation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS cma_msg_reactions_conv_idx ON public.cma_msg_reactions USING btree (conversation_id);
CREATE INDEX IF NOT EXISTS cma_omr_results_exam_idx ON public.cma_omr_results USING btree (exam_post_id);
CREATE INDEX IF NOT EXISTS cma_omr_results_student_idx ON public.cma_omr_results USING btree (student_name);
CREATE INDEX IF NOT EXISTS cma_pages_created_at_idx ON public.cma_pages USING btree (created_at DESC);
CREATE INDEX IF NOT EXISTS cma_point_claims_user_idx ON public.cma_point_claims USING btree (user_id);
CREATE INDEX IF NOT EXISTS cma_point_ledger_user_idx ON public.cma_point_ledger USING btree (user_id);
CREATE INDEX IF NOT EXISTS cma_point_redeems_status_idx ON public.cma_point_redeems USING btree (status, created_at DESC);
CREATE INDEX IF NOT EXISTS cma_point_redeems_user_idx ON public.cma_point_redeems USING btree (user_id);
CREATE INDEX IF NOT EXISTS cma_profile_views_profile_idx ON public.cma_profile_views USING btree (profile_id, viewed_at DESC);
CREATE INDEX IF NOT EXISTS cma_profile_views_viewer_idx ON public.cma_profile_views USING btree (viewer_id, viewed_at DESC);
CREATE INDEX IF NOT EXISTS cma_ranking_gifts_user_idx ON public.cma_ranking_gifts USING btree (user_id, week_start DESC);
CREATE INDEX IF NOT EXISTS cma_ranking_gifts_week_idx ON public.cma_ranking_gifts USING btree (week_start DESC);
CREATE INDEX IF NOT EXISTS cma_sounds_source_post_idx ON public.cma_sounds USING btree (source_post_id);
CREATE INDEX IF NOT EXISTS cma_stories_expires_idx ON public.cma_stories USING btree (expires_at);
CREATE INDEX IF NOT EXISTS cma_stories_user_created_idx ON public.cma_stories USING btree (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS cma_story_views_story_idx ON public.cma_story_views USING btree (story_id);
CREATE INDEX IF NOT EXISTS cma_teachers_sort_idx ON public.cma_teachers USING btree (is_active, sort_order, created_at);
CREATE INDEX IF NOT EXISTS cma_video_comments_key_idx ON public.cma_video_comments USING btree (video_key, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS community_reactions_post_user_unique ON public.community_reactions USING btree (post_id, user_id) WHERE (user_id IS NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS community_reactions_user_post_unique ON public.community_reactions USING btree (user_id, post_id);
CREATE INDEX IF NOT EXISTS free_chapters_subject_sort_idx ON public.free_chapters USING btree (subject_id, is_active, sort_order);
CREATE INDEX IF NOT EXISTS free_comments_video_created_idx ON public.free_comments USING btree (video_id, created_at DESC);
CREATE INDEX IF NOT EXISTS free_enrollments_batch_created_idx ON public.free_enrollments USING btree (batch, created_at DESC);
CREATE INDEX IF NOT EXISTS free_subjects_batch_sort_idx ON public.free_subjects USING btree (batch, is_active, sort_order);
CREATE INDEX IF NOT EXISTS free_videos_chapter_sort_idx ON public.free_videos USING btree (chapter_id, is_active, sort_order);
CREATE INDEX IF NOT EXISTS cma_guide_chapters_subject_sort_idx ON public.guide_chapters USING btree (subject_id, sort_order, id) WHERE (is_active = true);
CREATE INDEX IF NOT EXISTS guide_items_post_idx ON public.guide_items USING btree (post_id);
CREATE INDEX IF NOT EXISTS push_log_broadcast_idx ON public.push_log USING btree (broadcast_id);
CREATE INDEX IF NOT EXISTS push_subscriptions_user_idx ON public.push_subscriptions USING btree (user_id);
CREATE INDEX IF NOT EXISTS cma_student_stories_active_sort_idx ON public.student_stories USING btree (sort_order, id) WHERE (is_active = true);

-- ============================================================
-- 4) FUNCTION / RPC (35 ta; SECURITY DEFINER gula body-tei lekha)
-- ============================================================

-- check_course_code(p_course text, p_code text) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.check_course_code(p_course text, p_code text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (
    select 1 from public.cma_course_codes
    where course = p_course
      and code = p_code
      and is_active = true
  );
$function$;

-- check_username_available(p_username text) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.check_username_available(p_username text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT NOT EXISTS (
    SELECT 1 FROM public.cma_community_profiles
    WHERE username = lower(trim(p_username))
  );
$function$;

-- claim_points(p_source_type text, p_source_id text, p_points integer) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.claim_points(p_source_type text, p_source_id text, p_points integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_user uuid := auth.uid();
  v_balance int := 0;
  v_claim_id uuid;
begin
  if v_user is null then
    return jsonb_build_object('ok', false, 'error', 'login-lagbe');
  end if;
  if p_points is null or p_points <= 0 then
    return jsonb_build_object('ok', false, 'error', 'point-thik-na');
  end if;
  if p_source_type = 'exam' then
    if not exists (
      select 1 from public.cma_exam_results
      where user_id = v_user and exam_id = p_source_id
    ) then
      return jsonb_build_object('ok', false, 'error', 'exam-result-pawa-jayni');
    end if;
  end if;
  insert into public.cma_point_claims (user_id, source_type, source_id, points)
  values (v_user, p_source_type, p_source_id, p_points)
  on conflict (user_id, source_type, source_id) do nothing
  returning id into v_claim_id;
  if v_claim_id is null then
    select coalesce(sum(points), 0) into v_balance
      from public.cma_point_ledger where user_id = v_user;
    return jsonb_build_object('ok', false, 'already_claimed', true, 'balance', v_balance);
  end if;
  insert into public.cma_point_ledger (user_id, source_type, source_id, points)
  values (v_user, p_source_type, p_source_id, p_points);
  select coalesce(sum(points), 0) into v_balance
    from public.cma_point_ledger where user_id = v_user;
  return jsonb_build_object('ok', true, 'balance', v_balance);
end;
$function$;

-- claim_ranking_gift(p_gift_id uuid, p_details jsonb) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.claim_ranking_gift(p_gift_id uuid, p_details jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_user uuid := auth.uid();
  v_week timestamptz := public.cma_ranking_week_start();
  g record;
  v_points int := 0;
  v_claim_id uuid;
  v_balance int := 0;
  v_email text;
  v_name text;
  v_member text;
begin
  if v_user is null then
    return jsonb_build_object('ok', false, 'error', 'login-lagbe');
  end if;
  if p_gift_id is null then
    return jsonb_build_object('ok', false, 'error', 'gift-lagbe');
  end if;

  select * into g from public.cma_ranking_gifts where id = p_gift_id;
  if not found or g.user_id <> v_user then
    return jsonb_build_object('ok', false, 'error', 'gift-pawa-jayni');
  end if;
  if g.status = 'claimed' then
    return jsonb_build_object('ok', false, 'already_claimed', true);
  end if;
  if g.status <> 'picked' then
    return jsonb_build_object('ok', false, 'error', 'gift-expired');
  end if;
  if g.week_start + interval '7 days' > now() then
    return jsonb_build_object('ok', false, 'error', 'week-shesh-hoyni');
  end if;
  if g.week_start < v_week - interval '7 days' then
    update public.cma_ranking_gifts
      set status = 'expired', updated_at = now() where id = p_gift_id;
    return jsonb_build_object('ok', false, 'error', 'gift-expired');
  end if;

  if g.gift_type = 'story' then
    if p_details is null or coalesce(p_details ->> 'video_url', '') = '' then
      return jsonb_build_object('ok', false, 'error', 'video-link-lagbe');
    end if;
  end if;

  update public.cma_ranking_gifts
    set status = 'claimed', claimed_at = now(),
        claim_details = coalesce(p_details, '{}'::jsonb),
        updated_at = now()
    where id = p_gift_id;

  if g.gift_type in ('points50', 'points100') then
    v_points := case when g.gift_type = 'points100' then 100 else 50 end;

    insert into public.cma_point_claims (user_id, source_type, source_id, points)
    values (v_user, 'ranking_gift', p_gift_id::text, v_points)
    on conflict (user_id, source_type, source_id) do nothing
    returning id into v_claim_id;

    if v_claim_id is not null then
      insert into public.cma_point_ledger (user_id, source_type, source_id, points)
      values (v_user, 'ranking_gift', p_gift_id::text, v_points);
    end if;

    select coalesce(sum(points), 0) into v_balance
      from public.cma_point_ledger where user_id = v_user;
    return jsonb_build_object(
      'ok', true, 'gift_type', g.gift_type,
      'points', v_points, 'balance', v_balance
    );
  end if;

  select u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name',
                  split_part(u.email, '@', 1))
    into v_email, v_name
    from auth.users u where u.id = v_user;
  v_member := upper(substr(v_user::text, 1, 8));

  insert into public.cma_gift_claims
    (gift_id, user_id, user_name, user_email, member_id,
     gift_type, class_no, subject, rank, details)
  values (p_gift_id, v_user, v_name, v_email, v_member,
          g.gift_type, g.class_no, g.subject, g.rank,
          coalesce(p_details, '{}'::jsonb));

  return jsonb_build_object('ok', true, 'gift_type', g.gift_type);
end;
$function$;

-- clear_push_user(p_token text) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.clear_push_user(p_token text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
                    begin
                      update push_tokens set user_id = null, updated_at = now() where token = p_token;
                      end $function$;

-- cma_auto_broadcast() -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.cma_auto_broadcast()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
                                                                    declare j jsonb := to_jsonb(new); t text; b text; p text := '?'; label text;
                                                                    begin
                                                                      if exists (select 1 from public.app_broadcasts
                                                                                   where source = tg_table_name and created_at > now() - interval '2 minutes') then
                                                                                       return new;
                                                                                         end if;

                                                                                           case tg_table_name
                                                                                               when 'free_videos' then
                                                                                                     t := 'Free class is here for you';
                                                                                                           label := upper(coalesce(j->>'batch',''));
                                                                                                                 b := trim(both ' -' from label || ' - ' || coalesce(j->>'title','নতুন ফ্রি ক্লাস'));
                                                                                                                       p := '?page=free-video-' || (j->>'id');
                                                                                                                           when 'cma_teachers' then
                                                                                                                                 t := 'New teachers are here';
                                                                                                                                       b := coalesce(j->>'name','নতুন শিক্ষক') || coalesce(' (' || (j->>'subject') || ')','') || ' - Let''s visit';
                                                                                                                                             p := '?page=teachers';
                                                                                                                                                 when 'guide_chapters' then
                                                                                                                                                       t := 'New PDF is here';
                                                                                                                                                             b := coalesce(j->>'title', j->>'name', 'Your guide chapter PDF is out now');
                                                                                                                                                                   p := '?page=guide';
                                                                                                                                                                       when 'admission_sheets' then
                                                                                                                                                                             t := 'New PDF is here';
                                                                                                                                                                                   b := coalesce(j->>'title','Admission PDF is out now');
                                                                                                                                                                                         p := '?page=home';
                                                                                                                                                                                             when 'admission_classes' then
                                                                                                                                                                                                   t := 'New class is here for you';
                                                                                                                                                                                                         b := coalesce(j->>'title','Admission class is out now');
                                                                                                                                                                                                               p := '?page=home';
                                                                                                                                                                                                                   when 'student_stories' then
                                                                                                                                                                                                                         t := 'Let''s see another student''s success story';
                                                                                                                                                                                                                               b := 'Get inspired - watch now';
                                                                                                                                                                                                                                     p := '?';
                                                                                                                                                                                                                                         when 'class_prep_mcq_posts' then
                                                                                                                                                                                                                                               t := 'Are you ready?';
                                                                                                                                                                                                                                                     b := coalesce(j->>'title', j->>'exam_title', 'Your exam paper is waiting, prove yourself');
                                                                                                                                                                                                                                                           p := '?page=exam-choose';
                                                                                                                                                                                                                                                               when 'admission_mcq_posts' then
                                                                                                                                                                                                                                                                     t := 'Are you ready?';
                                                                                                                                                                                                                                                                           b := coalesce(j->>'title', j->>'exam_title', 'Your exam paper is waiting, prove yourself');
                                                                                                                                                                                                                                                                                 p := '?page=exam-choose';
                                                                                                                                                                                                                                                                                     else
                                                                                                                                                                                                                                                                                           return new;
                                                                                                                                                                                                                                                                                             end case;

                                                                                                                                                                                                                                                                                               insert into public.app_broadcasts(title, body, page, source) values (t, b, p, tg_table_name);
                                                                                                                                                                                                                                                                                                 return new;
                                                                                                                                                                                                                                                                                                 exception when others then
                                                                                                                                                                                                                                                                                                   return new;
                                                                                                                                                                                                                                                                                                   end $function$;

-- cma_can_post_creator() -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.cma_can_post_creator()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
                                                                                         select exists (select 1 from public.community_creator_roles r
                                                                                                          where r.user_id = auth.uid()
                                                                                                                             and r.role::text in ('admin','creator','developer','moderator'));
                                                                                                                             $function$;

-- cma_create_community_notification(p_recipient uuid, p_sender uuid, p_post uuid, p_type text, p_target_user uuid) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.cma_create_community_notification(p_recipient uuid, p_sender uuid, p_post uuid, p_type text, p_target_user uuid DEFAULT NULL::uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
                                                                                                                                                                                                                    BEGIN
                                                                                                                                                                                                                        IF p_recipient IS NULL
                                                                                                                                                                                                                               OR p_sender IS NULL
                                                                                                                                                                                                                                      OR p_recipient = p_sender THEN
                                                                                                                                                                                                                                              RETURN;
                                                                                                                                                                                                                                                  END IF;

                                                                                                                                                                                                                                                      INSERT INTO public.cma_community_notifications (
                                                                                                                                                                                                                                                              recipient_id,
                                                                                                                                                                                                                                                                      sender_id,
                                                                                                                                                                                                                                                                              post_id,
                                                                                                                                                                                                                                                                                      notification_type,
                                                                                                                                                                                                                                                                                              target_user_id
                                                                                                                                                                                                                                                                                                  )
                                                                                                                                                                                                                                                                                                      VALUES (
                                                                                                                                                                                                                                                                                                              p_recipient,
                                                                                                                                                                                                                                                                                                                      p_sender,
                                                                                                                                                                                                                                                                                                                              p_post,
                                                                                                                                                                                                                                                                                                                                      p_type,
                                                                                                                                                                                                                                                                                                                                              p_target_user
                                                                                                                                                                                                                                                                                                                                                  );
                                                                                                                                                                                                                                                                                                                                                  END;
                                                                                                                                                                                                                                                                                                                                                  $function$;

-- cma_is_admin() -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.cma_is_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (select 1 from public.cma_admin_users a where a.user_id = auth.uid());
  $function$;

-- cma_is_community_creator() -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.cma_is_community_creator()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
                                                                                                        SELECT EXISTS (
                                                                                                                SELECT 1
                                                                                                                        FROM public.community_creator_roles
                                                                                                                                WHERE user_id = auth.uid()
                                                                                                                                        AND role IN ('admin', 'developer', 'moderator')
                                                                                                                                            );
                                                                                                                                            $function$;

-- cma_is_conversation_member(p_conversation_id uuid) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.cma_is_conversation_member(p_conversation_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
        select exists (
                select 1
                        from public.cma_conversation_participants
                                where conversation_id = p_conversation_id
                                          and user_id = auth.uid()
                                              );
                                              $function$;

-- cma_is_member(p_conv text) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.cma_is_member(p_conv text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (
      select 1
          from public.cma_conversation_participants p
              where p.conversation_id::text = p_conv
                    and p.user_id = auth.uid()
                      );
                      $function$;

-- cma_mark_messages(p_conversation_id uuid, p_status text) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.cma_mark_messages(p_conversation_id uuid, p_status text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ begin if not exists (select 1 from cma_conversation_participants where conversation_id = p_conversation_id and user_id = auth.uid()) then raise exception 'Not a participant'; end if; if p_status = 'seen' then update cma_messages set status = 'seen', seen_at = now(), delivered_at = coalesce(delivered_at, now()) where conversation_id = p_conversation_id and sender_id <> auth.uid() and status <> 'seen'; elsif p_status = 'delivered' then update cma_messages set status = 'delivered', delivered_at = now() where conversation_id = p_conversation_id and sender_id <> auth.uid() and status = 'sent'; end if; end $function$;

-- cma_notify_friendship_change() -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.cma_notify_friendship_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      BEGIN
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          IF TG_OP = 'INSERT' AND NEW.status = 'pending' THEN

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  PERFORM public.cma_create_community_notification(
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              NEW.addressee_id,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          NEW.requester_id,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      NULL,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  'friend_request',
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              NEW.requester_id
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      );

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          ELSIF TG_OP = 'UPDATE'
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 AND OLD.status = 'pending'
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        AND NEW.status = 'accepted' THEN

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                PERFORM public.cma_create_community_notification(
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            NEW.requester_id,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        NEW.addressee_id,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    NULL,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                'friend_accept',
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            NEW.addressee_id
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    );

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        END IF;

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            RETURN NEW;
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            END;
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            $function$;

-- cma_notify_new_comment() -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.cma_notify_new_comment()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
                                                                                                                                                                                                                                                                                                                                                                                                                              DECLARE
                                                                                                                                                                                                                                                                                                                                                                                                                                  post_owner uuid;
                                                                                                                                                                                                                                                                                                                                                                                                                                      parent_author uuid;
                                                                                                                                                                                                                                                                                                                                                                                                                                      BEGIN
                                                                                                                                                                                                                                                                                                                                                                                                                                          SELECT user_id
                                                                                                                                                                                                                                                                                                                                                                                                                                              INTO post_owner
                                                                                                                                                                                                                                                                                                                                                                                                                                                  FROM public.cma_community_posts
                                                                                                                                                                                                                                                                                                                                                                                                                                                      WHERE id = NEW.post_id;

                                                                                                                                                                                                                                                                                                                                                                                                                                                          IF NEW.parent_id IS NULL THEN
                                                                                                                                                                                                                                                                                                                                                                                                                                                                  PERFORM public.cma_create_community_notification(
                                                                                                                                                                                                                                                                                                                                                                                                                                                                              post_owner,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          NEW.user_id,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      NEW.post_id,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  'comment',
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              NULL
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      );
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          ELSE
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  SELECT user_id
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          INTO parent_author
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  FROM public.cma_community_comments
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          WHERE id = NEW.parent_id;

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  PERFORM public.cma_create_community_notification(
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              parent_author,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          NEW.user_id,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      NEW.post_id,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  'reply',
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              NULL
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      );

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              IF post_owner IS DISTINCT FROM parent_author THEN
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          PERFORM public.cma_create_community_notification(
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          post_owner,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          NEW.user_id,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          NEW.post_id,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          'comment',
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          NULL
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      );
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              END IF;
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  END IF;

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      RETURN NEW;
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      END;
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      $function$;

-- cma_notify_post_reaction() -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.cma_notify_post_reaction()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
                                                                                                                                                                                                                                                                                                                                                      DECLARE
                                                                                                                                                                                                                                                                                                                                                          post_owner uuid;
                                                                                                                                                                                                                                                                                                                                                          BEGIN
                                                                                                                                                                                                                                                                                                                                                              SELECT user_id
                                                                                                                                                                                                                                                                                                                                                                  INTO post_owner
                                                                                                                                                                                                                                                                                                                                                                      FROM public.cma_community_posts
                                                                                                                                                                                                                                                                                                                                                                          WHERE id = NEW.post_id;

                                                                                                                                                                                                                                                                                                                                                                              PERFORM public.cma_create_community_notification(
                                                                                                                                                                                                                                                                                                                                                                                      post_owner,
                                                                                                                                                                                                                                                                                                                                                                                              NEW.user_id,
                                                                                                                                                                                                                                                                                                                                                                                                      NEW.post_id,
                                                                                                                                                                                                                                                                                                                                                                                                              'reaction',
                                                                                                                                                                                                                                                                                                                                                                                                                      NULL
                                                                                                                                                                                                                                                                                                                                                                                                                          );

                                                                                                                                                                                                                                                                                                                                                                                                                              RETURN NEW;
                                                                                                                                                                                                                                                                                                                                                                                                                              END;
                                                                                                                                                                                                                                                                                                                                                                                                                              $function$;

-- cma_point_settings_touch()
CREATE OR REPLACE FUNCTION public.cma_point_settings_touch()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin new.updated_at = now(); return new; end;
$function$;

-- cma_profile_view_count(p_profile_id uuid) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.cma_profile_view_count(p_profile_id uuid)
 RETURNS bigint
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select count(*) from public.cma_profile_views where profile_id = p_profile_id;
$function$;

-- cma_push_dispatch() -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.cma_push_dispatch()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
                                        declare u text; s text;
                                        begin
                                          select value into u from public.push_config where key = 'function_url';
                                            select value into s from public.push_config where key = 'webhook_secret';
                                              if u is null or s is null then return new; end if;
                                                perform net.http_post(
                                                    url     := u,
                                                        headers := jsonb_build_object('Content-Type','application/json','x-push-secret', s),
                                                            body    := jsonb_build_object('id', new.id)
                                                              );
                                                                return new;
                                                                exception when others then
                                                                  return new;
                                                                  end $function$;

-- cma_ranking_week_start()
CREATE OR REPLACE FUNCTION public.cma_ranking_week_start()
 RETURNS timestamp with time zone
 LANGUAGE sql
 STABLE
AS $function$
  select (
    date_trunc('day', (now() at time zone 'Asia/Dhaka'))
    - (((extract(dow from (now() at time zone 'Asia/Dhaka'))::int + 1) % 7)
       || ' days')::interval
  ) at time zone 'Asia/Dhaka';
$function$;

-- cma_set_reaction(p_message_id uuid, p_reaction text) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.cma_set_reaction(p_message_id uuid, p_reaction text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ declare conv uuid; begin select conversation_id into conv from cma_messages where id = p_message_id; if conv is null or not exists (select 1 from cma_conversation_participants where conversation_id = conv and user_id = auth.uid()) then raise exception 'Not allowed'; end if; update cma_messages set reaction = p_reaction where id = p_message_id; end $function$;

-- cma_start_direct_conversation(p_other_user_id uuid) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.cma_start_direct_conversation(p_other_user_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
        DECLARE
            v_user_id uuid := auth.uid();
                v_conversation_id uuid;
                    v_direct_key text;
                    BEGIN
                        IF v_user_id IS NULL THEN
                                RAISE EXCEPTION 'Login required';
                                    END IF;

                                        IF p_other_user_id IS NULL OR p_other_user_id = v_user_id THEN
                                                RAISE EXCEPTION 'Invalid conversation member';
                                                    END IF;

                                                        IF EXISTS (
                                                                SELECT 1
                                                                        FROM public.cma_blocked_users b
                                                                                WHERE
                                                                                            (b.blocker_user_id = v_user_id
                                                                                                         AND b.blocked_user_id = p_other_user_id)
                                                                                                                     OR
                                                                                                                                 (b.blocker_user_id = p_other_user_id
                                                                                                                                              AND b.blocked_user_id = v_user_id)
                                                                                                                                                  ) THEN
                                                                                                                                                          RAISE EXCEPTION 'Conversation unavailable';
                                                                                                                                                              END IF;

                                                                                                                                                                  v_direct_key :=
                                                                                                                                                                          LEAST(v_user_id::text, p_other_user_id::text)
                                                                                                                                                                                  || ':' ||
                                                                                                                                                                                          GREATEST(v_user_id::text, p_other_user_id::text);

                                                                                                                                                                                              INSERT INTO public.cma_conversations
                                                                                                                                                                                                      (conversation_type, direct_key)
                                                                                                                                                                                                          VALUES
                                                                                                                                                                                                                  ('direct', v_direct_key)
                                                                                                                                                                                                                      ON CONFLICT (direct_key)
                                                                                                                                                                                                                              WHERE direct_key IS NOT NULL
                                                                                                                                                                                                                                  DO UPDATE SET updated_at = now()
                                                                                                                                                                                                                                      RETURNING id INTO v_conversation_id;

                                                                                                                                                                                                                                          INSERT INTO public.cma_conversation_participants
                                                                                                                                                                                                                                                  (conversation_id, user_id)
                                                                                                                                                                                                                                                      VALUES
                                                                                                                                                                                                                                                              (v_conversation_id, v_user_id),
                                                                                                                                                                                                                                                                      (v_conversation_id, p_other_user_id)
                                                                                                                                                                                                                                                                          ON CONFLICT (conversation_id, user_id) DO NOTHING;

                                                                                                                                                                                                                                                                              RETURN v_conversation_id;
                                                                                                                                                                                                                                                                              END;
                                                                                                                                                                                                                                                                              $function$;

-- cma_update_profile_timestamp()
CREATE OR REPLACE FUNCTION public.cma_update_profile_timestamp()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
                        BEGIN
                            NEW.updated_at = NOW();
                                RETURN NEW;
                                END;
                                $function$;

-- community_is_creator() -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.community_is_creator()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
    SELECT EXISTS (
        SELECT 1
            FROM public.community_creator_roles
                WHERE user_id = auth.uid()
                      AND LOWER(role) IN ('admin', 'moderator', 'developer')
                        );
                        $function$;

-- decide_redeem(p_redeem_id uuid, p_approve boolean) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.decide_redeem(p_redeem_id uuid, p_approve boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_admin uuid := auth.uid();
  r record;
  v_has_deduction boolean := false;
  v_status text;
begin
  if v_admin is null or not exists (
    select 1 from public.cma_admin_users where user_id = v_admin
  ) then
    return jsonb_build_object('ok', false, 'error', 'admin-na');
  end if;
  select * into r from public.cma_point_redeems where id = p_redeem_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'redeem-pawa-jayni');
  end if;
  if r.status <> 'pending' then
    return jsonb_build_object('ok', false, 'error', 'agei-decide-hoise', 'status', r.status);
  end if;
  if p_approve then
    select exists (
      select 1 from public.cma_point_ledger
      where user_id = r.user_id
        and source_type = 'redeem'
        and source_id = p_redeem_id::text
        and points = -r.points
    ) into v_has_deduction;
    if not v_has_deduction then
      return jsonb_build_object('ok', false, 'error', 'point-kata-hoyni');
    end if;
    v_status := 'approved';
  else
    v_status := 'cancelled';
  end if;
  update public.cma_point_redeems
    set status = v_status, decided_at = now()
    where id = p_redeem_id;
  if not p_approve then
    insert into public.cma_point_ledger (user_id, source_type, source_id, points)
    values (r.user_id, 'redeem_refund', p_redeem_id::text, r.points);
  end if;
  return jsonb_build_object(
    'ok', true, 'status', v_status, 'user_id', r.user_id,
    'points', r.points, 'taka', r.taka, 'method', r.method, 'number', r.number
  );
end;
$function$;

-- get_email_for_username(p_username text) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.get_email_for_username(p_username text)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT u.email
  FROM auth.users u
  JOIN public.cma_community_profiles p ON p.user_id = u.id
  WHERE p.username = lower(trim(p_username))
  LIMIT 1;
$function$;

-- is_cma_admin() -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.is_cma_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
                        SELECT EXISTS (
                                SELECT 1
                                        FROM public.cma_admin_users
                                                WHERE user_id = (SELECT auth.uid())
                                                    );
                                                    $function$;

-- is_guide_admin() -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.is_guide_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
                                  select exists (
                                      select 1 from public.community_creator_roles r
                                          where r.user_id = auth.uid() and r.role in ('admin','developer')
                                            );
                                            $function$;

-- notify_push() -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.notify_push()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
                                        declare u text; s text;
                                        begin
                                          select value into u from push_config where key = 'function_url';
                                            select value into s from push_config where key = 'push_secret';
                                              if u is not null and s is not null and s <> 'CHANGE_ME_LONG_RANDOM_SECRET' then
                                                  perform net.http_post(
                                                        url     := u,
                                                              headers := jsonb_build_object('Content-Type','application/json','x-push-secret', s),
                                                                    body    := jsonb_build_object('table', TG_TABLE_NAME, 'record', to_jsonb(NEW))
                                                                        );
                                                                          end if;
                                                                            return NEW;
                                                                            exception when others then
                                                                              return NEW;   -- push fail holeo asol insert jeno kokhono fail na kore
                                                                              end $function$;

-- pick_ranking_gift(p_class_no text, p_subject text, p_rank integer, p_gift_type text) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.pick_ranking_gift(p_class_no text, p_subject text, p_rank integer, p_gift_type text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_user uuid := auth.uid();
  v_week timestamptz := public.cma_ranking_week_start();
  v_gift_id uuid;
  v_existing record;
begin
  if v_user is null then
    return jsonb_build_object('ok', false, 'error', 'login-lagbe');
  end if;
  if p_class_no is null or p_class_no = '' or p_subject is null or p_subject = '' then
    return jsonb_build_object('ok', false, 'error', 'class-subject-lagbe');
  end if;
  if p_rank is null or p_rank < 1 or p_rank > 3 then
    return jsonb_build_object('ok', false, 'error', 'rank-top3-lagbe');
  end if;
  if p_gift_type is null or p_gift_type not in
    ('points50', 'creator', 'points100', 'discount50', 'story', 'banner') then
    return jsonb_build_object('ok', false, 'error', 'gift-thik-na');
  end if;

  select * into v_existing from public.cma_ranking_gifts
  where user_id = v_user and week_start = v_week
    and class_no = p_class_no and subject = p_subject;
  if found then
    return jsonb_build_object(
      'ok', false, 'already', true, 'gift_id', v_existing.id,
      'gift_type', v_existing.gift_type, 'status', v_existing.status,
      'week_start', v_existing.week_start
    );
  end if;

  insert into public.cma_ranking_gifts
    (user_id, week_start, class_no, subject, rank, gift_type)
  values (v_user, v_week, p_class_no, p_subject, p_rank, p_gift_type)
  returning id into v_gift_id;

  return jsonb_build_object(
    'ok', true, 'gift_id', v_gift_id, 'week_start', v_week
  );
end;
$function$;

-- register_device_token(p_token text, p_user uuid, p_platform text) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.register_device_token(p_token text, p_user uuid, p_platform text)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
AS $function$
                                          insert into public.device_tokens (token, user_id, platform, updated_at)
                                            values (p_token, p_user, coalesce(p_platform, 'android'), now())
                                              on conflict (token) do update
                                                  set user_id = excluded.user_id,
                                                          platform = excluded.platform,
                                                                  updated_at = now();
                                                                  $function$;

-- register_push_subscription(p_endpoint text, p_p256dh text, p_auth text, p_platform text) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.register_push_subscription(p_endpoint text, p_p256dh text, p_auth text, p_platform text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if p_endpoint is null or length(p_endpoint) < 20 or length(p_endpoint) > 2000
     or p_p256dh is null or length(p_p256dh) > 500
     or p_auth is null or length(p_auth) > 500 then
    raise exception 'invalid push subscription';
  end if;
  insert into public.push_subscriptions (endpoint, p256dh, auth, user_id, platform)
  values (p_endpoint, p_p256dh, p_auth, auth.uid(), coalesce(nullif(p_platform, ''), 'web'))
  on conflict (endpoint) do update
    set p256dh = excluded.p256dh,
        auth = excluded.auth,
        user_id = coalesce(excluded.user_id, public.push_subscriptions.user_id),
        platform = excluded.platform;
end;
$function$;

-- register_push_token(p_token text, p_platform text) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.register_push_token(p_token text, p_platform text DEFAULT 'android'::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
        begin
          if p_token is null or length(p_token) < 20 then return; end if;
            insert into push_tokens(token, user_id, platform, updated_at)
              values (p_token, auth.uid(), coalesce(p_platform,'android'), now())
                on conflict (token) do update
                    set user_id = coalesce(auth.uid(), push_tokens.user_id), updated_at = now();
                    end $function$;

-- remove_push_subscription(p_endpoint text) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.remove_push_subscription(p_endpoint text)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  delete from public.push_subscriptions where endpoint = p_endpoint;
$function$;

-- request_redeem(p_points integer, p_taka numeric, p_method text, p_number text) -- SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.request_redeem(p_points integer, p_taka numeric, p_method text, p_number text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_user uuid := auth.uid();
  v_email text;
  v_name text;
  v_balance int := 0;
  v_redeem_id uuid;
  v_min int := 500;
  v_rate numeric := 10;
begin
  if v_user is null then
    return jsonb_build_object('ok', false, 'error', 'login-lagbe');
  end if;
  begin
    select coalesce((select value from public.cma_point_settings where key = 'redeem_min_points'), 500) into v_min;
  exception when undefined_table then v_min := 500;
  end;
  begin
    select coalesce((select value from public.cma_point_settings where key = 'redeem_points_per_taka'), 10) into v_rate;
  exception when undefined_table then v_rate := 10;
  end;
  if p_points is null or p_points < v_min then
    return jsonb_build_object('ok', false, 'error', 'min-500');
  end if;
  if p_method is null or p_method not in ('bkash', 'nagad') then
    return jsonb_build_object('ok', false, 'error', 'method-thik-na');
  end if;
  if p_number is null or p_number !~ '^01[3-9][0-9]{8}$' then
    return jsonb_build_object('ok', false, 'error', 'number-thik-na');
  end if;
  if p_taka is null or p_taka <> floor(p_points / v_rate) then
    return jsonb_build_object('ok', false, 'error', 'taka-thik-na');
  end if;
  select coalesce(sum(points), 0) into v_balance
    from public.cma_point_ledger where user_id = v_user;
  if v_balance < p_points then
    return jsonb_build_object('ok', false, 'error', 'balance-kom', 'balance', v_balance);
  end if;
  select u.email,
         coalesce(u.raw_user_meta_data ->> 'full_name', split_part(u.email, '@', 1))
    into v_email, v_name
    from auth.users u where u.id = v_user;
  insert into public.cma_point_redeems
    (user_id, user_email, user_name, points, taka, method, number, status)
  values (v_user, v_email, v_name, p_points, p_taka, p_method, p_number, 'pending')
  returning id into v_redeem_id;
  insert into public.cma_point_ledger (user_id, source_type, source_id, points)
  values (v_user, 'redeem', v_redeem_id::text, -p_points);
  select coalesce(sum(points), 0) into v_balance
    from public.cma_point_ledger where user_id = v_user;
  return jsonb_build_object('ok', true, 'redeem_id', v_redeem_id, 'balance', v_balance);
end;
$function$;

-- ============================================================
-- 5) TRIGGER (23 ta, guarded)
-- ============================================================
do $$ begin
  CREATE TRIGGER trg_cma_auto_broadcast AFTER INSERT ON public.admission_classes FOR EACH ROW EXECUTE FUNCTION cma_auto_broadcast();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER trg_cma_auto_broadcast AFTER INSERT ON public.admission_mcq_posts FOR EACH ROW EXECUTE FUNCTION cma_auto_broadcast();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER trg_cma_auto_broadcast AFTER INSERT ON public.admission_sheets FOR EACH ROW EXECUTE FUNCTION cma_auto_broadcast();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER cma_push_app_broadcasts AFTER INSERT ON public.app_broadcasts FOR EACH ROW EXECUTE FUNCTION notify_push();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER trg_cma_push_dispatch AFTER INSERT ON public.app_broadcasts FOR EACH ROW EXECUTE FUNCTION cma_push_dispatch();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER cma_push_class_prep_mcq_posts AFTER INSERT ON public.class_prep_mcq_posts FOR EACH ROW EXECUTE FUNCTION notify_push();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER trg_cma_auto_broadcast AFTER INSERT ON public.class_prep_mcq_posts FOR EACH ROW EXECUTE FUNCTION cma_auto_broadcast();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER cma_comment_notification_trigger AFTER INSERT ON public.cma_community_comments FOR EACH ROW EXECUTE FUNCTION cma_notify_new_comment();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER cma_friendship_notification_trigger AFTER INSERT OR UPDATE ON public.cma_community_friendships FOR EACH ROW EXECUTE FUNCTION cma_notify_friendship_change();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER cma_push_cma_community_notifications AFTER INSERT ON public.cma_community_notifications FOR EACH ROW EXECUTE FUNCTION notify_push();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER cma_profile_updated_at BEFORE UPDATE ON public.cma_community_profiles FOR EACH ROW EXECUTE FUNCTION cma_update_profile_timestamp();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER cma_reaction_notification_trigger AFTER INSERT ON public.cma_community_reactions FOR EACH ROW EXECUTE FUNCTION cma_notify_post_reaction();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER cma_push_cma_messages AFTER INSERT ON public.cma_messages FOR EACH ROW EXECUTE FUNCTION notify_push();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER cma_point_redeems AFTER INSERT ON public.cma_point_redeems FOR EACH ROW EXECUTE FUNCTION supabase_functions.http_request('https://egldvxcwtdpqbjreojsq.supabase.co/functions/v1/send-push', 'POST', '{"Content-type":"application/json","Authorization":"Bearer <REDACTED:auth-token>","x-push-secret":"<REDACTED:push-secret>"}', '{}', '5000');
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER cma_point_settings_touch BEFORE UPDATE ON public.cma_point_settings FOR EACH ROW EXECUTE FUNCTION cma_point_settings_touch();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER cma_push_cma_teachers AFTER INSERT ON public.cma_teachers FOR EACH ROW EXECUTE FUNCTION notify_push();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER trg_cma_auto_broadcast AFTER INSERT ON public.cma_teachers FOR EACH ROW EXECUTE FUNCTION cma_auto_broadcast();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER cma_push_free_videos AFTER INSERT ON public.free_videos FOR EACH ROW EXECUTE FUNCTION notify_push();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER trg_cma_auto_broadcast AFTER INSERT ON public.free_videos FOR EACH ROW EXECUTE FUNCTION cma_auto_broadcast();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER trg_cma_auto_broadcast AFTER INSERT ON public.guide_chapters FOR EACH ROW EXECUTE FUNCTION cma_auto_broadcast();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER cma_push_guide_items AFTER INSERT ON public.guide_items FOR EACH ROW EXECUTE FUNCTION notify_push();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER cma_push_guide_posts AFTER INSERT ON public.guide_posts FOR EACH ROW EXECUTE FUNCTION notify_push();
exception when duplicate_object then null; end $$;
do $$ begin
  CREATE TRIGGER trg_cma_auto_broadcast AFTER INSERT ON public.student_stories FOR EACH ROW EXECUTE FUNCTION cma_auto_broadcast();
exception when duplicate_object then null; end $$;

-- ============================================================
-- 6) RLS + POLICY (224 ta policy)
-- ============================================================
alter table public."admission_classes" enable row level security;
alter table public."admission_comments" enable row level security;
alter table public."admission_mcq_posts" enable row level security;
alter table public."admission_sheets" enable row level security;
alter table public."app_broadcasts" enable row level security;
alter table public."banners" enable row level security;
alter table public."class_prep_mcq_posts" enable row level security;
alter table public."cma_ad_requests" enable row level security;
alter table public."cma_admin_users" enable row level security;
alter table public."cma_admins" enable row level security;
alter table public."cma_ai_chats" enable row level security;
alter table public."cma_ai_messages" enable row level security;
alter table public."cma_batch_students" enable row level security;
alter table public."cma_batches" enable row level security;
alter table public."cma_blocked_users" enable row level security;
alter table public."cma_chat_settings" enable row level security;
alter table public."cma_chat_themes" enable row level security;
alter table public."cma_click_events" enable row level security;
alter table public."cma_community_comment_reactions" enable row level security;
alter table public."cma_community_comments" enable row level security;
alter table public."cma_community_friendships" enable row level security;
alter table public."cma_community_notifications" enable row level security;
alter table public."cma_community_posts" enable row level security;
alter table public."cma_community_private_info" enable row level security;
alter table public."cma_community_profiles" enable row level security;
alter table public."cma_community_reactions" enable row level security;
alter table public."cma_community_shares" enable row level security;
alter table public."cma_conversation_nicknames" enable row level security;
alter table public."cma_conversation_participants" enable row level security;
alter table public."cma_conversation_settings" enable row level security;
alter table public."cma_conversations" enable row level security;
alter table public."cma_course_codes" enable row level security;
alter table public."cma_course_settings" enable row level security;
alter table public."cma_events" enable row level security;
alter table public."cma_exam_results" enable row level security;
alter table public."cma_fee_payments" enable row level security;
alter table public."cma_gift_claims" enable row level security;
alter table public."cma_groups" enable row level security;
alter table public."cma_marketplace_items" enable row level security;
alter table public."cma_message_attachments" enable row level security;
alter table public."cma_message_hidden_for" enable row level security;
alter table public."cma_message_reactions" enable row level security;
alter table public."cma_message_status" enable row level security;
alter table public."cma_messages" enable row level security;
alter table public."cma_msg_reactions" enable row level security;
alter table public."cma_omr_results" enable row level security;
alter table public."cma_pages" enable row level security;
alter table public."cma_point_claims" enable row level security;
alter table public."cma_point_ledger" enable row level security;
alter table public."cma_point_redeems" enable row level security;
alter table public."cma_point_settings" enable row level security;
alter table public."cma_profile_views" enable row level security;
alter table public."cma_ranking_gifts" enable row level security;
alter table public."cma_sounds" enable row level security;
alter table public."cma_stories" enable row level security;
alter table public."cma_story_views" enable row level security;
alter table public."cma_teachers" enable row level security;
alter table public."cma_user_messaging_settings" enable row level security;
alter table public."cma_video_comments" enable row level security;
alter table public."community_comments" enable row level security;
alter table public."community_creator_roles" enable row level security;
alter table public."community_notifications" enable row level security;
alter table public."community_posts" enable row level security;
alter table public."community_private_profiles" enable row level security;
alter table public."community_profiles" enable row level security;
alter table public."community_reactions" enable row level security;
alter table public."deposit_requests" enable row level security;
alter table public."device_tokens" enable row level security;
alter table public."free_chapters" enable row level security;
alter table public."free_comments" enable row level security;
alter table public."free_enrollments" enable row level security;
alter table public."free_subjects" enable row level security;
alter table public."free_videos" enable row level security;
alter table public."guide_chapters" enable row level security;
alter table public."guide_items" enable row level security;
alter table public."guide_posts" enable row level security;
alter table public."orders" enable row level security;
alter table public."profiles" enable row level security;
alter table public."push_config" enable row level security;
alter table public."push_log" enable row level security;
alter table public."push_subscriptions" enable row level security;
alter table public."push_tokens" enable row level security;
alter table public."services" enable row level security;
alter table public."student_stories" enable row level security;
alter table public."user_roles" enable row level security;
alter table public."wallet_transactions" enable row level security;

drop policy if exists "cma_admin_full_access" on public."admission_classes";
create policy "cma_admin_full_access" on public."admission_classes" for all to authenticated using (cma_is_admin()) with check (cma_is_admin());

drop policy if exists "cma_public_read" on public."admission_classes";
create policy "cma_public_read" on public."admission_classes" for select to anon,authenticated using (((is_active IS TRUE) OR ((( SELECT auth.uid() AS uid) IS NOT NULL) AND cma_is_admin())));

drop policy if exists "delete own comment" on public."admission_comments";
create policy "delete own comment" on public."admission_comments" for delete to authenticated using ((auth.uid() = user_id));

drop policy if exists "insert own comment" on public."admission_comments";
create policy "insert own comment" on public."admission_comments" for insert to authenticated with check ((auth.uid() = user_id));

drop policy if exists "read comments" on public."admission_comments";
create policy "read comments" on public."admission_comments" for select to anon,authenticated using (true);

drop policy if exists "cma_admin_full_access" on public."admission_mcq_posts";
create policy "cma_admin_full_access" on public."admission_mcq_posts" for all to authenticated using (cma_is_admin()) with check (cma_is_admin());

drop policy if exists "cma_public_read" on public."admission_mcq_posts";
create policy "cma_public_read" on public."admission_mcq_posts" for select to anon,authenticated using (((is_active IS TRUE) OR ((( SELECT auth.uid() AS uid) IS NOT NULL) AND cma_is_admin())));

drop policy if exists "cma_admin_full_access" on public."admission_sheets";
create policy "cma_admin_full_access" on public."admission_sheets" for all to authenticated using (cma_is_admin()) with check (cma_is_admin());

drop policy if exists "cma_public_read" on public."admission_sheets";
create policy "cma_public_read" on public."admission_sheets" for select to anon,authenticated using (((is_active IS TRUE) OR ((( SELECT auth.uid() AS uid) IS NOT NULL) AND cma_is_admin())));

drop policy if exists "admins manage broadcasts" on public."app_broadcasts";
create policy "admins manage broadcasts" on public."app_broadcasts" for all to authenticated using ((EXISTS ( SELECT 1
   FROM cma_admin_users a
  WHERE (a.user_id = auth.uid())))) with check ((EXISTS ( SELECT 1
   FROM cma_admin_users a
  WHERE (a.user_id = auth.uid()))));

drop policy if exists "app_broadcasts_select" on public."app_broadcasts";
create policy "app_broadcasts_select" on public."app_broadcasts" for select using (true);

drop policy if exists "cma_admin_full_access" on public."banners";
create policy "cma_admin_full_access" on public."banners" for all to authenticated using (cma_is_admin()) with check (cma_is_admin());

drop policy if exists "cma_public_read" on public."banners";
create policy "cma_public_read" on public."banners" for select to anon,authenticated using (((is_active IS TRUE) OR ((( SELECT auth.uid() AS uid) IS NOT NULL) AND cma_is_admin())));

drop policy if exists "cma_admin_full_access" on public."class_prep_mcq_posts";
create policy "cma_admin_full_access" on public."class_prep_mcq_posts" for all to authenticated using (cma_is_admin()) with check (cma_is_admin());

drop policy if exists "cma_public_read" on public."class_prep_mcq_posts";
create policy "cma_public_read" on public."class_prep_mcq_posts" for select to anon,authenticated using (((is_active IS TRUE) OR ((( SELECT auth.uid() AS uid) IS NOT NULL) AND cma_is_admin())));

drop policy if exists "Ad requests create" on public."cma_ad_requests";
create policy "Ad requests create" on public."cma_ad_requests" for insert to authenticated with check ((auth.uid() = created_by));

drop policy if exists "Ad requests delete own" on public."cma_ad_requests";
create policy "Ad requests delete own" on public."cma_ad_requests" for delete to authenticated using (((auth.uid() = created_by) OR (EXISTS ( SELECT 1
   FROM cma_admin_users a
  WHERE (a.user_id = auth.uid())))));

drop policy if exists "Ad requests read" on public."cma_ad_requests";
create policy "Ad requests read" on public."cma_ad_requests" for select to authenticated using (((auth.uid() = created_by) OR (EXISTS ( SELECT 1
   FROM cma_admin_users a
  WHERE (a.user_id = auth.uid())))));

drop policy if exists "Ad requests update own" on public."cma_ad_requests";
create policy "Ad requests update own" on public."cma_ad_requests" for update to authenticated using (((auth.uid() = created_by) OR (EXISTS ( SELECT 1
   FROM cma_admin_users a
  WHERE (a.user_id = auth.uid()))))) with check (((auth.uid() = created_by) OR (EXISTS ( SELECT 1
   FROM cma_admin_users a
  WHERE (a.user_id = auth.uid())))));

drop policy if exists "Admin can read own access" on public."cma_admin_users";
create policy "Admin can read own access" on public."cma_admin_users" for select to authenticated using ((user_id = ( SELECT auth.uid() AS uid)));

drop policy if exists "cma_ai_chats_own" on public."cma_ai_chats";
create policy "cma_ai_chats_own" on public."cma_ai_chats" for all to authenticated using ((user_id = auth.uid())) with check ((user_id = auth.uid()));

drop policy if exists "cma_ai_messages_own" on public."cma_ai_messages";
create policy "cma_ai_messages_own" on public."cma_ai_messages" for all to authenticated using ((user_id = auth.uid())) with check ((user_id = auth.uid()));

drop policy if exists "cma_batch_students_admin_delete" on public."cma_batch_students";
create policy "cma_batch_students_admin_delete" on public."cma_batch_students" for delete to authenticated using ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users)));

drop policy if exists "cma_batch_students_admin_insert" on public."cma_batch_students";
create policy "cma_batch_students_admin_insert" on public."cma_batch_students" for insert to authenticated with check ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users)));

drop policy if exists "cma_batch_students_admin_select" on public."cma_batch_students";
create policy "cma_batch_students_admin_select" on public."cma_batch_students" for select to authenticated using ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users)));

drop policy if exists "cma_batch_students_admin_update" on public."cma_batch_students";
create policy "cma_batch_students_admin_update" on public."cma_batch_students" for update to authenticated using ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users))) with check ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users)));

drop policy if exists "cma_batches_admin_delete" on public."cma_batches";
create policy "cma_batches_admin_delete" on public."cma_batches" for delete to authenticated using ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users)));

drop policy if exists "cma_batches_admin_insert" on public."cma_batches";
create policy "cma_batches_admin_insert" on public."cma_batches" for insert to authenticated with check ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users)));

drop policy if exists "cma_batches_admin_select" on public."cma_batches";
create policy "cma_batches_admin_select" on public."cma_batches" for select to authenticated using ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users)));

drop policy if exists "cma_batches_admin_update" on public."cma_batches";
create policy "cma_batches_admin_update" on public."cma_batches" for update to authenticated using ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users))) with check ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users)));

drop policy if exists "Users block others" on public."cma_blocked_users";
create policy "Users block others" on public."cma_blocked_users" for insert to authenticated with check ((blocker_user_id = auth.uid()));

drop policy if exists "Users unblock others" on public."cma_blocked_users";
create policy "Users unblock others" on public."cma_blocked_users" for delete to authenticated using ((blocker_user_id = auth.uid()));

drop policy if exists "Users view their own blocks" on public."cma_blocked_users";
create policy "Users view their own blocks" on public."cma_blocked_users" for select to authenticated using ((blocker_user_id = auth.uid()));

drop policy if exists "chat settings insert own" on public."cma_chat_settings";
create policy "chat settings insert own" on public."cma_chat_settings" for insert with check ((auth.uid() = user_id));

drop policy if exists "chat settings select own" on public."cma_chat_settings";
create policy "chat settings select own" on public."cma_chat_settings" for select using ((auth.uid() = user_id));

drop policy if exists "chat settings update own" on public."cma_chat_settings";
create policy "chat settings update own" on public."cma_chat_settings" for update using ((auth.uid() = user_id));

drop policy if exists "participants insert theme" on public."cma_chat_themes";
create policy "participants insert theme" on public."cma_chat_themes" for insert with check ((EXISTS ( SELECT 1
   FROM cma_conversation_participants p
  WHERE ((p.conversation_id = cma_chat_themes.conversation_id) AND (p.user_id = auth.uid())))));

drop policy if exists "participants read theme" on public."cma_chat_themes";
create policy "participants read theme" on public."cma_chat_themes" for select using ((EXISTS ( SELECT 1
   FROM cma_conversation_participants p
  WHERE ((p.conversation_id = cma_chat_themes.conversation_id) AND (p.user_id = auth.uid())))));

drop policy if exists "participants update theme" on public."cma_chat_themes";
create policy "participants update theme" on public."cma_chat_themes" for update using ((EXISTS ( SELECT 1
   FROM cma_conversation_participants p
  WHERE ((p.conversation_id = cma_chat_themes.conversation_id) AND (p.user_id = auth.uid())))));

drop policy if exists "cma_click_events_insert_any" on public."cma_click_events";
create policy "cma_click_events_insert_any" on public."cma_click_events" for insert to anon,authenticated with check (true);

drop policy if exists "cma_click_events_select_admin" on public."cma_click_events";
create policy "cma_click_events_select_admin" on public."cma_click_events" for select to authenticated using ((EXISTS ( SELECT 1
   FROM cma_admin_users
  WHERE (cma_admin_users.user_id = auth.uid()))));

drop policy if exists "cma_comment_reactions_delete_own" on public."cma_community_comment_reactions";
create policy "cma_comment_reactions_delete_own" on public."cma_community_comment_reactions" for delete using ((auth.uid() = user_id));

drop policy if exists "cma_comment_reactions_insert_own" on public."cma_community_comment_reactions";
create policy "cma_comment_reactions_insert_own" on public."cma_community_comment_reactions" for insert with check ((auth.uid() = user_id));

drop policy if exists "cma_comment_reactions_select" on public."cma_community_comment_reactions";
create policy "cma_comment_reactions_select" on public."cma_community_comment_reactions" for select using ((auth.role() = 'authenticated'::text));

drop policy if exists "cma_comment_reactions_update_own" on public."cma_community_comment_reactions";
create policy "cma_comment_reactions_update_own" on public."cma_community_comment_reactions" for update using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

drop policy if exists "CMA comments viewable by members" on public."cma_community_comments";
create policy "CMA comments viewable by members" on public."cma_community_comments" for select to authenticated using (true);

drop policy if exists "CMA members create own comments" on public."cma_community_comments";
create policy "CMA members create own comments" on public."cma_community_comments" for insert to authenticated with check ((auth.uid() = user_id));

drop policy if exists "CMA members delete own comments" on public."cma_community_comments";
create policy "CMA members delete own comments" on public."cma_community_comments" for delete to authenticated using ((auth.uid() = user_id));

drop policy if exists "CMA members update own comments" on public."cma_community_comments";
create policy "CMA members update own comments" on public."cma_community_comments" for update to authenticated using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

drop policy if exists "own comment delete" on public."cma_community_comments";
create policy "own comment delete" on public."cma_community_comments" for delete using ((auth.uid() = user_id));

drop policy if exists "own comment update" on public."cma_community_comments";
create policy "own comment update" on public."cma_community_comments" for update using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

drop policy if exists "CMA friends read own relationships" on public."cma_community_friendships";
create policy "CMA friends read own relationships" on public."cma_community_friendships" for select to authenticated using (((auth.uid() = requester_id) OR (auth.uid() = addressee_id)));

drop policy if exists "CMA members remove own friendships" on public."cma_community_friendships";
create policy "CMA members remove own friendships" on public."cma_community_friendships" for delete to authenticated using (((auth.uid() = requester_id) OR (auth.uid() = addressee_id)));

drop policy if exists "CMA members send friend requests" on public."cma_community_friendships";
create policy "CMA members send friend requests" on public."cma_community_friendships" for insert to authenticated with check (((auth.uid() = requester_id) AND (status = 'pending'::text) AND (requester_id <> addressee_id)));

drop policy if exists "CMA recipients accept requests" on public."cma_community_friendships";
create policy "CMA recipients accept requests" on public."cma_community_friendships" for update to authenticated using (((auth.uid() = addressee_id) AND (status = 'pending'::text))) with check (((auth.uid() = addressee_id) AND (status = 'accepted'::text)));

drop policy if exists "CMA members mark own notifications read" on public."cma_community_notifications";
create policy "CMA members mark own notifications read" on public."cma_community_notifications" for update to authenticated using ((auth.uid() = recipient_id)) with check ((auth.uid() = recipient_id));

drop policy if exists "CMA members read own notifications" on public."cma_community_notifications";
create policy "CMA members read own notifications" on public."cma_community_notifications" for select to authenticated using ((auth.uid() = recipient_id));

drop policy if exists "CMA members can delete own posts" on public."cma_community_posts";
create policy "CMA members can delete own posts" on public."cma_community_posts" for delete to authenticated using ((auth.uid() = user_id));

drop policy if exists "CMA members can update own posts" on public."cma_community_posts";
create policy "CMA members can update own posts" on public."cma_community_posts" for update to authenticated using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

drop policy if exists "CMA members create posts by allowed scope" on public."cma_community_posts";
create policy "CMA members create posts by allowed scope" on public."cma_community_posts" for insert to authenticated with check (((auth.uid() = user_id) AND ((post_scope = 'community_home'::text) OR ((post_scope = 'creator_panel'::text) AND cma_is_community_creator()))));

drop policy if exists "CMA posts can be viewed by members" on public."cma_community_posts";
create policy "CMA posts can be viewed by members" on public."cma_community_posts" for select to authenticated using (true);

drop policy if exists "cma_creator_post_allow" on public."cma_community_posts";
create policy "cma_creator_post_allow" on public."cma_community_posts" for insert to authenticated with check (((user_id = auth.uid()) AND (post_scope = 'creator_panel'::text) AND cma_can_post_creator()));

drop policy if exists "cma_creator_post_guard" on public."cma_community_posts";
create policy "cma_creator_post_guard" on public."cma_community_posts" as restrictive for insert with check (((post_scope IS DISTINCT FROM 'creator_panel'::text) OR cma_can_post_creator()));

drop policy if exists "cma_creator_post_guard_update" on public."cma_community_posts";
create policy "cma_creator_post_guard_update" on public."cma_community_posts" as restrictive for update using (true) with check (((post_scope IS DISTINCT FROM 'creator_panel'::text) OR cma_can_post_creator()));

drop policy if exists "own post delete" on public."cma_community_posts";
create policy "own post delete" on public."cma_community_posts" for delete using ((auth.uid() = user_id));

drop policy if exists "own post update" on public."cma_community_posts";
create policy "own post update" on public."cma_community_posts" for update using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

drop policy if exists "Users can delete own private info" on public."cma_community_private_info";
create policy "Users can delete own private info" on public."cma_community_private_info" for delete to authenticated using ((auth.uid() = user_id));

drop policy if exists "Users can insert own private info" on public."cma_community_private_info";
create policy "Users can insert own private info" on public."cma_community_private_info" for insert to authenticated with check ((auth.uid() = user_id));

drop policy if exists "Users can update own private info" on public."cma_community_private_info";
create policy "Users can update own private info" on public."cma_community_private_info" for update to authenticated using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

drop policy if exists "Users can view own private info" on public."cma_community_private_info";
create policy "Users can view own private info" on public."cma_community_private_info" for select to authenticated using ((auth.uid() = user_id));

drop policy if exists "Authenticated users can view community profiles" on public."cma_community_profiles";
create policy "Authenticated users can view community profiles" on public."cma_community_profiles" for select to authenticated using (true);

drop policy if exists "Users can create own community profile" on public."cma_community_profiles";
create policy "Users can create own community profile" on public."cma_community_profiles" for insert to authenticated with check ((auth.uid() = user_id));

drop policy if exists "Users can update own community profile" on public."cma_community_profiles";
create policy "Users can update own community profile" on public."cma_community_profiles" for update to authenticated using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

drop policy if exists "CMA members delete own reactions" on public."cma_community_reactions";
create policy "CMA members delete own reactions" on public."cma_community_reactions" for delete to authenticated using ((auth.uid() = user_id));

drop policy if exists "CMA members manage own reactions" on public."cma_community_reactions";
create policy "CMA members manage own reactions" on public."cma_community_reactions" for insert to authenticated with check ((auth.uid() = user_id));

drop policy if exists "CMA members update own reactions" on public."cma_community_reactions";
create policy "CMA members update own reactions" on public."cma_community_reactions" for update to authenticated using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

drop policy if exists "CMA reactions viewable by members" on public."cma_community_reactions";
create policy "CMA reactions viewable by members" on public."cma_community_reactions" for select to authenticated using (true);

drop policy if exists "cma_community_reactions_select" on public."cma_community_reactions";
create policy "cma_community_reactions_select" on public."cma_community_reactions" for select using ((auth.role() = 'authenticated'::text));

drop policy if exists "cma_community_shares_insert_own" on public."cma_community_shares";
create policy "cma_community_shares_insert_own" on public."cma_community_shares" for insert to authenticated with check ((auth.uid() = user_id));

drop policy if exists "cma_community_shares_select" on public."cma_community_shares";
create policy "cma_community_shares_select" on public."cma_community_shares" for select to authenticated using (true);

drop policy if exists "Users delete own nicknames" on public."cma_conversation_nicknames";
create policy "Users delete own nicknames" on public."cma_conversation_nicknames" for delete to authenticated using ((setter_user_id = auth.uid()));

drop policy if exists "Users set own nicknames" on public."cma_conversation_nicknames";
create policy "Users set own nicknames" on public."cma_conversation_nicknames" for insert to authenticated with check (((setter_user_id = auth.uid()) AND cma_is_conversation_member(conversation_id) AND (EXISTS ( SELECT 1
   FROM cma_conversation_participants p
  WHERE ((p.conversation_id = cma_conversation_nicknames.conversation_id) AND (p.user_id = cma_conversation_nicknames.target_user_id))))));

drop policy if exists "Users update own nicknames" on public."cma_conversation_nicknames";
create policy "Users update own nicknames" on public."cma_conversation_nicknames" for update to authenticated using (((setter_user_id = auth.uid()) AND cma_is_conversation_member(conversation_id))) with check (((setter_user_id = auth.uid()) AND cma_is_conversation_member(conversation_id) AND (EXISTS ( SELECT 1
   FROM cma_conversation_participants p
  WHERE ((p.conversation_id = cma_conversation_nicknames.conversation_id) AND (p.user_id = cma_conversation_nicknames.target_user_id))))));

drop policy if exists "Users view conversation nicknames" on public."cma_conversation_nicknames";
create policy "Users view conversation nicknames" on public."cma_conversation_nicknames" for select to authenticated using (cma_is_conversation_member(conversation_id));

drop policy if exists "Members view participants" on public."cma_conversation_participants";
create policy "Members view participants" on public."cma_conversation_participants" for select to authenticated using (cma_is_conversation_member(conversation_id));

drop policy if exists "cma_conversation_participants_delete_own" on public."cma_conversation_participants";
create policy "cma_conversation_participants_delete_own" on public."cma_conversation_participants" for delete using ((auth.uid() = user_id));

drop policy if exists "Users insert own conversation settings" on public."cma_conversation_settings";
create policy "Users insert own conversation settings" on public."cma_conversation_settings" for insert to authenticated with check (((user_id = auth.uid()) AND cma_is_conversation_member(conversation_id)));

drop policy if exists "Users update own conversation settings" on public."cma_conversation_settings";
create policy "Users update own conversation settings" on public."cma_conversation_settings" for update to authenticated using ((user_id = auth.uid())) with check (((user_id = auth.uid()) AND cma_is_conversation_member(conversation_id)));

drop policy if exists "Users view own conversation settings" on public."cma_conversation_settings";
create policy "Users view own conversation settings" on public."cma_conversation_settings" for select to authenticated using (((user_id = auth.uid()) AND cma_is_conversation_member(conversation_id)));

drop policy if exists "Members view conversations" on public."cma_conversations";
create policy "Members view conversations" on public."cma_conversations" for select to authenticated using (cma_is_conversation_member(id));

drop policy if exists "cma_course_codes_admin" on public."cma_course_codes";
create policy "cma_course_codes_admin" on public."cma_course_codes" for all using ((EXISTS ( SELECT 1
   FROM cma_admin_users
  WHERE (cma_admin_users.user_id = auth.uid())))) with check ((EXISTS ( SELECT 1
   FROM cma_admin_users
  WHERE (cma_admin_users.user_id = auth.uid()))));

drop policy if exists "cma_course_settings_admin" on public."cma_course_settings";
create policy "cma_course_settings_admin" on public."cma_course_settings" for all using ((EXISTS ( SELECT 1
   FROM cma_admin_users
  WHERE (cma_admin_users.user_id = auth.uid())))) with check ((EXISTS ( SELECT 1
   FROM cma_admin_users
  WHERE (cma_admin_users.user_id = auth.uid()))));

drop policy if exists "cma_course_settings_select_public" on public."cma_course_settings";
create policy "cma_course_settings_select_public" on public."cma_course_settings" for select using (true);

drop policy if exists "Events create" on public."cma_events";
create policy "Events create" on public."cma_events" for insert to authenticated with check ((auth.uid() = created_by));

drop policy if exists "Events delete own" on public."cma_events";
create policy "Events delete own" on public."cma_events" for delete to authenticated using ((auth.uid() = created_by));

drop policy if exists "Events read" on public."cma_events";
create policy "Events read" on public."cma_events" for select to authenticated using (true);

drop policy if exists "Events update own" on public."cma_events";
create policy "Events update own" on public."cma_events" for update to authenticated using ((auth.uid() = created_by)) with check ((auth.uid() = created_by));

drop policy if exists "cma_exam_admin_delete" on public."cma_exam_results";
create policy "cma_exam_admin_delete" on public."cma_exam_results" for delete to authenticated using (cma_is_admin());

drop policy if exists "cma_exam_insert_own" on public."cma_exam_results";
create policy "cma_exam_insert_own" on public."cma_exam_results" for insert to authenticated with check ((user_id = auth.uid()));

drop policy if exists "cma_exam_read" on public."cma_exam_results";
create policy "cma_exam_read" on public."cma_exam_results" for select to authenticated using (((user_id = auth.uid()) OR cma_is_admin()));

drop policy if exists "cma_fee_payments_admin_delete" on public."cma_fee_payments";
create policy "cma_fee_payments_admin_delete" on public."cma_fee_payments" for delete to authenticated using ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users)));

drop policy if exists "cma_fee_payments_admin_insert" on public."cma_fee_payments";
create policy "cma_fee_payments_admin_insert" on public."cma_fee_payments" for insert to authenticated with check ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users)));

drop policy if exists "cma_fee_payments_admin_select" on public."cma_fee_payments";
create policy "cma_fee_payments_admin_select" on public."cma_fee_payments" for select to authenticated using ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users)));

drop policy if exists "cma_fee_payments_admin_update" on public."cma_fee_payments";
create policy "cma_fee_payments_admin_update" on public."cma_fee_payments" for update to authenticated using ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users))) with check ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users)));

drop policy if exists "cma_gift_claims_select_admin" on public."cma_gift_claims";
create policy "cma_gift_claims_select_admin" on public."cma_gift_claims" for select using ((EXISTS ( SELECT 1
   FROM cma_admin_users
  WHERE (cma_admin_users.user_id = auth.uid()))));

drop policy if exists "cma_gift_claims_select_own" on public."cma_gift_claims";
create policy "cma_gift_claims_select_own" on public."cma_gift_claims" for select using ((auth.uid() = user_id));

drop policy if exists "cma_gift_claims_update_admin" on public."cma_gift_claims";
create policy "cma_gift_claims_update_admin" on public."cma_gift_claims" for update using ((EXISTS ( SELECT 1
   FROM cma_admin_users
  WHERE (cma_admin_users.user_id = auth.uid())))) with check ((EXISTS ( SELECT 1
   FROM cma_admin_users
  WHERE (cma_admin_users.user_id = auth.uid()))));

drop policy if exists "Groups create" on public."cma_groups";
create policy "Groups create" on public."cma_groups" for insert to authenticated with check ((auth.uid() = created_by));

drop policy if exists "Groups delete own" on public."cma_groups";
create policy "Groups delete own" on public."cma_groups" for delete to authenticated using ((auth.uid() = created_by));

drop policy if exists "Groups read" on public."cma_groups";
create policy "Groups read" on public."cma_groups" for select to authenticated using (true);

drop policy if exists "Groups update own" on public."cma_groups";
create policy "Groups update own" on public."cma_groups" for update to authenticated using ((auth.uid() = created_by)) with check ((auth.uid() = created_by));

drop policy if exists "Marketplace create" on public."cma_marketplace_items";
create policy "Marketplace create" on public."cma_marketplace_items" for insert to authenticated with check ((auth.uid() = created_by));

drop policy if exists "Marketplace delete own" on public."cma_marketplace_items";
create policy "Marketplace delete own" on public."cma_marketplace_items" for delete to authenticated using ((auth.uid() = created_by));

drop policy if exists "Marketplace read" on public."cma_marketplace_items";
create policy "Marketplace read" on public."cma_marketplace_items" for select to authenticated using (true);

drop policy if exists "Marketplace update own" on public."cma_marketplace_items";
create policy "Marketplace update own" on public."cma_marketplace_items" for update to authenticated using ((auth.uid() = created_by)) with check ((auth.uid() = created_by));

drop policy if exists "Members add own message attachments" on public."cma_message_attachments";
create policy "Members add own message attachments" on public."cma_message_attachments" for insert to authenticated with check ((EXISTS ( SELECT 1
   FROM cma_messages m
  WHERE ((m.id = cma_message_attachments.message_id) AND (m.sender_id = auth.uid()) AND cma_is_conversation_member(m.conversation_id)))));

drop policy if exists "Members view message attachments" on public."cma_message_attachments";
create policy "Members view message attachments" on public."cma_message_attachments" for select to authenticated using ((EXISTS ( SELECT 1
   FROM cma_messages m
  WHERE ((m.id = cma_message_attachments.message_id) AND cma_is_conversation_member(m.conversation_id)))));

drop policy if exists "Users hide messages for themselves" on public."cma_message_hidden_for";
create policy "Users hide messages for themselves" on public."cma_message_hidden_for" for insert to authenticated with check (((user_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM cma_messages m
  WHERE ((m.id = cma_message_hidden_for.message_id) AND cma_is_conversation_member(m.conversation_id))))));

drop policy if exists "Users view their hidden messages" on public."cma_message_hidden_for";
create policy "Users view their hidden messages" on public."cma_message_hidden_for" for select to authenticated using ((user_id = auth.uid()));

drop policy if exists "Members add own reactions" on public."cma_message_reactions";
create policy "Members add own reactions" on public."cma_message_reactions" for insert to authenticated with check (((user_id = auth.uid()) AND cma_is_conversation_member(( SELECT cma_messages.conversation_id
   FROM cma_messages
  WHERE (cma_messages.id = cma_message_reactions.message_id)))));

drop policy if exists "Members view reactions" on public."cma_message_reactions";
create policy "Members view reactions" on public."cma_message_reactions" for select to authenticated using (cma_is_conversation_member(( SELECT cma_messages.conversation_id
   FROM cma_messages
  WHERE (cma_messages.id = cma_message_reactions.message_id))));

drop policy if exists "Users delete own reactions" on public."cma_message_reactions";
create policy "Users delete own reactions" on public."cma_message_reactions" for delete to authenticated using ((user_id = auth.uid()));

drop policy if exists "Members view message statuses" on public."cma_message_status";
create policy "Members view message statuses" on public."cma_message_status" for select to authenticated using (cma_is_conversation_member(( SELECT cma_messages.conversation_id
   FROM cma_messages
  WHERE (cma_messages.id = cma_message_status.message_id))));

drop policy if exists "Users create own message status" on public."cma_message_status";
create policy "Users create own message status" on public."cma_message_status" for insert to authenticated with check (((user_id = auth.uid()) AND cma_is_conversation_member(( SELECT cma_messages.conversation_id
   FROM cma_messages
  WHERE (cma_messages.id = cma_message_status.message_id)))));

drop policy if exists "Users update own message statuses" on public."cma_message_status";
create policy "Users update own message statuses" on public."cma_message_status" for update to authenticated using ((user_id = auth.uid())) with check ((user_id = auth.uid()));

drop policy if exists "Members send own messages" on public."cma_messages";
create policy "Members send own messages" on public."cma_messages" for insert to authenticated with check (((sender_id = auth.uid()) AND cma_is_conversation_member(conversation_id)));

drop policy if exists "Members view messages" on public."cma_messages";
create policy "Members view messages" on public."cma_messages" for select to authenticated using (cma_is_conversation_member(conversation_id));

drop policy if exists "Users edit own messages" on public."cma_messages";
create policy "Users edit own messages" on public."cma_messages" for update to authenticated using (((sender_id = auth.uid()) AND cma_is_conversation_member(conversation_id))) with check (((sender_id = auth.uid()) AND cma_is_conversation_member(conversation_id)));

drop policy if exists "cma_mrx_select" on public."cma_msg_reactions";
create policy "cma_mrx_select" on public."cma_msg_reactions" for select to authenticated using (((user_id = auth.uid()) OR cma_is_member(conversation_id)));

drop policy if exists "cma_msg_reactions_delete_own" on public."cma_msg_reactions";
create policy "cma_msg_reactions_delete_own" on public."cma_msg_reactions" for delete to authenticated using ((auth.uid() = user_id));

drop policy if exists "cma_msg_reactions_insert_own" on public."cma_msg_reactions";
create policy "cma_msg_reactions_insert_own" on public."cma_msg_reactions" for insert to authenticated with check ((auth.uid() = user_id));

drop policy if exists "cma_msg_reactions_update_own" on public."cma_msg_reactions";
create policy "cma_msg_reactions_update_own" on public."cma_msg_reactions" for update to authenticated using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

drop policy if exists "cma_omr_results_admin_delete" on public."cma_omr_results";
create policy "cma_omr_results_admin_delete" on public."cma_omr_results" for delete to authenticated using ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users)));

drop policy if exists "cma_omr_results_admin_insert" on public."cma_omr_results";
create policy "cma_omr_results_admin_insert" on public."cma_omr_results" for insert to authenticated with check ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users)));

drop policy if exists "cma_omr_results_admin_select" on public."cma_omr_results";
create policy "cma_omr_results_admin_select" on public."cma_omr_results" for select to authenticated using ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users)));

drop policy if exists "cma_omr_results_admin_update" on public."cma_omr_results";
create policy "cma_omr_results_admin_update" on public."cma_omr_results" for update to authenticated using ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users))) with check ((auth.uid() IN ( SELECT cma_admin_users.user_id
   FROM cma_admin_users)));

drop policy if exists "Pages create" on public."cma_pages";
create policy "Pages create" on public."cma_pages" for insert to authenticated with check ((auth.uid() = created_by));

drop policy if exists "Pages delete own" on public."cma_pages";
create policy "Pages delete own" on public."cma_pages" for delete to authenticated using ((auth.uid() = created_by));

drop policy if exists "Pages read" on public."cma_pages";
create policy "Pages read" on public."cma_pages" for select to authenticated using (true);

drop policy if exists "Pages update own" on public."cma_pages";
create policy "Pages update own" on public."cma_pages" for update to authenticated using ((auth.uid() = created_by)) with check ((auth.uid() = created_by));

drop policy if exists "cma_point_claims_select_admin" on public."cma_point_claims";
create policy "cma_point_claims_select_admin" on public."cma_point_claims" for select using ((EXISTS ( SELECT 1
   FROM cma_admin_users
  WHERE (cma_admin_users.user_id = auth.uid()))));

drop policy if exists "cma_point_claims_select_own" on public."cma_point_claims";
create policy "cma_point_claims_select_own" on public."cma_point_claims" for select using ((auth.uid() = user_id));

drop policy if exists "cma_point_ledger_select_admin" on public."cma_point_ledger";
create policy "cma_point_ledger_select_admin" on public."cma_point_ledger" for select using ((EXISTS ( SELECT 1
   FROM cma_admin_users
  WHERE (cma_admin_users.user_id = auth.uid()))));

drop policy if exists "cma_point_ledger_select_own" on public."cma_point_ledger";
create policy "cma_point_ledger_select_own" on public."cma_point_ledger" for select using ((auth.uid() = user_id));

drop policy if exists "cma_point_redeems_insert_own" on public."cma_point_redeems";
create policy "cma_point_redeems_insert_own" on public."cma_point_redeems" for insert with check ((auth.uid() = user_id));

drop policy if exists "cma_point_redeems_select_admin" on public."cma_point_redeems";
create policy "cma_point_redeems_select_admin" on public."cma_point_redeems" for select using ((EXISTS ( SELECT 1
   FROM cma_admin_users
  WHERE (cma_admin_users.user_id = auth.uid()))));

drop policy if exists "cma_point_redeems_select_own" on public."cma_point_redeems";
create policy "cma_point_redeems_select_own" on public."cma_point_redeems" for select using ((auth.uid() = user_id));

drop policy if exists "cma_point_redeems_update_admin" on public."cma_point_redeems";
create policy "cma_point_redeems_update_admin" on public."cma_point_redeems" for update using ((EXISTS ( SELECT 1
   FROM cma_admin_users
  WHERE (cma_admin_users.user_id = auth.uid())))) with check ((EXISTS ( SELECT 1
   FROM cma_admin_users
  WHERE (cma_admin_users.user_id = auth.uid()))));

drop policy if exists "cma_point_settings_admin" on public."cma_point_settings";
create policy "cma_point_settings_admin" on public."cma_point_settings" for all using ((EXISTS ( SELECT 1
   FROM cma_admin_users
  WHERE (cma_admin_users.user_id = auth.uid())))) with check ((EXISTS ( SELECT 1
   FROM cma_admin_users
  WHERE (cma_admin_users.user_id = auth.uid()))));

drop policy if exists "cma_point_settings_read" on public."cma_point_settings";
create policy "cma_point_settings_read" on public."cma_point_settings" for select using (true);

drop policy if exists "Profile views delete own" on public."cma_profile_views";
create policy "Profile views delete own" on public."cma_profile_views" for delete to authenticated using ((auth.uid() = viewer_id));

drop policy if exists "Profile views insert own" on public."cma_profile_views";
create policy "Profile views insert own" on public."cma_profile_views" for insert to authenticated with check ((auth.uid() = viewer_id));

drop policy if exists "Profile views read own" on public."cma_profile_views";
create policy "Profile views read own" on public."cma_profile_views" for select to authenticated using ((auth.uid() = profile_id));

drop policy if exists "Profile views update own" on public."cma_profile_views";
create policy "Profile views update own" on public."cma_profile_views" for update to authenticated using ((auth.uid() = viewer_id)) with check ((auth.uid() = viewer_id));

drop policy if exists "cma_ranking_gifts_select_admin" on public."cma_ranking_gifts";
create policy "cma_ranking_gifts_select_admin" on public."cma_ranking_gifts" for select using ((EXISTS ( SELECT 1
   FROM cma_admin_users
  WHERE (cma_admin_users.user_id = auth.uid()))));

drop policy if exists "cma_ranking_gifts_select_own" on public."cma_ranking_gifts";
create policy "cma_ranking_gifts_select_own" on public."cma_ranking_gifts" for select using ((auth.uid() = user_id));

drop policy if exists "sounds delete own" on public."cma_sounds";
create policy "sounds delete own" on public."cma_sounds" for delete to authenticated using ((auth.uid() = author_id));

drop policy if exists "sounds insert own" on public."cma_sounds";
create policy "sounds insert own" on public."cma_sounds" for insert to authenticated with check ((auth.uid() = author_id));

drop policy if exists "sounds read" on public."cma_sounds";
create policy "sounds read" on public."cma_sounds" for select to authenticated using (true);

drop policy if exists "sounds update own" on public."cma_sounds";
create policy "sounds update own" on public."cma_sounds" for update to authenticated using ((auth.uid() = author_id)) with check ((auth.uid() = author_id));

drop policy if exists "cma_stories_delete_own" on public."cma_stories";
create policy "cma_stories_delete_own" on public."cma_stories" for delete using ((auth.uid() = user_id));

drop policy if exists "cma_stories_insert_own" on public."cma_stories";
create policy "cma_stories_insert_own" on public."cma_stories" for insert with check ((auth.uid() = user_id));

drop policy if exists "cma_stories_select" on public."cma_stories";
create policy "cma_stories_select" on public."cma_stories" for select using ((auth.role() = 'authenticated'::text));

drop policy if exists "cma_story_views_insert_own" on public."cma_story_views";
create policy "cma_story_views_insert_own" on public."cma_story_views" for insert with check ((auth.uid() = user_id));

drop policy if exists "cma_story_views_select_own" on public."cma_story_views";
create policy "cma_story_views_select_own" on public."cma_story_views" for select using ((auth.uid() = user_id));

drop policy if exists "cma_admin_full_access" on public."cma_teachers";
create policy "cma_admin_full_access" on public."cma_teachers" for all to authenticated using (cma_is_admin()) with check (cma_is_admin());

drop policy if exists "cma_public_read" on public."cma_teachers";
create policy "cma_public_read" on public."cma_teachers" for select to anon,authenticated using (((is_active IS TRUE) OR ((( SELECT auth.uid() AS uid) IS NOT NULL) AND cma_is_admin())));

drop policy if exists "Users create own messaging settings" on public."cma_user_messaging_settings";
create policy "Users create own messaging settings" on public."cma_user_messaging_settings" for insert to authenticated with check ((user_id = auth.uid()));

drop policy if exists "Users update own messaging settings" on public."cma_user_messaging_settings";
create policy "Users update own messaging settings" on public."cma_user_messaging_settings" for update to authenticated using ((user_id = auth.uid())) with check ((user_id = auth.uid()));

drop policy if exists "Users view own messaging settings" on public."cma_user_messaging_settings";
create policy "Users view own messaging settings" on public."cma_user_messaging_settings" for select to authenticated using ((user_id = auth.uid()));

drop policy if exists "cma_video_comments_insert_own" on public."cma_video_comments";
create policy "cma_video_comments_insert_own" on public."cma_video_comments" for insert with check ((auth.uid() = user_id));

drop policy if exists "cma_video_comments_select_all" on public."cma_video_comments";
create policy "cma_video_comments_select_all" on public."cma_video_comments" for select using (true);

drop policy if exists "Add own comments" on public."community_comments";
create policy "Add own comments" on public."community_comments" for insert to authenticated with check ((auth.uid() = user_id));

drop policy if exists "Delete own comments" on public."community_comments";
create policy "Delete own comments" on public."community_comments" for delete to authenticated using ((auth.uid() = user_id));

drop policy if exists "Edit own comments" on public."community_comments";
create policy "Edit own comments" on public."community_comments" for update to authenticated using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

drop policy if exists "Read comments" on public."community_comments";
create policy "Read comments" on public."community_comments" for select to authenticated using (true);

drop policy if exists "community_public_read_comments" on public."community_comments";
create policy "community_public_read_comments" on public."community_comments" for select to anon,authenticated using (true);

drop policy if exists "View own creator role" on public."community_creator_roles";
create policy "View own creator role" on public."community_creator_roles" for select to authenticated using ((auth.uid() = user_id));

drop policy if exists "cma_roles_admin_write" on public."community_creator_roles";
create policy "cma_roles_admin_write" on public."community_creator_roles" for all to authenticated using (cma_is_admin()) with check (cma_is_admin());

drop policy if exists "cma_roles_read_own" on public."community_creator_roles";
create policy "cma_roles_read_own" on public."community_creator_roles" for select to authenticated using (((user_id = auth.uid()) OR cma_is_admin()));

drop policy if exists "Read own notifications" on public."community_notifications";
create policy "Read own notifications" on public."community_notifications" for select to authenticated using ((auth.uid() = recipient_id));

drop policy if exists "Update own notifications" on public."community_notifications";
create policy "Update own notifications" on public."community_notifications" for update to authenticated using ((auth.uid() = recipient_id)) with check ((auth.uid() = recipient_id));

drop policy if exists "Delete own posts" on public."community_posts";
create policy "Delete own posts" on public."community_posts" for delete to authenticated using ((auth.uid() = user_id));

drop policy if exists "Edit own posts" on public."community_posts";
create policy "Edit own posts" on public."community_posts" for update to authenticated using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

drop policy if exists "Read community posts" on public."community_posts";
create policy "Read community posts" on public."community_posts" for select to authenticated using (true);

drop policy if exists "community_public_read_posts" on public."community_posts";
create policy "community_public_read_posts" on public."community_posts" for select to anon,authenticated using (true);

drop policy if exists "community_scoped_publish" on public."community_posts";
create policy "community_scoped_publish" on public."community_posts" for insert to authenticated with check (((auth.uid() = user_id) AND ((post_scope = 'community_home'::text) OR ((post_scope = 'creator_panel'::text) AND community_is_creator()))));

drop policy if exists "Private profile owner only" on public."community_private_profiles";
create policy "Private profile owner only" on public."community_private_profiles" for all to authenticated using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

drop policy if exists "Community profiles visible" on public."community_profiles";
create policy "Community profiles visible" on public."community_profiles" for select to authenticated using (true);

drop policy if exists "Users manage own profile" on public."community_profiles";
create policy "Users manage own profile" on public."community_profiles" for all to authenticated using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

drop policy if exists "community_public_read_profiles" on public."community_profiles";
create policy "community_public_read_profiles" on public."community_profiles" for select to anon,authenticated using (true);

drop policy if exists "Add own reaction" on public."community_reactions";
create policy "Add own reaction" on public."community_reactions" for insert to authenticated with check ((auth.uid() = user_id));

drop policy if exists "Change own reaction" on public."community_reactions";
create policy "Change own reaction" on public."community_reactions" for update to authenticated using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

drop policy if exists "Read reactions" on public."community_reactions";
create policy "Read reactions" on public."community_reactions" for select to authenticated using (true);

drop policy if exists "Remove own reaction" on public."community_reactions";
create policy "Remove own reaction" on public."community_reactions" for delete to authenticated using ((auth.uid() = user_id));

drop policy if exists "community_public_read_reactions" on public."community_reactions";
create policy "community_public_read_reactions" on public."community_reactions" for select to anon,authenticated using (true);

drop policy if exists "Customers submit own deposit requests" on public."deposit_requests";
create policy "Customers submit own deposit requests" on public."deposit_requests" for insert to authenticated with check (((auth.uid() = user_id) AND (status = 'pending'::text)));

drop policy if exists "Customers view own deposits" on public."deposit_requests";
create policy "Customers view own deposits" on public."deposit_requests" for select to authenticated using ((auth.uid() = user_id));

drop policy if exists "cma_admin_full_access" on public."free_chapters";
create policy "cma_admin_full_access" on public."free_chapters" for all to authenticated using (cma_is_admin()) with check (cma_is_admin());

drop policy if exists "cma_public_read" on public."free_chapters";
create policy "cma_public_read" on public."free_chapters" for select to anon,authenticated using (((is_active IS TRUE) OR ((( SELECT auth.uid() AS uid) IS NOT NULL) AND cma_is_admin())));

drop policy if exists "free_comments_delete_own" on public."free_comments";
create policy "free_comments_delete_own" on public."free_comments" for delete to authenticated using ((auth.uid() = user_id));

drop policy if exists "free_comments_insert_own" on public."free_comments";
create policy "free_comments_insert_own" on public."free_comments" for insert to authenticated with check ((auth.uid() = user_id));

drop policy if exists "free_comments_read_public" on public."free_comments";
create policy "free_comments_read_public" on public."free_comments" for select to anon,authenticated using (true);

drop policy if exists "free_enrollments_admin_read" on public."free_enrollments";
create policy "free_enrollments_admin_read" on public."free_enrollments" for select to authenticated using ((((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text) = 'admin'::text));

drop policy if exists "free_enrollments_submit" on public."free_enrollments";
create policy "free_enrollments_submit" on public."free_enrollments" for insert to anon,authenticated with check (((batch = ANY (ARRAY['ssc'::text, 'hsc'::text])) AND ((user_id IS NULL) OR (user_id = auth.uid())) AND ((char_length(TRIM(BOTH FROM student_name)) >= 2) AND (char_length(TRIM(BOTH FROM student_name)) <= 120)) AND ((char_length(TRIM(BOTH FROM email)) >= 3) AND (char_length(TRIM(BOTH FROM email)) <= 254)) AND ((char_length(TRIM(BOTH FROM phone_number)) >= 8) AND (char_length(TRIM(BOTH FROM phone_number)) <= 20)) AND ((char_length(TRIM(BOTH FROM institution)) >= 2) AND (char_length(TRIM(BOTH FROM institution)) <= 160))));

drop policy if exists "cma_admin_full_access" on public."free_subjects";
create policy "cma_admin_full_access" on public."free_subjects" for all to authenticated using (cma_is_admin()) with check (cma_is_admin());

drop policy if exists "cma_public_read" on public."free_subjects";
create policy "cma_public_read" on public."free_subjects" for select to anon,authenticated using (((is_active IS TRUE) OR ((( SELECT auth.uid() AS uid) IS NOT NULL) AND cma_is_admin())));

drop policy if exists "cma_admin_full_access" on public."free_videos";
create policy "cma_admin_full_access" on public."free_videos" for all to authenticated using (cma_is_admin()) with check (cma_is_admin());

drop policy if exists "cma_public_read" on public."free_videos";
create policy "cma_public_read" on public."free_videos" for select to anon,authenticated using (((is_active IS TRUE) OR ((( SELECT auth.uid() AS uid) IS NOT NULL) AND cma_is_admin())));

drop policy if exists "cma_admin_full_access" on public."guide_chapters";
create policy "cma_admin_full_access" on public."guide_chapters" for all to authenticated using (cma_is_admin()) with check (cma_is_admin());

drop policy if exists "cma_public_read" on public."guide_chapters";
create policy "cma_public_read" on public."guide_chapters" for select to anon,authenticated using (((is_active IS TRUE) OR ((( SELECT auth.uid() AS uid) IS NOT NULL) AND cma_is_admin())));

drop policy if exists "cma_admin_full_access" on public."guide_items";
create policy "cma_admin_full_access" on public."guide_items" for all to authenticated using (cma_is_admin()) with check (cma_is_admin());

drop policy if exists "cma_public_read" on public."guide_items";
create policy "cma_public_read" on public."guide_items" for select to anon,authenticated using (((is_active IS TRUE) OR ((( SELECT auth.uid() AS uid) IS NOT NULL) AND cma_is_admin())));

drop policy if exists "cma_admin_full_access" on public."guide_posts";
create policy "cma_admin_full_access" on public."guide_posts" for all to authenticated using (cma_is_admin()) with check (cma_is_admin());

drop policy if exists "cma_public_read" on public."guide_posts";
create policy "cma_public_read" on public."guide_posts" for select to anon,authenticated using (((is_active IS TRUE) OR ((( SELECT auth.uid() AS uid) IS NOT NULL) AND cma_is_admin())));

drop policy if exists "Customers place own pending orders" on public."orders";
create policy "Customers place own pending orders" on public."orders" for insert to authenticated with check (((auth.uid() = user_id) AND (status = 'pending'::text)));

drop policy if exists "Customers view own orders" on public."orders";
create policy "Customers view own orders" on public."orders" for select to authenticated using ((auth.uid() = user_id));

drop policy if exists "Read own profile" on public."profiles";
create policy "Read own profile" on public."profiles" for select to authenticated using ((auth.uid() = id));

drop policy if exists "Update own profile" on public."profiles";
create policy "Update own profile" on public."profiles" for update to authenticated using ((auth.uid() = id)) with check ((auth.uid() = id));

drop policy if exists "View active services" on public."services";
create policy "View active services" on public."services" for select to anon,authenticated using ((active = true));

drop policy if exists "cma_admin_full_access" on public."student_stories";
create policy "cma_admin_full_access" on public."student_stories" for all to authenticated using (cma_is_admin()) with check (cma_is_admin());

drop policy if exists "cma_public_read" on public."student_stories";
create policy "cma_public_read" on public."student_stories" for select to anon,authenticated using (((is_active IS TRUE) OR ((( SELECT auth.uid() AS uid) IS NOT NULL) AND cma_is_admin())));

drop policy if exists "Users can view their own role" on public."user_roles";
create policy "Users can view their own role" on public."user_roles" for select to authenticated using ((auth.uid() = user_id));

drop policy if exists "Customers view own transactions" on public."wallet_transactions";
create policy "Customers view own transactions" on public."wallet_transactions" for select to authenticated using ((auth.uid() = user_id));

-- ============================================================
-- 7) REALTIME publication (reference-only list, 9 table)
-- ============================================================
--   supabase_realtime: public.cma_chat_themes
--   supabase_realtime: public.cma_community_friendships
--   supabase_realtime: public.cma_community_notifications
--   supabase_realtime: public.cma_conversation_participants
--   supabase_realtime: public.cma_conversations
--   supabase_realtime: public.cma_message_reactions
--   supabase_realtime: public.cma_message_status
--   supabase_realtime: public.cma_messages
--   supabase_realtime: public.cma_msg_reactions

-- ============================================================
-- 8) STORAGE BUCKET (reference-only list, data/policy nai)
-- ============================================================
--   bucket id=cma-admin-media name=cma-admin-media public=True size_limit=None mimes=None
--   bucket id=cma-chat-files name=cma-chat-files public=True size_limit=None mimes=None
--   bucket id=cma-messaging name=cma-messaging public=False size_limit=None mimes=None
--   bucket id=community-media name=community-media public=True size_limit=52428800 mimes={image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime}
--   bucket id=guide-files name=guide-files public=True size_limit=None mimes=None

-- *** SECRET REDACTION FLAG ***
--   cma_point_redeems trigger definition-e webhook header-e
--   x-push-secret + Authorization token plain text-e chilo;
--   duitai REDACTED kora hoyeche, asol value ei file-e nai.
--   (Trigger recreate korte hole secret Dashboard theke dite hobe.)
-- Snapshot shesh.
