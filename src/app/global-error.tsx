"use client";
import { visitorClasses } from "@/components/visitor-fonts";
import PageError from "@/components/Visitor/Lost/error-boundary";
import "./globals.css";

/** O próprio layout quebrou (por exemplo, a API fora do ar): esta página traz o `<html>` dela. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html className={visitorClasses}>
      <body className="antialiased">
        <title>500 | Wallace Santana</title>
        <main className="overflow-x-clip px-6" style={{ marginTop: 0 }}><PageError error={error} /></main>
      </body>
    </html>
  );
}
