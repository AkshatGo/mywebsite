import type { Metadata } from "next";

import { ContactSection } from "@/components/contact/ContactSection";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Akshat Godika about engineering work, research collaborations and experiments.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        index="C"
        label="Contact"
        title="Open channel."
        lede={
          <p>
            The shortest path is the one that currently exists. Everything listed
            here is reachable today; nothing else is implied.
          </p>
        }
      />
      <ContactSection />
    </>
  );
}
