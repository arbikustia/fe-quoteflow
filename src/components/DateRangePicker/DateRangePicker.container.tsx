import type { ReactElement } from "react";

import { DateRangePickerComponent } from "./DateRangePicker.component";
import { useDateRangePicker } from "./DateRangePicker.hook";
import type { DateRangePickerProps } from "./DateRangePicker.type";

/**
 * Connect the date range picker to its popup state.
 * @param {DateRangePickerProps} props - Picker props
 * @returns {ReactElement} - Date range picker
 */
export const DateRangePicker = (props: DateRangePickerProps): ReactElement => <DateRangePickerComponent {...props} {...useDateRangePicker()} />;
