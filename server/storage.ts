import { 
  users, schools, posts, comments, likes, notes, timetableEntries, notifications, follows,
  type User, type InsertUser, type School, type InsertSchool, type Post, type InsertPost,
  type Comment, type InsertComment, type Note, type InsertNote, type TimetableEntry, type InsertTimetableEntry,
  type Notification, type InsertNotification, type PostWithDetails, type UserWithSchool, type NoteWithDetails
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, or, ilike } from "drizzle-orm";
import { randomBytes } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserWithSchool(id: string): Promise<UserWithSchool | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined>;

  // Schools
  getSchool(id: string): Promise<School | undefined>;
  getSchoolByJoinCode(joinCode: string): Promise<School | undefined>;
  createSchool(school: InsertSchool): Promise<School>;
  updateSchool(id: string, data: Partial<InsertSchool>): Promise<School | undefined>;

  // Posts
  getPosts(filters?: { visibility?: string; schoolId?: string }): Promise<PostWithDetails[]>;
  getPost(id: string): Promise<PostWithDetails | undefined>;
  getUserPosts(userId: string): Promise<PostWithDetails[]>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(id: string, data: Partial<InsertPost>): Promise<Post | undefined>;
  deletePost(id: string): Promise<boolean>;

  // Likes
  likePost(userId: string, postId: string): Promise<void>;
  unlikePost(userId: string, postId: string): Promise<void>;
  isPostLiked(userId: string, postId: string): Promise<boolean>;

  // Comments
  getPostComments(postId: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;

  // Notes
  getNotes(filters?: { subject?: string; grade?: string; schoolId?: string }): Promise<NoteWithDetails[]>;
  getNote(id: string): Promise<NoteWithDetails | undefined>;
  createNote(note: InsertNote): Promise<Note>;
  incrementNoteDownload(id: string): Promise<void>;

  // Timetable
  getTimetable(schoolId: string, grade?: string): Promise<TimetableEntry[]>;
  createTimetableEntry(entry: InsertTimetableEntry): Promise<TimetableEntry>;
  updateTimetableEntry(id: string, data: Partial<InsertTimetableEntry>): Promise<TimetableEntry | undefined>;
  deleteTimetableEntry(id: string): Promise<boolean>;

  // Notifications
  getUserNotifications(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationRead(id: string): Promise<void>;

  // Hashtags & Trending
  getTrendingHashtags(limit?: number): Promise<string[]>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserWithSchool(id: string): Promise<UserWithSchool | undefined> {
    const [result] = await db
      .select()
      .from(users)
      .leftJoin(schools, eq(users.schoolId, schools.id))
      .where(eq(users.id, id));
    
    if (!result) return undefined;

    return {
      ...result.users,
      school: result.schools || null,
    };
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(data)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  // Schools
  async getSchool(id: string): Promise<School | undefined> {
    const [school] = await db.select().from(schools).where(eq(schools.id, id));
    return school || undefined;
  }

  async getSchoolByJoinCode(joinCode: string): Promise<School | undefined> {
    const [school] = await db.select().from(schools).where(eq(schools.joinCode, joinCode));
    return school || undefined;
  }

  async createSchool(insertSchool: InsertSchool): Promise<School> {
    // Generate unique 6-character join code
    const joinCode = randomBytes(3).toString('hex').toUpperCase();
    
    const [school] = await db
      .insert(schools)
      .values({ ...insertSchool, joinCode })
      .returning();
    return school;
  }

  async updateSchool(id: string, data: Partial<InsertSchool>): Promise<School | undefined> {
    const [school] = await db
      .update(schools)
      .set(data)
      .where(eq(schools.id, id))
      .returning();
    return school || undefined;
  }

  // Posts
  async getPosts(filters?: { visibility?: string; schoolId?: string }): Promise<PostWithDetails[]> {
    let query = db
      .select({
        post: posts,
        author: users,
        likeCount: sql<number>`count(distinct ${likes.id})::int`.as('like_count'),
        commentCount: sql<number>`count(distinct ${comments.id})::int`.as('comment_count'),
      })
      .from(posts)
      .innerJoin(users, eq(posts.authorId, users.id))
      .leftJoin(likes, eq(posts.id, likes.postId))
      .leftJoin(comments, eq(posts.id, comments.postId))
      .groupBy(posts.id, users.id)
      .orderBy(desc(posts.createdAt))
      .limit(50);

    const results = await query;

    return results.map((r) => ({
      ...r.post,
      author: r.author,
      likes: [],
      comments: [],
      _count: {
        likes: r.likeCount || 0,
        comments: r.commentCount || 0,
      },
    }));
  }

  async getPost(id: string): Promise<PostWithDetails | undefined> {
    const [result] = await db
      .select({
        post: posts,
        author: users,
        likeCount: sql<number>`count(distinct ${likes.id})::int`.as('like_count'),
        commentCount: sql<number>`count(distinct ${comments.id})::int`.as('comment_count'),
      })
      .from(posts)
      .innerJoin(users, eq(posts.authorId, users.id))
      .leftJoin(likes, eq(posts.id, likes.postId))
      .leftJoin(comments, eq(posts.id, comments.postId))
      .where(eq(posts.id, id))
      .groupBy(posts.id, users.id);

    if (!result) return undefined;

    return {
      ...result.post,
      author: result.author,
      likes: [],
      comments: [],
      _count: {
        likes: result.likeCount || 0,
        comments: result.commentCount || 0,
      },
    };
  }

  async getUserPosts(userId: string): Promise<PostWithDetails[]> {
    const results = await db
      .select({
        post: posts,
        author: users,
        likeCount: sql<number>`count(distinct ${likes.id})::int`.as('like_count'),
        commentCount: sql<number>`count(distinct ${comments.id})::int`.as('comment_count'),
      })
      .from(posts)
      .innerJoin(users, eq(posts.authorId, users.id))
      .leftJoin(likes, eq(posts.id, likes.postId))
      .leftJoin(comments, eq(posts.id, comments.postId))
      .where(eq(posts.authorId, userId))
      .groupBy(posts.id, users.id)
      .orderBy(desc(posts.createdAt));

    return results.map((r) => ({
      ...r.post,
      author: r.author,
      likes: [],
      comments: [],
      _count: {
        likes: r.likeCount || 0,
        comments: r.commentCount || 0,
      },
    }));
  }

  async createPost(insertPost: InsertPost): Promise<Post> {
    const [post] = await db
      .insert(posts)
      .values(insertPost)
      .returning();
    return post;
  }

  async updatePost(id: string, data: Partial<InsertPost>): Promise<Post | undefined> {
    const [post] = await db
      .update(posts)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(posts.id, id))
      .returning();
    return post || undefined;
  }

  async deletePost(id: string): Promise<boolean> {
    const result = await db.delete(posts).where(eq(posts.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Likes
  async likePost(userId: string, postId: string): Promise<void> {
    await db
      .insert(likes)
      .values({ userId, postId })
      .onConflictDoNothing();
  }

  async unlikePost(userId: string, postId: string): Promise<void> {
    await db
      .delete(likes)
      .where(and(eq(likes.userId, userId), eq(likes.postId, postId)));
  }

  async isPostLiked(userId: string, postId: string): Promise<boolean> {
    const [like] = await db
      .select()
      .from(likes)
      .where(and(eq(likes.userId, userId), eq(likes.postId, postId)));
    return !!like;
  }

  // Comments
  async getPostComments(postId: string): Promise<Comment[]> {
    return db
      .select()
      .from(comments)
      .where(eq(comments.postId, postId))
      .orderBy(comments.createdAt);
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const [comment] = await db
      .insert(comments)
      .values(insertComment)
      .returning();
    return comment;
  }

  // Notes
  async getNotes(filters?: { subject?: string; grade?: string; schoolId?: string }): Promise<NoteWithDetails[]> {
    const results = await db
      .select({
        note: notes,
        uploader: users,
        school: schools,
      })
      .from(notes)
      .innerJoin(users, eq(notes.uploaderId, users.id))
      .leftJoin(schools, eq(notes.schoolId, schools.id))
      .orderBy(desc(notes.createdAt))
      .limit(100);

    return results.map((r) => ({
      ...r.note,
      uploader: r.uploader,
      school: r.school || null,
    }));
  }

  async getNote(id: string): Promise<NoteWithDetails | undefined> {
    const [result] = await db
      .select({
        note: notes,
        uploader: users,
        school: schools,
      })
      .from(notes)
      .innerJoin(users, eq(notes.uploaderId, users.id))
      .leftJoin(schools, eq(notes.schoolId, schools.id))
      .where(eq(notes.id, id));

    if (!result) return undefined;

    return {
      ...result.note,
      uploader: result.uploader,
      school: result.school || null,
    };
  }

  async createNote(insertNote: InsertNote): Promise<Note> {
    const [note] = await db
      .insert(notes)
      .values(insertNote)
      .returning();
    return note;
  }

  async incrementNoteDownload(id: string): Promise<void> {
    await db
      .update(notes)
      .set({ downloadCount: sql`${notes.downloadCount} + 1` })
      .where(eq(notes.id, id));
  }

  // Timetable
  async getTimetable(schoolId: string, grade?: string): Promise<TimetableEntry[]> {
    let query = db
      .select()
      .from(timetableEntries)
      .where(eq(timetableEntries.schoolId, schoolId));

    if (grade) {
      query = query.where(and(
        eq(timetableEntries.schoolId, schoolId),
        eq(timetableEntries.grade, grade)
      )) as any;
    }

    return query.orderBy(timetableEntries.dayOfWeek, timetableEntries.period);
  }

  async createTimetableEntry(entry: InsertTimetableEntry): Promise<TimetableEntry> {
    const [timetableEntry] = await db
      .insert(timetableEntries)
      .values(entry)
      .returning();
    return timetableEntry;
  }

  async updateTimetableEntry(id: string, data: Partial<InsertTimetableEntry>): Promise<TimetableEntry | undefined> {
    const [entry] = await db
      .update(timetableEntries)
      .set(data)
      .where(eq(timetableEntries.id, id))
      .returning();
    return entry || undefined;
  }

  async deleteTimetableEntry(id: string): Promise<boolean> {
    const result = await db.delete(timetableEntries).where(eq(timetableEntries.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Notifications
  async getUserNotifications(userId: string): Promise<Notification[]> {
    return db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(50);
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const [notification] = await db
      .insert(notifications)
      .values(insertNotification)
      .returning();
    return notification;
  }

  async markNotificationRead(id: string): Promise<void> {
    await db
      .update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, id));
  }

  // Hashtags & Trending
  async getTrendingHashtags(limit: number = 10): Promise<string[]> {
    const results = await db
      .select({
        hashtag: sql<string>`unnest(${posts.hashtags})`.as('hashtag'),
        count: sql<number>`count(*)::int`.as('count'),
      })
      .from(posts)
      .where(sql`${posts.hashtags} is not null and array_length(${posts.hashtags}, 1) > 0`)
      .groupBy(sql`unnest(${posts.hashtags})`)
      .orderBy(desc(sql`count(*)`))
      .limit(limit);

    return results.map((r) => r.hashtag);
  }
}

export const storage = new DatabaseStorage();
