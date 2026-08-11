export default function Header() {
  return (
    <header className="flex items-center justify-between bg-white p-4 shadow sm:p-5">
      <h1 className="text-lg font-bold text-red-700 sm:text-2xl">
        KindLedger POS
      </h1>

      <div className="hidden font-semibold sm:block">
        Welcome 👋
      </div>
    </header>
  );
}
