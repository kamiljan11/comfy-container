import type { ReactNode } from "react";

/** The shared shell of the pages that only tell the reader something: 404 and the error screen. */
export function MessagePage({
  code,
  title,
  text,
  children,
}: {
  code?: string;
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <main className="svc-page msg-page">
      <div className="container">
        {code && <span className="svc-eyebrow">{code}</span>}
        <h1 className="msg-h1">{title}</h1>
        <p className="svc-lead">{text}</p>
        {children}
      </div>
    </main>
  );
}
