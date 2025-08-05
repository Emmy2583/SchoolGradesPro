import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  json,
  mysqlTable,
  timestamp,
  varchar,
  text,
  int,
  decimal,
  mysqlEnum,
} from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
export const sessions = mysqlTable(
  "sessions",
  {
    sid: varchar("sid", { length: 128 }).primaryKey(),
    sess: json("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => ({
    expireIndex: index("IDX_session_expire").on(table.expire),
  }),
);

// Users table for authentication
export const users = mysqlTable("users", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`(UUID())`),
  email: varchar("email", { length: 255 }).unique(),
  firstName: varchar("first_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  profileImageUrl: varchar("profile_image_url", { length: 500 }),
  role: mysqlEnum("role", ['principal', 'teacher', 'parent']).notNull().default('teacher'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

// Academic terms
export const terms = mysqlTable("terms", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`(UUID())`),
  name: varchar("name", { length: 100 }).notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  isActive: int("is_active").default(0), // 1 for active, 0 for inactive
  createdAt: timestamp("created_at").defaultNow(),
});

// Students
export const students = mysqlTable("students", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`(UUID())`),
  studentId: varchar("student_id", { length: 20 }).notNull().unique(), // STU001, etc.
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  grade: varchar("grade", { length: 20 }).notNull(), // Grade 9, 10, 11, 12
  section: varchar("section", { length: 5 }), // A, B, C
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  parentName: varchar("parent_name", { length: 200 }),
  parentEmail: varchar("parent_email", { length: 255 }),
  parentPhone: varchar("parent_phone", { length: 20 }),
  isActive: int("is_active").default(1),
  createdAt: timestamp("created_at").defaultNow(),
});

// Subjects
export const subjects = mysqlTable("subjects", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`(UUID())`),
  name: varchar("name", { length: 100 }).notNull(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  teacherId: varchar("teacher_id", { length: 36 }).references(() => users.id),
  grade: varchar("grade", { length: 20 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Grades
export const grades = mysqlTable("grades", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`(UUID())`),
  studentId: varchar("student_id", { length: 36 }).notNull().references(() => students.id),
  subjectId: varchar("subject_id", { length: 36 }).notNull().references(() => subjects.id),
  termId: varchar("term_id", { length: 36 }).notNull().references(() => terms.id),
  teacherId: varchar("teacher_id", { length: 36 }).notNull().references(() => users.id),
  assessmentType: varchar("assessment_type", { length: 50 }).notNull(), // exam, quiz, assignment, project
  score: decimal("score", { precision: 5, scale: 2 }).notNull(), // 0-100
  maxScore: decimal("max_score", { precision: 5, scale: 2 }).default('100'),
  date: timestamp("date").notNull(),
  comments: text("comments"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  subjects: many(subjects),
  grades: many(grades),
}));

export const studentsRelations = relations(students, ({ many }) => ({
  grades: many(grades),
}));

export const termsRelations = relations(terms, ({ many }) => ({
  grades: many(grades),
}));

export const subjectsRelations = relations(subjects, ({ one, many }) => ({
  teacher: one(users, {
    fields: [subjects.teacherId],
    references: [users.id],
  }),
  grades: many(grades),
}));

export const gradesRelations = relations(grades, ({ one }) => ({
  student: one(students, {
    fields: [grades.studentId],
    references: [students.id],
  }),
  subject: one(subjects, {
    fields: [grades.subjectId],
    references: [subjects.id],
  }),
  term: one(terms, {
    fields: [grades.termId],
    references: [terms.id],
  }),
  teacher: one(users, {
    fields: [grades.teacherId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTermSchema = createInsertSchema(terms).omit({
  id: true,
  createdAt: true,
});

export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  createdAt: true,
});

export const insertSubjectSchema = createInsertSchema(subjects).omit({
  id: true,
  createdAt: true,
});

export const insertGradeSchema = createInsertSchema(grades).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertTerm = z.infer<typeof insertTermSchema>;
export type Term = typeof terms.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Student = typeof students.$inferSelect;
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type Subject = typeof subjects.$inferSelect;
export type InsertGrade = z.infer<typeof insertGradeSchema>;
export type Grade = typeof grades.$inferSelect;

// Extended types for API responses
export type StudentWithGrades = Student & {
  grades: (Grade & {
    subject: Subject;
    term: Term;
  })[];
};

export type SubjectWithTeacher = Subject & {
  teacher: User;
};

export type GradeWithDetails = Grade & {
  student: Student;
  subject: Subject;
  term: Term;
  teacher: User;
};
