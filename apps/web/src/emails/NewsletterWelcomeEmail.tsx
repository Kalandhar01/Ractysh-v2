import { Button, Heading, Hr, Section, Text } from "@react-email/components";
import { render } from "@react-email/render";
import type { CSSProperties } from "react";
import { EmailLayout } from "./EmailLayout";
import {
  getRactyshNewsletterEmailBrand,
  newsletterWelcomeSubject,
  ractyshEmailPalette,
  type RactyshEmailBrand
} from "./branding";

interface NewsletterWelcomeEmailProps {
  brand?: RactyshEmailBrand;
}

const palette = ractyshEmailPalette;
const fontSans = "Arial, Helvetica, sans-serif";
const fontSerif = "Georgia, 'Times New Roman', serif";

const coverageItems = ["Architecture", "Construction", "Real Estate", "Import & Export", "OTC Exchange"];
const benefitItems = [
  "Enterprise project insights",
  "Market intelligence",
  "Industry trends",
  "Global trade updates",
  "Ecosystem announcements",
  "Executive perspectives"
];

const styles = {
  paragraph: {
    margin: "0 0 18px",
    color: palette.muted,
    fontFamily: fontSans,
    fontSize: "15px",
    lineHeight: "27px"
  } satisfies CSSProperties,
  lead: {
    margin: "0 0 20px",
    color: palette.ink,
    fontFamily: fontSerif,
    fontSize: "21px",
    fontWeight: 700,
    lineHeight: "31px"
  } satisfies CSSProperties,
  panel: {
    margin: "28px 0",
    padding: "26px",
    border: `1px solid ${palette.goldSoft}`,
    borderRadius: "14px",
    backgroundColor: palette.paper
  } satisfies CSSProperties,
  panelTitle: {
    margin: "0 0 16px",
    color: palette.ink,
    fontFamily: fontSerif,
    fontSize: "22px",
    fontWeight: 700,
    lineHeight: "28px"
  } satisfies CSSProperties,
  item: {
    margin: "0 0 11px",
    color: palette.ink,
    fontFamily: fontSans,
    fontSize: "14px",
    fontWeight: 700,
    lineHeight: "22px"
  } satisfies CSSProperties,
  marker: {
    color: palette.gold,
    fontWeight: 700
  } satisfies CSSProperties,
  ctaWrap: {
    margin: "32px 0 4px",
    textAlign: "center"
  } satisfies CSSProperties,
  cta: {
    display: "inline-block",
    padding: "15px 26px",
    borderRadius: "8px",
    backgroundColor: palette.red,
    color: palette.ivory,
    fontFamily: fontSans,
    fontSize: "13px",
    fontWeight: 700,
    letterSpacing: "0.08em",
    lineHeight: "18px",
    textDecoration: "none",
    textTransform: "uppercase"
  } satisfies CSSProperties
};

export function NewsletterWelcomeEmail({ brand = getRactyshNewsletterEmailBrand() }: NewsletterWelcomeEmailProps) {
  return (
    <EmailLayout
      brand={brand}
      eyebrow="Enterprise Intelligence Network"
      headerDeskLabel="Enterprise Intelligence Network"
      preview="Welcome to the Ractysh Enterprise Ecosystem."
      title="Welcome to the Ractysh Enterprise Ecosystem."
    >
      <Text style={styles.lead}>Welcome to the Ractysh Enterprise Ecosystem.</Text>
      <Text style={styles.paragraph}>
        You are now connected to a private stream of enterprise intelligence covering:
      </Text>

      <Section style={styles.panel}>
        {coverageItems.map((item) => (
          <Text key={item} style={styles.item}>
            <span style={styles.marker}>{"\u2022"}</span> {item}
          </Text>
        ))}
      </Section>

      <Text style={styles.paragraph}>
        You&apos;ll receive strategic insights, project intelligence, ecosystem updates and future announcements from across the Ractysh
        network.
      </Text>
      <Text style={styles.paragraph}>This is not a promotional mailing list.</Text>
      <Text style={styles.paragraph}>
        It is an enterprise communication channel designed for professionals, investors, operators and decision makers.
      </Text>

      <Section style={styles.panel}>
        <Heading as="h2" style={styles.panelTitle}>
          Premium benefits
        </Heading>
        {benefitItems.map((item) => (
          <Text key={item} style={styles.item}>
            <span style={styles.marker}>{"\u2713"}</span> {item}
          </Text>
        ))}
      </Section>

      <Section style={styles.ctaWrap}>
        <Button href={brand.homepageUrl} style={styles.cta}>
          Explore Ractysh
        </Button>
      </Section>

      <Hr style={{ margin: "34px 0 0", borderColor: palette.goldSoft }} />
    </EmailLayout>
  );
}

export async function renderNewsletterWelcomeEmail(brand: RactyshEmailBrand) {
  const component = <NewsletterWelcomeEmail brand={brand} />;
  const [html, text] = await Promise.all([
    render(component, { pretty: true }),
    render(component, { plainText: true })
  ]);

  return {
    html,
    text,
    subject: newsletterWelcomeSubject
  };
}
