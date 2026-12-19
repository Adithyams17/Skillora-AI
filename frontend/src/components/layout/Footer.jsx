import { Link } from 'react-router-dom';
import BrandLogo from '../common/BrandLogo';

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#0B1020] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrandLogo />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#94A3B8]">
              Discover Skills. Build Careers. Grow Smarter. Skillora AI connects ambitious
              learners and engineers with high-impact technical workshops, skill-gap
              intelligence, and personalized career roadmaps.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]">
              Platform
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm text-[#94A3B8]">
              <li>
                <Link to="/events" className="hover:text-[#22D3EE] transition-colors">
                  Explore Events
                </Link>
              </li>
              <li>
                <Link to="/skill-analysis" className="hover:text-[#22D3EE] transition-colors">
                  AI Skill Gap Analysis
                </Link>
              </li>
              <li>
                <Link to="/career-roadmap" className="hover:text-[#22D3EE] transition-colors">
                  Career Roadmaps
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#22D3EE] transition-colors">
                  Learner Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]">
              Account
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm text-[#94A3B8]">
              <li>
                <Link to="/login" className="hover:text-[#22D3EE] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#22D3EE] transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/organizer" className="hover:text-[#22D3EE] transition-colors">
                  Organizer Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-6 text-xs text-[#94A3B8] sm:flex-row">
          <p>© {new Date().getFullYear()} Skillora AI. Built for continuous engineering growth.</p>
          <p>AI recommendations & roadmaps are provided as career guidance.</p>
        </div>
      </div>
    </footer>
  );
}
