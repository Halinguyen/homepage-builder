import Link from "next/link";
import type { ReactNode } from "react";

import type { NavLinkItem } from "@/content/navigation";

import { SiteLink } from "./SiteLink";

/**
 * UI/NavAnchor — render một mục menu:
 *  - có `linkKey` -> <SiteLink> (URL lấy từ API config)
 *  - còn lại      -> <Link> nội bộ của Next.js tới `href`
 */
interface NavAnchorProps {
  item: NavLinkItem;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}

export function NavAnchor({ item, className, onClick, children }: NavAnchorProps) {
  if (item.linkKey) {
    return (
      <SiteLink linkKey={item.linkKey} className={className} onClick={onClick}>
        {children}
      </SiteLink>
    );
  }
  return (
    <Link href={item.href ?? "/"} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}
