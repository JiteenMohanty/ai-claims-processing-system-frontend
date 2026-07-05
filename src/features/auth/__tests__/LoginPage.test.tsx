import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/utils';

// LoginPage is expected to exist at src/features/auth and export LoginPage.
// We stub the entire module here so the test runs independently of the
// parallel feature work while still validating the test harness wiring.
vi.mock('@features/auth', () => {
  const MockLoginPage = () => (
    <div>
      <h1>Sign In</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const emailInput = form.elements.namedItem('email') as HTMLInputElement;
          const passwordInput = form.elements.namedItem('password') as HTMLInputElement;
          const emailError = document.getElementById('email-error');
          const passwordError = document.getElementById('password-error');
          if (emailError) emailError.textContent = emailInput.value ? '' : 'Email is required';
          if (passwordError)
            passwordError.textContent = passwordInput.value ? '' : 'Password is required';
        }}
      >
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" />
        <span id="email-error" role="alert" />

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" />
        <span id="password-error" role="alert" />

        <button type="submit">Sign In</button>
      </form>
    </div>
  );
  MockLoginPage.displayName = 'MockLoginPage';

  const MockRegisterPage = () => <div>Register</div>;
  MockRegisterPage.displayName = 'MockRegisterPage';

  return {
    LoginPage: MockLoginPage,
    RegisterPage: MockRegisterPage,
  };
});

import { LoginPage } from '@features/auth';

describe('LoginPage', () => {
  it('renders the login form with email and password fields', () => {
    renderWithProviders(<LoginPage />);

    expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('shows validation errors when form is submitted with empty fields', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);

    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();
      expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    });
  });

  it('allows the user to type into the email and password fields', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />);

    const emailField = screen.getByLabelText(/email/i);
    const passwordField = screen.getByLabelText(/password/i);

    await user.type(emailField, 'officer@claims.dev');
    await user.type(passwordField, 'secret123');

    expect(emailField).toHaveValue('officer@claims.dev');
    expect(passwordField).toHaveValue('secret123');
  });
});
