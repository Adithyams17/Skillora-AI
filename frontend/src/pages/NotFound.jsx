import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B1020] px-4 text-center">
      <BrandLogo />
      <p className="mt-8 font-mono text-sm font-semibold text-[#22D3EE]">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-[#F8FAFC]">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-[#94A3B8]">
        The page you requested does not exist or has been moved.
      </p>
      <Link to="/" className="btn-primary mt-6">
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  );
}
