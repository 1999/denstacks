import { BackToPage } from "../components/BackToPage";
import { SEO } from "../components/SEO";
import { H1 } from "../components/Typography";
import { PageLayout } from "../components/PageLayout";

export const TermsOfServicePage: React.FC = () => {
  return (
    <PageLayout>
      <SEO
        title="Den Stacks Terms of Service - Usage Guidelines"
        description="Review the Terms of Service for using Den Stacks. Understand the rules and guidelines for your personal reading log application."
      />
      <BackToPage url="/" pageTitle="My books" />

      <div className="rounded-lg bg-white p-8 shadow-sm">
        <H1 className="mb-6">Terms of Service</H1>
        <div className="prose max-w-none text-gray-600">
          <p className="mb-4">
            Last updated: {new Date(import.meta.env.VITE_RELEASED_AT).toLocaleDateString()}
          </p>
          <p className="mb-4">
            By accessing this website you accept these terms and conditions. Do not continue to use
            Den Stacks if you do not agree to take all of the terms and conditions stated on this
            page.
          </p>
          <p>
            <b>Disclaimer</b>: This application is provided "as is," without warranty of any kind.
            You are responsible for backing up your own data.
          </p>
        </div>
      </div>
    </PageLayout>
  );
};
