import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum("user_role", ["student", "admin"]);
export const educationSystemEnum = pgEnum("education_system", ["matric", "o-levels"]);
export const genderTypeEnum = pgEnum("gender_type", ["co-ed", "boys", "girls"]);
export const postVisibilityEnum = pgEnum("post_visibility", ["public", "school", "private"]);
export const notificationTypeEnum = pgEnum("notification_type", ["like", "comment", "mention", "announcement", "timetable", "note"]);
export const dayOfWeekEnum = pgEnum("day_of_week", ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]);

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: userRoleEnum("role").notNull(),
  
  // Profile fields
  name: text("name").notNull(),
  bio: text("bio"),
  profilePicture: text("profile_picture"),
  city: text("city"),
  age: integer("age"),
  
  // Student-specific fields
  schoolId: varchar("school_id"),
  grade: text("grade"),
  educationSystem: educationSystemEnum("education_system"),
  board: text("board"),
  subjects: text("subjects").array(),
  
  // Security question for password recovery
  securityQuestion: text("security_question"),
  securityAnswer: text("security_answer"),
  
  // Settings
  language: text("language").default("english"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Schools table
export const schools = pgTable("schools", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  adminId: varchar("admin_id").notNull(),
  
  // School details
  city: text("city").notNull(),
  address: text("address"),
  description: text("description"),
  logo: text("logo"),
  contactNumber: text("contact_number"),
  
  // School configuration
  educationSystems: text("education_systems").array().notNull(), // ["matric", "o-levels"]
  genderType: genderTypeEnum("gender_type").notNull(),
  grades: text("grades").array().notNull(),
  
  // Verification
  verified: boolean("verified").default(false),
  verificationProof: text("verification_proof"),
  
  // Unique join code for students
  joinCode: text("join_code").notNull().unique(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Posts table
export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").notNull(),
  content: text("content").notNull(),
  
  // Post metadata
  visibility: postVisibilityEnum("visibility").notNull().default("public"),
  hashtags: text("hashtags").array(),
  mentions: text("mentions").array(),
  
  // Media attachments
  attachments: text("attachments").array(),
  
  // Announcement-specific (for school admins)
  isAnnouncement: boolean("is_announcement").default(false),
  isPinned: boolean("is_pinned").default(false),
  targetGrade: text("target_grade"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Comments table (with threading support)
export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull(),
  authorId: varchar("author_id").notNull(),
  content: text("content").notNull(),
  parentId: varchar("parent_id"), // For threaded replies
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Likes table
export const likes = pgTable("likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  postId: varchar("post_id").notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Notes table
export const notes = pgTable("notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  uploaderId: varchar("uploader_id").notNull(),
  
  // Classification
  subject: text("subject").notNull(),
  grade: text("grade"),
  board: text("board"),
  educationSystem: educationSystemEnum("education_system"),
  
  // File details
  fileUrl: text("file_url").notNull(),
  fileType: text("file_type").notNull(), // pdf, image, doc, etc.
  
  // Metadata
  description: text("description"),
  verified: boolean("verified").default(false), // School-uploaded notes
  schoolId: varchar("school_id"),
  
  // Stats
  downloadCount: integer("download_count").default(0),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Timetable entries
export const timetableEntries = pgTable("timetable_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  schoolId: varchar("school_id").notNull(),
  grade: text("grade").notNull(),
  
  // Schedule details
  dayOfWeek: dayOfWeekEnum("day_of_week").notNull(),
  period: integer("period").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  
  // Class details
  subject: text("subject").notNull(),
  teacher: text("teacher"),
  classroom: text("classroom"),
  
  // Optional online class link
  onlineClassLink: text("online_class_link"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Notifications table
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  type: notificationTypeEnum("type").notNull(),
  
  // Notification content
  title: text("title").notNull(),
  content: text("content").notNull(),
  
  // Related entity
  relatedId: varchar("related_id"), // ID of post, comment, note, etc.
  
  // Status
  read: boolean("read").default(false),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Follows table (for following other users)
export const follows = pgTable("follows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  followerId: varchar("follower_id").notNull(),
  followingId: varchar("following_id").notNull(),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  school: one(schools, {
    fields: [users.schoolId],
    references: [schools.id],
  }),
  posts: many(posts),
  comments: many(comments),
  likes: many(likes),
  notes: many(notes),
  notifications: many(notifications),
  followers: many(follows, { relationName: "following" }),
  following: many(follows, { relationName: "follower" }),
}));

export const schoolsRelations = relations(schools, ({ one, many }) => ({
  admin: one(users, {
    fields: [schools.adminId],
    references: [users.id],
  }),
  students: many(users),
  posts: many(posts),
  notes: many(notes),
  timetableEntries: many(timetableEntries),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(users, {
    fields: [posts.authorId],
    references: [users.id],
  }),
  comments: many(comments),
  likes: many(likes),
}));

export const commentsRelations = relations(comments, ({ one, many }) => ({
  post: one(posts, {
    fields: [comments.postId],
    references: [posts.id],
  }),
  author: one(users, {
    fields: [comments.authorId],
    references: [users.id],
  }),
  parent: one(comments, {
    fields: [comments.parentId],
    references: [comments.id],
  }),
  replies: many(comments),
}));

export const likesRelations = relations(likes, ({ one }) => ({
  user: one(users, {
    fields: [likes.userId],
    references: [users.id],
  }),
  post: one(posts, {
    fields: [likes.postId],
    references: [posts.id],
  }),
}));

export const notesRelations = relations(notes, ({ one }) => ({
  uploader: one(users, {
    fields: [notes.uploaderId],
    references: [users.id],
  }),
  school: one(schools, {
    fields: [notes.schoolId],
    references: [schools.id],
  }),
}));

export const timetableEntriesRelations = relations(timetableEntries, ({ one }) => ({
  school: one(schools, {
    fields: [timetableEntries.schoolId],
    references: [schools.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const followsRelations = relations(follows, ({ one }) => ({
  follower: one(users, {
    fields: [follows.followerId],
    references: [users.id],
    relationName: "follower",
  }),
  following: one(users, {
    fields: [follows.followingId],
    references: [users.id],
    relationName: "following",
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertSchoolSchema = createInsertSchema(schools).omit({
  id: true,
  createdAt: true,
  joinCode: true,
  verified: true,
});

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
});

export const insertNoteSchema = createInsertSchema(notes).omit({
  id: true,
  createdAt: true,
  downloadCount: true,
});

export const insertTimetableEntrySchema = createInsertSchema(timetableEntries).omit({
  id: true,
  createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
  read: true,
});

// Select types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type School = typeof schools.$inferSelect;
export type InsertSchool = z.infer<typeof insertSchoolSchema>;

export type Post = typeof posts.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;

export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;

export type Like = typeof likes.$inferSelect;

export type Note = typeof notes.$inferSelect;
export type InsertNote = z.infer<typeof insertNoteSchema>;

export type TimetableEntry = typeof timetableEntries.$inferSelect;
export type InsertTimetableEntry = z.infer<typeof insertTimetableEntrySchema>;

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

export type Follow = typeof follows.$inferSelect;

// Additional helper types
export type UserWithSchool = User & {
  school?: School | null;
};

export type PostWithDetails = Post & {
  author: User;
  likes: Like[];
  comments: Comment[];
  _count?: {
    likes: number;
    comments: number;
  };
};

export type CommentWithAuthor = Comment & {
  author: User;
  replies?: CommentWithAuthor[];
};

export type NoteWithDetails = Note & {
  uploader: User;
  school?: School | null;
};
