import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { logIn, signUp } from "../api";
import { FormSwitch } from "../components/login/FormSwitch";
import { PasswordField } from "../components/login/PasswordField";
import { TextField } from "../components/login/TextField";
import { TheatrePanel } from "../components/login/TheatrePanel";

export function LoginPage() {
  const [isNewUser, setIsNewUser] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const login = useMutation({
    mutationFn: () => (isNewUser ? signUp(name, email, password) : logIn(email, password)),
    onSuccess: (user) => {
      queryClient.setQueryData(["me"], user);
      queryClient.invalidateQueries({ queryKey: ["seats"] });
      // Go back to the page they came from
      navigate(location.state?.from ?? "/");
    },
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    login.mutate();
  }

  function switchForm(newUser: boolean) {
    setIsNewUser(newUser);
    login.reset();
  }

  // One seat lights up for each finished field. Logging in needs no name, so that seat is already lit
  const finishedFields = [
    !isNewUser || name !== "",
    email.includes("@"),
    password.length >= (isNewUser ? 8 : 1),
  ];
  const litSeats = finishedFields.filter(Boolean).length;

  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] p-3 md:grid-cols-2 md:grid-rows-1 md:p-4">
      <TheatrePanel litSeats={litSeats} />

      <form
        onSubmit={handleSubmit}
        className="mx-auto flex w-full max-w-lg animate-rise flex-col gap-8 px-4 py-8 md:justify-center md:px-8"
      >
        <FormSwitch isNewUser={isNewUser} onChange={switchForm} />

        <div className="mt-4">
          <h1 className="text-5xl leading-none font-extrabold tracking-tight lg:text-6xl">
            {isNewUser ? "Join the crowd" : "Welcome back"}
          </h1>
          <p className="mt-4 text-lg text-white/70">
            {isNewUser
              ? "Create an account, then book your first seats."
              : "Log in to book and pay for your seats."}
          </p>
        </div>

        {isNewUser && (
          <TextField label="Name" value={name} autoComplete="name" onChange={setName} />
        )}
        <TextField
          label="Email"
          type="email"
          value={email}
          autoComplete="email"
          onChange={setEmail}
        />
        <PasswordField password={password} isNewUser={isNewUser} onChange={setPassword} />

        {login.isError && (
          <p role="alert" className="rounded-xl bg-danger p-4">
            {login.error.message}
          </p>
        )}

        <button
          disabled={login.isPending}
          className="w-full rounded-xl bg-pick px-6 py-4 text-lg font-bold text-ink shadow-[0_8px_40px] shadow-pick/25 transition enabled:hover:bg-white enabled:hover:shadow-white/20 enabled:active:scale-98 disabled:opacity-40"
        >
          {login.isPending ? "One moment..." : isNewUser ? "Create account" : "Log in"}
        </button>
      </form>
    </main>
  );
}
