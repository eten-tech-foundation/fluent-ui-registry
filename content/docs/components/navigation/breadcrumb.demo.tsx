'use client';

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/registry/web/ui/breadcrumb';

// #region BreadcrumbDemo
export function BreadcrumbDemo() {
  return (
    <Breadcrumb aria-label='Breadcrumb'>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href='#projects'>Projects</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href='#swahili'>Swahili Gospels</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Mark 1:16–20</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
// #endregion BreadcrumbDemo

// #region BreadcrumbCollapsed
export function BreadcrumbCollapsed() {
  return (
    <Breadcrumb aria-label='Breadcrumb'>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href='#projects'>Projects</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbEllipsis />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Review</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
// #endregion BreadcrumbCollapsed
