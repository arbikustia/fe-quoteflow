import * as React from "react";

import { MASTER_DATA_ITEMS } from "@/components/Sidebar/Sidebar.config";

import categoryIllustration from "@/assets/category-illustration.png";
import customerIllustration from "@/assets/customer-illustration.png";
import emailSenderIllustration from "@/assets/email-sender-illustration.webp";
import invoiceIllustration from "@/assets/invoice-illustration.webp";
import itemIllustration from "@/assets/item-illustration.png";
import paymentMethodIllustration from "@/assets/payment-method-illustration.png";
import picIllustration from "@/assets/pic-illustration.png";
import projectIllustration from "@/assets/project-illustration.png";
import roleIllustration from "@/assets/role-illustration.png";
import userIllustration from "@/assets/user-illustration.png";
import voucherIllustration from "@/assets/voucher-illustration.png";

import type { MasterMainCardProps } from "./MasterMain.type";

export const MASTER_MAIN_IMAGES = new Map<string, string>([
  ["/master-customer", customerIllustration],
  ["/master-category", categoryIllustration],
  ["/master-item", itemIllustration],
  ["/master-project", projectIllustration],
  ["/master-payment-method", paymentMethodIllustration],
  ["/master-order-type", categoryIllustration],
  ["/master-voucher", voucherIllustration],
  ["/master-role", roleIllustration],
  ["/master-user", userIllustration],
  ["/master-pic", picIllustration],
  ["/master-email-sender", emailSenderIllustration],
  ["/master-pdf", invoiceIllustration],
]);

export const MASTER_MAIN_CONFIG: MasterMainCardProps[] = MASTER_DATA_ITEMS.map(
  (item) => ({
    title: `Master ${item.name}`,
    description: item.description,
    icon: React.createElement(item.icon),
    image: MASTER_MAIN_IMAGES.get(item.path),
    path: item.path,
  }),
);
