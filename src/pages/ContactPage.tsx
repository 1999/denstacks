import { BackToPage } from "../components/BackToPage";
import { SEO } from "../components/SEO";
import { H1 } from "../components/Typography";
import { PageLayout } from "../components/PageLayout";

export const ContactPage: React.FC = () => {
  return (
    <PageLayout>
      <SEO
        title="Contact Den Stacks - Support & Feedback"
        description="Get in touch with Den Stacks. We welcome your feedback, support requests, and feature suggestions."
      />
      <BackToPage url="/" pageTitle="My books" />

      <div className="rounded-lg bg-white p-8 shadow-sm">
        <H1 className="mb-6">Contact</H1>
        <div className="prose max-w-none text-gray-600">
          <p>
            Reach out on{" "}
            <a target="_blank" rel="noopener noreferrer" href="https://discord.gg/ddrqnweh">
              Discord
            </a>{" "}
            or send us an email at <a href="mailto:hello@denstacks.com">hello@denstacks.com</a>
          </p>
        </div>
      </div>
    </PageLayout>
  );
};
