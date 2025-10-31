export type PageLayoutProps = {
  className?: string;
  children: React.ReactNode;
};

export const PageLayout: React.FC<PageLayoutProps> = ({ children, className }) => {
  return (
    <div className={`from-library-cream-50 to-library-cream-100 bg-gradient-to-br ${className}`}>
      <main className="mx-auto max-w-7xl px-0 pt-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
    </div>
  );
};
