
import { FiTool } from "react-icons/fi";

export default function DashboardLoading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
      
      {/* Spinner */}
      <div className="relative flex items-center justify-center">
        <div className="w-20 h-20 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin"></div>

        <div className="absolute flex items-center justify-center w-12 h-12 rounded-full bg-blue-600 text-white">
          <FiTool size={23} />
        </div>
      </div>

      {/* Loading Text */}
      <h2 className="mt-6 text-xl font-bold text-slate-800">
        FixMate
      </h2>

      <p className="mt-2 text-sm text-slate-500 animate-pulse">
        Loading your dashboard...
      </p>

      {/* Loading Dots */}
      <div className="flex gap-2 mt-4">
        <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce"></span>
        <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:150ms]"></span>
        <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:300ms]"></span>
      </div>
    </div>
  );
}
