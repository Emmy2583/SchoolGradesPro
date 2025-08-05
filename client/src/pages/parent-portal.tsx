import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Search, User, BookOpen, Trophy, Printer } from "lucide-react";
import ReportCard from "@/components/report-card";

export default function ParentPortal() {
  const { toast } = useToast();
  const [searchForm, setSearchForm] = useState({
    studentId: '',
    studentName: ''
  });
  const [searchSubmitted, setSearchSubmitted] = useState(false);
  const [showReportCard, setShowReportCard] = useState(false);

  const { data: student, isLoading: studentLoading, error } = useQuery({
    queryKey: ["/api/students/search", searchForm.studentId, searchForm.studentName],
    enabled: searchSubmitted && searchForm.studentId && searchForm.studentName,
    retry: false,
  });

  const { data: grades, isLoading: gradesLoading } = useQuery({
    queryKey: ["/api/grades/student", student?.id],
    enabled: !!student?.id,
    retry: false,
  });

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!searchForm.studentId || !searchForm.studentName) {
      toast({
        title: "Missing Information",
        description: "Please enter both Student ID and full name",
        variant: "destructive",
      });
      return;
    }

    setSearchSubmitted(true);
  };

  const calculateGPA = (subjectGrades: any[]) => {
    if (!subjectGrades || subjectGrades.length === 0) return 0;
    
    const gradePoints: { [key: string]: number } = {
      'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7,
      'C+': 2.3, 'C': 2.0, 'C-': 1.7, 'D+': 1.3, 'D': 1.0, 'F': 0
    };

    const totalPoints = subjectGrades.reduce((sum, grade) => {
      const letterGrade = getLetterGrade(parseFloat(grade.score));
      return sum + (gradePoints[letterGrade] || 0);
    }, 0);

    return (totalPoints / subjectGrades.length).toFixed(1);
  };

  const getLetterGrade = (score: number): string => {
    if (score >= 97) return 'A+';
    if (score >= 93) return 'A';
    if (score >= 90) return 'A-';
    if (score >= 87) return 'B+';
    if (score >= 83) return 'B';
    if (score >= 80) return 'B-';
    if (score >= 77) return 'C+';
    if (score >= 73) return 'C';
    if (score >= 70) return 'C-';
    if (score >= 67) return 'D+';
    if (score >= 65) return 'D';
    return 'F';
  };

  // Group grades by subject for final term averages
  const subjectAverages = grades?.reduce((acc: any, grade: any) => {
    const subjectName = grade.subject?.name;
    if (!subjectName) return acc;

    if (!acc[subjectName]) {
      acc[subjectName] = {
        subject: grade.subject,
        teacher: grade.teacher,
        scores: [],
        totalScore: 0,
        count: 0
      };
    }

    acc[subjectName].scores.push(parseFloat(grade.score));
    acc[subjectName].totalScore += parseFloat(grade.score);
    acc[subjectName].count += 1;

    return acc;
  }, {});

  const finalGrades = Object.keys(subjectAverages || {}).map(subjectName => {
    const data = subjectAverages[subjectName];
    const average = data.totalScore / data.count;
    return {
      ...data,
      finalGrade: average,
      letterGrade: getLetterGrade(average)
    };
  });

  const overallGPA = calculateGPA(finalGrades);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-edu-primary rounded-lg flex items-center justify-center mr-3">
                <GraduationCap className="text-white" size={20} />
              </div>
              <h1 className="text-xl font-bold text-edu-secondary">EduManage - Parent Portal</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, Parent</span>
              <Button 
                variant="ghost" 
                onClick={() => window.location.href = '/'}
                className="text-gray-600 hover:text-gray-800"
              >
                Back to Home
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-edu-secondary mb-2">Student Grade Portal</h2>
          <p className="text-gray-600">Search for your child's grades and academic progress</p>
        </div>

        {/* Search Form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Search Student Records</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Student ID</label>
                  <Input 
                    placeholder="Enter student ID (e.g., STU001)"
                    value={searchForm.studentId}
                    onChange={(e) => setSearchForm(prev => ({ ...prev, studentId: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Student Full Name</label>
                  <Input 
                    placeholder="Enter student's full name"
                    value={searchForm.studentName}
                    onChange={(e) => setSearchForm(prev => ({ ...prev, studentName: e.target.value }))}
                  />
                </div>
              </div>
              <Button type="submit" className="bg-edu-primary hover:bg-blue-700" disabled={studentLoading}>
                <Search className="mr-2" size={16} />
                {studentLoading ? 'Searching...' : 'Search Grades'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Error Message */}
        {error && (
          <Card className="mb-8">
            <CardContent className="p-6">
              <p className="text-center text-red-600">
                Student not found or name does not match. Please check the Student ID and full name.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Student Results */}
        {student && !studentLoading && (
          <div className="space-y-6">
            {/* Student Info */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-edu-primary rounded-full flex items-center justify-center">
                    <User className="text-white text-xl" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-edu-secondary">
                      {student.firstName} {student.lastName}
                    </h3>
                    <p className="text-gray-600">Student ID: {student.studentId} • {student.grade}{student.section}</p>
                    <p className="text-sm text-gray-500">Current Term</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Trophy className="text-edu-accent text-xl" />
                    </div>
                    <h4 className="text-lg font-semibold text-edu-secondary">Overall GPA</h4>
                    <p className="text-3xl font-bold text-edu-accent">{overallGPA}</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <BookOpen className="text-edu-primary text-xl" />
                    </div>
                    <h4 className="text-lg font-semibold text-edu-secondary">Subjects</h4>
                    <p className="text-3xl font-bold text-edu-primary">{finalGrades.length}</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Trophy className="text-yellow-600 text-xl" />
                    </div>
                    <h4 className="text-lg font-semibold text-edu-secondary">Avg. Grade</h4>
                    <p className="text-3xl font-bold text-yellow-600">
                      {finalGrades.length > 0 
                        ? Math.round(finalGrades.reduce((sum, g) => sum + g.finalGrade, 0) / finalGrades.length) + '%'
                        : 'N/A'
                      }
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Final Term Grades */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Final Term Grades</CardTitle>
                  <p className="text-sm text-gray-600">Current Term - Final calculated grades</p>
                </div>
                <Button 
                  onClick={() => setShowReportCard(true)}
                  className="bg-edu-primary hover:bg-blue-700"
                >
                  <Printer className="mr-2" size={16} />
                  Print Report Card
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                {gradesLoading ? (
                  <div className="p-8 text-center text-gray-500">Loading grades...</div>
                ) : finalGrades.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">No grades found for this student.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Subject</th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Teacher</th>
                          <th className="px-6 py-4 text-center text-sm font-medium text-gray-700">Final Grade (%)</th>
                          <th className="px-6 py-4 text-center text-sm font-medium text-gray-700">Letter Grade</th>
                          <th className="px-6 py-4 text-center text-sm font-medium text-gray-700">GPA Points</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {finalGrades.map((grade: any, index: number) => {
                          const gradePoints: { [key: string]: number } = {
                            'A+': 4.0, 'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7,
                            'C+': 2.3, 'C': 2.0, 'C-': 1.7, 'D+': 1.3, 'D': 1.0, 'F': 0
                          };

                          return (
                            <tr key={index} className="hover:bg-gray-50">
                              <td className="px-6 py-4">
                                <div className="flex items-center">
                                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                                    <BookOpen className="text-edu-primary" size={16} />
                                  </div>
                                  <span className="font-medium text-edu-secondary">{grade.subject.name}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-900">
                                {grade.teacher ? `${grade.teacher.firstName} ${grade.teacher.lastName}` : 'N/A'}
                              </td>
                              <td className="px-6 py-4 text-center">
                                <span className="text-lg font-semibold text-edu-secondary">
                                  {Math.round(grade.finalGrade)}%
                                </span>
                              </td>
                              <td className="px-6 py-4 text-center">
                                <Badge 
                                  variant={grade.letterGrade.startsWith('A') ? "default" : 
                                          grade.letterGrade.startsWith('B') ? "secondary" : "outline"}
                                >
                                  {grade.letterGrade}
                                </Badge>
                              </td>
                              <td className="px-6 py-4 text-center text-lg font-semibold text-edu-secondary">
                                {gradePoints[grade.letterGrade] || 0}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Report Card Modal */}
      <ReportCard 
        open={showReportCard} 
        onOpenChange={setShowReportCard}
        student={student}
        grades={finalGrades}
        gpa={overallGPA}
      />
    </div>
  );
}
