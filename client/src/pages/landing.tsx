import { GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-edu-primary to-blue-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-edu-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="text-white text-2xl" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-edu-secondary mb-2">EduManage</h1>
          <p className="text-gray-600">School Management System</p>
        </div>

        <div className="space-y-4">
          <Button 
            onClick={() => window.location.href = '/api/login'}
            className="w-full bg-edu-primary text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition duration-200"
          >
            Sign In
          </Button>
          
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-4">Or access as a parent</p>
            <Button 
              onClick={() => window.location.href = '/parent'}
              variant="outline"
              className="w-full"
            >
              Parent Portal
            </Button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <a href="#" className="text-edu-primary hover:underline text-sm">Need Help?</a>
        </div>
      </div>
    </div>
  );
}
