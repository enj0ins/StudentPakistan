import type { Express } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { insertUserSchema, insertPostSchema, insertCommentSchema, insertNoteSchema, insertTimetableEntrySchema } from "@shared/schema";
import bcrypt from "bcrypt";
import { randomBytes } from "crypto";

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware
  app.use(
    session({
      secret: process.env.SESSION_SECRET || randomBytes(32).toString("hex"),
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
      },
    })
  );

  // Auth middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    next();
  };

  // ============ AUTHENTICATION ROUTES ============
  
  // Student Signup
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { username, password, name, age, city, grade, educationSystem, board, subjects, schoolId, securityQuestion, securityAnswer } = req.body;

      // Check if username exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Hash security answer if provided
      const hashedSecurityAnswer = securityAnswer 
        ? await bcrypt.hash(securityAnswer.toLowerCase(), 10)
        : null;

      // Create user
      const user = await storage.createUser({
        username,
        password: hashedPassword,
        role: "student",
        name,
        age,
        city,
        grade,
        educationSystem: educationSystem || null,
        board,
        subjects: subjects || [],
        schoolId: schoolId || null,
        securityQuestion: securityQuestion || null,
        securityAnswer: hashedSecurityAnswer,
        bio: null,
        profilePicture: null,
        language: "english",
      });

      // Set session
      req.session.userId = user.id;

      // Don't send password in response
      const { password: _, securityAnswer: __, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ error: "Failed to create account" });
    }
  });

  // School Admin Signup
  app.post("/api/auth/signup-admin", async (req, res) => {
    try {
      const { username, password, name, schoolName, city, address, contactNumber, description, educationSystems, genderType, grades, verificationProof } = req.body;

      // Check if username exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create school first
      const school = await storage.createSchool({
        name: schoolName,
        adminId: "", // Will be updated after user creation
        city,
        address: address || null,
        description: description || null,
        contactNumber,
        educationSystems,
        genderType: genderType as any,
        grades,
        verificationProof: verificationProof || null,
        logo: null,
      });

      // Create admin user
      const user = await storage.createUser({
        username,
        password: hashedPassword,
        role: "admin",
        name,
        city,
        schoolId: school.id,
        bio: null,
        profilePicture: null,
        language: "english",
        age: null,
        grade: null,
        educationSystem: null,
        board: null,
        subjects: null,
        securityQuestion: null,
        securityAnswer: null,
      });

      // Update school with admin ID
      await storage.updateSchool(school.id, { adminId: user.id });

      // Set session
      req.session.userId = user.id;

      // Don't send password in response
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, school });
    } catch (error) {
      console.error("Admin signup error:", error);
      res.status(500).json({ error: "Failed to create school account" });
    }
  });

  // Login
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;

      // Find user
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Check password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Set session
      req.session.userId = user.id;

      // Don't send password in response
      const { password: _, securityAnswer: __, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Failed to login" });
    }
  });

  // Logout
  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to logout" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  // Get current user
  app.get("/api/auth/me", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUserWithSchool(req.session.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const { password: _, securityAnswer: __, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  // ============ USER ROUTES ============

  // Get user with school
  app.get("/api/users/me", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUserWithSchool(req.session.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const { password: _, securityAnswer: __, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  // Update user profile
  app.patch("/api/users/me", requireAuth, async (req, res) => {
    try {
      const updates = req.body;
      delete updates.password; // Don't allow password update through this endpoint
      delete updates.role; // Don't allow role change

      const user = await storage.updateUser(req.session.userId!, updates);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const { password: _, securityAnswer: __, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Update user error:", error);
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  // ============ SCHOOL ROUTES ============

  // Get school by ID
  app.get("/api/schools/:id", async (req, res) => {
    try {
      const school = await storage.getSchool(req.params.id);
      if (!school) {
        return res.status(404).json({ error: "School not found" });
      }
      res.json(school);
    } catch (error) {
      console.error("Get school error:", error);
      res.status(500).json({ error: "Failed to get school" });
    }
  });

  // Join school by code
  app.post("/api/schools/join", requireAuth, async (req, res) => {
    try {
      const { joinCode } = req.body;

      const school = await storage.getSchoolByJoinCode(joinCode);
      if (!school) {
        return res.status(404).json({ error: "Invalid school code" });
      }

      // Update user's school
      const user = await storage.updateUser(req.session.userId!, { schoolId: school.id });
      
      res.json({ school, user });
    } catch (error) {
      console.error("Join school error:", error);
      res.status(500).json({ error: "Failed to join school" });
    }
  });

  // ============ POST ROUTES ============

  // Get posts with filters
  app.get("/api/posts", requireAuth, async (req, res) => {
    try {
      const posts = await storage.getPosts();
      res.json(posts);
    } catch (error) {
      console.error("Get posts error:", error);
      res.status(500).json({ error: "Failed to get posts" });
    }
  });

  // Get user posts
  app.get("/api/posts/user/:userId", requireAuth, async (req, res) => {
    try {
      const posts = await storage.getUserPosts(req.params.userId);
      res.json(posts);
    } catch (error) {
      console.error("Get user posts error:", error);
      res.status(500).json({ error: "Failed to get posts" });
    }
  });

  // Get trending hashtags
  app.get("/api/posts/trending-hashtags", requireAuth, async (req, res) => {
    try {
      const hashtags = await storage.getTrendingHashtags(10);
      res.json(hashtags);
    } catch (error) {
      console.error("Get trending error:", error);
      res.status(500).json({ error: "Failed to get trending hashtags" });
    }
  });

  // Create post
  app.post("/api/posts", requireAuth, async (req, res) => {
    try {
      const postData = {
        ...req.body,
        authorId: req.session.userId!,
      };

      const post = await storage.createPost(postData);
      res.json(post);
    } catch (error) {
      console.error("Create post error:", error);
      res.status(500).json({ error: "Failed to create post" });
    }
  });

  // Like post
  app.post("/api/posts/:id/like", requireAuth, async (req, res) => {
    try {
      await storage.likePost(req.session.userId!, req.params.id);
      res.json({ message: "Post liked" });
    } catch (error) {
      console.error("Like post error:", error);
      res.status(500).json({ error: "Failed to like post" });
    }
  });

  // Unlike post
  app.delete("/api/posts/:id/like", requireAuth, async (req, res) => {
    try {
      await storage.unlikePost(req.session.userId!, req.params.id);
      res.json({ message: "Post unliked" });
    } catch (error) {
      console.error("Unlike post error:", error);
      res.status(500).json({ error: "Failed to unlike post" });
    }
  });

  // Create comment
  app.post("/api/posts/:id/comments", requireAuth, async (req, res) => {
    try {
      const comment = await storage.createComment({
        postId: req.params.id,
        authorId: req.session.userId!,
        content: req.body.content,
        parentId: req.body.parentId || null,
      });
      res.json(comment);
    } catch (error) {
      console.error("Create comment error:", error);
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  // ============ NOTES ROUTES ============

  // Get notes with filters
  app.get("/api/notes", requireAuth, async (req, res) => {
    try {
      const notes = await storage.getNotes();
      res.json(notes);
    } catch (error) {
      console.error("Get notes error:", error);
      res.status(500).json({ error: "Failed to get notes" });
    }
  });

  // Create note
  app.post("/api/notes", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      
      const note = await storage.createNote({
        ...req.body,
        uploaderId: req.session.userId!,
        verified: user?.role === "admin", // Auto-verify admin uploads
        schoolId: user?.schoolId || null,
      });
      
      res.json(note);
    } catch (error) {
      console.error("Create note error:", error);
      res.status(500).json({ error: "Failed to create note" });
    }
  });

  // Download note (increment counter)
  app.post("/api/notes/:id/download", requireAuth, async (req, res) => {
    try {
      await storage.incrementNoteDownload(req.params.id);
      res.json({ message: "Download count updated" });
    } catch (error) {
      console.error("Download note error:", error);
      res.status(500).json({ error: "Failed to update download count" });
    }
  });

  // ============ TIMETABLE ROUTES ============

  // Get timetable
  app.get("/api/timetable", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user?.schoolId) {
        return res.status(400).json({ error: "User not enrolled in school" });
      }

      const entries = await storage.getTimetable(user.schoolId, user.grade || undefined);
      res.json(entries);
    } catch (error) {
      console.error("Get timetable error:", error);
      res.status(500).json({ error: "Failed to get timetable" });
    }
  });

  // Create timetable entry (admin only)
  app.post("/api/timetable", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (user?.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      const entry = await storage.createTimetableEntry({
        ...req.body,
        schoolId: user.schoolId!,
      });
      
      res.json(entry);
    } catch (error) {
      console.error("Create timetable error:", error);
      res.status(500).json({ error: "Failed to create timetable entry" });
    }
  });

  // ============ NOTIFICATION ROUTES ============

  // Get user notifications
  app.get("/api/notifications", requireAuth, async (req, res) => {
    try {
      const notifications = await storage.getUserNotifications(req.session.userId!);
      res.json(notifications);
    } catch (error) {
      console.error("Get notifications error:", error);
      res.status(500).json({ error: "Failed to get notifications" });
    }
  });

  // Mark notification as read
  app.patch("/api/notifications/:id/read", requireAuth, async (req, res) => {
    try {
      await storage.markNotificationRead(req.params.id);
      res.json({ message: "Notification marked as read" });
    } catch (error) {
      console.error("Mark notification error:", error);
      res.status(500).json({ error: "Failed to mark notification as read" });
    }
  });

  // Mark all notifications as read
  app.patch("/api/notifications/mark-all-read", requireAuth, async (req, res) => {
    try {
      const notifications = await storage.getUserNotifications(req.session.userId!);
      await Promise.all(
        notifications.filter(n => !n.read).map(n => storage.markNotificationRead(n.id))
      );
      res.json({ message: "All notifications marked as read" });
    } catch (error) {
      console.error("Mark all notifications error:", error);
      res.status(500).json({ error: "Failed to mark all as read" });
    }
  });

  // ============ SEARCH ROUTES ============

  // Search endpoint
  app.get("/api/search", requireAuth, async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query || query.length < 2) {
        return res.json({ users: [], notes: [], schools: [], hashtags: [] });
      }

      const searchTerm = query.toLowerCase();

      // Search users by name or username
      const allUsers = await db.select().from(users);
      const matchedUsers = allUsers.filter(
        (u) =>
          u.name.toLowerCase().includes(searchTerm) ||
          u.username.toLowerCase().includes(searchTerm)
      ).slice(0, 10);

      // Search notes by title or subject
      const allNotes = await storage.getNotes();
      const matchedNotes = allNotes.filter(
        (n) =>
          n.title.toLowerCase().includes(searchTerm) ||
          n.subject.toLowerCase().includes(searchTerm)
      ).slice(0, 10);

      // Search schools by name
      const allSchools = await db.select().from(schools);
      const matchedSchools = allSchools.filter((s) =>
        s.name.toLowerCase().includes(searchTerm)
      ).slice(0, 10);

      // Search hashtags
      const hashtags = await storage.getTrendingHashtags(20);
      const matchedHashtags = hashtags.filter((h) =>
        h.toLowerCase().includes(searchTerm)
      );

      res.json({
        users: matchedUsers.map(({ password: _, securityAnswer: __, ...user }) => user),
        notes: matchedNotes,
        schools: matchedSchools,
        hashtags: matchedHashtags,
      });
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ error: "Failed to perform search" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
