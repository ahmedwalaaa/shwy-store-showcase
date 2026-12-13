import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { LegalPage } from "@/components/pages/LegalPage";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of service"
      updated="October 2026"
      sections={[
        {
          title: "Agreement",
          body: [`By using this website and placing an order, you agree to these terms. They apply to all purchases from ${brand.legalName}.`],
        },
        {
          title: "Products & pricing",
          body: [
            "We do our best to display products and colours accurately, but screens vary. Prices are shown in the store currency and may change without notice. We reserve the right to correct errors and cancel orders affected by them.",
          ],
        },
        {
          title: "Orders & payment",
          body: [
            "Placing an order is an offer to buy. We may decline or cancel any order, for example due to stock, suspected fraud or pricing errors, in which case you will be refunded in full.",
          ],
        },
        {
          title: "Shipping & returns",
          body: [
            `Delivery times are estimates. Our return policy (${brand.shipping.returnWindowDays} days on eligible items) is set out on the Shipping & Returns page and forms part of these terms.`,
          ],
        },
        {
          title: "Intellectual property",
          body: [
            "All content on this site — including text, graphics, logos and imagery — belongs to us or our licensors and may not be reused without permission.",
          ],
        },
        {
          title: "Liability",
          body: [
            "To the extent permitted by law, we're not liable for indirect or consequential losses arising from your use of the site or products. Nothing in these terms limits your statutory consumer rights.",
          ],
        },
      ]}
    />
  );
}
