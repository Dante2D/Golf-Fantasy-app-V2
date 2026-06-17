interface Entry {
  username: string;
  score: number;
}

export default function LeaderboardTable({
  entries,
}: {
  entries: Entry[];
}) {
  return (
    <table className="w-full border">
      <thead>
        <tr className="bg-gray-100">
          <th className="p-2">Rank</th>
          <th className="p-2">Player</th>
          <th className="p-2">Score</th>
        </tr>
      </thead>

      <tbody>
        {entries.map((entry, index) => (
          <tr
            key={entry.username}
            className="border-t"
          >
            <td className="p-2">
              {index + 1}
            </td>
            <td className="p-2">
              {entry.username}
            </td>
            <td className="p-2">
              {entry.score}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}