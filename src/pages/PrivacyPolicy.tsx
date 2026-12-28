import { useState } from "react";

const sections = [
  { id: "who-we-are", title: "Who we are" },
  { id: "data-collected", title: "Information we collect" },
  { id: "data-use", title: "How we use your data" },
  { id: "consent", title: "Consent and choices" },
  { id: "sharing", title: "Who we share data with" },
  { id: "cookies", title: "Cookies and local storage" },
  { id: "retention", title: "Data retention" },
  { id: "security", title: "Security" },
  { id: "rights", title: "Your privacy rights" },
  { id: "children", title: "Children's privacy" },
  { id: "automated-insights", title: "Automated insights" },
  { id: "changes", title: "Policy changes" },
  { id: "contact", title: "Contact us" },
];

function SectionHeading({
  number,
  children,
}: {
  number: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 mb-4">
      <span className="mt-0.5 text-xs font-bold tracking-wider text-[#25856A]">
        {number}
      </span>
      <h2 className="text-lg sm:text-xl font-bold text-[#143D32]">
        {children}
      </h2>
    </div>
  );
}

function InfoPanel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[#D5EDE0] bg-[#F2FAF2] p-4 my-5">
      <div className="flex items-center gap-2 mb-2">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="w-5 h-5 text-[#25856A]"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5" />
          <path d="M12 8h.01" />
        </svg>
        <h3 className="text-sm font-bold text-[#143D32]">{title}</h3>
      </div>
      <div className="text-sm leading-7 text-[#52675D]">{children}</div>
    </div>
  );
}

function DataCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[#E1EDE4] bg-[#F8FCF8] p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[#25856A]">{icon}</span>
        <h3 className="text-sm font-bold text-[#143D32]">{title}</h3>
      </div>
      <p className="text-sm leading-6 text-[#52675D]">{description}</p>
    </div>
  );
}

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
    >
      {children}
    </svg>
  );
}

