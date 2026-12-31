import Link from "next/link";
import { notFound } from "next/navigation";
import { getProgram, programs, toPublicQuestions } from "@/programs";
import { Quiz } from "@/components/Quiz";
import { FeeAssurance } from "@/components/FeeAssurance";

export function generateStaticParams() {
  return programs.map((p) => ({ program: p.slug }));
}

export default async function ProgramCheckPage({
  params,
}: {
  params: Promise<{ program: string }>;
}) {
  const { program: slug } = await params;
  const program = getProgram(slug);
  if (!program) notFound();

  const publicQuestions = toPublicQuestions(program);
  const otherPrograms = programs
    .filter((p) => p.slug !== program.slug)
    .map((p) => ({
      slug: p.slug,
      bank: p.bank,
      name: p.name,
      role: p.role,
      ctc: p.ctc,
      fee: p.fee,
      duration: p.duration,
    }));

  return (
    <main className={`accent-${program.slug} max-w-2xl mx-auto px-5 pb-12`}>
      <div className="pt-6 pb-2 border-b border-rule">
        <Link
          href={`/${program.slug}`}
          className="text-xs font-semibold uppercase tracking-wider text-ink/65 underline underline-offset-4 hover:text-ink"
        >
          Back to program details
        </Link>
      </div>
      <FeeAssurance compact />
      <Quiz
        slug={program.slug}
        bank={program.bank}
        programName={program.name}
        questions={publicQuestions}
        otherPrograms={otherPrograms}
      />
    </main>
  );
}
