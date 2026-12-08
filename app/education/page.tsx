import { pageSocialMetadata } from "@/lib/og-metadata"
import { SectionHeading } from "@/components/ui/section-heading"
import type { Metadata } from "next"

export const metadata: Metadata = {
    title: "Education",
    description: "Computer science education and the foundation behind my AI product engineering work.",
    ...pageSocialMetadata({
        page: "education",
        title: "Education",
        description: "Computer science education and the foundation behind my AI product engineering work.",
    }),
}

const educations = [
    {
        degree: 'Bachelor Degree in Computer Science & Engineering',
        school: 'JIS University, West Bengal',
        year: '(2021 - 2025)',
    },
]

function Educations() {
    return (
        <div className="w-full min-h-screen h-full p-8 flex flex-col items-center text-center relative">
            <section className="flex flex-col items-center text-center w-full mt-16 lg:mt-0 md:mt-0 gap-10 mb-12">
                <SectionHeading as="h1" title="Degree" intro="Here are some of my degree." />
                <ol className="mx-auto max-w-2xl w-full flex flex-col items-center text-center gap-10">
                    {educations.map((education, index) => (
                        <li className="flex flex-col items-center text-center gap-1" key={index}>
                            <span className="text-sm text-zinc-600 dark:text-zinc-400">{education.year}</span>
                            <span className="font-medium text-zinc-900 dark:text-zinc-100">{education.degree}</span>
                            <span className="text-sm text-zinc-700 dark:text-zinc-300">{education.school}</span>
                        </li>
                    ))}
                </ol>
            </section>
        </div>
    )
}

export default Educations
