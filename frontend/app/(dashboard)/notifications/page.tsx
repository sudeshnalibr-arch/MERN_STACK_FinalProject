import NotificationList from "@/features/notifications/components/NotificationList";

export default function NotificationsPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Notification History
        </h1>

        <p className="mt-2 text-muted-foreground">
          View updates about your applications, interviews, assessments, and messages.
        </p>
      </div>

      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <NotificationList />
      </section>
    </main>
  );
}