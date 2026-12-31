import { notFound } from "next/navigation";
import { getProgram, programs } from "@/programs";
import { ProgramHero } from "@/components/ProgramHero";
import { FactSheet } from "@/components/FactSheet";
import { Timeline } from "@/components/Timeline";
import { Money } from "@/components/Money";
import { EligibilityList } from "@/components/EligibilityList";
import { StickyCta } from "@/components/StickyCta";
import { TrackViewContent } from "@/components/Pixel";

export function generateStaticParams() {
  return programs.map((p) => ({ program: p.slug }));
}

export default async function ProgramPage({
  params,
}: {
  params: Promise<{ program: string }>;
}) {
  const { program: slug } = await params;
  const program = getProgram(slug);
  if (!program) notFound();

  return (
    <main className={`accent-${program.slug} max-w-2xl mx-auto px-5 pb-24 sm:pb-10`}>
      <TrackViewContent program={program.slug} />
      <ProgramHero program={program} />
      <FactSheet program={program} />
      <Timeline program={program} />
      <Money program={program} />
      <EligibilityList program={program} />

      <section aria-label="Disclosure" className="py-6 border-b border-rule">
        <p className="text-sm text-ink/75 leading-relaxed">
          Fees are paid to Manipal Academy of BFSI for training. They are not
          paid to the bank. Applying does not guarantee selection.
        </p>
      </section>

      <StickyCta slug={program.slug} />
    </main>
  );
}
