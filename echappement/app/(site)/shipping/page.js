import Link from "next/link";
import { ReadingPage, Rows } from "@/components/layout/reading-page";
import { getSettings } from "@/services/settings";
import { MAX_PER_ITEM } from "@/services/shop";
import { formatPriceExact } from "@/lib/format";

export const metadata = {
  title: "Delivery and returns",
  description: "How an order works at Échappement: reservation, payment with an advisor, insured delivery, cancellation and returns.",
};

function deliveryFee({ shippingFlatCents: flat, freeShippingThresholdCents: free, currency }) {
  if (!flat) return "Complimentary on every order.";
  const fee = `${formatPriceExact(flat, currency)} per order`;
  return free ? `${fee}, complimentary from ${formatPriceExact(free, currency)}.` : `${fee}.`;
}

export default async function ShippingPage() {
  const s = await getSettings();
  const sections = [
    {
      id: "demo",
      title: "First, the honest part",
      body: <p>This is a demonstration boutique. You can place an order and follow it in your account, but nothing is charged and no watch is sent. The page below describes how the service is designed to work.</p>,
    },
    {
      id: "order",
      title: "From order to wrist",
      body: (
        <Rows
          rows={[
            ["Reservation", `Checkout sets the watches aside in your name. You can reserve up to ${MAX_PER_ITEM} of any reference.`],
            ["Conversation", "A client advisor contacts you within one business day to confirm the details, sizing included."],
            ["Payment", "By bank transfer or in the boutique. The website never asks for a card number."],
            ["Delivery", "The watch is checked, sized and sent insured for its full value, to be signed for by you."],
          ]}
        />
      ),
    },
    {
      id: "delivery",
      title: "Delivery",
      body: (
        <Rows
          rows={[
            ["Cost", deliveryFee(s)],
            ["Progress", "Your account shows each step: awaiting payment, paid, being prepared, shipped, delivered."],
            ["Handover", "Someone must sign for the parcel. It is never left at a door or with a neighbour."],
            ["Collection", `You can collect from the salon instead. ${s.hours}.`],
          ]}
        />
      ),
    },
    {
      id: "cancel",
      title: "Changing your mind",
      body: (
        <>
          <p>
            Until payment is confirmed you can cancel an order yourself, in one step, from <Link href="/account" className="link link-static text-ivory">your account</Link>. The watches go back into stock at once.
          </p>
          <p>
            After that, <Link href="/contact?subject=Changing%20an%20order" className="link link-static text-ivory">write to an advisor</Link>, who can stop an order that has not left the building.
          </p>
        </>
      ),
    },
    {
      id: "returns",
      title: "Returns",
      body: (
        <>
          <p>An unworn watch can come back within 14 days of delivery, with its box, papers and protective films. Tell your advisor first and they will arrange insured collection. The refund follows once the watch has been inspected.</p>
          <p>Pieces engraved or altered at your request cannot be returned, unless something is wrong with them.</p>
        </>
      ),
    },
  ];
  return (
    <ReadingPage
      intro={{
        eyebrow: "Client services",
        title: "Delivery and returns",
        lede: "Buying a fine watch should feel like a conversation. Here is each step, from reservation to the day it reaches you.",
        crumbs: [{ label: "Home", href: "/" }, { label: "Delivery and returns" }],
      }}
      sections={sections}
    />
  );
}
