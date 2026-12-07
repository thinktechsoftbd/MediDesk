import NextLink from "next/link";
import type { ComponentProps } from "react";

// next/link with prefetch off unless asked for. In production Next.js prefetches every link on
// screen; each prefetch runs the protected layout on the server (session and a database query), and
// over plain HTTP the browser opens at most 6 connections to the server, so a page's own data waited
// behind the sidebar's prefetches. A page now loads when its link is clicked.
export default function Link(props: ComponentProps<typeof NextLink>) {
    return <NextLink prefetch={false} {...props} />;
}
