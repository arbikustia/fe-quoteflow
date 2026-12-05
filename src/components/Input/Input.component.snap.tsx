import { render } from "@/libs/unit-test";

import { InputComponent } from "./Input.component";

it("should render a labelled Ant Design input", (): void => {
  const { asFragment } = render(<InputComponent id="name" label="Name" value="" required onChange={jest.fn()} />);

  expect(asFragment()).toMatchSnapshot();
});
