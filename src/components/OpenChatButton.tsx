"use client";

export default function OpenChatButton({
  className = "btn btn-primary",
  children = "Ask AI Print Cost Advisor",
  prompt,
}: {
  className?: string;
  children?: React.ReactNode;
  prompt?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        window.dispatchEvent(
          new CustomEvent("opc:open-chat", { detail: { prompt } })
        );
      }}
      className={className}
    >
      {children}
    </button>
  );
}
