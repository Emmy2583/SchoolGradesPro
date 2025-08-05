import {
  users,
  students,
  terms,
  subjects,
  grades,
  type User,
  type UpsertUser,
  type Student,
  type InsertStudent,
  type Term,
  type InsertTerm,
  type Subject,
  type InsertSubject,
  type Grade,
  type InsertGrade,
  type StudentWithGrades,
  type SubjectWithTeacher,
  type GradeWithDetails,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, avg, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Student operations
  getStudents(): Promise<Student[]>;
  getStudent(id: string): Promise<Student | undefined>;
  getStudentByStudentId(studentId: string): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student>;
  
  // Term operations
  getTerms(): Promise<Term[]>;
  getActiveTerm(): Promise<Term | undefined>;
  createTerm(term: InsertTerm): Promise<Term>;
  updateTerm(id: string, term: Partial<InsertTerm>): Promise<Term>;
  
  // Subject operations
  getSubjects(): Promise<SubjectWithTeacher[]>;
  getSubjectsByTeacher(teacherId: string): Promise<SubjectWithTeacher[]>;
  createSubject(subject: InsertSubject): Promise<Subject>;
  
  // Grade operations
  getGradesByStudent(studentId: string, termId?: string): Promise<GradeWithDetails[]>;
  getGradesByTeacher(teacherId: string): Promise<GradeWithDetails[]>;
  createGrade(grade: InsertGrade): Promise<Grade>;
  updateGrade(id: string, grade: Partial<InsertGrade>): Promise<Grade>;
  
  // Report operations
  getStudentReportCard(studentId: string, termId: string): Promise<StudentWithGrades | undefined>;
  getTermGrades(termId: string): Promise<GradeWithDetails[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Student operations
  async getStudents(): Promise<Student[]> {
    return await db.select().from(students).where(eq(students.isActive, 1)).orderBy(students.studentId);
  }

  async getStudent(id: string): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.id, id));
    return student;
  }

  async getStudentByStudentId(studentId: string): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.studentId, studentId));
    return student;
  }

  async createStudent(student: InsertStudent): Promise<Student> {
    const [newStudent] = await db.insert(students).values(student).returning();
    return newStudent;
  }

  async updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student> {
    const [updatedStudent] = await db
      .update(students)
      .set(student)
      .where(eq(students.id, id))
      .returning();
    return updatedStudent;
  }

  // Term operations
  async getTerms(): Promise<Term[]> {
    return await db.select().from(terms).orderBy(desc(terms.startDate));
  }

  async getActiveTerm(): Promise<Term | undefined> {
    const [term] = await db.select().from(terms).where(eq(terms.isActive, 1));
    return term;
  }

  async createTerm(term: InsertTerm): Promise<Term> {
    const [newTerm] = await db.insert(terms).values(term).returning();
    return newTerm;
  }

  async updateTerm(id: string, term: Partial<InsertTerm>): Promise<Term> {
    const [updatedTerm] = await db
      .update(terms)
      .set(term)
      .where(eq(terms.id, id))
      .returning();
    return updatedTerm;
  }

  // Subject operations
  async getSubjects(): Promise<SubjectWithTeacher[]> {
    const results = await db
      .select()
      .from(subjects)
      .leftJoin(users, eq(subjects.teacherId, users.id));
    
    return results.map(row => ({
      ...row.subjects,
      teacher: row.users
    }));
  }

  async getSubjectsByTeacher(teacherId: string): Promise<SubjectWithTeacher[]> {
    const results = await db
      .select()
      .from(subjects)
      .leftJoin(users, eq(subjects.teacherId, users.id))
      .where(eq(subjects.teacherId, teacherId));
    
    return results.map(row => ({
      ...row.subjects,
      teacher: row.users
    }));
  }

  async createSubject(subject: InsertSubject): Promise<Subject> {
    const [newSubject] = await db.insert(subjects).values(subject).returning();
    return newSubject;
  }

  // Grade operations
  async getGradesByStudent(studentId: string, termId?: string): Promise<GradeWithDetails[]> {
    let query = db
      .select()
      .from(grades)
      .leftJoin(students, eq(grades.studentId, students.id))
      .leftJoin(subjects, eq(grades.subjectId, subjects.id))
      .leftJoin(terms, eq(grades.termId, terms.id))
      .leftJoin(users, eq(grades.teacherId, users.id))
      .where(eq(grades.studentId, studentId));

    if (termId) {
      query = query.where(and(eq(grades.studentId, studentId), eq(grades.termId, termId)));
    }

    const results = await query.orderBy(desc(grades.date));
    
    return results.map(row => ({
      ...row.grades,
      student: row.students!,
      subject: row.subjects!,
      term: row.terms!,
      teacher: row.users!
    }));
  }

  async getGradesByTeacher(teacherId: string): Promise<GradeWithDetails[]> {
    const results = await db
      .select()
      .from(grades)
      .leftJoin(students, eq(grades.studentId, students.id))
      .leftJoin(subjects, eq(grades.subjectId, subjects.id))
      .leftJoin(terms, eq(grades.termId, terms.id))
      .leftJoin(users, eq(grades.teacherId, users.id))
      .where(eq(grades.teacherId, teacherId))
      .orderBy(desc(grades.date));
    
    return results.map(row => ({
      ...row.grades,
      student: row.students!,
      subject: row.subjects!,
      term: row.terms!,
      teacher: row.users!
    }));
  }

  async createGrade(grade: InsertGrade): Promise<Grade> {
    const [newGrade] = await db.insert(grades).values(grade).returning();
    return newGrade;
  }

  async updateGrade(id: string, grade: Partial<InsertGrade>): Promise<Grade> {
    const [updatedGrade] = await db
      .update(grades)
      .set(grade)
      .where(eq(grades.id, id))
      .returning();
    return updatedGrade;
  }

  // Report operations
  async getStudentReportCard(studentId: string, termId: string): Promise<StudentWithGrades | undefined> {
    const student = await this.getStudent(studentId);
    if (!student) return undefined;

    const studentGrades = await this.getGradesByStudent(studentId, termId);
    
    return {
      ...student,
      grades: studentGrades,
    };
  }

  async getTermGrades(termId: string): Promise<GradeWithDetails[]> {
    const results = await db
      .select()
      .from(grades)
      .leftJoin(students, eq(grades.studentId, students.id))
      .leftJoin(subjects, eq(grades.subjectId, subjects.id))
      .leftJoin(terms, eq(grades.termId, terms.id))
      .leftJoin(users, eq(grades.teacherId, users.id))
      .where(eq(grades.termId, termId))
      .orderBy(students.studentId, subjects.name);
    
    return results.map(row => ({
      ...row.grades,
      student: row.students!,
      subject: row.subjects!,
      term: row.terms!,
      teacher: row.users!
    }));
  }
}

export const storage = new DatabaseStorage();