export default function PrivacyPolicy() {
  const [activeSection, setActiveSection] = useState("who-we-are");

  const navigateToSection = (id: string) => {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="min-h-screen bg-[#F2FAF2] text-[#18251F]">
      {/* Header */}
      <header className="bg-[#143D32] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-10">
          <div className="flex items-center gap-3 mb-7">
            <div className="w-10 h-10 rounded-xl bg-[#DDF3E8] text-[#143D32] flex items-center justify-center font-extrabold text-lg">
              FM
            </div>
            <span className="text-lg font-bold tracking-tight">
              Finance Manager
            </span>
          </div>

          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A8E5C5]/30 bg-white/10 px-3 py-1 text-xs font-medium text-[#DDF3E8] mb-4">
              <Icon>
                <path d="M12 3 4.5 6v5.5c0 4.5 3.2 7.8 7.5 9.5 4.3-1.7 7.5-5 7.5-9.5V6L12 3Z" />
                <path d="m9 12 2 2 4-4" />
              </Icon>
              Privacy and transparency
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Privacy Policy
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-7 text-[#DDF3E8]">
              Your financial information deserves care and transparency. Learn
              how Finance Manager collects, uses and protects your information.
            </p>
            <p className="mt-5 text-xs text-[#A8E5C5]">
              Last updated: 25 December 2026
            </p>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-6 lg:gap-10 items-start">
          {/* Table of contents */}
          <aside className="lg:sticky lg:top-6">
            <details className="group lg:hidden rounded-xl border border-[#E1EDE4] bg-white">
              <summary className="flex items-center justify-between p-4 cursor-pointer list-none text-sm font-semibold text-[#143D32]">
                On this page
                <Icon>
                  <path d="m7 10 5 5 5-5" />
                </Icon>
              </summary>
              <nav className="px-3 pb-3 grid grid-cols-1 sm:grid-cols-2 gap-1">
                {sections.map((section, index) => (
                  <button
                    key={section.id}
                    onClick={() => navigateToSection(section.id)}
                    className="text-left rounded-lg px-3 py-2 text-xs text-[#52675D] hover:bg-[#F2FAF2] hover:text-[#143D32]"
                  >
                    <span className="text-[#25856A] font-semibold mr-2">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {section.title}
                  </button>
                ))}
              </nav>
            </details>

            <div className="hidden lg:block rounded-xl border border-[#E1EDE4] bg-white p-4">
              <h3 className="text-sm font-bold text-[#143D32] mb-3">
                On this page
              </h3>
              <nav className="space-y-1">
                {sections.map((section, index) => (
                  <button
                    key={section.id}
                    onClick={() => navigateToSection(section.id)}
                    className={`w-full text-left flex items-start gap-2 rounded-lg px-3 py-2.5 text-xs transition-colors ${
                      activeSection === section.id
                        ? "bg-[#DDF3E8] text-[#143D32] font-semibold"
                        : "text-[#78857E] hover:bg-[#F2FAF2] hover:text-[#143D32]"
                    }`}
                  >
                    <span className="text-[#25856A] font-semibold">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{section.title}</span>
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          {/* Policy document */}
          <div className="min-w-0 rounded-2xl border border-[#E1EDE4] bg-white p-5 sm:p-8 lg:p-10 shadow-sm">
            <div className="mb-8 rounded-xl bg-[#F2FAF2] p-4 sm:p-5">
              <p className="text-sm leading-7 text-[#52675D]">
                This Privacy Policy explains how Finance Manager handles
                personal information when you use our application. It is
                intended to support transparency and is prepared with reference
                to India's Digital Personal Data Protection Act, 2023 and
                applicable rules.
              </p>
              <p className="text-xs leading-6 text-[#78857E] mt-3">
                This document is an informational policy and is not legal
                advice. Its terms should be reviewed and updated to reflect the
                actual operation of the Service and applicable law.
              </p>
            </div>

            <section id="who-we-are" className="scroll-mt-8 mb-10">
              <SectionHeading number="01">Who we are</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                Finance Manager is a personal finance tracking application that
                helps you record accounts, categories, income, expenses,
                transfers, budgets, reports and related insights.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                The operator of Finance Manager is{" "}
                <strong className="text-[#143D32]">
                  [Your full name / legal name]
                </strong>
                . For the purposes of applicable data protection law, the
                operator is responsible for the personal data processed through
                the Service.
              </p>
            </section>

            <section id="data-collected" className="scroll-mt-8 mb-10">
              <SectionHeading number="02">
                Information we collect
              </SectionHeading>
              <p className="text-sm leading-7 text-[#52675D] mb-4">
                We collect information needed to provide, maintain and secure
                the Service.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <DataCard
                  title="Account and identity"
                  description="Your name, email address, securely hashed password and optional profile information that you choose to provide."
                  icon={
                    <Icon>
                      <circle cx="12" cy="8" r="4" />
                      <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                    </Icon>
                  }
                />
                <DataCard
                  title="Financial information"
                  description="Account names and types, opening balances, categories, income, expenses, transfers, budgets, dates and notes you enter."
                  icon={
                    <Icon>
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="M3 10h18M7 15h3" />
                    </Icon>
                  }
                />
                <DataCard
                  title="Technical information"
                  description="Authentication data, session information, basic server logs and information needed to protect the application."
                  icon={
                    <Icon>
                      <rect x="5" y="10" width="14" height="11" rx="2" />
                      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                    </Icon>
                  }
                />
                <DataCard
                  title="Communications"
                  description="Feedback messages you submit and email delivery records related to OTP, password reset and product notifications."
                  icon={
                    <Icon>
                      <path d="M4 5h16v12H8l-4 3V5Z" />
                      <path d="M8 9h8M8 13h5" />
                    </Icon>
                  }
                />
              </div>

              <InfoPanel title="How financial information enters the app">
                Finance Manager does not connect to your bank, access your
                net-banking credentials or automatically retrieve bank
                transactions. You manually enter the account details, balances
                and financial activity that you want to track.
              </InfoPanel>

              <h3 className="text-sm font-bold text-[#143D32] mt-6 mb-2">
                Information we do not intentionally collect
              </h3>
              <ul className="list-disc pl-5 space-y-2 text-sm leading-6 text-[#52675D]">
                <li>Full bank login or net-banking credentials.</li>
                <li>Payment card numbers for payment processing.</li>
                <li>Precise GPS location.</li>
                <li>Contacts from your phone.</li>
              </ul>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                If you include sensitive information in a transaction note or
                another text field, that information may be stored as part of
                your financial records.
              </p>
            </section>

            <section id="data-use" className="scroll-mt-8 mb-10">
              <SectionHeading number="03">How we use your data</SectionHeading>
              <div className="overflow-x-auto rounded-xl border border-[#E1EDE4]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F2FAF2] text-[#143D32]">
                    <tr>
                      <th className="p-3 font-semibold">Purpose</th>
                      <th className="p-3 font-semibold">Examples</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E1EDE4] text-[#52675D]">
                    <tr>
                      <td className="p-3 font-semibold text-[#143D32]">
                        Provide the Service
                      </td>
                      <td className="p-3">
                        Registration, login, accounts, transactions, balances
                        and reports.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#143D32]">
                        Security
                      </td>
                      <td className="p-3">
                        OTP verification, password resets, abuse prevention and
                        protection of accounts.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#143D32]">
                        Communication
                      </td>
                      <td className="p-3">
                        Account emails, security alerts and product
                        notifications.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#143D32]">
                        Reliability
                      </td>
                      <td className="p-3">
                        Troubleshooting, debugging and maintaining the
                        application.
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#143D32]">
                        Legal obligations
                      </td>
                      <td className="p-3">
                        Responding to applicable legal requirements and lawful
                        requests.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <InfoPanel title="Our commitment">
                We do not sell your personal data. We do not use your financial
                entries for third-party advertising.
              </InfoPanel>
            </section>

            <section id="consent" className="scroll-mt-8 mb-10">
              <SectionHeading number="04">Consent and choices</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                We process information as needed to provide the features and
                services you request, protect accounts and meet applicable legal
                obligations. Where applicable law requires consent for a
                particular purpose, we will seek consent through an appropriate
                and clear process.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                Product communications may include budget alerts, weekly
                summaries, monthly summaries and inactivity reminders. Available
                communication preferences will be described here as those
                controls are introduced.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                You may contact us using the details in this policy with
                questions about consent or your choices.
              </p>
            </section>

            <section id="sharing" className="scroll-mt-8 mb-10">
              <SectionHeading number="05">
                Who we share data with
              </SectionHeading>
              <p className="text-sm leading-7 text-[#52675D] mb-4">
                We may use third-party service providers to host, operate and
                maintain Finance Manager. These providers may process
                information on our behalf to provide their services.
              </p>
              <div className="rounded-xl border border-[#E1EDE4] p-4">
                <p className="text-sm leading-6 text-[#52675D]">
                  The categories of providers may include:
                </p>
                <ul className="list-disc pl-5 mt-2 space-y-2 text-sm leading-6 text-[#52675D]">
                  <li>Application and backend hosting providers.</li>
                  <li>Database and infrastructure providers.</li>
                  <li>Email delivery providers.</li>
                  <li>Domain, CDN and security providers, where used.</li>
                </ul>
                <p className="text-xs text-[#78857E] mt-3">
                  Actual provider names and processing locations will be
                  specified after they have been verified.
                </p>
              </div>
              <p className="text-sm leading-7 text-[#52675D] mt-4">
                We may also disclose information where required by law or where
                necessary to protect the rights, safety or security of the
                Service and its users.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                Depending on the locations of our service providers, information
                may be processed outside India, subject to applicable law.
              </p>
            </section>

            <section id="cookies" className="scroll-mt-8 mb-10">
              <SectionHeading number="06">
                Cookies and local storage
              </SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                Finance Manager may use essential cookies, browser storage or
                authentication tokens to keep you signed in, maintain sessions
                and allow the application to communicate with its API.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                We do not currently use third-party advertising cookies. If
                additional analytics or tracking technologies are introduced,
                this policy will be updated to explain them.
              </p>
            </section>

            <section id="retention" className="scroll-mt-8 mb-10">
              <SectionHeading number="07">Data retention</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                We retain information for as long as needed to provide the
                Service, maintain security, resolve disputes and comply with
                applicable legal obligations.
              </p>
              <ul className="list-disc pl-5 mt-3 space-y-2 text-sm leading-7 text-[#52675D]">
                <li>
                  Account and financial records are retained while the account
                  is active.
                </li>
                <li>
                  Security logs may be retained for a limited period or longer
                  where needed for an investigation.
                </li>
                <li>
                  Email delivery records may be retained for operational and
                  security purposes.
                </li>
                <li>
                  Backup copies may remain for a period determined by the
                  applicable infrastructure provider.
                </li>
              </ul>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                Retention and deletion procedures may be updated as account
                management and deletion features are implemented.
              </p>
            </section>

            <section id="security" className="scroll-mt-8 mb-10">
              <SectionHeading number="08">Security</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                We take reasonable steps to protect information processed
                through Finance Manager. Depending on the feature and
                environment, these measures may include:
              </p>
              <ul className="list-disc pl-5 mt-3 space-y-2 text-sm leading-7 text-[#52675D]">
                <li>Secure password hashing.</li>
                <li>HTTPS for production connections.</li>
                <li>Access controls for application and database systems.</li>
                <li>
                  Security measures for authentication and sensitive actions.
                </li>
              </ul>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                No method of transmission or storage is completely secure.
                Please use a strong password and keep your login credentials
                private.
              </p>
            </section>

            <section id="rights" className="scroll-mt-8 mb-10">
              <SectionHeading number="09">Your privacy rights</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                Subject to applicable law and its conditions, you may have
                rights concerning your personal data, including:
              </p>
              <ul className="list-disc pl-5 mt-3 space-y-2 text-sm leading-7 text-[#52675D]">
                <li>
                  Request information about personal data processed by us.
                </li>
                <li>
                  Request correction or updating of inaccurate information.
                </li>
                <li>Request erasure of personal data where applicable.</li>
                <li>Withdraw consent where processing is based on consent.</li>
                <li>
                  Raise a grievance regarding the processing of your data.
                </li>
                <li>
                  Nominate another person to exercise rights in accordance with
                  applicable law.
                </li>
              </ul>
              <InfoPanel title="How to contact us about your data">
                Email us at <strong>[your-email@domain.com]</strong> from your
                registered email address and describe your request. We may need
                to verify your identity before responding. We will handle
                requests in accordance with applicable law.
              </InfoPanel>
              <p className="text-sm leading-7 text-[#52675D]">
                You may also have the right to approach the appropriate
                statutory authority or forum in accordance with the applicable
                legal process.
              </p>
            </section>

            <section id="children" className="scroll-mt-8 mb-10">
              <SectionHeading number="10">Children's privacy</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                Finance Manager is intended for individuals who are 18 years of
                age or older. We do not knowingly intend to provide accounts to
                children. If you believe a child has provided personal
                information to us, please contact us.
              </p>
            </section>

            <section id="automated-insights" className="scroll-mt-8 mb-10">
              <SectionHeading number="11">Automated insights</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                Features such as budget alerts, weekly or monthly summaries and
                in-app insights use calculations and rules applied to the
                financial information you enter. They are intended to help you
                understand your recorded financial activity.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                These features are informational and are not intended to make
                decisions about your credit, employment or insurance
                eligibility.
              </p>
            </section>

            <section id="changes" className="scroll-mt-8 mb-10">
              <SectionHeading number="12">Policy changes</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                We may update this Privacy Policy as Finance Manager evolves, as
                new features are introduced or as legal requirements change. The
                latest revision date will appear at the top of this page.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                Where appropriate, significant changes may also be communicated
                through the application or by email.
              </p>
            </section>

            <section id="contact" className="scroll-mt-8">
              <SectionHeading number="13">Contact us</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D] mb-4">
                For privacy questions, requests or grievances, please contact
                the operator using the details below.
              </p>
              <div className="rounded-xl bg-[#143D32] p-5 text-white">
                <p className="text-xs font-semibold tracking-wider text-[#A8E5C5] uppercase">
                  Privacy and grievances
                </p>
                <p className="mt-2 text-base font-semibold">
                  [Your full name / legal name]
                </p>
                <p className="mt-1 text-sm text-[#DDF3E8]">
                  [your-email@domain.com]
                </p>
                <p className="mt-2 text-xs text-[#A8E5C5]">[City, India]</p>
              </div>
            </section>

            <div className="border-t border-[#E1EDE4] mt-9 pt-5">
              <p className="text-xs text-center text-[#78857E]">
                © {new Date().getFullYear()} Finance Manager. All rights
                reserved.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
