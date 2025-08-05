import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertStudentSchema, insertTermSchema, insertSubjectSchema, insertGradeSchema } from "@shared/schema";
import { ZodError } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Student routes
  app.get('/api/students', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user.claims;
      if (user.role !== 'principal' && user.role !== 'teacher') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const students = await storage.getStudents();
      res.json(students);
    } catch (error) {
      console.error("Error fetching students:", error);
      res.status(500).json({ message: "Failed to fetch students" });
    }
  });

  app.post('/api/students', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user.claims;
      if (user.role !== 'principal') {
        return res.status(403).json({ message: "Only principals can add students" });
      }

      const validatedData = insertStudentSchema.parse(req.body);
      const student = await storage.createStudent(validatedData);
      res.json(student);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating student:", error);
      res.status(500).json({ message: "Failed to create student" });
    }
  });

  app.get('/api/students/search', async (req, res) => {
    try {
      const { studentId, name } = req.query;
      
      if (!studentId || !name) {
        return res.status(400).json({ message: "Student ID and name are required" });
      }

      const student = await storage.getStudentByStudentId(studentId as string);
      
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }

      // Verify name matches (case insensitive)
      const fullName = `${student.firstName} ${student.lastName}`.toLowerCase();
      const searchName = (name as string).toLowerCase();
      
      if (fullName !== searchName) {
        return res.status(404).json({ message: "Student name does not match" });
      }

      res.json(student);
    } catch (error) {
      console.error("Error searching student:", error);
      res.status(500).json({ message: "Failed to search student" });
    }
  });

  // Term routes
  app.get('/api/terms', isAuthenticated, async (req: any, res) => {
    try {
      const terms = await storage.getTerms();
      res.json(terms);
    } catch (error) {
      console.error("Error fetching terms:", error);
      res.status(500).json({ message: "Failed to fetch terms" });
    }
  });

  app.post('/api/terms', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user.claims;
      if (user.role !== 'principal') {
        return res.status(403).json({ message: "Only principals can add terms" });
      }

      const validatedData = insertTermSchema.parse(req.body);
      const term = await storage.createTerm(validatedData);
      res.json(term);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating term:", error);
      res.status(500).json({ message: "Failed to create term" });
    }
  });

  // Subject routes
  app.get('/api/subjects', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      let subjects;
      if (user?.role === 'teacher') {
        subjects = await storage.getSubjectsByTeacher(userId);
      } else {
        subjects = await storage.getSubjects();
      }
      
      res.json(subjects);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });

  app.post('/api/subjects', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user.claims;
      if (user.role !== 'principal') {
        return res.status(403).json({ message: "Only principals can add subjects" });
      }

      const validatedData = insertSubjectSchema.parse(req.body);
      const subject = await storage.createSubject(validatedData);
      res.json(subject);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating subject:", error);
      res.status(500).json({ message: "Failed to create subject" });
    }
  });

  // Grade routes
  app.get('/api/grades/student/:studentId', async (req, res) => {
    try {
      const { studentId } = req.params;
      const { termId } = req.query;
      
      const grades = await storage.getGradesByStudent(studentId, termId as string);
      res.json(grades);
    } catch (error) {
      console.error("Error fetching student grades:", error);
      res.status(500).json({ message: "Failed to fetch student grades" });
    }
  });

  app.get('/api/grades/teacher', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== 'teacher') {
        return res.status(403).json({ message: "Only teachers can view their grades" });
      }

      const grades = await storage.getGradesByTeacher(userId);
      res.json(grades);
    } catch (error) {
      console.error("Error fetching teacher grades:", error);
      res.status(500).json({ message: "Failed to fetch teacher grades" });
    }
  });

  app.post('/api/grades', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== 'teacher') {
        return res.status(403).json({ message: "Only teachers can enter grades" });
      }

      const validatedData = insertGradeSchema.parse({
        ...req.body,
        teacherId: userId,
      });
      
      const grade = await storage.createGrade(validatedData);
      res.json(grade);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating grade:", error);
      res.status(500).json({ message: "Failed to create grade" });
    }
  });

  // Report card routes
  app.get('/api/report-card/:studentId/:termId', async (req, res) => {
    try {
      const { studentId, termId } = req.params;
      
      const reportCard = await storage.getStudentReportCard(studentId, termId);
      
      if (!reportCard) {
        return res.status(404).json({ message: "Student or report card not found" });
      }

      res.json(reportCard);
    } catch (error) {
      console.error("Error fetching report card:", error);
      res.status(500).json({ message: "Failed to fetch report card" });
    }
  });

  // Dashboard stats
  app.get('/api/stats/overview', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role === 'principal') {
        const students = await storage.getStudents();
        const terms = await storage.getTerms();
        const activeTerm = await storage.getActiveTerm();
        
        res.json({
          totalStudents: students.length,
          totalTerms: terms.length,
          activeTerm: activeTerm?.name || 'None',
          // Add more stats as needed
        });
      } else if (user?.role === 'teacher') {
        const subjects = await storage.getSubjectsByTeacher(userId);
        const grades = await storage.getGradesByTeacher(userId);
        
        res.json({
          mySubjects: subjects.length,
          totalGrades: grades.length,
          pendingGrades: 0, // Calculate pending grades
        });
      } else {
        res.status(403).json({ message: "Access denied" });
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
