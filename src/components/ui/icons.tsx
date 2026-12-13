/**
 * One icon family (Phosphor, regular weight) for the whole storefront.
 * Imported from the /ssr entry so these work in server AND client components.
 * Every icon is decorative by default (aria-hidden) — give the surrounding
 * control an accessible name instead.
 */
import type { Icon as PhosphorIcon, IconProps } from "@phosphor-icons/react";
import * as P from "@phosphor-icons/react/ssr";

const wrap = (Icon: PhosphorIcon) =>
  function WrappedIcon(props: IconProps) {
    return <Icon aria-hidden="true" weight="regular" {...props} />;
  };

export const SearchIcon = wrap(P.MagnifyingGlass);
export const HeartIcon = wrap(P.Heart);
export const BagIcon = wrap(P.Handbag);
export const MenuIcon = wrap(P.List);
export const CloseIcon = wrap(P.X);
export const CaretDownIcon = wrap(P.CaretDown);
export const CaretUpIcon = wrap(P.CaretUp);
export const CaretLeftIcon = wrap(P.CaretLeft);
export const CaretRightIcon = wrap(P.CaretRight);
export const ArrowRightIcon = wrap(P.ArrowRight);
export const ArrowLeftIcon = wrap(P.ArrowLeft);
export const ArrowUpRightIcon = wrap(P.ArrowUpRight);
export const PlusIcon = wrap(P.Plus);
export const MinusIcon = wrap(P.Minus);
export const CheckIcon = wrap(P.Check);
export const CheckCircleIcon = wrap(P.CheckCircle);
export const StarIcon = wrap(P.Star);
export const SunIcon = wrap(P.Sun);
export const MoonIcon = wrap(P.Moon);
export const TruckIcon = wrap(P.Truck);
export const ReturnIcon = wrap(P.ArrowCounterClockwise);
export const ShieldIcon = wrap(P.ShieldCheck);
export const RulerIcon = wrap(P.Ruler);
export const PackageIcon = wrap(P.Package);
export const MailIcon = wrap(P.EnvelopeSimple);
export const PhoneIcon = wrap(P.Phone);
export const PinIcon = wrap(P.MapPin);
export const ClockIcon = wrap(P.Clock);
export const TrashIcon = wrap(P.Trash);
export const WarningIcon = wrap(P.Warning);
export const InfoIcon = wrap(P.Info);
export const FilterIcon = wrap(P.SlidersHorizontal);
export const CardIcon = wrap(P.CreditCard);
export const LockIcon = wrap(P.LockSimple);
export const SparkleIcon = wrap(P.Sparkle);
export const ZoomIcon = wrap(P.MagnifyingGlassPlus);
export const ChatIcon = wrap(P.ChatCircle);
export const ScissorsIcon = wrap(P.Scissors);
export const RecycleIcon = wrap(P.Recycle);
export const MedalIcon = wrap(P.Medal);
export const TimerIcon = wrap(P.Timer);
export const TagIcon = wrap(P.Tag);
export const ThumbIcon = wrap(P.ThumbsUp);
export const ArrowsLeftRightIcon = wrap(P.ArrowsLeftRight);
export const CubeIcon = wrap(P.Cube);
export const ImagesIcon = wrap(P.Images);
export const PlayIcon = wrap(P.Play);
export const PauseIcon = wrap(P.Pause);
export const CopyIcon = wrap(P.Copy);
export const CommandIcon = wrap(P.Command);

export const InstagramIcon = wrap(P.InstagramLogo);
export const TiktokIcon = wrap(P.TiktokLogo);
export const XIcon = wrap(P.XLogo);
export const YoutubeIcon = wrap(P.YoutubeLogo);
export const PinterestIcon = wrap(P.PinterestLogo);

export const socialIcons = {
  instagram: InstagramIcon,
  tiktok: TiktokIcon,
  x: XIcon,
  youtube: YoutubeIcon,
  pinterest: PinterestIcon,
} as const;
