interface TournamentCardProps {
  name: string;
  startDate: string;
}

export default function TournamentCard({
  name,
  startDate,
}: TournamentCardProps) {
  return (
    <div className="border rounded-lg p-4 shadow-md">
      <h2 className="text-xl font-bold">
        {name}
      </h2>

      <p className="text-gray-500">
        Starts: {startDate}
      </p>

      <button className="mt-4 bg-green-700 text-white px-4 py-2 rounded">
        Make Picks
      </button>
    </div>
  );
}