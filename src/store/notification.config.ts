import type { MutationMessages } from "./notification.type";

/**
 * Result messages per mutation. Master data and mail create/edit forms show their own alerts, so they are not listed.
 * `failure` is used when the API gives no reason.
 */
export const MUTATION_MESSAGES: Partial<Record<string, MutationMessages>> = {
  createOrder: { success: "Order created successfully.", failure: "Unable to create order." },
  createProjectOrder: { success: "Order created successfully.", failure: "Unable to create order." },
  updateOrder: { success: "Order updated successfully.", failure: "Unable to update order." },
  approveQuotation: { success: "Quotation approved successfully.", failure: "Unable to approve quotation." },
  approveInvoice: { success: "Invoice approved successfully.", failure: "Unable to approve invoice." },
  updateInvoice: { success: "Invoice updated successfully.", failure: "Unable to update invoice." },
  createPayment: { success: "Payment created successfully.", failure: "Unable to create payment." },
  updatePayment: { success: "Payment updated successfully.", failure: "Unable to update payment." },
  createRentalChecklist: { success: "Item checklist created successfully.", failure: "Unable to create item checklist." },
  updateRentalChecklist: { success: "Item checklist updated successfully.", failure: "Unable to update item checklist." },
  createRentalReturn: { success: "Item return created successfully.", failure: "Unable to create item return." },
  updateRentalReturn: { success: "Item return updated successfully.", failure: "Unable to update item return." },
  createNote: { success: "Note created successfully.", failure: "Unable to create note." },
  updateNote: { success: "Note updated successfully.", failure: "Unable to update note." },
  deleteNote: { success: "Note deleted successfully.", failure: "Unable to delete note." },
  saveUserPermission: { success: "Permission saved successfully.", failure: "Unable to save permission." },
  updateRentalOrder: { success: "Order status updated successfully.", failure: "Unable to update order status." },
  exportCustomers: { success: "Customers exported successfully.", failure: "Unable to export customers." },
  exportRentalOrders: { success: "Order report exported successfully.", failure: "Unable to export order report." },
};
