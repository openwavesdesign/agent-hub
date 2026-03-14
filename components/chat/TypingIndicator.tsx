export default function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 px-4 py-2">
      <div className="flex max-w-[80%] items-center gap-2 rounded-2xl rounded-bl-sm border border-[#1a2540] bg-[#1a2540] px-4 py-3">
        <span className="text-xs text-[#6677aa]">Thinking</span>
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#4477aa]"
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
