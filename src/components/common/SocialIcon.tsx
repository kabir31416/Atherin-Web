import { Facebook, Github, Instagram, Linkedin, Twitter, type LucideIcon } from "lucide-react";

const map: Record<string, LucideIcon> = {
  Facebook,
  LinkedIn: Linkedin,
  GitHub: Github,
  Instagram,
  X: Twitter,
};

const SocialIcon = ({ label, className }: { label: string; className?: string }) => {
  const Icon = map[label] ?? Facebook;
  return <Icon className={className} aria-hidden="true" />;
};

export default SocialIcon;
