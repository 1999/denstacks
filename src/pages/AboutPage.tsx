import { BackToPage } from "../components/BackToPage";
import { SEO } from "../components/SEO";
import { H1 } from "../components/Typography";
import { PageLayout } from "../components/PageLayout";

export const AboutPage: React.FC = () => {
  return (
    <PageLayout>
      <SEO
        title="About Den Stacks - The Personal Reading Log for Avid Readers"
        description="Learn more about Den Stacks, an offline-first, privacy-focused application for tracking your reading journey, reviews, and book collection."
      />
      <BackToPage url="/" pageTitle="My books" />

      <div className="rounded-lg bg-white p-8 shadow-sm">
        <H1 className="mb-6">About Den Stacks</H1>
        <div className="prose max-w-none text-gray-600">
          <p className="mb-4">
            Welcome to Den Stacks,{" "}
            <b>your simple, private tool for tracking your reading history</b>.
          </p>
          <p className="mb-4">
            While the rest of the internet focuses on recommendations, followers, and ad revenue,
            Den Stacks is different. Our mission is simple and singular: to help you flawlessly
            track and reference every book you've ever stacked. You can add books to your "Read
            later" list or mark them as read to build your collection in "My books". Den Stacks is
            fully private, with all data stored only on your local computer. There are no accounts,
            no ads, and no distractions.
          </p>
          <p>
            <b>Den Stacks</b> is, and will always remain, completely free. If you find value in a
            private space for your reading history, consider supporting the project by reaching out
            to the author on{" "}
            <a target="_blank" rel="noopener noreferrer" href="https://discord.gg/ddrqnweh">
              Discord
            </a>
            .
          </p>
        </div>
      </div>
    </PageLayout>
  );
};
