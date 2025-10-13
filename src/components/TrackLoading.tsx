// components/TrackLoading.tsx
export default function TrackLoading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
      <h2 className="mt-6 text-2xl font-bold animate-pulse">
        Loading Track...
      </h2>

      <div className="flex space-x-2 mt-6">
        <div className="w-2 h-6 bg-indigo-500 animate-bounce"></div>
        <div className="w-2 h-8 bg-indigo-400 animate-bounce delay-200"></div>
        <div className="w-2 h-4 bg-indigo-300 animate-bounce delay-400"></div>
      </div>
    </div>
  );
}
