export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100 flex flex-col items-center justify-center">
      <h1 className="text-6xl font-bold text-red-600">
        KindLedger
      </h1>

      <p className="mt-4 text-gray-600 text-xl">
        Smart Accounting for Your Business
      </p>

      <button className="mt-10 bg-black text-white px-8 py-3 rounded-xl hover:bg-gray-800">
        Login
      </button>

      <p className="mt-8 text-gray-500">
        Version 0.1
      </p>
    </main>
  );
}