// The site's UI icons, from the free Pikaicons set (MIT, see
// node_modules/@pikaicons/core-free/LICENSE). Each export takes the same props
// as a lucide icon (size, className, strokeWidth), so it drops into any slot
// that used lucide before. Brand logos stay on react-icons/si; icons inside
// blog widgets and project scenes stay on lucide.
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BriefcaseJobIcon,
  CheckTickCircleIcon,
  CodeIcon,
  CopyIcon,
  EnvelopeIcon,
  ExternalLinkSquareIcon,
  FireIcon,
  HomeIcon,
  LaptopIcon,
  MoonIcon,
  MultipleCrossCancelIcon,
  Package01Icon,
  PencilEditIcon,
  SparkleAi01Icon,
  SunIcon,
  ThreeDotsMenuHorizontalIcon,
  TrophyIcon,
  UserIcon,
} from '@pikaicons/core-free';
import { PikaIcon, type IconSvgElement } from '@pikaicons/react';
import type { SVGProps } from 'react';

export type IconProps = Omit<SVGProps<SVGSVGElement>, 'ref' | 'children'> & {
  size?: number | string;
  strokeWidth?: number | string;
};

function make(icon: IconSvgElement, name: string) {
  function Icon({ size = 24, ...props }: IconProps) {
    return <PikaIcon icon={icon} size={size} aria-hidden {...props} />;
  }
  Icon.displayName = name;
  return Icon;
}

export const Home = make(HomeIcon, 'Home');
export const Laptop = make(LaptopIcon, 'Laptop');
export const User = make(UserIcon, 'User');
export const Code = make(CodeIcon, 'Code');
export const Pencil = make(PencilEditIcon, 'Pencil');
export const Briefcase = make(BriefcaseJobIcon, 'Briefcase');
export const Fire = make(FireIcon, 'Fire');
export const Sun = make(SunIcon, 'Sun');
export const Moon = make(MoonIcon, 'Moon');
export const More = make(ThreeDotsMenuHorizontalIcon, 'More');
export const Close = make(MultipleCrossCancelIcon, 'Close');
export const ArrowRight = make(ArrowRightIcon, 'ArrowRight');
export const ArrowLeft = make(ArrowLeftIcon, 'ArrowLeft');
export const ExternalLink = make(ExternalLinkSquareIcon, 'ExternalLink');
export const Trophy = make(TrophyIcon, 'Trophy');
export const Mail = make(EnvelopeIcon, 'Mail');
export const Copy = make(CopyIcon, 'Copy');
export const Check = make(CheckTickCircleIcon, 'Check');
export const Sparkle = make(SparkleAi01Icon, 'Sparkle');
export const Package = make(Package01Icon, 'Package');
