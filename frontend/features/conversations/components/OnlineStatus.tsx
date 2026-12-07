interface OnlineStatusProps {
  isOnline: boolean;
}

export default function OnlineStatus({
  isOnline,
}: OnlineStatusProps) {
  return (
    <span className="inline-flex items-center gap-2 text-xs">
      <span
        className={`size-2 rounded-full ${
          isOnline ? "bg-green-500" : "bg-muted-foreground"
        }`}
      />

      {isOnline ? "Online" : "Offline"}
    </span>
  );
}