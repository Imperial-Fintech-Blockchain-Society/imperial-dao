import { Button, Label } from "@/components/ui";
export default function NotFound() {
  return (
    <section className="container not-found">
      <Label>404 / UNCHARTED TERRITORY</Label>
      <h1>
        This idea hasn’t
        <br />
        been built yet.
      </h1>
      <p>Let’s get you back to the society.</p>
      <Button href="/">Back to ImperialDAO</Button>
    </section>
  );
}
