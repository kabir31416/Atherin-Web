import { Facebook, Github, Globe, Instagram, Linkedin, Twitter, type LucideIcon } from "lucide-react";

const map: Record<string, LucideIcon> = {
  Facebook,
  LinkedIn: Linkedin,
  GitHub: Github,
  Instagram,
  X: Twitter,
  Website: Globe,
};

const SocialIcon = ({ label, className }: { label: string; className?: string }) => {
  const Icon = map[label] ?? Globe;
  return <Icon className={className} aria-hidden="true" />;
};

export default SocialIcon;
