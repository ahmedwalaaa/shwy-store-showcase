import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { LegalPage } from "@/components/pages/LegalPage";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy policy"
      updated="October 2026"
      sections={[
        {
          title: "Information we collect",
          body: [
            "When you place an order, create a wishlist, subscribe to our newsletter or contact us, we collect the information you provide — such as your name, email address, shipping address and order details.",
            "We also collect limited technical data (like device type and pages visited) to keep the site secure and understand how it's used.",
          ],
        },
        {
          title: "How we use it",
          body: [
            `${brand.legalName} uses your information to process and deliver orders, provide customer support, send order updates, and — with your consent — send marketing emails you can unsubscribe from at any time.`,
          ],
        },
        {
          title: "Local storage",
          body: [
            "This site stores your bag, wishlist, theme preference and reviews you write in your browser's local storage. This data stays on your device and is not used for tracking.",
          ],
        },
        {
          title: "Sharing",
          body: [
            "We share information only with service providers who help us run the store (payment processing, shipping, email delivery) and only as needed to provide those services. We don't sell your personal information.",
          ],
        },
        {
          title: "Your choices",
          body: [
            `You can request access to, correction of, or deletion of your personal information at any time by emailing ${brand.contact.email}. You can unsubscribe from marketing emails using the link in any message.`,
          ],
        },
      ]}
    />
  );
}
