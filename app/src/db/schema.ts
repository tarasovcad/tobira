import {
  pgTable,
  index,
  foreignKey,
  uuid,
  text,
  timestamp,
  boolean,
  unique,
  jsonb,
  primaryKey,
  pgEnum,
  check,
} from "drizzle-orm/pg-core";
import {sql} from "drizzle-orm";

export type ImageItem = {
  type: "image";
  width?: number;
  height?: number;
  alt?: string | null;
  source_url: string;
  media_key?: string;
};

export type VideoItem = {
  type: "video" | "gif";
  width?: number;
  height?: number;
  alt?: string | null;
  source_url: string;
  source_thumbnail_url?: string | null;
  key?: string;
  key_thumbnail?: string;
};

export type ArticleMediaItem = (ImageItem | VideoItem) & {
  articleMediaType: "cover" | "media_entity";
  articleMediaIndex: number;
};

export type ArticleImageItem = ArticleMediaItem;

export type PostCardImageItem = ImageItem & {
  tweetId: string;
};

export type WebsiteImageStatus = "pending" | "ready" | "failed" | "missing";

export type WebsiteImageAsset = {
  status?: WebsiteImageStatus;
  key?: string;
  width?: number;
  height?: number;
  fetchedAt?: string;
};

export type WebsiteImages = {
  favicon?: WebsiteImageAsset;
  og?: WebsiteImageAsset;
  preview?: WebsiteImageAsset;
  selected?: "preview" | "og";
};

export type WebsiteRecordImages = Omit<WebsiteImages, "selected">;

export type WebsiteRecordStatus = "ready" | "failed" | "missing";

export type PostImages = {
  processing?: boolean;
  items: (ImageItem | VideoItem)[];
  qrtItems?: (ImageItem | VideoItem)[];
  replyItems?: {
    tweetId: string;
    items: (ImageItem | VideoItem)[];
  }[];
  articleItems?: ArticleImageItem[];
  cardItems?: PostCardImageItem[];
};

export type MediaImages = {
  processing?: boolean;
  items: (ImageItem | VideoItem)[];
};

export type BookmarkImages = WebsiteImages | PostImages | MediaImages;

export type CollectionColor = {
  hex: string;
  opacity: number;
};

export const bookmarkKind = pgEnum("Bookmark kind", ["website", "image", "media", "post"]);

export const websiteRecords = pgTable(
  "website_records",
  {
    key: text().primaryKey().notNull(),
    normalizedUrl: text("normalized_url").notNull(),
    hostname: text().notNull(),
    title: text(),
    description: text(),
    images: jsonb().$type<WebsiteRecordImages>(),
    htmlStatus: text("html_status").$type<WebsiteRecordStatus>().notNull(),
    previewStatus: text("preview_status").$type<WebsiteRecordStatus>().notNull(),
    htmlFetchedAt: timestamp("html_fetched_at", {withTimezone: true, mode: "string"}).notNull(),
    previewFetchedAt: timestamp("preview_fetched_at", {
      withTimezone: true,
      mode: "string",
    }).notNull(),
    htmlRefreshAfter: timestamp("html_refresh_after", {
      withTimezone: true,
      mode: "string",
    }).notNull(),
    previewRefreshAfter: timestamp("preview_refresh_after", {
      withTimezone: true,
      mode: "string",
    }).notNull(),
    createdAt: timestamp("created_at", {withTimezone: true, mode: "string"}).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", {withTimezone: true, mode: "string"}).defaultNow().notNull(),
  },
  (table) => [
    index("website_records_hostname_idx").on(table.hostname),
    index("website_records_html_refresh_after_idx").on(table.htmlRefreshAfter),
    index("website_records_preview_refresh_after_idx").on(table.previewRefreshAfter),
  ],
);

export const collections = pgTable(
  "collections",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    userId: text("user_id").notNull(),
    name: text().notNull(),
    description: text(),
    color: jsonb().$type<CollectionColor>(),
    createdAt: timestamp("created_at", {withTimezone: true, mode: "string"}).defaultNow(),
    updatedAt: timestamp("updated_at", {withTimezone: true, mode: "string"}).defaultNow(),
    isPinned: boolean("is_pinned").default(false),
  },
  (table) => [
    index("idx_collections_is_pinned").using(
      "btree",
      table.isPinned.asc().nullsLast().op("bool_ops"),
    ),
    index("idx_collections_sidebar_state").using(
      "btree",
      table.userId.asc().nullsLast().op("text_ops"),
      table.isPinned.asc().nullsLast().op("text_ops"),
    ),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "collections_user_id_fkey",
    }).onDelete("cascade"),
  ],
);

