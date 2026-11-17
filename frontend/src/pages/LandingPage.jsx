import { Link } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  BookOpenText,
  CalendarDays,
  ShieldCheck,
  UsersRound,
  Waves,
} from "lucide-react";

const features = [
  {
    icon: BriefcaseBusiness,
    title: "Find work",
    text: "Discover job openings, apply with your profile and follow your applications.",
  },
  {
    icon: CalendarDays,
    title: "Unlock opportunities",
    text: "Find scholarships, grants, empowerment programmes and community initiatives.",
  },
  {
    icon: BookOpenText,
    title: "Keep our heritage alive",
    text: "Read and contribute to Ibani language lessons and Bonny Island history.",
  },
];

const buttonBase =
  "inline-flex max-w-full items-center justify-center gap-2 rounded-[10px] border px-[15px] py-[10px] text-[13px] font-bold transition-all duration-200 hover:-translate-y-px";

const primaryButton =
  "border-[#b91c1c] bg-[#b91c1c] text-white shadow-[0_5px_13px_#b91c1c20] hover:border-[#991b1b] hover:bg-[#991b1b]";

const outlineButton =
  "border-[#d9dee7] bg-white text-[#344054] hover:border-[#c4cad5] hover:bg-[#fbfcfd]";

export default function LandingPage() {
  return (
    <div className="w-full min-w-0 p-2 max-w-full overflow-x-clip bg-white text-[#182230]">
      {/* Header */}
      <header className="mx-auto flex h-[75px] w-full max-w-[1160px] min-w-0 items-center justify-between gap-3 px-[15px] min-[481px]:px-[18px] min-[801px]:h-[90px] min-[801px]:px-6">
        <Link
          to="/"
          className="inline-flex min-w-0 shrink items-center gap-[10px] font-['Manrope',sans-serif] text-[14px] font-semibold tracking-[-0.04em] min-[481px]:text-[17px]"
        >
          <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[11px] bg-[#b91c1c] text-white shadow-[0_5px_14px_#b91c1c2b] min-[481px]:h-[42px] min-[481px]:w-[42px] min-[481px]:rounded-[13px]">
            <ShieldCheck size={22} />
          </span>

          <span className="min-w-0">
            <span className="block whitespace-nowrap">
              Bonny <span className="text-[#b91c1c]">Verify</span>
            </span>

            <span className="mt-[2px] block whitespace-nowrap font-['DM_Sans',sans-serif] text-[9px] font-medium tracking-[0.01em] text-[#858d9a] min-[481px]:text-[10px]">
              Community. Opportunity. Heritage.
            </span>
          </span>
        </Link>

        {/* Desktop header actions */}
        <div className="hidden shrink-0 items-center gap-3 min-[601px]:flex">
          <Link
            to="/login"
            className={`${buttonBase} border-transparent text-[#4b5563] hover:bg-[#f3f4f6]`}
          >
            Sign in
          </Link>

          <Link to="/register" className={`${buttonBase} ${primaryButton}`}>
            Join the community
            <ArrowRight size={17} className="shrink-0" />
          </Link>
        </div>
      </header>

      <main className="w-full min-w-0">
        {/* Hero */}
        <section className="mx-auto grid w-full max-w-[1160px] min-w-0 grid-cols-1 items-center gap-[22px] px-[15px] pt-[30px] pb-[30px] min-[481px]:px-[18px] min-[601px]:gap-8 min-[601px]:pt-[50px] min-[601px]:pb-[60px] min-[801px]:min-h-[580px] min-[801px]:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] min-[801px]:gap-10 min-[801px]:px-6 min-[801px]:pt-[58px] min-[801px]:pb-[90px] min-[1101px]:gap-10">
          {/* Hero text */}
          <div className="relative z-10 min-w-0 max-w-full">
            <div className="mb-[20px] inline-flex max-w-full items-center gap-[8px] rounded-full border border-[#ffe0e0] bg-[#fff1f1] px-[13px] py-[10px] text-[11px] font-extrabold uppercase tracking-[0.13em] text-[#b91c1c] min-[601px]:mb-5 min-[601px]:gap-[7px] min-[601px]:px-[11px] min-[601px]:py-2 min-[601px]:text-[10px]">
              <Waves size={15} className="shrink-0" />
              <span>Made for Bonny Island</span>
            </div>

            <h1 className="m-0 mb-[20px] max-w-full break-words font-['Manrope',sans-serif] text-[clamp(2.45rem,9.5vw,3.25rem)] font-extrabold leading-[1.08] tracking-[-0.065em] min-[361px]:text-[clamp(2.5rem,9vw,3.2rem)] min-[601px]:mb-5 min-[601px]:text-[clamp(2.7rem,5.1vw,4.25rem)] min-[601px]:leading-[1.06]">
              One community.
              <br />
              <span className="text-[#b91c1c]">More possibilities.</span>
            </h1>

            <p className="mb-[28px] max-w-[490px] break-words text-[16px] leading-[1.8] text-[#667085] min-[601px]:mb-[26px] min-[601px]:text-[16px] min-[601px]:leading-[1.8]">
              A home for jobs, meaningful opportunities, and the language and
              history that make Bonny unique.
            </p>

            {/* Account actions */}
            <div className="flex min-w-0 max-w-full flex-col items-start gap-3 min-[601px]:flex-row min-[601px]:flex-wrap min-[601px]:items-center min-[601px]:gap-[11px]">
              <Link
                to="/register"
                className={`${buttonBase} ${primaryButton} min-h-[50px] w-fit px-[20px] py-[14px] text-[15px] max-[600px]:min-h-[52px] max-[600px]:px-[20px] max-[600px]:text-[15px] min-[601px]:min-h-[44px] min-[601px]:px-[18px] min-[601px]:py-[13px] min-[601px]:text-[14px]`}
              >
                <span className="min-w-0 break-words">
                  Create your account
                </span>

                <ArrowRight size={18} className="shrink-0" />
              </Link>

              <Link
                to="/login"
                className={`${buttonBase} ${outlineButton} min-h-[50px] w-fit px-[20px] py-[14px] text-[15px] max-[600px]:min-h-[52px] max-[600px]:px-[20px] max-[600px]:text-[15px] min-[601px]:min-h-[44px] min-[601px]:px-[18px] min-[601px]:py-[13px] min-[601px]:text-[14px]`}
              >
                <span className="min-w-0 break-words">
                  I already have an account
                </span>
              </Link>
            </div>

            {/* Mobile-only highlights: fills the space beneath the account buttons */}
            <section className="mt-[30px] rounded-[20px] border border-[#d9efff] bg-[#eff8ff] p-[18px] min-[601px]:hidden">
              <div className="mb-[16px]">
                <p className="m-0 mb-[7px] text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#b91c1c]">Bonny Island, connected</p>
                <h2 className="m-0 mb-[8px] font-['Manrope',sans-serif] text-[21px] font-extrabold leading-[1.25] tracking-[-0.04em] text-[#182230]">Three ways to move forward.</h2>
                <p className="m-0 text-[14px] leading-[1.7] text-[#536579]">Discover opportunities, connect with our community, and keep our heritage alive.</p>
              </div>

              <div className="space-y-[12px]">
                <article className="flex items-center gap-[13px] rounded-[14px] border border-white/90 bg-white/90 p-[13px]">
                  <span className="grid h-[44px] w-[44px] shrink-0 place-items-center rounded-[12px] bg-[#fff0f0] text-[#b91c1c]"><BriefcaseBusiness size={22} /></span>
                  <span className="min-w-0"><strong className="block text-[15px] font-bold text-[#182230]">Find work</strong><span className="mt-[3px] block text-[13px] leading-[1.5] text-[#667085]">Discover jobs and follow your applications.</span></span>
                </article>
                <article className="flex items-center gap-[13px] rounded-[14px] border border-white/90 bg-white/90 p-[13px]">
                  <span className="grid h-[44px] w-[44px] shrink-0 place-items-center rounded-[12px] bg-[#fff6e6] text-[#c3841b]"><CalendarDays size={22} /></span>
                  <span className="min-w-0"><strong className="block text-[15px] font-bold text-[#182230]">Unlock opportunities</strong><span className="mt-[3px] block text-[13px] leading-[1.5] text-[#667085]">Explore scholarships, events, and community programmes.</span></span>
                </article>
                <article className="flex items-center gap-[13px] rounded-[14px] border border-white/90 bg-white/90 p-[13px]">
                  <span className="grid h-[44px] w-[44px] shrink-0 place-items-center rounded-[12px] bg-[#eaf8f0] text-[#20865a]"><BookOpenText size={22} /></span>
                  <span className="min-w-0"><strong className="block text-[15px] font-bold text-[#182230]">Keep our heritage alive</strong><span className="mt-[3px] block text-[13px] leading-[1.5] text-[#667085]">Learn and share Ibani language and history.</span></span>
                </article>
              </div>
            </section>

            {/* Trust badge: larger screens only */}
            <div className="mt-[35px] hidden items-center gap-[11px] min-[601px]:flex">
              <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-xl bg-[#fff1f1] text-[#b91c1c]">
                <ShieldCheck size={18} />
              </span>

              <span className="min-w-0">
                <strong className="block text-[12px] font-bold">
                  Built for our community
                </strong>

                <small className="mt-[3px] block text-[11px] text-[#7b8492]">
                  Useful local information, in one place.
                </small>
              </span>
            </div>
          </div>

          {/* Dashboard preview: hidden on small mobile screens */}
          <div className="relative hidden min-h-[390px] min-w-0 max-w-full place-items-center min-[601px]:grid min-[801px]:min-h-[420px]">
            {/* Decorative background */}
            <div className="absolute right-[4%] top-0 h-[330px] w-[330px] max-w-full rounded-full bg-gradient-to-br from-[#fff0f0] to-[#fff8f1] min-[1101px]:h-[390px] min-[1101px]:w-[390px]" />

            {/* Dashboard card */}
            <div className="relative z-10 w-[min(390px,100%)] min-w-0 rounded-[19px] border border-[#f0e8e8] bg-white p-4 shadow-[0_22px_60px_#5b242411] min-[481px]:p-5">
              <div className="flex gap-[5px] border-b border-[#f1f2f5] pb-[21px]">
                <span className="h-[7px] w-[7px] rounded-full bg-[#d7dce4]" />
                <span className="h-[7px] w-[7px] rounded-full bg-[#d7dce4]" />
                <span className="h-[7px] w-[7px] rounded-full bg-[#d7dce4]" />
              </div>

              <div className="mt-5 break-words font-['Manrope',sans-serif] text-[19px] font-extrabold tracking-[-0.04em] min-[481px]:text-[21px]">
                Your Bonny dashboard
              </div>

              <div className="mt-[5px] mb-[19px] text-[12px] text-[#818a98]">
                Make your next move.
              </div>

              {/* Job opportunities */}
              <div className="flex min-w-0 items-center gap-[11px] border-t border-[#f1f2f5] py-3">
                <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[11px] bg-[#fff0f0] text-[#bd2929]">
                  <BriefcaseBusiness size={18} />
                </span>

                <span className="min-w-0 flex-1">
                  <b className="block break-words text-[11px]">
                    Job opportunities
                  </b>

                  <small className="mt-[3px] block break-words text-[10px] text-[#8a93a0]">
                    Explore open positions
                  </small>
                </span>

                <ArrowRight
                  size={16}
                  className="shrink-0 text-[#a0a7b2]"
                />
              </div>

              {/* Community opportunities */}
              <div className="flex min-w-0 items-center gap-[11px] border-t border-[#f1f2f5] py-3">
                <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[11px] bg-[#fff6e6] text-[#c3841b]">
                  <CalendarDays size={18} />
                </span>

                <span className="min-w-0 flex-1">
                  <b className="block break-words text-[11px]">
                    Community opportunities
                  </b>

                  <small className="mt-[3px] block break-words text-[10px] text-[#8a93a0]">
                    Find support and programmes
                  </small>
                </span>

                <ArrowRight
                  size={16}
                  className="shrink-0 text-[#a0a7b2]"
                />
              </div>

              {/* Ibani and history */}
              <div className="flex min-w-0 items-center gap-[11px] border-t border-[#f1f2f5] py-3">
                <span className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[11px] bg-[#eaf8f0] text-[#20865a]">
                  <BookOpenText size={18} />
                </span>

                <span className="min-w-0 flex-1">
                  <b className="block break-words text-[11px]">
                    Ibani &amp; history
                  </b>

                  <small className="mt-[3px] block break-words text-[10px] text-[#8a93a0]">
                    Learn and share our heritage
                  </small>
                </span>

                <ArrowRight
                  size={16}
                  className="shrink-0 text-[#a0a7b2]"
                />
              </div>
            </div>

            {/* Floating note */}
            <div className="absolute bottom-5 left-0 z-20 flex max-w-full items-center gap-[10px] rounded-[13px] border border-[#f0e8e8] bg-white px-3 py-3 shadow-[0_10px_30px_#5b242411] min-[1101px]:bottom-[35px] min-[1101px]:left-[1%] min-[1101px]:px-[15px]">
              <span className="grid h-[35px] w-[35px] shrink-0 place-items-center rounded-[10px] bg-[#eaf8f0] text-[#20865a]">
                <UsersRound size={19} />
              </span>

              <span className="min-w-0">
                <b className="block text-[11px]">Made for everyone</b>

                <small className="mt-[3px] block text-[10px] text-[#8a93a0]">
                  One connected community
                </small>
              </span>
            </div>

            {/* Decorative circles */}
            <div className="pointer-events-none absolute h-[380px] w-[380px] max-w-full rounded-full border border-[#f3d8d8] min-[1101px]:h-[440px] min-[1101px]:w-[440px]" />

            <div className="pointer-events-none absolute h-[420px] w-[420px] max-w-full rounded-full border border-[#f8e9e9] min-[1101px]:h-[490px] min-[1101px]:w-[490px]" />
          </div>
        </section>

        {/* Features: preserved for larger screens */}
        <section className="hidden border-y border-[#f1f2f4] bg-[#fafbfc] py-[77px] pb-[85px] min-[601px]:block">
          <div className="mx-auto w-full max-w-[1160px] px-[18px] min-[801px]:px-6">
            <div className="mx-auto mb-9 max-w-[580px] text-center">
              <div className="mb-[13px] flex items-center justify-center gap-[7px] text-[10px] font-extrabold uppercase tracking-[0.13em] text-[#b91c1c]">
                What you can do
              </div>

              <h2 className="m-0 mb-2 font-['Manrope',sans-serif] text-[1.8rem] font-bold leading-[1.3] tracking-[-0.035em] text-[#182230]">
                Everything important, closer to home.
              </h2>

              <p className="m-0 text-[13px] leading-[1.65] text-[#667085]">
                Simple tools designed around the needs of people in Bonny
                Island.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 min-[801px]:grid-cols-3 min-[801px]:gap-[18px]">
              {features.map(({ icon: Icon, title, text }) => (
                <article
                  key={title}
                  className="min-w-0 rounded-2xl border border-[#e7eaf0] bg-white p-[21px] transition-all duration-200 hover:-translate-y-1 hover:border-[#f0b7b7] hover:shadow-lg min-[801px]:p-6"
                >
                  <span className="mb-[18px] grid h-[46px] w-[46px] place-items-center rounded-[13px] bg-[#fff0f0] text-[#b91c1c]">
                    <Icon size={22} />
                  </span>

                  <h3 className="m-0 mb-2 break-words font-['Manrope',sans-serif] text-[16px] font-bold leading-[1.4] tracking-[-0.035em] text-[#182230]">
                    {title}
                  </h3>

                  <p className="mb-5 break-words text-[12px] leading-[1.7] text-[#667085]">
                    {text}
                  </p>

                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 text-[12px] font-bold text-[#b91c1c] hover:text-[#991b1b]"
                  >
                    Get started
                    <ArrowRight size={15} />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Lower call-to-action */}
        <section className="mx-auto hidden w-full max-w-[1160px] items-center justify-between gap-8 px-[18px] py-12 min-[601px]:flex min-[801px]:px-6">
          <div className="min-w-0">
            <div className="mb-[13px] text-[10px] font-extrabold uppercase tracking-[0.13em] text-[#b91c1c]">
              Your community starts here
            </div>

            <h2 className="m-0 mb-2 break-words font-['Manrope',sans-serif] text-[1.8rem] font-bold leading-[1.3] tracking-[-0.035em]">
              Be part of what comes next.
            </h2>

            <p className="m-0 text-[13px] text-[#667085]">
              Create an account to explore the platform.
            </p>
          </div>

          <Link
            to="/register"
            className={`${buttonBase} ${primaryButton} shrink-0 px-[18px] py-[13px] text-[14px]`}
          >
            Join Bonny Verify
            <ArrowRight size={18} className="shrink-0" />
          </Link>
        </section>
      </main>

      {/* Footer */}
      <footer className="hidden border-t border-[#f1f2f4] min-[601px]:block">
        <div className="mx-auto flex w-full max-w-[1160px] flex-col items-start justify-between gap-2 px-[18px] py-6 text-[11px] text-[#7b8492] min-[801px]:flex-row min-[801px]:items-center min-[801px]:px-6">
          <span>© {new Date().getFullYear()} Bonny Verify</span>

          <span>For Bonny Island, Rivers State, Nigeria.</span>
        </div>
      </footer>
    </div>
  );
}