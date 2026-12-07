interface TypingIndicatorProps {
  isTyping: boolean;
  name?: string;
}

export default function TypingIndicator({
  isTyping,
  name = "Someone",
}: TypingIndicatorProps) {
  if (!isTyping) return null;

  return (
    <p className="px-4 py-2 text-xs italic text-muted-foreground">
      {name} is typing...
    </p>
  );
}