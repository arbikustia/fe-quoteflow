import { render } from '@/libs/unit-test';

import { LoginPageComponent } from './LoginPage.component';

it('LoginPageComponent matches snapshot', () => {
  const { asFragment } = render(
    <LoginPageComponent
      identifier="user@sonicline.co.id"
      password="password"
      isPasswordVisible={false}
      isRemembered
      isSubmitting={false}
      errorMessage={null}
      onIdentifierChange={jest.fn()}
      onPasswordChange={jest.fn()}
      onTogglePasswordVisibility={jest.fn()}
      onRememberedChange={jest.fn()}
      onSubmit={jest.fn()}
    />,
  );

  expect(asFragment()).toMatchSnapshot();
});
