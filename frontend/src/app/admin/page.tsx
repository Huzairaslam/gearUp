export default function AdminHomePage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Admin</h1>
      <p className="text-sm text-zinc-400">
        Manage inventory, services, operating hours, mechanic capacity, and review bookings.
      </p>
      <ul className="list-disc space-y-2 pl-6 text-sm text-zinc-300">
        <li>Use JWT from login — token stored in this browser only.</li>
        <li>API docs: backend <code className="text-amber-200">/api/docs</code></li>
      </ul>
    </div>
  );
}
