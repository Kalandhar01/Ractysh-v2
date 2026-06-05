import { WelcomeNewsletterEmail } from "../WelcomeNewsletterEmail";

export default function WelcomeNewsletterPreview() {
  return (
    <WelcomeNewsletterEmail
      name="Ractysh Subscriber"
      email="subscriber@example.com"
      websiteUrl="http://localhost:3000"
      unsubscribeUrl="http://localhost:3000/newsletter/unsubscribe?email=subscriber%40example.com"
    />
  );
}
