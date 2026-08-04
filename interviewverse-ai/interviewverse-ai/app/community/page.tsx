import { Users } from "lucide-react";

export const metadata = { title: "Community" };

export default function CommunityPage() {
  return (
    <div className="p-6 md:p-10 max-w-2xl mx-auto text-center py-24">
      <Users className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
      <h1 className="text-2xl font-bold tracking-tight mb-2">Community — coming soon</h1>
      <p className="text-sm text-muted-foreground max-w-md mx-auto">
        The discussion forum and interview-experience sharing feature has its database schema
        ready (see <code className="text-xs">support_tickets</code> and <code className="text-xs">activity_logs</code> in
        the migrations) but the UI hasn't been built yet. Ask for it next and it'll be built the
        same way as everything else here — real, not a mockup.
      </p>
    </div>
  );
}
