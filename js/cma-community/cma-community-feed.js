
/* =========================================
   CHANGE MAKER ACADEMY
   COMMUNITY FEED MODULE
   Standard Post Card + Composer + Events
   PART 1 OF 3
========================================= */

(function () {
    "use strict";

    const Core = window.CMACommunityCore;

    if (!Core || !Core.db) {
        console.error("Community Core is not loaded.");
        return;
    }

    const db = Core.db;

    // Facebook-style reactions: 6 emoji (post + comment — ek-i set).
    const REACTION_TYPES = [
        { type: "like", emoji: "👍", label: "Like" },
        { type: "love", emoji: "❤️", label: "Love" },
        { type: "haha", emoji: "😂", label: "Haha" },
        { type: "wow", emoji: "😮", label: "Wow" },
        { type: "sad", emoji: "😢", label: "Sad" },
        { type: "angry", emoji: "😡", label: "Angry" }
    ];

    const REACTION_EMOJI = {};
    REACTION_TYPES.forEach(r => { REACTION_EMOJI[r.type] = r.emoji; });

    // Long-press (Like dhore rakha) picker-er jonno shared state.
    let longPressTimer = null;
    let longPressFired = false;
    let suppressNextClick = false;

    const Icons = {
        home: `<svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-7h6v7"/></svg>`,
        profile: `<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>`,
        friends: `<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
        creator: `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/></svg>`,
        notification: `<svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>`,
        search: `<svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>`,
 message: `<svg viewBox="0 0 24 24"><path d="M21 11.5a8.5 8.5 0 0 1-12.2 7.7L3 21l1.8-5.2A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 11h8M8 15h5"/></svg>`       
    };

    const Feed = {
        activePostId: null,
        activeReplyId: null,
        activeReplyName: "",
        boundCommentLayers: new WeakSet(),

        openMemberProfile(userId) {
            if (!userId) return;

            window.dispatchEvent(new CustomEvent("cma:navigate", {
                detail: {
                    page: "profile",
                    userId
                }
            }));
        },

        renderComposer() {
            return `
                <section class="cma-composer">

                    <h2 class="cma-composer-title">Create a Post</h2>

                    <div class="cma-composer-top">

                        <div id="cmaComposerAvatar" class="cma-composer-avatar">
                            <svg viewBox="0 0 24 24"
                                width="22" height="22"
                                fill="none" stroke="var(--cma-text)"
                                stroke-width="1.7">
                                <circle cx="12" cy="8" r="4"/>
                                <path d="M4 21a8 8 0 0 1 16 0"/>
                            </svg>
                        </div>

                        <textarea
                            class="cma-post-input"
                            id="cmaPostInput"
                            placeholder="What's on your mind?"
                            rows="3"
                            aria-label="Write a post"></textarea>
                    </div>

                    <div class="cma-composer-bottom">

                        <button
                            type="button"
                            class="cma-photo-button"
                            data-cma-action="photo">
                            <svg viewBox="0 0 24 24"
                                width="16" height="16"
                                fill="none" stroke="currentColor"
                                stroke-width="1.8"
                                stroke-linecap="round"
                                stroke-linejoin="round">
                                <rect x="3" y="4" width="18" height="16" rx="2"/>
                                <circle cx="8.5" cy="9" r="1.5"/>
                                <path d="m21 15-5-5L5 20"/>
                            </svg>
                            <span>Add Photo</span>
                        </button>

                        <button
                            type="button"
                            class="cma-post-button"
                            data-cma-action="post">
                            Publish
                        </button>

                    </div>

                    <div
                        id="cmaSelectedPhoto"
                        class="cma-selected-photo"></div>

                </section>
            `;
        },
       async loadComposerAvatar(root) {
    const avatarBox = root?.querySelector("#cmaComposerAvatar");
    const user = Core.getCurrentUser();

    if (!avatarBox || !user) return;

    try {
        const { data, error } = await db
            .from("cma_community_profiles")
            .select("avatar_url")
            .eq("user_id", user.id)
            .maybeSingle();

        if (error) throw error;

        const avatarURL = Core.safeImageURL(data?.avatar_url);

        if (!avatarURL) return;

        const image = document.createElement("img");

        image.src = avatarURL;
        image.alt = "Profile picture";
        image.style.width = "100%";
        image.style.height = "100%";
        image.style.objectFit = "cover";
        image.style.display = "block";

        image.onerror = () => {
            image.remove();
        };

        avatarBox.innerHTML = "";
        avatarBox.appendChild(image);

    } catch (error) {
        console.error("Composer avatar loading error:", error);
    }
},
       

        async renderHome(root) {
            root = root || Core.getRoot?.();
            if (!root) return;

            root.innerHTML = `
                <main class="cma-community">

                    <header class="cma-header">
                        <a href="?" class="cma-back-arrow" aria-label="Back to main page"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a>
                        <a href="?" class="cma-header-title"
            style="color:inherit;text-decoration:none;"
            aria-label="Back to main page">
                            <span>Change Maker</span>
                            <span class="cma-green">Community</span>
                        </a>

                        <div style="display:flex;align-items:center;gap:10px;">
    <button class="cma-icon-button"
        type="button" data-cma-page="messaging"
        aria-label="Messages">
        ${Icons.message}
    </button>

    <button class="cma-icon-button"
        type="button" data-cma-action="search"
        aria-label="Search">
        ${Icons.search}
    </button>
</div>
                    </header>

                    <nav class="cma-navigation">

                        <button class="cma-nav-item active"
                            type="button" data-cma-page="home">
                            <span class="cma-nav-icon">${Icons.home}</span>
                            <span>Home</span>
                        </button>

                        <button class="cma-nav-item"
                            type="button" data-cma-page="profile">
                            <span class="cma-nav-icon">${Icons.profile}</span>
                            <span>Profile</span>
                        </button>

                        <button class="cma-nav-item"
                            type="button" data-cma-page="friends">
                            <span class="cma-nav-icon">${Icons.friends}</span>
                            <span>Friends</span>
                        </button>

                        <button class="cma-nav-item"
                            type="button" data-cma-page="creator">
                            <span class="cma-nav-icon">${Icons.creator}</span>
                            <span>Creator Panel</span>
                        </button>

                        <button class="cma-nav-item"
                            type="button" data-cma-page="notifications">
                            <span class="cma-nav-icon">${Icons.notification}</span>
                            <span>Notification</span>
                        </button>

                    </nav>

                    ${this.renderComposer()}

                    <h2 class="cma-section-title">Community Feed</h2>

                    <section class="cma-feed-list" id="cmaFeedList">
                        <div class="cma-empty-feed">
                            <div class="cma-empty-icon">✦</div>
                            <p>Welcome to Change Maker Community</p>
                            <span>Community posts will appear here.</span>
                        </div>
                    </section>

                </main>

                <div id="cmaPostMenuLayer"></div>
                <div id="cmaCommentsLayer"></div>
            `;

            this.bindEvents(root);
           this.loadComposerAvatar(root);
        },

        bindEvents(root) {
            if (!root || root.dataset.cmaFeedBound === "true") return;

            root.dataset.cmaFeedBound = "true";

            root.addEventListener("click", async event => {
                const profileButton = event.target.closest(
                    "[data-cma-open-profile]"
                );

                if (profileButton) {
                    event.preventDefault();
                    event.stopPropagation();

                    this.openMemberProfile(
                        profileButton.dataset.cmaOpenProfile
                    );
                    return;
                }

                const button = event.target.closest(
                    "[data-cma-action], [data-cma-page], " +
                    "[data-cma-post-menu], [data-cma-like], " +
                    "[data-cma-react-summary], [data-cma-share], " +
                    "[data-cma-comments], [data-cma-remove-photo]"
                );

                if (!button) return;

                if (button.dataset.cmaPage) {
                    window.dispatchEvent(new CustomEvent("cma:navigate", {
                        detail: { page: button.dataset.cmaPage }
                    }));
                    return;
                }

                const action = button.dataset.cmaAction;

                if (action === "search") {
                    window.dispatchEvent(
                        new CustomEvent("cma:open-search")
                    );
                    return;
                }

                if (action === "photo") {
                    if (!Core.requireLogin()) return;

                    document.dispatchEvent(
                        new CustomEvent("cma:select-photo")
                    );
                    return;
                }

                if (action === "post") {
                    if (!Core.requireLogin()) return;

                    const input = root.querySelector("#cmaPostInput");
                    const content = input?.value.trim() || "";

                    const preview = root.querySelector(
                        "#cmaSelectedPhoto"
                    );

                    const photoSelected = !!preview?.querySelector("img");

                    if (!content && !photoSelected) {
                        Core.showNotice(
                            "কিছু লিখো অথবা একটি ছবি নির্বাচন করো।",
                            "error"
                        );
                        return;
                    }

                    document.dispatchEvent(
                        new CustomEvent("cma:submit-post", {
                            detail: { content }
                        })
                    );
                    return;
                }

                if (button.hasAttribute("data-cma-remove-photo")) {
                    document.dispatchEvent(
                        new CustomEvent("cma:remove-photo")
                    );

                    const preview = root.querySelector(
                        "#cmaSelectedPhoto"
                    );

                    if (preview) preview.innerHTML = "";
                    return;
                }

                if (button.dataset.cmaPostMenu) {
                    this.openPostMenu(button.dataset.cmaPostMenu);
                    return;
                }

                if (button.dataset.cmaLike) {
                    // Long-press-er por click ashle sheta ignore koro.
                    if (suppressNextClick) {
                        suppressNextClick = false;
                        return;
                    }

                    // Choto tap = Like toggle (age like thakle sorbe,
                    // onno react thakle like-e bodlabe, na thakle like hobe).
                    await this.toggleReaction(
                        button.dataset.cmaLike,
                        "like"
                    );
                    return;
                }

                if (button.dataset.cmaReactSummary !== undefined) {
                    const postId = button.dataset.cmaReactSummary;

                    this.openWhoReacted("post", postId);
                    return;
                }

                if (button.dataset.cmaShare) {
                    this.sharePost(button.dataset.cmaShare);
                    return;
                }

                if (button.dataset.cmaComments) {
                    this.openComments(button.dataset.cmaComments);
                    return;
                }
            });

            // Long-press: Like dhore rakhle 6 emoji-r picker khulbe.
            // (Post + comment — duitar Like button-ei kaj korbe.)
            root.addEventListener("pointerdown", event => {
                const likeBtn = event.target.closest(
                    "[data-cma-like], [data-cma-clike]"
                );

                if (!likeBtn) return;

                longPressFired = false;

                clearTimeout(longPressTimer);

                longPressTimer = setTimeout(() => {
                    longPressFired = true;
                    suppressNextClick = true;

                    const kind = likeBtn.hasAttribute("data-cma-like")
                        ? "post"
                        : "comment";

                    const targetId = kind === "post"
                        ? likeBtn.dataset.cmaLike
                        : likeBtn.dataset.cmaClike;

                    this.openReactPicker(likeBtn, kind, targetId);
                }, 500);
            });

            const cancelLongPress = () => {
                clearTimeout(longPressTimer);
            };

            root.addEventListener("pointerup", cancelLongPress);
            root.addEventListener("pointercancel", cancelLongPress);
            root.addEventListener("pointerleave", cancelLongPress);

            // Long-press-e phone-er context menu jeno na khole.
            root.addEventListener("contextmenu", event => {
                if (event.target.closest("[data-cma-like], [data-cma-clike]")) {
                    event.preventDefault();
                }
            });
        },

        showSelectedPhoto(file) {
            const preview = document.getElementById(
                "cmaSelectedPhoto"
            );

            if (!preview || !file) return;

            if (!file.type || !file.type.startsWith("image/")) {
                Core.showNotice(
                    "শুধু Image নির্বাচন করা যাবে।",
                    "error"
                );
                return;
            }

            if (preview.dataset.objectUrl) {
                URL.revokeObjectURL(preview.dataset.objectUrl);
            }

            const url = URL.createObjectURL(file);
            preview.dataset.objectUrl = url;

            preview.innerHTML = `
                <img
                    src="${url}"
                    alt="Selected photo preview"
                    style="max-width:100%;max-height:220px;
                    border-radius:12px;margin-top:10px;">

                <button
                    type="button"
                    data-cma-remove-photo
                    style="display:block;margin-top:6px;">
                    Remove photo
                </button>
            `;
        },

        createPostCard(post) {
            const item = post || {};
            const user = Core.getCurrentUser();

            const authorName =
                item.author_name ||
                item.full_name ||
                item.user_name ||
                "Member";

            const postContent =
                item.content ??
                item.caption ??
                "";

            const author = Core.escapeHTML(authorName);
            const caption = Core.escapeHTML(postContent);

            const time = Core.escapeHTML(
                Core.formatRelativeTime(item.created_at)
            );

            const imageURL = Core.safeImageURL(item.image_url);
            const avatarURL = Core.safeImageURL(item.avatar_url);

            const isOwner =
                !!user &&
                !!item.user_id &&
                item.user_id === user.id;

            const postId = Core.escapeHTML(item.id || "");
            const authorId = Core.escapeHTML(item.user_id || "");

            const avatarHTML = avatarURL
                ? `
                    <img
                        class="cma-avatar"
                        src="${avatarURL}"
                        alt="Profile picture">
                `
                : `<div class="cma-avatar"></div>`;

            const cardHTML = `
                <article
                    class="cma-post-card"
                    data-post-id="${postId}">

                    <div class="cma-post-header">

                        <button
                            type="button"
                            data-cma-open-profile="${authorId}"
                            aria-label="Open ${author}'s profile"
                            style="border:0;background:none;
                            padding:0;cursor:pointer;">
                            ${avatarHTML}
                        </button>

                        <div class="cma-post-author">
                            <button
                                type="button"
                                data-cma-open-profile="${authorId}"
                                style="border:0;background:none;padding:0;
                                color:inherit;font:inherit;
                                font-weight:inherit;cursor:pointer;
                                text-align:left;">
                                <strong>${author}</strong>
                            </button>

                            <span>${time}</span>
                        </div>

                        ${
                            isOwner
                                ? `
                                    <button
                                        class="cma-post-menu"
                                        type="button"
                                        aria-label="Post options"
                                        data-cma-post-menu="${postId}">
                                        ⋯
                                    </button>
                                `
                                : ""
                        }

                    </div>

                    ${
                        caption
                            ? `<div class="cma-post-caption">${caption}</div>`
                            : ""
                    }

                    ${
                        imageURL
                            ? `
                                <img
                                    class="cma-post-image"
                                    src="${imageURL}"
                                    alt="Post image"
                                    loading="lazy">
                            `
                            : ""
                    }

                    <div class="cma-react-row" style="display:none">
                        <div class="cma-react-summary" data-cma-react-summary="${postId}"></div>
                        <button type="button" class="cma-rs-comments"
                            data-cma-comment-count="${postId}"
                            data-cma-comments="${postId}"></button>
                    </div>

                    <div class="cma-react-bar">
                        <button type="button" class="cma-like-btn"
                            data-cma-like="${postId}" aria-pressed="false">
                            <span class="cma-like-emoji">👍</span>
                            <span class="cma-like-label">Like</span>
                        </button>
                        <button type="button" class="cma-action-btn"
                            data-cma-comments="${postId}">
                            <span class="cma-action-emoji">💬</span>
                            <span>Comment</span>
                        </button>
                        <button type="button" class="cma-action-btn"
                            data-cma-share="${postId}">
                            <span class="cma-action-emoji">↗</span>
                            <span>Share</span>
                        </button>
                    </div>

                    <div
                        class="cma-comment-preview"
                        data-cma-random-comment="${postId}">
                        Comments will appear here.
                    </div>

                    <button
                        class="cma-comment-input"
                        type="button"
                        data-cma-comments="${postId}"
                        aria-label="Write a comment">
                        <span class="cma-comment-placeholder">
                            Write a comment...
                        </span>
                        <span class="cma-comment-send-icon"
                            aria-hidden="true">➤</span>
                    </button>

                </article>
            `;

            if (item.id) {
                this.loadPostReactions(item.id);
            }

            return cardHTML;
        },

        async toggleReaction(postId, reactionType) {
            if (!Core.requireLogin() || !postId) return;

            const user = Core.getCurrentUser();
            if (!user) return;

            const allowed = REACTION_TYPES.map(r => r.type);
            if (!allowed.includes(reactionType)) return;

            try {
                const { data: existing, error: readError } = await db
                    .from("cma_community_reactions")
                    .select("id,reaction_type")
                    .eq("post_id", postId)
                    .eq("user_id", user.id)
                    .maybeSingle();

                if (readError) throw readError;

                if (existing && existing.reaction_type === reactionType) {
                    const { error } = await db
                        .from("cma_community_reactions")
                        .delete()
                        .eq("id", existing.id)
                        .eq("user_id", user.id);

                    if (error) throw error;

                } else if (existing) {
                    const { error } = await db
                        .from("cma_community_reactions")
                        .update({ reaction_type: reactionType })
                        .eq("id", existing.id)
                        .eq("user_id", user.id);

                    if (error) throw error;

                } else {
                    const { error } = await db
                        .from("cma_community_reactions")
                        .insert({
                            post_id: postId,
                            user_id: user.id,
                            reaction_type: reactionType
                        });

                    if (error) throw error;
                }

                // Summary + Like button notun kore load koro.
                await this.loadPostReactions(postId);

            } catch (error) {
                console.error("Reaction error:", error);
                Core.showNotice(
                    "Reaction দেওয়া যায়নি। আবার চেষ্টা করো।",
                    "error"
                );
            }
        },

        async toggleCommentReaction(commentId, reactionType) {
            if (!Core.requireLogin() || !commentId) return;

            const user = Core.getCurrentUser();
            if (!user) return;

            const allowed = REACTION_TYPES.map(r => r.type);
            if (!allowed.includes(reactionType)) return;

            try {
                const { data: existing, error: readError } = await db
                    .from("cma_community_comment_reactions")
                    .select("id,reaction_type")
                    .eq("comment_id", commentId)
                    .eq("user_id", user.id)
                    .maybeSingle();

                if (readError) throw readError;

                if (existing && existing.reaction_type === reactionType) {
                    const { error } = await db
                        .from("cma_community_comment_reactions")
                        .delete()
                        .eq("id", existing.id)
                        .eq("user_id", user.id);

                    if (error) throw error;

                } else if (existing) {
                    const { error } = await db
                        .from("cma_community_comment_reactions")
                        .update({ reaction_type: reactionType })
                        .eq("id", existing.id)
                        .eq("user_id", user.id);

                    if (error) throw error;

                } else {
                    const { error } = await db
                        .from("cma_community_comment_reactions")
                        .insert({
                            comment_id: commentId,
                            user_id: user.id,
                            reaction_type: reactionType
                        });

                    if (error) throw error;
                }

                await this.loadCommentReactions(commentId);

            } catch (error) {
                console.error("Comment reaction error:", error);
                Core.showNotice(
                    "Reaction দেওয়া যায়নি। আবার চেষ্টা করো।",
                    "error"
                );
            }
        },

        // Ekta post-er shob reaction load kore Like button + summary boshao.
        async loadPostReactions(postId) {
            if (!postId) return;

            try {
                const { data, error } = await db
                    .from("cma_community_reactions")
                    .select("reaction_type,user_id")
                    .eq("post_id", postId);

                if (error) throw error;

                this.updatePostReactionUI(postId, data || []);

            } catch (error) {
                console.error("Post reactions loading error:", error);
            }
        },

        updatePostReactionUI(postId, rows) {
            const myId = Core.getCurrentUser()?.id || null;
            const mine = myId
                ? rows.find(r => r.user_id === myId)
                : null;

            this.myPostReactions = this.myPostReactions || {};
            this.myPostReactions[postId] = mine?.reaction_type || null;

            const counts = {};
            rows.forEach(r => {
                counts[r.reaction_type] = (counts[r.reaction_type] || 0) + 1;
            });

            const total = rows.length;

            // Top 3 emoji (beshi count age, soman hole fixed order).
            const top = Object.entries(counts)
                .sort((a, b) => {
                    if (b[1] !== a[1]) return b[1] - a[1];
                    return REACTION_TYPES.findIndex(r => r.type === a[0]) -
                        REACTION_TYPES.findIndex(r => r.type === b[0]);
                })
                .slice(0, 3)
                .map(([type]) => REACTION_EMOJI[type] || "👍");

            document.querySelectorAll("[data-post-id]").forEach(card => {
                if (card.dataset.postId !== postId) return;

                const likeBtn = card.querySelector("[data-cma-like]");
                if (likeBtn) {
                    const myType = mine?.reaction_type || null;
                    const emojiEl = likeBtn.querySelector(".cma-like-emoji");
                    const labelEl = likeBtn.querySelector(".cma-like-label");

                    if (emojiEl) emojiEl.textContent = myType ? REACTION_EMOJI[myType] : "👍";
                    if (labelEl) {
                        labelEl.textContent = myType
                            ? (REACTION_TYPES.find(r => r.type === myType)?.label || "Like")
                            : "Like";
                    }

                    likeBtn.setAttribute("aria-pressed", myType ? "true" : "false");
                    likeBtn.classList.toggle("cma-liked", !!myType);
                }

                const summary = card.querySelector("[data-cma-react-summary]");
                if (summary) {
                    summary.innerHTML = total
                        ? `
                            <span class="cma-rs-emojis">${top.map(e => `<span>${e}</span>`).join("")}</span>
                            <span class="cma-rs-count">${total}</span>
                        `
                        : "";
                    summary.style.display = total ? "" : "none";
                }
            });

            this.syncReactRow(postId);
        },

        // Reaction row (emoji + comment count) — duitar ektao na
        // thakle row-ta lukao, ekta thaklei dekhao.
        syncReactRow(postId) {
            const card = document.querySelector(
                `[data-post-id="${CSS.escape(postId)}"]`
            );
            if (!card) return;
            const row = card.querySelector(".cma-react-row");
            if (!row) return;
            const summary = card.querySelector("[data-cma-react-summary]");
            const countEl = card.querySelector("[data-cma-comment-count]");
            const hasReact = summary && summary.innerHTML.trim();
            const hasCount = countEl && countEl.textContent.trim();
            row.style.display = (hasReact || hasCount) ? "" : "none";
        },

        // Post share: phone-er native share sheet, na thakle
        // link copy kore dao.
        async sharePost(postId) {
            if (!postId) return;
            const url = window.location.origin +
                window.location.pathname + "?page=community";
            const text = "Change Maker Academy Community post";
            if (navigator.share) {
                try {
                    await navigator.share({
                        title: "Change Maker Academy",
                        text,
                        url
                    });
                    return;
                } catch (e) {
                    if (e && e.name === "AbortError") return;
                }
            }
            try {
                await navigator.clipboard.writeText(url);
                Core.showNotice("Post link copy hoyeche.", "success");
            } catch (e) {
                Core.showNotice("Share kora jayni.", "error");
            }
        },

        // Ekta comment-er shob reaction load kore Like button + badge boshao.
        async loadCommentReactions(commentId) {
            if (!commentId) return;

            try {
                const { data, error } = await db
                    .from("cma_community_comment_reactions")
                    .select("reaction_type,user_id")
                    .eq("comment_id", commentId);

                if (error) throw error;

                this.updateCommentReactionUI(commentId, data || []);

            } catch (error) {
                console.error("Comment reactions loading error:", error);
            }
        },

        updateCommentReactionUI(commentId, rows) {
            const myId = Core.getCurrentUser()?.id || null;
            const mine = myId
                ? rows.find(r => r.user_id === myId)
                : null;

            this.myCommentReactions = this.myCommentReactions || {};
            this.myCommentReactions[commentId] = mine?.reaction_type || null;

            const counts = {};
            rows.forEach(r => {
                counts[r.reaction_type] = (counts[r.reaction_type] || 0) + 1;
            });

            const total = rows.length;

            const top = Object.entries(counts)
                .sort((a, b) => {
                    if (b[1] !== a[1]) return b[1] - a[1];
                    return REACTION_TYPES.findIndex(r => r.type === a[0]) -
                        REACTION_TYPES.findIndex(r => r.type === b[0]);
                })
                .slice(0, 3)
                .map(([type]) => REACTION_EMOJI[type] || "👍");

            const wrap = document.querySelector(
                `[data-comment-id="${CSS.escape(commentId)}"]`
            );
            if (!wrap) return;

            const likeBtn = wrap.querySelector("[data-cma-clike]");
            if (likeBtn) {
                const myType = mine?.reaction_type || null;
                const emojiEl = likeBtn.querySelector(".cma-clike-emoji");
                const labelEl = likeBtn.querySelector(".cma-clike-label");

                if (emojiEl) emojiEl.textContent = myType ? REACTION_EMOJI[myType] : "👍";
                if (labelEl) {
                    labelEl.textContent = myType
                        ? (REACTION_TYPES.find(r => r.type === myType)?.label || "Like")
                        : "Like";
                }

                likeBtn.setAttribute("aria-pressed", myType ? "true" : "false");
                likeBtn.classList.toggle("cma-liked", !!myType);
            }

            const badge = wrap.querySelector("[data-cma-creact-summary]");
            if (badge) {
                badge.innerHTML = total
                    ? `
                        <span class="cma-rs-emojis">${top.map(e => `<span>${e}</span>`).join("")}</span>
                        <span class="cma-rs-count">${total}</span>
                    `
                    : "";
                badge.style.display = total ? "" : "none";
            }
        },

        // Long-press picker: 6 emoji-r popup, Like button-er upore boshe.
        openReactPicker(anchorBtn, kind, targetId) {
            this.closeReactPicker();

            if (!anchorBtn || !targetId) return;

            const myType = kind === "post"
                ? (this.myPostReactions || {})[targetId]
                : (this.myCommentReactions || {})[targetId];

            const pop = document.createElement("div");
            pop.id = "cmaReactPicker";
            pop.className = "cma-react-picker";
            pop.innerHTML = REACTION_TYPES.map(r => `
                <button type="button"
                    class="${r.type === myType ? "sel" : ""}"
                    data-cma-pick-react="${r.type}"
                    data-cma-pick-kind="${kind}"
                    data-cma-pick-id="${Core.escapeHTML(targetId)}"
                    aria-label="${r.label}">${r.emoji}</button>
            `).join("");

            document.body.appendChild(pop);

            // Picker-er emoji-te chaple sei react-ta boshao.
            pop.addEventListener("click", async event => {
                const pickBtn = event.target.closest(
                    "[data-cma-pick-react]"
                );

                if (!pickBtn) return;

                const kind = pickBtn.dataset.cmaPickKind;
                const targetId = pickBtn.dataset.cmaPickId;
                const type = pickBtn.dataset.cmaPickReact;

                this.closeReactPicker();

                if (kind === "post") {
                    await this.toggleReaction(targetId, type);
                } else {
                    await this.toggleCommentReaction(targetId, type);
                }
            });

            const rect = anchorBtn.getBoundingClientRect();
            const w = pop.offsetWidth;
            const h = pop.offsetHeight;

            let top = rect.top - h - 10;
            if (top < 8) top = rect.bottom + 10;

            let left = rect.left + rect.width / 2 - w / 2;
            left = Math.max(8, Math.min(left, window.innerWidth - w - 8));

            pop.style.top = top + "px";
            pop.style.left = left + "px";

            // Bahire chaple picker bondho.
            setTimeout(() => {
                document.addEventListener("click", this._closePickerOnOutside, true);
            }, 0);
        },

        _closePickerOnOutside(event) {
            // Long-press-er click-ta picker bondho korbe na.
            if (suppressNextClick) return;

            const pop = document.getElementById("cmaReactPicker");
            if (pop && !pop.contains(event.target)) {
                Feed.closeReactPicker();
            }
        },

        closeReactPicker() {
            const pop = document.getElementById("cmaReactPicker");
            if (pop) pop.remove();

            document.removeEventListener("click", this._closePickerOnOutside, true);
        },

        // Ke ke react dise — modal-e nam + emoji-r list.
        async openWhoReacted(kind, targetId) {
            if (!targetId) return;

            this.closeWhoReacted();

            const table = kind === "post"
                ? "cma_community_reactions"
                : "cma_community_comment_reactions";

            const idCol = kind === "post" ? "post_id" : "comment_id";

            const modal = document.createElement("div");
            modal.id = "cmaWhoReacted";
            modal.className = "cma-who-reacted";
            modal.innerHTML = `
                <div class="cma-who-backdrop" data-cma-close-who></div>
                <div class="cma-who-card">
                    <div class="cma-who-head">
                        <strong>Reactions</strong>
                        <button type="button" data-cma-close-who aria-label="Close">×</button>
                    </div>
                    <div class="cma-who-list">Loading...</div>
                </div>
            `;

            document.body.appendChild(modal);

            modal.addEventListener("click", event => {
                if (event.target.closest("[data-cma-close-who]")) {
                    this.closeWhoReacted();
                }
            });

            try {
                const { data, error } = await db
                    .from(table)
                    .select("reaction_type,user_id")
                    .eq(idCol, targetId)
                    .order("created_at", { ascending: true });

                if (error) throw error;

                const list = modal.querySelector(".cma-who-list");

                if (!data?.length) {
                    list.innerHTML = `<p class="cma-who-empty">No reactions yet.</p>`;
                    return;
                }

                const userIds = [...new Set(data.map(r => r.user_id).filter(Boolean))];

                let profiles = {};
                if (userIds.length) {
                    const { data: rows } = await db
                        .from("cma_community_profiles")
                        .select("user_id,full_name,avatar_url")
                        .in("user_id", userIds);

                    (rows || []).forEach(p => { profiles[p.user_id] = p; });
                }

                list.innerHTML = data.map(r => {
                    const p = profiles[r.user_id] || {};
                    const name = Core.escapeHTML(p.full_name || "Community Member");
                    const avatar = Core.safeImageURL(p.avatar_url);
                    const emoji = REACTION_EMOJI[r.reaction_type] || "👍";

                    return `
                        <div class="cma-who-row">
                            ${avatar
                                ? `<img src="${avatar}" alt="" class="cma-who-avatar">`
                                : `<div class="cma-who-avatar cma-who-avatar--empty"></div>`}
                            <span class="cma-who-name">${name}</span>
                            <span class="cma-who-emoji">${emoji}</span>
                        </div>
                    `;
                }).join("");

            } catch (error) {
                console.error("Who reacted error:", error);
                const list = modal.querySelector(".cma-who-list");
                if (list) list.innerHTML = `<p class="cma-who-empty">Load করা যায়নি।</p>`;
            }
        },

        closeWhoReacted() {
            const modal = document.getElementById("cmaWhoReacted");
            if (modal) modal.remove();
        },

        async loadRandomComment(postId) {
            if (!postId) return;

            try {
                const { data, error } = await db
                    .from("cma_community_comments")
                    .select("id,content,created_at,user_id")
                    .eq("post_id", postId)
                    .is("parent_id", null)
                    .order("created_at", { ascending: false })
                    .limit(2);

                if (error) throw error;

                // Reaction row-er dan dike comment count.
                const { count: commentCount } = await db
                    .from("cma_community_comments")
                    .select("id", { count: "exact", head: true })
                    .eq("post_id", postId)
                    .is("parent_id", null);

                const countEl = document.querySelector(
                    `[data-cma-comment-count="${CSS.escape(postId)}"]`
                );
                if (countEl) {
                    countEl.textContent = commentCount
                        ? `${commentCount} comment${commentCount > 1 ? "s" : ""}`
                        : "";
                }
                this.syncReactRow(postId);

                const preview = document.querySelector(
                    `[data-cma-random-comment="${CSS.escape(postId)}"]`
                );

                if (!preview) return;

                if (!data || !data.length) {
                    preview.textContent = "Be the first to comment.";
                    return;
                }

                const userIds = [
                    ...new Set(
                        data.map(item => item.user_id).filter(Boolean)
                    )
                ];

                let profiles = {};

                if (userIds.length) {
                    const { data: profileRows, error: profileError } =
                        await db
                            .from("cma_community_profiles")
                            .select("user_id,full_name,avatar_url")
                            .in("user_id", userIds);

                    if (!profileError) {
                        (profileRows || []).forEach(profile => {
                            profiles[profile.user_id] = profile;
                        });
                    }
                }

                preview.innerHTML = data.reverse().map(comment => {
                    const name = Core.escapeHTML(
                        profiles[comment.user_id]?.full_name || "Member"
                    );

                    const content = Core.escapeHTML(
                        comment.content || ""
                    );

                    const avatarURL = Core.safeImageURL(
                        profiles[comment.user_id]?.avatar_url
                    );
                    const avatarHTML = avatarURL
                        ? `<img class="cma-cp-avatar" src="${avatarURL}" alt="">`
                        : `<span class="cma-cp-avatar cma-cp-avatar--empty"></span>`;

                    return `
                        <div class="cma-comment-preview-item">
                            ${avatarHTML}
                            <div class="cma-cp-bubble">
                                <strong>${name}</strong>
                                <span>${content}</span>
                            </div>
                        </div>
                    `;
                }).join("");

            } catch (error) {
                console.error("Comment preview error:", error);
            }
        },

        openPostMenu(postId) {
            const user = Core.getCurrentUser();
            if (!user || !postId) return;

            const card = document.querySelector(
                `[data-post-id="${CSS.escape(postId)}"]`
            );

            if (!card) return;

            let menuLayer = document.getElementById("cmaPostMenuLayer");

            if (!menuLayer) {
                menuLayer = document.createElement("div");
                menuLayer.id = "cmaPostMenuLayer";
                document.body.appendChild(menuLayer);
            }

            menuLayer.innerHTML = `
                <div class="cma-post-menu-backdrop"
                    data-cma-close-menu
                    style="position:fixed;inset:0;z-index:9998;">
                </div>

                <div class="cma-post-menu-panel"
                    style="position:fixed;z-index:9999;
                    right:16px;top:120px;background:var(--cma-card);
                    padding:12px;border-radius:14px;
                    min-width:170px;box-shadow:0 8px 30px #0006;">

                    <button type="button"
                        data-cma-edit="${Core.escapeHTML(postId)}"
                        style="display:block;width:100%;padding:12px;
                        text-align:left;background:transparent;
                        color:white;border:0;">
                        ✏️ Edit Post
                    </button>

                    <button type="button"
                        data-cma-delete="${Core.escapeHTML(postId)}"
                        style="display:block;width:100%;padding:12px;
                        text-align:left;background:transparent;
                        color:var(--cma-danger);border:0;">
                        🗑 Delete Post
                    </button>
                </div>
            `;

            menuLayer.onclick = async event => {
                if (event.target.closest("[data-cma-close-menu]")) {
                    menuLayer.innerHTML = "";
                    return;
                }

                const edit = event.target.closest("[data-cma-edit]");
                const remove = event.target.closest("[data-cma-delete]");

                if (edit) {
                    menuLayer.innerHTML = "";

                    const caption = card.querySelector(
                        ".cma-post-caption"
                    );

                    const newText = window.prompt(
                        "Edit your post:",
                        caption?.textContent || ""
                    );

                    if (newText === null) return;

                    const Main = window.CMACommunityMain;

                    if (Main && typeof Main.updatePost === "function") {
                        await Main.updatePost(postId, newText);
                        return;
                    }

                    // Main-e updatePost na thakle sorasori update
                    try {
                        const { data, error } = await db
                            .from("cma_community_posts")
                            .update({ content: newText.trim() })
                            .eq("id", postId)
                            .eq("user_id", user.id)
                            .select("id");

                        if (error) throw error;
                        if (!data?.length) throw new Error("No permission");

                        if (caption) caption.textContent = newText.trim();
                        Core.showNotice("Post updated.");
                    } catch (error) {
                        console.error("Post edit error:", error);
                        Core.showNotice(
                            "Post edit kora jayni.",
                            "error"
                        );
                    }
                    return;
                }

                if (remove) {
                    menuLayer.innerHTML = "";

                    if (!window.confirm(
                        "তুমি কি নিজের এই Post Delete করতে চাও?"
                    )) {
                        return;
                    }

                    document.dispatchEvent(
                        new CustomEvent("cma:delete-post", {
                            detail: { postId }
                        })
                    );
                }
            };
        },

        async openComments(postId) {
            if (!postId) return;

            this.activePostId = postId;
            this.activeReplyId = null;
            this.activeReplyName = "";

            const layer = document.getElementById("cmaCommentsLayer");
            if (!layer) return;

            layer.innerHTML = `
                <div data-cma-close-comments
                    style="position:fixed;inset:0;
                    background:#0008;z-index:9998;">
                </div>

                <section id="cmaCommentsSheet"
                    style="position:fixed;bottom:0;left:0;right:0;
                    height:75vh;max-height:650px;z-index:9999;
                    background:var(--cma-bg);color:white;
                    border-radius:20px 20px 0 0;padding:16px;
                    display:flex;flex-direction:column;
                    box-shadow:0 -8px 30px #0005;">

                    <div style="width:42px;height:4px;
                        background:var(--cma-mint);border-radius:10px;
                        margin:0 auto 14px;">
                    </div>

                    <div style="display:flex;align-items:center;
                        justify-content:space-between;
                        border-bottom:1px solid var(--cma-border);
                        padding-bottom:12px;">

                        <strong>Comments</strong>

                        <button type="button"
                            data-cma-close-comments
                            style="background:none;border:0;
                            color:white;font-size:24px;">
                            ×
                        </button>
                    </div>

                    <div id="cmaCommentsList"
                        style="flex:1;overflow-y:auto;padding:12px 0;">
                        Loading comments...
                    </div>

                    <div id="cmaReplyStatus"
                        style="font-size:12px;color:var(--cma-mint);padding:4px 2px;">
                    </div>

                    <div class="cma-comment-compose">
                        <textarea
                            id="cmaCommentInput"
                            rows="1"
                            placeholder="Write a comment..."
                            aria-label="Write a comment"></textarea>

                        <button type="button"
                            data-cma-send-comment="${Core.escapeHTML(postId)}">
                            Send
                        </button>
                    </div>
                </section>
            `;

            const input = layer.querySelector("#cmaCommentInput");
            if (input) this.autoResizeTextarea(input);

            if (!this.boundCommentLayers.has(layer)) {
                this.boundCommentLayers.add(layer);

                layer.addEventListener("input", event => {
                    if (event.target.id === "cmaCommentInput") {
                        this.autoResizeTextarea(event.target);
                    }
                });

                layer.addEventListener("click", async event => {
                    const profileButton = event.target.closest(
                        "[data-cma-open-profile]"
                    );

                    if (profileButton) {
                        this.openMemberProfile(
                            profileButton.dataset.cmaOpenProfile
                        );
                        return;
                    }

                    const close = event.target.closest(
                        "[data-cma-close-comments]"
                    );

                    if (close) {
                        layer.innerHTML = "";
                        this.activePostId = null;
                        this.activeReplyId = null;
                        this.activeReplyName = "";
                        return;
                    }

                    const reply = event.target.closest("[data-cma-reply]");

                    if (reply) {
                        this.activeReplyId = reply.dataset.cmaReply;
                        this.activeReplyName =
                            reply.dataset.replyName || "Member";

                        const input = layer.querySelector(
                            "#cmaCommentInput"
                        );

                        if (input) {
                            input.placeholder =
                                "Replying to " +
                                this.activeReplyName + "...";
                            input.focus();
                        }

                        const status = layer.querySelector(
                            "#cmaReplyStatus"
                        );

                        if (status) {
                            status.innerHTML = `
                                Replying to
                                <strong>${Core.escapeHTML(this.activeReplyName)}</strong>

                                <button type="button"
                                    data-cma-cancel-reply
                                    style="border:0;background:none;
                                    color:var(--cma-mint);margin-left:8px;">
                                    Cancel
                                </button>
                            `;
                        }

                        return;
                    }

                    const cancel = event.target.closest(
                        "[data-cma-cancel-reply]"
                    );

                    if (cancel) {
                        this.activeReplyId = null;
                        this.activeReplyName = "";

                        const input = layer.querySelector(
                            "#cmaCommentInput"
                        );

                        if (input) {
                            input.placeholder = "Write a comment...";
                        }

                        const status = layer.querySelector(
                            "#cmaReplyStatus"
                        );

                        if (status) status.innerHTML = "";

                        return;
                    }

                    const editBtn = event.target.closest(
                        "[data-cma-comment-edit]"
                    );

                    if (editBtn) {
                        this.startEditComment(
                            editBtn.dataset.cmaCommentEdit
                        );
                        return;
                    }

                    const saveBtn = event.target.closest(
                        "[data-cma-comment-save]"
                    );

                    if (saveBtn) {
                        await this.saveEditComment(
                            saveBtn.dataset.cmaCommentSave
                        );
                        return;
                    }

                    if (event.target.closest("[data-cma-comment-cancel]")) {
                        await this.loadComments(this.activePostId);
                        return;
                    }

                    const delBtn = event.target.closest(
                        "[data-cma-comment-delete]"
                    );

                    if (delBtn) {
                        await this.deleteComment(
                            delBtn.dataset.cmaCommentDelete
                        );
                        return;
                    }

                    const clikeBtn = event.target.closest(
                        "[data-cma-clike]"
                    );

                    if (clikeBtn) {
                        // Long-press-er por click ashle sheta ignore koro.
                        if (suppressNextClick) {
                            suppressNextClick = false;
                            return;
                        }

                        // Choto tap = Like toggle.
                        await this.toggleCommentReaction(
                            clikeBtn.dataset.cmaClike,
                            "like"
                        );
                        return;
                    }

                    const creactSummary = event.target.closest(
                        "[data-cma-creact-summary]"
                    );

                    if (creactSummary) {
                        this.openWhoReacted(
                            "comment",
                            creactSummary.dataset.cmaCreactSummary
                        );
                        return;
                    }

                    const send = event.target.closest(
                        "[data-cma-send-comment]"
                    );

                    if (send) {
                        await this.sendComment(
                            send.dataset.cmaSendComment
                        );
                    }
                });

                layer.addEventListener("keydown", async event => {
                    if (
                        event.key === "Enter" &&
                        !event.shiftKey &&
                        event.target.id === "cmaCommentInput"
                    ) {
                        event.preventDefault();

                        const sendButton = layer.querySelector(
                            "[data-cma-send-comment]"
                        );

                        if (sendButton) {
                            await this.sendComment(
                                sendButton.dataset.cmaSendComment
                            );
                        }
                    }
                });
            }

            await this.loadComments(postId);
        },
                       
        autoResizeTextarea(textarea) {
            if (!textarea) return;

            textarea.style.height = "auto";

            const maxHeight = 120;
            const nextHeight = Math.min(
                textarea.scrollHeight,
                maxHeight
            );

            textarea.style.height = nextHeight + "px";
            textarea.style.overflowY =
                textarea.scrollHeight > maxHeight ? "auto" : "hidden";
        },

        formatCommentTime(value) {
            if (!value) return "";

            const date = new Date(value);

            if (Number.isNaN(date.getTime())) return "";

            return date.toLocaleString("en-BD", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit"
            });
        },

        async loadComments(postId) {
            const list = document.getElementById("cmaCommentsList");

            if (!list || !db) return;

            list.textContent = "Loading comments...";

            try {
                const { data, error } = await db
                    .from("cma_community_comments")
                    .select("*")
                    .eq("post_id", postId)
                    .order("created_at", { ascending: true });

                if (error) throw error;

                if (!data?.length) {
                    list.innerHTML = `
                        <p style="text-align:center;color:var(--cma-muted);
                            padding:30px 0;">
                            No comments yet. Be the first to comment!
                        </p>
                    `;
                    return;
                }

                const userIds = [
                    ...new Set(
                        data.map(item => item.user_id).filter(Boolean)
                    )
                ];

                let profiles = {};

                if (userIds.length) {
                    const { data: profileRows, error: profileError } =
                        await db
                            .from("cma_community_profiles")
                            .select("user_id,full_name,avatar_url")
                            .in("user_id", userIds);

                    if (profileError) {
                        console.error(
                            "Comment profiles error:",
                            profileError
                        );
                    } else {
                        (profileRows || []).forEach(profile => {
                            profiles[profile.user_id] = profile;
                        });
                    }
                }

                const nodes = new Map();

                data.forEach(item => {
                    const profile = profiles[item.user_id] || {};

                    nodes.set(item.id, {
                        ...item,
                        author_name:
                            profile.full_name || "Community Member",
                        avatar_url: profile.avatar_url || "",
                        children: []
                    });
                });

                const rootComments = [];

                nodes.forEach(node => {
                    if (
                        node.parent_id &&
                        nodes.has(node.parent_id)
                    ) {
                        nodes.get(node.parent_id).children.push(node);
                    } else {
                        rootComments.push(node);
                    }
                });

                this.commentNodes = nodes;

                // Shob comment-er reaction ek query-te ano.
                let commentReactions = {};
                const allCommentIds = [...nodes.keys()];

                if (allCommentIds.length) {
                    try {
                        const { data: reactRows, error: reactError } =
                            await db
                                .from("cma_community_comment_reactions")
                                .select("comment_id,reaction_type,user_id")
                                .in("comment_id", allCommentIds);

                        if (reactError) {
                            console.error(
                                "Comment reactions error:",
                                reactError
                            );
                        } else {
                            (reactRows || []).forEach(row => {
                                (commentReactions[row.comment_id] =
                                    commentReactions[row.comment_id] || [])
                                    .push(row);
                            });
                        }
                    } catch (reactError) {
                        console.error(
                            "Comment reactions error:",
                            reactError
                        );
                    }
                }

                this.commentReactions = commentReactions;
                const myUserId = Core.getCurrentUser()?.id || null;

                // Comment-er badge HTML (top emoji + count).
                const reactionBadgeHTML = (commentId) => {
                    const rows = commentReactions[commentId] || [];
                    if (!rows.length) return "";

                    const counts = {};
                    rows.forEach(r => {
                        counts[r.reaction_type] =
                            (counts[r.reaction_type] || 0) + 1;
                    });

                    const top = Object.entries(counts)
                        .sort((a, b) => {
                            if (b[1] !== a[1]) return b[1] - a[1];
                            return REACTION_TYPES.findIndex(x => x.type === a[0]) -
                                REACTION_TYPES.findIndex(x => x.type === b[0]);
                        })
                        .slice(0, 3)
                        .map(([type]) => REACTION_EMOJI[type] || "👍");

                    return `<span class="cma-rs-emojis">${top.map(e => `<span>${e}</span>`).join("")}</span><span class="cma-rs-count">${rows.length}</span>`;
                };

                const myCommentReaction = (commentId) => {
                    const rows = commentReactions[commentId] || [];
                    const mine = myUserId
                        ? rows.find(r => r.user_id === myUserId)
                        : null;
                    return mine?.reaction_type || null;
                };

                const renderComment = (comment, level = 0) => {
                    const author = Core.escapeHTML(
                        comment.author_name
                    );

                    const content = Core.escapeHTML(
                        comment.content || ""
                    );

                    const avatar = Core.safeImageURL(
                        comment.avatar_url
                    );

                    const createdTime = this.formatCommentTime(
                        comment.created_at
                    );

                    const authorId = Core.escapeHTML(
                        comment.user_id || ""
                    );

                    const updatedTime =
                        comment.updated_at &&
                        new Date(comment.updated_at).getTime() >
                            new Date(comment.created_at).getTime() + 1000
                            ? this.formatCommentTime(comment.updated_at)
                            : "";

                    const avatarHTML = avatar
                        ? `
                            <img src="${avatar}" alt="Profile picture"
                                style="width:28px;height:28px;
                                border-radius:50%;object-fit:cover;
                                display:block;">
                        `
                        : `
                            <div style="width:28px;height:28px;
                                border-radius:50%;background:var(--cma-border);">
                            </div>
                        `;

                    const repliesHTML = comment.children
                        .map(reply => renderComment(reply, level + 1))
                        .join("");

                    const isMine =
                        !!myUserId && comment.user_id === myUserId;

                    const miniBtn =
                        "border:0;background:none;font-size:11px;" +
                        "line-height:1.4;padding:0;cursor:pointer;";

                    return `
                        <div data-comment-id="${Core.escapeHTML(comment.id)}"
                            style="
                            margin-bottom:8px;
                            margin-left:${Math.min(level * 18, 54)}px;
                            min-width:0;
                        ">

                            <div style="
                                display:flex;
                                gap:7px;
                                align-items:flex-start;
                                min-width:0;
                            ">

                                <button type="button"
                                    data-cma-open-profile="${authorId}"
                                    aria-label="Open ${author}'s profile"
                                    style="
                                        border:0;
                                        background:none;
                                        padding:0;
                                        cursor:pointer;
                                        flex-shrink:0;
                                    ">
                                    ${avatarHTML}
                                </button>

                                <div style="
                                    flex:1;
                                    min-width:0;
                                ">

                                    <div style="
                                        display:inline-block;
                                        width:fit-content;
                                        max-width:100%;
                                        box-sizing:border-box;
                                        background:var(--cma-card);
                                        border-radius:12px;
                                        padding:7px 10px;
                                        vertical-align:top;
                                        position:relative;
                                    ">

                                        <button type="button"
                                            data-cma-open-profile="${authorId}"
                                            style="
                                                border:0;
                                                background:none;
                                                padding:0;
                                                color:inherit;
                                                font-size:12px;
                                                line-height:1.3;
                                                font-weight:700;
                                                cursor:pointer;
                                                text-align:left;
                                                overflow-wrap:anywhere;
                                            ">
                                            ${author}
                                        </button>

                                        <div data-cma-comment-content style="
                                            font-size:13px;
                                            line-height:1.4;
                                            margin-top:3px;
                                            white-space:pre-wrap;
                                            overflow-wrap:anywhere;
                                            word-break:break-word;
                                        ">${content}</div>

                                        <button type="button"
                                            class="cma-creact-badge"
                                            data-cma-creact-summary="${Core.escapeHTML(comment.id)}"
                                            style="display:${(commentReactions[comment.id] || []).length ? "" : "none"};">
                                            ${reactionBadgeHTML(comment.id)}
                                        </button>
                                    </div>

                                    <div style="
                                        display:flex;
                                        flex-wrap:wrap;
                                        gap:8px;
                                        align-items:center;
                                        padding:3px 3px 0;
                                        font-size:10px;
                                        line-height:1.4;
                                        color:var(--cma-muted);
                                    ">

                                        <span>${Core.escapeHTML(createdTime)}</span>

                                        ${
                                            updatedTime
                                                ? `<span>Edited: ${Core.escapeHTML(updatedTime)}</span>`
                                                : ""
                                        }

                                        <button type="button"
                                            data-cma-reply="${Core.escapeHTML(comment.id)}"
                                            data-reply-name="${Core.escapeHTML(comment.author_name)}"
                                            style="
                                                border:0;
                                                background:none;
                                                color:var(--cma-mint);
                                                font-size:11px;
                                                line-height:1.4;
                                                padding:0;
                                                cursor:pointer;
                                            ">
                                            Reply
                                        </button>

                                        <button type="button"
                                            class="cma-clike-btn${myCommentReaction(comment.id) ? " cma-liked" : ""}"
                                            data-cma-clike="${Core.escapeHTML(comment.id)}"
                                            aria-pressed="${myCommentReaction(comment.id) ? "true" : "false"}"
                                            style="${miniBtn}display:inline-flex;align-items:center;gap:3px;color:var(--cma-muted);">
                                            <span class="cma-clike-emoji">${myCommentReaction(comment.id) ? REACTION_EMOJI[myCommentReaction(comment.id)] : "👍"}</span>
                                            <span class="cma-clike-label">${myCommentReaction(comment.id) ? (REACTION_TYPES.find(r => r.type === myCommentReaction(comment.id))?.label || "Like") : "Like"}</span>
                                        </button>

                                        ${
                                            isMine
                                                ? `
                                                    <button type="button"
                                                        data-cma-comment-edit="${Core.escapeHTML(comment.id)}"
                                                        style="${miniBtn}color:var(--cma-muted);">
                                                        Edit
                                                    </button>
                                                    <button type="button"
                                                        data-cma-comment-delete="${Core.escapeHTML(comment.id)}"
                                                        style="${miniBtn}color:var(--cma-danger);">
                                                        Delete
                                                    </button>
                                                `
                                                : ""
                                        }
                                    </div>
                                </div>
                            </div>

                            ${repliesHTML}
                        </div>
                    `;
                };

                list.innerHTML = rootComments
                    .map(comment => renderComment(comment))
                    .join("");

            } catch (error) {
                console.error("Comments loading error:", error);

                list.innerHTML = `
                    <p style="text-align:center;color:var(--cma-danger);padding:20px;">
                        Comments load করা যায়নি। আবার চেষ্টা করো।
                    </p>
                `;
            }
        },

        startEditComment(id) {
            const wrap = document.querySelector(
                `[data-comment-id="${CSS.escape(id)}"]`
            );

            const box = wrap?.querySelector("[data-cma-comment-content]");
            if (!box) return;

            const original = this.commentNodes?.get(id)?.content || "";

            box.innerHTML = `
                <textarea data-cma-edit-input rows="2"
                    style="width:100%;min-width:200px;box-sizing:border-box;
                    background:var(--cma-bg);color:var(--cma-text);border:1px solid var(--cma-border);
                    border-radius:8px;padding:6px;font:inherit;"></textarea>
                <div style="display:flex;gap:10px;margin-top:6px;">
                    <button type="button"
                        data-cma-comment-save="${Core.escapeHTML(id)}"
                        style="border:0;background:var(--cma-acc2);color:#fff;
                        border-radius:8px;padding:5px 12px;font-size:12px;">
                        Save
                    </button>
                    <button type="button" data-cma-comment-cancel
                        style="border:0;background:none;color:var(--cma-muted);
                        font-size:12px;">
                        Cancel
                    </button>
                </div>
            `;

            const ta = box.querySelector("[data-cma-edit-input]");
            ta.value = original;
            ta.focus();
        },

        async saveEditComment(id) {
            const user = Core.getCurrentUser();
            if (!user) return;

            const wrap = document.querySelector(
                `[data-comment-id="${CSS.escape(id)}"]`
            );

            const content = (
                wrap?.querySelector("[data-cma-edit-input]")?.value || ""
            ).trim();

            if (!content) {
                Core.showNotice("Comment khali rakha jabe na.", "error");
                return;
            }

            try {
                const { data, error } = await db
                    .from("cma_community_comments")
                    .update({
                        content,
                        updated_at: new Date().toISOString()
                    })
                    .eq("id", id)
                    .eq("user_id", user.id)
                    .select("id");

                if (error) throw error;

                if (!data?.length) {
                    throw new Error("Permission nai (SQL policy lagbe).");
                }

                await this.loadComments(this.activePostId);
                await this.loadRandomComment(this.activePostId);
                Core.showNotice("Comment updated.");

            } catch (error) {
                console.error("Comment edit error:", error);
                Core.showNotice(
                    "Edit kora jayni. " + (error.message || ""),
                    "error"
                );
            }
        },

        async deleteComment(id) {
            const user = Core.getCurrentUser();
            if (!user) return;

            if (!window.confirm("Ei comment ta delete korte chao?")) return;

            try {
                const { data, error } = await db
                    .from("cma_community_comments")
                    .delete()
                    .eq("id", id)
                    .eq("user_id", user.id)
                    .select("id");

                if (error) {
                    // reply thakle FK atkay: text muche dao
                    if (error.code === "23503") {
                        const { error: softError } = await db
                            .from("cma_community_comments")
                            .update({
                                content: "This comment was deleted",
                                updated_at: new Date().toISOString()
                            })
                            .eq("id", id)
                            .eq("user_id", user.id);

                        if (softError) throw softError;
                    } else {
                        throw error;
                    }
                } else if (!data?.length) {
                    throw new Error("Permission nai (SQL policy lagbe).");
                }

                await this.loadComments(this.activePostId);
                await this.loadRandomComment(this.activePostId);
                Core.showNotice("Comment deleted.");

            } catch (error) {
                console.error("Comment delete error:", error);
                Core.showNotice(
                    "Delete kora jayni. " + (error.message || ""),
                    "error"
                );
            }
        },

        async sendComment(postId) {
            if (!Core.requireLogin()) return;

            const user = Core.getCurrentUser();

            const input = document.querySelector(
                "#cmaCommentInput"
            );

            if (!user || !input || !postId) return;

            const content = input.value.trim();

            if (!content) {
                Core.showNotice("আগে Comment লিখো।", "error");
                return;
            }

            try {
                const { data: newComment, error } = await db
                    .from("cma_community_comments")
                    .insert({
                        post_id: postId,
                        user_id: user.id,
                        parent_id: this.activeReplyId || null,
                        content
                    })
                    .select("id")
                    .single();

                if (error) throw error;

                input.value = "";
                input.placeholder = "Write a comment...";
                this.autoResizeTextarea(input);

                this.activeReplyId = null;
                this.activeReplyName = "";

                const status = document.querySelector(
                    "#cmaReplyStatus"
                );

                if (status) status.innerHTML = "";

                await this.loadComments(postId);
                await this.loadRandomComment(postId);

                var claimedPts = false;
                if (newComment && newComment.id && window.CMAPoints) {
                    try {
                        var cr = await window.CMAPoints.claim("comment", String(newComment.id), 10);
                        claimedPts = !!(cr && cr.ok);
                    } catch (e) { console.warn("comment point:", e); }
                }
                Core.showNotice(claimedPts ? "Comment posted successfully! +10 point" : "Comment posted successfully!");

            } catch (error) {
                console.error("Comment sending error:", error);

                Core.showNotice(
                    "Comment পাঠানো যায়নি। আবার চেষ্টা করো।",
                    "error"
                );
            }
        }
    };

    window.CMACommunityFeed = Feed;

})();


/* =========================================
   RED DOT BADGES (tab bar + message icon)
   Message dot: ready. Baki 3 ta CONFIG-e table nam boshale cholbe.
========================================= */

(function () {
    "use strict";

    const Core = window.CMACommunityCore;
    const db = window.cmaSupabase || Core?.db;
    if (!Core || !db) return;

    /* ---- CONFIG: ekhane table-er nam boshao ----
       table: null thakle oi dot ta off thake.
       userColumn: kar jonno (receiver) / ke likhse (author) column
       mode "mine"   -> userColumn == ami (je row amar jonno)
       mode "others" -> userColumn != ami (onner likha notun post)
       where: extra filter [column, "eq", value]
       sinceSeen: true hole tab-e dhukle dot soriye jay                    */
    const SOURCES = {
        friends: {
            table: null,               // e.g. "cma_friend_requests"
            userColumn: "receiver_id", // je request pabe tar column
            mode: "mine",
            where: [["status", "eq", "pending"]],
            sinceSeen: true,
            show: ["friends", "home"]  // kon kon tab-e dot dekhabe
        },
        notifications: {
            table: null,               // e.g. "cma_notifications"
            userColumn: "user_id",
            mode: "mine",
            where: [["is_read", "eq", false]],
            sinceSeen: true,
            show: ["notifications"]
        },
        creator: {
            table: null,               // e.g. "cma_creator_posts"
            userColumn: "user_id",
            mode: "others",
            where: [],
            sinceSeen: true,
            show: ["creator"]
        }
    };

    const TARGETS = {
        messages: '[data-cma-page="messaging"]',
        friends: '[data-cma-page="friends"] .cma-nav-icon',
        home: '[data-cma-page="home"] .cma-nav-icon',
        notifications: '[data-cma-page="notifications"] .cma-nav-icon',
        creator: '[data-cma-page="creator"] .cma-nav-icon'
    };

    const SEEN_KEYS = {
        friends: "friends",
        notifications: "notifications",
        creator: "creator"
    };

    let myId = null;
    let dots = { messages: false, friends: false, home: false, notifications: false, creator: false };
    let channels = [];
    let timer = null;

    function injectCSS() {
        if (document.getElementById("cmaBadgeStyles")) return;
        const s = document.createElement("style");
        s.id = "cmaBadgeStyles";
        s.textContent = `
            .cma-has-dot { position:relative; }
            .cma-has-dot::after {
                content:"";
                position:absolute;
                top:-2px; right:-4px;
                width:9px; height:9px;
                border-radius:50%;
                background:#ff3b30;
                border:2px solid var(--cma-bg);
                box-sizing:content-box;
                pointer-events:none;
                z-index:5;
            }
            .cma-icon-button.cma-has-dot::after { top:8px; right:8px; }
        `;
        document.head.appendChild(s);
    }

    function paint() {
        Object.keys(TARGETS).forEach(key => {
            document.querySelectorAll(TARGETS[key]).forEach(el => {
                el.classList.toggle("cma-has-dot", !!dots[key]);
            });
        });
    }

    function seenKey(tab) { return "cma_badge_seen_" + myId + "_" + tab; }

    function getSeen(tab) {
        try { return localStorage.getItem(seenKey(tab)) || new Date(0).toISOString(); }
        catch (e) { return new Date(0).toISOString(); }
    }

    function setSeen(tab) {
        try { localStorage.setItem(seenKey(tab), new Date().toISOString()); } catch (e) {}
    }

    async function checkMessages() {
        const { count, error } = await db
            .from("cma_messages")
            .select("id", { count: "exact", head: true })
            .neq("sender_id", myId)
            .neq("status", "seen")
            .is("deleted_at", null);

        if (error) { console.warn("Badge messages:", error.message); return; }
        dots.messages = (count || 0) > 0;
    }

    async function checkSource(name) {
        const cfg = SOURCES[name];
        if (!cfg.table) return;

        let q = db.from(cfg.table).select("*", { count: "exact", head: true });

        q = cfg.mode === "mine"
            ? q.eq(cfg.userColumn, myId)
            : q.neq(cfg.userColumn, myId);

        (cfg.where || []).forEach(([col, op, val]) => { q = q[op](col, val); });

        if (cfg.sinceSeen) q = q.gt("created_at", getSeen(SEEN_KEYS[name]));

        const { count, error } = await q;
        if (error) { console.warn("Badge " + name + ":", error.message); return; }

        const on = (count || 0) > 0;
        cfg.show.forEach(tab => { dots[tab] = on; });
    }

    async function refreshAll() {
        if (!myId) return;
        try {
            await Promise.all([
                checkMessages(),
                ...Object.keys(SOURCES).map(checkSource)
            ]);
        } catch (e) {
            console.warn("Badge refresh:", e);
        }
        paint();
    }

    function refreshSoon() {
        clearTimeout(timer);
        timer = setTimeout(refreshAll, 350);
    }

    function listen(table) {
        const ch = db
            .channel("cma-badge-" + table + "-" + myId)
            .on("postgres_changes", { event: "*", schema: "public", table }, refreshSoon)
            .subscribe();
        channels.push(ch);
    }

    function stop() {
        channels.forEach(ch => db.removeChannel(ch));
        channels = [];
        Object.keys(dots).forEach(k => { dots[k] = false; });
        paint();
    }

    function start(user) {
        if (!user || myId === user.id) return;
        stop();
        myId = user.id;

        listen("cma_messages");
        Object.keys(SOURCES).forEach(n => {
            if (SOURCES[n].table) listen(SOURCES[n].table);
        });

        refreshAll();
    }

    injectCSS();

    // tab-e dhukle oi tab-er dot soriye dao
    window.addEventListener("cma:navigate", event => {
        const page = event.detail?.page;
        if (!myId || !page) return;

        Object.keys(SOURCES).forEach(name => {
            if (page === name || (name === "friends" && page === "friends")) {
                setSeen(SEEN_KEYS[name]);
                SOURCES[name].show.forEach(tab => { dots[tab] = false; });
            }
        });

        paint();
        refreshSoon();
    });

    // page render holei dot abar boshao
    let paintQueued = false;
    new MutationObserver(() => {
        if (paintQueued) return;
        paintQueued = true;
        requestAnimationFrame(() => { paintQueued = false; paint(); });
    }).observe(document.body, { childList: true, subtree: true });

    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) refreshSoon();
    });

    (async function init() {
        try {
            const { data } = await db.auth.getUser();
            if (data?.user) start(data.user);
        } catch (e) {}
    })();

    db.auth?.onAuthStateChange?.((event, session) => {
        if (session?.user) start(session.user);
        else { myId = null; stop(); }
    });

    window.CMABadges = { refresh: refreshAll };
})();
