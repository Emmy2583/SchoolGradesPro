import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface ReportCardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: any;
  grades: any[];
  gpa: string;
}

export default function ReportCard({ open, onOpenChange, student, grades, gpa }: ReportCardProps) {
  const handlePrint = () => {
    window.print();
  };

  if (!student) return null;

  const gradePoints: { [key: string]: number } = {
    'A+': 4.0, 'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7,
    'C+': 2.3, 'C': 2.0, 'C-': 1.7, 'D+': 1.3, 'D': 1.0, 'F': 0
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
        <div className="no-print flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold">Report Card</h2>
          <div className="flex space-x-2">
            <Button onClick={handlePrint} className="bg-edu-primary hover:bg-blue-700">
              Print Report Card
            </Button>
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              <X size={16} />
            </Button>
          </div>
        </div>

        {/* Print-friendly content */}
        <div className="bg-white p-8 print-only">
          <div className="border-2 border-gray-300 p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-edu-secondary mb-2">Lincoln High School</h1>
              <p className="text-lg text-gray-600">Official Report Card</p>
              <p className="text-sm text-gray-500">Academic Year 2024-2025 • Current Term</p>
            </div>

            {/* Student Information */}
            <div className="grid grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="text-lg font-semibold text-edu-secondary mb-4 border-b border-gray-300 pb-2">
                  Student Information
                </h3>
                <div className="space-y-2">
                  <p><span className="font-medium">Name:</span> {student.firstName} {student.lastName}</p>
                  <p><span className="font-medium">Student ID:</span> {student.studentId}</p>
                  <p><span className="font-medium">Grade Level:</span> {student.grade}</p>
                  <p><span className="font-medium">Section:</span> {student.section}</p>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-edu-secondary mb-4 border-b border-gray-300 pb-2">
                  Term Information
                </h3>
                <div className="space-y-2">
                  <p><span className="font-medium">Term:</span> Current Term</p>
                  <p><span className="font-medium">Date Issued:</span> {new Date().toLocaleDateString()}</p>
                  <p><span className="font-medium">Overall GPA:</span> {gpa}</p>
                </div>
              </div>
            </div>

            {/* Grades Table */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-edu-secondary mb-4 border-b border-gray-300 pb-2">
                Academic Performance
              </h3>
              <table className="w-full border border-gray-300">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border border-gray-300 px-4 py-3 text-left font-medium">Subject</th>
                    <th className="border border-gray-300 px-4 py-3 text-center font-medium">Teacher</th>
                    <th className="border border-gray-300 px-4 py-3 text-center font-medium">Grade (%)</th>
                    <th className="border border-gray-300 px-4 py-3 text-center font-medium">Letter</th>
                    <th className="border border-gray-300 px-4 py-3 text-center font-medium">GPA Points</th>
                  </tr>
                </thead>
                <tbody>
                  {grades.map((grade, index) => (
                    <tr key={index}>
                      <td className="border border-gray-300 px-4 py-3">{grade.subject.name}</td>
                      <td className="border border-gray-300 px-4 py-3 text-center">
                        {grade.teacher ? `${grade.teacher.firstName} ${grade.teacher.lastName}` : 'N/A'}
                      </td>
                      <td className="border border-gray-300 px-4 py-3 text-center font-semibold">
                        {Math.round(grade.finalGrade)}%
                      </td>
                      <td className="border border-gray-300 px-4 py-3 text-center font-semibold">
                        {grade.letterGrade}
                      </td>
                      <td className="border border-gray-300 px-4 py-3 text-center">
                        {gradePoints[grade.letterGrade] || 0}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-gray-100 font-semibold">
                    <td className="border border-gray-300 px-4 py-3" colSpan={2}>TERM GPA</td>
                    <td className="border border-gray-300 px-4 py-3 text-center">
                      {grades.length > 0 
                        ? Math.round(grades.reduce((sum, g) => sum + g.finalGrade, 0) / grades.length) + '%'
                        : 'N/A'
                      }
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-center">-</td>
                    <td className="border border-gray-300 px-4 py-3 text-center">{gpa}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="grid grid-cols-2 gap-8 pt-8 border-t border-gray-300">
              <div>
                <p className="text-sm"><span className="font-medium">Principal:</span> Dr. Sarah Wilson</p>
                <p className="text-sm"><span className="font-medium">Date Issued:</span> {new Date().toLocaleDateString()}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Lincoln High School</p>
                <p className="text-sm text-gray-600">123 Education Blvd, Academic City, AC 12345</p>
              </div>
            </div>
          </div>
        </div>

        {/* Screen content (duplicate for proper display) */}
        <div className="no-print bg-white p-8">
          <div className="border-2 border-gray-300 p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-edu-secondary mb-2">Lincoln High School</h1>
              <p className="text-lg text-gray-600">Official Report Card</p>
              <p className="text-sm text-gray-500">Academic Year 2024-2025 • Current Term</p>
            </div>

            {/* Student Information */}
            <div className="grid grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="text-lg font-semibold text-edu-secondary mb-4 border-b border-gray-300 pb-2">
                  Student Information
                </h3>
                <div className="space-y-2">
                  <p><span className="font-medium">Name:</span> {student.firstName} {student.lastName}</p>
                  <p><span className="font-medium">Student ID:</span> {student.studentId}</p>
                  <p><span className="font-medium">Grade Level:</span> {student.grade}</p>
                  <p><span className="font-medium">Section:</span> {student.section}</p>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-edu-secondary mb-4 border-b border-gray-300 pb-2">
                  Term Information
                </h3>
                <div className="space-y-2">
                  <p><span className="font-medium">Term:</span> Current Term</p>
                  <p><span className="font-medium">Date Issued:</span> {new Date().toLocaleDateString()}</p>
                  <p><span className="font-medium">Overall GPA:</span> {gpa}</p>
                </div>
              </div>
            </div>

            {/* Grades Table */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-edu-secondary mb-4 border-b border-gray-300 pb-2">
                Academic Performance
              </h3>
              <table className="w-full border border-gray-300">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border border-gray-300 px-4 py-3 text-left font-medium">Subject</th>
                    <th className="border border-gray-300 px-4 py-3 text-center font-medium">Teacher</th>
                    <th className="border border-gray-300 px-4 py-3 text-center font-medium">Grade (%)</th>
                    <th className="border border-gray-300 px-4 py-3 text-center font-medium">Letter</th>
                    <th className="border border-gray-300 px-4 py-3 text-center font-medium">GPA Points</th>
                  </tr>
                </thead>
                <tbody>
                  {grades.map((grade, index) => (
                    <tr key={index}>
                      <td className="border border-gray-300 px-4 py-3">{grade.subject.name}</td>
                      <td className="border border-gray-300 px-4 py-3 text-center">
                        {grade.teacher ? `${grade.teacher.firstName} ${grade.teacher.lastName}` : 'N/A'}
                      </td>
                      <td className="border border-gray-300 px-4 py-3 text-center font-semibold">
                        {Math.round(grade.finalGrade)}%
                      </td>
                      <td className="border border-gray-300 px-4 py-3 text-center font-semibold">
                        {grade.letterGrade}
                      </td>
                      <td className="border border-gray-300 px-4 py-3 text-center">
                        {gradePoints[grade.letterGrade] || 0}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-gray-100 font-semibold">
                    <td className="border border-gray-300 px-4 py-3" colSpan={2}>TERM GPA</td>
                    <td className="border border-gray-300 px-4 py-3 text-center">
                      {grades.length > 0 
                        ? Math.round(grades.reduce((sum, g) => sum + g.finalGrade, 0) / grades.length) + '%'
                        : 'N/A'
                      }
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-center">-</td>
                    <td className="border border-gray-300 px-4 py-3 text-center">{gpa}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="grid grid-cols-2 gap-8 pt-8 border-t border-gray-300">
              <div>
                <p className="text-sm"><span className="font-medium">Principal:</span> Dr. Sarah Wilson</p>
                <p className="text-sm"><span className="font-medium">Date Issued:</span> {new Date().toLocaleDateString()}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Lincoln High School</p>
                <p className="text-sm text-gray-600">123 Education Blvd, Academic City, AC 12345</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
