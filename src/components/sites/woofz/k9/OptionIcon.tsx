import {
  Ban, Baby, Bone, Clock, Dog, Footprints, Frown, Heart, HeartCrack, Hourglass, House,
  Mail, MessageCircle, PawPrint, Smile, Sprout, Timer, User, Users, Volume2, Zap,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  Ban, Baby, Bone, Clock, Dog, Footprints, Frown, Heart, HeartCrack, Hourglass, House,
  Mail, MessageCircle, PawPrint, Smile, Sprout, Timer, User, Users, Volume2, Zap,
};

export function OptionIcon({ name, className }: { name: string; className?: string }) {
  if (name.startsWith('/')) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={name} alt="" aria-hidden="true" className={className} loading="lazy" />;
  }
  const Cmp = ICONS[name] ?? PawPrint;
  return <Cmp className={className} aria-hidden="true" />;
}
