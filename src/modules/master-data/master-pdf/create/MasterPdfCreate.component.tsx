import * as React from "react";

import { AlertComponent } from "@/components/Alert";
import { RichTextEditor } from "@/components/RichTextEditor";
import { SwitchComponent } from "@/components/Switch";

import Layout from "@/app/layout";
import { PageLayout } from "@/app/shared/PageLayout";

import { PDF_FORM_MODE_TEXT, PDF_FORM_STATUS_MESSAGE } from "./MasterPdfCreate.config";
import type { MasterPdfCreateProps } from "./MasterPdfCreate.type";

/**
 * Render the notes editor and the status switch.
 * @param {MasterPdfCreateProps} props - Form props
 * @returns {React.ReactElement} - Form fields
 */
const _renderFields = (props: MasterPdfCreateProps): React.ReactElement => (
  <div className="space-y-6">
    <div>
      <label htmlFor="pdf-keterangan" className="mb-3 block text-xl font-semibold text-text-primary lg:text-lg">Keterangan</label>
      <div id="pdf-keterangan">
        <RichTextEditor value={props.values.keterangan} onChange={props.onKeteranganChange} placeholder="Write the PDF notes, including the heading..." />
      </div>
    </div>
    <div className="flex items-center justify-between gap-4 rounded-3xl border border-border-default bg-background-surface px-5 py-4">
      <div className="flex flex-col">
        <span className="text-xl font-semibold text-text-primary lg:text-lg">Status</span>
        <span className="text-lg text-text-secondary lg:text-base">Only the active data is printed on quotation and invoice PDFs</span>
      </div>
      <SwitchComponent label="PDF status" checked={props.values.isActive} onChange={props.onStatusChange} />
    </div>
  </div>
);

/**
 * Render the cancel and submit buttons.
 * @param {MasterPdfCreateProps} props - Form props
 * @returns {React.ReactElement} - Form actions
 */
const _renderActions = (props: MasterPdfCreateProps): React.ReactElement => (
  <div className="mt-8 flex items-center justify-between gap-3 border-t border-border-default pt-6">
    <button type="button" onClick={props.onBack} disabled={props.isSubmitting} className="h-14 flex-1 cursor-pointer rounded-3xl border border-border-default bg-background-surface px-6 text-lg font-semibold text-text-primary transition-colors hover:bg-background-subtle disabled:cursor-not-allowed disabled:opacity-60 sm:flex-initial sm:px-8">Cancel</button>
    <button type="submit" disabled={props.isSubmitting} className="h-14 flex-1 cursor-pointer rounded-3xl bg-action-primary px-6 text-lg font-semibold tracking-wide text-text-inverse shadow-xs transition-all hover:bg-action-primary-hover disabled:cursor-not-allowed disabled:opacity-60 sm:flex-initial sm:px-8">
      {props.isSubmitting ? "Saving…" : PDF_FORM_MODE_TEXT[props.mode].submitLabel}
    </button>
  </div>
);

/**
 * Render the form, or the loading / error message in its place.
 * @param {MasterPdfCreateProps} props - Form props
 * @returns {React.ReactElement} - Form or status message
 */
const _renderContent = (props: MasterPdfCreateProps): React.ReactElement => {
  if (props.formStatus !== "ready") {
    return <p className="py-12 text-center text-lg text-text-secondary">{PDF_FORM_STATUS_MESSAGE[props.formStatus]}</p>;
  }

  return (
    <form noValidate onSubmit={props.onSubmit} className="flex min-h-0 flex-1 flex-col justify-between rounded-3xl border border-border-default bg-background-surface p-6 shadow-medium lg:p-8">
      {_renderFields(props)}
      {_renderActions(props)}
    </form>
  );
};

/**
 * Render the PDF create / edit page.
 * @param {MasterPdfCreateProps} props - Form props
 * @returns {React.ReactElement} - PDF form page
 */
const MasterPdfCreateComponent = (props: MasterPdfCreateProps): React.ReactElement => {
  const { title, subtitle } = PDF_FORM_MODE_TEXT[props.mode];

  return (
    <Layout pageTitle={title}>
      {props.errorMessage && <AlertComponent type="error" message={props.errorMessage} toast closable />}
      <PageLayout title={title} subtitle={subtitle} breadcrumbs={["Master", "Master PDF", title]} mobileHeaderClassName="px-0" mobileTitleClassName="text-4xl" onBack={props.onBack}>
        {_renderContent(props)}
      </PageLayout>
    </Layout>
  );
};

export default MasterPdfCreateComponent;
