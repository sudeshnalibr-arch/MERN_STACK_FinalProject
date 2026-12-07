
interface ReadReceiptProps {
  isRead: boolean;
}

export default function ReadReceipt({ isRead }: ReadReceiptProps) {
  return (
    <span
      className="text-xs font-semibold text-primary-foreground"
      title={isRead ? "Read by recipient" : "Sent"}
      aria-label={isRead ? "Read" : "Sent"}
    >
      {isRead ? "✓✓" : "✓"}
    </span>
  );
}
