import {
  LuActivity,
  LuBadgePercent,
  LuCalendarDays,
  LuChartNoAxesCombined,
  LuClipboardList,
  LuCreditCard,
  LuFileCheck2,
  LuFilePlus2,
  LuFileText,
  LuFolderKanban,
  LuKeyRound,
  LuLayoutDashboard,
  LuMail,
  LuNotebookTabs,
  LuPackage,
  LuReceiptText,
  LuRotateCcw,
  LuShieldCheck,
  LuSquareCheck,
  LuTags,
  LuTruck,
  LuUserRound,
  LuUserRoundCog,
  LuUsers,
} from "react-icons/lu";

import type { MasterNavigationItem, NavigationItem, NavigationSection } from "./Sidebar.type";

export const MASTER_DATA_ITEMS: MasterNavigationItem[] = [
  { name: "Customer", description: "Manage customer profiles and contact info", icon: LuUsers, path: "/master-customer" },
  { name: "Category", description: "Manage product and item categories", icon: LuTags, path: "/master-category" },
  { name: "Item", description: "Manage items and inventory data", icon: LuPackage, path: "/master-item" },
  { name: "Project", description: "Manage project items and details", icon: LuFolderKanban, path: "/master-project" },
  { name: "Payment Method", description: "Manage available payment methods", icon: LuCreditCard, path: "/master-payment-method" },
  { name: "Voucher", description: "Manage discount codes and vouchers", icon: LuBadgePercent, path: "/master-voucher" },
  { name: "Role", description: "Manage user roles and access rights", icon: LuShieldCheck, path: "/master-role" },
  { name: "User", description: "Manage system users and their roles", icon: LuUserRoundCog, path: "/master-user" },
  { name: "PIC", description: "Manage person in charge data", icon: LuUserRound, path: "/master-pic" },
  { name: "Order Type", description: "Manage order types and handover rules", icon: LuClipboardList, path: "/master-order-type" },
  { name: "Email Sender", description: "Manage SMTP email sender settings", icon: LuMail, path: "/master-email-sender" },
  { name: "PDF", description: "Manage notes printed on quotation and invoice PDFs", icon: LuFileText, path: "/master-pdf" },
];

export const DOCUMENT_ITEMS: MasterNavigationItem[] = [
  { name: "Quotation", description: "Manage quotation documents and status", icon: LuFileCheck2, path: "/document/quotation" },
  { name: "Invoice", description: "Manage invoices and payment status", icon: LuReceiptText, path: "/document/invoice" },
  { name: "Payment", description: "Manage document payments and status", icon: LuCreditCard, path: "/document/payment" },
];

export const NAVIGATION_CONFIG: NavigationItem[] = [
  {
    name: "Dashboard",
    icon: LuLayoutDashboard,
    path: "/home",
  },
  {
    name: "Create Order",
    icon: LuFilePlus2,
    path: "/order/create",
  },
  {
    name: "Item Checklist",
    icon: LuSquareCheck,
    path: "/item-checklist",
  },
  {
    name: "Document",
    icon: LuFileText,
    children: DOCUMENT_ITEMS,
  },
  {
    name: "Item Return",
    icon: LuRotateCcw,
    path: "/item-return",
  },
  {
    name: "Calendar",
    icon: LuCalendarDays,
    path: "/calendar",
  },
  {
    name: "Activity Log",
    icon: LuActivity,
    path: "/activity-log",
  },
  {
    name: "Note",
    icon: LuNotebookTabs,
    path: "/note",
  },
  {
    name: "Mail",
    icon: LuMail,
    path: "/mail",
  },
  {
    name: "Report",
    icon: LuChartNoAxesCombined,
    children: [
      { name: "Order", icon: LuClipboardList, path: "/report" },
      { name: "Delivery Order", icon: LuTruck, path: "/delivery-order" },
    ],
  },
  {
    name: "Master Data",
    icon: LuPackage,
    children: MASTER_DATA_ITEMS,
  },
  {
    name: "Permission",
    icon: LuKeyRound,
    path: "/permission",
  },
];

export const NAVIGATION_SECTIONS: NavigationSection[] = [
  {
    title: "Menu",
    items: NAVIGATION_CONFIG,
  },
];
