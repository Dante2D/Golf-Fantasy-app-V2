export default function Navbar() {
  return (
    <nav className="bg-green-800 text-white p-4">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <h1 className="font-bold text-xl">
          Fantasy Golf
        </h1>

        <div className="space-x-6">
          <a href="/">Home</a>
          <a href="/tournament">Tournament</a>
          <a href="/leaderboard">Leaderboard</a>
          <a href="/login">Login</a>
        </div>
      </div>
    </nav>
  );
}