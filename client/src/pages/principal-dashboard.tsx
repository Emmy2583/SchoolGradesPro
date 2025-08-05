import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GraduationCap, Users, Presentation, Calendar, FileText, Plus, Search, Edit, Eye } from "lucide-react";
import AddStudentModal from "@/components/add-student-modal";
import AddTermModal from "@/components/add-term-modal";

export default function PrincipalDashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showAddTerm, setShowAddTerm] = useState(false);

  // Redirect if not authenticated or not principal
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'principal')) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  const { data: students, isLoading: studentsLoading } = useQuery({
    queryKey: ["/api/students"],
    retry: false,
  });

  const { data: terms, isLoading: termsLoading } = useQuery({
    queryKey: ["/api/terms"],
    retry: false,
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/stats/overview"],
    retry: false,
  });

  if (isLoading || !isAuthenticated || user?.role !== 'principal') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 bg-edu-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="text-white text-2xl" />
          </div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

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
              <h1 className="text-xl font-bold text-edu-secondary">EduManage</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, Principal {user?.firstName || 'User'}</span>
              <Button 
                variant="ghost" 
                onClick={() => window.location.href = '/api/logout'}
                className="text-red-600 hover:text-red-800"
              >
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-edu-secondary mb-2">Principal Dashboard</h2>
          <p className="text-gray-600">Manage your school's academic operations</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Students</p>
                  <p className="text-2xl font-bold text-edu-secondary">{stats?.totalStudents || 0}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users className="text-edu-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Active Terms</p>
                  <p className="text-2xl font-bold text-edu-secondary">{stats?.totalTerms || 0}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Calendar className="text-edu-accent" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Current Term</p>
                  <p className="text-lg font-bold text-edu-secondary">{stats?.activeTerm || 'None'}</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Calendar className="text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Reports</p>
                  <p className="text-2xl font-bold text-edu-secondary">-</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <FileText className="text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="students" className="space-y-6">
          <TabsList>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="terms">Terms</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="students" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-bold text-edu-secondary">Student Management</h3>
                <p className="text-gray-600">Add and manage student records</p>
              </div>
              <Button onClick={() => setShowAddStudent(true)} className="bg-edu-primary hover:bg-blue-700">
                <Plus className="mr-2" size={16} />
                Add Student
              </Button>
            </div>

            {/* Search and Filter */}
            <Card>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Search Students</label>
                    <Input placeholder="Search by name or ID" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Grade Level</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="All Grades" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Grades</SelectItem>
                        <SelectItem value="9">Grade 9</SelectItem>
                        <SelectItem value="10">Grade 10</SelectItem>
                        <SelectItem value="11">Grade 11</SelectItem>
                        <SelectItem value="12">Grade 12</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="All Students" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Students</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Students Table */}
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Student ID</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Name</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Grade</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Contact</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Status</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-700">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {studentsLoading ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                            Loading students...
                          </td>
                        </tr>
                      ) : students?.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                            No students found. Add your first student!
                          </td>
                        </tr>
                      ) : (
                        students?.map((student: any) => (
                          <tr key={student.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 text-sm text-gray-900">{student.studentId}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">{student.firstName} {student.lastName}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">{student.grade}{student.section}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">{student.email}</td>
                            <td className="px-6 py-4">
                              <Badge variant={student.isActive ? "default" : "secondary"}>
                                {student.isActive ? "Active" : "Inactive"}
                              </Badge>
                            </td>
                            <td className="px-6 py-4 text-sm space-x-2">
                              <Button variant="ghost" size="sm">
                                <Edit size={16} />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <FileText size={16} />
                              </Button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="terms" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-bold text-edu-secondary">Academic Terms</h3>
                <p className="text-gray-600">Manage academic terms and semesters</p>
              </div>
              <Button onClick={() => setShowAddTerm(true)} className="bg-edu-primary hover:bg-blue-700">
                <Plus className="mr-2" size={16} />
                Add Term
              </Button>
            </div>

            {/* Terms Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {termsLoading ? (
                <Card>
                  <CardContent className="p-6">
                    <p className="text-center text-gray-500">Loading terms...</p>
                  </CardContent>
                </Card>
              ) : terms?.length === 0 ? (
                <Card>
                  <CardContent className="p-6">
                    <p className="text-center text-gray-500">No terms found. Add your first term!</p>
                  </CardContent>
                </Card>
              ) : (
                terms?.map((term: any) => (
                  <Card key={term.id}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-lg font-semibold text-edu-secondary">{term.name}</h4>
                        <Badge variant={term.isActive ? "default" : "secondary"}>
                          {term.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <div className="space-y-2 text-sm text-gray-600">
                        <p><Calendar className="inline mr-2" size={14} />
                          {new Date(term.startDate).toLocaleDateString()} - {new Date(term.endDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="mt-4 flex space-x-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="mr-1" size={14} />Edit
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Eye className="mr-1" size={14} />View
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="reports">
            <Card>
              <CardHeader>
                <CardTitle>Report Generation</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Report generation features will be implemented here.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Modals */}
      <AddStudentModal open={showAddStudent} onOpenChange={setShowAddStudent} />
      <AddTermModal open={showAddTerm} onOpenChange={setShowAddTerm} />
    </div>
  );
}
