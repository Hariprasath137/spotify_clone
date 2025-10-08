export default function Loading() {
  return (
    <main className="min-h-screen bg-yellow-500 text-white flex flex-col justify-center items-center">
      <div className="flex flex-col items-center space-y-6">
        <div className="w-20 h-20 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
        <h2 className="text-2xl font-bold animate-pulse">
          Loading Music World...
        </h2>
        <p className="text-indigo-200 text-sm">
          Fetching the best tracks for you 🎶
        </p>
      </div>
    </main>
  );
}
