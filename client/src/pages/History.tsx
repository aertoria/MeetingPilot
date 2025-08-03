import { useQuery } from "@tanstack/react-query";

export default function History() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-xl font-medium text-gray-900">Meeting History</h1>
          </div>
          <div className="p-6">
            <div className="text-center text-gray-500 py-12">
              <p>Meeting history will appear here</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}