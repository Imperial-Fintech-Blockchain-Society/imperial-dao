import { Button } from "@/components/ui";
export default function NotFound() {
  return (
    <section className="container not-found">
      <h1>Page not found</h1>
      <p>This page doesn’t exist.</p>
      <Button href="/">Back to ImperialDAO</Button>
    </section>
  );
}
