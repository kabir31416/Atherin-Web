import { Link } from "react-router-dom";
import logoDark from "@/assets/brand/logo-dark.png";
import logoLight from "@/assets/brand/logo-light.png";
import { cn } from "@/lib/utils";

interface LogoProps {
  /** "dark" = dark wordmark for light backgrounds; "light" = white wordmark */
  tone?: "dark" | "light";
  className?: string;
  onClick?: () => void;
}

const Logo = ({ tone = "dark", className, onClick }: LogoProps) => (
  <Link to="/" onClick={onClick} className={cn("inline-flex shrink-0 items-center", className)} aria-label="Atherin — home">
    <img
      src={tone === "dark" ? logoDark : logoLight}
      alt="Atherin"
      width={640}
      height={137}
      className="h-7 w-auto sm:h-[30px]"
      decoding="async"
    />
  </Link>
);

export default Logo;