export const session = pgTable(
  "session",
  {
    id: text().primaryKey().notNull(),
    expiresAt: timestamp({withTimezone: true, mode: "string"}).notNull(),
    token: text().notNull(),
    createdAt: timestamp({withTimezone: true, mode: "string"})
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({withTimezone: true, mode: "string"}).notNull(),
    ipAddress: text(),
    userAgent: text(),
    userId: text().notNull(),
  },
  (table) => [
    index("session_userId_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "session_userId_fkey",
    }).onDelete("cascade"),
    unique("session_token_key").on(table.token),
  ],
);

export const user = pgTable(
  "user",
  {
    id: text().primaryKey().notNull(),
    name: text().notNull(),
    email: text().notNull(),
    emailVerified: boolean().notNull(),
    image: text(),
    aiContext: text(),
    enableAiOptimization: boolean().default(true),

    createdAt: timestamp({withTimezone: true, mode: "string"})
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({withTimezone: true, mode: "string"})
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => [unique("user_email_key").on(table.email)],
);

export const bookmarks = pgTable(
  "bookmarks",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    createdAt: timestamp("created_at", {withTimezone: true, mode: "string"}).defaultNow().notNull(),
    title: text(),
    description: text(),
    url: text().notNull(),
    userId: text("user_id").notNull(),
    websiteRecordKey: text("website_record_key"),
    kind: bookmarkKind(),
    images: jsonb().$type<BookmarkImages>(),
    archivedAt: timestamp("archived_at", {withTimezone: true, mode: "string"}),
    deletedAt: timestamp("deleted_at", {withTimezone: true, mode: "string"}),
    updatedAt: timestamp("updated_at", {withTimezone: true, mode: "string"}).defaultNow(),
    notes: text(),
    metadata: jsonb().default({}),
  },
  (table) => [
    index("bookmarks_active_feed_idx")
      .on(table.userId, table.kind, table.createdAt.desc())
      .where(sql`archived_at IS NULL AND deleted_at IS NULL`),
    index("bookmarks_user_active_idx").using(
      "btree",
      table.userId.asc().nullsLast().op("text_ops"),
      table.archivedAt.asc().nullsLast().op("text_ops"),
      table.deletedAt.asc().nullsLast().op("text_ops"),
      table.id.asc().nullsLast().op("text_ops"),
    ),
    index("bookmarks_website_record_key_idx").on(table.websiteRecordKey),
    foreignKey({
      columns: [table.websiteRecordKey],
      foreignColumns: [websiteRecords.key],
      name: "bookmarks_website_record_key_fkey",
    }).onDelete("set null"),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "bookmarks_user_id_fkey",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ],
);

