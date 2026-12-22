import Link from "next/link";
import { ReadingPage, Rows } from "@/components/layout/reading-page";

export const metadata = {
  title: "Care and servicing",
  description: "How to wind, set, clean and store a mechanical watch, what water resistance means, and when to have it serviced.",
};

const SECTIONS = [
  {
    id: "wear",
    title: "Every day",
    body: (
      <>
        <p>A mechanical watch likes to be worn. An automatic winds itself from the movement of your arm; a hand-wound watch asks for a minute of your morning. Turn the crown until you feel firm resistance, and stop there.</p>
        <p>Knocks do more harm than wear. Take the watch off for golf, tennis, hammering and mountain bikes: a sharp shock can bend a balance pivot thinner than a hair.</p>
      </>
    ),
  },
  {
    id: "setting",
    title: "Setting the time and date",
    body: (
      <>
        <p>Set the time by moving the hands forward. Before you change a date with the crown, bring the hands to about six o’clock in the morning. Between nine in the evening and three at night the calendar wheels are already engaged, and a quick correction can break a tooth.</p>
        <p>Many recent movements protect themselves against this. The maison’s manual will tell you; if you are not sure, use the six o’clock habit.</p>
      </>
    ),
  },
  {
    id: "water",
    title: "Water",
    body: (
      <>
        <p>The number on the dial is a laboratory pressure, reached slowly in still water. Swimming, jumping and temperature changes add to it, and gaskets age. Use the rating as a guide with a margin:</p>
        <Rows
          rows={[
            ["30 metres", "Rain and washing your hands. No swimming."],
            ["50 metres", "A short swim in calm water."],
            ["100 metres", "Swimming and snorkelling."],
            ["200 metres and more", "Diving, with the crown screwed down."],
          ]}
        />
        <p className="mt-6">Never open the crown or press a pusher under water. Rinse the watch in fresh water after the sea, and have its water resistance tested once a year if you swim with it.</p>
      </>
    ),
  },
  {
    id: "cleaning",
    title: "Cleaning",
    body: (
      <>
        <p>Metal bracelets and water-resistant cases can be washed with warm water, a drop of mild soap and a soft toothbrush. Rinse, then dry with a microfibre cloth. Check that the crown is closed first.</p>
        <p>Leather should stay dry. Wipe it with a soft cloth, let it rest a day between wearings, and expect to replace it every year or two.</p>
      </>
    ),
  },
  {
    id: "storage",
    title: "Storage and magnets",
    body: (
      <>
        <p>Keep a watch away from the magnets in phone cases, tablet covers, handbag clasps and loudspeakers. A magnetised balance spring can make a watch run many minutes fast a day. A watchmaker can demagnetise it in moments.</p>
        <p>A watch that is not worn can simply stop. If you leave it for months, wind it now and then so the oils move.</p>
      </>
    ),
  },
  {
    id: "service",
    title: "When to have it serviced",
    body: (
      <>
        <p>Oils dry and seals harden. Most makers advise a full service every five to ten years, depending on the movement and how you wear it. Go sooner if the watch gains or loses noticeably more than it did, stops before its power reserve is used up, or shows mist under the crystal.</p>
        <p>
          Ask for the maison’s own service or an authorised workshop, and keep the paperwork with the watch. For a view of the parts involved, see <Link href="/anatomy" className="link link-static text-ivory">the anatomy of a watch</Link>.
        </p>
      </>
    ),
  },
];

export default function CarePage() {
  return (
    <ReadingPage
      intro={{
        plate: "care",
        eyebrow: "Client services",
        title: "Care for a watch",
        lede: "A good movement will outlive its first owner. These are the habits that help it do so.",
        crumbs: [{ label: "Home", href: "/" }, { label: "Care and servicing" }],
      }}
      sections={SECTIONS}
    />
  );
}
