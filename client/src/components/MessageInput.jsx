import { useState } from "react";
import { Send } from "lucide-react";

export default function MessageInput({ onSend, onTyping, disabled = false }) {
  const [text, setText] = useState("");

  const submit = () => {
    if (disabled || !text.trim()) return;
    onSend(text.trim());
    setText("");
  };

  return (
    <form
      className="flex items-end gap-2 border-t border-slate-200 p-3"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <textarea
        value={text}
        onChange={(event) => {
          setText(event.target.value.slice(0, 2000));
          onTyping?.();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            submit();
          }
        }}
        rows={1}
        maxLength={2000}
        placeholder="Write a message..."
        aria-label="Message"
        className="input max-h-32 min-h-11 resize-y"
        disabled={disabled}
      />
      <button
        type="submit"
        disabled={disabled || !text.trim()}
        aria-label="Send message"
        className="btn-primary !h-11 !w-11 !shrink-0 !px-0"
      >
        <Send size={17} />
      </button>
    </form>
  );
}