export const verification = pgTable(
  "verification",
  {
    id: text().primaryKey().notNull(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp({withTimezone: true, mode: "string"}).notNull(),
    createdAt: timestamp({withTimezone: true, mode: "string"})
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({withTimezone: true, mode: "string"})
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => [
    index("verification_identifier_idx").using(
      "btree",
      table.identifier.asc().nullsLast().op("text_ops"),
    ),
  ],
);

export const account = pgTable(
  "account",
  {
    id: text().primaryKey().notNull(),
    accountId: text().notNull(),
    providerId: text().notNull(),
    userId: text().notNull(),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({withTimezone: true, mode: "string"}),
    refreshTokenExpiresAt: timestamp({withTimezone: true, mode: "string"}),
    scope: text(),
    password: text(),
    createdAt: timestamp({withTimezone: true, mode: "string"})
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({withTimezone: true, mode: "string"}).notNull(),
  },
  (table) => [
    index("account_userId_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "account_userId_fkey",
    }).onDelete("cascade"),
  ],
);

export type ExtensionConnectionStatus = "pending" | "approved" | "active" | "cancelled" | "revoked";

export type ExtensionClientMetadataRecord = {
  installationId: string;
  browser: "chrome";
  os: "mac" | "win" | "android" | "cros" | "linux" | "openbsd" | "fuchsia";
  architecture: "arm" | "arm64" | "x86-32" | "x86-64" | "mips" | "mips64" | "riscv64";
  extensionVersion: string;
};

export const extensionConnections = pgTable(
  "extension_connections",
  {
    id: text()
      .default(sql`gen_random_uuid()::text`)
      .primaryKey()
      .notNull(),
    userCodeHash: text("user_code_hash"),
    credentialHash: text("credential_hash").notNull(),
    status: text({enum: ["pending", "approved", "active", "cancelled", "revoked"]})
      .default("pending")
      .notNull(),
    userId: text("user_id"),
    name: text().default("Tobira Chrome extension").notNull(),
    clientMetadata: jsonb("client_metadata")
      .$type<ExtensionClientMetadataRecord>()
      .default(sql`'{}'::jsonb`)
      .notNull(),
    pairingExpiresAt: timestamp("pairing_expires_at", {
      withTimezone: true,
      mode: "string",
    }).notNull(),
    credentialExpiresAt: timestamp("credential_expires_at", {withTimezone: true, mode: "string"}),
    approvedAt: timestamp("approved_at", {withTimezone: true, mode: "string"}),
    activatedAt: timestamp("activated_at", {withTimezone: true, mode: "string"}),
    cancelledAt: timestamp("cancelled_at", {withTimezone: true, mode: "string"}),
    revokedAt: timestamp("revoked_at", {withTimezone: true, mode: "string"}),
    lastUsedAt: timestamp("last_used_at", {withTimezone: true, mode: "string"}),
    createdAt: timestamp("created_at", {withTimezone: true, mode: "string"}).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", {withTimezone: true, mode: "string"}).defaultNow().notNull(),
  },
  (table) => [
    unique("extension_connections_user_code_hash_key").on(table.userCodeHash),
    unique("extension_connections_credential_hash_key").on(table.credentialHash),
    index("extension_connections_user_status_idx").on(table.userId, table.status),
    index("extension_connections_pairing_expires_at_idx").on(table.pairingExpiresAt),
    index("extension_connections_credential_expires_at_idx").on(table.credentialExpiresAt),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "extension_connections_user_id_fkey",
    }).onDelete("cascade"),
    check(
      "extension_connections_status_check",
      sql`${table.status} in ('pending', 'approved', 'active', 'cancelled', 'revoked')`,
    ),
  ],
);

export const tags = pgTable(
  "tags",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    userId: text("user_id").notNull(),
    name: text().notNull(),
    createdAt: timestamp("created_at", {withTimezone: true, mode: "string"}).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", {withTimezone: true, mode: "string"}).defaultNow().notNull(),
    description: text(),
    isPinned: boolean("is_pinned").default(false),
  },
  (table) => [
    index("idx_tags_is_pinned").using("btree", table.isPinned.asc().nullsLast().op("bool_ops")),
    index("idx_tags_sidebar_state").using(
      "btree",
      table.userId.asc().nullsLast().op("bool_ops"),
      table.isPinned.asc().nullsLast().op("bool_ops"),
    ),
    index("tags_user_id_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "tags_user_id_fkey",
    }).onDelete("cascade"),
    unique("tags_user_id_name_key").on(table.userId, table.name),
  ],
);

export const bookmarkCollections = pgTable(
  "bookmark_collections",
  {
    bookmarkId: uuid("bookmark_id").notNull(),
    collectionId: uuid("collection_id").notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.bookmarkId],
      foreignColumns: [bookmarks.id],
      name: "bookmark_collections_bookmark_id_fkey",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.collectionId],
      foreignColumns: [collections.id],
      name: "bookmark_collections_collection_id_fkey",
    }).onDelete("cascade"),
    primaryKey({
      columns: [table.collectionId, table.bookmarkId],
      name: "bookmark_collections_pkey",
    }),
  ],
);

export const bookmarkTags = pgTable(
  "bookmark_tags",
  {
    bookmarkId: uuid("bookmark_id").notNull(),
    tagId: uuid("tag_id").notNull(),
    createdAt: timestamp("created_at", {withTimezone: true, mode: "string"}).defaultNow().notNull(),
  },
  (table) => [
    index("bookmark_tags_bookmark_id_idx").using(
      "btree",
      table.bookmarkId.asc().nullsLast().op("uuid_ops"),
    ),
    index("bookmark_tags_tag_id_idx").using("btree", table.tagId.asc().nullsLast().op("uuid_ops")),
    foreignKey({
      columns: [table.bookmarkId],
      foreignColumns: [bookmarks.id],
      name: "bookmark_tags_bookmark_id_fkey",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.tagId],
      foreignColumns: [tags.id],
      name: "bookmark_tags_tag_id_fkey",
    }).onDelete("cascade"),
    primaryKey({columns: [table.tagId, table.bookmarkId], name: "bookmark_tags_pkey"}),
  ],
);
