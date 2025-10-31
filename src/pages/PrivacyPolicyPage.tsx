import { BackToPage } from "../components/BackToPage";
import { SEO } from "../components/SEO";
import { H1 } from "../components/Typography";
import { PageLayout } from "../components/PageLayout";

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <PageLayout>
      <SEO
        title="Den Stacks Privacy Policy - How We Protect Your Data"
        description="Read our Privacy Policy to understand how Den Stacks handles your data. We prioritize local-first storage and your digital privacy."
      />
      <BackToPage url="/" pageTitle="My books" />

      <div className="rounded-lg bg-white p-8 shadow-sm">
        <H1 className="mb-6">Privacy Policy</H1>
        <div className="prose max-w-none text-gray-600">
          <p className="mb-4">
            Last updated: {new Date(import.meta.env.VITE_RELEASED_AT).toLocaleDateString()}
          </p>
          <p className="mb-4">
            At Den Stacks, the main priority is your privacy. We got as far here as making it a
            "local-first" application which means that we don't use a server to store your data -
            all your reviews are stored on your browser database. We do not transmit your personal
            data to any external servers.
          </p>
          <p>
            We do collect some anonymous data for analytics and observability purposes, but we don't
            sell your data or use it for any other purposes.
          </p>
        </div>
      </div>
    </PageLayout>
  );
};
