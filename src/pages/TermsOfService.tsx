import React from "react";

const sections = [
  { id: "agreement", title: "Agreement" },
  { id: "service", title: "The Service" },
  { id: "eligibility", title: "Eligibility" },
  { id: "account", title: "Your account" },
  { id: "content", title: "Your content and data" },
  { id: "acceptable-use", title: "Acceptable use" },
  { id: "emails", title: "Emails and notifications" },
  { id: "availability", title: "Availability and changes" },
  { id: "intellectual-property", title: "Intellectual property" },
  { id: "disclaimer", title: "Disclaimer" },
  { id: "liability", title: "Limitation of liability" },
  { id: "termination", title: "Suspension and termination" },
  { id: "law", title: "Governing law" },
  { id: "privacy", title: "Privacy and data handling" },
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

export default function TermsOfService() {
  const [activeSection, setActiveSection] = React.useState("agreement");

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
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
              >
                <path d="M7 3h8l5 5v13H7z" />
                <path d="M15 3v5h5M10 13h7M10 17h7" />
              </svg>
              Terms and conditions
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Terms of Service
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-7 text-[#DDF3E8]">
              Simple and transparent guidelines for using Finance Manager.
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
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="w-5 h-5"
                >
                  <path d="m7 10 5 5 5-5" />
                </svg>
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

          {/* Terms document */}
          <div className="min-w-0 rounded-2xl border border-[#E1EDE4] bg-white p-5 sm:p-8 lg:p-10 shadow-sm">

            <div className="mb-8 rounded-xl bg-[#F2FAF2] p-4 sm:p-5">
              <p className="text-sm leading-7 text-[#52675D]">
                Welcome to Finance Manager. These Terms explain the
                basic conditions for using our personal finance tracking
                application. Please read them before creating an account
                or using the Service.
              </p>
              <p className="text-xs leading-6 text-[#78857E] mt-3">
                By using Finance Manager, you agree to these Terms and
                our Privacy Policy. These Terms are subject to applicable
                laws and do not take away rights that cannot legally be
                excluded.
              </p>
            </div>

            <section id="agreement" className="scroll-mt-8 mb-10">
              <SectionHeading number="01">Agreement</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                By creating an account or using Finance Manager
                (the "Service"), you agree to these Terms of Service
                and our Privacy Policy.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                If you do not agree with these Terms, please do not
                create an account or continue using the Service.
              </p>
            </section>

            <section id="service" className="scroll-mt-8 mb-10">
              <SectionHeading number="02">The Service</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                Finance Manager is a personal finance tracking tool
                that helps you record accounts, categories, income,
                expenses, transfers and budgets. It also provides
                reports, summaries and insights based on information
                you enter.
              </p>

              <InfoPanel title="Manual financial tracking">
                Finance Manager does not currently connect to your bank,
                access your net-banking credentials or automatically
                retrieve bank transactions. You manually enter the
                financial information you want to track.
              </InfoPanel>

              <h3 className="text-sm font-bold text-[#143D32] mt-5 mb-2">
                Not a bank or financial institution
              </h3>
              <p className="text-sm leading-7 text-[#52675D]">
                Finance Manager does not hold your money, operate
                bank accounts or provide banking services. Account
                balances shown in the application are based on the
                information entered by you.
              </p>

              <h3 className="text-sm font-bold text-[#143D32] mt-5 mb-2">
                Not financial advice
              </h3>
              <p className="text-sm leading-7 text-[#52675D]">
                Reports, calculations and insights are provided for
                general informational purposes. They are not
                investment, tax, legal or professional financial
                advice. You are responsible for your financial
                decisions and should seek qualified advice where
                appropriate.
              </p>
            </section>

            <section id="eligibility" className="scroll-mt-8 mb-10">
              <SectionHeading number="03">Eligibility</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                You must be at least 18 years old and legally capable
                of entering into an agreement under applicable law
                to use Finance Manager.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                You must provide a valid email address that you
                control when registering.
              </p>
            </section>

            <section id="account" className="scroll-mt-8 mb-10">
              <SectionHeading number="04">Your account</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                You are responsible for maintaining the confidentiality
                of your login credentials and taking reasonable steps
                to protect your account.
              </p>
              <ul className="list-disc pl-5 mt-3 space-y-2 text-sm leading-7 text-[#52675D]">
                <li>Keep your password private and do not share it with others.</li>
                <li>Provide accurate registration information.</li>
                <li>Notify us if you suspect unauthorised access to your account.</li>
                <li>Use the Service only through accounts you are authorised to access.</li>
              </ul>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                Please contact us if you believe your account has
                been compromised so that we can review the issue.
              </p>
            </section>

            <section id="content" className="scroll-mt-8 mb-10">
              <SectionHeading number="05">Your content and data</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                You retain ownership of the financial information,
                transaction records, notes and other content that
                you enter into Finance Manager.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                You allow us to host, store, process, back up and
                display that information as reasonably necessary
                to operate, maintain and secure the Service for you.
                This may include processing by service providers
                described in our Privacy Policy.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                You are responsible for ensuring that information
                you submit is accurate and that you have the right
                to provide it.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                Do not upload malware, unlawful content or information
                that you are not authorised to use or share.
              </p>
            </section>

            <section id="acceptable-use" className="scroll-mt-8 mb-10">
              <SectionHeading number="06">Acceptable use</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                Please use Finance Manager responsibly. You agree
                not to:
              </p>
              <ul className="list-disc pl-5 mt-3 space-y-2 text-sm leading-7 text-[#52675D]">
                <li>Attempt to access another user's account or private information without permission.</li>
                <li>Interfere with, damage or overload the Service or its infrastructure.</li>
                <li>Bypass authentication, access controls or security measures.</li>
                <li>Use automated tools in a way that disrupts the Service or affects other users.</li>
                <li>Use the Service for fraud, unlawful activities or other harmful purposes.</li>
                <li>Upload malicious code or attempt to compromise the application.</li>
                <li>Abuse support or feedback channels.</li>
              </ul>
            </section>

            <section id="emails" className="scroll-mt-8 mb-10">
              <SectionHeading number="07">Emails and notifications</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                We may send emails needed to operate and secure your
                account, such as registration OTPs, password reset
                messages and important security notifications.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                Finance Manager may also send product-related emails
                such as budget alerts, weekly or monthly summaries
                and inactivity reminders when those features are used.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                Information about email processing and available
                communication choices is explained in our Privacy Policy.
              </p>
            </section>

            <section id="availability" className="scroll-mt-8 mb-10">
              <SectionHeading number="08">Availability and changes</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                We make reasonable efforts to keep Finance Manager
                available and working, but uninterrupted access
                cannot be guaranteed.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                The Service may occasionally be unavailable due
                to maintenance, technical problems, hosting
                provider issues, network failures or other
                circumstances.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                As the project develops, features may be updated,
                modified or discontinued. Where appropriate, we
                will communicate significant changes through
                the application or other reasonable channels.
              </p>
            </section>

            <section id="intellectual-property" className="scroll-mt-8 mb-10">
              <SectionHeading number="09">Intellectual property</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                The Finance Manager application, including its
                software, interface, design, branding and original
                content, is owned by the operator or its respective
                licensors, except for content and data provided
                by users.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                You may use the Service for your personal purposes.
                You may not copy, resell or redistribute the
                application or its protected materials without
                permission, except where permitted by law.
              </p>
            </section>

            <section id="disclaimer" className="scroll-mt-8 mb-10">
              <SectionHeading number="10">Disclaimer</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                Finance Manager is provided on an "as is" and
                "as available" basis, subject to rights and
                protections provided by applicable law.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                We aim to provide useful and accurate features,
                but we cannot guarantee that every calculation,
                balance, report or insight will always be
                error-free or available.
              </p>
              <InfoPanel title="Please verify important figures">
                Your reports and balances depend on the information
                you enter. Please check important figures and
                maintain your own records where necessary.
              </InfoPanel>
            </section>

            <section id="liability" className="scroll-mt-8 mb-10">
              <SectionHeading number="11">Limitation of liability</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                To the extent permitted by applicable law, we
                will not be responsible for indirect, incidental,
                special or consequential losses arising from
                the use of the Service.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                This includes losses arising from inaccurate
                information entered by users, interruptions
                caused by third-party infrastructure or
                decisions made using information displayed
                by the application.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                Nothing in these Terms excludes or limits
                liability, consumer rights or other protections
                that cannot legally be excluded or limited
                under applicable law.
              </p>
            </section>

            <section id="termination" className="scroll-mt-8 mb-10">
              <SectionHeading number="12">Suspension and termination</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                You may stop using Finance Manager at any time.
                If you need assistance with your account or
                wish to request deletion, contact us using
                the details provided below.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                We may temporarily restrict or suspend access
                where reasonably necessary to investigate
                security issues, prevent misuse, comply with
                applicable law or protect the Service and
                its users.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                We may also discontinue the Service. Where
                reasonably possible, we will provide notice
                and information about available next steps.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                The handling and retention of your personal
                data after you stop using the Service is
                explained in our Privacy Policy.
              </p>
            </section>

            <section id="law" className="scroll-mt-8 mb-10">
              <SectionHeading number="13">Governing law</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                These Terms are governed by the laws of India.
                Any disputes will be handled by courts having
                jurisdiction under applicable Indian law.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                Nothing in this section takes away any
                mandatory consumer rights or legal remedies
                available to you.
              </p>
            </section>

            <section id="privacy" className="scroll-mt-8 mb-10">
              <SectionHeading number="14">Privacy and data handling</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D]">
                Your use of Finance Manager is also subject
                to our Privacy Policy, which explains what
                personal information we collect, how we use
                it, how it is stored and how you can contact
                us about your information.
              </p>
              <p className="text-sm leading-7 text-[#52675D] mt-3">
                Please read the Privacy Policy together
                with these Terms.
              </p>
            </section>

            <section id="contact" className="scroll-mt-8">
              <SectionHeading number="15">Contact us</SectionHeading>
              <p className="text-sm leading-7 text-[#52675D] mb-4">
                If you have questions, concerns or feedback
                about these Terms or Finance Manager,
                please contact the operator.
              </p>

              <div className="rounded-xl bg-[#143D32] p-5 text-white">
                <p className="text-xs font-semibold tracking-wider text-[#A8E5C5] uppercase">
                  Finance Manager
                </p>
                <p className="mt-2 text-base font-semibold">
                  [Your full name / legal name]
                </p>
                <p className="mt-1 text-sm text-[#DDF3E8]">
                  [your-email@domain.com]
                </p>
                <p className="mt-2 text-xs text-[#A8E5C5]">
                  [City, India]
                </p>
              </div>
            </section>

            <div className="border-t border-[#E1EDE4] mt-9 pt-5">
              <p className="text-xs text-center text-[#78857E]">
                © {new Date().getFullYear()} Finance Manager. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
